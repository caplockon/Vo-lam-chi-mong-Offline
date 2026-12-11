// Danh vọng (prestige shops: Thành Chiến and Luận Kiếm).
// Wire layout read out of the original client, build 7c1bebf98598: the `prestige` module in
// main.js drives the store exported by chunk-BKKQ4JUS (`Lt` / `vt` opcodes, `Ot` / `wt`
// readers). See docs/PROTOCOL-DANH-VONG.md.
const table = require('../../../../resolved-data/client-data/prestige.json');
const shop = Array.isArray(table.shop) ? table.shop : [];

// Client opcodes. C = client -> server, S = server -> client.
const C_LIST = 2160; // Lt.ShopList   0x870
const C_BUY = 2161; // Lt.ShopBuy    0x871
const S_LIST = 2180; // vt.ShopList   0x884
const S_BOUGHT = 2181; // vt.ShopBought 0x885
const S_ARENA_BALANCE = 936; // arena qi.Prestige 0x3a8

const SIEGE = 1; // `v`  in chunk-BKKQ4JUS: Thành Chiến (Công Thành Chiến Tương Dương)
const ARENA = 2; // `at` in chunk-BKKQ4JUS: Luận Kiếm (Hoa Sơn Luận Kiếm, cross-server)
const SALES = [SIEGE, ARENA];
const GOODS = [1, 2, 3]; // `O` / `ct` / `lt`: Trang bị, Vật phẩm, Loại khác
const MAX_COUNT = 999; // `w` = 0x3e7, the client's own buy-count clamp
// The shop hint in the client reads "Khi đạt cấp 60 có thể tham gia ..., nhận được danh vọng".
const MIN_LEVEL = 60;
const SALE_NAMES = { [SIEGE]: 'Danh vọng Thành Chiến', [ARENA]: 'Danh vọng Luận Kiếm' };
const FIELD = { [SIEGE]: 'siege', [ARENA]: 'arena' };

// Local balance: the original earns danh vọng inside Công Thành Chiến Tương Dương (sale 1)
// and Hoa Sơn Luận Kiếm (sale 2), and neither event exists on this server yet. No per-event
// table was captured, so these amounts are sampled — flagged the same way the EXP and
// respawn curves are — and `awardEvent()` is the single hook a future siege or arena module
// calls. docs/PROTOCOL-DANH-VONG.md lists what each one stands for in the original.
const EARN = Object.freeze({
  siegeJoin: 50, //  showing up for the siege at all
  siegeKill: 2, //   one enemy player down inside the siege
  siegeHold: 100, //  holding an objective for a tick
  siegeWin: 300, //  the guild that takes Tương Dương
  arenaWin: 20, //   one Luận Kiếm round won
  arenaLoss: 5, //   consolation for a round lost
  arenaRank: 200, // the weekly ladder payout
});
const EARN_SALE = Object.freeze({
  siegeJoin: SIEGE,
  siegeKill: SIEGE,
  siegeHold: SIEGE,
  siegeWin: SIEGE,
  arenaWin: ARENA,
  arenaLoss: ARENA,
  arenaRank: ARENA,
});

const rowsOf = (sale, goods) =>
  shop.filter((shopRow) => shopRow.sale === sale && shopRow.type === goods);
function hashOf(sale, goods) {
  let hash = 0x811c9dc5;
  for (const shopRow of rowsOf(sale, goods))
    for (const part of [shopRow.id, shopRow.item, shopRow.price]) {
      hash = (hash ^ (part & 0xff)) >>> 0;
      hash = Math.imul(hash, 0x01000193) >>> 0;
      hash = (hash ^ ((part >>> 8) & 0xffff)) >>> 0;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
  return hash >>> 0;
}
// Danh vọng is wiped every Monday at 00:00 (the panel's own red note). The server day
// boundary is UTC+7, the same offset the mall's daily limits use.
function weekKey(timestamp) {
  const date = new Date(timestamp + 7 * 3600000),
    monday = (date.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - monday))
    .toISOString()
    .slice(0, 10);
}

module.exports = function createPrestige({
  send,
  save,
  inventory,
  onChange = () => {},
  // The Luận Kiếm pool is also the arena module's score. When that module is wired in it
  // owns both the number and packet 936, so hand the pool over instead of duplicating it:
  // `{ get(role) -> number, set(role, value) }`.
  arenaPool = null,
  now = Date.now,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  function init(role) {
    role.prestige ||= { siege: 0, arena: 0, week: weekKey(now()) };
    const week = weekKey(now());
    if (role.prestige.week !== week) {
      role.prestige.week = week;
      role.prestige.siege = 0;
      role.prestige.arena = 0;
    }
    return role.prestige;
  }
  const external = (sale) => sale === ARENA && !!arenaPool;
  function balance(role, sale) {
    const state = init(role);
    return external(sale) ? arenaPool.get(role) || 0 : state[FIELD[sale]] || 0;
  }
  function setBalance(role, sale, value) {
    if (external(sale)) arenaPool.set(role, value);
    else init(role)[FIELD[sale]] = value;
  }
  function push(ws, sale) {
    // The Thành Chiến balance rides on the character attribute packet (1210, field
    // `prestige`), which app/gameplay owns; ask the host to resend it.
    if (sale !== ARENA) onChange(ws);
    else if (!arenaPool) send(ws, S_ARENA_BALANCE, (writer) => writer.i32(balance(ws.role, ARENA)));
  }
  function list(ws, sale, goods, clientHash) {
    const rows = rowsOf(sale, goods),
      hash = hashOf(sale, goods),
      same = clientHash !== 0 && clientHash === hash;
    send(ws, S_LIST, (writer) => {
      writer
        .u8(sale)
        .u8(goods)
        .i32(balance(ws.role, sale))
        .u32(hash)
        .u8(same ? 1 : 0);
      if (same) return;
      writer.u8(rows.length);
      for (const row of rows) writer.i32(row.id).i32(row.item).i32(row.price);
      // No per-row `ware` preview block: the original equipment instances behind these
      // rows were not captured, and the client's reader stops when the body runs out.
    });
  }
  function buy(ws, id, count) {
    const role = ws.role,
      row = shop.find((value) => value.id === id && SALES.includes(value.sale));
    if (!row) return 'Vật phẩm không có trong cửa hàng Danh vọng.';
    if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT)
      return 'Số lượng mua không hợp lệ.';
    const cost = row.price * count;
    if (!Number.isSafeInteger(cost)) return 'Số lượng mua không hợp lệ.';
    const have = balance(role, row.sale);
    if (have < cost) return 'Rất tiếc, ' + SALE_NAMES[row.sale] + ' không đủ.';
    if (!inventory?.grant?.(role, row.item, count))
      return (
        'Túi đã đầy, hoặc vật phẩm "' +
        row.name +
        '" chưa có trong danh mục vật phẩm của server local.'
      );
    setBalance(role, row.sale, have - cost);
    save();
    inventory?.snapshot?.(ws);
    send(ws, S_BOUGHT, (writer) =>
      writer.u8(row.sale).i32(balance(role, row.sale)).i32(row.id).u16(count),
    );
    push(ws, row.sale);
    return null;
  }
  function award(ws, sale, amount) {
    const role = ws.role;
    if (!SALES.includes(sale) || !Number.isInteger(amount) || amount <= 0)
      return 'Danh vọng không hợp lệ.';
    if ((role.level || 1) < MIN_LEVEL)
      return 'Cần đạt cấp ' + MIN_LEVEL + ' mới nhận được ' + SALE_NAMES[sale] + '.';
    setBalance(role, sale, balance(role, sale) + amount);
    save();
    push(ws, sale);
    return null;
  }
  // The named hook a siege/arena module uses, so the sampled numbers live in one place.
  function awardEvent(ws, event, times = 1) {
    const sale = EARN_SALE[event];
    if (!sale) return 'Danh vọng không hợp lệ.';
    if (!Number.isInteger(times) || times < 1) return 'Danh vọng không hợp lệ.';
    return award(ws, sale, EARN[event] * times);
  }
  function handle(ws, id, body) {
    if (id !== C_LIST && id !== C_BUY) return false;
    if (body.length !== 6) throw Error('prestige packet length');
    if (!ws.ready) return true;
    if (id === C_LIST) {
      const sale = body[0],
        goods = body[1];
      if (!SALES.includes(sale) || !GOODS.includes(goods)) return true;
      list(ws, sale, goods, body.readUInt32BE(2));
      return true;
    }
    const err = buy(ws, body.readInt32BE(0), body.readUInt16BE(4));
    if (err) notice(ws, err);
    return true;
  }
  return {
    init,
    handle,
    list,
    buy,
    award,
    awardEvent,
    earn: { ...EARN },
    balance,
    siege: (role) => balance(role, SIEGE),
    arena: (role) => balance(role, ARENA),
    rows: rowsOf,
    hash: hashOf,
    login(ws) {
      init(ws.role);
      // Skipped when the arena module owns the pool: it pushes 936 from its own login.
      if (!arenaPool) send(ws, S_ARENA_BALANCE, (writer) => writer.i32(balance(ws.role, ARENA)));
    },
  };
};
module.exports.weekKey = weekKey;
module.exports.shop = shop;
module.exports.packets = {
  C_LIST,
  C_BUY,
  S_LIST,
  S_BOUGHT,
  S_ARENA_BALANCE,
  sizes: { [C_LIST]: 6, [C_BUY]: 6 },
};
module.exports.constants = { SIEGE, ARENA, GOODS, MAX_COUNT, MIN_LEVEL };
// Sampled local balance, not captured data. See docs/PROTOCOL-DANH-VONG.md.
module.exports.earn = EARN;
module.exports.earnSale = EARN_SALE;
