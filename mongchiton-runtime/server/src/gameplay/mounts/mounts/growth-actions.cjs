// Raising a mount: practice, apt, savvy, pills, dreams and skins.
const { growth, models, init, tier, model } = require('./records.cjs');

const QUALITY_NAMES = ['', 'Thường', 'Tốt', 'Hiếm', 'Thần', 'Truyền thuyết'];

// Tabs 3-6 raise the four potentials: Công kích, Phòng thủ, Thân pháp, Sức khỏe.
const POT_NAMES = ['công kích', 'phòng thủ', 'thân pháp', 'sức khỏe'];
const isPotTab = (tab) => tab >= 3 && tab <= 6;
// Pills one attempt of a tab costs: the Luyện cốt step's (7), the quality step's (1), else one.
function pillsFor(tab, advance, upgrade) {
  if (tab === 7) return advance.pills;
  if (tab === 2) return growth.rules.savvyUpgrade.pills;
  if (isPotTab(tab)) return growth.rules.potUpgrade.pills;
  return tab === 1 ? upgrade.pills : 1;
}
// Rate the panel shows: the step's base rate (blessing and lucky stones are added by the roll and,
// for stones, by the client itself).
function shownRate(tab, mount, advance, upgrade) {
  if (tab === 7) return advance.rate;
  if (tab === 1) return upgrade.rate;
  if (isPotTab(tab)) return growth.potUpgradeRate();
  return tab === 2 ? growth.savvyUpgradeRate(mount.savvy) : growth.FULL_RATE;
}

function createMountGrowth({ send, inventory, now, notice, info, changed, random = Math.random }) {
  function practice(ws, mount, tab) {
    const rules = growth.rules,
      advance = growth.advanceOf(mount.horseId),
      next = advance?.next,
      upgrade = growth.qualityUpgradeOf(mount.horseId),
      item = rules.materials[tab];
    if (
      !item ||
      (tab === 7 && !next) ||
      (tab === 1 && !upgrade) ||
      (tab === 9 && ![12612, 12662].includes(mount.horseId))
    ) {
      send(ws, 1351, (writer) =>
        writer.i32(mount.id).u8(tab).u8(0).str('Thú chưa đủ điều kiện nâng cấp mục này.'),
      );
      return;
    }
    send(ws, 1351, (writer) => {
      writer.i32(mount.id).u8(tab).u8(1);
      if (tab === 9) {
        writer
          .u8(mount.spirit)
          .i32(1)
          .i32(100)
          .u8(rules.spiritStep)
          .i32(mount.made)
          .u8(mount.spirit === 100 && now() >= (mount.craftAt || 0) ? 1 : 0);
        return;
      }
      writer.i32(item).i16(pillsFor(tab, advance, upgrade));
      if (tab === 7)
        writer
          .i32(next)
          .str(models[next][0])
          .i32(models[next][1])
          .u16(1)
          .i16(mount.lucky || 0)
          .i16(advance.blessMax);
      else if (tab === 1) {
        writer.u8(upgrade.tier);
        for (let i = 0; i < 4; i++) writer.i32(mount.pots[i]).i32(growth.potCaps(mount)[i]);
      } else if (tab === 2) writer.i32(rules.maxSavvy);
      else if (tab === 3 || tab === 4) writer.f64(Math.max(...growth.potCaps(mount)));
      else if (tab === 5) writer.f64(0).f64(rules.maxPot);
      else if (tab === 6)
        writer
          .f64(Math.max(...growth.potCaps(mount)))
          .f64(rules.maxPot)
          .f64(0);
      writer.i32(rules.practiceCopper).i16(shownRate(tab, mount, advance, upgrade));
    });
  }
  function growthAction(ws, mount, tab, extra) {
    const rules = growth.rules;
    if (
      !rules.materials[tab] ||
      extra < 0 ||
      extra > 10 ||
      (tab === 9 && extra > 1) ||
      (tab === 7 && extra > 1)
    )
      return 'Tham số nâng cấp không hợp lệ.';
    const advance = growth.advanceOf(mount.horseId),
      next = advance?.next,
      upgrade = growth.qualityUpgradeOf(mount.horseId);
    if (
      (tab === 7 && !next) ||
      (tab === 1 && !upgrade) ||
      (tab === 2 && mount.savvy >= rules.maxSavvy) ||
      (isPotTab(tab) && mount.pots[tab - 3] >= growth.potCaps(mount)[tab - 3])
    )
      return 'Thuộc tính đã đạt giới hạn.';
    if (
      tab === 9 &&
      (![12612, 12662].includes(mount.horseId) || (mount.spirit >= 100 && extra === 0))
    )
      return 'Chưa đủ điều kiện thông linh.';
    if (tab === 9 && extra === 1) {
      if (mount.spirit < 100 || now() < (mount.craftAt || 0)) return 'Chưa thể chế tạo Long Đan.';
      const copy = structuredClone(ws.role);
      if (!inventory.grant(copy, rules.spiritCraftItem, 1))
        return 'Túi đã đầy hoặc chưa có định nghĩa Long Đan.';
      ws.role.inventory = copy.inventory;
      mount.made++;
      mount.craftAt = now() + rules.spiritCraftMs;
      return;
    }
    const err = growth.pay(ws.role, rules.practiceCopper, [
      [rules.materials[tab], pillsFor(tab, advance, upgrade)],
      ...(tab === 7 && extra ? [[rules.advanceCharm, 1]] : []),
      ...(tab >= 1 && tab <= 6 && extra ? [[rules.luckyItem, extra]] : []),
    ]);
    if (err) return err;
    if (tab === 7 && !growth.advanceSucceeds(advance, mount.lucky, random)) {
      const before = mount.lucky || 0;
      mount.lucky = growth.blessAfterFailure(advance, before, random);
      return { failed: `Thăng cấp thất bại, điểm chúc phúc +${mount.lucky - before}` };
    }
    if (tab === 1) {
      if (random() * growth.FULL_RATE >= growth.qualityUpgradeRate(upgrade, extra))
        return { failed: 'Tăng phẩm chất thất bại.' };
      mount.horseId = upgrade.next;
      init(ws.role).skins = { ...init(ws.role).skins, [upgrade.next]: true };
      return { ok: true, text: `Tăng phẩm chất thành công: ${model(mount).name}.` };
    } else if (tab === 2) return raiseSavvy(mount, extra);
    else if (isPotTab(tab)) return raisePot(mount, tab - 3, extra);
    else if (tab === 7) {
      const state = init(ws.role);
      state.skins ||= {};
      state.skins[mount.horseId] = true;
      mount.horseId = next;
      mount.lucky = 0;
      const losses = extra ? [] : unprotectedAdvance(mount);
      state.skins[mount.horseId] = true;
      return { ok: true, text: advanceMessage(mount, losses) };
    } else if (tab === 9) mount.spirit = Math.min(100, mount.spirit + rules.spiritStep);
  }

  // Tăng công kích / phòng thủ / thân pháp / sức khỏe: roll the rate; a success adds a random
  // amount in potUpgrade.gain to that potential, up to its maximum.
  function raisePot(mount, i, lucky) {
    const name = POT_NAMES[i];
    if (random() * growth.FULL_RATE >= growth.potUpgradeRate(lucky))
      return { failed: `Tăng ${name} thất bại.` };
    const [min, max] = growth.rules.potUpgrade.gain,
      cap = growth.potCaps(mount)[i],
      before = mount.pots[i];
    mount.pots[i] = Math.min(cap, before + min + Math.floor(random() * (max - min + 1)));
    return {
      ok: true,
      text: `Tăng ${name} thành công: +${mount.pots[i] - before} (${mount.pots[i]}/${cap}).`,
    };
  }

  // Tăng ngộ tính: roll the band's rate; a success adds a random amount in rules.gain (up to
  // maxSavvy) and, above skillFrom, may teach a skill.
  function raiseSavvy(mount, lucky) {
    const rules = growth.rules.savvyUpgrade;
    if (random() * growth.FULL_RATE >= growth.savvyUpgradeRate(mount.savvy, lucky))
      return { failed: 'Tăng ngộ tính thất bại.' };
    const [min, max] = rules.gain,
      before = mount.savvy;
    mount.savvy = Math.min(
      growth.rules.maxSavvy,
      before + min + Math.floor(random() * (max - min + 1)),
    );
    const done = `Tăng ngộ tính thành công: +${mount.savvy - before} (${mount.savvy}).`;
    const learnable = [...supportedSkills].filter((id) => !mount.skills.includes(id));
    if (
      mount.savvy <= rules.skillFrom ||
      !learnable.length ||
      random() * growth.FULL_RATE >= growth.skillLearnChance(mount.skills.length)
    )
      return { ok: true, text: done };
    const skill = learnable[Math.floor(random() * learnable.length)];
    mount.skills = [...mount.skills, skill];
    const name = skillDefs.get(skill)?.name || skill;
    return { ok: true, text: `${done} Lãnh ngộ kỹ năng mới: ${name}!` };
  }

  // A success without Tiến Cấp Phù: each risk in rules.advanceRisk is rolled on its own and the
  // mount (already the next species) loses what it rolled. Returns what was lost, for the message.
  function unprotectedAdvance(mount) {
    const risk = growth.rules.advanceRisk,
      losses = [];
    if (mount.grade > 1 && random() < risk.levelReset) {
      mount.grade = 1;
      mount.exp = 0;
      losses.push('cấp về 1');
    }
    const tier = growth.qualityTier(mount.horseId);
    if (tier > 1 && random() < risk.qualityDrop) {
      const lower = 1 + Math.floor(random() * (tier - 1)),
        dropped = mount.horseId - (tier - lower) * 10;
      if (models[dropped]) {
        mount.horseId = dropped;
        losses.push(`phẩm chất giảm còn ${QUALITY_NAMES[lower]}`);
      }
    }
    const kept = mount.skills.filter(() => random() >= risk.skillLoss);
    if (kept.length < mount.skills.length) {
      losses.push(`mất ${mount.skills.length - kept.length} kỹ năng`);
      mount.skills = kept;
    }
    if (random() < risk.savvyReroll) {
      const before = mount.savvy;
      mount.savvy = 1 + Math.floor(random() * growth.rules.maxSavvy);
      if (mount.savvy !== before) losses.push(`ngộ tính ${before} → ${mount.savvy}`);
    }
    return losses;
  }
  function advanceMessage(mount, losses) {
    const done = `Thăng cấp thành công: ${model(mount).name}.`;
    return losses.length ? `${done} Không dùng Tiến Cấp Phù: ${losses.join(', ')}.` : done;
  }

  const skillDefs = new Map(
    require('../../../../data/mounts/mount-skills.json').map((definition) => [
      definition.id,
      definition,
    ]),
  );
  const supportedSkills = new Set([
    54001, 54002, 54003, 54004, 54005, 54006, 54007, 54008, 54009, 55001, 55002, 55003, 55004,
    55005, 55006, 55007,
  ]);
  function dan(ws, mount, kind) {
    const definition = model(mount);
    send(ws, 1772, (writer) => {
      writer
        .u8(kind)
        .i32(mount.id)
        .i32(mount.horseId)
        .str(definition.name)
        .i32(mount.icon || definition.avatar)
        .u8(init(ws.role).rideId === mount.id ? 1 : init(ws.role).fightId === mount.id ? 2 : 0)
        .u8(tier(mount))
        .u16(mount.grade)
        .i32(mount.dream)
        .i32(mount.dreamSavvy || 0)
        .i32(mount.dreamSkill || 0)
        .i32(mount.dreamPot || 0)
        .i32(mount.dreamPills || 0)
        .u8(0);
      if (kind === 1) {
        writer.u8(mount.skills.length);
        for (const id of mount.skills) writer.i32(id);
      } else if (kind === 2) {
        for (let i = 0; i < 4; i++)
          writer.i32(mount.pots[i]).i32(0).i32(growth.potCaps(mount)[i]).i32(mount.extra[i]).i32(5);
      } else if (kind === 3) {
        const vals = growth.values(mount);
        for (const value of vals) writer.i32(value);
        writer.i32(mount.dream < growth.rules.maxDream ? 1 : 0);
        for (const value of vals) writer.i32(value + Math.max(1, Math.floor(value / 100)));
      }
    });
  }
  function pill(ws, id, body) {
    const sizes = { 1762: 5, 1763: 16, 1764: 9, 1765: 4 };
    if (body.length !== sizes[id]) throw Error('mount pill length');
    if (!ws.ready) return true;
    const state = init(ws.role),
      mid = body.readInt32BE(id === 1762 ? 1 : 0),
      mount = state.list.find((value) => value.id === mid);
    if (!mount) return true;
    if (id === 1762) {
      if ([1, 2, 3].includes(body[0])) dan(ws, mount, body[0]);
      return true;
    }
    if (now() < (state.nextActionAt || 0)) return true;
    state.nextActionAt = now() + growth.rules.actionDelayMs;
    let err,
      kind = id === 1763 ? 1 : id === 1764 ? 2 : 3;
    if (id === 1763) {
      const old = body.readInt32BE(4),
        next = body.readInt32BE(8);
      if (
        body.readInt32BE(12) !== 1218 ||
        !mount.skills.includes(old) ||
        mount.skills.includes(next) ||
        !supportedSkills.has(next)
      )
        err = 'Kỹ năng thay thế không hợp lệ.';
      else {
        err = growth.pay(ws.role, 0, [[1218, 1]]);
        if (!err) mount.skills[mount.skills.indexOf(old)] = next;
      }
    }
    if (id === 1764) {
      const i = body[8] - 1;
      if (body.readInt32BE(4) !== 1224 || i < 0 || i > 3 || mount.extra[i] >= 1000)
        err = 'Tiềm năng không hợp lệ hoặc đã tối đa.';
      else {
        err = growth.pay(ws.role, 0, [[1224, 1]]);
        if (!err) mount.extra[i] = Math.min(1000, mount.extra[i] + 5);
      }
    }
    if (id === 1765) {
      if (mount.horseId < 12511 || mount.dream >= growth.rules.maxDream)
        err = 'Mộng Huyễn Đơn cần thú từ Sư Tử trở lên và chưa đạt tối đa.';
      else {
        err = growth.pay(ws.role, 0, [[9120, 1]]);
        if (!err) {
          mount.dream++;
          mount.dreamPills = (mount.dreamPills || 0) + 1;
        }
      }
    }
    if (err) notice(ws, err);
    else {
      changed(ws);
      info(ws, mount);
      send(ws, 1773, (writer) => writer.u8(kind).i32(mount.id));
    }
    dan(ws, mount, kind);
    return true;
  }
  function illusion(ws, act, id) {
    const state = init(ws.role);
    state.skins ||= {};
    for (const mount of state.list) state.skins[mount.horseId] = true;
    if (act !== 0) {
      if (act > 4 || act < 1) return;
      if (act <= 2 && !state.skins[id]) return;
      state[act === 1 || act === 3 ? 'rideSkin' : 'fightSkin'] = act <= 2 ? id : 0;
      changed(ws);
    }
    send(ws, 2530, (writer) => {
      const ids = Object.keys(state.skins)
        .map(Number)
        .filter((id) => models[id]);
      writer
        .i32(state.rideSkin || 0)
        .i32(state.fightSkin || 0)
        .u8(ids.length);
      for (const id of ids) {
        const model = models[id];
        writer.i32(id).i32(id).str(model[0]).i32(model[1]).u8(0).f64(0).i32(0).i32(0).i32(0).i32(0);
      }
      writer.u8(act === 0 ? 1 : 0);
    });
  }

  return { practice, growthAction, pill, illusion };
}

module.exports = { createMountGrowth };
