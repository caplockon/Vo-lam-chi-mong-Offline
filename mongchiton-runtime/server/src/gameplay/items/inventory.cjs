// Wire layout follows the original client ItemStore (chunk-LTSCT4IL).
const { createMall } = require('./inventory/mall.cjs');
const { createShop } = require('./inventory/shop.cjs');
const { createDefinitionPackets } = require('./inventory/definitions.cjs');
const { createGearStats } = require('./inventory/stats.cjs');

const { MAX_PAGES, costList, pay } = require('./page-expansion.cjs');
const PAGE_SIZE = 30;
const { BUA_MO_RUONG, BUA_MO_RUONG_CAO } = require('../../catalog/item-ids.cjs').ITEM;
const PAGE_CHARMS = [BUA_MO_RUONG, BUA_MO_RUONG_CAO];
// The old free local charm. Characters may still hold it, so it keeps its definition, but it opens nothing.
const RETIRED_PAGE_ITEM = 900013;
// About 170-210 bytes per S240 row, so 200 rows stay well inside the 65535-byte frame.
const DEFS_PER_PACKET = 200;
const {
  originalIds,
  coreDefs,
  migrateAttributeTypes,
  layerCatalog,
  defs,
  defById,
  qualityOf,
} = require('./inventory/catalog.cjs');
const {
  presetTail,
  fits,
  bodyPosition,
  itemFlags,
  writeInstanceTail,
} = require('./inventory/item-rules.cjs');
const { ensureRelicSkill } = require('../equipment/amulet/state.cjs');

module.exports = function inventory({
  send,
  save,
  stats,
  mana,
  self,
  sheet,
  useBuff,
  useMount,
  useWeapon,
  transfer,
  resources,
  look,
  publisherShops,
  contribution,
  onLearn,
}) {
  const itemUse = require('./item-use.cjs')({
    send,
    stats,
    mana,
    contribution,
    onLearn,
    defs,
    fits,
  });
  const valid = (role, slot) =>
    Number.isInteger(slot) && slot >= 100 && slot < 100 + role.inventory.pages * 30;
  // Ids the local catalog once used and later had to give back to the originals. Each bump remaps
  // what a saved character is carrying, or the item silently becomes whatever now owns that id.
  const CATALOG_VERSION = 3;
  const remaps = {
    1: { 1001: 900001, 1002: 900002, 1013: 900013 },
    // mentor.json's shop sells Sơ/Trung/Cao Tu Đơn on 2001-2003; the starter gear moved aside.
    2: { 2001: 900101, 2002: 900102, 2003: 900103 },
  };
  function init(role) {
    if (role.inventory) {
      const from = role.inventory.originalCatalogVersion || 0;
      for (let version = from + 1; version <= CATALOG_VERSION; version++) {
        const map = remaps[version];
        if (map) for (const item of role.inventory.slots) if (map[item.id]) item.id = map[item.id];
        // 3: attribute rows and gems move to the client's type codes (catalog/gear-options.cjs).
        if (version === 3)
          role.inventory.slots = role.inventory.slots.map((item) =>
            migrateAttributeTypes(item, defById.get(item.id)),
          );
      }
      role.inventory.originalCatalogVersion = CATALOG_VERSION;
    }
    role.wallet ??= { gold: 1000, locked: 0 };
    role.inventory ??= {
      pages: 1,
      slots: [
        { slot: 100, id: 900001, count: 20 },
        { slot: 101, id: 900002, count: 20 },
      ],
      cooldown: 0,
      originalCatalogVersion: CATALOG_VERSION,
    };
  }
  const { defineItems, definitions, menus, qualities } = createDefinitionPackets({
    DEFS_PER_PACKET,
    send,
  });

  function snapshot(ws) {
    init(ws.role);
    const inv = ws.role.inventory;
    // A Xá Lợi's record shows its võ công, so a relic that has none yet gets it before it is sent.
    const picked = inv.slots.map((item) => ensureRelicSkill(item)).some(Boolean);
    if (picked) save();
    defineItems(
      ws,
      inv.slots.filter((item) => item.slot >= 100).map((item) => item.id),
    );
    send(ws, 241, (writer) => {
      writer
        .u8(2)
        .u8(inv.pages)
        .u16(inv.slots.filter((item) => item.slot >= 100).length);
      for (const item of inv.slots.filter((item) => item.slot >= 100)) {
        writer.i16(item.slot).i32(item.id).i32(item.count).u8(qualityOf(item)).u8(itemFlags(item));
        writeInstanceTail(writer, item);
      }
    });
  }
  function body(ws) {
    const worn = ws.role.inventory.slots.filter((item) => item.slot < 100);
    defineItems(
      ws,
      worn.map((item) => item.id),
    );
    send(ws, 241, (writer) => {
      writer.u8(1).u8(1).u16(worn.length);
      for (const item of worn) {
        writer.i16(item.slot).i32(item.id).i32(1).u8(qualityOf(item)).u8(itemFlags(item));
        writeInstanceTail(writer, item);
      }
    });
  }
  const { bonuses, mountBonuses } = createGearStats({});

  function add(role, definition, count) {
    const inv = role.inventory,
      limit = definition.stack || 99,
      bag = inv.slots.filter((item) => item.slot >= 100);
    const stacks = bag.filter((item) => item.id === definition.id);
    if (
      stacks.reduce((total, item) => total + limit - item.count, 0) +
        (inv.pages * 30 - bag.length) * limit <
      count
    )
      return false;
    let left = count;
    for (const item of stacks) {
      const moved = Math.min(limit - item.count, left);
      item.count += moved;
      left -= moved;
    }
    // A fresh instance carries the definition's preset forge state (task-items.json), so a bought or
    // granted weapon arrives with its stars/opts/innate. Stackable items never have presets.
    const preset = presetTail(definition);
    for (let slot = 100; left > 0; slot++)
      if (!inv.slots.some((item) => item.slot === slot)) {
        const count = Math.min(limit, left);
        inv.slots.push({ slot, id: definition.id, count: count, ...preset });
        left -= count;
      }
    return true;
  }
  function wallet(ws) {
    send(ws, 850, (writer) => writer.f64(ws.role.wallet.gold).f64(ws.role.wallet.locked).f64(0));
  }
  const { description, mall } = createMall({ send, save, snapshot, add, wallet });

  function login(ws) {
    init(ws.role);
    definitions(ws);
    menus(ws);
    // S1441: what each tab costs, shown in the client's expand dialog (page-expansion.cjs).
    const costs = costList('bag');
    send(ws, 1441, (writer) => {
      writer.u8(costs.length);
      for (const [page, cost] of costs) writer.u8(page).i32(cost.itemId).i32(cost.count);
    });
    snapshot(ws);
    body(ws);
    wallet(ws);
  }
  const { shop } = createShop({
    send,
    save,
    self,
    sheet,
    publisherShops,
    valid,
    defineItems,
    snapshot,
    add,
  });

  // Opens the next bag tab after paying its cost from the bag (C265, or using a charm).
  function expandBag(ws, notice) {
    const inv = ws.role.inventory,
      page = inv.pages + 1;
    if (inv.pages >= MAX_PAGES) {
      notice(`Túi đã mở tối đa ${MAX_PAGES * PAGE_SIZE} ô.`);
      return;
    }
    const refusal = pay(ws.role, 'bag', page);
    if (refusal) {
      notice(refusal);
      return;
    }
    inv.pages = page;
    save();
    send(ws, 248, (writer) => writer.u8(inv.pages));
    snapshot(ws);
    notice(`Đã mở rộng túi: ${inv.pages * PAGE_SIZE} ô.`);
  }

  function handle(ws, id, packet) {
    if (
      ![
        260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 300, 840, 841, 842, 843, 844, 1663,
      ].includes(id)
    )
      return false;
    const role = ws.role;
    init(role);
    if ([840, 841, 842, 843, 844].includes(id)) return mall(ws, id, packet);
    if ([266, 267, 268, 300].includes(id)) return shop(ws, id, packet);
    const inv = role.inventory,
      slots = inv.slots;
    const notice = (text) => send(ws, 112, (writer) => writer.u8(1).str(text));
    // C1663 DefAsk (chunk-LTSCT4IL): the client asks for defs of item ids it does not yet hold. Answer
    // with just those ids from the full catalog (the client merges them by id), plus their quality
    // colours. This is how the client fills in publisher items it meets in shops, bags, drops and mail.
    if (id === 1663) {
      if (!packet.length || packet.length !== 1 + packet[0] * 4)
        throw Error('item definitions length');
      const asked = [];
      for (let i = 0; i < packet[0]; i++) {
        const definition = defById.get(packet.readInt32BE(1 + i * 4));
        if (definition) asked.push(definition);
      }
      definitions(ws, asked);
      menus(ws);
      qualities(ws, asked);
      return true;
    }
    if (id === 269) {
      if (packet.length !== 4) throw Error('item desc length');
      const itemId = packet.readInt32BE();
      send(ws, 249, (writer) => writer.i32(itemId).str(description(itemId)));
      return true;
    }
    const sizes = { 260: 10, 261: 5, 262: 2, 263: 6, 264: 0, 265: 0 };
    if (packet.length !== sizes[id]) throw Error('inventory packet length');
    if (id === 265) {
      expandBag(ws, notice);
      return true;
    }
    const slot = id === 260 ? packet.readInt16BE(4) : packet.length ? packet.readInt16BE(0) : 0;
    const item = slots.find((item) => item.slot === slot);
    const empty = () => {
      for (let index = 100; index < 100 + inv.pages * 30; index++)
        if (!slots.some((item) => item.slot === index)) return index;
      return null;
    };
    if (id === 261 && item) {
      const definition = defById.get(item.id);
      // Bows (114101-114801) and Động Tiêu (118101-118701) are kind 2 / position 19 in the original's
      // S240, so the client's activate() sends C261 equip for them. They are the weapon panel's items:
      // using one grants or upgrades the bow/flute (weapon.use), exactly like C260, and it is never worn.
      if (packet[2] === 1 && valid(role, slot) && useWeapon?.(ws, item)) {
        inv.slots = inv.slots.filter((item) => item.count > 0);
        save();
        snapshot(ws);
        return true;
      }
      if (
        packet[2] === 1 &&
        valid(role, slot) &&
        definition?.kind === 2 &&
        bodyPosition(definition.position)
      ) {
        // Level: notice-table 508 (volamcm-licensed, the closest original source; the Mộng Chí Tôn
        // client defines no refusal text, it only greys the piece out). Sect/gender: refused silently,
        // because no original text exists for it.
        if ((definition.limitGrade || 0) > (role.level || 1)) {
          notice('Trang bị này chỉ dùng cho cấp ' + definition.limitGrade + ' trở lên.');
          return true;
        }
        if (!fits(definition, role)) return true;
        const old = slots.find((item) => item.slot === definition.position);
        if (old) old.slot = slot;
        item.slot = definition.position;
        save();
        snapshot(ws);
        body(ws);
        self(ws);
        sheet(ws);
        if (definition.look || defById.get(old?.id)?.look) look?.(ws);
        return true;
      }
      if (slot < 100 && packet[2] === 2) {
        let target = packet.readInt16BE(3);
        if (target === 0) target = empty();
        if (valid(role, target) && !slots.some((item) => item.slot === target)) {
          item.slot = target;
          save();
          snapshot(ws);
          body(ws);
          self(ws);
          sheet(ws);
          if (definition?.look) look?.(ws);
        }
        return true;
      }
    }
    if (id === 264) {
      const worn = slots.filter((item) => item.slot < 100);
      const bag = slots
        .filter((item) => item.slot >= 100)
        .sort((left, right) => left.id - right.id || left.slot - right.slot);
      const merged = [];
      for (const item of bag) {
        let left = item.count;
        const limit = defById.get(item.id)?.stack || 99;
        for (const old of merged)
          if (old.id === item.id && old.count < limit) {
            const moved = Math.min(limit - old.count, left);
            old.count += moved;
            left -= moved;
          }
        if (left) merged.push({ ...item, count: left });
      }
      inv.slots = [...worn, ...merged.map((item, i) => ({ ...item, slot: 100 + i }))];
    } else if (!item || !valid(role, slot)) return true;
    else if (id === 262) slots.splice(slots.indexOf(item), 1);
    else if (id === 263) {
      const count = packet.readInt32BE(2),
        target = empty();
      if (count <= 0 || count >= item.count || target === null) return true;
      item.count -= count;
      slots.push({ ...item, slot: target, count });
    } else if (id === 261) {
      let target = packet.readInt16BE(3);
      // notice-table 351 (volamcm-licensed, closest original source). Mount gear (21-24) goes through
      // the mount panel (mountGear), so a C261 equip of it is dropped without a notice.
      if (packet[2] !== 2) {
        const definition = defById.get(item.id);
        if (!(definition?.kind === 2 && definition.position >= 21))
          notice('Vật phẩm này không phải trang bị');
        return true;
      }
      if (target === 0) target = empty();
      if (!valid(role, target) || target === slot) return true;
      const other = slots.find((item) => item.slot === target);
      if (other?.id === item.id) {
        const moved = Math.min((defById.get(item.id)?.stack || 99) - other.count, item.count);
        other.count += moved;
        item.count -= moved;
      } else {
        if (other) other.slot = slot;
        item.slot = target;
      }
    } else if (id === 260) {
      const definition = defById.get(item.id),
        count = packet.readInt32BE(6);
      if (!definition || packet.readInt32BE(0) !== item.id || count < 1 || count > item.count)
        return true;
      if (useMount?.(ws, item)) {
        inv.slots = inv.slots.filter((item) => item.count > 0);
        snapshot(ws);
        return true;
      }
      if (useBuff?.(ws, item, definition, description(item.id), count, notice)) {
        inv.slots = inv.slots.filter((item) => item.count > 0);
        snapshot(ws);
        return true;
      }
      if (item.id === RETIRED_PAGE_ITEM) {
        notice('Bùa Mở Rương (local) đã ngừng sử dụng; hãy dùng Bùa Mở Rương.');
        return true;
      }
      // Using a charm opens the next tab, at the table's cost (which may be the other charm).
      if (PAGE_CHARMS.includes(item.id)) {
        if (ws.ready && ws.entity && count === 1) expandBag(ws, notice);
        return true;
      }
      if ([1018, 1019].includes(item.id)) {
        if (!ws.ready || !ws.entity || count !== 1) return true;
        if (item.id === 1018) {
          const worn = slots.filter(
            (item) => item.slot < 100 && item.durMax > 0 && item.dur < item.durMax,
          );
          if (!worn.length) {
            notice('Trang bị không có độ bền cần hồi phục.');
            return true;
          }
          for (const item of worn) item.dur = item.durMax;
          body(ws);
        } else {
          if (
            (role.combat?.pvpUntil || 0) > Date.now() ||
            Math.max(role.combat?.castUntil || 0, role.combat?.inCombatUntil || 0) > Date.now() ||
            (role.combat?.hp ?? stats(role).hp) <= 0
          ) {
            notice('Không thể hồi thành khi đang chiến đấu hoặc đã tử vong.');
            return true;
          }
          if (!transfer?.(ws, 20002)) {
            notice('Chưa tìm được điểm hồi thành hợp lệ.');
            return true;
          }
        }
        item.count--;
        inv.slots = slots.filter((item) => item.count > 0);
        save();
        snapshot(ws);
        return true;
      }
      if (originalIds.has(item.id)) {
        notice(
          'Vật phẩm gốc đã có trong túi; hiệu ứng sử dụng này chưa được triển khai trên server local.',
        );
        return true;
      }
      const useItem = itemUse.handlerOf(definition);
      if (!useItem) {
        notice('Vật phẩm này chưa dùng được từ túi trên server local.');
        return true;
      }
      if (!useItem(ws, item, definition, count, { notice, receive })) return true;
      self(ws);
      sheet(ws);
      resources?.(ws);
    }
    inv.slots = inv.slots.filter((item) => item.count > 0);
    save();
    snapshot(ws);
    return true;
  }
  function writeItem(writer, item) {
    writer
      .i16(item.slot)
      .i32(item.id)
      .i32(item.count || 1)
      .u8(qualityOf(item))
      .u8(itemFlags(item));
    writeInstanceTail(writer, item);
  }
  function mountGear(ws, mount, slot, equip) {
    const role = ws.role;
    init(role);
    const inv = role.inventory;
    if (equip) {
      const item = inv.slots.find((entry) => entry.slot === slot && slot >= 100),
        definition = defById.get(item?.id);
      if (
        !item ||
        item.count !== 1 ||
        definition?.kind !== 2 ||
        definition.position < 21 ||
        definition.position > 31
      )
        return 'Cần chọn đúng trang bị thú cưỡi trong túi.';
      if ((definition.limitGrade || 1) > (role.level || 1)) return 'Chưa đủ cấp mặc trang bị.';
      const old = mount.gear.find((value) => value.slot === definition.position);
      mount.gear = mount.gear.filter((value) => value !== old);
      inv.slots = inv.slots.filter((slot) => slot !== item);
      mount.gear.push({ ...item, slot: definition.position });
      if (old) inv.slots.push({ ...old, slot });
    } else {
      const item = mount.gear.find((value) => value.slot === slot);
      if (!item) return 'Không tìm thấy trang bị thú.';
      let target;
      for (let i = 100; i < 100 + inv.pages * 30; i++)
        if (!inv.slots.some((slot) => slot.slot === i)) {
          target = i;
          break;
        }
      if (target === undefined) return 'Túi đồ đã đầy.';
      mount.gear = mount.gear.filter((value) => value !== item);
      inv.slots.push({ ...item, slot: target });
    }
    return null;
  }

  // Trade, mail and stall move whole item instances between bags. Both helpers are all-or-nothing:
  // take() removes exact {slot,id,count} stacks from the bag, receive() places instances (a plain
  // stack merges like a purchase, one carrying its own state keeps a slot of its own). On failure
  // the bag is left exactly as it was.
  function take(role, picks) {
    init(role);
    const inv = role.inventory,
      found = picks.map((pick) =>
        inv.slots.find(
          (item) =>
            item.slot === pick.slot &&
            valid(role, item.slot) &&
            item.id === pick.id &&
            item.count >= pick.count,
        ),
      );
    if (found.some((item) => !item) || new Set(found).size !== found.length) return null;
    const out = found.map((item, i) => ({ ...item, count: picks[i].count }));
    found.forEach((item, i) => {
      item.count -= picks[i].count;
    });
    inv.slots = inv.slots.filter((item) => item.count > 0);
    return out;
  }
  function receive(role, items) {
    init(role);
    const inv = role.inventory,
      before = inv.slots.map((item) => ({ ...item }));
    for (const item of items) {
      const definition = defById.get(item.id);
      let ok = !!definition && Number.isSafeInteger(item.count) && item.count > 0;
      if (ok && Object.keys(item).some((key) => !['slot', 'id', 'count'].includes(key))) {
        let slot = 100;
        while (slot < 100 + inv.pages * 30 && inv.slots.some((entry) => entry.slot === slot))
          slot++;
        ok = slot < 100 + inv.pages * 30;
        if (ok) {
          const { slot: oldSlot, ...rest } = item;
          inv.slots.push({ ...rest, slot: slot });
        }
      } else if (ok) ok = add(role, definition, item.count);
      if (!ok) {
        inv.slots = before;
        return false;
      }
    }
    return true;
  }
  return {
    init,
    login,
    defineItems,
    qualities,
    handle,
    snapshot,
    body,
    wallet,
    bonuses,
    writeItem,
    mountGear,
    mountBonuses,
    take,
    receive,
    grant(role, id, count) {
      init(role);
      const definition = defById.get(id);
      return (
        !!definition && Number.isSafeInteger(count) && count > 0 && add(role, definition, count)
      );
    },
  };
};

module.exports.itemDefinitions = defs;
// The project's own catalog BEFORE the publisher layer (task-items/goods) is applied. The publisher
// layer overrides captured/original defs, so tests that guard the project's own capture pipeline read
// this instead of itemDefinitions, and it equals itemDefinitions when the layer is absent.
module.exports.coreDefinitions = coreDefs;
// Exported so equip-upgrade.cjs and its tests can read/emit the same variable-length instance record.
module.exports.writeInstanceTail = writeInstanceTail;
module.exports.itemFlags = itemFlags;
// The catalog layering (captured > publisher > project), the client's wear rule and the preset forge
// state of a fresh instance, shared with the admin panel and the tests.
module.exports.layerCatalog = layerCatalog;
module.exports.fits = fits;
module.exports.bodyPosition = bodyPosition;
module.exports.presetTail = presetTail;
module.exports.qualityOf = qualityOf;
