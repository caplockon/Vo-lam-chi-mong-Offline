// Worn gear, forging, amulets, weapons and seals.
const amuletState = require('../../gameplay/equipment/amulet.cjs');
const weaponState = require('../../gameplay/equipment/weapon.cjs');
const dantianState = require('../../gameplay/martial-arts/dantian.cjs');
const { presetTail } = require('../../gameplay/items/inventory.cjs');
const equipUpgrade = require('../../gameplay/equipment/equip-upgrade.cjs');
const { AdminError, int } = require('../input.cjs');
const { CHAR_SLOTS, gearSets, itemName } = require('../catalogs.cjs');
const { needRoom, toBag } = require('../bag-room.cjs');

// Wears a whole set (default: Chí Tôn across the 14 character slots; a tier set is picked for the
// character's own sect), or strips every worn piece into the bag. Admin override: the level is not checked.
function charGear(role, input) {
  const inv = role.inventory;
  if (input.clear) {
    const worn = inv.slots.filter((item) => item.slot < CHAR_SLOTS);
    if (!worn.length) throw new AdminError('Nhân vật chưa mặc trang bị nào.');
    needRoom(role, worn.length);
    for (const item of worn) toBag(role, item);
    return `Đã cởi ${worn.length} trang bị vào túi.`;
  }
  const gearSet = gearSets.get(input.set === undefined ? 'vip' : String(input.set));
  if (!gearSet) throw new AdminError('Không có bộ trang bị này.');
  const rows = gearSet.forRole ? gearSet.forRole(role) : gearSet.rows;
  if (!rows.length) throw new AdminError(`Bộ ${gearSet.name} chưa có trang bị nào trong danh mục.`);
  const pending = rows.filter(
    (row) => inv.slots.find((item) => item.slot === row.position)?.id !== row.id,
  );
  needRoom(
    role,
    pending.filter((gear) => inv.slots.some((item) => item.slot === gear.position)).length,
  );
  let worn = 0,
    moved = 0;
  for (const gear of pending) {
    const old = inv.slots.find((item) => item.slot === gear.position);
    if (old) {
      toBag(role, old);
      moved++;
    }
    // Same fresh instance a purchase makes: the definition's preset forge state comes along.
    inv.slots.push({ slot: gear.position, id: gear.id, count: 1, ...presetTail(gear) });
    worn++;
  }
  if (!worn) throw new AdminError(`Nhân vật đã mặc đủ bộ ${gearSet.name}.`);
  return `Đã mặc ${worn} trang bị bộ ${gearSet.name}${moved ? `; ${moved} món cũ chuyển vào túi` : ''}.`;
}

// Ấn Lăng Ba: the two seals jump-appearance.cjs reads, each sold as a 3-day item.
function seals(role, input) {
  const days = input.days === undefined ? 3 : int(input.days, 0, 3650, 'Số ngày');
  const until = days ? Date.now() + days * 86400_000 : 0;
  role.langbaSeals ||= {};
  const keys =
    input.kind === 'foot'
      ? ['footUntil']
      : input.kind === 'mount'
        ? ['mountUntil']
        : ['footUntil', 'mountUntil'];
  for (const key of keys) role.langbaSeals[key] = until;
  const names = keys
    .map((key) => (key === 'footUntil' ? 'Ấn Lăng Ba' : 'Ấn Lăng Ba – Thú cưỡi'))
    .join(' và ');
  if (!days) return `Đã gỡ ${names}.`;
  if (!role.known?.[58007])
    return `Đã gia hạn ${names} ${days} ngày. Hiệu ứng chỉ hiện khi nhân vật đã học Lăng Ba Vi Bộ.`;
  return `Đã gia hạn ${names} ${days} ngày.`;
}

// Rèn trang bị: set cường hóa (stars), thiên sinh (innate), thăng cấp (ascend), khảm ngọc (gems) and
// tẩy luyện (opts) directly on the item in a worn or bag slot. Validated and clamped through the same
// pure setters the in-game upgrade flows write, so an admin edit can never exceed the LOCAL caps.
function equipForge(role, input) {
  const slot = int(input.slot, 1, 10_000, 'Ô trang bị');
  const item = role.inventory.slots.find((entry) => entry.slot === slot);
  if (!item) throw new AdminError('Ô này đang trống.');
  if (!equipUpgrade.wearable(item))
    throw new AdminError('Vật phẩm ở ô này không phải trang bị nhân vật.');
  const done = [];
  const apply = (err, label) => {
    if (err) throw new AdminError(err);
    done.push(label);
  };
  const cfg = equipUpgrade.cfg;
  if (input.stars !== undefined) {
    const stars = int(input.stars, 0, cfg.strengthen.maxLevel, 'Cường hóa');
    apply(equipUpgrade.setStars(item, stars), `cường hóa → +${stars}`);
  }
  if (input.innate !== undefined) {
    const innate = int(input.innate, 0, cfg.innate.maxLevel, 'Thiên sinh');
    apply(equipUpgrade.setInnate(item, innate), `thiên sinh → ${innate}`);
  }
  if (input.ascend !== undefined) {
    const ascend = int(input.ascend, 0, cfg.ascend.maxLevel, 'Thăng cấp');
    apply(equipUpgrade.setAscend(item, ascend), `thăng cấp → ${ascend}`);
  }
  if (input.gems !== undefined) {
    if (!Array.isArray(input.gems)) throw new AdminError('Danh sách đá quý không hợp lệ.');
    const ids = input.gems.map((gem, i) => int(gem?.id ?? gem, 1, 2 ** 31 - 1, `Đá quý ${i + 1}`));
    apply(
      equipUpgrade.setGems(
        item,
        ids.map((id) => ({ id })),
      ),
      ids.length ? `khảm ${ids.length} đá quý` : 'gỡ hết đá quý',
    );
  }
  if (input.opts !== undefined) {
    if (!Array.isArray(input.opts)) throw new AdminError('Danh sách thuộc tính không hợp lệ.');
    const lines = input.opts.map((option, i) => ({
      type: int(option?.type, 1, 9, `Loại thuộc tính ${i + 1}`),
      val: int(option?.val, 0, 1_000_000, `Giá trị thuộc tính ${i + 1}`),
    }));
    apply(
      equipUpgrade.setOpts(item, lines),
      lines.length ? `${lines.length} dòng tẩy luyện` : 'xóa thuộc tính tẩy luyện',
    );
  }
  if (!done.length)
    throw new AdminError('Không có thay đổi nào (cần stars, innate, ascend, gems hoặc opts).');
  return `Đã rèn ${itemName(item.id)} (ô ${slot}): ${done.join(', ')}.`;
}

// Hộ Thân Phù: wear one of the given grade (6-8 are the Thần Long tier) and optionally fill it with
// top Xá Lợi.
function amulet(role, input) {
  const grade = int(input.grade, 0, amuletState.MAX_GRADE, 'Cấp Hộ Thân Phù');
  // The grade is the worn Hộ Thân Phù's, so set it by wearing one of that grade (0 takes it off).
  const amulet = amuletState.wear(role, grade);
  if (input.relics !== undefined) {
    const relicCount = int(input.relics, 0, 5, 'Số Xá Lợi khảm');
    const skills = amuletState.SKILLS,
      relics = amuletState.RELICS;
    const top = relics[relics.length - 1];
    const worn = (role.inventory?.slots || []).find((item) => item.slot === amuletState.WORN_SLOT);
    if (!worn && relicCount > 0) throw new AdminError('Cần đeo Hộ Thân Phù để khảm Xá Lợi.');
    if (worn && relicCount > amuletState.capacity(worn.id))
      throw new AdminError(
        `Hộ Thân Phù này chỉ khảm được ${amuletState.capacity(worn.id)} Xá Lợi (Thần Long Phù khảm đá quý).`,
      );
    if (worn)
      worn.amuletRelics = Array.from({ length: Math.min(relicCount, skills.length) }, (_, i) => ({
        id: top.id,
        skill: skills[i].id,
        level: top.grade,
      }));
  }
  const embedded = amuletState.wornRelics(role).length;
  return `Hộ Thân Phù → cấp ${amulet.grade}, ${embedded} Xá Lợi.`;
}
function amuletSummary(role) {
  const amulet = amuletState.init(role);
  return {
    grade: amulet.grade,
    max: amuletState.MAX_GRADE,
    relics: amuletState.wornRelics(role).length,
  };
}

// Binh khí and Đan Điền: what quests 508 (ám khí), 509 (cung) and 510 (Đan Điền) hand out in-game,
// granted or taken back directly. A grant never touches questDone, so a character who later hands the
// quest in keeps the admin's weapon (questReward leaves an owned weapon alone) and a removal after the
// quest is not overruled at the next login.
function weapon(role, input) {
  const weapons = weaponState.init(role);
  const hiddenRows = weaponState.table.hidden,
    bowRows = weaponState.table.bow;
  if (input.kind === 'hidden') {
    const hidden = weapons.hidden;
    if (input.id === 0) {
      Object.assign(hidden, {
        id: 0,
        progress: 0,
        luck: 0,
        use: false,
        attr: false,
        unsealed: false,
      });
      return 'Đã gỡ Ám khí.';
    }
    const id =
      input.id === undefined ? hidden.id || 1 : int(input.id, 1, hiddenRows.length, 'Bậc ám khí');
    const row = hiddenRows.find((hiddenRow) => hiddenRow.id === id);
    // Validate everything before touching the role, so a refused edit changes nothing.
    const progress =
      input.progress === undefined
        ? undefined
        : int(input.progress, 0, row.mastery, 'Độ thuần thục');
    const luck =
      input.luck === undefined
        ? undefined
        : int(input.luck, 0, row.upMaxCnt * weaponState.hidden.LUCK_STEP, 'Điểm may mắn');
    if (input.unsealed === true && row.grade < 7)
      throw new AdminError('Giải phong cần ám khí từ phẩm 7.');
    if (id !== hidden.id) weaponState.grant(role, 'hidden', id);
    if (progress !== undefined) hidden.progress = progress;
    if (luck !== undefined) hidden.luck = luck;
    for (const key of ['use', 'attr', 'unsealed'])
      if (typeof input[key] === 'boolean') hidden[key] = input[key];
    if (row.grade < 7) hidden.unsealed = false;
    weaponState.init(role); // clamps progress and carries a full bar over, like training in-game
    const now = hiddenRows.find((hiddenRow) => hiddenRow.id === hidden.id);
    return `Ám khí → ${now.name} (bậc ${now.id}/${hiddenRows.length}, phẩm ${now.grade}), thuần thục ${hidden.progress}/${now.mastery}${hidden.use ? ', đang dùng' : ''}.`;
  }
  if (input.kind === 'bow') {
    if (input.id === 0) {
      Object.assign(weapons.bow, { id: 0, use: false, lucky: 0 });
      return 'Đã gỡ Cung.';
    }
    const id = int(input.id, 1, bowRows.length, 'Bậc cung');
    if (id !== weapons.bow.id) weaponState.grant(role, 'bow', id);
    return `Cung → ${bowRows.find((bowRow) => bowRow.id === id).name} (bậc ${id}/${bowRows.length}).`;
  }
  if (input.kind === 'dantian') {
    if (typeof input.unlocked !== 'boolean')
      throw new AdminError('Cần chọn mở hoặc khóa Đan Điền.');
    dantianState.init(role).unlocked = input.unlocked;
    return input.unlocked ? 'Đã mở Đan Điền.' : 'Đã khóa Đan Điền (cấp đã luyện được giữ nguyên).';
  }
  throw new AdminError('Loại binh khí không hợp lệ.');
}
function weaponSummary(role) {
  const weapons = weaponState.init(role),
    dantian = dantianState.init(role);
  const hRow = weaponState.table.hidden.find((value) => value.id === weapons.hidden.id),
    bRow = weaponState.table.bow.find((value) => value.id === weapons.bow.id);
  return {
    hidden: {
      id: weapons.hidden.id,
      name: hRow?.name || '',
      grade: hRow?.grade || 0,
      max: weaponState.table.hidden.length,
      progress: weapons.hidden.progress,
      mastery: hRow?.mastery || 0,
      luck: weapons.hidden.luck,
      luckMax: (hRow?.upMaxCnt || 0) * weaponState.hidden.LUCK_STEP,
      use: weapons.hidden.use === true,
      attr: weapons.hidden.attr === true,
      unsealed: weapons.hidden.unsealed === true,
      questDone: weapons.hidden.questDone === true,
      quest: weaponState.QUEST.hidden,
    },
    bow: {
      id: weapons.bow.id,
      name: bRow?.name || '',
      max: weaponState.table.bow.length,
      questDone: weapons.bow.questDone === true,
      quest: weaponState.QUEST.bow,
    },
    dantian: {
      unlocked: dantian.unlocked,
      level: dantian.level,
      questDone: dantian.questDone === true,
      quest: dantianState.QUEST,
    },
  };
}

module.exports = { charGear, seals, equipForge, amulet, amuletSummary, weapon, weaponSummary };
