// Using bag items (C260): recovery potions, skill books and a full bag, through the real gameplay factory.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../src/network/codec.cjs');
const publisher = require('../src/data/publisher.cjs');
const createGameplay = require('../src/gameplay/gameplay.cjs');

const HP_POTION = 30101, MP_POTION = 30201, PP_POTION = 30301, HORSE_MILK = 900025;
const STARTER_BOOK = 51011, SECT_BOOK = 51012, OTHER_SECT_BOOK = 51022, HIGH_BOOK = 53002, PASSIVE_BOOK = 53001;
const GUILD_BOOK = 53019, DANTIAN_BOOK = 58001;
const GIFT_BAG = 50719;
const NO_USE_ITEM = 7006, STAFF = 101111;
const options = { skip: !publisher.present };

function setup(t, { level = 9, guildData } = {}) {
  const packets = [];
  const role = { id: 100001, name: 'UseTest', party: 1, head: 10, level, sex: 0, scene: 20001, x: 45, y: 96, guildData };
  const ws = { ready: true, role };
  const game = createGameplay({ clients: new Set([ws]), save: () => {}, world: { observers: () => [ws] }, roles: () => [role],
    send: (_, id, fn) => { const w = new Writer(); fn(w); packets.push({ id, b: w.bytes() }); } });
  t.after(() => game.effects.close());
  game.init(role);
  ws.entity = { id: role.id, scene: 20001, x: 45, y: 96, peer: ws };
  role.inventory.slots = [];
  const give = (id, count = 1) => { role.inventory.slots.push({ slot: 100 + role.inventory.slots.length, id, count }); };
  const count = (id) => role.inventory.slots.filter((it) => it.id === id).reduce((n, it) => n + it.count, 0);
  const use = (id, n = 1) => {
    const it = role.inventory.slots.find((s) => s.id === id);
    game.handle(ws, 260, new Writer().i32(id).i16(it.slot).i32(n).bytes());
  };
  const notices = () => packets.filter((p) => p.id === 112).map((p) => p.b.toString('utf8', 3));
  // S380 sheet: max HP at byte 22 (item-buffs.test.cjs reads the same layout).
  const maxHp = () => { game.sheet(ws); return packets.filter((p) => p.id === 380).at(-1).b.readInt32BE(22); };
  return { role, packets, give, count, use, notices, maxHp };
}

test('original potions restore HP, MP and stamina', options, (t) => {
  const { role, give, count, use } = setup(t);
  Object.assign(role.combat, { hp: 10, mp: 5, mpAt: Date.now(), pp: 10 });
  for (const id of [HP_POTION, MP_POTION, PP_POTION]) give(id, 3);

  use(HP_POTION); use(MP_POTION); use(PP_POTION);

  assert.ok(role.combat.hp > 10);
  assert.ok(role.combat.mp > 5);
  assert.ok(role.combat.pp > 10);
  for (const id of [HP_POTION, MP_POTION, PP_POTION]) assert.equal(count(id), 2);
});

test('a potion waits for its cooldown, and is kept when full or dead', options, (t) => {
  const { role, give, count, use, notices } = setup(t);
  give(HP_POTION, 5);

  use(HP_POTION);
  assert.equal(count(HP_POTION), 5);
  assert.match(notices().at(-1), /đã đầy/);

  role.combat.hp = 0;
  use(HP_POTION);
  assert.equal(role.combat.hp, 0);
  assert.match(notices().at(-1), /tử vong/);

  role.combat.hp = 1;
  use(HP_POTION);
  role.combat.hp = 1;
  use(HP_POTION);
  assert.equal(count(HP_POTION), 4);
});

test('higher-tier potions restore HP, MP and stamina', options, (t) => {
  for (const [id, stat] of [[30104, 'hp'], [30204, 'mp'], [30304, 'pp'], [30107, 'hp'], [30402, 'hp']]) {
    const { role, give, count, use } = setup(t, { level: 80 });
    Object.assign(role.combat, { hp: 10, mp: 5, mpAt: Date.now(), pp: 10 });
    give(id, 3);

    use(id);

    assert.ok(role.combat[stat] > 10, `${id} raises ${stat}`);
    assert.equal(count(id), 2);
  }
});

test('a potion above the character level is kept, with the reason', options, (t) => {
  const { role, give, count, use, notices } = setup(t, { level: 59 });
  role.combat.pp = 10;
  give(30304);

  use(30304);

  assert.equal(count(30304), 1);
  assert.equal(role.combat.pp, 10);
  assert.match(notices().at(-1), /Cấp 60/);
});

test('horse milk restores HP', (t) => {
  const { role, give, count, use } = setup(t);
  role.combat.hp = 1;
  give(HORSE_MILK, 2);

  use(HORSE_MILK);

  assert.ok(role.combat.hp > 1);
  assert.equal(count(HORSE_MILK), 1);
});

test('a skill book teaches its skill, is used up, and refreshes the skill list and stats', options, (t) => {
  const { role, packets, give, count, use, maxHp } = setup(t);
  const before = maxHp();
  give(SECT_BOOK); give(PASSIVE_BOOK);

  use(SECT_BOOK); use(PASSIVE_BOOK);

  assert.deepEqual(role.known[SECT_BOOK], { level: 1, slot: 0 });
  assert.deepEqual(role.known[PASSIVE_BOOK], { level: 1, slot: 0 });
  assert.equal(count(SECT_BOOK) + count(PASSIVE_BOOK), 0);
  assert.ok(packets.some((p) => p.id === 211), 'the skill list was sent again');
  assert.ok(maxHp() > before, 'Đan Điền Thổ Nạp raises max HP');
});

test('a book the character cannot learn from is kept, with the reason', options, (t) => {
  const { role, give, count, use, notices } = setup(t);
  const cases = [
    [STARTER_BOOK, /đã học/], [OTHER_SECT_BOOK, /giới hạn môn phái/], [HIGH_BOOK, /Cấp chưa đủ/], [DANTIAN_BOOK, /Đan Điền/],
  ];
  for (const [id, reason] of cases) {
    give(id);
    use(id);
    assert.equal(count(id), 1, `book ${id} kept`);
    assert.match(notices().at(-1), reason);
  }
  assert.equal(role.known[HIGH_BOOK], undefined);
});

test('a guild skill book needs enough guild contribution', options, (t) => {
  const member = { id: 100001, rank: 1, gong: 99, copper: 0, title: '' };
  const { role, give, use, notices } = setup(t, { level: 60, guildData: { id: 1, name: 'Bang', members: [member], applies: [] } });
  give(GUILD_BOOK);

  use(GUILD_BOOK);
  assert.match(notices().at(-1), /Cống hiến bang hội không đủ/);
  assert.equal(role.known[GUILD_BOOK], undefined);

  member.gong = 100;
  use(GUILD_BOOK);
  assert.ok(role.known[GUILD_BOOK]);
});

test('a gift bag that does not fit stays closed and changes nothing', options, (t) => {
  const { role, give, count, use, notices } = setup(t);
  give(GIFT_BAG, 2);
  for (let i = 0; i < 27; i++) give(STAFF);
  const before = structuredClone(role.inventory.slots);

  use(GIFT_BAG);

  assert.deepEqual(role.inventory.slots, before);
  assert.equal(count(GIFT_BAG), 2);
  assert.match(notices().at(-1), /túi đã đầy/i);
});

test('an item with no use from the bag says so instead of staying silent', options, (t) => {
  const { give, count, use, notices } = setup(t);
  give(NO_USE_ITEM);

  use(NO_USE_ITEM);

  assert.equal(count(NO_USE_ITEM), 1);
  assert.match(notices().at(-1), /chưa/);
});
