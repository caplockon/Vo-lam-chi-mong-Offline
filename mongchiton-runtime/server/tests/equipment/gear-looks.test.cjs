// Worn weapon, Kỳ Binh and clothes drawn on the character (src/catalog/gear-looks.cjs, appearance.cjs).
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { entries } = require('../../src/gameplay/character/appearance.cjs');
const { withGearLooks } = require('../../src/catalog/gear-looks.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { TIERS, tierPieces } = require('../../src/catalog/gear-tiers.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const resenc = require('../../src/client-files/resource-encryption.cjs');

const defs = createInventory.itemDefinitions;
const H5 = path.resolve(__dirname, '../../../client/cdn-mct.tepaylink.vn/h5');
const key = resenc.loadKey(path.resolve(__dirname, '../../config/resources.json'));
const wearing = (slots, extra = {}) => ({
  id: 1,
  known: {},
  sex: 0,
  inventory: { pages: 1, slots },
  ...extra,
});
const gearKinds = (role) =>
  entries(role)
    .filter((entry) => [1, 8, 9, 10].includes(entry.kind))
    .sort((left, right) => left.kind - right.kind);
// Cấp 60 Thiếu Lâm: Trường Ca Trượng, Tương Ngân Đao, Bát Nhã Giáp.
const LEVEL_60 = [
  { slot: 1, id: 101411 },
  { slot: 2, id: 102401 },
  { slot: 3, id: 103411 },
];

test('worn weapon, Kỳ Binh and clothes show their own model', () => {
  assert.deepEqual(gearKinds(wearing(LEVEL_60)), [
    { kind: 1, avatar: 218 },
    { kind: 8, avatar: 153 },
    { kind: 9, avatar: 284 },
  ]);
  // A female character holds the female file of the mounted weapon.
  assert.deepEqual(gearKinds(wearing(LEVEL_60, { sex: 1 })), [
    { kind: 1, avatar: 218 },
    { kind: 8, avatar: 153 },
    { kind: 10, avatar: 284 },
  ]);
  assert.deepEqual(
    gearKinds(wearing(LEVEL_60.map((item, i) => ({ ...item, slot: 100 + i })))),
    [],
    'in the bag nothing is drawn',
  );
  assert.deepEqual(gearKinds(wearing([])), []);
});

test('a Hoa Sơn sword keeps the hand slot over the worn weapon', () => {
  const [weapon] = gearKinds(wearing(LEVEL_60, { huashan: { sword: 1 } }));
  assert.equal(weapon.kind, 1);
  assert.notEqual(weapon.avatar, 218);
});

test('every tier weapon and clothes has a look whose art is in the mirror', () => {
  const present = (name) => {
    const hash = crypto
      .createHash('sha256')
      .update(key.raw)
      .update('n')
      .update(`data/avatar/clothes/${name}.tse`)
      .digest()
      .subarray(0, 16)
      .toString('hex');
    return fs.existsSync(
      path.join(H5, `rese/${key.gen}/${hash.slice(0, 2)}/${hash.slice(2)}.vres`),
    );
  };
  for (const level of TIERS)
    for (const tierPiece of tierPieces(defs, level).filter(
      (tierPiece) => tierPiece.position <= 3,
    )) {
      assert.equal(
        tierPiece.look?.kind,
        { 1: 1, 2: 9, 3: 8 }[tierPiece.position],
        `${tierPiece.id} ${tierPiece.name}`,
      );
      assert.ok(
        present(`mid${tierPiece.look.avatar}`),
        `${tierPiece.name} mid${tierPiece.look.avatar}`,
      );
      if (tierPiece.position === 3)
        assert.ok(
          present(`midm${tierPiece.look.avatar}`),
          `${tierPiece.name} midm${tierPiece.look.avatar}`,
        );
    }
});

test("clothes without a model borrow their own sect's highest one (LOCAL); other gear stays undrawn", () => {
  const byId = new Map(defs.map((definition) => [definition.id, definition]));
  for (const party of [1, 2, 3, 4])
    for (const tier of [6, 7])
      assert.deepEqual(byId.get(103001 + tier * 100 + party * 10).look, {
        kind: 8,
        avatar: byId.get(103501 + party * 10).model,
      });
  const input = [
    { id: 1, kind: 2, position: 1, model: 0 },
    { id: 2, kind: 2, position: 7, model: 5 },
    { id: 3, kind: 1, position: 1, model: 5 },
    { id: 4, kind: 2, position: 1, model: 218, look: { kind: 5, avatar: 9 } },
  ];
  assert.deepEqual(
    withGearLooks(input),
    input,
    'no model, no drawn position, not gear, or a known look: unchanged',
  );
});

test("the Chí Tôn set borrows the look of the wearer's own sect (LOCAL)", () => {
  const vip = [
    { slot: 1, id: 101999 },
    { slot: 2, id: 102999 },
    { slot: 3, id: 103999 },
  ];
  const model = (id) => defs.find((definition) => definition.id === id).model;
  for (const party of [1, 2, 3, 4])
    assert.deepEqual(
      gearKinds(wearing(vip, { party })),
      [
        { kind: 1, avatar: model(101701 + party * 10) },
        { kind: 8, avatar: model(103501 + party * 10) },
        { kind: 9, avatar: model(102701) },
      ],
      `sect ${party}`,
    );
  assert.equal(gearKinds(wearing([vip[1]], { sex: 1 }))[0].kind, 10);
  // Without a sect the first one's look is used, never an empty body.
  assert.deepEqual(gearKinds(wearing(vip)), gearKinds(wearing(vip, { party: 1 })));
});

test('viewing another player shows what they wear', () => {
  const sent = [];
  const createRanking = require('../../src/gameplay/character/ranking.cjs');
  const target = wearing(
    LEVEL_60.map((item) => ({ ...item, count: 1 })),
    { name: 'B', body: 158 },
  );
  const handle = createRanking({
    send: (ws, id, build) => {
      const writer = new Writer();
      build(writer);
      sent.push({ id, b: Buffer.concat(writer.parts) });
    },
    roles: () => [target],
    clients: new Set(),
    writeItem: (writer, item) => writer.i32(item.id),
  });
  const ask = Buffer.alloc(4);
  ask.writeInt32BE(target.id);
  handle({ role: target }, 503, ask);
  const { b: body } = sent.find((peer) => peer.id === 1780);
  const looks = Array.from({ length: body[8] }, (_, i) => ({
    kind: body[9 + i * 5],
    avatar: body.readInt32BE(10 + i * 5),
  }));
  assert.deepEqual(looks, entries(target));
  assert.ok(looks.some((look) => look.kind === 8 && look.avatar === 153));
});
