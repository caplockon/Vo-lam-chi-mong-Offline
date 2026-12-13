// Outgoing mount packets: list, details, gear and the fighting mount.
const { growth, init, tier, model } = require('./records.cjs');

function createMountPackets({ send, speed, inventory, now }) {
  function list(ws) {
    const state = init(ws.role);
    send(ws, 360, (writer) => {
      writer.u8(state.maxSlot).u8(state.list.length);
      for (const mount of state.list) {
        const definition = model(mount);
        writer
          .i32(mount.id)
          .i32(mount.horseId)
          .str(definition.name)
          .i32(definition.avatar)
          .i32(mount.icon || definition.avatar)
          .u8(tier(mount))
          .u16(mount.grade)
          .u16(mount.statBase.useLevel)
          .i16(growth.values(mount)[8])
          .i32(growth.values(mount)[3])
          .i32(growth.values(mount)[4])
          .i32(growth.values(mount)[5])
          .i32(growth.values(mount)[6])
          .i32(growth.values(mount)[0])
          .u8(1)
          .f64(0)
          .f64(0);
      }
    });
  }
  function state(ws) {
    const state = init(ws.role);
    send(ws, 361, (writer) => writer.i32(state.rideId).u16(speed(ws)).u8(1));
  }
  function info(ws, mount) {
    growth.prepare(mount);
    const definition = model(mount);
    send(ws, 1350, (writer) => {
      writer
        .i32(mount.id)
        .i32(mount.horseId)
        .str(definition.name)
        .i32(definition.avatar)
        .i32(mount.icon || definition.avatar)
        .u8(init(ws.role).rideId === mount.id ? 1 : init(ws.role).fightId === mount.id ? 2 : 0)
        .u8(tier(mount))
        .u16(mount.grade)
        .i32(mount.savvy)
        .i32(mount.statBase.cost)
        .f64(mount.exp)
        .f64(growth.expMax(mount))
        .i32(100)
        .i32(100);
      for (let i = 0; i < 4; i++)
        writer.i32(mount.pots[i]).i32(growth.potCaps(mount)[i]).i32(mount.extra[i]);
      writer.u8(mount.skills.length);
      for (const id of mount.skills) writer.i32(id);
      const adds = growth
        .baseValues(mount)
        .map((baseValue, i) => baseValue + (inventory?.mountBonuses(mount)[i] || 0));
      for (const add of adds) writer.f64(add);
      for (const dreamValue of growth.dreamValues(mount)) writer.f64(dreamValue);
      writer
        .i32(mount.dream)
        .i32(mount.dreamSavvy || 0)
        .i32(mount.dreamSkill || 0)
        .i32(mount.dreamPot || 0)
        .i32(mount.dreamPills || 0)
        .u8(0)
        .u8(1);
    });
    gearPacket(ws, mount);
    send(ws, 1354, (writer) =>
      writer
        .i32(mount.id)
        .u8(mount.god ? 2 : 0)
        .i16(0)
        .f64(mount.apt[0])
        .f64(mount.apt[1])
        .f64(mount.apt[3])
        .u8(0),
    );
  }
  function gearPacket(ws, mount) {
    if (!inventory) return;
    send(ws, 1771, (writer) => {
      writer.i32(mount.id).u8(mount.gear.length);
      for (const item of mount.gear) inventory.writeItem(writer, item);
    });
  }
  function fightState(ws) {
    const state = init(ws.role),
      mount = state.list.find((mount) => mount.id === state.fightId);
    send(ws, 2090, (writer) => {
      writer
        .i32(mount?.id || 0)
        .i32(mount?.horseId || 0)
        .u16(mount?.grade || 0)
        .u8(mount?.skills.length || 0);
      for (const id of mount?.skills || []) {
        const cooldown = Math.max(0, (mount.cooldowns[id] || 0) - now());
        writer.i32(id).u32(cooldown).u32(cooldown);
      }
    });
  }

  return { list, state, info, fightState };
}

module.exports = { createMountPackets };
