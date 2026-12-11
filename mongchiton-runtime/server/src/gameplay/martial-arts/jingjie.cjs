// Cảnh giới (Jingjie) — system 3 of the character window's "Mạch / Rèn luyện / Cảnh Giới / Đan điền"
// tab group: the ten-realm Tàng Kinh Các ladder. Protocol and captured constants:
// docs/PROTOCOL-CANH-GIOI.md. Not to be confused with the derived võ học cảnh giới badge in
// appearance.cjs (look kind 52), which is a different system sharing the word and the art folder.
//   C 740 open (u8 system, u32 version)   C 743 action (u8 op, i32 value)
//   S 750 config (system 3)   S 755 state   S 758 result
// Balance lives in ../../data/jingjie.json; read its "source" field before trusting a number.
const cfg = require('../../../data/martial-arts/jingjie.json');

const SYSTEM = 3;
const C_OPEN = 740,
  C_ACT = 743,
  S_CONFIG = 750,
  S_STATE = 755,
  S_RESULT = 758,
  S_NOTICE = 112;
const ACT = { Upgrade: 1, Weilie: 2 };
const STATUS = { Fail: 0, OK: 1, Refused: 2 };

function init(role) {
  // `floor` is the highest Tàng Kinh Các floor cleared. The dungeon (scenes 20231-20240) is not
  // implemented, so it defaults to cfg.top: the floor requirement is treated as already satisfied
  // rather than blocking the whole ladder. The admin panel can lower it to re-impose the gate.
  role.jingjie ||= {
    level: 0,
    floor: cfg.top,
    zhufu: 0,
    weilie: false,
    nextActionAt: 0,
  };
  const j = role.jingjie;
  j.level = Math.max(0, Math.min(cfg.top, j.level | 0));
  j.floor = Math.max(0, Math.min(cfg.top, j.floor | 0));
  j.zhufu = Math.max(0, j.zhufu | 0);
  j.weilie = !!j.weilie || j.level >= cfg.top;
  return j;
}

// [atk, def, crit, dodge, hp, mp, pp]. Realms fill atk/def/hp/mp/pp (`sp` is the client's name for
// the pp/thể lực slot); Vị Liệt Tiên Ban adds the five captured flat numbers on top.
function add(role) {
  const j = init(role),
    sum = Array(7).fill(0);
  for (const row of cfg.levels.slice(0, j.level)) {
    sum[0] += row.atk;
    sum[1] += row.def;
    sum[4] += row.hp;
    sum[5] += row.mp;
    sum[6] += row.sp;
  }
  if (j.weilie) {
    sum[0] += cfg.weilie.atk;
    sum[1] += cfg.weilie.def;
    sum[2] += cfg.weilie.crit;
    sum[3] += cfg.weilie.dodge;
    sum[4] += cfg.weilie.hp;
  }
  return sum;
}

// "+N Tầng" for môn phái / giang hồ / khác võ học. A skill-level bonus the skill runtime reads, not
// a stat; stats() must not fold it in.
function tiers(role) {
  const j = init(role),
    out = { attPhai: 0, attGiangHo: 0, attOther: 0 };
  for (const row of cfg.levels.slice(0, j.level)) {
    out.attPhai += row.attPhai;
    out.attGiangHo += row.attGiangHo;
    out.attOther += row.attOther;
  }
  return out;
}

// The Vị Liệt Tiên Ban special is a proc plus two multipliers, which the additive vector cannot
// carry. Returned here so a combat integration can read it instead of it being silently dropped.
function special(role) {
  return init(role).weilie ? { ...cfg.weilie.special } : null;
}

module.exports = function createJingjie({
  send,
  save,
  onChange,
  random = Math.random,
  now = Date.now,
}) {
  function config(ws) {
    send(ws, S_CONFIG, (writer) => {
      writer.u8(SYSTEM).u32(cfg.version).u8(cfg.top);
      for (const row of cfg.levels)
        writer
          .u8(row.id)
          .str(row.name)
          .str(row.desc)
          .str(row.descTupo)
          .i32(row.atk)
          .i32(row.def)
          .i32(row.hp)
          .i32(row.mp)
          .i32(row.sp)
          .u8(row.attPhai)
          .u8(row.attGiangHo)
          .u8(row.attOther)
          .i32(row.itemId)
          .i32(row.itemCount)
          .u16(row.prob)
          .i32(row.zhufuMax);
      writer.i32(cfg.itemStone).u8(cfg.items.length);
      for (const item of cfg.items) writer.i32(item.id).str(item.name).i32(item.icon);
    });
  }

  // `open` is always 1. The original gated the ladder on the Tàng Kinh Các dungeon; see the doc.
  function state(ws) {
    const j = init(ws.role);
    send(ws, S_STATE, (writer) =>
      writer
        .u8(1)
        .u8(j.level)
        .u8(j.floor)
        .i32(j.zhufu)
        .u8(j.weilie ? 1 : 0),
    );
  }

  function result(ws, act, status, first = 0, second = 0) {
    send(ws, S_RESULT, (writer) => writer.u8(SYSTEM).u8(act).u8(status).i32(first).i32(second));
  }

  function refuse(ws, act, text) {
    send(ws, S_NOTICE, (writer) => writer.u8(1).str(text));
    result(ws, act, STATUS.Refused);
    state(ws);
    return true;
  }

  // Count first, then spend, so a partial deduction is impossible. Same shape as meridian.cjs.
  function consume(role, id, count) {
    const slots = role.inventory?.slots || [];
    const have = slots
      .filter((item) => item.id === id)
      .reduce((total, item) => total + item.count, 0);
    if (have < count)
      return 'Không đủ ' + (cfg.items.find((item) => item.id === id)?.name || 'vật phẩm') + '.';
    let left = count;
    for (const item of slots)
      if (item.id === id) {
        const taken = Math.min(left, item.count);
        item.count -= taken;
        left -= taken;
      }
    if (role.inventory) role.inventory.slots = slots.filter((item) => item.count > 0);
    return null;
  }

  function changed(ws) {
    save();
    state(ws);
    onChange(ws);
  }

  function upgrade(ws, j, target) {
    const role = ws.role,
      next = j.level + 1;
    if (j.level >= cfg.top) return refuse(ws, ACT.Upgrade, 'Đã đạt cảnh giới cao nhất.');
    // The panel always sends state.level + 1; anything else is a stale or forged request.
    if (target !== next) return refuse(ws, ACT.Upgrade, 'Lĩnh ngộ cảnh giới trước.');
    if ((role.level || 0) < cfg.minLevel)
      return refuse(
        ws,
        ACT.Upgrade,
        'Cần đạt cấp ' + cfg.minLevel + ' mới lĩnh ngộ được cảnh giới.',
      );
    if (j.floor < next) return refuse(ws, ACT.Upgrade, 'Thông qua Tàng Kinh Các thứ ' + next);
    const row = cfg.levels[j.level];
    const error = consume(role, row.itemId, row.itemCount);
    if (error) return refuse(ws, ACT.Upgrade, error);
    j.nextActionAt = now() + 500;
    const chance = Math.min(
      10000,
      row.prob + Math.floor((j.zhufu * (10000 - row.prob)) / row.zhufuMax),
    );
    if (j.zhufu >= row.zhufuMax || random() * 10000 < chance) {
      j.level = next;
      j.zhufu = 0;
      if (j.level >= cfg.top) j.weilie = true;
      result(ws, ACT.Upgrade, STATUS.OK, j.level);
    } else {
      // "Trị chúc phúc được giữ qua ngày" — blessing is never reset by a day roll.
      j.zhufu = Math.min(row.zhufuMax, j.zhufu + cfg.zhufuPerFail);
      result(ws, ACT.Upgrade, STATUS.Fail, j.level, j.zhufu);
    }
    changed(ws);
    return true;
  }

  function handle(ws, id, body) {
    if (id === C_OPEN) {
      if (body.length !== 5) throw Error('jingjie open length');
      if (body[0] !== SYSTEM) return false;
      init(ws.role);
      config(ws);
      state(ws);
      return true;
    }
    if (id !== C_ACT) return false;
    if (body.length !== 5) throw Error('jingjie action length');
    if (!ws.ready) return true;
    const j = init(ws.role),
      act = body[0],
      value = body.readInt32BE(1);
    if (now() < j.nextActionAt) return refuse(ws, act, 'Đợi thao tác cảnh giới trước hoàn tất.');
    if (act === ACT.Upgrade) return upgrade(ws, j, value);
    // `Weilie` is declared in the client's action enum but never sent by this build: Vị Liệt Tiên
    // Ban turns itself on when the tenth realm is reached.
    if (act === ACT.Weilie)
      return refuse(
        ws,
        act,
        'Vị Liệt Tiên Ban tự kích hoạt khi lĩnh ngộ đủ ' + cfg.top + ' cảnh giới.',
      );
    return refuse(ws, act, 'Thao tác cảnh giới không hợp lệ.');
  }

  return {
    init,
    add,
    tiers,
    special,
    handle,
    state,
    config,
    login: (ws) => state(ws),
  };
};
module.exports.init = init;
module.exports.add = add;
module.exports.tiers = tiers;
module.exports.special = special;
module.exports.packets = {
  SYSTEM,
  C_OPEN,
  C_ACT,
  S_CONFIG,
  S_STATE,
  S_RESULT,
  ACT,
  STATUS,
  sizes: { [C_OPEN]: 5, [C_ACT]: 5 },
};
