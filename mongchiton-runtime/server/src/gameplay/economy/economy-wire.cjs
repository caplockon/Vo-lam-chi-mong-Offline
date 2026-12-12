// Shared wire helpers for trade.cjs, mail.cjs and stall.cjs.

// Strict body reader: running past the end or leaving bytes over closes the socket (1002), the
// same as a validate() size mismatch.
function reader(body, start = 0, label = 'packet') {
  let offset = start;
  const take = (count) => {
    if (offset + count > body.length) throw Error(label + ' length');
    const at = offset;
    offset += count;
    return at;
  };
  return {
    u8: () => body.readUInt8(take(1)),
    u16: () => body.readUInt16BE(take(2)),
    i16: () => body.readInt16BE(take(2)),
    i32: () => body.readInt32BE(take(4)),
    u32: () => body.readUInt32BE(take(4)),
    f64: () => body.readDoubleBE(take(8)),
    str: () => {
      const length = body.readUInt16BE(take(2)),
        at = take(length);
      return body.toString('utf8', at, at + length).normalize('NFC');
    },
    end: () => {
      if (offset !== body.length) throw Error(label + ' length');
    },
  };
}

// One item record as the ItemStore reader `I` in src/chunk-LTSCT4IL.js parses it:
// i16 slot, i32 id, i32 count, u8 quality, u8 flags (bit 0 = khoá/bound), i32 dur, u8 innate,
// u8 stars[], u8 opts[], i32 durMax, u8 gems[], u8 cv, u8 cvVal, u8 ascend. inventory.writeItem
// writes the same layout but always sets the bound bit; trade and stall windows show the
// instance's real `bind` so a tradeable item does not wear a lock icon there.
// The tail (stars, opts, gems, innate, ascend from Rèn trang bị) and the colour byte come from the
// same helpers inventory.writeItem uses, so an upgraded item looks the same in a trade, mail or stall
// window as in the bag. Required lazily: inventory.cjs requires this module's users at load time.
function writeRecord(writer, item, slot = item.slot) {
  const inv = require('../items/inventory.cjs'),
    assets = require('../../catalog/items.cjs');
  writer
    .i16(slot)
    .i32(item.id)
    .i32(item.count || 1)
    .u8(item.quality ?? assets.quality(item.id))
    .u8(inv.itemFlags(item, !!item.bind));
  inv.writeInstanceTail(writer, item);
  return writer;
}

const itemName = (id) =>
  require('../items/inventory.cjs').itemDefinitions.find(
    (itemDefinition) => itemDefinition.id === id,
  )?.name || `Vật phẩm ${id}`;
const fold = (text) => String(text).normalize('NFC').toLocaleLowerCase('vi');

module.exports = { reader, writeRecord, itemName, fold };
