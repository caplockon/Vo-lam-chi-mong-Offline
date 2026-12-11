// Lục Long (six-dragons) + Kim Phụng Điêu — ported from newer build 29ee050459b0, module m-luc-long.
//   Panel + store/packets: src/chunk-RNZ24AE2.js (enums `P`/`j`; readers `K`/`z`; socket wiring main.js).
//   C 0xc52 (3154) Open:  (empty)
//   S 0xc53 (3155) State: u8 long, u8 dieu, i32 (ignored), i32 (ignored)
//   S 0xc54 (3156) Cfg:   u8 slotCount, slotCount*(i32 pos, u8 slot, i32 ma0, i32 mon10, i32 skill),
//                         u16 monCount, monCount*(i32 monId, u8 star, f64 attack, f64 defence,
//                         f64 crit, f64 dodge, f64 hp, i32 voCong), i32 voCongMax
// ADD-SAFE: 3154-3156 are a fresh range the mirrored build 7c1bebf98598 never uses -> dormant for it.
// A role owns a dragon kind only when flagged (admin / future equip hook); the mirror owns neither, so
// State is {0,0} and Cfg is empty. The slot skill/mon10 ids come from the captured client config; the
// `mon` star-stat table is server-authoritative (server/data/newer-build/luc-long.json, empty by default, LOCAL).
// See docs/PROTOCOL-LUC-LONG.md.
const rules = require('../../../data/newer-build/luc-long.json');

const C_OPEN = 0xc52,
  S_STATE = 0xc53,
  S_CFG = 0xc54;
const KINDS = ['long', 'dieu'];

function init(role) {
  role.luclong ||= { long: false, dieu: false };
  const luclong = role.luclong;
  luclong.long = !!luclong.long;
  luclong.dieu = !!luclong.dieu;
  return luclong;
}
const owns = (dragons) => dragons.long || dragons.dieu;

module.exports = function createLucLong({ send, save = () => {} }) {
  function state(ws) {
    const state = init(ws.role);
    send(ws, S_STATE, (writer) =>
      writer
        .u8(state.long ? 1 : 0)
        .u8(state.dieu ? 1 : 0)
        .i32(0)
        .i32(0),
    );
  }
  function cfg(ws) {
    const state = init(ws.role);
    // Slots for the kinds the role owns, built from the captured client config.
    const slots = [];
    for (const key of KINDS) {
      if (!state[key]) continue;
      const kind = rules.kinds[key];
      for (let i = 0; i < kind.skills.length; i++)
        slots.push({
          pos: i,
          slot: i,
          ma0: 0,
          mon10: kind.mon10[i] | 0,
          skill: kind.skills[i] | 0,
        });
    }
    const mon = Array.isArray(rules.mon) ? rules.mon : []; // LOCAL: empty by default (server-authoritative)
    send(ws, S_CFG, (writer) => {
      writer.u8(Math.min(255, slots.length));
      for (const slot of slots)
        writer.i32(slot.pos).u8(slot.slot).i32(slot.ma0).i32(slot.mon10).i32(slot.skill);
      writer.u16(Math.min(0xffff, mon.length));
      for (const monsterRow of mon)
        writer
          .i32(monsterRow.monId | 0)
          .u8(monsterRow.star | 0)
          .f64(monsterRow.attack || 0)
          .f64(monsterRow.defence || 0)
          .f64(monsterRow.crit || 0)
          .f64(monsterRow.dodge || 0)
          .f64(monsterRow.hp || 0)
          .i32(monsterRow.voCong | 0);
      writer.i32(rules.voCongMax | 0);
    });
  }
  function open(ws) {
    init(ws.role);
    state(ws);
    cfg(ws);
  }

  function handle(ws, id, body) {
    if (id !== C_OPEN) return false;
    if (body.length !== 0) throw Error('luclong open length');
    if (ws.ready) open(ws);
    return true;
  }
  // Dormant for the mirror: only push if the role actually owns a dragon kind.
  function login(ws) {
    if (owns(init(ws.role))) open(ws);
  }

  return {
    init,
    handle,
    login,
    state,
    cfg,
    packets: { C_OPEN, S_STATE, S_CFG, sizes: { [C_OPEN]: 0 } },
  };
};
module.exports.init = init;
module.exports.packets = { C_OPEN, S_STATE, S_CFG, sizes: { [C_OPEN]: 0 } };
module.exports.rules = rules;
