// What "Sử dụng" (C260) does for recovery potions, skill books and gift bags. inventory.cjs asks here
// after the panel items (mounts, weapon, ...) and the timed buffs (item-buffs.cjs).
//
// Sourced: potion kind and amount (drugType / drugValue) and cooldown (coolingTime) from the item
// definition (the potions above level 1 have LOCAL amounts, catalog/potions.cjs); which book teaches which
// skill, its level, sect and guild contribution from skills.json (book, needLevel, party, bangGong).
// What the Túi Tân Thủ bags give is LOCAL (newbie-bags.cjs). Refusal texts marked [n] are Võ Lâm Chi Mệnh
// notice-table entries (the closest original source); the rest are LOCAL.
const skills = require('../../../data/combat/skills.json');
const newbieBags = require('./newbie-bags.cjs');

const POTIONS = Object.freeze({
  16: { stat: 'hp', label: 'Sinh lực' },
  17: { stat: 'mp', label: 'Nội lực' },
  18: { stat: 'pp', label: 'Thể lực' },
});
const LOCAL_POTION_COOLDOWN_MS = 1000;
// Tab 9 skills are learned in the Đan Điền panel (dantian.cjs), for a Đan Điền level and its own item.
const DANTIAN_TAB = 9;
const GAIN_PACKET = 244,
  COOLDOWN_PACKET = 245;

const skillByBook = new Map(
  skills.filter((skill) => skill.book > 0).map((skill) => [skill.book, skill]),
);
const potionAmount = (def) => def.drugValue ?? def.value ?? 0;
const potionOf = (def) => (potionAmount(def) > 0 ? POTIONS[def.drugType] : undefined);

module.exports = ({
  send,
  stats,
  mana,
  defs = [],
  fits = () => false,
  contribution = () => 0,
  onLearn = () => {},
  now = Date.now,
}) => {
  // Each use* returns true when the item did something and was paid for; a refusal says why.
  function usePotion(ws, item, def, count, { notice }) {
    const role = ws.role,
      max = stats(role),
      { stat, label } = potionOf(def);
    if ((role.combat.hp ?? max.hp) <= 0) {
      notice('Không thể dùng thuốc khi đã tử vong.');
      return false;
    }
    if ((role.level || 1) < (def.limitGrade || 0)) {
      notice(`Cấp ${def.limitGrade} mới có thể dùng thuốc này.`);
      return false;
    }
    ws.potionReadyAt ??= {};
    if ((ws.potionReadyAt[stat] || 0) > now()) return false;
    const current = stat === 'mp' ? mana(ws) : Math.min(max[stat], role.combat[stat] ?? max[stat]);
    if (current >= max[stat]) {
      notice(`${label} đã đầy.`);
      return false;
    }

    const amount = potionAmount(def),
      used = Math.min(count, Math.ceil((max[stat] - current) / amount));
    const wait = def.coolingTime || LOCAL_POTION_COOLDOWN_MS;
    role.combat[stat] = Math.min(max[stat], current + amount * used);
    item.count -= used;
    ws.potionReadyAt[stat] = now() + wait;
    send(ws, COOLDOWN_PACKET, (writer) => writer.u8(1).i32(def.id).i32(wait));
    return true;
  }

  function learnRefusal(role, skill) {
    if (role.known?.[skill.id]) return 'Kỹ năng này đã học, không cần học lại!'; // [2642]
    if (skill.tab === DANTIAN_TAB) return 'Hãy học võ học này trong bảng Đan Điền.';
    if (skill.party && skill.party !== role.party)
      return 'Không thể học kỹ năng này, giới hạn môn phái'; // [83]
    if ((role.level || 1) < skill.needLevel) return 'Cấp chưa đủ, chưa thể học kỹ năng'; // [3752]
    // The client shows bangGong as a condition to meet; that it is not spent is LOCAL.
    if (contribution(role) < (skill.bangGong || 0)) return 'Cống hiến bang hội không đủ'; // [1408]
    return null;
  }

  function useBook(ws, item, def, count, { notice }) {
    const role = ws.role,
      skill = skillByBook.get(def.id),
      refusal = learnRefusal(role, skill);
    if (refusal) {
      notice(refusal);
      return false;
    }
    role.known = { ...role.known, [skill.id]: { level: 1, slot: 0 } };
    item.count--;
    notice(`Đã học được ${skill.name}.`);
    onLearn(ws);
    return true;
  }

  function openNewbieBag(ws, item, def, count, { notice, receive }) {
    if ((ws.role.level || 1) < def.limitGrade) {
      notice(`Cấp ${def.limitGrade} mới có thể mở túi này.`);
      return false;
    }
    const gifts = newbieBags.contents(def.id, ws.role, { defs, fits });
    const inv = ws.role.inventory,
      before = inv.slots.map((item) => ({ ...item }));
    item.count--;
    inv.slots = inv.slots.filter((item) => item.count > 0);
    if (!receive(ws.role, gifts)) {
      inv.slots = before;
      notice('Mở túi quà thất bại, túi đã đầy.'); // [641]
      return false;
    }
    for (const gift of gifts)
      send(ws, GAIN_PACKET, (writer) => writer.i32(gift.id).i32(gift.count).u8(1));
    return true;
  }

  // The handler for this item, or null when it has no use here.
  function handlerOf(def) {
    if (potionOf(def)) return usePotion;
    if (skillByBook.has(def.id)) return useBook;
    return newbieBags.has(def.id) ? openNewbieBag : null;
  }

  return { handlerOf };
};
