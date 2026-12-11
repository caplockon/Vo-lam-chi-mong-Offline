const spots = require('../../../../resolved-data/original-monster-spots.json').spots;
const guards = new Set([2456, 2457]);
const original = require('../../../../resolved-data/original-monsters.json');
const scenes = new Map(
  require('../../../../resolved-data/world.json').scenes.map((scene) => [scene.id, scene]),
);
const templates = Object.values(original.scenes).flat();
const referenceModels = require('../../../../resolved-data/volamcm/monster-models.json');
function rewards(row) {
  return {
    ...row,
    exp: guards.has(row.cfgId) ? 0 : 35 + row.level * 15,
    copper: guards.has(row.cfgId) ? 0 : 10 + row.level * 5,
  };
}
// Find reachable ground from an entrance, avoiding portals and existing packs.
function ground(sceneId, grid) {
  const portals = scenes.get(sceneId)?.trans || [];
  const anchors = [
    ...portals,
    ...(require('../../../../resolved-data/scene/' + sceneId + '.json').npcs || []),
  ];
  const origin = portals[0] || { x: Math.floor(grid.w / 2), y: Math.floor(grid.h / 2) };
  let start;
  for (let radius = 0; radius < 8 && !start; radius++)
    for (let y = origin.y - radius; y <= origin.y + radius && !start; y++)
      for (let x = origin.x - radius; x <= origin.x + radius; x++)
        if (!grid.solid(x, y)) {
          start = { x, y };
          break;
        }
  if (!start) return [];
  const queue = [start],
    seen = new Set([start.y * grid.w + start.x]),
    result = [];
  for (let i = 0; i < queue.length; i++) {
    const place = queue[i];
    if (
      place.x > 2 &&
      place.y > 2 &&
      place.x < grid.w - 3 &&
      place.y < grid.h - 3 &&
      !anchors.some(
        (anchor) => Math.max(Math.abs(anchor.x - place.x), Math.abs(anchor.y - place.y)) < 5,
      )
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
function allSpawns(sceneId, grid) {
  if (!grid) return [];
  const seen = new Set(),
    counts = new Map(),
    result = [];
  const observed = original.scenes[sceneId] || [];
  observed.forEach((row, index) => {
    if (!row.cfgId || !row.model || row.maxHp <= 0 || grid.solid(row.x, row.y)) return;
    const key = `${row.cfgId}:${row.x}:${row.y}`,
      count = counts.get(row.cfgId) || 0;
    const limit = spots.find(
      (spot) => spot.sceneID === sceneId && spot.monsterID === row.cfgId,
    )?.count;
    if (seen.has(key) || (limit !== undefined && count >= limit)) return;
    seen.add(key);
    counts.set(row.cfgId, count + 1);
    result.push(
      rewards({ ...row, id: 10000000 + sceneId * 1000 + result.length, placement: 'observed' }),
    );
  });
  let positions,
    cursor = 0;
  for (const spot of spots.filter((spot) => spot.sceneID === sceneId)) {
    // Membership/name/level/count come from the original training catalog;
    // models and HP must have been observed for the same original monster.
    let template = templates.find(
      (template) =>
        template.cfgId === spot.monsterID &&
        template.name === spot.monsterName &&
        template.level === spot.level &&
        template.model > 0 &&
        template.maxHp > 0,
    );
    const config = referenceModels[spot.monsterID];
    if (
      !template &&
      config?.name === spot.monsterName &&
      Number.isInteger(config.avatarId) &&
      config.avatarId > 0 &&
      config.hp > 0
    )
      template = {
        cfgId: spot.monsterID,
        name: config.name,
        level: spot.level,
        model: config.avatarId,
        maxHp: config.hp,
        direction: 0,
        modelSource: 'play.volamcm.com',
      };
    if (!template) continue;
    let missing = spot.count - (counts.get(spot.monsterID) || 0);
    if (missing <= 0) continue;
    positions ||= ground(sceneId, grid);
    // Spread candidates across the reachable component, not a single corner.
    let step = Math.max(1, Math.floor(positions.length / Math.max(1, spot.count)));
    const gcd = (left, right) => (right ? gcd(right, left % right) : left);
    while (positions.length && gcd(step, positions.length) !== 1) step++;
    for (let attempts = 0; missing > 0 && attempts < positions.length; attempts++) {
      const position = positions[(cursor++ * step) % positions.length];
      if (
        !position ||
        result.some(
          (chosen) =>
            Math.max(Math.abs(chosen.x - position.x), Math.abs(chosen.y - position.y)) < 3,
        )
      )
        continue;
      result.push(
        rewards({
          ...template,
          ...position,
          id: 10000000 + sceneId * 1000 + result.length,
          placement: 'local-walkable',
        }),
      );
      missing--;
    }
  }
  for (const row of require('./reference-packs.cjs').packs(sceneId, grid, result))
    result.push(rewards({ ...row, id: 10000000 + sceneId * 1000 + result.length }));
  return result;
}
function spawns(sceneId, grid) {
  return allSpawns(sceneId, grid).filter(
    (row) => !require('../mounts/wild-horses.cjs').horseId(sceneId, row.cfgId),
  );
}
module.exports = { spawns, allSpawns };
// The local EXP/coin formula, shared with the borrowed dungeon floors (instances.cjs).
module.exports.rewards = rewards;
