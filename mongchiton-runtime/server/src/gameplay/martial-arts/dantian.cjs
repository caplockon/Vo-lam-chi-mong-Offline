// Đan Điền — system 2 of the character window's "Mạch / Rèn luyện / Cảnh Giới / Đan điền" tab
// group. Protocol, readers and captured constants: docs/PROTOCOL-DAN-DIEN.md.
//   C 740 open (u8 system, u32 version)   C 742 action (u8 op, i32 value)
//   S 750 config (system 2)   S 754 state   S 758 result
// Balance lives in ../../data/dantian.json; read its "source" field before trusting a number.
const cfg = require('../../../data/martial-arts/dantian.json');
const definitions = require('../../../data/combat/skills.json');

const SYSTEM = 2;
const C_OPEN = 740,
  C_ACT = 742,
  S_CONFIG = 750,
  S_STATE = 754,
  S_RESULT = 758,
  S_NOTICE = 112;
const ACT = { Upgrade: 1, Learn: 2, Book: 3, Panel: 4 };
const STATUS = { Fail: 0, OK: 1, Refused: 2 };

// The three underlined labels of the panel tooltip the skill ids of one group each. The grouping is
// the client's own (chunk-YK442HTZ Tt): tab 1 → môn phái, tab 2 → giang hồ, tabs 3/4/5 → khác.
const group = (...tabs) =>
  definitions
    .filter((definition) => tabs.includes(definition.tab))
    .map((definition) => definition.id);
const schoolSkills = group(1),
  gangsterSkills = group(2),
  otherSkills = group(3, 4, 5);

// skills[i] is carried as { id, level }; everything the config reader wants comes from skills.json so
// the two tables cannot drift. useway is the client's own (mode === 2 ? 2 : 1).
const learnable = cfg.skills.map((skill) => {
  const definition = definitions.find((x) => x.id === skill.id);
  if (!definition) throw Error('dantian skill ' + skill.id + ' missing from skills.json');
  return {
    id: definition.id,
    level: skill.level,
    name: definition.name,
    desc: definition.desc || '',
    icon: definition.icon || 0,
    iconBig: definition.iconBig || definition.icon || 0,
    coolMs: definition.cdOwn || 0,
    useway: definition.mode === 2 ? 2 : 1,
    depParam: definition.depParam || 0,
    depValue: definition.depValue || 0,
  };
});

// The Trưởng Lão side quest in Tương Dương that opens Đan Điền: 510 "Đào Thực Tinh Túy" (level 65,
// accept and hand-in at NPC 1724 in scene 20002), the only level-65 Trưởng Lão quest of the publisher
// catalog. The client's two texts point at it: the guide's "Đan điền: mở sau nhiệm vụ của Trưởng Lão ở
// Tương Dương" and the page's "Hoàn thành nhiệm vụ phụ tuyến cấp 65 có thể tu luyện cấp kế tiếp".
// (The quest id is an inference from those texts; the catalog does not link the two.)
const QUEST = 510;
// What the page shows while S754 unlocked is 0 (chunk-3LTENEVM string 0x1f4, exported to main.js).
const LOCKED_TEXT = 'Hoàn thành nhiệm vụ phụ tuyến cấp 65 có thể tu luyện cấp kế tiếp';

function init(role) {
  role.dantian ||= { level: 0, lucky: 0, learned: 0, nextActionAt: 0 };
  role.dantian.level = Math.max(0, Math.min(cfg.top, role.dantian.level | 0));
  role.dantian.lucky = Math.max(0, role.dantian.lucky | 0);
  role.dantian.learned &= (1 << cfg.top) - 1;
  // Characters that already trained Đan Điền before the quest gate came back keep it.
  if (typeof role.dantian.unlocked !== 'boolean')
    role.dantian.unlocked = role.dantian.level > 0 || role.dantian.learned > 0;
  return role.dantian;
}
// Quest 510 handed in (or found completed at login, once): opens Đan Điền. questDone marks it handled,
// so an admin who locks it again is not overruled at the next login.
function questReward(role) {
  const state = init(role);
  if (state.questDone) return false;
  state.questDone = true;
  state.unlocked = true;
  return true;
}

// [atk, def, crit, dodge, hp, mp, pp] — Đan Điền fills slots 0..4 only.
function add(role) {
  const state = init(role),
    sum = Array(7).fill(0);
  for (const row of cfg.levels.slice(0, state.level)) {
    sum[0] += row.atk;
    sum[1] += row.def;
    sum[2] += row.crit;
    sum[3] += row.dodge;
    sum[4] += row.hp;
  }
  return sum;
}

// "+N tầng" for môn phái / giang hồ / khác võ học. A skill-level bonus, not a stat: the skill
// runtime reads it, stats() does not.
function tiers(role) {
  const state = init(role),
    out = { school: 0, gangster: 0, others: 0 };
  for (const row of cfg.levels.slice(0, state.level)) {
    out.school += row.school;
    out.gangster += row.gangster;
    out.others += row.others;
  }
  return out;
}

const learned = (progress, i) => (progress.learned & (1 << i)) !== 0;

module.exports = function createDantian({
  send,
  save,
  onChange,
  learnSkill = () => {},
  random = Math.random,
  now = Date.now,
}) {
  function config(ws) {
    send(ws, S_CONFIG, (writer) => {
      writer.u8(SYSTEM).u32(cfg.version).u8(cfg.top);
      for (const row of cfg.levels) {
        writer
          .u8(row.id)
          .str(row.name)
          .u8(row.maxSkill)
          .i32(row.atk)
          .i32(row.def)
          .i32(row.crit)
          .i32(row.dodge)
          .i32(row.hp)
          .u8(row.school)
          .u8(row.gangster)
          .u8(row.others)
          .str(row.itemName)
          .i32(row.itemId)
          .i32(row.itemCount)
          .u16(row.rate)
          .i32(row.luckyMin)
          .i32(row.luckyMax);
        for (const list of [schoolSkills, gangsterSkills, otherSkills]) {
          writer.u8(list.length);
          for (const id of list) writer.i32(id);
        }
      }
      writer.u8(learnable.length);
      for (const skill of learnable)
        writer
          .i32(skill.id)
          .str(skill.name)
          .str(skill.desc)
          .i32(skill.icon)
          .i32(skill.iconBig)
          .i32(skill.coolMs)
          .u8(skill.useway)
          .u8(skill.depParam)
          .i32(skill.depValue);
      writer.i32(cfg.itemPill).i32(cfg.itemAdvanced).u8(cfg.items.length);
      for (const item of cfg.items) writer.i32(item.id).str(item.name).i32(item.icon);
    });
  }

  // `open` stays 1 (the tab itself exists); `unlocked` follows quest 510. While it is 0 the page hides
  // the qi movie and prints LOCKED_TEXT, and the Võ Học Đơn window lists no skill. See the protocol doc.
  function state(ws) {
    const role = ws.role,
      state = init(role);
    send(ws, S_STATE, (writer) =>
      writer
        .u8(1)
        .u8(state.unlocked ? 1 : 0)
        .u8(state.level)
        .i32(state.lucky)
        .u8(state.learned)
        // Qi swirls: res/data/mc/dantian/<party>/<level>.swf. The spouse's pair needs the marriage
        // module, which is not wired in, so they stay hidden.
        .u8(state.level > 0 ? role.party || 0 : 0)
        .u8(0)
        .u8(0),
    );
  }

  function result(ws, act, status, first = 0, second = 0) {
    send(ws, S_RESULT, (writer) => writer.u8(SYSTEM).u8(act).u8(status).i32(first).i32(second));
  }

  // Refusal texts come from the client where it has one (LOCKED_TEXT), else from the closest original
  // source, Võ Lâm Chi Mệnh's notice table (resolved-data/volamcm-licensed/raw/bdb3a6e6/assets/
  // notice-table.json, id in brackets). LOCAL marks a text with no original counterpart; a refusal with
  // no text (throttle, malformed op) only gets the result packet.
  function refuse(ws, act, text) {
    if (text) send(ws, S_NOTICE, (writer) => writer.u8(1).str(text));
    result(ws, act, STATUS.Refused);
    state(ws);
    return true;
  }

  // Same shape as meridian.cjs: count first, then spend, so a partial deduction is impossible.
  function consume(role, items) {
    const need = new Map();
    for (const [id, count] of items) if (count > 0) need.set(id, (need.get(id) || 0) + count);
    const slots = role.inventory?.slots || [];
    for (const [id, count] of need)
      if (
        slots.filter((item) => item.id === id).reduce((total, item) => total + item.count, 0) <
        count
      )
        return (
          'Số lượng [' +
          (cfg.items.find((item) => item.id === id)?.name || 'vật phẩm') +
          '] của bạn không đủ'
        ); // notice-table [68]
    for (const [id, count] of need) {
      let left = count;
      for (const item of slots)
        if (item.id === id) {
          const taken = Math.min(left, item.count);
          item.count -= taken;
          left -= taken;
        }
    }
    if (role.inventory) role.inventory.slots = slots.filter((item) => item.count > 0);
    return null;
  }

  function changed(ws) {
    save();
    state(ws);
    onChange(ws);
  }

  function upgrade(ws, progress) {
    const role = ws.role;
    if (progress.level >= cfg.top)
      return refuse(ws, ACT.Upgrade, 'Cấp Đan Điền đã đạt cấp cao nhất, không cần nâng cấp tiếp'); // [1754]
    if ((role.level || 0) < cfg.minLevel)
      // LOCAL text
      return refuse(
        ws,
        ACT.Upgrade,
        'Cần đạt cấp ' + cfg.minLevel + ' mới tu luyện được Đan Điền.',
      );
    const row = cfg.levels[progress.level];
    const error = consume(role, [[row.itemId, row.itemCount]]);
    if (error) return refuse(ws, ACT.Upgrade, error);
    progress.nextActionAt = now() + 500;
    const chance = Math.min(
      10000,
      row.rate + Math.floor((progress.lucky * (10000 - row.rate)) / row.luckyMax),
    );
    if (progress.lucky >= row.luckyMax || random() * 10000 < chance) {
      progress.level++;
      progress.lucky = 0;
      result(ws, ACT.Upgrade, STATUS.OK, progress.level);
    } else {
      progress.lucky = Math.min(row.luckyMax, progress.lucky + cfg.luckyPerFail);
      result(ws, ACT.Upgrade, STATUS.Fail, progress.level, progress.lucky);
    }
    changed(ws);
    return true;
  }

  function learn(ws, progress, skillId) {
    const role = ws.role,
      i = learnable.findIndex((skill) => skill.id === skillId);
    if (i < 0) return refuse(ws, ACT.Learn, null);
    const skill = learnable[i];
    if (learned(progress, i)) return refuse(ws, ACT.Learn, 'Đã học võ học này rồi.'); // LOCAL text
    if (progress.level < skill.level)
      return refuse(
        ws,
        ACT.Learn,
        'Cấp Đan Điền quá thấp không thể học võ công này, hãy tăng cấp trước', // [1479]
      );
    const needLevel = definitions.find((definition) => definition.id === skillId)?.needLevel || 0;
    if ((role.level || 0) < needLevel)
      // LOCAL text
      return refuse(ws, ACT.Learn, 'Cần đạt cấp ' + needLevel + ' mới học được võ học này.');
    const error = consume(role, [[cfg.itemPill, 1]]);
    if (error) return refuse(ws, ACT.Learn, error);
    progress.learned |= 1 << i;
    learnSkill(ws, skill.id);
    progress.nextActionAt = now() + 500;
    result(ws, ACT.Learn, STATUS.OK, skill.id);
    changed(ws);
    return true;
  }

  function handle(ws, id, body) {
    if (id === C_OPEN) {
      if (body.length !== 5) throw Error('dantian open length');
      if (body[0] !== SYSTEM) return false;
      init(ws.role);
      config(ws);
      state(ws);
      return true;
    }
    if (id !== C_ACT) return false;
    if (body.length !== 5) throw Error('dantian action length');
    if (!ws.ready) return true;
    const playerState = init(ws.role),
      act = body[0],
      value = body.readInt32BE(1);
    if (act === ACT.Panel) {
      state(ws);
      return true;
    }
    if (now() < playerState.nextActionAt) return refuse(ws, act, null);
    if (!playerState.unlocked) return refuse(ws, act, LOCKED_TEXT);
    if (act === ACT.Upgrade) return upgrade(ws, playerState);
    if (act === ACT.Learn) return learn(ws, playerState, value);
    // `Book` is declared in the client's action enum but never sent by this build; learning always
    // costs one Đan Điền Võ Học Đơn and no bí kíp.
    return refuse(ws, act, null);
  }

  return {
    init,
    add,
    tiers,
    handle,
    state,
    config,
    skills: () => learnable.map((skill) => ({ ...skill })),
    // tasks.cjs onComplete: quest 510 opens Đan Điền.
    questDone(ws, taskId) {
      if (taskId !== QUEST || !questReward(ws.role)) return false;
      save();
      state(ws);
      return true;
    },
    login(ws) {
      if (ws.role.tasks?.completed?.[QUEST] && questReward(ws.role)) save();
      state(ws);
    },
  };
};
module.exports.init = init;
module.exports.QUEST = QUEST;
module.exports.LOCKED_TEXT = LOCKED_TEXT;
module.exports.add = add;
module.exports.tiers = tiers;
module.exports.learnable = learnable;
module.exports.groups = { schoolSkills, gangsterSkills, otherSkills };
module.exports.packets = {
  SYSTEM,
  C_OPEN,
  C_ACT,
  S_CONFIG,
  S_STATE,
  S_RESULT,
  ACT,
  STATUS,
  sizes: { [C_OPEN]: 5, [C_ACT]: 5 },
};
