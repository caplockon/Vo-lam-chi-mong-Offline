// Server owns movement; S105 drives the original walk animation on each client.
const directions = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const distance = (left, right) => Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y));
module.exports = ({ world, collision, effects, send, alive, hurt, random = Math.random }) => {
  const last = new Map();
  function step(monster, goal) {
    const options = directions
      .map(([dx, dy]) => ({ x: monster.x + dx, y: monster.y + dy }))
      .filter((place) =>
        collision.canStep(monster.entity.scene, monster.x, monster.y, place.x, place.y),
      );
    options.sort((left, right) => distance(left, goal) - distance(right, goal));
    const option = options[0];
    if (!option || distance(option, goal) >= distance(monster, goal)) return false;
    monster.direction = directions.findIndex(
      ([dx, dy]) => dx === option.x - monster.x && dy === option.y - monster.y,
    );
    // Wire/client direction order is NW,N,NE,E,SE,S,SW,W.
    monster.direction = [7, 1, 3, 5, 0, 2, 4, 6][monster.direction];
    for (const ws of world.observers(monster.entity))
      send(ws, 105, (writer) =>
        writer
          .u32(monster.id)
          .u16(100)
          .i16(monster.x)
          .i16(monster.y)
          .u8(1)
          .u8(monster.direction << 4),
      );
    world.move(monster.entity, option.x, option.y);
    monster.x = option.x;
    monster.y = option.y;
    return true;
  }
  // `scene` is the world place key: a scene ID, or a private dungeon copy's key.
  return {
    tick(scene, actors, now = Date.now()) {
      if (now - (last.get(scene) || 0) < 200) return;
      last.set(scene, now);
      const players = [...(world.instances.get(scene)?.entities.values() || [])].filter(
        (entity) => entity.peer && entity.peer.ready && alive(entity.peer),
      );
      if (!players.length) return;
      for (const actor of actors.values()) {
        if (
          !actor.cfgId ||
          [2456, 2457].includes(actor.cfgId) ||
          actor.hp <= 0 ||
          actor.respawning ||
          effects.blocked(actor.entity)
        )
          continue;
        const brain = (actor.ai ||= {
          next: now + random() * 1500,
          attack: 0,
          target: 0,
          goal: null,
        });
        if (now < brain.next) continue;
        brain.next = now + 400;
        const home = { x: actor.spawnX, y: actor.spawnY };
        let target = players.find((player) => player.id === brain.target);
        if (target && (distance(target, home) > 12 || distance(target, actor) > 12)) target = null;
        if (!target) {
          brain.target = 0;
          if (distance(actor, home) > 5) {
            step(actor, home);
            continue;
          }
        }
        if (target) {
          if (distance(actor, target) > 1) {
            step(actor, target);
            continue;
          }
          if (
            !collision.canStep(actor.entity.scene, actor.x, actor.y, target.x, target.y) ||
            now < brain.attack
          )
            continue;
          brain.attack = now + 1600;
          for (const ws of world.observers(actor.entity))
            send(ws, 214, (writer) =>
              writer.u32(actor.id).i32(50000).u8(1).u32(target.id).u16(200),
            );
          hurt(target.peer, actor);
          continue;
        }
        if (!brain.goal || distance(actor, brain.goal) === 0) {
          brain.goal = {
            x: home.x + Math.floor(random() * 9) - 4,
            y: home.y + Math.floor(random() * 9) - 4,
          };
          brain.next = now + 800 + random() * 1800;
        } else if (!step(actor, brain.goal)) {
          brain.goal = null;
          brain.next = now + 1200;
        }
      }
    },
    forget(place) {
      last.delete(place);
    },
    engage(monster, ws) {
      if (monster.cfgId && ![2456, 2457].includes(monster.cfgId)) {
        monster.ai ||= { next: 0, attack: 0, goal: null };
        monster.ai.target = ws.role.id;
      }
    },
  };
};
