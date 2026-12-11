// Builds the systems read out of the original client that make a character stronger, plus mentor
// and wedding. Each one's protocol and provenance is in docs/PROTOCOL-*.md.

function createProgressionSystems({ send, clients, save, world, roles, scenes, transfer, game }) {
  // Systems read out of the original client; each one's protocol and provenance is in docs/PROTOCOL-*.md.
  const refreshAll = (ws) => {
    game.sheet(ws);
    game.self(ws);
    game.inventory.snapshot(ws);
  };
  const roleById = (id) => roles().find((role) => role.id === id);
  // Showing or hiding a cung/ống tiêu changes the S116 look (appearance.weaponLooks), so its change
  // also re-broadcasts the look, the way equipping gear does.
  const refreshWeaponLook = (ws) => {
    refreshAll(ws);
    game.showLook(ws);
  };
  const weapon = require('../equipment/weapon.cjs')({
    send,
    save,
    inventory: game.inventory,
    world,
    roleById,
    statsOf: (role) => game.stats(role),
    onChange: refreshWeaponLook,
    random: () => game.runtime.random(),
  }); // the same roll source as every other combat proc

  const dugu = require('../martial-arts/dugu.cjs')({
    send,
    save,
    onChange: refreshAll,
    onZhenqi: (ws) => game.meridian.qi(ws),
  });
  // The other two tabs of the Công pháp panel; both grant skills, so 211/1212 follow a change.
  const dck = require('../martial-arts/dich-can-kinh.cjs')({
    send,
    save,
    onChange: refreshAll,
    onSkills: (ws) => game.state(ws),
  });
  const gl18 = require('../martial-arts/giang-long.cjs')({
    send,
    save,
    onChange: refreshAll,
    onSkills: (ws) => game.state(ws),
  });
  const dantian = require('../martial-arts/dantian.cjs')({
    send,
    save,
    onChange: refreshAll,
    learnSkill: (ws, id) => {
      const role = ws.role;
      role.known[id] ||= { level: 1, slot: 0 };
      game.state(ws);
    },
  });
  const jingjie = require('../martial-arts/jingjie.cjs')({ send, save, onChange: refreshAll });
  const tuteng = require('../equipment/tuteng.cjs')({ send, save, inventory: game.inventory });
  const prestige = require('../character/prestige.cjs')({
    send,
    save,
    inventory: game.inventory,
    onChange: (ws) => game.sheet(ws),
    arenaPool: {
      get: (role) => game.arena.state(role).prestige,
      set: (role, prestige) => {
        game.arena.state(role).prestige = prestige;
      },
    },
  });
  const mentor = require('../social/mentor.cjs')({
    send,
    clients,
    roles,
    save,
    stats: game.stats,
    solo: game.solo,
    writeItem: game.inventory.writeItem,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
    changed: (ws) => {
      game.self(ws);
      game.state(ws);
    },
  });
  const wedding = require('../social/wedding.cjs')({
    send,
    clients,
    roles,
    save,
    scenes,
    stats: game.stats,
    solo: game.solo,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
    changed: (ws) => {
      game.self(ws);
      game.state(ws);
    },
    warp: (ws, scene, x, y) => {
      if (!transfer?.(ws, scene)) return false;
      Object.assign(ws.role, { x, y });
      return true;
    },
  });

  return {
    refreshAll,
    weapon,
    dugu,
    dck,
    gl18,
    dantian,
    jingjie,
    tuteng,
    prestige,
    mentor,
    wedding,
  };
}

module.exports = { createProgressionSystems };
