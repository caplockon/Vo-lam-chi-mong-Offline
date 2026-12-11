// Re-pushes every piece of state the client holds, so an admin edit lands in a running game instead
// of kicking the player out to reload it. Each call here is the same state push the subsystem
// already makes when the player changes that thing themselves, so none of it is new behaviour.
const { send } = require('../network/send.cjs');
const appearance = require('../gameplay/character/appearance.cjs');

function createRefresh({ gameplay, world }) {
  return function refresh(ws) {
    const role = ws.role;
    gameplay.self(ws);
    gameplay.sheet(ws);
    gameplay.resources(ws);
    gameplay.inventory.snapshot(ws);
    gameplay.inventory.body(ws);
    gameplay.inventory.wallet(ws);
    gameplay.state(ws); // 211/1212: known skills and their levels
    send(ws, 1211, (writer) => writer.u8(role.head)); // head avatar, as packet 1200 answers in game
    gameplay.meridian.login(ws);
    gameplay.mounts.login(ws);
    gameplay.tasks.sync(ws);
    gameplay.guild.login(ws);
    gameplay.jump.state(ws); // Ấn Lăng Ba and the jump pool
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
      gameplay.flying,
      gameplay.amulet,
      gameplay.feast,
      gameplay.luckycard,
      gameplay.doiPhai,
      gameplay.honHoan,
      gameplay.lucLong,
      gameplay.thienPhu,
      gameplay.yuanpan,
      gameplay.vanBao,
      gameplay.welfare,
      gameplay.achievements,
    ])
      system.login(ws);
    const look = (writer) => {
      writer.u32(role.id);
      appearance.write(writer, role);
    };
    if (ws.entity) for (const peer of world.observers(ws.entity)) send(peer, 116, look);
    else send(ws, 116, look);
  };
}

module.exports = { createRefresh };
