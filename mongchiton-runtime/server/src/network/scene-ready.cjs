// C2 scene ready: the client has loaded the map. The player enters the world, and every system sends
// the state its panel needs. This runs again on every map change, not once per session; work that must
// happen once per socket is guarded by ws.loginDone.
const { send } = require('./send.cjs');
const appearance = require('../gameplay/character/appearance.cjs');

function createSceneReady({ world, gameplay, titles }) {
  // S103 entry of a player.
  function writeEntity(writer, role) {
    const [hp, maxHp] = gameplay.pvp.vitals(role);
    writer
      .u32(role.id)
      .u8(1)
      .str(role.name)
      .i32(0)
      .i32(role.body)
      .u8(role.sex)
      .u16(role.level)
      .i16(role.x)
      .i16(role.y)
      .u8(0)
      .i32(hp)
      .i32(maxHp)
      .u8(hp <= 0 ? 1 : 0); // dead flag: a fallen player enters AOI as a corpse
    appearance.write(writer, role).u16(0);
  }

  function enterWorld(ws) {
    const role = ws.role;
    ws.ready = true;
    gameplay.dummy(ws);
    ws.entity = {
      id: role.id,
      scene: role.scene,
      x: role.x,
      y: role.y,
      peer: ws,
      write: (writer) => writeEntity(writer, role),
    };
    world.add(ws.entity);
    gameplay.effects.restore(ws.entity);
    gameplay.effects.snapshot(ws, ws.entity);
  }

  function pushState(ws) {
    gameplay.combo.reset(ws, true);
    gameplay.auto.configPacket(ws);
    gameplay.jump.state(ws);
    gameplay.resources(ws);
    gameplay.meridian.login(ws);
    gameplay.mounts.login(ws);
    gameplay.tasks.login(ws);
    gameplay.unlocks.login(ws);
    titles.ready(ws);
    gameplay.social.login(ws);
    gameplay.guild.login(ws);
    // Systems read out of the original client; each answers the panel's "request" op.
    for (const system of [
      gameplay.weapon,
      gameplay.dugu,
      gameplay.dck,
      gameplay.gl18,
      gameplay.dantian,
      gameplay.jingjie,
      gameplay.tuteng,
      gameplay.prestige,
      gameplay.mentor,
      gameplay.wedding,
      gameplay.arena,
      gameplay.huashan,
    ])
      system.login(ws);
    gameplay.pvp.login(ws);
    gameplay.flying.login(ws); // Hiệu ứng bay (S 0xc9f); pushes only if the role owns any
    // Newer-build 29ee050459b0 ADD-SAFE panels; each pushes only if the role uses it (dormant for the mirror).
    for (const system of [
      gameplay.doiPhai,
      gameplay.honHoan,
      gameplay.lucLong,
      gameplay.thienPhu,
      gameplay.yuanpan,
      gameplay.vanBao,
    ])
      system.login(ws);
    gameplay.inventory.qualities(ws); // S1442: item quality colours (docs/ITEM-ASSETS.md)
    gameplay.equipSets.sync(ws); // S1214: combination-set counts, only when any is non-zero
    gameplay.squirrel.login(ws); // Sóc Báu: a prize given but not taken (S1306)
    gameplay.welfare.login(ws); // Phúc lợi: count the login day, push the Hint dots
  }

  return function sceneReady(ws, body) {
    const role = ws.role;
    if (body.readInt32BE() !== role.scene || ws.ready) return;
    enterWorld(ws);
    pushState(ws);
    // Once per socket, not per scene: entering a scene clears ws.ready, so C2 comes again.
    if (!ws.loginDone) {
      ws.loginDone = true;
      gameplay.achievements.login(ws); // silent catch-up of already-met achievements
      gameplay.feast.login(ws); // unclaimed red-packet reminder
    }
    send(ws, 116, (writer) => {
      writer.u32(role.id);
      appearance.write(writer, role);
    });
  };
}

module.exports = { createSceneReady };
