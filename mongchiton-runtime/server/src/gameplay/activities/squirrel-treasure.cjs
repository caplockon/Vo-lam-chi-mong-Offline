// Sóc Báu / Tầm bảo (寻宝鼠): what using Thông Lam / Thông Lục / Thông Tím (3100 / 3200 / 3300) does.
//
// Read out of the original client (client-readable activities/squirrel-treasure.js, the `twitchgift`
// store in main/087-src.js, readers in activities/treasure-window-frame.js), all big-endian:
//   S1308 i32 item           opens the panel ("Nhấp đôi để mở giao diện tầm bảo")
//   S1305 i32 gold nut       opens a Thông Vàng (3011-3015) panel: same rounds, its own 16 prizes
//                            (squirrel-prizes.cjs), no friendship
//   C1108 i32 nut           "Hiện bảo vật": give the squirrel one nut, show the 16 prizes
//   S1300 u8 panel, u8 state (0 new, 1 unclaimed, 2 resume), u8 n, n x award, award hit, i32 box
//         award = i32 id, i32 pos, u8 quality, i16 count, u8 hot, u8 stars, u8 n x (u8 type, i32 val), u8 bind
//   C1110 i32 nut, u8 0      "Nhận bảo": take the prize the light stopped on
//   S1303 i32 nut            next round (the panel resets and counts the nuts again)
//   C1112                    the panel closed
//   S1306 i32 nut            "your last prize was not taken" reminder; its button sends C1110
//   C1113                    friendship request;  S1304 i32 points, u8 n, n x i16 claimable
//   C1114                    claim the gold nuts the friendship has reached
// The client spins the light on its own; the server decides the prize when the nut is given (the hit
// record of S1300), so closing the panel cannot reroll it.
//
// Sourced from the client: friendship +1/+2/+3 per Thông Lam/Lục/Tím, the five gold-nut thresholds
// 100/300/600/1000/1500, the daily reset of the friendship, the panel texts. What each nut holds is
// squirrel-prizes.cjs. LOCAL: the odds of the draw below and the refusal texts.
const { defById } = require('../items/inventory/catalog.cjs');
const { dayKey } = require('../rewards/welfare/calendar.cjs');
const { isPrizeNut, nutPrizes } = require('../../catalog/squirrel-prizes.cjs');
const {
  THONG_LAM,
  THONG_LUC,
  THONG_TIM,
  THONG_VANG_KINH_NGHIEM,
  THONG_VANG_CHAN_KHI,
  THONG_VANG_BI_KIP,
  THONG_VANG_DA_QUY,
  THONG_VANG_DAY_SAO,
} = require('../../catalog/item-ids.cjs').ITEM;

const C_SHOW = 1108,
  C_RECEIVE = 1110,
  C_CHECK = 1112,
  C_FRIEND = 1113,
  C_CLAIM = 1114;
const S_ITEMS = 1300,
  S_NEXT = 1303,
  S_FRIEND = 1304,
  S_LEAD = 1306,
  S_OPEN_GOLD = 1305,
  S_OPEN = 1308,
  NOTICE = 112,
  GAIN = 244;

// How much likelier one non-gear prize is to be drawn than one gear prize (LOCAL).
const LOCAL_CONSUMABLE_WEIGHT = 4;

// The squirrel's nuts and their friendship (client: "Mỗi viên tăng độ hảo hữu +1/+2/+3").
const FRIENDSHIP = Object.freeze({ [THONG_LAM]: 1, [THONG_LUC]: 2, [THONG_TIM]: 3 });
// Gold nuts by threshold (client `ot`: 100 kinh nghiệm, 300 chân khí, 600 bí kíp, 1000 đá quý, 1500 đầy sao).
const GOLD_NUTS = Object.freeze([
  { points: 100, id: THONG_VANG_KINH_NGHIEM },
  { points: 300, id: THONG_VANG_CHAN_KHI },
  { points: 600, id: THONG_VANG_BI_KIP },
  { points: 1000, id: THONG_VANG_DA_QUY },
  { points: 1500, id: THONG_VANG_DAY_SAO },
]);
const MAX_POINTS = 1500;

const isNut = (id) => Object.hasOwn(FRIENDSHIP, id);
const isGoldNut = (id) => GOLD_NUTS.some((gold) => gold.id === id);

// One prize, a gear piece LOCAL_CONSUMABLE_WEIGHT times rarer than a consumable.
function draw(list, random = Math.random) {
  const weight = (prize) => (prize.stars ? 1 : LOCAL_CONSUMABLE_WEIGHT);
  let roll = random() * list.reduce((total, prize) => total + weight(prize), 0);
  for (const prize of list) {
    roll -= weight(prize);
    if (roll < 0) return prize;
  }
  return list[list.length - 1];
}

function writeAward(writer, award) {
  const opts = award?.opts || [];
  writer
    .i32(award?.id || 0)
    .i32(award?.pos || 0)
    .u8(award?.quality || 0)
    .i16(award?.count || 0)
    .u8(award?.hot ? 1 : 0)
    .u8(award?.stars?.length || 0)
    .u8(opts.length);
  for (const option of opts) writer.u8(option.type).i32(option.val);
  writer.u8(0);
}

// The bag record of a prize: what inventory.receive stores.
function bagItem(prize) {
  if (!prize.stars) return { id: prize.id, count: prize.count };
  const { id, count, quality, stars, opts, dur, durMax } = prize;
  return { id, count, quality, stars, opts, dur, durMax };
}

module.exports = function createSquirrelTreasure({
  send,
  save,
  inventory,
  random = Math.random,
  now = Date.now,
}) {
  const notice = (ws, text) => send(ws, NOTICE, (writer) => writer.u8(1).str(text));
  const owned = (role, id) =>
    (role.inventory?.slots || [])
      .filter((item) => item.slot >= 100 && item.id === id)
      .reduce((total, item) => total + item.count, 0);

  // Per-character state: the drawn round still waiting to be taken, and today's friendship.
  function state(role) {
    const today = dayKey(now());
    const saved = role.squirrel || {};
    if (saved.day !== today) role.squirrel = { ...saved, day: today, points: 0, claimed: [] };
    return role.squirrel;
  }

  function claimable(role) {
    const { points, claimed } = state(role);
    return GOLD_NUTS.map((gold, i) => (points >= gold.points && !claimed.includes(i) ? 1 : 0));
  }

  function sendFriend(ws) {
    const counts = claimable(ws.role);
    send(ws, S_FRIEND, (writer) => {
      writer.i32(state(ws.role).points).u8(counts.length);
      for (const count of counts) writer.i16(count);
    });
  }

  function sendRound(ws, round, status) {
    // The panel draws an undefined id as a red "!" and never asks for it, so define the prizes first.
    inventory.defineItems(
      ws,
      round.awards.map((award) => award.id),
    );
    send(ws, S_ITEMS, (writer) => {
      writer.u8(0).u8(status).u8(round.awards.length);
      for (const award of round.awards) writeAward(writer, award);
      writeAward(
        writer,
        round.awards.find((award) => award.pos === round.hit),
      );
      writer.i32(round.box);
    });
  }

  function takeOne(role, id) {
    const item = role.inventory.slots.find((entry) => entry.slot >= 100 && entry.id === id);
    item.count--;
    role.inventory.slots = role.inventory.slots.filter((entry) => entry.count > 0);
  }

  function show(ws, nutId) {
    const role = ws.role;
    if (!isPrizeNut(nutId)) return;
    const saved = state(role);
    if (saved.round) {
      sendRound(ws, saved.round, 2);
      return;
    }
    const definition = defById.get(nutId);
    if ((role.level || 1) < (definition?.limitGrade || 0)) {
      notice(ws, `Cấp ${definition.limitGrade} mới có thể tầm bảo.`);
      return;
    }
    if (owned(role, nutId) < 1) {
      notice(ws, `Không có ${definition?.name || 'Thông'} trong túi.`);
      return;
    }
    const awards = nutPrizes(role, nutId, random);
    if (!awards.length) return;
    takeOne(role, nutId);
    if (isNut(nutId)) saved.points = Math.min(MAX_POINTS, saved.points + FRIENDSHIP[nutId]);
    saved.round = { box: nutId, awards, hit: draw(awards, random).pos };
    save();
    inventory.snapshot(ws);
    sendRound(ws, saved.round, 0);
  }

  function receive(ws, nutId) {
    const role = ws.role,
      saved = state(role),
      round = saved.round;
    if (!round || round.box !== nutId) return;
    const prize = round.awards.find((award) => award.pos === round.hit);
    if (!inventory.receive(role, [bagItem(prize)])) {
      notice(ws, 'Túi đã đầy, hãy dọn túi rồi nhận bảo vật.');
      return;
    }
    delete saved.round;
    save();
    inventory.snapshot(ws);
    send(ws, GAIN, (writer) => writer.i32(prize.id).i32(prize.count).u8(1));
    send(ws, S_NEXT, (writer) => writer.i32(nutId));
  }

  function claim(ws) {
    const role = ws.role,
      saved = state(role),
      counts = claimable(role),
      ready = GOLD_NUTS.filter((gold, i) => counts[i]);
    if (!ready.length) {
      notice(ws, 'Độ hảo hữu chưa đủ để nhận Thông Vàng.');
      return;
    }
    if (
      !inventory.receive(
        role,
        ready.map((gold) => ({ id: gold.id, count: 1 })),
      )
    ) {
      notice(ws, 'Túi đã đầy, không thể nhận Thông Vàng.');
      return;
    }
    saved.claimed = [...saved.claimed, ...ready.map((gold) => GOLD_NUTS.indexOf(gold))];
    save();
    inventory.snapshot(ws);
    for (const gold of ready) send(ws, GAIN, (writer) => writer.i32(gold.id).i32(1).u8(1));
    sendFriend(ws);
  }

  // A round given but not taken: the client shows its "lấy phần thưởng" reminder.
  function remind(ws) {
    const round = state(ws.role).round;
    if (round) send(ws, S_LEAD, (writer) => writer.i32(round.box));
  }

  function handle(ws, id, body) {
    if (![C_SHOW, C_RECEIVE, C_CHECK, C_FRIEND, C_CLAIM].includes(id)) return false;
    if (!ws.ready || !ws.role) return true;
    if (id === C_SHOW) show(ws, body.readInt32BE(0));
    else if (id === C_RECEIVE) receive(ws, body.readInt32BE(0));
    else if (id === C_CHECK) remind(ws);
    else if (id === C_FRIEND) sendFriend(ws);
    else claim(ws);
    return true;
  }

  return {
    handle,
    // Item use hook (inventory useMount chain): a nut opens its panel; C1108 spends it.
    use(ws, item) {
      const opener = isNut(item?.id) ? S_OPEN : isGoldNut(item?.id) ? S_OPEN_GOLD : 0;
      if (!opener) return false;
      send(ws, opener, (writer) => writer.i32(item.id));
      return true;
    },
    // scene-ready runs on every map change; remind once per session.
    login(ws) {
      if (ws.squirrelReminded) return;
      ws.squirrelReminded = true;
      remind(ws);
    },
  };
};
module.exports.FRIENDSHIP = FRIENDSHIP;
module.exports.GOLD_NUTS = GOLD_NUTS;
module.exports.packets = {
  C_SHOW,
  C_RECEIVE,
  C_CHECK,
  C_FRIEND,
  C_CLAIM,
  S_ITEMS,
  S_NEXT,
  S_FRIEND,
  S_LEAD,
  S_OPEN,
  S_OPEN_GOLD,
  sizes: { [C_SHOW]: 4, [C_RECEIVE]: 5, [C_CHECK]: 0, [C_FRIEND]: 0, [C_CLAIM]: 0 },
};
