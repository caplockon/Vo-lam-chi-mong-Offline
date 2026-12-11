// Server-side check of the player's own steps (C3 Stop, C10061 Walk) against the scene's VMAP.
// The full guard is OFF by default since 2026-12-11; app.cjs builds it only with WALK_GUARD=1 or
// MOVE_SPEED_GUARD=1. The default is createTerrainGuard below (wall steps only, WALK_TERRAIN=0 = bounds only).
//
// What a legit client sends (chunk-RULH24N7.js, decoded):
//   - Walk 10061 (`ti`): i16 x, i16 y of the route tile the chunk starts on, u8 n (≤ 120), n 4-bit directions
//     (high nibble first, NW N NE E SE S SW W), then u8 drunk flag. `ti` throws on any non-adjacent pair,
//     so every step is one tile. Routes come from the client's own A* or key-walk (`keyPath`), both of which
//     only take steps its `Grid.canStep` allows: the target tile is not solid and a diagonal does not cut
//     a solid corner (chunk-JCWZ3BKM.js). The source tile is not checked.
//   - A long route goes out in chunks (`sendRouteChunk`): each starts on the last tile of the previous one,
//     which is where the server already put the player. A new click starts on the client's current tile,
//     which the client is still walking towards on a route it already sent, so it lies on an accepted path.
//   - Stop 3 (`haltHere`/`haltRoute`/`stopKeyWalk`): i16 x, i16 y, u8 dir, a tile of the current route.
// So a route is accepted when it starts on the server position or on a tile of a recently accepted route,
// and every step passes the client's own canStep. Anything else is answered with S107 EntityPos
// (u32 id, i16 x, i16 y, u8 dir), the client's forced reposition: it drops its route and snaps to the tile.
// Knockback, jumps and teleports move the player server-side; the trail is dropped when that happens.
const TRAIL = 360; // three full chunks of route tiles
const STEP_X = [-1, 0, 1, 1, 1, 0, -1, -1],
  STEP_Y = [-1, -1, -1, 0, 1, 1, 1, 0];

function canStep(grid, x, y, nx, ny) {
  return (
    Math.abs(nx - x) <= 1 &&
    Math.abs(ny - y) <= 1 &&
    (nx !== x || ny !== y) &&
    !grid.solid(nx, ny) &&
    (nx === x || ny === y || (!grid.solid(x, ny) && !grid.solid(nx, y)))
  );
}
// Tiles of a Walk body, start included. Throws on a malformed body (validate() already checked it).
function route(body) {
  let x = body.readInt16BE(0),
    y = body.readInt16BE(2);
  const stepCount = body[4],
    tiles = [[x, y]];
  for (let i = 0; i < stepCount; i++) {
    const direction = (body[5 + (i >> 1)] >> (i % 2 ? 0 : 4)) & 15;
    if (direction > 7) throw Error('direction');
    x += STEP_X[direction];
    y += STEP_Y[direction];
    tiles.push([x, y]);
  }
  return tiles;
}

function createWalkGuard({ collision, send, speedGuard }) {
  const key = (x, y) => x + ',' + y;
  function trail(ws) {
    const role = ws.role,
      walkTrail = ws.walkTrail;
    // Anything other than walking (knockback, jump landing, teleport, scene change) breaks the chain.
    if (
      walkTrail &&
      walkTrail.scene === role.scene &&
      walkTrail.x === role.x &&
      walkTrail.y === role.y
    )
      return walkTrail;
    return (ws.walkTrail = { scene: role.scene, x: role.x, y: role.y, tiles: [], set: new Map() });
  }
  function known(ws, x, y) {
    const role = ws.role;
    return (x === role.x && y === role.y) || trail(ws).set.has(key(x, y));
  }
  function remember(ws, tiles) {
    const playerTrail = trail(ws);
    for (const [x, y] of tiles) {
      const entryKey = key(x, y);
      playerTrail.tiles.push(entryKey);
      playerTrail.set.set(entryKey, (playerTrail.set.get(entryKey) || 0) + 1);
    }
    while (playerTrail.tiles.length > TRAIL) {
      const tile = playerTrail.tiles.shift(),
        stepCount = playerTrail.set.get(tile) - 1;
      if (stepCount) playerTrail.set.set(tile, stepCount);
      else playerTrail.set.delete(tile);
    }
  }
  function settle(ws, x, y) {
    const playerTrail = trail(ws);
    ws.role.x = playerTrail.x = x;
    ws.role.y = playerTrail.y = y;
  }
  function correct(ws) {
    const role = ws.role;
    send(ws, 107, (writer) => writer.u32(role.id).i16(role.x).i16(role.y).u8(8)); // dir 8: keep the facing (client applies dir < 8 only)
  }
  // Returns the destination tile, or null after correcting the client.
  function walk(ws, body) {
    const grid = collision?.maps?.get(ws.role.scene),
      tiles = route(body);
    if (!grid) {
      const [x, y] = tiles[tiles.length - 1];
      return { x, y };
    } // no terrain: bounds only, as before
    const [sx, sy] = tiles[0];
    let ok = known(ws, sx, sy);
    for (let i = 1; ok && i < tiles.length; i++)
      ok = canStep(grid, tiles[i - 1][0], tiles[i - 1][1], tiles[i][0], tiles[i][1]);
    if (!ok) {
      correct(ws);
      return null;
    }
    // Timing/rate check (move-speed-guard.cjs): reject a route faster than the player's move speed.
    if (speedGuard && !speedGuard.charge(ws, tiles)) {
      correct(ws);
      return null;
    }
    remember(ws, tiles);
    const end = tiles[tiles.length - 1];
    settle(ws, end[0], end[1]);
    return { x: end[0], y: end[1] };
  }
  // Stop: the tile must be the server position or one already walked on an accepted route.
  function stop(ws, x, y) {
    if (!collision?.maps?.get(ws.role.scene)) return true;
    if (!known(ws, x, y)) {
      correct(ws);
      return false;
    }
    settle(ws, x, y);
    return true;
  }
  return { walk, stop, correct };
}

// Default walking check since 2026-12-11 (WALK_TERRAIN=0 turns it off): terrain only. Every step must
// pass the client's own canStep, so a character can never end up on a wall tile; the start tile is not
// tied to the server position and there is no rate check, so the client's own routes are never answered
// with S107 (its A* and key-walk only emit canStep steps). A route that walks into a wall is cut at the
// last good tile: the server moves there, observers get the cut route, and the walker gets one S107 to
// that tile. A start or Stop tile that is solid is refused (S107 to the server position) unless it is the
// tile the server already has the player on (a spawn or landing tile may itself be solid).
function createTerrainGuard({ collision, send }) {
  const correct = (ws, x, y) =>
    send(ws, 107, (writer) => writer.u32(ws.role.id).i16(x).i16(y).u8(8));
  const here = (ws, x, y) => ws.role.x === x && ws.role.y === y;
  function walk(ws, packet) {
    const grid = collision?.maps?.get(ws.role.scene),
      tiles = route(packet),
      stepCount = tiles.length - 1;
    if (!grid) return { x: tiles[stepCount][0], y: tiles[stepCount][1] };
    const [sx, sy] = tiles[0];
    if (grid.solid(sx, sy) && !here(ws, sx, sy)) {
      correct(ws, ws.role.x, ws.role.y);
      return null;
    }
    let goodSteps = 0;
    while (
      goodSteps < stepCount &&
      canStep(
        grid,
        tiles[goodSteps][0],
        tiles[goodSteps][1],
        tiles[goodSteps + 1][0],
        tiles[goodSteps + 1][1],
      )
    )
      goodSteps++;
    const [x, y] = tiles[goodSteps];
    if (goodSteps === stepCount) return { x, y };
    correct(ws, x, y);
    // Observers get only the steps that were taken (same Walk layout: header, k nibbles, drunk byte).
    const body = Buffer.alloc(5 + Math.ceil(goodSteps / 2) + 1);
    packet.copy(body, 0, 0, 4);
    body[4] = goodSteps;
    for (let i = 0; i < goodSteps; i++) {
      const direction = (packet[5 + (i >> 1)] >> (i % 2 ? 0 : 4)) & 15;
      body[5 + (i >> 1)] |= i % 2 ? direction : direction << 4;
    }
    body[body.length - 1] = packet[5 + Math.ceil(stepCount / 2)] || 0;
    return { x, y, n: goodSteps, body, cut: true };
  }
  function stop(ws, x, y) {
    const grid = collision?.maps?.get(ws.role.scene);
    if (!grid || !grid.solid(x, y) || here(ws, x, y)) return true;
    correct(ws, ws.role.x, ws.role.y);
    return false;
  }
  return { walk, stop, correct };
}
module.exports = { createWalkGuard, createTerrainGuard, canStep, route };
