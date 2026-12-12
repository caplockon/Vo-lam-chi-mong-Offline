// Hộ Thân Phù (amulet) and Xá Lợi (relics). The "Bùa hộ thân" panel, opened from the Thiên Trúc
// Tăng NPC (function 20 = make/upgrade, function 21 = Thần Long refine).
//
// Wire layout read out of the original client, build 7c1bebf98598: the `{name:"amulet"}` store in
// src/main.js sends every request on packet 1090 (0x442) with a leading u8 op, and the four reply
// readers (`n`/`_`/`s`/`c`) live in src/chunk-JTNDPBHK.js. See docs/PROTOCOL-HO-PHU.md.
//
// Balance data is resolved-data/client-data/amulet.json (ids, grades, luckStoneMax/Percent,
// thanLongAppend). That table carries NO costs, rates, capacities or stats, so those are LOCAL
// rules in server/data/equipment/amulet-rules.json, flagged the same way the EXP/respawn curves are.
const {
  rules,
  AMULETS,
  RELICS,
  SKILLS,
  AMULET_IDS,
  RELIC_IDS,
  AMULET_BY_GRADE,
  RELIC_BY_GRADE,
  MAX_GRADE,
  THAN_LONG_PHU,
  C_REQ,
  S_INLAY,
  S_QUERY,
  S_RESULT,
  S_PROGRESS,
  OPERATION,
  KIND,
  PROGRESS_MS,
  items,
} = require('./amulet/tables.cjs');
const {
  WORN_SLOT,
  amuletAt,
  relicsOf,
  wornRelics,
  init,
  canGhep,
  thanLongBlocker,
  wear,
  capacity,
  ensureRelicSkill,
  add,
  skillLevels,
} = require('./amulet/state.cjs');
const { createPlaceActions } = require('./amulet/place-actions.cjs');

module.exports = function createAmulet({
  send,
  save,
  inventory,
  onChange = () => {},
  random = Math.random,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  const defs = () => require('../items/inventory.cjs').itemDefinitions;
  const nameOf = (id) => defs().find((definition) => definition.id === id)?.name || 'vật phẩm';
  const bag = (role) => (role.inventory?.slots || []).filter((item) => (item.slot || 0) >= 100);
  const slotOf = (role, slot) => bag(role).find((item) => item.slot === slot);
  const countOf = (role, id) =>
    bag(role).reduce((total, item) => (item.id === id ? total + (item.count || 0) : 0 + total), 0);
  function takeItems(role, needs) {
    for (const [id, amount] of needs)
      if (countOf(role, id) < amount) return 'Không đủ ' + nameOf(id) + '.';
    for (const [id, amount] of needs) {
      let left = amount;
      for (const item of bag(role))
        if (item.id === id && left > 0) {
          const taken = Math.min(left, item.count || 0);
          item.count -= taken;
          left -= taken;
        }
    }
    if (role.inventory)
      role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
    return null;
  }
  // A Xá Lợi item carries a per-instance võ công type in the original; this server has no
  // per-instance item attributes, so it keeps that one local field on the bag instance and assigns
  // it the first time the relic is handled. Flagged in docs/PROTOCOL-HO-PHU.md.
  function relicSkill(item) {
    ensureRelicSkill(item, random);
    return item.amuletSkill;
  }

  // The inlay of the Hộ Thân Phù at `slot` (worn or in the bag): its own capacity and Xá Lợi.
  function inlay(ws, slot = 0) {
    const amulet = amuletAt(ws.role, slot),
      relics = relicsOf(amulet);
    send(ws, S_INLAY, (writer) => {
      writer.i16(slot).u8(capacity(amulet?.id)).u8(relics.length);
      for (const relic of relics)
        writer.i32(relic.id).i32(relic.skill).u8(Math.min(255, relic.level));
    });
  }
  function query(ws, kind, ok, info = {}) {
    send(ws, S_QUERY, (writer) => {
      writer.u8(kind).u8(ok ? 1 : 0);
      if (ok)
        writer
          .i32(info.id | 0)
          .i32(info.cost | 0)
          .i32(info.need | 0)
          .i32(Math.round((info.rate || 0) * 100))
          .i32(info.next | 0)
          .i16(info.slot | 0);
    });
  }
  function result(ws, kind, ok, slot = 0) {
    send(ws, S_PROGRESS, (writer) => writer.u8(kind).i32(PROGRESS_MS));
    send(ws, S_RESULT, (writer) =>
      writer
        .u8(kind)
        .u8(ok ? 1 : 0)
        .i16(slot),
    );
  }
  function changed(ws) {
    save();
    inventory?.snapshot?.(ws);
    onChange(ws);
  }

  // Place-in-frame (op 4): previews the next operation and its cost/rate for the given kind. Amulet
  // kinds work on the Hộ Thân Phù the client put in the frame, worn (slot 13) or in the bag.
  function place(ws, kind, id, slot) {
    const role = ws.role,
      state = init(role);
    if (kind === KIND.AMULET || kind === KIND.THANLONG) {
      const amulet = amuletAt(role, slot);
      if (!amulet || amulet.id !== id) return query(ws, kind, false);
      const grade = AMULET_IDS.get(id);
      if (kind === KIND.THANLONG) {
        const recipe = rules.thanLong;
        return query(ws, kind, !thanLongBlocker(amulet), {
          id,
          cost: recipe.copper,
          need: recipe.need,
          rate: recipe.rate,
          next: THAN_LONG_PHU,
          slot,
        });
      }
      if (!canGhep(id)) return query(ws, kind, false);
      const step = rules.amuletAdvance;
      return query(ws, kind, true, {
        id,
        cost: step.copper[grade] | 0,
        need: step.need[grade] | 0,
        rate: Math.min(100, (step.rate[grade] | 0) + state.luck),
        next: AMULET_BY_GRADE.get(grade + 1) | 0,
        slot,
      });
    }
    // Relic ops operate on a Xá Lợi item in the bag.
    const item = slotOf(role, slot);
    if (!item || item.id !== id || !RELIC_IDS.has(id)) return query(ws, kind, false);
    relicSkill(item);
    const grade = RELIC_IDS.get(id);
    if (kind === KIND.RESET)
      return query(ws, kind, true, {
        id,
        cost: rules.relicReset.copper,
        need: rules.relicReset.daTinhLuyen,
        rate: rules.relicReset.rate,
        next: id,
        slot,
      });
    if (grade >= RELICS.length) return query(ws, kind, false);
    const step = rules.relicAdvance;
    return query(ws, kind, true, {
      id,
      cost: step.copper[grade] | 0,
      need: step.need[grade] | 0,
      rate: Math.min(100, step.rate[grade] | 0),
      next: RELIC_BY_GRADE.get(grade + 1) | 0,
      slot,
    });
  }
  const { advanceAmulet, advanceRelic, resetRelic, refineThanLong } = createPlaceActions({
    inventory,
    random,
    notice,
    bag,
    slotOf,
    takeItems,
    relicSkill,
    result,
    changed,
    refuse,
  });

  function refuse(ws, kind, text) {
    notice(ws, text);
    send(ws, S_RESULT, (writer) => writer.u8(kind).u8(0).i16(0));
  }

  function embed(ws, amuletId, amuletSlot, relicId, relicSlot) {
    const role = ws.role,
      amulet = amuletAt(role, amuletSlot);
    if (!amulet || amulet.id !== amuletId) return notice(ws, 'Chưa có Hộ Thân Phù để khảm.');
    const relics = relicsOf(amulet);
    if (!capacity(amuletId)) return notice(ws, 'Thần Long Phù không khảm được Xá Lợi.');
    if (relics.length >= capacity(amuletId)) return notice(ws, 'Hộ Thân Phù đã khảm đủ Xá Lợi Tử.');
    const item = slotOf(role, relicSlot);
    if (!item || item.id !== relicId || !RELIC_IDS.has(relicId))
      return notice(ws, 'Vật phẩm này không phải Xá Lợi.');
    const skill = relicSkill(item);
    if (relics.some((x) => x.skill === skill))
      return notice(ws, 'Chỉ khảm Xá Lợi tăng loại võ công khác nhau.');
    if (takeItems(role, [[relicId, 1]])) return notice(ws, 'Vật phẩm này không phải Xá Lợi.');
    amulet.amuletRelics = [...relics, { id: relicId, skill, level: RELIC_IDS.get(relicId) }];
    changed(ws);
    inlay(ws, amuletSlot);
  }
  function remove(ws, amuletId, amuletSlot, index) {
    const role = ws.role,
      amulet = amuletAt(role, amuletSlot);
    if (!amulet || amulet.id !== amuletId) return;
    const relics = relicsOf(amulet);
    if (index < 0 || index >= relics.length) return;
    const relic = relics[index];
    if (!inventory.grant(role, relic.id, 1)) return notice(ws, 'Túi đồ đã đầy.');
    amulet.amuletRelics = relics.filter((_, at) => at !== index);
    changed(ws);
    inlay(ws, amuletSlot);
  }

  function handle(ws, id, body) {
    if (id !== C_REQ) return false;
    if (!body.length) throw Error('amulet packet length');
    if (!ws.ready) return true;
    const op = body[0];
    init(ws.role);
    if (op === OPERATION.QUERY) {
      if (body.length !== 7) throw Error('amulet packet length');
      inlay(ws, body.readInt16BE(5));
    } else if (op === OPERATION.EMBED) {
      if (body.length !== 13) throw Error('amulet packet length');
      embed(
        ws,
        body.readInt32BE(1),
        body.readInt16BE(5),
        body.readInt32BE(7),
        body.readInt16BE(11),
      );
    } else if (op === OPERATION.REMOVE) {
      if (body.length !== 8) throw Error('amulet packet length');
      remove(ws, body.readInt32BE(1), body.readInt16BE(5), body[7]);
    } else if (op === OPERATION.PLACE) {
      if (body.length !== 8) throw Error('amulet packet length');
      place(ws, body[1], body.readInt32BE(2), body.readInt16BE(6));
    } else if (op === OPERATION.PERFORM) {
      if (body.length !== 10) throw Error('amulet packet length');
      const kind = body[1],
        itemId = body.readInt32BE(2),
        slot = body.readInt16BE(6),
        luck = body.readInt16BE(8);
      if (kind === KIND.AMULET) advanceAmulet(ws, itemId, slot);
      else if (kind === KIND.RELIC) advanceRelic(ws, itemId, slot);
      else if (kind === KIND.RESET) resetRelic(ws, itemId, slot, luck);
      else if (kind === KIND.THANLONG) refineThanLong(ws, itemId, slot);
    }
    return true;
  }

  return {
    init,
    add,
    skillLevels,
    handle,
    inlay,
    // Admin: set grade / relics directly.
    set(role, { grade, relics } = {}) {
      const state = grade === undefined ? init(role) : wear(role, Math.max(0, grade | 0));
      const worn = amuletAt(role, WORN_SLOT);
      if (Array.isArray(relics) && worn) worn.amuletRelics = relics;
      return init(role);
    },
    login: () => {},
  };
};
module.exports.init = init;
module.exports.wear = wear;
module.exports.wornRelics = wornRelics;
module.exports.WORN_SLOT = WORN_SLOT;
module.exports.capacity = capacity;
module.exports.add = add;
module.exports.skillLevels = skillLevels;
module.exports.items = items;
module.exports.AMULETS = AMULETS;
module.exports.RELICS = RELICS;
module.exports.SKILLS = SKILLS;
module.exports.MAX_GRADE = MAX_GRADE;
module.exports.packets = {
  C_REQ,
  S_INLAY,
  S_QUERY,
  S_RESULT,
  S_PROGRESS,
  OP: OPERATION,
  KIND,
  // op-keyed inbound sizes for codec.cjs validate(), the way weapon.cjs's are.
  opSizes: { 1: 7, 2: 13, 3: 8, 4: 8, 5: 10 },
};
