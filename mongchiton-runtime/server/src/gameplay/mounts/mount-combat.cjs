const defs = new Map(
  require('../../../data/mounts/mount-skills.json').map((skill) => [skill.id, skill]),
);
module.exports = function ({ send, world, targets, canAct, heal, hurt, stats, now = Date.now }) {
  return {
    cast(ws, mount, id) {
      const definition = defs.get(id),
        role = ws.role;
      if (
        !definition ||
        definition.useway !== 1 ||
        !mount.skills.includes(id) ||
        !canAct(ws) ||
        now() < (mount.cooldowns[id] || 0) ||
        now() < (mount.castUntil || 0)
      )
        return;
      const all = [...targets(ws)].filter(
          (target) => target.hp > 0 && target.entity.scene === role.scene,
        ),
        distance = (monster) =>
          Math.max(Math.abs(monster.x - role.x), Math.abs(monster.y - role.y));
      const target =
        all.find((monster) => monster.id === ws.mountTarget) ||
        all.sort((left, right) => distance(left) - distance(right))[0];
      if (definition.shortType !== 1 && (!target || distance(target) > (id === 55002 ? 4 : 12)))
        return;
      const cooldown = definition.cd || 10000;
      mount.cooldowns[id] = now() + cooldown;
      mount.castUntil = now() + 1000;
      send(ws, 2093, (writer) => writer.i32(id).u32(cooldown).u32(cooldown));
      const victimId = definition.shortType === 1 ? role.id : target.id;
      for (const peer of world.observers(ws.entity)) {
        send(peer, 2092, (writer) =>
          writer.u32(role.id).i32(id).u32(victimId).u16(200).i16(role.x).i16(role.y),
        );
        send(peer, 2094, (writer) => writer.u32(role.id).i32(id));
      }
      if (definition.shortType === 1) {
        heal(ws, id, Math.max(1, mount.grade * 10));
        return;
      }
      const victims = id === 55004 ? all.filter((monster) => distance(monster) <= 6) : [target];
      for (const victim of victims)
        hurt(ws, victim, id, Math.max(1, Math.floor(stats(ws.role).atk * 0.5 + mount.grade * 10)));
    },
  };
};
