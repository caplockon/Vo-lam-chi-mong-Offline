// Merchant shops (C266-268, C300): which goods each scene's merchants sell.
const merchants = require('../merchants.cjs');
const { originalIds, defs, defById } = require('./catalog.cjs');

function createShop({
  send,
  save,
  self,
  sheet,
  publisherShops,
  valid,
  defineItems,
  snapshot,
  add,
}) {
  const scenes = new Map();
  function merchant(role, id) {
    if (!scenes.has(role.scene)) {
      try {
        scenes.set(
          role.scene,
          require('../../../../../resolved-data/scene/' + role.scene + '.json'),
        );
      } catch {
        return null;
      }
    }
    return scenes
      .get(role.scene)
      .npcs?.find(
        (npc) =>
          npc.id === id &&
          merchants.shopType(npc) &&
          Math.max(Math.abs(npc.x - role.x), Math.abs(npc.y - role.y)) <= 8,
      );
  }
  // --- Publisher shops (docs/PUBLISHER-DATA.md). When the layer is present, a scene's merchants sell
  // exactly the ids in shop-items.json for that scene, split among the scene's merchant NPCs by the
  // existing NPC-type gating. The publisher's shopType (4 drug / 99 equipment) does not map 1:1 to the
  // five merchant kinds, so items are gated by position/kind instead, with an orphan-category fallback
  // (a scene missing a category's dedicated merchant assigns those items to a present one) so the union
  // across a scene's merchants equals the full publisher list. ---
  const MERCHANT_CATS = {
    'Thợ Rèn': ['weapon'],
    'Gấm Vóc': ['armor'],
    'Trang Sức': ['jewelry'],
    Thuốc: ['consumable'],
    'Tạp Hóa': ['consumable'],
    'Luyện Ngựa': ['mount'],
    'Thú Cưỡi': ['mount'],
  };
  function shopCategory(definition) {
    if ((definition.kind || 1) !== 2) return 'consumable';
    const position = definition.position || 0;
    if (position >= 21 && position <= 31) return 'mount';
    if (position >= 1 && position <= 2) return 'weapon';
    if (position >= 3 && position <= 6) return 'armor';
    return 'jewelry'; // 7..20 trang sức / dây chuyền / nhẫn / thủ trạc / ngọc bội / phi phong
  }
  const shopAssign = new Map(); // scene -> Map(nickname -> Set(itemId))
  function sceneNpcs(scene) {
    try {
      return require('../../../../../resolved-data/scene/' + scene + '.json').npcs || [];
    } catch {
      return [];
    }
  }
  function publisherAssignment(scene) {
    if (shopAssign.has(scene)) return shopAssign.get(scene);
    const ids = publisherShops.get(scene) || [],
      npcs = sceneNpcs(scene);
    const nicks = npcs
        .filter((npc) => npc.type === 3 && MERCHANT_CATS[npc.nickname])
        .map((npc) => npc.nickname),
      byNick = new Map(nicks.map((nickname) => [nickname, new Set()]));
    const present = (cat) => nicks.find((nickname) => MERCHANT_CATS[nickname].includes(cat));
    const firstEquip = nicks.find((nickname) =>
      ['Thợ Rèn', 'Gấm Vóc', 'Trang Sức'].includes(nickname),
    );
    const firstConsum = nicks.find((nickname) => ['Tạp Hóa', 'Thuốc'].includes(nickname));
    const firstMount = nicks.find((nickname) => ['Luyện Ngựa', 'Thú Cưỡi'].includes(nickname));
    const reserved = new Set(npcs.flatMap((npc) => merchants.ownItems(npc) || [])); // sold by one NPC only (merchants.cjs)
    for (const id of ids) {
      const definition = defById.get(id);
      if (!definition || reserved.has(id)) continue;
      const cat = shopCategory(definition);
      let nick =
        present(cat) ||
        (cat === 'consumable' ? firstConsum : cat === 'mount' ? firstMount : firstEquip) ||
        nicks[0];
      if (nick) byNick.get(nick).add(id);
    }
    shopAssign.set(scene, byNick);
    return byNick;
  }
  const publisherScene = (scene) => !!publisherShops?.has(scene);
  function publisherGoods(scene, nickname) {
    const assigned = publisherAssignment(scene).get(nickname);
    return assigned ? [...assigned].map((id) => defById.get(id)).filter(Boolean) : [];
  }
  function shop(ws, id, body) {
    const sizes = { 300: 4, 266: 4, 267: 12, 268: 14 };
    if (body.length !== sizes[id]) throw Error('shop packet length');
    const role = ws.role,
      npc = merchant(role, body.readInt32BE());
    const notice = (text) => send(ws, 112, (writer) => writer.u8(1).str(text));
    if (!npc) {
      notice('Hãy đến gần tiệm Thuốc hoặc Tạp Hóa để mua bán.');
      return true;
    }
    const type = merchants.shopType(npc);
    const petIds = new Set([
      900020, 900021, 900022, 900023, 900024, 1007, 1008, 1009, 1011, 1227, 1230, 1218, 1224, 9120,
    ]);
    const pub = publisherScene(role.scene);
    const own = merchants.ownItems(npc);
    const goods = own
      ? own.map((itemId) => defById.get(itemId)).filter(Boolean)
      : pub
        ? publisherGoods(role.scene, npc.nickname)
        : type === 6
          ? defs
              .filter((definition) => petIds.has(definition.id))
              .map((definition) => ({
                ...definition,
                buyPrice: definition.id === 900020 ? 100 : 1000,
              }))
          : defs.filter(
              (definition) =>
                !originalIds.has(definition.id) &&
                definition.buyPrice &&
                (definition.shopType || 4) === (type === 5 ? 4 : type) &&
                (npc.nickname !== 'Gấm Vóc' || definition.position === 3) &&
                (npc.nickname !== 'Trang Sức' || definition.position === 9),
            );
    if (id === 300) {
      send(ws, 320, (writer) =>
        merchants
          .writeShopRows(writer.i32(npc.id).i32(npc.icon).i32(type), npc)
          .u8(0)
          .u8(0)
          .u8(1)
          .u8(0),
      );
      return true;
    }
    if (id === 266) {
      ws.itemShop = { npcId: npc.id, scene: role.scene };
      defineItems(
        ws,
        goods.map((goodsRow) => goodsRow.id),
      );
      send(ws, 246, (writer) => {
        writer.i32(npc.id).u8(type).u16(goods.length);
        for (const goodsRow of goods) writer.i32(goodsRow.id).i32(goodsRow.buyPrice);
      });
      return true;
    }
    if (ws.itemShop?.npcId !== npc.id || ws.itemShop.scene !== role.scene) return true;
    const itemId = body.readInt32BE(4),
      count = body.readInt32BE(8),
      definition = defById.get(itemId);
    if (!definition || count < 1 || count > 9999) return true;
    const inv = role.inventory;
    let amount;
    if (id === 267) {
      // Publisher scenes price from the definition's own buyPrice; the legacy type-6 pet shop keeps its
      // local fixed prices for items that have no buyPrice.
      const unit = pub
        ? definition.buyPrice
        : type === 6
          ? definition.id === 900020
            ? 100
            : 1000
          : definition.buyPrice;
      if (!unit) return true;
      amount = unit * count;
      if (role.copper < amount) {
        notice('Không đủ đồng.');
        return true;
      }
      if (!goods.some((goodsRow) => goodsRow.id === itemId) || !add(role, definition, count)) {
        notice('Túi đồ không đủ chỗ hoặc tiệm không bán vật phẩm này.');
        return true;
      }
      role.copper -= amount;
    } else {
      const item = inv.slots.find((item) => item.slot === body.readInt16BE(12));
      if (
        !definition.salePrice ||
        !item ||
        item.id !== itemId ||
        item.count < count ||
        !valid(role, item.slot)
      )
        return true;
      // Inventory instances are bound in this local protocol; match client half-price calculation.
      amount = Math.floor(definition.salePrice * count * 0.5);
      if (!Number.isSafeInteger(role.copper + amount)) return true;
      item.count -= count;
      inv.slots = inv.slots.filter((item) => item.count > 0);
      role.copper += amount;
    }
    save();
    snapshot(ws);
    self(ws);
    sheet(ws);
    send(ws, 247, (writer) =>
      writer
        .u8(id === 267 ? 1 : 2)
        .i32(itemId)
        .i32(count)
        .f64(amount),
    );
    return true;
  }

  return { shop };
}

module.exports = { createShop };
