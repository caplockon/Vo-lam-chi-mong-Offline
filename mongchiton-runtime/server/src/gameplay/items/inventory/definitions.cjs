// Item definitions sent to the client (S240, S1442) and item descriptions.
const originalMall = require('../../../../../resolved-data/original-mall.json');
const { defById, loginDefs } = require('./catalog.cjs');

function createDefinitionPackets({ DEFS_PER_PACKET, send }) {
  // Sends the definitions (and quality colours) of the items this socket has not been told about yet.
  // Call it before any packet that names items in the bag, on the body or in a shop: those windows draw
  // nothing for an undefined id and never ask for it with C1663. docs/PUBLISHER-DATA.md.
  function defineItems(ws, ids) {
    const unknown = [...new Set(ids)]
      .filter((id) => !ws.definedItems?.has(id) && defById.has(id))
      .map((id) => defById.get(id));
    for (let i = 0; i < unknown.length; i += DEFS_PER_PACKET) {
      const part = unknown.slice(i, i + DEFS_PER_PACKET);
      definitions(ws, part);
      qualities(ws, part);
    }
  }
  function definitions(ws, list = loginDefs) {
    ws.definedItems ??= new Set();
    for (const definition of list) ws.definedItems.add(definition.id);
    send(ws, 240, (writer) => {
      writer.u16(list.length);
      for (const definition of list) {
        writer
          .i32(definition.id)
          .u8(definition.kind ?? 1)
          .u16(definition.limitGrade ?? 1)
          .str(definition.name)
          .u8(definition.party || 0)
          .i32(definition.position || 0);
        for (const key of ['attack', 'defence', 'crit', 'dodge']) writer.f64(definition[key] || 0);
        writer
          .i32(definition.attackSpeed || 0)
          .i32(definition.moveSpeed || 0)
          .f64(definition.hp || 0)
          .f64(definition.mp || 0)
          .i32(definition.sp || 0)
          .i32(definition.icon)
          .i32(definition.iconBig ?? definition.icon)
          .i32(definition.model || 0)
          .i32(definition.coolingTime ?? 1000)
          .u8(definition.publicType ?? 1)
          .i32(definition.publicTime ?? 1000)
          .i32(definition.stack || 99)
          .i32(definition.buyPrice || 0)
          .i32(definition.salePrice || 0)
          .u8(definition.flags ?? (definition.salePrice ? 3 : 0))
          .i32(definition.durability || 0)
          .u16(definition.drugType || 0)
          .i32(definition.drugValue ?? definition.value ?? 0);
        for (let i = 0; i < 7; i++) writer.i32(definition.optMax?.[i] || 0);
      }
    });
  }
  function menus(ws) {
    send(ws, 1660, (writer) => {
      writer.u16(originalMall.items.length);
      for (const item of originalMall.items) writer.i32(item.id).u16(item.menu || 0);
    });
  }
  // S1442 DefMore (chunk-LTSCT4IL): u16 n, n x {i32 id, u16 grade}, n x u8 quality, then n x empty
  // preset stars/opts/hidden. Sets the tooltip name colour of every def whose quality is known.
  // Sent once the scene is ready (app.cjs, for the login defs) and after a C1663 DefAsk (for the asked
  // ids). `list` defaults to the login defs, the only ones the client holds at scene-ready.
  function qualities(ws, list = loginDefs) {
    const known = list.filter((definition) => definition.quality > 0);
    if (!known.length) return;
    send(ws, 1442, (writer) => {
      writer.u16(known.length);
      for (const definition of known) writer.i32(definition.id).u16(definition.grade || 0);
      for (const definition of known) writer.u8(definition.quality);
      for (let i = 0; i < known.length; i++) writer.u8(0).u8(0).u8(0);
    });
  }

  return { defineItems, definitions, menus, qualities };
}

module.exports = { createDefinitionPackets };
