// The look {kind, avatar} worn gear is drawn with, built from the definition's own `model` (publisher
// S240 column). The client never reads `model` itself: the server puts the look into S116/S103
// (appearance.cjs). docs/ITEM-ASSETS.md §2.
//
// INFERRED: which look kind each position uses. Weapon models 202-225 ship `mid` only, as kind 1 (hand
// weapon) reads them. Clothes models 133 and 146-157 ship `mid` + `midm` like the default body 158, as
// kind 8 (whole body) reads them. Kỳ Binh, the client's 骑战武器 (mounted weapon), models 276-285, ship
// `mid` + `midf`: kinds 9/10, the weapon a male/female character holds while riding.
const LOOK_HAND = 1,
  LOOK_BODY = 8,
  LOOK_RIDING_MALE = 9,
  LOOK_RIDING_FEMALE = 10;
const EQUIPMENT = 2,
  CLOTHES = 3;
const KIND_BY_POSITION = Object.freeze({ 1: LOOK_HAND, 2: LOOK_RIDING_MALE, [CLOTHES]: LOOK_BODY });

const vipIds = new Set(require('../../data/items/vip-gear.json').items.map((item) => item.id));
const NO_SECT = 0,
  DEFAULT_SECT = 1;

// The model of the highest-level piece that has one, per position and sect: {position: {sect: model}}.
function bestModels(defs) {
  const best = {};
  for (const definition of defs) {
    if (
      definition.kind !== EQUIPMENT ||
      !KIND_BY_POSITION[definition.position] ||
      !definition.model
    )
      continue;
    const row = (best[definition.position] ??= {}),
      sect = definition.party || NO_SECT;
    if ((definition.limitGrade || 0) > (row[sect]?.limitGrade ?? -1)) row[sect] = definition;
  }
  return Object.fromEntries(
    Object.entries(best).map(([position, row]) => [
      position,
      Object.fromEntries(Object.entries(row).map(([sect, entry]) => [sect, entry.model])),
    ]),
  );
}

// LOCAL: pieces no source gives a model borrow one. The level 100 and 120 clothes take their own sect's
// highest (level 80). The Chí Tôn (VIP) set belongs to no sect, so its `bySect` follows the wearer's:
// level 120 weapon, level 80 clothes, and the sect-less level 120 Kỳ Binh.
function borrowedLook(definition, kind, models) {
  const row = models[definition.position] || {};
  if (vipIds.has(definition.id)) {
    const avatar = row[DEFAULT_SECT] || row[NO_SECT];
    return avatar ? { kind, avatar, bySect: row } : null;
  }
  const avatar = definition.position === CLOTHES && definition.party ? row[definition.party] : 0;
  return avatar ? { kind, avatar } : null;
}

// A look the catalog already carries wins; a piece with no model and none to borrow stays undrawn.
function withGearLooks(defs) {
  const models = bestModels(defs);
  return defs.map((definition) => {
    const kind = definition.kind === EQUIPMENT ? KIND_BY_POSITION[definition.position] : undefined;
    if (!kind || definition.look) return definition;
    const look = definition.model
      ? { kind, avatar: definition.model }
      : borrowedLook(definition, kind, models);
    return look ? { ...definition, look } : definition;
  });
}

// The look on this wearer: the model of their sect, and Kỳ Binh's file for their gender.
function wornLook(look, role) {
  return {
    kind: look.kind === LOOK_RIDING_MALE && role.sex === 1 ? LOOK_RIDING_FEMALE : look.kind,
    avatar: look.bySect?.[role.party] || look.avatar,
  };
}

module.exports = { withGearLooks, wornLook };
