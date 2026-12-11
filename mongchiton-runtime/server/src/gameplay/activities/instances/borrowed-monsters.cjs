// Monsters for dungeon floors that have none on record: real rows borrowed from earlier floors
// (instances.json floorMonsters and borrowRamp), a LOCAL decision. Nothing here is invented.
const { GUARDS } = require('./constants.cjs');

function createBorrowedMonsters({ scenes, collision, data, near, nextAt, arrival }) {
  // ── Borrowed floors (LOCAL rule, see `floorMonsters` in instances.json) ──────────────────────────
  // A floor the verified data leaves empty takes the monster mix of another floor: `from` is either a
  // floor of the same chain (verified or itself borrowed) or, for a chain with no data at all, a
  // verified scene in the same level band. Only cfgId/name/model and the mix come from the source
  // (via the verified gameplay/monsters/monsters.cjs pipeline); counts follow the walkable area, positions are
  // a BFS over the target floor's own VMAP, and the difficulty ramp is local.
  const borrowSpecs = new Map();
  const walkCache = new Map();
  const borrowCache = new Map();

  function walkArea(sceneId) {
    if (!walkCache.has(sceneId)) {
      const map = collision?.maps?.get(sceneId);
      let total = 0;
      if (map)
        for (let y = 0; y < map.h; y++)
          for (let x = 0; x < map.w; x++) if (!map.solid(x, y)) total++;
      walkCache.set(sceneId, total);
    }
    return walkCache.get(sceneId);
  }
  // `ramp` on the dungeon wins over the shared `borrowRamp`; 0 / null / false turns it off.
  const rampOf = (def) => {
    const ramp = def.ramp !== undefined ? def.ramp : data.borrowRamp;
    return ramp && typeof ramp === 'object' ? ramp : null;
  };
  // The source's mix: one template per distinct verified monster, with how many the source spawns.
  function mixOf(rows) {
    const mix = new Map();
    for (const row of rows) {
      if (!row.cfgId || GUARDS.has(row.cfgId) || !row.model || !(row.maxHp > 0)) continue;
      const key = [row.cfgId, row.name, row.model, row.level, row.maxHp].join('|');
      if (mix.has(key)) mix.get(key).count++;
      else
        mix.set(key, {
          row: {
            cfgId: row.cfgId,
            name: row.name,
            model: row.model,
            level: row.level ?? 0,
            maxHp: row.maxHp,
            direction: 0,
          },
          count: 1,
        });
    }
    return [...mix.values()];
  }
  // { mix, steps, root, from } for a borrowed floor, before the ramp. `steps` counts the floors walked
  // forward from an EARLIER source floor (a later source or another chain adds none).
  function lineage(sceneId, seen = new Set()) {
    const entry = borrowSpecs.get(sceneId);
    if (!entry || seen.has(sceneId)) return null;
    seen.add(sceneId);
    const { def, spec } = entry,
      from = Number(spec.from);
    let base;
    if (borrowSpecs.has(from)) base = lineage(from, seen);
    else {
      const grid = collision?.maps?.get(from);
      base = grid
        ? {
            mix: mixOf(require('../../monsters/monsters.cjs').spawns(from, grid)),
            steps: 0,
            root: from,
          }
        : null;
    }
    if (!base?.mix.length || !walkArea(sceneId) || !walkArea(from)) return null;
    const i = def.floors.indexOf(sceneId),
      j = def.floors.indexOf(from);
    const area = data.borrowArea || {},
      ratio = walkArea(sceneId) / walkArea(from);
    const scale = Math.min(area.maxScale ?? 2, Math.max(area.minScale ?? 0.5, ratio));
    return {
      mix: base.mix.map((mixRow) => ({
        row: mixRow.row,
        count: Math.max(1, Math.round(mixRow.count * scale)),
      })),
      steps: base.steps + (j >= 0 && j < i ? i - j : 0),
      root: base.root,
      from,
    };
  }
  // Reachable ground of the target floor, the way monsters.cjs places local-walkable spawns: BFS
  // with canStep from the arrival point, three tiles in from the edge, five clear of every portal,
  // NPC and the next-floor gate, eight clear of where players arrive.
  function borrowGround(def, sceneId) {
    const grid = collision.maps.get(sceneId),
      scene = scenes.get(sceneId),
      index = def.floors.indexOf(sceneId);
    const next = nextAt(def, index),
      entry = arrival(def, sceneId, next);
    const anchors = [...(scene.trans || []), ...(scene.npcs || []), ...(next ? [next] : [])];
    if (grid.solid(entry.x, entry.y)) return [];
    const queue = [entry],
      seen = new Set([entry.y * grid.w + entry.x]),
      result = [];
    for (let head = 0; head < queue.length; head++) {
      const place = queue[head];
      if (
        place.x > 2 &&
        place.y > 2 &&
        place.x < grid.w - 3 &&
        place.y < grid.h - 3 &&
        !near(place, entry.x, entry.y, 7) &&
        !anchors.some((anchor) => near(place, anchor.x, anchor.y, 4))
      )
        result.push(place);
      for (const [dx, dy] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ]) {
        const x = place.x + dx,
          y = place.y + dy,
          key = y * grid.w + x;
        if (!seen.has(key) && grid.canStep(place.x, place.y, x, y)) {
          seen.add(key);
          queue.push({ x, y });
        }
      }
    }
    return result;
  }
  function borrowRows(sceneId) {
    const entry = borrowSpecs.get(sceneId),
      info = entry && lineage(sceneId);
    if (!info || !collision?.maps?.get(sceneId) || !scenes.get(sceneId)) return null;
    const ramp = rampOf(entry.def),
      rampSteps = ramp ? Math.min(info.steps, ramp.maxFloors ?? Infinity) : 0;
    const rewards = require('../../monsters/monsters.cjs').rewards;
    const wanted = info.mix.map((mixRow) => ({
      row: {
        ...mixRow.row,
        level:
          mixRow.row.level > 0
            ? mixRow.row.level + Math.round((ramp?.levelsPerFloor || 0) * rampSteps)
            : mixRow.row.level,
        maxHp: Math.round(mixRow.row.maxHp * (1 + (ramp?.hpPerFloor || 0) * rampSteps)),
      },
      count: mixRow.count + Math.round((ramp?.countPerFloor || 0) * rampSteps),
    }));
    const positions = borrowGround(entry.def, sceneId),
      totalWanted = wanted.reduce((sum, mixRow) => sum + mixRow.count, 0),
      result = [];
    if (!positions.length) return null;
    // Spread across the reachable component (same stepping as monsters.cjs), three tiles apart.
    let step = Math.max(1, Math.floor(positions.length / Math.max(1, totalWanted)));
    const gcd = (left, right) => (right ? gcd(right, left % right) : left);
    while (gcd(step, positions.length) !== 1) step++;
    let cursor = 0;
    for (const mixRow of wanted) {
      let missing = mixRow.count;
      for (let attempts = 0; missing > 0 && attempts < positions.length; attempts++) {
        const position = positions[(cursor++ * step) % positions.length];
        if (result.some((chosen) => near(chosen, position.x, position.y, 2))) continue;
        result.push(
          rewards({
            ...mixRow.row,
            x: position.x,
            y: position.y,
            id: 10000000 + sceneId * 1000 + result.length,
            placement: 'local-borrowed',
            borrowedFrom: info.from,
            borrowedRoot: info.root,
            rampSteps: rampSteps,
          }),
        );
        missing--;
      }
    }
    return result.length ? result : null;
  }
  // Fresh rows for one copy of a borrowed floor, or null when the floor keeps its verified spawns.
  function spawns(sceneId) {
    if (!borrowSpecs.has(sceneId)) return null;
    if (!borrowCache.has(sceneId)) borrowCache.set(sceneId, borrowRows(sceneId));
    return borrowCache.get(sceneId)?.map((row) => ({ ...row })) || null;
  }

  return { borrowSpecs, spawns };
}

module.exports = { createBorrowedMonsters };
