// The saved weapon state of a character and what owning a weapon gives.
const {
  HIDDEN,
  BOW,
  XIAO,
  ARROWS,
  BOW_SKILLS,
  HIDDEN_BUFF_RULES,
  HIDDEN_BUFFS,
} = require('./tables.cjs');
const { bowRow, xiaoRow, normaliseHidden } = require('./progress.cjs');

function init(role) {
  role.weapon ||= {};
  const weapon = role.weapon;
  // Ám khí comes from quest 508, the first bow from quest 509 (questDone), the flute from its own
  // items: id 0 means "not owned". kills / pvpKills feed achievements childKind 61 / 62.
  weapon.hidden ||= { id: 0, progress: 0, luck: 0, use: false, attr: false, unsealed: false };
  weapon.hidden.kills ||= 0;
  weapon.hidden.pvpKills ||= 0;
  weapon.bow ||= { id: 0, use: false, visible: true, lucky: 0, books: [], slots: [] };
  weapon.xiao ||= { id: 0, progress: 0, luck: 0, use: false, visible: true };
  for (const part of [weapon.hidden, weapon.bow, weapon.xiao]) part.nextActionAt ??= 0;
  weapon.hidden.progress ||= 0;
  weapon.hidden.luck ||= 0;
  weapon.xiao.progress ||= 0;
  weapon.xiao.luck ||= 0;
  weapon.bow.lucky ||= 0;
  weapon.bow.books = (weapon.bow.books || []).filter((id) => BOW_SKILLS.has(id));
  weapon.bow.slots = (weapon.bow.slots || []).slice(0, 2).map((slot) => ({
    item: ARROWS.has(slot?.item) ? slot.item : 0,
    count: ARROWS.has(slot?.item) ? Math.max(0, slot.count | 0) : 0,
  }));
  while (weapon.bow.slots.length < 2) weapon.bow.slots.push({ item: 0, count: 0 });
  if (!HIDDEN.has(weapon.hidden.id)) weapon.hidden.id = 0;
  normaliseHidden(weapon);
  if (!BOW.has(weapon.bow.id)) weapon.bow.id = 0;
  if (!XIAO.has(weapon.xiao.id)) weapon.xiao.id = 0;
  return weapon;
}

// Pure grant, shared with the admin panel. A first ám khí starts in use: the page says it fires on
// its own ("Ám khí sẽ tự động thi triển.").
function grantPart(role, kind, id) {
  const state = init(role);
  const rows = { hidden: HIDDEN, bow: BOW, xiao: XIAO }[kind];
  if (!rows || !rows.has(id)) return false;
  const first = !state[kind].id;
  state[kind].id = id;
  if (kind === 'bow') state.bow.lucky = 0;
  else {
    state[kind].progress = 0;
    state[kind].luck = 0;
  }
  if (kind === 'hidden' && first) state.hidden.use = true;
  return true;
}
// The reward of quest 508 (ám khí) / 509 (bow), given once. A weapon the character already owns (the
// older level-14/60 grant, an admin grant) is kept as it is. questDone marks it handled, so an admin who
// later removes the weapon is not overruled at the next login.
function questReward(role, kind) {
  const part = init(role)[kind];
  if (part.questDone) return false;
  part.questDone = true;
  if (part.id) return false;
  return grantPart(role, kind, 1);
}
// One ám khí status effect for effects.apply (HIDDEN_BUFF_RULES); dps is per second, from the shot.
function buffSpec(id, damage, sourceId) {
  const def = HIDDEN_BUFFS.get(id),
    rule = HIDDEN_BUFF_RULES[id];
  if (!def || !rule) return null;
  const spec = {
    id,
    icon: def.icon,
    name: def.name,
    desc: def.des,
    duration: rule.duration,
    status: 0,
    sourceId,
    anqi: true,
  };
  if (rule.dot)
    Object.assign(spec, {
      tickMs: 1000,
      dps: Math.max(1, Math.round(damage * rule.dot)),
      anqiDot: true,
    });
  return spec;
}

function bonuses(role) {
  const state = init(role);
  const out = {
    atk: 0,
    def: 0,
    hp: 0,
    mp: 0,
    sp: 0,
    crit: 0,
    attackSpeed: 0,
    atkScale: 0,
    defScale: 0,
  };
  const bow = bowRow(state);
  if (state.bow.use && bow) {
    out.atk += bow.atk;
    out.def += bow.def;
    out.hp += bow.hp;
    out.crit += bow.crit;
    out.attackSpeed += bow.atkSpeed;
    out.atkScale += bow.atkScale;
    out.defScale += bow.defScale;
  }
  const xiao = xiaoRow(state);
  if (state.xiao.use && xiao) {
    out.atk += xiao.atk;
    out.def += xiao.def;
    out.hp += xiao.hp;
    out.mp += xiao.mp;
    out.sp += xiao.sp;
  }
  return out;
}

module.exports = { init, grantPart, questReward, buffSpec, bonuses };
