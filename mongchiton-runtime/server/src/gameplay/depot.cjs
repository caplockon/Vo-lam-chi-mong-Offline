'use strict';
// Kho đồ (仓库): the character's storage for items and tiền đồng. Client side, build 7c1bebf98598:
// packet ids and constants in chunk-E7EFUOWM, store `sy` / window `oy` / `depot` plugin in main.js.
// Layouts: docs/PROTOCOL-KHO.md. It opens from NPC function 8 (Thủ Khố, merchants.cjs) and from the
// event-bar button "Tiền Trang Chi Mộng" (a LOCAL link, client-patches.cjs).
//
// State: role.depot = { pages, copper, slots: [item instance, slot 1000..] }. Items move as whole
// instances, so forge state survives. An item-id remap in inventory.cjs init() must cover it too.
// LOCAL: pages are free, like bag pages. Mount storage (ops 1485-1487) is not implemented.
const { reader } = require('./economy-wire.cjs');

const S = { State: 1470, List: 1471, Mounts: 1474 };
const C = { Open: 1480, Move: 1481, Sort: 1482, Expand: 1483, Copper: 1484, Mount: 1485, MountExpand: 1486, MountList: 1487 };
const SIZES = { [C.Open]: 0, [C.Move]: 5, [C.Sort]: 0, [C.Expand]: 0, [C.Copper]: 9, [C.Mount]: 5, [C.MountExpand]: 0, [C.MountList]: 0 };
// The bag's destroy / split packets, which the client also sends for storage slots.
const ITEM_DESTROY = 262, ITEM_SPLIT = 263;
const TO_BAG = 2, TO_DEPOT = 3;                // Move target
const SAVE_COPPER = 1, TAKE_COPPER = 2;
const LIST_RESET = 1;                          // List flag: clear before adding
const FIRST_SLOT = 1000, LAST_SLOT = 1999, PAGE_SIZE = 30, MAX_PAGES = 20;
const FIRST_BAG_SLOT = 100;
const ITEMS_PER_PACKET = 100;                  // keeps a full storage of forged gear under the u16 frame length
const PAGE_ITEM = 900013;                      // shown in the client's expand dialog, which needs an item id; costs 0
const DEFAULT_STACK = 99;

const isDepotSlot = slot => slot >= FIRST_SLOT && slot <= LAST_SLOT;
// A plain stack may merge; an instance with its own state (stars, gems, durability) keeps its slot.
const isPlain = it => Object.keys(it).every(k => k === 'slot' || k === 'id' || k === 'count');

module.exports = function depot({ send, save, inventory, onChange = () => {}, itemDefs = require('./inventory.cjs').itemDefinitions }) {
  const stackOf = new Map(itemDefs.map(d => [d.id, d.stack || DEFAULT_STACK]));
  const stackLimit = id => stackOf.get(id) || DEFAULT_STACK;
  const notice = (ws, text) => send(ws, 112, w => w.u8(1).str(text));

  function init(r) { return (r.depot ||= { pages: 1, copper: 0, slots: [] }); }
  const isOpen = (d, slot) => slot >= FIRST_SLOT && slot < FIRST_SLOT + d.pages * PAGE_SIZE;
  const at = (d, slot) => d.slots.find(it => it.slot === slot);
  function freeSlot(d, slots) {
    const used = new Set(slots.map(it => it.slot));
    for (let s = FIRST_SLOT; isOpen(d, s); s++) if (!used.has(s)) return s;
    return null;
  }
  // The slots after adding `item`, or null when it does not fit. A free `target` is used as asked;
  // otherwise a plain stack tops up equal stacks first and the rest takes the first free slot.
  function placed(d, item, target) {
    if (isOpen(d, target) && !at(d, target)) return [...d.slots, { ...item, slot: target }];
    let left = item.count;
    const slots = d.slots.map(it => {
      if (!left || !isPlain(item) || !isPlain(it) || it.id !== item.id) return it;
      const n = Math.max(0, Math.min(stackLimit(it.id) - it.count, left));
      left -= n;
      return { ...it, count: it.count + n };
    });
    if (!left) return slots;
    const slot = freeSlot(d, slots);
    return slot === null ? null : [...slots, { ...item, count: left, slot }];
  }

  // --- packets -----------------------------------------------------------------------------------
  function sendState(ws) {
    const d = init(ws.role);
    send(ws, S.State, w => w.u8(d.pages).u8(MAX_PAGES).f64(d.copper).i32(PAGE_ITEM).i32(0)
      .u8(0).u8(0).i32(0).i32(0));                                    // no mount slots
  }
  function sendList(ws) {
    const { slots } = init(ws.role);
    inventory.defineItems(ws, slots.map(it => it.id));
    for (let i = 0; i === 0 || i < slots.length; i += ITEMS_PER_PACKET) {
      const part = slots.slice(i, i + ITEMS_PER_PACKET);
      send(ws, S.List, w => { w.u8(i === 0 ? LIST_RESET : 0).u16(part.length); for (const it of part) inventory.writeItem(w, it); });
    }
  }
  function changed(ws, slots) {
    ws.role.depot = { ...ws.role.depot, slots };
    save(); sendList(ws);
  }

  // --- items -------------------------------------------------------------------------------------
  function store(ws, from, target) {
    const r = ws.role, d = init(r), item = r.inventory.slots.find(it => it.slot === from && from >= FIRST_BAG_SLOT);
    if (!item) return;
    const slots = placed(d, item, target);
    if (!slots) { notice(ws, 'Kho đã đầy.'); return; }
    r.inventory.slots = r.inventory.slots.filter(it => it !== item);
    changed(ws, slots); inventory.snapshot(ws);
  }
  function fetch(ws, from, target) {
    const r = ws.role, d = init(r), item = at(d, from), bag = r.inventory;
    if (!item) return;
    const isFreeBagSlot = target >= FIRST_BAG_SLOT && target < FIRST_BAG_SLOT + bag.pages * PAGE_SIZE && !bag.slots.some(it => it.slot === target);
    if (isFreeBagSlot) bag.slots = [...bag.slots, { ...item, slot: target }];
    else if (!inventory.receive(r, [item])) { notice(ws, 'Túi đồ đã đầy.'); return; }
    changed(ws, d.slots.filter(it => it !== item)); inventory.snapshot(ws);
  }
  function arrange(ws, from, target) {
    const d = init(ws.role), item = at(d, from), other = at(d, target);
    if (!item || from === target || !isOpen(d, target)) return;
    const rest = d.slots.filter(it => it !== item && it !== other);
    if (!other) return changed(ws, [...rest, { ...item, slot: target }]);
    if (other.id !== item.id || !isPlain(item) || !isPlain(other)) return changed(ws, [...rest, { ...item, slot: target }, { ...other, slot: from }]);
    const moved = Math.max(0, Math.min(stackLimit(item.id) - other.count, item.count));
    const left = item.count - moved;
    changed(ws, [...rest, { ...other, count: other.count + moved }, ...(left ? [{ ...item, count: left }] : [])]);
  }
  function sort(ws) {
    const d = init(ws.role);
    const sorted = [...d.slots].sort((a, b) => a.id - b.id || a.slot - b.slot)
      .reduce((slots, it) => placed({ ...d, slots }, it, 0), []);
    changed(ws, sorted);
  }
  function split(ws, slot, count) {
    const d = init(ws.role), item = at(d, slot), free = freeSlot(d, d.slots);
    if (!item || count <= 0 || count >= item.count) return;
    if (free === null) { notice(ws, 'Kho đã đầy.'); return; }
    changed(ws, [...d.slots.map(it => (it === item ? { ...it, count: it.count - count } : it)), { ...item, slot: free, count }]);
  }
  function destroy(ws, slot) {
    const d = init(ws.role);
    if (at(d, slot)) changed(ws, d.slots.filter(it => it.slot !== slot));
  }

  // --- money and pages ---------------------------------------------------------------------------
  function copper(ws, op, amount) {
    const r = ws.role, d = init(r), held = r.copper || 0;
    if (!Number.isSafeInteger(amount) || amount <= 0 || (op !== SAVE_COPPER && op !== TAKE_COPPER)) return;
    const delta = op === SAVE_COPPER ? amount : -amount;
    if (held - delta < 0) { notice(ws, 'Không đủ tiền đồng.'); return; }
    if (d.copper + delta < 0) { notice(ws, 'Trong kho không đủ tiền đồng.'); return; }
    if (!Number.isSafeInteger(held - delta) || !Number.isSafeInteger(d.copper + delta)) { notice(ws, 'Vượt giới hạn tiền đồng.'); return; }
    r.copper = held - delta;
    r.depot = { ...d, copper: d.copper + delta };
    save(); sendState(ws); onChange(ws);
  }
  function expand(ws) {
    const d = init(ws.role);
    if (d.pages >= MAX_PAGES) { notice(ws, `Kho đã mở tối đa ${MAX_PAGES * PAGE_SIZE} ô.`); return; }
    ws.role.depot = { ...d, pages: d.pages + 1 };
    save(); sendState(ws);
    notice(ws, `Đã mở rộng kho: ${(d.pages + 1) * PAGE_SIZE} ô (miễn phí trên server local).`);
  }

  function move(ws, from, to, target) {
    if (to === TO_DEPOT) return isDepotSlot(from) ? arrange(ws, from, target) : store(ws, from, target);
    if (to === TO_BAG && isDepotSlot(from)) fetch(ws, from, target);
  }
  // The bag packets, only when they name a storage slot; anything else is inventory.cjs's.
  function handleItemPacket(ws, id, b) {
    if (b.length !== (id === ITEM_DESTROY ? 2 : 6) || !isDepotSlot(b.readInt16BE(0))) return false;
    if (!ws.ready || !ws.role) return true;
    if (id === ITEM_DESTROY) destroy(ws, b.readInt16BE(0));
    else split(ws, b.readInt16BE(0), b.readInt32BE(2));
    return true;
  }
  function handle(ws, id, b) {
    if (id === ITEM_DESTROY || id === ITEM_SPLIT) return handleItemPacket(ws, id, b);
    if (SIZES[id] === undefined) return false;
    if (!ws.ready || !ws.role) return true;
    if (b.length !== SIZES[id]) throw Error('depot length');
    inventory.init(ws.role);
    const r = reader(b, 0, 'depot');
    switch (id) {
      case C.Open: sendList(ws); sendState(ws); break;                 // State opens the window, so it goes last
      case C.Move: move(ws, r.i16(), r.u8(), r.i16()); break;
      case C.Sort: sort(ws); break;
      case C.Expand: expand(ws); break;
      case C.Copper: copper(ws, r.u8(), r.f64()); break;
      case C.MountList: send(ws, S.Mounts, w => w.u8(0).u8(0)); break;
      default: notice(ws, 'Kho thú cưỡi chưa được hỗ trợ trên server local.');
    }
    return true;
  }
  return { handle, init };
};
Object.assign(module.exports, { C, S, MAX_PAGES, PAGE_SIZE, FIRST_SLOT, packets: { sizes: SIZES } });
