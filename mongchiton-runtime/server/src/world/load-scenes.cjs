// The map data this server runs on: scenes and terrain.
//
// The 144 scenes of the mirrored build 7c1bebf98598 are authoritative; an optional additive layer
// (the newer build 29ee050459b0's extra scenes) is loaded only if its directory exists and may only
// ADD scene ids, never change an existing one. SCENE_LAYER_DIR overrides the layer path ("" disables
// it); SCENE_MAP_LAYER_DIR overrides the matching terrain dir. See docs/BUILD-29ee050459b0.md.
const fs = require('node:fs');
const path = require('node:path');
const { WORLD_DATA } = require('../paths.cjs');
const { loadScenes } = require('./scene-layers.cjs');
const { CollisionMaps } = require('./collision.cjs');

const existing = (directory) => (directory && fs.existsSync(directory) ? [directory] : []);

function loadWorldData(env = process.env) {
  const sceneLayer = env.SCENE_LAYER_DIR ?? path.join(WORLD_DATA, 'scene-29ee050459b0');
  const terrainLayer = env.SCENE_MAP_LAYER_DIR ?? path.join(WORLD_DATA, 'map-29ee050459b0');
  const { scenes } = loadScenes(path.join(WORLD_DATA, 'scene'), existing(sceneLayer));
  const collision = new CollisionMaps(scenes, path.join(WORLD_DATA, 'map'), existing(terrainLayer));
  return { scenes, collision };
}

module.exports = { loadWorldData };
