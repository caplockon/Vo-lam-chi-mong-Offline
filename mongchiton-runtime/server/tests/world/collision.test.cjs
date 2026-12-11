const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Grid } = require('../../src/world/collision.cjs');
function bytes() {
  const packet = Buffer.alloc(19);
  packet.write('VMAP');
  packet[4] = 1;
  packet.writeUInt16BE(3, 6);
  packet.writeUInt16BE(3, 8);
  return packet;
}
test('VMAP collision matches client bit flags and forbids diagonals through corners', () => {
  const bytes2 = bytes();
  bytes2[11] = 1;
  const grid = new Grid(bytes2);
  assert.equal(grid.canStep(0, 0, 0, 1), true);
  assert.equal(grid.canStep(0, 0, 1, 0), false);
  assert.equal(grid.canStep(0, 0, 1, 1), false);
  assert.equal(grid.canStep(1, 1, 2, 2), true);
  assert.equal(grid.canStep(2, 2, 3, 2), false);
  assert.equal(grid.canStep(0, 0, 2, 2), false);
  assert.equal(grid.canStep(0, 0, 0, 0), false);
  bytes2[14] = 4;
  assert.equal(new Grid(bytes2).solid(1, 1), false);
  assert.throws(() => new Grid(bytes2.subarray(0, 15)));
});
test('every configured scene has original terrain with matching dimensions and a walkable tile', () => {
  const fs = require('node:fs'),
    { CollisionMaps } = require('../../src/world/collision.cjs');
  const scenes = new Map(
    fs.readdirSync('resolved-data/scene').map((file) => {
      const parsed = JSON.parse(fs.readFileSync('resolved-data/scene/' + file));
      return [parsed.id, parsed];
    }),
  );
  const collision = new CollisionMaps(scenes, 'resolved-data/map');
  assert.equal(collision.maps.size, scenes.size);
  for (const [id, scene] of scenes) {
    const grid = collision.maps.get(id);
    assert.equal(grid.w, scene.w, `width ${id}`);
    assert.equal(grid.h, scene.h, `height ${id}`);
    assert.ok(
      [...grid.cells].some((flags) => (flags & 1) === 0),
      `walkable terrain ${id}`,
    );
  }
});
