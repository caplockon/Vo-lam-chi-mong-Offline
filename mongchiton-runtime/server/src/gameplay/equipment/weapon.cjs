// Binh khí: Ám khí (780), Cung + tên (784), Ống Tiêu (788).
// Opcodes come from the store methods in main.js; body layouts from the reader functions in
// chunk-X7RXBXQZ (xe/be/ve/Te/ke/ye/Oe/Be/Ae/Se/Ie/_e/Nt/Et), build 7c1bebf98598.
// Balance rows are read from resolved-data/client-data/weapon.json, never invented.
// See docs/PROTOCOL-BINH-KHI.md for the recovered wire format and the local-formula notes.
const {
  table,
  ITEM,
  NEED_LEVEL,
  QUEST,
  ACTION_MS,
  HIDDEN_TOO_LOW,
  HIDDEN_LUCK_STEP,
  HIDDEN_NOTICE,
  BOW_NOTICE,
  HIDDEN_BUFF_RULES,
  BAG_IDS,
} = require('./weapon/tables.cjs');
const { init, grantPart, questReward, buffSpec, bonuses } = require('./weapon/state.cjs');

const { bagCount } = require('./weapon/payment.cjs');
const {
  luckRules,
  hiddenRoll,
  hiddenRow,
  gradeLast,
  hiddenNextRow,
  hiddenNeedsUpgrade,
  addHiddenProgress,
  hiddenDamage,
} = require('./weapon/progress.cjs');
const { createWeaponPackets } = require('./weapon/packets.cjs');
const { createHiddenWeapon } = require('./weapon/hidden-weapon.cjs');
const { createBow } = require('./weapon/bow.cjs');
const { createFlute } = require('./weapon/flute.cjs');
const { createWeaponShots } = require('./weapon/shots.cjs');

module.exports = function createWeapon({
  send,
  save,
  onChange = () => {},
  inventory,
  world,
  roleById,
  // The inspected character's stats, for S783's atk (the inspect page renders At(atk, coef)).
  statsOf = () => ({ atk: 0 }),
  random = Math.random,
  now = Date.now,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));

  function features(ws) {
    send(ws, 795, (writer) => writer.u8(1).u8(1).u8(1));
  }
  function bag(ws) {
    send(ws, 794, (writer) => {
      writer.u8(BAG_IDS.length);
      for (const id of BAG_IDS) writer.i32(id).i32(bagCount(ws.role, id));
    });
  }
  const {
    hiddenState,
    hiddenResult,
    bowState,
    bowResult,
    xiaoState,
    xiaoResult,
    hiddenView,
    bowView,
    xiaoView,
  } = createWeaponPackets({ send, statsOf, now });

  function changed(ws) {
    save();
    bag(ws);
    inventory?.snapshot(ws);
    onChange(ws);
  }
  function throttled(part) {
    if (now() < part.nextActionAt) return true;
    part.nextActionAt = now() + ACTION_MS;
    return false;
  }
  function levelOk(ws, kind) {
    return (ws.role.level || 1) >= NEED_LEVEL[kind];
  }
  // The flute's refusal is the client's own xiaoLow (chunk-X7RXBXQZ); the bow has no such text.
  const tooLow = (kind) =>
    kind === 'xiao'
      ? 'Cấp ngài chưa đủ ' + NEED_LEVEL.xiao + ', không thể dùng chức năng này'
      : 'Cần đạt cấp ' + NEED_LEVEL[kind] + ' mới dùng được tính năng này.';
  const { hidden } = createHiddenWeapon({
    roleById,
    random,
    notice,
    bag,
    hiddenState,
    hiddenResult,
    hiddenView,
    changed,
    throttled,
    levelOk,
  });
  const { bow } = createBow({
    inventory,
    roleById,
    random,
    notice,
    bag,
    bowState,
    bowResult,
    bowView,
    changed,
    throttled,
    levelOk,
    tooLow,
  });
  const { xiao } = createFlute({
    roleById,
    random,
    notice,
    bag,
    xiaoState,
    xiaoResult,
    xiaoView,
    changed,
    throttled,
    levelOk,
    tooLow,
  });
  const { fire, counted, bowFire } = createWeaponShots({
    send,
    save,
    world,
    random,
    now,
    notice,
    hiddenState,
    levelOk,
  });

  // Quest 508 / 509 handed in (tasks.cjs onComplete): the first ám khí / bow. The original's only
  // message for it is notice [70] "[$0] đã tu luyện ám khí thành công, sử dụng được [$1]".
  function questDone(ws, taskId) {
    const kind = Object.keys(QUEST).find((key) => QUEST[key] === taskId);
    if (!kind || !questReward(ws.role, kind)) return false;
    save();
    state(ws);
    if (kind === 'hidden')
      notice(ws, HIDDEN_NOTICE.acquired(ws.role.name || '', hiddenRow(init(ws.role)).name));
    return true;
  }
  // Login: a quest completed before this server rewarded it (or marked done by an admin) still pays.
  function reconcile(role) {
    let changedAny = false;
    for (const [kind, id] of Object.entries(QUEST))
      if (role.tasks?.completed?.[id] && !init(role)[kind].questDone) {
        questReward(role, kind);
        changedAny = true;
      }
    if (changedAny) save();
  }

  function state(ws) {
    features(ws);
    bag(ws);
    hiddenState(ws);
    bowState(ws);
    xiaoState(ws);
  }

  return {
    init,
    bonuses,
    fire,
    counted,
    bowFire,
    grant: grantPart,
    state,
    questDone,
    login(ws) {
      reconcile(ws.role);
      state(ws);
    },
    // Using a cung or ống tiêu item is how a player gets a better one. The first bow comes only from
    // quest 509 (D1), so a bow item only upgrades a bow already owned; ám khí only comes from quest 508.
    // Both kinds keep the panel's level gate. A refusal leaves the item in the bag.
    use(ws, item) {
      const bowDef = table.bow.find((row) => row.itemId === item.id);
      const xiaoDef = table.dongxiao.find((row) => row.itemId === item.id);
      if (!bowDef && !xiaoDef) return false;
      const state = init(ws.role);
      const kind = bowDef ? 'bow' : 'xiao',
        def = bowDef || xiaoDef;
      if (!levelOk(ws, kind)) {
        notice(ws, tooLow(kind));
        return true;
      }
      if (kind === 'bow' && !state.bow.id) {
        notice(ws, BOW_NOTICE.none);
        return true;
      }
      if (state[kind].id >= def.id) {
        notice(ws, 'Binh khí hiện tại đã tốt hơn vật phẩm này.'); // LOCAL: no original text
        return true;
      }
      item.count--;
      grantPart(ws.role, kind, def.id);
      if (kind === 'bow') bowState(ws);
      else xiaoState(ws);
      changed(ws);
      notice(ws, BOW_NOTICE.received(def.name));
      return true;
    },
    handle(ws, id, body) {
      if (id !== 780 && id !== 784 && id !== 788) return false;
      if (!body.length) throw Error('weapon packet length');
      if (!ws.ready) return true;
      if (id === 780) return hidden(ws, body);
      if (id === 784) return bow(ws, body);
      return xiao(ws, body);
    },
  };
};
module.exports.init = init;
module.exports.bonuses = bonuses;
module.exports.table = table;
module.exports.ITEM = ITEM;
module.exports.NEED_LEVEL = NEED_LEVEL;
module.exports.luckRules = luckRules;
module.exports.grant = grantPart;
module.exports.QUEST = QUEST;
module.exports.BOW_NOTICE = BOW_NOTICE;
module.exports.hidden = Object.freeze({
  gradeLast,
  hiddenNextRow,
  addProgress: addHiddenProgress,
  roll: hiddenRoll,
  damage: hiddenDamage,
  needsUpgrade: hiddenNeedsUpgrade,
  LUCK_STEP: HIDDEN_LUCK_STEP,
  NOTICE: HIDDEN_NOTICE,
  TOO_LOW: HIDDEN_TOO_LOW,
  BUFF_RULES: HIDDEN_BUFF_RULES,
  buffSpec,
});
