// Bày bán / Mua hàng (随身摊位, the portable player stall). Wire layout from the original client,
// build 7c1bebf98598:
// - src/chunk-BIDSEZE7.js exports the client ids (`S`), server ids (`f`), the default open rows
//   (`r` = 10), the most rows a stall can open (`d` = 20), the stall-name and search-key lengths
//   (`L` = 18, `w` = 12), the search kinds (`b`), the sale-log length (`h` = 20) and the readers
//   (`l`: readMine, readShop, readMarket, readSold).
// - src/main.js module "stall" builds the requests: List `i16 slot, i32 copper, i32 gold`,
//   Remove `i16 slot`, Name `str`, View `i32 owner`, Buy `i32 owner, i16 slot, u32 lot, i32 itemId,
//   i32 copper, i32 gold, i32 count`, Market `i16 page, u8 kind, str key`. The market list shows
//   10 rows a page (its row number is `(page-1)*10+i`).
//
// A listed stack leaves the bag and is held on the seller's role (`role.stall.rows`) until it is
// sold, taken back, or expires; expired stock goes back by mail. Listings persist offline and can
// be bought from an offline seller, whose money is credited directly. The price is the whole
// stack's, in đồng and/or tpoint.
const { reader, writeRecord, itemName, fold } = require('./economy-wire.cjs');

const CLIENT_PACKET = { List: 2120, Remove: 2121, Name: 2122, View: 2123, Buy: 2124, Market: 2125 };
const SERVER_PACKET = { Mine: 2140, View: 2141, Market: 2142, Sold: 2143 };
const KIND = { Seller: 0, Item: 1, Soul: 2, None: 10 };
const OPEN = 10,
  OPEN_MAX = 20,
  NAME_MAX = 18,
  KEY_MAX = 12,
  LOG_MAX = 20,
  PER_PAGE = 10;
const LISTING_MS = 3 * 86400000; // local rule: unsold stock goes home by mail after 3 days
const SWEEP_MS = 30000;
const ids = new Set(Object.values(CLIENT_PACKET));

module.exports = function stall({
  send,
  clients,
  roles,
  save,
  inventory,
  mail,
  refresh = () => {},
  now = Date.now,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  const online = (role) => [...clients].find((client) => client.role === role);
  function state(role) {
    role.stall ??= { name: '', open: OPEN, rows: [], next: 1, log: [] };
    return role.stall;
  }
  function rows(writer, stall) {
    writer.u8(stall.rows.length);
    for (const row of stall.rows)
      writeRecord(writer, row.item, row.slot).i32(row.copper).i32(row.gold).u32(row.lot);
  }
  function mine(ws) {
    const playerState = state(ws.role);
    send(ws, SERVER_PACKET.Mine, (writer) => {
      writer.str(playerState.name);
      rows(writer, playerState);
      writer.u8(playerState.open);
    });
  }
  function view(ws, owner) {
    const playerState = state(owner);
    send(ws, SERVER_PACKET.View, (writer) => {
      writer
        .i32(owner.id)
        .str(owner.name)
        .u16(owner.level || 1)
        .str(playerState.name);
      rows(writer, playerState);
    });
  }
  function sold(ws, entry) {
    const date = new Date(entry.at + 7 * 3600000); // the game runs on Vietnam time
    send(ws, SERVER_PACKET.Sold, (writer) =>
      writer
        .u8(date.getUTCHours())
        .u8(date.getUTCMinutes())
        .u8(date.getUTCSeconds())
        .str(entry.buyer)
        .str(entry.item)
        .i32(entry.copper)
        .i32(entry.gold),
    );
  }
  function login(ws) {
    sweep(true);
    mine(ws);
    for (const entry of state(ws.role).log) sold(ws, entry);
  }

  // Expired stock goes back to its seller by mail, online or not.
  let swept = 0;
  function sweep(force = false) {
    const at = now();
    if (!force && at - swept < SWEEP_MS) return;
    swept = at;
    for (const role of roles()) {
      const stall = role.stall;
      if (!stall?.rows.length) continue;
      const old = stall.rows.filter((row) => row.at + LISTING_MS <= at);
      if (!old.length) continue;
      stall.rows = stall.rows.filter((row) => !old.includes(row));
      for (const row of old) {
        const { slot, ...item } = row.item;
        mail.deliver(role, {
          from: 'Gian hàng',
          title: 'Hàng bày bán đã hết hạn',
          body: `Món hàng [${itemName(item.id)}] x${item.count} đã hết hạn bày bán và được gửi trả lại.`,
          items: [item],
        });
      }
      save();
      const ws = online(role);
      if (ws) mine(ws);
    }
  }

  function list(ws, slot, copper, gold) {
    const role = ws.role,
      playerState = state(role),
      inv = role.inventory;
    if (copper < 0 || gold < 0) return;
    if (copper === 0 && gold === 0) return notice(ws, 'Tổng giá vật phẩm không được là 0!');
    if (playerState.rows.length >= playerState.open)
      return notice(ws, `Bày bán đã đạt giới hạn ${playerState.open} món!`);
    const entry =
      slot >= 100 && slot < 100 + inv.pages * 30
        ? inv.slots.find((entry) => entry.slot === slot)
        : null;
    if (!entry) return;
    if (entry.bind) return notice(ws, 'Vật phẩm đã khóa, không thể bày bán.');
    if (ws.trade) return notice(ws, 'Đang giao dịch, không thể bày bán.');
    const [item] = inventory.take(role, [{ slot, id: entry.id, count: entry.count }]) || [];
    if (!item) return;
    const used = new Set(playerState.rows.map((row) => row.slot));
    let at = 1;
    while (used.has(at)) at++;
    playerState.rows.push({ lot: playerState.next++, slot: at, item, copper, gold, at: now() });
    save();
    inventory.snapshot(ws);
    mine(ws);
  }
  function remove(ws, slot) {
    const role = ws.role,
      playerState = state(role),
      row = playerState.rows.find((row) => row.slot === slot);
    if (!row) return;
    const { slot: _, ...item } = row.item;
    if (!inventory.receive(role, [item])) return notice(ws, 'Túi đồ đã đầy, không thể cất hàng.');
    playerState.rows = playerState.rows.filter((entry) => entry !== row);
    save();
    inventory.snapshot(ws);
    mine(ws);
  }
  function buy(ws, ownerId, want) {
    const role = ws.role,
      owner = roles().find((role) => role.id === ownerId);
    if (!owner) return notice(ws, 'Không tìm thấy gian hàng.');
    if (owner === role) return notice(ws, 'Không thể mua hàng của chính mình.');
    const playerState = state(owner),
      row = playerState.rows.find((row) => row.lot === want.lot && row.slot === want.slot);
    if (
      !row ||
      row.item.id !== want.id ||
      row.item.count !== want.count ||
      row.copper !== want.copper ||
      row.gold !== want.gold
    ) {
      view(ws, owner);
      return notice(ws, 'Món hàng đã được bán hoặc đã thay đổi.');
    }
    role.wallet ??= { gold: 0, locked: 0 };
    owner.wallet ??= { gold: 0, locked: 0 };
    if ((role.copper || 0) < row.copper) return notice(ws, 'Không đủ đồng.');
    if ((role.wallet.gold || 0) < row.gold) return notice(ws, 'Không đủ tpoint.');
    const copper = (owner.copper || 0) + row.copper,
      gold = (owner.wallet.gold || 0) + row.gold;
    if (!Number.isSafeInteger(copper) || !Number.isSafeInteger(gold))
      return notice(ws, 'Người bán không thể nhận thêm tiền.');
    const { slot, ...item } = row.item;
    if (!inventory.receive(role, [item])) return notice(ws, 'Túi đồ không đủ chỗ.');
    playerState.rows = playerState.rows.filter((entry) => entry !== row);
    role.copper -= row.copper;
    role.wallet.gold -= row.gold;
    owner.copper = copper;
    owner.wallet.gold = gold;
    const entry = {
      at: now(),
      buyer: role.name,
      item: itemName(item.id),
      copper: row.copper,
      gold: row.gold,
    };
    playerState.log.push(entry);
    if (playerState.log.length > LOG_MAX)
      playerState.log.splice(0, playerState.log.length - LOG_MAX);
    save();
    inventory.snapshot(ws);
    inventory.wallet(ws);
    refresh(ws);
    view(ws, owner);
    notice(ws, `Đã mua [${entry.item}] x${item.count}.`);
    const seller = online(owner);
    if (seller) {
      mine(seller);
      sold(seller, entry);
      inventory.wallet(seller);
      refresh(seller);
    } else
      mail.deliver(owner, {
        from: 'Gian hàng',
        title: 'Hàng đã bán',
        body: `${role.name} mua [${entry.item}] x${item.count}, bạn nhận được ${row.copper} đồng và ${row.gold} tpoint.`,
      });
  }
  function market(ws, pageNumber, kind, key) {
    const searchKey = fold(key.slice(0, KEY_MAX));
    const match = (role) => {
      if (kind === KIND.None || !searchKey) return true;
      if (kind === KIND.Seller) return fold(role.name).includes(searchKey);
      if (kind === KIND.Item)
        return role.stall.rows.some((row) => fold(itemName(row.item.id)).includes(searchKey));
      return false; // KIND.Soul: mounts are not sold on this server
    };
    const all = roles().filter((role) => role.stall?.rows.length && match(role));
    const pages = Math.max(1, Math.ceil(all.length / PER_PAGE)),
      at = Math.min(Math.max(1, pageNumber), pages);
    const shown = all.slice((at - 1) * PER_PAGE, at * PER_PAGE);
    send(ws, SERVER_PACKET.Market, (writer) => {
      writer.i16(pages).i16(at).u8(shown.length);
      for (const role of shown)
        writer
          .i32(role.id)
          .str(role.name)
          .i32(role.level || 1)
          .str(role.stall.name)
          .u8(role.stall.rows.length)
          .u8(0);
      writer.i16(all.length);
    });
  }

  function handle(ws, id, body) {
    if (!ids.has(id)) return false;
    const packetReader = reader(body, 0, 'stall');
    if (id === CLIENT_PACKET.List) {
      const slot = packetReader.i16(),
        copper = packetReader.i32(),
        gold = packetReader.i32();
      packetReader.end();
      list(ws, slot, copper, gold);
    } else if (id === CLIENT_PACKET.Remove) {
      const slot = packetReader.i16();
      packetReader.end();
      remove(ws, slot);
    } else if (id === CLIENT_PACKET.Name) {
      const name = [...packetReader.str().trim()].slice(0, NAME_MAX).join('');
      packetReader.end();
      state(ws.role).name = name;
      save();
      mine(ws);
    } else if (id === CLIENT_PACKET.View) {
      // Read the i32 once: inside find() it was re-read per role and threw past the body end.
      const ownerId = packetReader.i32();
      packetReader.end();
      const owner = roles().find((role) => role.id === ownerId);
      sweep();
      if (owner) view(ws, owner);
      else notice(ws, 'Không tìm thấy gian hàng.');
    } else if (id === CLIENT_PACKET.Buy) {
      const owner = packetReader.i32(),
        want = {
          slot: packetReader.i16(),
          lot: packetReader.u32(),
          id: packetReader.i32(),
          copper: packetReader.i32(),
          gold: packetReader.i32(),
          count: packetReader.i32(),
        };
      packetReader.end();
      sweep();
      buy(ws, owner, want);
    } else if (id === CLIENT_PACKET.Market) {
      const pageNumber = packetReader.i16(),
        kind = packetReader.u8(),
        key = packetReader.str();
      packetReader.end();
      sweep();
      market(ws, pageNumber, kind, key);
    }
    return true;
  }

  return { handle, login, tick: () => sweep(), sweep, state };
};
Object.assign(module.exports, {
  C: CLIENT_PACKET,
  S: SERVER_PACKET,
  KIND,
  OPEN,
  OPEN_MAX,
  LISTING_MS,
});
