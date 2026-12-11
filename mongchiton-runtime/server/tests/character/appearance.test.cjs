const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { realm, entries, write } = require('../../src/gameplay/character/appearance.cjs');
const { Writer } = require('../../src/network/codec.cjs');
test('realm badge follows all seven original client thresholds and retains other look slots', () => {
  for (const [level, expected] of [
    [0, 0],
    [99, 0],
    [100, 1],
    [250, 2],
    [450, 3],
    [700, 4],
    [1000, 5],
    [1400, 6],
    [1900, 7],
    [6200, 7],
  ]) {
    let result = {
      known: { 1: { level: level } },
      look: [
        { kind: 6, avatar: 123 },
        { kind: 52, avatar: 1 },
      ],
    };
    assert.equal(realm(result), expected);
    assert.equal(entries(result).find((entry) => entry.kind === 6).avatar, 123);
    assert.equal(entries(result).filter((entry) => entry.kind === 52).length, expected ? 1 : 0);
    let writer = new Writer();
    write(writer, result);
    assert.equal(writer.bytes()[0], expected ? 2 : 1);
    if (expected) {
      assert.equal(writer.bytes()[6], 52);
      assert.equal(writer.bytes().readInt32BE(7), expected);
    }
  }
});
test('full dragon meridians with protection carry a persistent effect look; incomplete ones do not', () => {
  let result = {
    meridian: {
      tier: 1,
      hoThe: true,
      process: Array.from({ length: 8 }, (_, i) => (i + 1) * 100 + 1),
    },
  };
  assert.deepEqual(entries(result), [{ kind: 6, avatar: 2882 }]);
  result.meridian.process[0] = 102;
  assert.equal(
    entries(result).some((entry) => entry.kind === 6),
    false,
  );
  result.meridian.process[0] = 101;
  result.meridian.hoThe = false;
  assert.equal(
    entries(result).some((entry) => entry.kind === 6),
    false,
  );
});
// Hoa Sơn: the client spots a sword carrier by avatar 10131/10133/10135/10137 in look kind 1
// (chunk-IHQ6HGSG `_` = 1, read by main.js's `wC` check).
test('a Hoa Sơn sword carrier shows it in look kind 1, and drops it cleanly', () => {
  const swords = require('../../data/activities/huashan.json').swords;
  const base = { id: 1, known: {}, level: 60 };
  assert.deepEqual(
    entries({ ...base }).filter((entry) => entry.kind === 1),
    [],
  );
  for (const sword of swords)
    assert.deepEqual(
      entries({ ...base, huashan: { sword: sword.type } }).filter((entry) => entry.kind === 1),
      [{ kind: 1, avatar: sword.look }],
      sword.name,
    );
  // Putting a sword down must not leave the avatar behind.
  const result = { ...base, huashan: { sword: 2 } };
  entries(result);
  result.huashan.sword = 0;
  assert.deepEqual(
    entries(result).filter((entry) => entry.kind === 1),
    [],
  );
  // And it survives the wire writer alongside another look slot.
  const carrier = { ...base, look: [{ kind: 6, avatar: 2882 }], huashan: { sword: 1 } };
  const writer = new Writer();
  write(writer, carrier);
  assert.equal(writer.bytes()[0], 2);
});
