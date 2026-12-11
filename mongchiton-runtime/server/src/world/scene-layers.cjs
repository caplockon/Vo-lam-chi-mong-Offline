// Additive scene loading. The base directory (resolved-data/scene, the 144 scenes of the mirrored
// build 7c1bebf98598) is authoritative and loaded first. Optional layer directories (e.g. the
// newer build 29ee050459b0's extra scenes) are loaded afterwards and may ONLY add scene ids the base
// does not already have — a layer never overrides or mutates an existing scene, so the mirrored
// build's scene set stays byte-for-byte unchanged whether or not a layer is present.
const fs = require('node:fs');
const path = require('node:path');

function readScene(dir, fileName) {
  return JSON.parse(fs.readFileSync(path.join(dir, fileName), 'utf8'));
}

// Returns { scenes: Map<id, scene>, added: { base: [ids], layers: { dir: [ids] } } }.
function loadScenes(baseDir, layerDirs = []) {
  const scenes = new Map();
  const added = { base: [], layers: {} };
  for (const fileName of fs.readdirSync(baseDir)) {
    if (!fileName.endsWith('.json')) continue;
    const scene = readScene(baseDir, fileName);
    scenes.set(scene.id, scene);
    added.base.push(scene.id);
  }
  for (const dir of layerDirs) {
    if (!dir || !fs.existsSync(dir)) continue;
    const ids = [];
    for (const fileName of fs.readdirSync(dir)) {
      if (!fileName.endsWith('.json')) continue;
      const scene = readScene(dir, fileName);
      if (scenes.has(scene.id)) continue; // base wins: never touch an existing scene
      scenes.set(scene.id, scene);
      ids.push(scene.id);
    }
    added.layers[dir] = ids.sort((left, right) => left - right);
  }
  return { scenes, added };
}

module.exports = { loadScenes };
