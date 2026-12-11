// Monster drops as ground items.
//
// Wire format, read out of the original client (build 7c1bebf98598):
//   chunk-QG56HPWB.js, the item packet tables: S→C GroundAdd 0xfa (250), GroundRemove 0xfb (251),
//   GroundGo 0xfc (252), Treasure 0xfd (253), Gain 0xf4 (244); C→S Pickup 0x10e (270). The money
//   pseudo item id is -1 and the "rare" flag bit is 0x1.
//   main.js, class `Yg` (items.ground) and its reader `$9`:
//     S250  u16 n, then n × { u32 id, u8 fresh, i16 tx, i16 ty, i32 item, i32 count, u8 quality,
//                             i32 avatar, str label, u8 flags }
//           item -1 is money: the client swaps in its own coin-pile avatar and the "<count> đồng"
//           label. `fresh` + flags&1 shows "Phát hiện đạo cụ cao cấp [ label ]". quality picks
//           the label colour (0/1 white, 2 blue, 3 green, 4 purple). avatar is an effect id drawn
//           as "eid<avatar>"; ≤ 0 draws the label only.
//     S251  u16 n, then n × u32 id.
//     S252  u32 id: the client walks onto the item and then sends C270 (unused here, see autoPick).
//     C270  i32 id. The client only sends it while standing on the item's tile, and sends -1 when
//           Space finds nothing. The client has no owner field: protection is enforced here only.
//   chunk-LTSCT4IL.js, ItemStore: S244 Gain { i32 id, i32 count, u8 source }; source 1 animates the
//   icon from the player into the bag and prints "Nhận được N [tên]" (money prints nothing).
//   S253 Treasure has an empty body and floats "Nhận được bảo vật!".
//
// Drop tables, rates, protection and despawn timers are LOCAL rules: server/data/items/drop-rules.json
// holds the generic (rarity) pools; server/data/items/drop-tables.json holds the per-band and per-boss
// pools layered on top. Both are documented as local in their own `source` string.
const rules = require('../../../data/items/drop-rules.json');
const tables = require('../../../data/items/drop-tables.json');
const MONEY = -1,
  FIRST_ID = 1_900_000_000,
  LAST_ID = 2_100_000_000;
const bossIds = (() => {
  const ids = new Set(
    require('../../../../resolved-data/client-data/mobs.json').types?.['2'] || [],
  );
  for (const [id, entry] of Object.entries(
    require('../../../../resolved-data/volamcm/monster-models.json'),
  ))
    if (entry.type === 2) ids.add(+id);
  return ids;
})();
// A monster's cfgId (captured in resolved-data/original-monsters.json) picks its band. A cfgId that
// is in no band keeps the generic pools only; the newbie band is intentionally empty of extra pools.
const bandByCfg = new Map();
for (const band of tables.bands) for (const cfg of band.cfgIds) bandByCfg.set(cfg, band);
const excluded = new Set(rules.excludeCfgIds);

module.exports = function drops({
  send,
  world,
  save,
  collision,
  notice,
  changed = () => {},
  members = (ws) => [ws.role.id],
  random = Math.random,
  now = Date.now,
  itemDefs = require('./inventory.cjs').itemDefinitions,
  grant,
  questDrops = [],
}) {
  const defs = new Map(itemDefs.map((itemDefinition) => [itemDefinition.id, itemDefinition]));
  // Publisher quest drops (resolved-data/publisher/quest-drops.json, wired in gameplay.cjs): a monster
  // cfgId on a scene drops a specific quest item. It reuses this pipeline — the item spawns as a normal
  // ground drop on the kill and is picked up through the same C270 path, so no parallel path is added.
  // A cfgId with no spawn simply never fires. Items absent from the catalog are skipped.
  const questByScene = new Map(); // scene -> Map(cfgId -> [itemId,...])
  for (const questDrop of questDrops) {
    if (!defs.has(questDrop.item)) continue;
    let quest = questByScene.get(questDrop.sceneId);
    if (!quest) questByScene.set(questDrop.sceneId, (quest = new Map()));
    (quest.get(questDrop.cfgId) || quest.set(questDrop.cfgId, []).get(questDrop.cfgId)).push(
      questDrop.item,
    );
  }
  const ground = new Map();
  let nextId = FIRST_ID,
    lastSweep = 0;
  const distance = (left, right) =>
    Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y));
  const isBoss = (monster) => bossIds.has(monster.cfgId);

  function write(writer, item, fresh) {
    writer
      .u32(item.id)
      .u8(fresh ? 1 : 0)
      .i16(item.x)
      .i16(item.y)
      .i32(item.itemId)
      .i32(item.count)
      .u8(item.quality)
      .i32(groundAvatar(item.itemId))
      .str(item.label)
      .u8(item.rare ? 1 : 0);
  }
  // The client ignores the avatar for money and draws its own pile (main.js K9, eid2828-2830).
  // For an item it draws eid<avatar>: the catalog's ground model when one is known
  // (server/data/items/item-assets.json `ground`), else the local default (label only).
  function groundAvatar(itemId) {
    if (itemId === MONEY) return 0;
    return (
      defs.get(itemId)?.ground ||
      require('../../catalog/items.cjs').groundAvatar(itemId) ||
      rules.itemAvatar
    );
  }
  function category(itemId, entryCategory) {
    if (itemId === MONEY) return 'money';
    return entryCategory || (defs.get(itemId)?.kind === 2 ? 'equip' : 'other');
  }

  // Everything one kill drops, before placement. Exported for the tests through `roll`.
  // The generic rarity pools apply to every monster; the band pools (matched by cfgId) and, for a
  // type-2 boss, the boss bonus pools are layered on after them. The kill is still capped at the
  // tier's maxPerKill, so a boss drops more and better and each band pulls level-appropriate loot.
  function roll(monster, role) {
    const boss = isBoss(monster),
      tier = boss ? rules.boss : rules.normal,
      level = monster.level || 1,
      out = [];
    const band = bandByCfg.get(monster.cfgId);
    const pools = [...rules.pools, ...(band?.pools || []), ...(boss ? tables.boss.bonus : [])];
    for (const pool of pools) {
      const chance = boss ? pool.bossChance : pool.chance,
        rolls = boss ? pool.bossRolls || 1 : 1;
      const eligible = pool.items.filter((item) => {
        const def = defs.get(item.id);
        return (
          def &&
          level >= (item.minLevel || 0) &&
          level <= (item.maxLevel ?? Infinity) &&
          (!item.bossOnly || boss) &&
          !(def.party && role?.party && def.party !== role.party)
        );
      });
      const total = eligible.reduce((sum, candidate) => sum + (candidate.weight || 1), 0);
      for (let i = 0; i < rolls && total; i++) {
        if (random() >= chance) continue;
        let pick = random() * total,
          entry = eligible[eligible.length - 1];
        for (const candidate of eligible)
          if ((pick -= candidate.weight || 1) < 0) {
            entry = candidate;
            break;
          }
        const [lo, hi] = entry.count || [1, 1];
        out.push({
          itemId: entry.id,
          count: lo + Math.floor(random() * (hi - lo + 1)),
          quality: entry.quality ?? (defs.get(entry.id).quality || pool.quality) ?? 1,
          rare: !!(entry.rare ?? pool.rare),
          category: pool.category,
        });
      }
    }
    const money = tier.money;
    if (money && random() < money.chance)
      out.push({
        itemId: MONEY,
        count: Math.max(
          1,
          Math.floor((money.base + money.perLevel * level) * money.multiplier * (0.5 + random())),
        ),
        quality: 1,
        rare: false,
        category: 'money',
      });
    return out.slice(0, tier.maxPerKill);
  }

  // Tiles around the corpse, nearest first, that are walkable and free of other drops.
  function places(scene, x, y, amount, place = scene) {
    const grid = collision?.maps?.get(scene),
      taken = new Set(
        [...ground.values()].filter((i) => i.place === place).map((i) => i.x + ':' + i.y),
      );
    const out = [];
    for (let index = 0; index <= 3 && out.length < amount; index++)
      for (let dy = -index; dy <= index && out.length < amount; dy++)
        for (let dx = -index; dx <= index && out.length < amount; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== index) continue;
          const px = x + dx,
            py = y + dy,
            key = px + ':' + py;
          if (px < 0 || py < 0 || taken.has(key) || (grid && grid.solid(px, py))) continue;
          taken.add(key);
          out.push({ x: px, y: py });
        }
    return out;
  }

  // `place` is the world key: the scene id, or a private dungeon copy's key (world.key, instances.cjs).
  function spawn(scene, at, drop, owners, place = scene) {
    while (ground.has(nextId) || world.instances?.get(place)?.entities.has(nextId))
      nextId = nextId >= LAST_ID ? FIRST_ID : nextId + 1;
    const id = nextId;
    nextId = nextId >= LAST_ID ? FIRST_ID : nextId + 1;
    const currentTime = now(),
      def = defs.get(drop.itemId);
    const item = {
      id,
      scene,
      place,
      x: at.x,
      y: at.y,
      itemId: drop.itemId,
      count: drop.count,
      quality: drop.quality,
      rare: drop.rare,
      category: category(drop.itemId, drop.category),
      owners: new Set(owners),
      protectUntil: currentTime + rules.protectMs,
      expires: currentTime + rules.despawnMs,
      fresh: true,
      label:
        drop.itemId === MONEY
          ? drop.count + ' đồng'
          : (def?.name || String(drop.itemId)) + (drop.count > 1 ? ' x' + drop.count : ''),
    };
    // Ground items share the AOI grid but have their own packets, so the entity carries them.
    item.entity = {
      id,
      scene,
      place,
      x: at.x,
      y: at.y,
      ground: item,
      show: (peer) => {
        if (now() < item.expires)
          send(peer, 250, (writer) => {
            writer.u16(1);
            write(writer, item, item.fresh);
          });
      },
      hide: (peer) => send(peer, 251, (writer) => writer.u16(1).u32(id)),
    };
    ground.set(id, item);
    world.add(item.entity);
    item.fresh = false;
    return item;
  }

  function remove(item) {
    if (!ground.delete(item.id)) return;
    world.remove(item.entity);
  }

  function sweep(timestamp = now()) {
    for (const item of ground.values()) if (timestamp >= item.expires) remove(item);
    for (const scene of new Set([...ground.values()].map((i) => i.scene))) {
      const list = [...ground.values()].filter((i) => i.scene === scene);
      for (const item of list.slice(0, Math.max(0, list.length - rules.maxPerScene))) remove(item);
    }
  }

  // Called from gameplay.killed() for the player who landed the kill, after EXP and copper.
  function killed(ws, monster) {
    if (
      !ws?.role ||
      !monster?.entity ||
      !monster.exp ||
      excluded.has(monster.cfgId) ||
      monster.id === 500001
    )
      return [];
    sweep();
    const scene = monster.entity.scene,
      place = monster.entity.place ?? scene;
    const list = roll(monster, ws.role);
    // Publisher quest items this monster drops on this scene (guaranteed), added to the rolled loot.
    for (const itemId of questByScene.get(scene)?.get(monster.cfgId) || [])
      list.push({
        itemId,
        count: 1,
        quality: defs.get(itemId)?.quality || 1,
        rare: false,
        category: 'task',
      });
    if (!list.length) return [];
    const owners = members(ws),
      spots = places(scene, monster.x, monster.y, list.length, place);
    return list
      .slice(0, spots.length)
      .map((drop, i) => spawn(scene, spots[i], drop, owners, place));
  }

  function protectedFor(ws, item, timestamp = now()) {
    return timestamp < item.protectUntil && !item.owners.has(ws.role.id);
  }

  // Returns null on success, or the Vietnamese reason it failed.
  function pickup(ws, id) {
    const role = ws.role,
      item = ground.get(id),
      currentTime = now();
    if (!item || currentTime >= item.expires || item.place !== (ws.entity?.place ?? role.scene)) {
      if (item && currentTime >= item.expires) remove(item);
      send(ws, 251, (writer) => writer.u16(1).u32(id >>> 0));
      return 'Vật phẩm đã biến mất.';
    }
    if (ws.entity?.visible && !ws.entity.visible.has(item.entity)) return 'Vật phẩm đã biến mất.';
    if (distance(role, item) > rules.pickRange) return 'Bạn đứng quá xa vật phẩm.';
    if (protectedFor(ws, item, currentTime))
      return `Vật phẩm đang được bảo hộ cho người hạ quái, còn ${Math.ceil((item.protectUntil - currentTime) / 1000)} giây nữa mới nhặt được.`;
    if (item.itemId === MONEY) {
      if (!Number.isSafeInteger((role.copper || 0) + item.count))
        return 'Không thể nhận thêm đồng.';
      role.copper = (role.copper || 0) + item.count;
    } else if (!grant(role, item.itemId, item.count)) return 'Túi đồ đã đầy, không thể nhặt thêm.';
    remove(item);
    send(ws, 244, (writer) => writer.i32(item.itemId).i32(item.count).u8(1));
    if (item.itemId === MONEY) notice(ws, `Nhặt được ${item.count} đồng.`);
    else if (item.rare) send(ws, 253, () => {});
    changed(ws);
    save();
    return null;
  }

  function handle(ws, id, body) {
    if (id !== 270) return false;
    if (body.length !== 4) throw Error('pickup length');
    if (!ws.ready || !ws.role || (ws.role.combat?.hp ?? 1) <= 0) return true;
    const target = body.readInt32BE(0);
    if (target === -1) {
      notice(ws, 'Xung quanh không có vật phẩm để nhặt.');
      return true;
    }
    const error = pickup(ws, target);
    if (error) notice(ws, error);
    return true;
  }

  // Auto-pickup during AFK, following the client's auto config (auto-play.cjs field order). Walking
  // uses the auto Move packet S1135, which the client runs without stopping AFK; S252 would go
  // through the normal walk path and stop it. Returns true when it used this auto tick.
  function wanted(config, item, role) {
    if (item.category === 'money') return !!config.isAutoPickUpMoney;
    if (item.category === 'equip') {
      const def = defs.get(item.itemId) || {};
      return (
        !!config.isAutoPickUpEquip &&
        (!config.equipLevel || (def.limitGrade || 0) >= config.equipLevel) &&
        (!config.equipMenpai || !def.party || def.party === config.equipMenpai) &&
        item.quality >= (config.equipPinZhi || 0)
      );
    }
    if (item.category === 'drug') return !!config.isAutoPickUpDrug;
    if (item.category === 'material') return !!config.isAutoPickUpCaiLiao;
    if (item.category === 'task') return !!config.isAutoPickUpTask;
    return !!config.isAutoPickUpOther;
  }
  function autoPick(ws, config, activity, timestamp = now()) {
    const role = ws.role;
    const skip = (ws.lootSkip ||= new Set());
    for (const id of skip) if (!ground.has(id)) skip.delete(id);
    const list = [...ground.values()]
      .filter(
        (item) =>
          item.place === (ws.entity?.place ?? role.scene) &&
          timestamp < item.expires &&
          !skip.has(item.id) &&
          !protectedFor(ws, item, timestamp) &&
          (!ws.entity?.visible || ws.entity.visible.has(item.entity)) &&
          distance(activity, item) <= config.afkRangeCount &&
          wanted(config, item, role),
      )
      .sort((x, y) => distance(role, x) - distance(role, y));
    const item = list[0];
    if (!item) {
      ws.loot = null;
      return false;
    }
    if (distance(role, item) <= rules.pickRange) {
      const error = pickup(ws, item.id);
      if (error) {
        skip.add(item.id);
        notice(ws, error);
      }
      ws.loot = null;
      activity.next = timestamp + 300;
      return true;
    }
    // Auto-combat walks to the drop with S1135 and waits for the client's walk to bring it in range.
    // LOCAL timing: at most 2 tries of up to 3 s each, and a try during which the player did not move
    // at all (the client could not path there) gives the item up at once, so fighting resumes quickly.
    const same = ws.loot?.id === item.id;
    if (same && timestamp < ws.loot.until) return true;
    const stuck = same && role.x === ws.loot.x && role.y === ws.loot.y;
    const tries = same ? ws.loot.tries + 1 : 1;
    if (stuck || tries > 2) {
      skip.add(item.id);
      ws.loot = null;
      return false;
    }
    ws.loot = {
      id: item.id,
      tries,
      x: role.x,
      y: role.y,
      until: timestamp + Math.min(3000, 500 + distance(role, item) * 170),
    };
    send(ws, 1135, (writer) => writer.i16(item.x).i16(item.y));
    return true;
  }

  function tick() {
    const currentTime = now();
    if (currentTime - lastSweep < 500) return;
    lastSweep = currentTime;
    sweep(currentTime);
  }

  return {
    handle,
    killed,
    pickup,
    autoPick,
    tick,
    sweep,
    roll,
    items: ground,
    isBoss,
    rules,
    tables,
    bandFor: (monster) => bandByCfg.get(monster.cfgId),
  };
};
module.exports.rules = rules;
module.exports.tables = tables;
