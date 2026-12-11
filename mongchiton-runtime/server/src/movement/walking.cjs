// Player walking: C3 Stop and C10061 Walk.
const { send } = require('../network/send.cjs');
const { createSpeedGuard } = require('./move-speed-guard.cjs');
const { createWalkGuard, createTerrainGuard } = require('./walk-guard.cjs');

const MAX_STEPS = 120;
const STEP_X = [-1, 0, 1, 1, 1, 0, -1, -1];
const STEP_Y = [-1, -1, -1, 0, 1, 1, 1, 0];

// The client's own pathing decides the steps and normal walking is never answered with an S107
// reposition (the old trail/rate guard rubber-banded players). By default only walls are checked
// (createTerrainGuard: each step must pass the client's canStep; a route into a wall is cut at the last
// good tile), so no character can stand inside a wall. WALK_TERRAIN=0 = bounds only.
// The stricter checks are kept but OFF by default:
//   WALK_GUARD=1        terrain plus route-start trail check (walk-guard.cjs), S107 on any bad step;
//   MOVE_SPEED_GUARD=1  that plus the walk-rate bucket (move-speed-guard.cjs, docs/PROTOCOL-MOVE-SPEED.md).
function chooseGuard({ collision, movementSpeed, env }) {
  const speedGuard =
    env.MOVE_SPEED_GUARD === '1' ? createSpeedGuard({ speed: movementSpeed }) : undefined;
  if (speedGuard || env.WALK_GUARD === '1') return createWalkGuard({ collision, send, speedGuard });
  return env.WALK_TERRAIN === '0' ? null : createTerrainGuard({ collision, send });
}

const inside = (scene, x, y) => x >= 0 && y >= 0 && x < scene.w && y < scene.h;

// Where a route ends. Each step is one nibble of the body, a direction 0..7.
function routeEnd(body, x, y) {
  for (let i = 0; i < body[4]; i++) {
    const direction = (body[5 + (i >> 1)] >> (i % 2 ? 0 : 4)) & 15;
    if (direction > 7) throw Error('direction');
    x += STEP_X[direction];
    y += STEP_Y[direction];
  }
  return { x, y };
}

function createWalking({ scenes, collision, world, characters, movementSpeed, env = process.env }) {
  const guard = chooseGuard({ collision, movementSpeed, env });

  function moveTo(ws, x, y) {
    ws.role.x = x;
    ws.role.y = y;
    world.move(ws.entity, x, y);
  }

  function stop(ws, body) {
    if (!ws.ready) return;
    const role = ws.role;
    const x = body.readInt16BE(0),
      y = body.readInt16BE(2);
    if (!inside(scenes.get(role.scene), x, y)) return;
    if (guard && !guard.stop(ws, x, y)) return;
    moveTo(ws, x, y);
    for (const peer of world.observers(ws.entity))
      if (peer !== ws)
        send(peer, 106, (writer) =>
          writer
            .u32(role.id)
            .i16(role.x)
            .i16(role.y)
            .u8(body[4] || 0),
        );
    characters.save();
  }

  // body: i16 x | i16 y | u8 steps | one nibble per step
  function walk(ws, body) {
    if (!ws.ready) return;
    if (body.length < 5 || body[4] > MAX_STEPS || body.length < 5 + Math.ceil(body[4] / 2))
      throw Error('walk length');
    const scene = scenes.get(ws.role.scene);
    const startX = body.readInt16BE(0),
      startY = body.readInt16BE(2);
    // Sanity only: a route that starts outside the scene is dropped silently (no S107).
    if (!inside(scene, startX, startY)) return;
    let route = { ...routeEnd(body, startX, startY), stepCount: body[4], body };
    if (guard) {
      const allowed = guard.walk(ws, body);
      if (!allowed) return;
      if (allowed.cut)
        route = { x: allowed.x, y: allowed.y, stepCount: allowed.n, body: allowed.body };
    }
    if (!inside(scene, route.x, route.y)) return;
    moveTo(ws, route.x, route.y);
    showRoute(ws, route);
    characters.save();
  }

  function showRoute(ws, { x, y, stepCount, body }) {
    const role = ws.role;
    for (const peer of world.observers(ws.entity)) {
      if (peer === ws) continue;
      if (stepCount === 0) {
        // Route cut to nothing.
        send(peer, 106, (writer) => writer.u32(role.id).i16(x).i16(y).u8(8));
        continue;
      }
      send(peer, 105, (writer) => {
        writer.u32(role.id).u16(movementSpeed(ws));
        writer.parts.push(body.subarray(0, 5 + Math.ceil(stepCount / 2)));
      });
    }
  }

  return { stop, walk };
}

module.exports = { createWalking };
