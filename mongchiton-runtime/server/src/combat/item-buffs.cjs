// Values/durations from resolved-data/original-mall.json. No guessed effects.
const rules = Object.freeze({
  2014: { duration: 10000, resource: 'hp', amount: 30000 },
  2015: { duration: 10000, resource: 'mp', amount: 30000 },
  2016: { duration: 10000, resource: 'pp', amount: 1000 },
  2018: { duration: 180000 },
  2019: { duration: 180000 },
  2020: { duration: 180000 },
  2021: { duration: 180000 },
  1101: { duration: 3600000 },
});
function active(role, id, now = Date.now()) {
  return (role.combat?.effects?.[id]?.until || 0) > now;
}
function modify(role, totals, now = Date.now()) {
  if (active(role, 2018, now)) totals.atk = Math.floor(totals.atk * 1.1);
  if (active(role, 2019, now)) {
    totals.hp = Math.floor(totals.hp * 1.1);
    totals.mp = Math.floor(totals.mp * 1.1);
    totals.pp += 50;
  }
  if (active(role, 2020, now)) totals.def = Math.floor(totals.def * 1.1);
  if (active(role, 2021, now)) {
    totals.crit = Math.floor(totals.crit * 1.1);
    totals.dodge = Math.floor(totals.dodge * 1.05);
  }
  return totals;
}
function expMultiplier(role, now = Date.now()) {
  return active(role, 1101, now) ? 2 : 1;
}
function create({ effects, stats, mana, save, now = Date.now }) {
  function use(ws, item, def, desc, count, notice) {
    const rule = rules[item.id];
    if (!rule) return false;
    if (!ws.ready || !ws.entity) {
      notice('Hãy đợi nhân vật vào bản đồ.');
      return true;
    }
    if (count !== 1) {
      notice('Mỗi lần chỉ dùng một thuốc buff.');
      return true;
    }
    if (active(ws.role, item.id, now())) {
      notice('Hiệu quả này vẫn còn, chưa cần dùng thêm.');
      return true;
    }
    const role = ws.role,
      max = stats(role);
    if ((role.combat.hp ?? max.hp) <= 0) {
      notice('Không thể dùng thuốc khi đã tử vong.');
      return true;
    }
    if (effects.blocked(ws.entity)) {
      notice('Không thể dùng thuốc khi đang bị khống chế.');
      return true;
    }
    if (rule.resource) {
      if ((role.combat.pvpUntil || 0) > now()) {
        notice('Thuốc hồi phục này vô hiệu khi PK.');
        return true;
      }
      const current =
        rule.resource === 'mp'
          ? mana(ws)
          : Math.min(max[rule.resource], role.combat[rule.resource] ?? max[rule.resource]);
      if (current >= max[rule.resource]) {
        notice('Chỉ số này đã đầy.');
        return true;
      }
    }
    // Increasing a resource cap does not refill the resource.
    role.combat.hp = Math.min(max.hp, role.combat.hp ?? max.hp);
    role.combat.mp = mana(ws);
    role.combat.pp = Math.min(max.pp, role.combat.pp ?? max.pp);
    item.count--;
    effects.apply(ws.entity, {
      id: item.id,
      icon: def.icon,
      name: def.name,
      desc,
      duration: rule.duration,
      status: 0,
      flags: 5,
      itemBuff: true,
      ...(rule.resource
        ? { tickMs: 1000, resource: rule.resource, recovery: rule.amount / rule.duration }
        : {}),
    });
    save();
    return true;
  }
  return { use };
}
function recover(ws, effect, elapsed, { stats, mana, now = Date.now }) {
  if (!effect.resource || !ws?.role) return false;
  if (!ws.ready || (ws.readyState !== undefined && ws.readyState !== 1)) return true;
  const role = ws.role,
    max = stats(role),
    key = effect.resource;
  if ((role.combat.hp ?? max.hp) <= 0 || (role.combat.pvpUntil || 0) > now()) return true;
  const exact = (effect.remainder || 0) + elapsed * effect.recovery,
    recovered = Math.floor(exact);
  effect.remainder = exact - recovered;
  const current = key === 'mp' ? mana(ws) : Math.min(max[key], role.combat[key] ?? max[key]);
  role.combat[key] = Math.min(max[key], current + recovered);
  return true;
}
module.exports = { rules, active, modify, expMultiplier, create, recover };
