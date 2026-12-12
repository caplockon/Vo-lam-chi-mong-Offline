'use strict';
// Kho đồ (仓库): the character's storage for items and tiền đồng. Client side, build 7c1bebf98598:
// packet ids and constants in chunk-E7EFUOWM, store `sy` / window `oy` / `depot` plugin in main.js.
// Layouts: docs/PROTOCOL-KHO.md. It opens from NPC function 8 (Thủ Khố, merchants.cjs) and from the
// event-bar button "Tiền Trang Chi Mộng" (a LOCAL link, client-files/client-patches.cjs).
//
// State: role.depot = { pages, copper, slots: [item instance, slot 1000..] }. Items move as whole
// instances, so forge state survives. An item-id remap in inventory.cjs init() must cover it too.
// LOCAL: each new page costs charms from the bag (page-expansion.cjs, data/items/page-expansion.json),
// like bag pages. Mount storage (ops 1485-1487) is not implemented.
const { reader } = require('../economy/economy-wire.cjs');
const pageExpansion = require('./page-expansion.cjs');

const SERVER_PACKET = { State: 1470, List: 1471, Mounts: 1474 };
const CLIENT_PACKET = {
  Open: 1480,
  Move: 1481,
  Sort: 1482,
  Expand: 1483,
  Copper: 1484,
  Mount: 1485,
  MountExpand: 1486,
  MountList: 1487,
};
const SIZES = {
  [CLIENT_PACKET.Open]: 0,
  [CLIENT_PACKET.Move]: 5,
  [CLIENT_PACKET.Sort]: 0,
  [CLIENT_PACKET.Expand]: 0,
  [CLIENT_PACKET.Copper]: 9,
  [CLIENT_PACKET.Mount]: 5,
  [CLIENT_PACKET.MountExpand]: 0,
  [CLIENT_PACKET.MountList]: 0,
};
// The bag's destroy / split packets, which the client also sends for storage slots.
const ITEM_DESTROY = 262,
  ITEM_SPLIT = 263;
const TO_BAG = 2,
  TO_DEPOT = 3; // Move target
const SAVE_COPPER = 1,
  TAKE_COPPER = 2;
const LIST_RESET = 1; // List flag: clear before adding
const FIRST_SLOT = 1000,
  LAST_SLOT = 1999,
  PAGE_SIZE = 30,
  MAX_PAGES = pageExpansion.MAX_PAGES;
const FIRST_BAG_SLOT = 100;
const ITEMS_PER_PACKET = 100; // keeps a full storage of forged gear under the u16 frame length
const DEFAULT_STACK = 99;

const isDepotSlot = (slot) => slot >= FIRST_SLOT && slot <= LAST_SLOT;
// A plain stack may merge; an instance with its own state (stars, gems, durability) keeps its slot.
const isPlain = (item) =>
  Object.keys(item).every((key) => key === 'slot' || key === 'id' || key === 'count');

module.exports = function depot({
  send,
  save,
  inventory,
  onChange = () => {},
  itemDefs = require('./inventory.cjs').itemDefinitions,
}) {
  const stackOf = new Map(
    itemDefs.map((itemDefinition) => [itemDefinition.id, itemDefinition.stack || DEFAULT_STACK]),
  );
  const stackLimit = (id) => stackOf.get(id) || DEFAULT_STACK;
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));

  function init(role) {
    return (role.depot ||= { pages: 1, copper: 0, slots: [] });
  }
  const isOpen = (depot, slot) => slot >= FIRST_SLOT && slot < FIRST_SLOT + depot.pages * PAGE_SIZE;
  const at = (depot, slot) => depot.slots.find((item) => item.slot === slot);
  function freeSlot(depot, slots) {
    const used = new Set(slots.map((item) => item.slot));
    for (let slot = FIRST_SLOT; isOpen(depot, slot); slot++) if (!used.has(slot)) return slot;
    return null;
  }
  // The slots after adding `item`, or null when it does not fit. A free `target` is used as asked;
  // otherwise a plain stack tops up equal stacks first and the rest takes the first free slot.
  function placed(depot, item, target) {
    if (isOpen(depot, target) && !at(depot, target))
      return [...depot.slots, { ...item, slot: target }];
    let left = item.count;
    const slots = depot.slots.map((stored) => {
      if (!left || !isPlain(item) || !isPlain(stored) || stored.id !== item.id) return stored;
      const moved = Math.max(0, Math.min(stackLimit(stored.id) - stored.count, left));
      left -= moved;
      return { ...stored, count: stored.count + moved };
    });
    if (!left) return slots;
    const slot = freeSlot(depot, slots);
    return slot === null ? null : [...slots, { ...item, count: left, slot }];
  }

  // --- packets -----------------------------------------------------------------------------------
  function sendState(ws) {
    const state = init(ws.role);
    // The next page's cost, shown in the client's expand dialog; none once every page is open.
    const cost = pageExpansion.costOf('depot', state.pages + 1);
    send(ws, SERVER_PACKET.State, (writer) =>
      writer
        .u8(state.pages)
        .u8(MAX_PAGES)
        .f64(state.copper)
        .i32(cost?.itemId || 0)
        .i32(cost?.count || 0)
        .u8(0)
        .u8(0)
        .i32(0)
        .i32(0),
    ); // no mount slots
  }
  function sendList(ws) {
    const { slots } = init(ws.role);
    inventory.defineItems(
      ws,
      slots.map((item) => item.id),
    );
    for (let i = 0; i === 0 || i < slots.length; i += ITEMS_PER_PACKET) {
      const part = slots.slice(i, i + ITEMS_PER_PACKET);
      send(ws, SERVER_PACKET.List, (writer) => {
        writer.u8(i === 0 ? LIST_RESET : 0).u16(part.length);
        for (const item of part) inventory.writeItem(writer, item);
      });
    }
  }
  function changed(ws, slots) {
    ws.role.depot = { ...ws.role.depot, slots };
    save();
    sendList(ws);
  }

  // --- items -------------------------------------------------------------------------------------
  function store(ws, from, target) {
    const role = ws.role,
      state = init(role),
      item = role.inventory.slots.find((item) => item.slot === from && from >= FIRST_BAG_SLOT);
    if (!item) return;
    const slots = placed(state, item, target);
    if (!slots) {
      notice(ws, 'Kho đã đầy.');
      return;
    }
    role.inventory.slots = role.inventory.slots.filter((kept) => kept !== item);
    changed(ws, slots);
    inventory.snapshot(ws);
  }
  function fetch(ws, from, target) {
    const role = ws.role,
      state = init(role),
      item = at(state, from),
      bag = role.inventory;
    if (!item) return;
    const isFreeBagSlot =
      target >= FIRST_BAG_SLOT &&
      target < FIRST_BAG_SLOT + bag.pages * PAGE_SIZE &&
      !bag.slots.some((item) => item.slot === target);
    if (isFreeBagSlot) bag.slots = [...bag.slots, { ...item, slot: target }];
    else if (!inventory.receive(role, [item])) {
      notice(ws, 'Túi đồ đã đầy.');
      return;
    }
    changed(
      ws,
      state.slots.filter((kept) => kept !== item),
    );
    inventory.snapshot(ws);
  }
  function arrange(ws, from, target) {
    const state = init(ws.role),
      item = at(state, from),
      other = at(state, target);
    if (!item || from === target || !isOpen(state, target)) return;
    const rest = state.slots.filter((kept) => kept !== item && kept !== other);
    if (!other) return changed(ws, [...rest, { ...item, slot: target }]);
    if (other.id !== item.id || !isPlain(item) || !isPlain(other))
      return changed(ws, [...rest, { ...item, slot: target }, { ...other, slot: from }]);
    const moved = Math.max(0, Math.min(stackLimit(item.id) - other.count, item.count));
    const left = item.count - moved;
    changed(ws, [
      ...rest,
      { ...other, count: other.count + moved },
      ...(left ? [{ ...item, count: left }] : []),
    ]);
  }
  function sort(ws) {
    const state = init(ws.role);
    const sorted = [...state.slots]
      .sort((left, right) => left.id - right.id || left.slot - right.slot)
      .reduce((slots, item) => placed({ ...state, slots }, item, 0), []);
    changed(ws, sorted);
  }
  function split(ws, slot, count) {
    const state = init(ws.role),
      item = at(state, slot),
      free = freeSlot(state, state.slots);
    if (!item || count <= 0 || count >= item.count) return;
    if (free === null) {
      notice(ws, 'Kho đã đầy.');
      return;
    }
    changed(ws, [
      ...state.slots.map((stored) =>
        stored === item ? { ...stored, count: stored.count - count } : stored,
      ),
      { ...item, slot: free, count },
    ]);
  }
  function destroy(ws, slot) {
    const state = init(ws.role);
    if (at(state, slot))
      changed(
        ws,
        state.slots.filter((item) => item.slot !== slot),
      );
  }

  // --- money and pages ---------------------------------------------------------------------------
  function copper(ws, op, amount) {
    const role = ws.role,
      state = init(role),
      held = role.copper || 0;
    if (!Number.isSafeInteger(amount) || amount <= 0 || (op !== SAVE_COPPER && op !== TAKE_COPPER))
      return;
    const delta = op === SAVE_COPPER ? amount : -amount;
    if (held - delta < 0) {
      notice(ws, 'Không đủ tiền đồng.');
      return;
    }
    if (state.copper + delta < 0) {
      notice(ws, 'Trong kho không đủ tiền đồng.');
      return;
    }
    if (!Number.isSafeInteger(held - delta) || !Number.isSafeInteger(state.copper + delta)) {
      notice(ws, 'Vượt giới hạn tiền đồng.');
      return;
    }
    role.copper = held - delta;
    role.depot = { ...state, copper: state.copper + delta };
    save();
    sendState(ws);
    onChange(ws);
  }
  function expand(ws) {
    const state = init(ws.role);
    if (state.pages >= MAX_PAGES) {
      notice(ws, `Kho đã mở tối đa ${MAX_PAGES * PAGE_SIZE} ô.`);
      return;
    }
    const refusal = pageExpansion.pay(ws.role, 'depot', state.pages + 1);
    if (refusal) {
      notice(ws, refusal);
      return;
    }
    ws.role.depot = { ...state, pages: state.pages + 1 };
    save();
    inventory.snapshot(ws);
    sendState(ws);
    notice(ws, `Đã mở rộng kho: ${(state.pages + 1) * PAGE_SIZE} ô.`);
  }

  function move(ws, from, to, target) {
    if (to === TO_DEPOT)
      return isDepotSlot(from) ? arrange(ws, from, target) : store(ws, from, target);
    if (to === TO_BAG && isDepotSlot(from)) fetch(ws, from, target);
  }
  // The bag packets, only when they name a storage slot; anything else is inventory.cjs's.
  function handleItemPacket(ws, id, body) {
    if (body.length !== (id === ITEM_DESTROY ? 2 : 6) || !isDepotSlot(body.readInt16BE(0)))
      return false;
    if (!ws.ready || !ws.role) return true;
    if (id === ITEM_DESTROY) destroy(ws, body.readInt16BE(0));
    else split(ws, body.readInt16BE(0), body.readInt32BE(2));
    return true;
  }
  function handle(ws, id, body) {
    if (id === ITEM_DESTROY || id === ITEM_SPLIT) return handleItemPacket(ws, id, body);
    if (SIZES[id] === undefined) return false;
    if (!ws.ready || !ws.role) return true;
    if (body.length !== SIZES[id]) throw Error('depot length');
    inventory.init(ws.role);
    const packetReader = reader(body, 0, 'depot');
    switch (id) {
      case CLIENT_PACKET.Open:
        sendList(ws);
        sendState(ws);
        break; // State opens the window, so it goes last
      case CLIENT_PACKET.Move:
        move(ws, packetReader.i16(), packetReader.u8(), packetReader.i16());
        break;
      case CLIENT_PACKET.Sort:
        sort(ws);
        break;
      case CLIENT_PACKET.Expand:
        expand(ws);
        break;
      case CLIENT_PACKET.Copper:
        copper(ws, packetReader.u8(), packetReader.f64());
        break;
      case CLIENT_PACKET.MountList:
        send(ws, SERVER_PACKET.Mounts, (writer) => writer.u8(0).u8(0));
        break;
      default:
        notice(ws, 'Kho thú cưỡi chưa được hỗ trợ trên server local.');
    }
    return true;
  }
  return { handle, init };
};
Object.assign(module.exports, {
  C: CLIENT_PACKET,
  S: SERVER_PACKET,
  MAX_PAGES,
  PAGE_SIZE,
  FIRST_SLOT,
  packets: { sizes: SIZES },
});
