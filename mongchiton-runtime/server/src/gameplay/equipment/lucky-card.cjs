// Thẻ may mắn / "Bùa May Mắn" (属性打造卡, the attribute-forging card).
//
// IMPORTANT: despite the data file being named luckycard.json, in build 7c1bebf98598 this is NOT a
// lucky-draw / gacha system. The decoded `{name:"luckycard"}` store in src/main.js drives one panel
// (ShuxingDazaokaPanel, title "属性打造卡"), whose only job is to take ONE piece of equipment and,
// per its own help text, "nâng cấp trang bị 5 dòng thuộc tính giống nhau lên 6 dòng thuộc tính giống
// nhau" — turn equipment with five identical 附加属性 (extra-attribute lines) into six. There are no
// draws, no reward table and no item ids in luckycard.json. See docs/PROTOCOL-THE-MAY-MAN.md.
//
// Wire layout read out of the original client: C 1105 (0x451), S 1106 (0x452) open, S 1107 (0x453)
// result (reader `OG`). All big-endian.
//
// The card's own text (luckycard.json): "Nâng cấp trang bị 5 dòng thuộc tính giống nhau lên thành
// trang bị 6 dòng thuộc tính giống nhau". The 附加属性 lines are the item's `opts`, rolled by Tẩy
// luyện in equip-upgrade.cjs as {type, val}; "giống nhau" means the same attribute type (values are
// rolled, so they differ). Five lines of one type become six of it; the new line takes the highest
// value of the five. Bùa May Mắn has no captured item id, so CARD_ID is a local id; its name is the
// client's own (#属性打造卡). Using it opens the panel (S 1106); a successful forge consumes one.
const data = require('../../../../resolved-data/client-data/luckycard.json');
const message = (key) => data.text?.[key] || '';

// Client opcodes.
const C_FORGE = 1105; // 0x451 i32 id, i16 slot
const S_OPEN = 1106; // 0x452 (empty) — server tells the client to open the panel
const S_RESULT = 1107; // 0x453 u8 ok, i16 slot

// How many identical extra-attribute lines the card requires, and the target.
const NEED_LINES = 5;
const TARGET_LINES = 6;
// Bùa May Mắn: local id (no captured record); defined in inventory.cjs.
const CARD_ID = 900031;

// The item's extra-attribute lines (equip-upgrade.cjs Tẩy luyện writes them as {type, val}).
function optLines(item) {
  return Array.isArray(item?.opts) ? item.opts : [];
}
// A line's attribute kind; a bare number is accepted as its own kind.
const lineType = (line) => (line && typeof line === 'object' ? line.type : line);
// The attribute type that has NEED_LINES lines, or undefined.
function sharedType(item) {
  const counts = new Map();
  for (const optionLine of optLines(item))
    counts.set(lineType(optionLine), (counts.get(lineType(optionLine)) || 0) + 1);
  return [...counts.entries()].find(([, amount]) => amount >= NEED_LINES)?.[0];
}
// True when NEED_LINES lines share a type and the item is not already TARGET_LINES of it.
function forgeable(item) {
  const sharedLine = sharedType(item);
  if (sharedLine === undefined) return false;
  const opts = optLines(item);
  return !(opts.length >= TARGET_LINES && opts.every((option) => lineType(option) === sharedLine));
}

module.exports = function createLuckycard({ send, save, inventory, onChange = () => {} }) {
  const notice = (ws, text) => {
    if (text) send(ws, 112, (writer) => writer.u8(1).str(text));
  };
  const defs = () => require('../items/inventory.cjs').itemDefinitions;
  const defOf = (id) => defs().find((definition) => definition.id === id);
  const slotItem = (role, slot) =>
    (role.inventory?.slots || []).find((item) => item.slot === slot && slot >= 100);
  const card = (role) =>
    (role.inventory?.slots || []).find(
      (item) => item.slot >= 100 && item.id === CARD_ID && item.count > 0,
    );

  function result(ws, ok, slot) {
    send(ws, S_RESULT, (writer) => writer.u8(ok ? 1 : 0).i16(slot | 0));
  }

  function forge(ws, id, slot) {
    const role = ws.role;
    const item = slotItem(role, slot);
    const definition = item ? defOf(item.id) : null;
    if (!item || item.id !== id || !definition) {
      notice(ws, message('#请放入装备') || 'Bỏ trang bị vào.');
      return result(ws, false, slot);
    }
    if (definition.kind !== 2) {
      notice(ws, message('#您所放入的物品类型不是装备') || 'Vật phẩm bỏ vào không phải trang bị.');
      return result(ws, false, slot);
    }
    if (!forgeable(item)) {
      notice(
        ws,
        'Trang bị cần có đủ ' +
          NEED_LINES +
          ' dòng thuộc tính giống nhau (Tẩy luyện để có dòng thuộc tính).',
      );
      return result(ws, false, slot);
    }
    const cardItem = card(role);
    if (!cardItem) {
      notice(ws, 'Cần có ' + (message('#属性打造卡') || 'Bùa May Mắn') + '.');
      return result(ws, false, slot);
    }
    // Keep the shared type's lines (best values first), then add lines of it up to TARGET_LINES
    // at the best value; lines of other types give way.
    const sharedLine = sharedType(item);
    const same = optLines(item)
      .filter((optionLine) => lineType(optionLine) === sharedLine)
      .sort(
        (left, right) =>
          (typeof right === 'object' ? right.val : 0) - (typeof left === 'object' ? left.val : 0),
      );
    const best = same[0];
    const kept = same.slice(0, TARGET_LINES);
    while (kept.length < TARGET_LINES)
      kept.push(typeof best === 'object' ? { type: best.type, val: best.val } : best);
    item.opts = kept;
    cardItem.count -= 1;
    role.inventory.slots = role.inventory.slots.filter((slot) => slot.count > 0);
    save();
    inventory?.snapshot?.(ws);
    onChange(ws);
    notice(ws, message('#装备属性打造成功') || 'Nâng cấp thành công thuộc tính trang bị.');
    result(ws, true, slot);
  }

  function handle(ws, id, body) {
    if (id !== C_FORGE) return false;
    if (body.length !== 6) throw Error('luckycard packet length');
    if (!ws.ready) return true;
    forge(ws, body.readInt32BE(0), body.readInt16BE(4));
    return true;
  }

  return {
    handle,
    forgeable,
    // Opens the ShuxingDazaoka panel on the client (what using a 属性打造卡 item would trigger).
    open(ws) {
      send(ws, S_OPEN, (writer) => writer);
    },
    // Item use hook (inventory useMount chain): Bùa May Mắn opens the panel; nothing is spent yet.
    use(ws, item) {
      if (item?.id !== CARD_ID) return false;
      send(ws, S_OPEN, (writer) => writer);
      return true;
    },
    login: () => {},
  };
};
module.exports.forgeable = forgeable;
module.exports.CARD_ID = CARD_ID;
module.exports.packets = {
  C_FORGE,
  S_OPEN,
  S_RESULT,
  NEED_LINES,
  TARGET_LINES,
  sizes: { [C_FORGE]: 6 },
};
