const distance = (left, right) => Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y));
// Offensive area skills (mode 0/scope 2) are centered on the caster in this client.
function selectTargets(caster, primary, def, actors) {
  const area = def.mode === 0 && def.scope === 2 && def.maxTargets > 1;
  if (!area) return primary && primary.hp > 0 ? [primary] : [];
  const limit = Math.min(255, Math.max(1, def.maxTargets | 0));
  return [...actors]
    .filter(
      (actor) =>
        actor.hp > 0 &&
        !actor.respawning &&
        actor.entity?.scene === caster.scene &&
        distance(caster, actor) <= def.range,
    )
    .sort((left, right) =>
      left.id === primary?.id
        ? -1
        : right.id === primary?.id
          ? 1
          : distance(caster, left) - distance(caster, right) || left.id - right.id,
    )
    .slice(0, limit);
}
module.exports = { selectTargets };
