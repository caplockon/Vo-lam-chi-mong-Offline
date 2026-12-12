// The game rules: builds every subsystem and offers each packet to them in order.
//
//   core/     what belongs to the player's own character: stats, packets, casting, the panel
//   systems/  builds the subsystem modules, grouped by concept, and wires them to each other
//   <concept>/ the subsystem modules themselves
const jumpAppearance = require('../movement/jump-appearance.cjs');
const createUnlocks = require('./character/unlocks.cjs');
const { createPlayerStats } = require('./core/player-stats.cjs');
const { createPlayerPackets } = require('./core/player-packets.cjs');
const { createMonsterActors } = require('./core/monster-actors.cjs');
const { createEffectEvents } = require('./core/effect-events.cjs');
const { createSupportCast } = require('./core/support-cast.cjs');
const { createCasting } = require('./core/casting.cjs');
const { createHiddenWeaponShots } = require('./core/hidden-weapon-shots.cjs');
const { createCharacterPanel } = require('./core/character-panel.cjs');
const { createCombatSystems } = require('./systems/combat-systems.cjs');
const { createSocialSystems } = require('./systems/social-systems.cjs');
const { createItemSystems } = require('./systems/item-systems.cjs');
const { createProgressionSystems } = require('./systems/progression-systems.cjs');
const { createActivitySystems } = require('./systems/activity-systems.cjs');
const { createRewardSystems } = require('./systems/reward-systems.cjs');

module.exports = function gameplay({
  send,
  clients,
  save,
  world,
  collision,
  roles = () => [...clients].map((client) => client.role).filter(Boolean),
  scenes = new Map(),
  transfer,
  landing = () => null,
  trainingDummy = !scenes.size,
  createRole = null,
}) {
  const dummies = new Map();
  // Monsters are kept per world place: the scene ID, or a private dungeon copy (instances.cjs).
  const where = (ws) => (ws.place?.scene === ws.role.scene ? ws.place.key : ws.role.scene);
  // What the parts below call each other through. A part is shared as soon as it is built, and the
  // others look it up when they run, so parts may refer to each other in any order.
  const game = {};
  const share = (part) => {
    Object.assign(game, part);
    return part;
  };
  const { status, movementSpeed, init, power } = share(createPlayerStats({ game }));
  const { syncJumpAppearance, resources, sheet, self, catalog, state } = share(
    createPlayerPackets({ send, world, game }),
  );
  const { dummy } = share(
    createMonsterActors({
      send,
      clients,
      save,
      world,
      collision,
      scenes,
      trainingDummy,
      dummies,
      where,
      game,
    }),
  );
  share(createEffectEvents({ send, save, world, game }));
  share(createSupportCast({ send, save, world, game }));
  const { handleCast } = share(createCasting({ send, save, world, dummies, where, game }));
  share(createHiddenWeaponShots({ dummies, where, game }));
  const { handleCharacterPanel } = share(createCharacterPanel({ send, save, game }));
  const { combo, effects, runtime, jump, monsterAI, auto, death } = share(
    createCombatSystems({
      send,
      clients,
      save,
      world,
      collision,
      transfer,
      landing,
      dummies,
      where,
      game,
    }),
  );
  const { guild, solo, social, duel, pvp, meditation } = share(
    createSocialSystems({
      send,
      clients,
      save,
      world,
      collision,
      roles,
      scenes,
      createRole,
      where,
      game,
    }),
  );
  const { inventory, meridian, mounts, tasks, drops } = share(
    createItemSystems({ send, save, world, collision, scenes, transfer, dummies, where, game }),
  );
  const { weapon, dugu, dck, gl18, dantian, jingjie, tuteng, prestige, mentor, wedding } = share(
    createProgressionSystems({ send, clients, save, world, roles, scenes, transfer, game }),
  );
  const {
    arena,
    huashan,
    economy,
    instances,
    activity,
    flying,
    amulet,
    feast,
    luckycard,
    squirrel,
    equipUpgrade,
    fragmentMerge,
    equipSets,
  } = share(
    createActivitySystems({
      send,
      clients,
      save,
      world,
      collision,
      roles,
      scenes,
      transfer,
      dummies,
      game,
    }),
  );
  const {
    doiPhai,
    honHoan,
    lucLong,
    thienPhu,
    yuanpan,
    vanBao,
    biguan,
    voice,
    welfare,
    giftEvents,
    depot,
    achievements,
    questSpawns,
  } = share(
    createRewardSystems({ send, clients, save, world, collision, roles, dummies, where, game }),
  );

  // S1190 feature list; see docs/FEATURE-UNLOCKS.md.
  const unlocks = createUnlocks({ send });
  // A packet goes to these in order until one returns true.
  const packetOrder = [
    instances,
    activity,
    tasks,
    mounts,
    meridian,
    // Đan Điền and Cảnh giới share packet 740 and tell each other apart by its `system` byte, so
    // either order works; both return false for the other's system.
    dantian,
    jingjie,
    dugu,
    dck,
    gl18,
    weapon,
    tuteng,
    equipUpgrade,
    fragmentMerge,
    prestige,
    mentor,
    wedding,
    arena,
    huashan,
    amulet,
    feast,
    luckycard,
    squirrel,
    drops,
    economy,
    flying,
    doiPhai,
    honHoan,
    lucLong,
    thienPhu,
    yuanpan,
    vanBao,
    biguan,
    voice,
    welfare,
    giftEvents,
    achievements,
    depot, // before inventory: destroy/split of a storage slot
    inventory,
    auto,
  ];
  share({ handle });

  function handle(ws, id, body) {
    const role = ws.role;
    init(role);
    if (death.handle(ws, id, body)) return true;
    // A dead player can only choose how to revive.
    if (death.dead(ws) && [6, 200, 819, 351, 1120].includes(id)) return true;
    if (guild.handle(ws, id, body)) return true;
    if (social.handle(ws, id, body)) return true;
    if (pvp.handle(ws, id, body)) return true;
    if (meditation.handle(ws, id, body)) return true;
    if ([3, 10061, 10051, 819, 200, 6, 351].includes(id)) meditation.stop(ws);
    if (id === 819) {
      jump.handle(ws, body);
      return true;
    }
    if ((id === 200 || id === 6) && jump.flying(ws)) return true;
    if (
      (id === 200 || id === 6) &&
      (effects.blocked(ws.entity) ||
        (id === 200 && body.readInt32BE() !== 50000 && status(role, 52002)))
    )
      return true;
    for (const system of packetOrder) if (system.handle(ws, id, body)) return true;
    if (handleCharacterPanel(ws, id, body)) return true;
    if (id === 200 || id === 6) return handleCast(ws, id, body);
    return false;
  }

  function tick(ws) {
    economy.tick(ws);
    if (ws.ready && ws.role) {
      tasks.refresh(ws);
      mounts.tick(ws);
      mentor.tick(ws);
      wedding.tick(ws);
      arena.tick(ws);
      huashan.tick(ws);
      pvp.tick(ws);
      duel.tick();
    }
    instances.tick(ws);
    vanBao.tick(ws); // Vạn Bảo Các giám-bảo round reveal (newer build)
    if (!ws.role || !ws.ready) return;
    drops.tick();
    const actors = dummies.get(where(ws));
    if (actors) monsterAI.tick(where(ws), actors);
    social.tick(ws);
    combo.tick(ws);
    welfare.tick(ws); // quà online: accrue online time, auto-grant tiers
    achievements.tick(ws); // Thành tựu: accrue online time, detect new completions
    questSpawns.tick(ws); // spawn/clean quest monsters absent from the scene
    const langba = jumpAppearance.flags(ws.role);
    if (ws.lastJumpAppearance !== langba) syncJumpAppearance(ws);
    const buffs = ws.role.combat?.buffs;
    if (!buffs) return;
    let expired = false;
    for (const [id, buff] of Object.entries(buffs))
      if (buff.until <= Date.now()) {
        delete buffs[id];
        expired = true;
      }
    if (expired) {
      sheet(ws);
      self(ws);
      save();
    }
  }
  return {
    death,
    combo,
    meditation,
    social,
    pvp,
    duel,
    guild,
    init,
    sheet,
    self,
    catalog,
    state,
    dummy,
    handle,
    auto,
    tick,
    effects,
    inventory,
    mounts,
    tasks,
    meridian,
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
    arena,
    huashan,
    solo,
    amulet,
    feast,
    luckycard,
    squirrel,
    economy,
    instances,
    activity,
    flying,
    doiPhai,
    honHoan,
    lucLong,
    thienPhu,
    yuanpan,
    vanBao,
    resources,
    power,
    runtime,
    movementSpeed,
    jump,
    drops,
    unlocks,
    equipUpgrade,
    fragmentMerge,
    equipSets,
    biguan,
    voice,
    welfare,
    achievements,
    questSpawns,
  };
};
