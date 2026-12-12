// Outgoing packets about the player's own character: sheet, HUD, resources, skill catalog and look.
const timing = require('../../combat/timing.cjs');
const { bonus: skillBonus } = require('../../combat/skill-stats.cjs');
const { definitions, byId, chuongMp } = require('./skill-catalog.cjs');
const { requiredExp } = require('../character/progression.cjs');
const appearance = require('../character/appearance.cjs');

function createPlayerPackets({ send, world, game }) {
  function syncJumpAppearance(ws) {
    const flags = require('../../movement/jump-appearance.cjs').flags(ws.role);
    ws.lastJumpAppearance = flags;
    game.jump.state(ws);
    showLook(ws);
  }

  function resources(ws) {
    send(ws, 212, (writer) => writer.i32(game.mana(ws)).i32(game.stats(ws.role).mp));
    send(ws, 822, (writer) => writer.i32(game.jump.pp(ws)).i32(game.stats(ws.role).pp));
  }

  function sheet(ws) {
    const role = ws.role,
      totals = game.stats(role);
    send(ws, 380, (writer) => {
      writer
        .u16(role.level)
        .f64(role.exp || 0)
        .f64(requiredExp(role.level))
        .i32(game.currentHp(role))
        .i32(totals.hp)
        .i32(totals.mp)
        .i32(totals.pp)
        .i32(totals.atk)
        .i32(totals.def)
        .i32(totals.crit)
        .i32(totals.dodge)
        .u16(timing.attackSpeed(role))
        .u16(game.movementSpeed(ws))
        .i32(role.free);
      for (const point of role.points) writer.i32(point);
      writer.f64(role.copper);
    });
    info(ws);
    // Every worn-gear change (equip, unequip, upgrade) ends in sheet(); S1214 goes out only on a change.
    game.equipSets.sync(ws);
    // So does every Hộ Thân Phù change: resend S1406 when the skill bonuses moved. Before state() has
    // sent the first one (login), it waits for state().
    if (ws.skillAppend !== undefined) append(ws, { onlyIfChanged: true });
  }
  function info(ws) {
    let role = ws.role,
      totals = game.stats(role);
    send(ws, 1210, (writer) =>
      writer
        .u8(role.party)
        .u8(role.head)
        .str('')
        .str('')
        .i32(0)
        .i32(role.zhenqi.now)
        .i32(role.zhenqi.max)
        .i32(game.mana(ws))
        .i32(totals.mp)
        .i32(game.jump.pp(ws))
        .i32(totals.pp)
        // 12th field: DV Thành Chiến, the siege half of Danh vọng (the arena half rides packet 936).
        .i32(game.prestige.siege(role))
        .u8(0),
    );
  }
  function self(ws) {
    let role = ws.role,
      totals = game.stats(role);
    send(ws, 113, (writer) =>
      writer
        .u16(role.level)
        .f64(role.exp || 0)
        .f64(requiredExp(role.level))
        .i32(game.currentHp(role))
        .i32(totals.hp)
        .i32(totals.atk)
        .i32(totals.def)
        .f64(role.copper),
    );
  }
  function catalog(ws) {
    send(ws, 210, (writer) => {
      writer.u16(definitions.length);
      for (const definition of definitions)
        writer
          .i32(definition.id)
          .str(definition.name)
          .str(definition.desc)
          .i32(definition.icon)
          .u8(definition.party)
          .u16(definition.needLevel)
          .u8(definition.mode)
          .u8(definition.range)
          .u8(definition.maxTargets)
          .i32(definition.e0)
          .i32(definition.e1)
          .i32(definition.e2)
          .i32(definition.sound)
          .u8(definition.tab)
          .u8(definition.showOrder)
          .u8(definition.scope);
    });
    send(ws, 1400, (writer) => {
      writer.u16(definitions.length);
      for (const definition of definitions)
        writer
          .i32(definition.id)
          .i32(definition.book || 0)
          .i32(definition.bookIcon || 0)
          .i32(definition.iconBig || definition.icon)
          .u8(definition.skillType || 2)
          .u8(definition.depParam || 0)
          .u16(definition.depValue || 0)
          .u16(definition.bangGong || 0)
          .u32(definition.cdOwn || 0)
          .u8(definition.flags || 0);
    });
    state(ws);
  }
  function state(ws) {
    const role = ws.role,
      totals = game.stats(role),
      known = Object.entries(role.known);
    send(ws, 211, (writer) => {
      writer.u8(role.party).u8(0).i32(game.mana(ws)).i32(totals.mp).u8(known.length);
      for (const [id, key] of known)
        writer
          .i32(+id)
          .u16(key.level)
          .u8(key.slot)
          .u16(
            +id === 50000
              ? 0
              : (chuongMp(+id, key.level) ?? (game.runtime.rule(+id)?.parameters.mp_cost || 10)),
          )
          .u32(timing.cooldown(role, byId.get(+id) || { id: +id }))
          .u32(Math.max(0, (ws.role.combat.cooldowns?.[id] || 0) - Date.now()))
          .u32(timing.cooldown(role, byId.get(+id) || { id: +id }));
    });
    send(ws, 1212, (writer) => {
      writer.f64(known.reduce((sum, [, key]) => sum + key.level, 0)).u8(known.length);
      for (const [id, key] of known)
        writer
          .i32(+id)
          .u16(key.level)
          .u16(key.level + 1)
          .f64(100 * key.level)
          .i32(0)
          .i32(0)
          .u8(key.level >= role.level ? 1 : 0);
    });
    append(ws);
    showLook(ws);
  }
  // S1406 Append (character/skill-tree/1-track-view.js): u8 n · n × (i32 skill, u16 levels). The
  // levels each learned skill gets on top of its own (worn Hộ Thân Phù, Dịch Cân Kinh, Giáng Long);
  // the client shows them as "200+10". Sent with every state(), so an emptied list clears the old
  // bonus; sheet() sends it only when it changed (ws.skillAppend holds the last one sent).
  function append(ws, { onlyIfChanged = false } = {}) {
    const bonuses = Object.keys(ws.role.known)
      .map((id) => [+id, Math.min(0xffff, skillBonus(ws.role, +id))])
      .filter(([, levels]) => levels > 0);
    const sent = JSON.stringify(bonuses);
    if (onlyIfChanged && sent === ws.skillAppend) return;
    ws.skillAppend = sent;
    send(ws, 1406, (writer) => {
      writer.u8(bonuses.length);
      for (const [id, levels] of bonuses) writer.i32(id).u16(levels);
    });
  }
  // S116: how the character looks, to everyone who sees it.
  function showLook(ws) {
    if (!ws.entity) return;
    for (const peer of world.observers(ws.entity))
      send(peer, 116, (writer) => {
        writer.u32(ws.role.id);
        appearance.write(writer, ws.role);
      });
  }

  function notice(ws, text) {
    send(ws, 112, (writer) => writer.u8(1).str(text));
  }

  return { syncJumpAppearance, resources, sheet, info, self, catalog, state, showLook, notice };
}

module.exports = { createPlayerPackets };
