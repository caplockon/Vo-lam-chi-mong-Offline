const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { ACTIONS, AdminError } = require('../../src/admin/actions.cjs');
const growth = require('../../src/gameplay/mounts/mount-growth.cjs');

const TOKEN = 'admin-test-token-0123456789';
const delay = (ms) => new Promise((role) => setTimeout(role, ms));

function role(extra = {}) {
  return {
    id: 1,
    name: 'A',
    account: 'a',
    party: 1,
    level: 10,
    exp: 0,
    free: 5,
    points: [10, 10, 10, 10],
    copper: 0,
    wallet: { gold: 0, locked: 0 },
    zhenqi: { now: 0, max: 1000 },
    known: {},
    inventory: { pages: 1, slots: [], cooldown: 0, originalCatalogVersion: 1 },
    mounts: { maxSlot: 2, rideId: 0, fightId: 0, nextId: 1, list: [] },
    ...extra,
  };
}
// Minimal stand-in for inventory.grant: one stack per call.
const grant = (role, id, count) => {
  for (let slot = 100; slot < 100 + role.inventory.pages * 30; slot++)
    if (!role.inventory.slots.some((item) => item.slot === slot)) {
      role.inventory.slots.push({ slot, id, count });
      return true;
    }
  return false;
};
const run = (name, result, body, ctx = {}) =>
  ACTIONS[name].run(result, body, { roles: () => [result], grant, ...ctx });

test('admin basic: level recomputes potential points and validates every field', () => {
  const player = role();
  run('basic', player, { level: 20 });
  assert.equal(player.free, 10 + 5 * 19 - 40);
  assert.deepEqual(player.points, [10, 10, 10, 10]);
  run('basic', player, { level: 2 }); // 15 points cannot pay for the 40 spent
  assert.deepEqual(player.points, [0, 0, 0, 0]);
  assert.equal(player.free, 15);
  for (const body of [
    { level: 0 },
    { level: 201 },
    { level: 1.5 },
    { copper: -1 },
    { gold: 1e13 },
    { zhenqi: 1001 },
    { name: '' },
    { name: 'x'.repeat(25) },
    {},
  ])
    assert.throws(() => run('basic', role(), body), AdminError, JSON.stringify(body));
  const other = role({ id: 2, name: 'Taken' });
  assert.throws(
    () => ACTIONS.basic.run(role(), { name: 'taken' }, { roles: () => [other] }),
    /đã có nhân vật/,
  );
  const ctx = { roles: () => [], grant };
  const renamed = role();
  ACTIONS.basic.run(renamed, { name: 'New Name' }, ctx);
  assert.equal(renamed.name, 'New Name');
  assert.equal(ctx.relogin, true);
});

test('admin basic: bag cannot shrink below occupied slots', () => {
  const character = role({ inventory: { pages: 3, slots: [{ slot: 165, id: 900001, count: 1 }] } });
  assert.throws(() => run('basic', character, { pages: 2 }), /thu nhỏ/);
  run('basic', character, { pages: 10 });
  assert.equal(character.inventory.pages, 10);
});

test('admin items: equip swaps the worn piece into the bag; non-gear cannot be worn', () => {
  const character = role();
  run('item-add', character, { itemId: 900101, equip: true });
  run('item-add', character, { itemId: 101999, equip: true });
  assert.deepEqual(
    character.inventory.slots.find((item) => item.slot === 1),
    { slot: 1, id: 101999, count: 1 },
  );
  assert.equal(character.inventory.slots.find((item) => item.id === 900101).slot, 100);
  assert.throws(
    () => run('item-add', character, { itemId: 900001, equip: true }),
    /không mặc trực tiếp/,
  );
  assert.throws(() => run('item-add', character, { itemId: 999999999 }), /danh mục/);
  assert.throws(() => run('item-add', character, { itemId: 900001, count: 10000 }), AdminError);
  run('item-add', character, { itemId: 900001, count: 5 });
  const potion = character.inventory.slots.find((item) => item.id === 900001);
  run('item-remove', character, { slot: potion.slot, count: 2 });
  assert.equal(potion.count, 3);
  run('item-remove', character, { slot: potion.slot });
  assert.ok(!character.inventory.slots.some((item) => item.id === 900001));
  assert.throws(() => run('item-remove', character, { slot: 150 }), /trống/);
});

test('admin items: bulk remove deletes exactly the picked bag slots', () => {
  const slots = () => [
    { slot: 1, id: 900101, count: 1 },
    { slot: 100, id: 900001, count: 20 },
    { slot: 101, id: 900002, count: 5 },
    { slot: 105, id: 900001, count: 3 },
  ];
  const bag = () =>
    role({ inventory: { pages: 1, slots: slots(), cooldown: 0, originalCatalogVersion: 1 } });
  const bagItems = bag();
  const outcome = run('item-remove-many', bagItems, {
    items: [
      { slot: 100, id: 900001 },
      { slot: 101, id: 900002 },
    ],
  });
  assert.deepEqual(bagItems.inventory.slots, [slots()[0], slots()[3]]);
  assert.match(outcome, /2 ô/);

  // All or nothing: the bag changed since the page was drawn, or the request is malformed.
  const refuse = (items, reason) => {
    const same = bag();
    assert.throws(
      () => run('item-remove-many', same, { items }),
      (error) => error instanceof AdminError && reason.test(error.message),
    );
    assert.deepEqual(same.inventory.slots, slots());
  };
  refuse(
    [
      { slot: 100, id: 900001 },
      { slot: 101, id: 900001 },
    ],
    /thay đổi/,
  );
  refuse(
    [
      { slot: 100, id: 900001 },
      { slot: 102, id: 900001 },
    ],
    /thay đổi/,
  );
  refuse([{ slot: 1, id: 900101 }], /Ô/);
  refuse([], /Chọn/);
  refuse(undefined, /Chọn/);
  refuse([null], /Ô/);
});

test('admin items: a full bag refuses additions and equip swaps', () => {
  const character = role();
  for (let index = 100; index < 130; index++)
    character.inventory.slots.push({ slot: index, id: 900001, count: 99 });
  character.inventory.slots.push({ slot: 1, id: 900101, count: 1 });
  assert.throws(() => run('item-add', character, { itemId: 2011, equip: true }), /Túi đầy/);
  assert.throws(() => run('item-add', character, { itemId: 900002, count: 1 }), /không đủ chỗ/);
});

test('admin skills: whole sect, single skill, forget; other sects refused', () => {
  const character = role();
  run('skills', character, { level: 50 });
  const learned = Object.keys(character.known).length;
  assert.ok(learned > 10);
  assert.ok(Object.values(character.known).every((key) => key.level === 50));
  const id = Number(Object.keys(character.known)[0]);
  run('skills', character, { skillId: id, level: 0 });
  assert.equal(character.known[id], undefined);
  const foreign = require('../../data/combat/skills.json').find((state) => state.party === 2);
  assert.throws(
    () => run('skills', character, { skillId: foreign.id, level: 10 }),
    /không thuộc phái/,
  );
});

test('admin skills: one group at a time, couple skills only on request', () => {
  const groups = require('../../src/admin/vip.cjs').SKILL_GROUPS;
  const all = role(),
    each = role();
  run('skills', all, { level: 50 });
  for (const group of groups) run('skills', each, { group: group.key, level: 50 });
  // "Học tất cả" covers every group but phu thê, so the per-group runs add exactly those four.
  assert.equal(Object.keys(each.known).length, Object.keys(all.known).length + 4);
  assert.ok(Object.keys(each.known).includes('6003'));
  assert.ok(!Object.keys(all.known).includes('6003'));
  assert.ok(Object.values(each.known).every((key) => key.level === 50));
  // Couple skills are editable one by one, foreign sects still are not.
  run('skills', all, { skillId: 6003, level: 7 });
  assert.equal(all.known[6003].level, 7);
  assert.throws(() => run('skills', all, { group: 'nope', level: 1 }), /Nhóm kỹ năng/);
});

test('admin gear: every set the catalog contains can be worn whole', () => {
  const { gearSets } = require('../../src/admin/actions.cjs');
  assert.ok(gearSets.size >= 4, `only ${gearSets.size} sets`);
  for (const [key, set] of gearSets) {
    const character = role({
      inventory: { pages: 10, slots: [], cooldown: 0, originalCatalogVersion: 2 },
    });
    assert.ok(set.rows.length, `${key} has no rows`);
    // One piece per slot, and every piece really is wearable character gear.
    const slots = set.rows.map((row) => row.position);
    assert.equal(new Set(slots).size, slots.length, `${key} offers two pieces for one slot`);
    for (const row of set.rows) assert.equal(row.kind, 2, `${key}: ${row.name} is not gear`);
    const outcome = run('gear-set', character, { set: key });
    assert.match(outcome, new RegExp(`${set.rows.length} trang bị`));
    assert.equal(
      character.inventory.slots.filter((item) => item.slot < 21).length,
      set.rows.length,
    );
    assert.throws(() => run('gear-set', character, { set: key }), /đã mặc đủ bộ/);
  }
  assert.throws(() => run('gear-set', role(), { set: 'nope' }), /Không có bộ trang bị/);
});

test('admin gear: the Chí Tôn set fills every worn slot and can be stripped back', () => {
  const character = role();
  run('item-add', character, { itemId: 900101, equip: true });
  const outcome = run('gear-set', character, {});
  assert.match(outcome, /14 trang bị/);
  assert.equal(character.inventory.slots.filter((item) => item.slot < 21).length, 14);
  assert.equal(character.inventory.slots.find((item) => item.id === 900101).slot, 100);
  assert.throws(() => run('gear-set', character, {}), /đã mặc đủ bộ/);
  run('gear-set', character, { clear: true });
  assert.equal(character.inventory.slots.filter((item) => item.slot < 21).length, 0);
  assert.throws(() => run('gear-set', character, { clear: true }), /chưa mặc trang bị/);
  // A bag with no room must not leave the swap half done.
  const full = role();
  for (let index = 100; index < 130; index++)
    full.inventory.slots.push({ slot: index, id: 900001, count: 99 });
  full.inventory.slots.push({ slot: 1, id: 900101, count: 1 });
  assert.throws(() => run('gear-set', full, {}), /ô trống/);
  assert.equal(full.inventory.slots.find((item) => item.slot === 1).id, 900101);
});

test('admin combo: sect gear lands in the bag at the asked level and quality', () => {
  const { gearCombos } = require('../../src/admin/actions.cjs');
  const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');
  const defs = new Map(
    itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
  );
  const [sect] = gearCombos;
  assert.deepEqual(sect.levels, [20, 40, 60, 80, 100, 120]);
  assert.deepEqual(
    sect.qualities.map((quality) => quality.value),
    [1, 2, 3, 4, 5],
  );
  assert.equal(sect.maxStars, 10);
  for (const party of [1, 2, 3, 4])
    for (const level of sect.levels)
      for (const { value: quality } of sect.qualities) {
        const stars = quality * 2; // 2..10
        const worn = { slot: 1, id: 900101, count: 1 };
        const character = role({
          party,
          inventory: { pages: 1, slots: [{ ...worn }], cooldown: 0, originalCatalogVersion: 2 },
        });
        const outcome = run('gear-combo', character, { type: 'sect', level, quality, stars });
        assert.match(outcome, new RegExp(`12 món.*cấp ${level}`));
        // What the character wears is left alone; the pieces take the first free bag slots.
        assert.deepEqual(character.inventory.slots[0], worn);
        const bag = character.inventory.slots.slice(1);
        assert.deepEqual(
          bag.map((item) => item.slot),
          Array.from({ length: 12 }, (_, i) => 100 + i),
        );
        assert.deepEqual(
          bag.map((item) => defs.get(item.id).position),
          Array.from({ length: 12 }, (_, i) => i + 1),
        );
        for (const item of bag) {
          const definition = defs.get(item.id);
          assert.equal(definition.limitGrade, level);
          assert.ok(
            !definition.party || definition.party === party,
            `${definition.name} belongs to sect ${definition.party}, not ${party}`,
          );
          assert.equal(item.quality, quality);
          assert.equal(
            (item.opts || []).length,
            [0, 0, 3, 4, 5, 6][quality],
            `${definition.name} rows`,
          );
          assert.deepEqual(item.stars, Array(stars).fill(1));
          assert.equal(item.count, 1);
        }
      }
});

test('admin combo: bad choices and a bag without 12 free slots change nothing', () => {
  const refuse = (role, body, reason) => {
    const before = structuredClone(role.inventory.slots);
    assert.throws(
      () => run('gear-combo', role, body),
      (error) => error instanceof AdminError && reason.test(error.message),
    );
    assert.deepEqual(role.inventory.slots, before);
  };
  const good = { type: 'sect', level: 80, quality: 4, stars: 10 };
  refuse(role(), { ...good, type: 'nope' }, /Loại/);
  refuse(role(), { level: 80, quality: 4 }, /Loại/);
  for (const level of [1, 30, 140, undefined]) refuse(role(), { ...good, level }, /Cấp/);
  for (const quality of [0, 6, 'Tím', undefined])
    refuse(role(), { ...good, quality }, /Chất lượng/);
  for (const stars of [-1, 11, 1.5, undefined]) refuse(role(), { ...good, stars }, /Cường hóa/);
  const filled = (count) =>
    role({
      inventory: {
        pages: 1,
        slots: Array.from({ length: count }, (_, i) => ({ slot: 100 + i, id: 900001, count: 99 })),
        cooldown: 0,
        originalCatalogVersion: 2,
      },
    });
  refuse(filled(19), good, /12 ô trống/);
  run('gear-combo', filled(18), good);
});

test('admin mounts: max one or all, stable size, mount gear fitted and removed', () => {
  const player = role();
  run('mount-add', player, { horseId: 12662 });
  run('mount-add', player, { horseId: 12101 });
  const [first, second] = player.mounts.list;
  assert.equal(first.grade, 1);
  run('mount-max', player, { mountId: first.id });
  assert.equal(first.grade, growth.rules.maxGrade);
  assert.equal(first.quality, 3);
  run('mount-max', player, { all: true });
  assert.equal(second.grade, growth.rules.maxGrade);
  assert.throws(() => run('mount-max', player, { mountId: 999 }), /Không tìm thấy/);

  run('mount-slots', player, { slots: 10 });
  assert.equal(player.mounts.maxSlot, 10);
  assert.throws(() => run('mount-slots', player, { slots: 1 }), /không thu nhỏ/);
  assert.throws(() => run('mount-slots', player, { slots: 11 }), /Số ô chuồng thú/);

  run('mount-gear-add', player, { mountId: first.id, set: true });
  assert.deepEqual(
    first.gear.map((item) => item.slot).sort((left, right) => left - right),
    [21, 22, 23, 24],
  );
  assert.throws(
    () => run('mount-gear-add', player, { mountId: first.id, set: true }),
    /đã mang đủ/,
  );
  assert.throws(
    () => run('mount-gear-add', player, { mountId: first.id, itemId: 900001 }),
    /không phải trang bị thú/,
  );
  run('mount-gear-add', player, { mountId: first.id, itemId: 900021 });
  assert.equal(first.gear.find((item) => item.slot === 21).id, 900021);
  assert.equal(player.inventory.slots.find((item) => item.id === 121999).slot, 100);
  run('mount-gear-remove', player, { mountId: first.id, slot: 21 });
  assert.ok(!first.gear.some((item) => item.slot === 21));
  assert.throws(
    () => run('mount-gear-remove', player, { mountId: first.id, slot: 21 }),
    /không có trang bị/,
  );
  run('mount-gear-remove', player, { mountId: first.id, all: true });
  assert.equal(first.gear.length, 0);
});

test('admin training: only the observed Dịch Cân Kinh stances are accepted', () => {
  const character = role();
  assert.throws(() => run('training', character, { stance: 5 }), /Thức Dịch Cân Kinh/);
  assert.throws(() => run('training', character, { stance: 13 }), /Thức Dịch Cân Kinh/);
  run('training', character, { stance: 12 });
  assert.equal(character.training.dichCanKinhStance, 12);
  run('training', character, { stance: 0 });
  assert.equal(character.training.dichCanKinhStance, undefined);
});

test('admin meridian: max then reset back to a fresh state', () => {
  const character = role();
  run('meridian', character, {});
  assert.equal(character.meridian.tier, 1);
  assert.ok(character.meridian.qihai.every((query) => query.done));
  run('meridian', character, { reset: true });
  assert.equal(character.meridian.tier, 0);
  assert.ok(character.meridian.qihai.every((query) => !query.done));
  assert.equal(character.meridian.hoThe, false);
});

test('admin points and appearance: allowance is enforced, head stays in the client range', () => {
  const player = role({ level: 10, points: [0, 0, 0, 0], free: 55 });
  run('points', player, { points: [20, 10, 5, 20] });
  assert.deepEqual(player.points, [20, 10, 5, 20]);
  assert.equal(player.free, 0);
  assert.throws(() => run('points', player, { points: [20, 10, 5, 21] }), /chỉ có 55 điểm/);
  assert.throws(() => run('points', player, { points: [1, 2, 3] }), /đủ 4 giá trị/);
  run('appearance', player, { head: 25, sex: 1 });
  assert.equal(player.head, 25);
  assert.equal(player.sex, 1);
  for (const head of [9, 40]) assert.throws(() => run('appearance', player, { head }), /Kiểu đầu/);
  assert.throws(() => run('appearance', player, {}), /Không có thay đổi/);
});

test('admin tasks: hand out, mark objectives done, complete and clear', () => {
  const { taskDefinitions } = require('../../src/admin/actions.cjs');
  if (!taskDefinitions.length) return; // nothing captured yet; the action is still covered by its guards
  const taskDefinition = taskDefinitions[0],
    character = role();
  run('task', character, { taskId: taskDefinition.id, state: 'active' });
  assert.deepEqual(
    character.tasks.active[taskDefinition.id].counts,
    taskDefinition.objectives.map(() => 0),
  );
  run('task', character, { taskId: taskDefinition.id, state: 'ready' });
  assert.deepEqual(
    character.tasks.active[taskDefinition.id].counts,
    taskDefinition.objectives.map((objective) => objective.need),
  );
  run('task', character, { taskId: taskDefinition.id, state: 'completed' });
  assert.equal(character.tasks.active[taskDefinition.id], undefined);
  assert.ok(character.tasks.completed[taskDefinition.id] > 0);
  run('task', character, { taskId: taskDefinition.id, state: 'clear' });
  assert.equal(character.tasks.completed[taskDefinition.id], undefined);
  assert.throws(
    () => run('task', character, { taskId: taskDefinition.id, state: 'clear' }),
    /chưa nhận/,
  );
  assert.throws(() => run('task', character, { taskId: 999999, state: 'active' }), /danh mục gốc/);
  assert.throws(
    () => run('task', character, { taskId: taskDefinition.id, state: 'nope' }),
    /không hợp lệ/,
  );
  assert.throws(() => run('task', character, { clearAll: true }), /chưa nhận nhiệm vụ nào/);
  run('task', character, { taskId: taskDefinition.id, state: 'active' });
  run('task', character, { clearAll: true });
  assert.deepEqual(character.tasks, { active: {}, completed: {} });
});

test('admin guild: found, staff, fund and disband a guild across roles', () => {
  const leader = role({ id: 1, name: 'Leader' }),
    member = role({ id: 2, name: 'Member' });
  const ctx = { roles: () => [leader, member] };
  const group = (role, body) => ACTIONS.guild.run(role, body, { ...ctx, grant });

  assert.throws(() => group(leader, { mode: 'create', name: 'x' }), /Tên bang/);
  group(leader, { mode: 'create', name: 'Thiên', flagName: 'Cờ Bay' });
  assert.equal(leader.guildData.members[0].rank, 1);
  assert.throws(() => group(member, { mode: 'create', name: 'Thiên' }), /đã tồn tại/);
  assert.throws(() => group(leader, { mode: 'create', name: 'Khac' }), /đang ở bang/);

  group(member, { mode: 'join', guildId: leader.guildData.id });
  assert.equal(leader.guildData.members.length, 2);
  group(member, { mode: 'rank', rank: 2 });
  group(member, { mode: 'gong', gong: 5000 });
  group(member, { mode: 'title', title: 'Hộ Vệ' });
  const row = leader.guildData.members.find((m) => m.id === member.id);
  assert.deepEqual([row.rank, row.gong, row.title], [2, 5000, 'Hộ Vệ']);
  // Promoting to leader must leave exactly one leader.
  group(member, { mode: 'rank', rank: 1 });
  assert.equal(leader.guildData.members.filter((member) => member.rank === 1).length, 1);

  group(member, { mode: 'treasury', copper: 1_000_000 });
  assert.equal(leader.guildData.copper, 1_000_000);
  group(member, { mode: 'leave' });
  assert.equal(leader.guildData.members.length, 1);
  group(leader, { mode: 'disband' });
  assert.equal(leader.guildData, undefined);
  assert.throws(() => group(leader, { mode: 'rank', rank: 1 }), /chưa vào bang/);
});

test('admin mount state: ride, fight and skins never conflict', () => {
  const character = role({ mounts: { maxSlot: 4, rideId: 0, fightId: 0, nextId: 1, list: [] } });
  run('mount-add', character, { horseId: 12662 });
  run('mount-add', character, { horseId: 12101 });
  const [first, body] = character.mounts.list;
  run('mount-state', character, { rideId: first.id });
  assert.equal(character.mounts.rideId, first.id);
  // The same mount cannot both carry and fight for its owner.
  run('mount-state', character, { fightId: first.id });
  assert.equal(character.mounts.rideId, 0);
  assert.equal(character.mounts.fightId, first.id);
  run('mount-state', character, { rideId: body.id });
  assert.equal(character.mounts.fightId, first.id);
  run('mount-state', character, { unlockSkins: true });
  assert.ok(Object.keys(character.mounts.skins).length > 50);
  run('mount-state', character, { rideSkin: 12662 });
  assert.equal(character.mounts.rideSkin, 12662);
  run('mount-state', character, { rideSkin: 0 });
  assert.equal(character.mounts.rideSkin, 0);
  assert.throws(() => run('mount-state', character, { fightSkin: 1 }), /ảo hóa/);
  assert.throws(() => run('mount-state', character, {}), /Không có thay đổi/);
});

test('admin buffs, seals and mall limits', () => {
  const itemBuffs = require('../../src/combat/item-buffs.cjs');
  const character = role();
  assert.throws(() => run('buffs', character, { clear: true }), /không có buff/);
  assert.throws(() => run('buffs', character, { itemId: 900001 }), /không có hiệu ứng buff/);
  run('buffs', character, { all: true });
  for (const id of Object.keys(itemBuffs.rules))
    assert.ok(itemBuffs.active(character, Number(id)), `buff ${id} not active`);
  run('buffs', character, { itemId: 2018, on: false });
  assert.equal(itemBuffs.active(character, 2018), false);
  run('buffs', character, { clear: true });
  assert.equal(Object.keys(character.combat.effects).length, 0);

  run('seals', character, { days: 3 });
  assert.ok(
    character.langbaSeals.footUntil > Date.now() && character.langbaSeals.mountUntil > Date.now(),
  );
  run('seals', character, { kind: 'foot', days: 0 });
  assert.equal(character.langbaSeals.footUntil, 0);
  assert.ok(character.langbaSeals.mountUntil > Date.now());

  assert.throws(() => run('mall-reset', character), /chưa mua gì/);
  character.mallPurchases = { day: '2026-01-01', rows: { 7: 3 } };
  run('mall-reset', character);
  assert.equal(character.mallPurchases, undefined);
});

test('admin titles: hand any title over, take it back, choose what shows above the head', () => {
  const { definitions, holders } = require('../../src/gameplay/character/titles.cjs');
  const character = role({ level: 1, copper: 0 });
  // Eleven characters, all stronger, so r misses both Top 10 lists on merit.
  const roster = [
    character,
    ...Array.from({ length: 11 }, (_, i) =>
      role({ id: 10 + i, name: 'B' + i, level: 200, copper: 1e9 }),
    ),
  ];
  const ranked = definitions.find((definition) => definition.value),
    flag = definitions.find((definition) => definition.flag);

  run('title', character, { titleId: flag.id, owned: true });
  assert.equal(character.vipTitle, true);
  // A ranking title granted by hand is held outright, however the rankings fall.
  assert.equal(holders(ranked, roster).has(character.id), false);
  run('title', character, { titleId: ranked.id, owned: true });
  assert.deepEqual(character.titlesGranted, [ranked.id]);
  assert.equal(holders(ranked, roster).has(character.id), true);
  run('title', character, { titleId: ranked.id, owned: false });
  assert.deepEqual(character.titlesGranted, []);
  assert.equal(holders(ranked, roster).has(character.id), false);

  run('title', character, { titleId: flag.id, shown: false });
  assert.deepEqual(character.titles.hidden, [flag.id]);
  run('title', character, { titleId: flag.id, shown: true });
  assert.deepEqual(character.titles.hidden, []);
  run('title', character, { showAll: false });
  assert.equal(character.titles.showAll, false);
  run('title', character, { vip: false });
  assert.equal(character.vipTitle, false);
  assert.throws(() => run('title', character, { titleId: 99, owned: true }), /Không có danh hiệu/);
  assert.throws(() => run('title', character, {}), /Không có thay đổi/);
});

test('admin titles: every kind is grantable in bulk and earned ones unlock from role state', () => {
  const { definitions, holders } = require('../../src/gameplay/character/titles.cjs');
  const character = role();
  assert.ok(definitions.length >= 14, `only ${definitions.length} titles`);
  // Three kinds, each represented.
  for (const kind of [
    (definition) => definition.value,
    (definition) => definition.earned,
    (definition) => !definition.value && !definition.earned && !definition.flag,
  ])
    assert.ok(definitions.some(kind), 'a title kind is missing');

  run('title', character, { all: true });
  assert.equal(character.vipTitle, true);
  assert.deepEqual(
    character.titlesGranted.sort((left, right) => left - right),
    definitions.filter((definition) => !definition.flag).map((definition) => definition.id),
  );
  for (const definition of definitions)
    assert.ok(
      holders(definition, [character]).has(character.id),
      `${definition.name} not held after granting all`,
    );
  run('title', character, { all: false });
  assert.equal(character.vipTitle, false);
  assert.deepEqual(character.titlesGranted, []);

  // An earned title unlocks from the state it reads, with no hand-out at all.
  const bangChu = definitions.find((definition) => definition.name === 'Bang Chủ');
  const leader = role({ id: 9, guildData: { id: 9, members: [{ id: 9, rank: 1 }] } });
  assert.ok(holders(bangChu, [leader]).has(leader.id));
  assert.ok(!holders(bangChu, [role({ id: 8 })]).has(8));

  // Predicates read optional state from modules that may not be wired, so a bare role is safe.
  for (const definition of definitions) holders(definition, [{ id: 1, level: 1, copper: 0 }]);
});

test('admin materials: every upgrade item the server consumes lands in the bag', () => {
  const { upgradeItems } = require('../../src/admin/actions.cjs');
  const character = role({
    inventory: { pages: 10, slots: [], cooldown: 0, originalCatalogVersion: 1 },
  });
  assert.ok(upgradeItems.length >= 20, `only ${upgradeItems.length} upgrade items`);
  // The ones gameplay reads by id must all be there, or hand-upgrading stalls.
  const rules = require('../../data/mounts/mount-rules.json'),
    meridian = require('../../data/martial-arts/meridian.json');
  for (const id of [
    ...Object.values(rules.materials),
    rules.advanceCharm,
    rules.luckyItem,
    meridian.itemLuck,
    meridian.itemLongChau,
    meridian.itemHoThe,
  ])
    assert.ok(
      upgradeItems.some((upgradeItem) => upgradeItem.id === id),
      `missing upgrade item ${id}`,
    );
  run('material-pack', character, {});
  for (const upgradeItem of upgradeItems)
    assert.ok(
      character.inventory.slots.some((item) => item.id === upgradeItem.id),
      `${upgradeItem.name} not granted`,
    );
  const small = role({
    inventory: { pages: 10, slots: [], cooldown: 0, originalCatalogVersion: 1 },
  });
  run('material-pack', small, { count: 3 });
  assert.ok(small.inventory.slots.every((item) => item.count === 3));
  assert.throws(() => run('material-pack', small, { count: 0 }), AdminError);
});

test('admin mounts: add respects stable size, remove returns mount gear to the bag', () => {
  const player = role();
  run('mount-add', player, { horseId: 12662, max: true });
  run('mount-add', player, { horseId: 12101 });
  assert.equal(player.mounts.list[0].grade, growth.rules.maxGrade);
  assert.equal(player.mounts.list[1].grade, 1);
  assert.notEqual(player.mounts.list[0].id, player.mounts.list[1].id);
  assert.throws(() => run('mount-add', player, { horseId: 12101 }), /đầy/);
  assert.throws(() => run('mount-add', role(), { horseId: 1 }), /Không có thú/);
  player.mounts.list[0].gear = [{ slot: 21, id: 900021, count: 1 }];
  player.mounts.rideId = player.mounts.list[0].id;
  run('mount-remove', player, { mountId: player.mounts.list[0].id });
  assert.equal(player.mounts.list.length, 1);
  assert.equal(player.mounts.rideId, 0);
  assert.equal(player.inventory.slots.find((item) => item.id === 900021).slot, 100);
});

async function startServer(port, env) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-admin-')),
    state = path.join(dir, 'state.json');
  const child = spawn(process.execPath, ['server/index.cjs'], {
    env: {
      ...process.env,
      OPEN_LOGIN: '1',
      MYSQL_URL: '',
      REDIS_URL: '',
      ADMIN_REMOTE: '',
      ADMIN_LOCAL: '',
      PORT: String(port),
      STATE_FILE: state,
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await once(child.stdout, 'data');
  const stop = async () => {
    if (child.exitCode === null) {
      const exit = once(child, 'exit');
      child.kill();
      await exit;
    }
    await fs.rm(dir, { recursive: true, force: true });
  };
  return { child, state, stop };
}

test(
  'admin panel is absent without ADMIN_TOKEN and with a short one',
  { timeout: 15000 },
  async () => {
    for (const [port, token] of [
      [32191, ''],
      [32192, 'short'],
    ]) {
      const server = await startServer(port, { ADMIN_TOKEN: token });
      try {
        assert.equal((await fetch(`http://127.0.0.1:${port}/admin/`)).status, 404);
        assert.equal(
          (
            await fetch(`http://127.0.0.1:${port}/admin-api/me`, {
              headers: { authorization: 'Bearer short' },
            })
          ).status,
          404,
        );
      } finally {
        await server.stop();
      }
    }
  },
);

// Raw request, because fetch() does not let the caller choose the Host header.
function rawGet(port, route, headers) {
  return new Promise((resolve, reject) => {
    require('node:http')
      .get({ host: '127.0.0.1', port, path: '/admin-api/' + route, headers }, (res) => {
        let data = '';
        res.on('data', (current) => (data += current));
        res.on('end', () =>
          resolve({ status: res.statusCode, body: data ? JSON.parse(data) : null }),
        );
      })
      .on('error', reject);
  });
}

test(
  'ADMIN_LOCAL: no token on this machine, still guarded against other sites and remote clients',
  { timeout: 15000 },
  async () => {
    const port = 32194,
      server = await startServer(port, { ADMIN_LOCAL: '1', ADMIN_TOKEN: '' });
    try {
      const ok = await rawGet(port, 'me', { host: `localhost:${port}`, 'x-vlcm-admin': '1' });
      assert.equal(ok.status, 200);
      assert.equal(ok.body.open, true);
      assert.equal(
        (await rawGet(port, 'me', { host: `127.0.0.1:${port}`, 'x-vlcm-admin': '1' })).status,
        200,
      );
      assert.equal((await rawGet(port, 'me', { host: `localhost:${port}` })).status, 403); // no header: cross-site form/fetch
      assert.equal(
        (await rawGet(port, 'me', { host: 'attacker.example', 'x-vlcm-admin': '1' })).status,
        403,
      ); // DNS rebinding
      assert.equal(
        (
          await rawGet(port, 'me', {
            host: `localhost:${port}`,
            'x-vlcm-admin': '1',
            'x-real-ip': '198.51.100.7',
          })
        ).status,
        403,
      );

      const { token } = await (
        await fetch(`http://127.0.0.1:${port}/api/login`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ account: 'local' }),
        })
      ).json();
      const { role } = await (
        await fetch(`http://127.0.0.1:${port}/api/role/create`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token, name: 'Local', party: 1, head: 10 }),
        })
      ).json();
      const res = await fetch(`http://127.0.0.1:${port}/admin-api/roles/${role.id}/basic`, {
        method: 'POST',
        headers: { 'x-vlcm-admin': '1', 'content-type': 'application/json' },
        body: JSON.stringify({ level: 15 }),
      });
      assert.equal(res.status, 200);
      assert.equal((await res.json()).role.level, 15);
    } finally {
      await server.stop();
    }
    // Never without a token when remote access is allowed.
    const remote = await startServer(32195, {
      ADMIN_LOCAL: '1',
      ADMIN_REMOTE: '1',
      ADMIN_TOKEN: '',
    });
    try {
      assert.equal((await fetch('http://127.0.0.1:32195/admin/')).status, 404);
    } finally {
      await remote.stop();
    }
  },
);

test(
  'admin HTTP: create and delete characters, lock an account out of the portal',
  { timeout: 20000 },
  async () => {
    const port = 32196,
      base = `http://127.0.0.1:${port}`;
    const server = await startServer(port, { ADMIN_TOKEN: TOKEN });
    const admin = async (route, body) => {
      const res = await fetch(`${base}/admin-api/${route}`, {
        method: body ? 'POST' : 'GET',
        headers: {
          authorization: 'Bearer ' + TOKEN,
          'x-vlcm-admin': '1',
          'content-type': 'application/json',
        },
        body: body && JSON.stringify(body),
      });
      return { status: res.status, body: await res.json() };
    };
    const portal = async (route, body) => {
      const res = await fetch(`${base}/lapi/${route}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      return { status: res.status, body: await res.json() };
    };
    try {
      const account = 'lockme',
        password = 'correct-horse-battery';
      assert.equal((await portal('register', { account, password })).status, 200);

      // Create a character on that account straight from the panel.
      const created = await admin('role-create', {
        account,
        name: 'Tân Nhân',
        party: 2,
        head: 12,
        sex: 1,
      });
      assert.equal(created.status, 200, created.body.error);
      assert.equal(created.body.role.party, 2);
      assert.equal(created.body.role.head, 12);
      assert.equal((await admin('role-create', { account, name: 'Tân Nhân' })).status, 400); // name taken
      assert.equal((await admin('role-create', { account: 'nosuch', name: 'Ai Đó' })).status, 400);
      assert.equal((await admin('role-create', { account, name: '' })).status, 400);

      // The portal works until the account is locked, then stops on both paths.
      assert.equal((await portal('login', { account, password })).status, 200);
      assert.equal(
        (await admin(`roles/${created.body.role.id}/account-lock`, { locked: true })).status,
        200,
      );
      assert.equal((await admin(`roles/${created.body.role.id}`)).body.role.accountLocked, true);
      const blocked = await portal('login', { account, password });
      assert.equal(blocked.status, 403);
      assert.match(blocked.body.error, /bị khóa/);
      assert.equal(
        (await admin(`roles/${created.body.role.id}/account-lock`, { locked: false })).status,
        200,
      );
      assert.equal((await portal('login', { account, password })).status, 200);

      // Deleting needs the exact name and really removes the character.
      const id = created.body.role.id;
      assert.equal((await admin(`roles/${id}/delete`, { confirmName: 'wrong' })).status, 400);
      const gone = await admin(`roles/${id}/delete`, { confirmName: 'Tân Nhân' });
      assert.equal(gone.status, 200, gone.body.error);
      assert.equal(gone.body.deleted, true);
      assert.equal((await admin(`roles/${id}`)).status, 404);
      const saved = JSON.parse(await fs.readFile(server.state));
      assert.ok(!saved.roles.some((role) => role.id === id));
      assert.ok(saved.accounts[account]);
    } finally {
      await server.stop();
    }
  },
);

test(
  'admin HTTP: auth, loopback only, edits persist, online player refreshed or re-logged',
  { timeout: 20000 },
  async () => {
    const port = 32193,
      base = `http://127.0.0.1:${port}`;
    const server = await startServer(port, { ADMIN_TOKEN: TOKEN });
    const sockets = [];
    const admin = async (route, body, headers = {}) => {
      const res = await fetch(`${base}/admin-api/${route}`, {
        method: body ? 'POST' : 'GET',
        headers: {
          authorization: 'Bearer ' + TOKEN,
          'x-vlcm-admin': '1',
          'content-type': 'application/json',
          ...headers,
        },
        body: body && JSON.stringify(body),
      });
      return { status: res.status, body: await res.json() };
    };
    const api = async (route, body) =>
      (
        await fetch(`${base}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      const page = await fetch(`${base}/admin/`);
      assert.equal(page.status, 200);
      assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);
      assert.equal(
        (await admin('me', null, { authorization: 'Bearer wrong-token-wrong-token' })).status,
        401,
      );
      assert.equal((await admin('me', null, { 'x-real-ip': '203.0.113.9' })).status, 403);
      assert.equal((await admin('me', null, { 'x-vlcm-admin': '' })).status, 403); // CSRF guard
      assert.equal((await admin('me', null, { authorization: '' })).status, 401);
      assert.equal((await admin('me')).body.open, false);
      const catalog = (await admin('catalog')).body;
      assert.ok(
        catalog.items.length > 50 &&
          catalog.skills.length &&
          catalog.mounts.length &&
          catalog.scenes.length,
      );

      const { token } = await api('login', { account: 'admintest' });
      const { role } = await api('role/create', { token, name: 'Admin Test', party: 1, head: 10 });
      assert.equal((await admin('roles?q=admin test')).body.roles[0].id, role.id);

      // Connect the player and enter the scene.
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      sockets.push(ws);
      await once(ws, 'open');
      const packets = [];
      ws.on('message', (body) => packets.push(body));
      const hello = Buffer.alloc(8 + token.length);
      hello.writeUInt16BE(3);
      hello.writeUInt16BE(token.length, 2);
      hello.write(token, 4);
      hello.writeInt32BE(role.id, 4 + token.length);
      const frame = (id, body) => {
        const packet = Buffer.alloc(6 + body.length);
        packet.writeUInt16BE(packet.length);
        packet.writeInt32BE(id, 2);
        body.copy(packet, 6);
        return packet;
      };
      ws.send(frame(1, hello));
      const until = async (callback) => {
        for (let i = 0; i < 200; i++) {
          if (callback()) return;
          await delay(10);
        }
        throw Error('timed out');
      };
      await until(() => packets.some((body) => body.readInt32BE(2) === 102));
      const ready = Buffer.alloc(4);
      ready.writeInt32BE(20001);
      ws.send(frame(2, ready));
      await until(() => packets.some((body) => body.readInt32BE(2) === 103));
      assert.equal((await admin(`roles/${role.id}`)).body.role.online, true);

      // Live edit: the client receives its new level (S113) and bag (S241) without reconnecting.
      packets.length = 0;
      const level = await admin(`roles/${role.id}/basic`, { level: 42, copper: 5000 });
      assert.equal(level.status, 200, level.body.error);
      await until(() =>
        packets.some((body) => body.readInt32BE(2) === 113 && body.readUInt16BE(6) === 42),
      );
      assert.equal(
        (await admin(`roles/${role.id}/item-add`, { itemId: 900001, count: 7 })).status,
        200,
      );
      await until(() => packets.some((body) => body.readInt32BE(2) === 241));
      assert.equal(ws.readyState, WebSocket.OPEN);

      // A combo piece is listed in its own colour, not the catalog's: 102301 is green there, purple here.
      const combo = await admin(`roles/${role.id}/gear-combo`, {
        type: 'sect',
        level: 40,
        quality: 4,
        stars: 7,
      });
      assert.equal(combo.status, 200, combo.body.error);
      assert.equal(combo.body.role.bag.find((item) => item.id === 102301).color, '#9933fa');
      const white = await admin(`roles/${role.id}/gear-combo`, {
        type: 'sect',
        level: 40,
        quality: 1,
        stars: 0,
      });
      assert.equal(white.status, 200, white.body.error);
      assert.deepEqual(
        white.body.role.bag.filter((item) => item.id === 102301).map((item) => item.color),
        ['#9933fa', ''],
      );

      // A structural edit now lands live too: refresh() re-pushes the skill list (211/1212) instead of
      // kicking, so the socket has to stay open.
      packets.length = 0;
      assert.equal((await admin(`roles/${role.id}/skills`, { level: 30 })).status, 200);
      await until(() => packets.some((body) => body.readInt32BE(2) === 211));
      assert.equal(ws.readyState, WebSocket.OPEN, 'a skill edit must not disconnect the player');

      // A rename is the one case that still does, because the client caches entity names.
      const closed = once(ws, 'close');
      assert.equal((await admin(`roles/${role.id}/basic`, { name: 'Admin Renamed' })).status, 200);
      const [code] = await closed;
      assert.equal(code, 4000);

      // Invalid input and unknown targets.
      assert.equal((await admin(`roles/${role.id}/basic`, { level: 500 })).status, 400);
      assert.equal((await admin(`roles/${role.id}/nope`, {})).status, 400);
      assert.equal((await admin('roles/999999')).status, 404);

      // Everything was flushed to the state file before each response.
      const saved = JSON.parse(await fs.readFile(server.state)).roles.find(
        (player) => player.id === role.id,
      );
      assert.equal(saved.level, 42);
      assert.equal(saved.copper, 5000);
      assert.ok(saved.inventory.slots.some((item) => item.id === 900001 && item.count >= 7));
      assert.ok(Object.values(saved.known).every((key) => key.level === 30));
    } finally {
      for (const ws of sockets) ws.terminate();
      await server.stop();
    }
  },
);

// ---- new quick-admin actions: achievements and bulk quest completion -----------------------------
const achCatalog = require('../../src/gameplay/character/achievements.cjs').loadCatalog().rows;
const allTasks = require('../../data/quests/tasks.json');

test('admin achievement: grant one by id awards points + reward title, and clears', () => {
  const character = role();
  const withTitle = achCatalog.find((first) => first.title) || achCatalog[0];
  const msg = run('achievement', character, { id: withTitle.id });
  assert.match(msg, /Đã trao thành tựu/);
  assert.ok(character.achievements.completed.includes(withTitle.id), 'marked completed');
  assert.equal(character.achievements.points, withTitle.point || 0, 'points awarded');
  if (withTitle.title)
    assert.ok(character.achievements.titles.includes(withTitle.title), 'reward title recorded');
  assert.throws(
    () => run('achievement', character, { id: withTitle.id }),
    AdminError,
    'granting twice is refused',
  );
  run('achievement', character, { id: withTitle.id, state: 'clear' });
  assert.ok(!character.achievements.completed.includes(withTitle.id), 'cleared');
  assert.equal(character.achievements.points, 0, 'points rolled back');
});

test('admin achievement: unlockAll completes the whole catalog, clearAll wipes it', () => {
  const character = role();
  const msg = run('achievement', character, { unlockAll: true });
  assert.match(msg, /Đã mở khóa/);
  assert.equal(
    character.achievements.completed.length,
    achCatalog.length,
    'every achievement completed',
  );
  assert.equal(
    character.achievements.points,
    achCatalog.reduce((total, first) => total + (first.point || 0), 0),
    'all points summed',
  );
  run('achievement', character, { clearAll: true });
  assert.equal(character.achievements.completed.length, 0, 'progress wiped');
});

test('admin task: completeAll marks every quest done; completeChain walks the premise chain', () => {
  const character = role();
  run('task', character, { completeAll: true });
  assert.equal(
    Object.keys(character.tasks.completed).length,
    allTasks.length,
    'all quests completed',
  );
  assert.equal(Object.keys(character.tasks.active).length, 0, 'none left active');

  // Pick a quest that sits at the end of a premise chain and complete only up to it.
  const r2 = role();
  const chained = allTasks.find(
    (allTask) => allTask.premise && allTasks.some((p) => p.id === allTask.premise),
  );
  const msg = run('task', r2, { completeChain: true, taskId: chained.id });
  assert.match(msg, /Đã hoàn thành chuỗi/);
  assert.ok(r2.tasks.completed[chained.id], 'the target is completed');
  assert.ok(r2.tasks.completed[chained.premise], 'its premise is completed too');
});

test('admin weapon: grant, edit and take back ám khí, cung and the Đan Điền gate', () => {
  const { weaponSummary } = require('../../src/admin/actions.cjs');
  const player = role();
  assert.deepEqual(
    [
      weaponSummary(player).hidden.id,
      weaponSummary(player).bow.id,
      weaponSummary(player).dantian.unlocked,
    ],
    [0, 0, false],
  );
  // First grant: bậc 1, switched on like the quest reward.
  assert.match(run('weapon', player, { kind: 'hidden' }), /Kim Tiền Tiêu/);
  assert.deepEqual([player.weapon.hidden.id, player.weapon.hidden.use], [1, true]);
  // Edits are validated before anything changes.
  assert.throws(() => run('weapon', player, { kind: 'hidden', id: 29 }), AdminError);
  assert.throws(
    () => run('weapon', player, { kind: 'hidden', id: 3, luck: 9999 }),
    /May mắn|may mắn/,
  );
  assert.throws(() => run('weapon', player, { kind: 'hidden', id: 3, unsealed: true }), /phẩm 7/);
  assert.equal(player.weapon.hidden.id, 1, 'refused edits leave the role alone');
  run('weapon', player, {
    kind: 'hidden',
    id: 28,
    progress: 1200,
    use: false,
    attr: true,
    unsealed: true,
  });
  assert.deepEqual(
    [
      player.weapon.hidden.id,
      player.weapon.hidden.progress,
      player.weapon.hidden.use,
      player.weapon.hidden.attr,
      player.weapon.hidden.unsealed,
    ],
    [28, 1200, false, true, true],
  );
  assert.equal(weaponSummary(player).hidden.name, 'Khổng Tước Linh');
  run('weapon', player, { kind: 'hidden', id: 0 });
  assert.deepEqual(
    [player.weapon.hidden.id, player.weapon.hidden.attr, player.weapon.hidden.unsealed],
    [0, false, false],
  );
  // A grant does not mark quest 508 handled, so the quest still pays out after a removal.
  assert.equal(player.weapon.hidden.questDone, undefined);

  run('weapon', player, { kind: 'bow', id: 8 });
  assert.equal(player.weapon.bow.id, 8);
  assert.throws(() => run('weapon', player, { kind: 'bow', id: 9 }), AdminError);
  run('weapon', player, { kind: 'bow', id: 0 });
  assert.equal(player.weapon.bow.id, 0);

  assert.throws(() => run('weapon', player, { kind: 'dantian' }), AdminError);
  run('weapon', player, { kind: 'dantian', unlocked: true });
  assert.equal(player.dantian.unlocked, true);
  run('weapon', player, { kind: 'dantian', unlocked: false });
  assert.equal(player.dantian.unlocked, false);
  assert.throws(() => run('weapon', player, { kind: 'xiao' }), /không hợp lệ/);
});
