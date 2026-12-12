// Builds the bag, item buffs, meridians, mounts, quests and drops.
const { reward } = require('../character/progression.cjs');
const appearance = require('../character/appearance.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const { writeAttack } = require('../../combat/attack-packet.cjs');

function createItemSystems({
  send,
  save,
  world,
  collision,
  scenes,
  transfer,
  dummies,
  where,
  game,
}) {
  const itemBuffs = itemBuffRules.create({
    effects: game.effects,
    stats: game.stats,
    mana: game.mana,
    save,
  });
  const inventory = require('../items/inventory.cjs')({
    send,
    save,
    stats: game.stats,
    mana: game.mana,
    self: game.self,
    sheet: game.sheet,
    // Items that open a panel or grant a weapon, tried before the generic buff rules.
    useMount: (ws, item) =>
      mounts.use(ws, item) ||
      game.tuteng.use(ws, item) ||
      game.weapon.use(ws, item) ||
      game.dck.use(ws, item) ||
      game.luckycard.use(ws, item) ||
      game.squirrel.use(ws, item),
    // A bow / Động Tiêu (kind 2, position 19) activated from the bag arrives as C261 equip.
    useWeapon: (ws, item) => game.weapon.use(ws, item),
    useBuff: (ws, item, def, desc, count, notice) =>
      require('../../movement/jump-appearance.cjs').use(ws, item, count, {
        notify: notice,
        save,
        changed: game.syncJumpAppearance,
      }) || itemBuffs.use(ws, item, def, desc, count, notice),
    transfer,
    resources: game.resources,
    // Gear with a known model changes the S116 look (appearance.cjs gearLooks).
    look: (ws) => {
      const look = (writer) => {
        writer.u32(ws.role.id);
        appearance.write(writer, ws.role);
      };
      if (ws.entity) for (const peer of world.observers(ws.entity)) send(peer, 116, look);
      else send(ws, 116, look);
    },
    // Publisher-authoritative per-scene shop lists when the optional layer is present, plus the LOCAL
    // level 80-120 rows (server/data/items/local-shop-items.json; docs/PUBLISHER-DATA.md).
    publisherShops: require('../../catalog/shops.cjs').shops,
    // Skill books (item-use.cjs): guild skills need contribution; a new skill changes the 211/1212 list.
    contribution: (role) => game.guild.contribution(role),
    onLearn: (ws) => game.state(ws),
  });
  const meridian = require('../martial-arts/meridian.cjs')({
    send,
    save,
    onChange: (ws) => {
      game.sheet(ws);
      game.self(ws);
      inventory.snapshot(ws);
      game.showLook(ws);
    },
  });
  const mounts = require('../mounts/mounts.cjs')({
    send,
    save,
    world,
    speed: game.movementSpeed,
    inventory,
    combat: require('../mounts/mount-combat.cjs')({
      send,
      world,
      stats: game.stats,
      targets: (ws) => dummies.get(where(ws))?.values() || [],
      canAct: (ws) =>
        ws.ready &&
        !game.jump.flying(ws) &&
        !game.effects.blocked(ws.entity) &&
        game.currentHp(ws.role) > 0,
      heal: (ws, id, count) => {
        if (id === 55001) {
          if (!inventory.grant(ws.role, 900025, 1)) {
            game.notice(ws, 'Túi đầy, không thể nhận sữa ngựa.');
            return;
          }
          inventory.snapshot(ws);
        } else if (id === 55006)
          ws.role.combat.mp = Math.min(game.stats(ws.role).mp, game.mana(ws) + count);
        else if (id === 55007)
          ws.role.combat.pp = Math.min(game.stats(ws.role).pp, game.jump.pp(ws) + count);
        else ws.role.combat.hp = Math.min(game.stats(ws.role).hp, game.currentHp(ws.role) + count);
        game.resources(ws);
        game.self(ws);
        save();
      },
      hurt: (ws, actor, id, damage) => {
        game.monsterAI.engage(actor, ws);
        damage = Math.min(game.combo.damage(ws, actor, damage), actor.hp);
        actor.hp -= damage;
        game.broadcast(actor, 109, (writer) =>
          writeAttack(writer, {
            attacker: ws.role.id,
            target: actor.id,
            skill: id,
            dmg: damage,
            hp: actor.hp,
          }),
        );
        game.broadcast(actor, 110, (writer) => writer.u32(actor.id).i32(actor.hp).i32(actor.maxHp));
        if (actor.hp === 0) game.killed(actor, ws.role.id);
        save();
      },
    }),
    wildDefinitions: (() => {
      const fs = require('fs'),
        joined = require('path').join(__dirname, '../../../data/mounts/wild-mounts.json'),
        local = fs.existsSync(joined) ? JSON.parse(fs.readFileSync(joined)) : [];
      const grid = collision?.maps?.get(20030);
      const horses = require('../monsters/monsters.cjs')
        .allSpawns(20030, grid)
        .filter((row) => require('../mounts/wild-horses.cjs').horseId(20030, row.cfgId))
        .map((row) => ({
          entityId: row.id,
          scene: 20030,
          cfgId: row.cfgId,
          horseId: require('../mounts/wild-horses.cjs').horseId(20030, row.cfgId),
          model: row.model,
          x: row.x,
          y: row.y,
        }));
      return [...local, ...horses];
    })(),
    canRide: (ws) =>
      !game.jump.flying(ws) && !game.effects.blocked(ws.entity) && game.currentHp(ws.role) > 0,
    onChange: (ws) => {
      game.sheet(ws);
      game.self(ws);
      game.resources(ws);
      game.jump.state(ws);
      send(ws, 614, (writer) => writer.u16(game.movementSpeed(ws)));
      game.showLook(ws);
    },
  });
  // Side quests whose reward is a system: 508 Ám khí, 509 Cung (weapon.cjs), 510 Đan điền (dantian.cjs).
  const tasks = require('../quests/tasks.cjs')({
    send,
    save,
    scenes,
    reward,
    inventory,
    onChange: (ws) => {
      game.sheet(ws);
      game.self(ws);
    },
    onComplete: (ws, quest) => {
      game.weapon.questDone(ws, quest.id);
      game.dantian.questDone(ws, quest.id);
    },
  });
  const drops = require('../items/drops.cjs')({
    send,
    world,
    save,
    collision,
    notice: game.notice,
    members: (ws) => game.social.members(ws),
    grant: (role, id, count) => inventory.grant(role, id, count),
    changed: (ws) => {
      game.self(ws);
      inventory.snapshot(ws);
    },
    questDrops: require('../../catalog/publisher.cjs').questDrops,
  });

  return { inventory, meridian, mounts, tasks, drops };
}

module.exports = { createItemSystems };
