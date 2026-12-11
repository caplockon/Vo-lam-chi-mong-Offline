// Phúc lợi: điểm danh (daily/monthly check-in), quà online (online-time + login-day rewards) and
// giftcode. Protocol decoded from the shipped client, build 7c1bebf98598:
//   chunk-ZRPDO3P5  the shared message registry: C→S request ids `L` (0x212..0x21f) and
//                   S→C response ids `D` (0x226..0x230).
//   chunk-MN4IK5S6  the "daily" store/HUD: builds the sign/online/login widgets and wires
//                   `socket.on(responseId, packet => store.apply(id, packet, now))`.
//   chunk-ZLY6HURM  store `apply(id, reader, now)`: the exact body parsers (see writers below).
//   m-phuc-loi-T5MWNJ36  the "Phúc lợi / 限时大奖兑换" panel (điểm danh + giftcode tabs).
//   main.js  the giftcode connector: redeem(code,id) → C CodeRedeem str(code) i32(eventId).
// The full packet table and field order is in docs/PROTOCOL-WELFARE.md.
//
// C→S requests (fixed sizes in `packets.sizes`; CodeRedeem/CodeCheck are variable, checked here):
//   530 SignInfo ()          531 SignCheck ()        532 SignClaim (i32 tierDay)
//   533 OnlineInfo ()        534 LoginClaim (i32 day) 535 BoxClaim ()
//   536 ActiveInfo ()        537 ActiveCheck ()       538 ChestClaim (u8 index)
//   539 BenefitInfo ()       540 CodeCheck (*)        541 CodeRedeem (str code, i32 eventId)
//   542 PendingTake (i32 id) 543 Affiche ()
// S→C responses:
//   550 Sign   551 Online  552 Box    553 Active   554 Benefit  555 Code
//   556 CodeDone 557 Pending 558 Hint 559 Affiche   560 Open
//
// Reset, thresholds, reward lists and giftcode contents are LOCAL rules in server/data/rewards/welfare.json
// and server/data/rewards/giftcodes.json (both carry a `source` string saying so). Điểm danh and quà online
// persist on `role.welfare`; giftcode redemptions are once per account (scanned across the account's
// roles). Box / Active / Benefit / Pending / Affiche are decoded but out of this task's scope, so
// their requests are answered with a well-formed empty/closed response (the panel shows an empty tab
// instead of hanging) — see the report.
const fs = require('fs'),
  path = require('path');
const { createGiftCodes } = require('./welfare/gift-codes.cjs');

const CLIENT_PACKET = {
  SignInfo: 530,
  SignCheck: 531,
  SignClaim: 532,
  OnlineInfo: 533,
  LoginClaim: 534,
  BoxClaim: 535,
  ActiveInfo: 536,
  ActiveCheck: 537,
  ChestClaim: 538,
  BenefitInfo: 539,
  CodeCheck: 540,
  CodeRedeem: 541,
  PendingTake: 542,
  Affiche: 543,
};
const SERVER_PACKET = {
  Sign: 550,
  Online: 551,
  Box: 552,
  Active: 553,
  Benefit: 554,
  Code: 555,
  CodeDone: 556,
  Pending: 557,
  Hint: 558,
  Affiche: 559,
  Open: 560,
};
// Hint bit flags (chunk-MN4IK5S6: sign/active/login/pending/box).
const HINT = { sign: 0x1, active: 0x2, login: 0x4, pending: 0x8, box: 0x10 };
const configFile = path.join(__dirname, '../../../data/rewards/welfare.json');
const codesFile = path.join(__dirname, '../../../data/rewards/giftcodes.json');
const { monthKey, dayKey, firstWeekday, daysInMonth, popcount } = require('./welfare/calendar.cjs');

module.exports = function welfare({
  send,
  save,
  grant,
  onChange = () => {},
  onHint = () => {},
  itemDefs = require('../items/inventory.cjs').itemDefinitions,
  roles = () => [],
  now = Date.now,
  config = JSON.parse(fs.readFileSync(configFile)),
  codes = JSON.parse(fs.readFileSync(codesFile)).codes,
}) {
  const defs = new Map(itemDefs.map((itemDefinition) => [itemDefinition.id, itemDefinition]));
  const signTiers = config.sign?.tiers || [],
    signDaily = config.sign?.daily || [];
  const onlineTiers = config.online?.tiers || [],
    loginTiers = config.online?.logins || [];
  const codeMap = new Map(
    Object.entries(codes || {}).map(([key, code]) => [key.toUpperCase(), code]),
  );
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));

  function init(role) {
    const welfare = (role.welfare ||= {});
    welfare.sign ||= { month: '', mask: 0, claimed: {} };
    welfare.online ||= { day: '', seconds: 0, tiers: {}, loginDate: '', loginTotal: 0, logins: {} };
    welfare.codes ||= {};
    return welfare;
  }
  // Server-local monthly reset for điểm danh.
  function refreshSign(writer, timestamp) {
    const key = monthKey(timestamp);
    if (writer.sign.month !== key) {
      writer.sign.month = key;
      writer.sign.mask = 0;
      writer.sign.claimed = {};
    }
  }
  // Server-local daily reset for the online-time accumulator; login-day count is lifetime.
  function refreshOnline(writer, timestamp) {
    const key = dayKey(timestamp);
    if (writer.online.day !== key) {
      writer.online.day = key;
      writer.online.seconds = 0;
      writer.online.tiers = {};
    }
  }
  function signCount(writer) {
    return popcount(writer.sign.mask >>> 0);
  }
  function reward(writer, reward) {
    const definition = defs.get(reward.id);
    writer
      .i32(reward.id)
      .i32(reward.count)
      .str(definition?.name || String(reward.id))
      .i32(definition?.icon || 0);
  }

  // --- điểm danh ---------------------------------------------------------------------------------
  function signState(writer, tier) {
    if (writer.sign.claimed[tier.day]) return 2; // đã nhận
    return signCount(writer) >= tier.day ? 1 : 0; // 1 có thể nhận, 0 chưa đủ
  }
  function sendSign(ws) {
    const state = init(ws.role),
      currentTime = now();
    refreshSign(state, currentTime);
    const date = new Date(currentTime),
      today = date.getDate();
    const focus = signTiers.find((x) => signState(state, x) === 1)?.day || signTiers[0]?.day || 1;
    send(ws, SERVER_PACKET.Sign, (writer) => {
      writer
        .u8(1)
        .u8(date.getMonth() + 1)
        .u8(daysInMonth(currentTime))
        .u8(today)
        .u8(firstWeekday(currentTime))
        .u32(state.sign.mask >>> 0)
        .u8(focus)
        .u8(signTiers.length);
      for (const tier of signTiers) {
        writer.u8(tier.day).u8(signState(state, tier)).u8(tier.rewards.length);
        for (const gift of tier.rewards) reward(writer, gift);
      }
    });
  }
  // Daily check-in: once per server-local day grants `daily`, sets today's bit (so the month count rises).
  function signCheck(ws) {
    const state = init(ws.role),
      currentTime = now();
    refreshSign(state, currentTime);
    const today = new Date(currentTime).getDate(),
      bit = 1 << today;
    if (!(state.sign.mask & bit)) {
      if (!grantAll(ws, signDaily)) {
        notice(ws, 'Túi đồ đã đầy, không thể điểm danh hôm nay.');
        return;
      }
      state.sign.mask = (state.sign.mask | bit) >>> 0;
      save();
      onChange(ws);
      notice(ws, 'Điểm danh thành công. Nhận quà điểm danh hằng ngày!');
    }
    sendSign(ws);
    sendHint(ws);
  }
  function signClaim(ws, day) {
    const state = init(ws.role),
      currentTime = now();
    refreshSign(state, currentTime);
    const tier = signTiers.find((x) => x.day === day);
    if (tier && !state.sign.claimed[day] && signCount(state) >= day) {
      if (!grantAll(ws, tier.rewards)) {
        notice(ws, 'Túi đồ đã đầy, không thể nhận mốc điểm danh.');
        return;
      }
      state.sign.claimed[day] = now();
      save();
      onChange(ws);
      notice(ws, `Nhận thưởng mốc ${day} ngày điểm danh!`);
    } else if (tier && state.sign.claimed[day]) notice(ws, 'Mốc điểm danh này đã nhận.');
    else notice(ws, 'Chưa đủ số ngày điểm danh cho mốc này.');
    sendSign(ws);
    sendHint(ws);
  }

  // --- quà online + quà đăng nhập ----------------------------------------------------------------
  function loginState(writer, tier) {
    if (writer.online.logins[tier.day]) return 2;
    return writer.online.loginTotal >= tier.day ? 1 : 0;
  }
  function sendOnline(ws) {
    const state = init(ws.role),
      currentTime = now();
    refreshOnline(state, currentTime);
    send(ws, SERVER_PACKET.Online, (writer) => {
      writer.i32(Math.min(state.online.seconds, 2 ** 31 - 1)).u8(onlineTiers.length);
      for (const tier of onlineTiers) {
        writer.u16(tier.minutes).u8(tier.rewards.length);
        for (const gift of tier.rewards) reward(writer, gift);
      }
      writer.u8(Math.min(255, state.online.loginTotal)).u8(loginTiers.length);
      for (const tier of loginTiers) {
        writer.u8(tier.day).u8(loginState(state, tier)).u8(tier.rewards.length);
        for (const gift of tier.rewards) reward(writer, gift);
      }
    });
  }
  // Accumulate online seconds and auto-grant any online-time tier reached today. Returns true if it
  // granted something (so the caller can re-push Online). Driven from the per-player tick.
  function accrue(ws) {
    if (!ws.ready || !ws.role) return;
    const state = init(ws.role),
      currentTime = now();
    refreshOnline(state, currentTime);
    const last = ws.welfareAt ?? currentTime;
    const secs = Math.floor((currentTime - last) / 1000);
    if (secs <= 0) return;
    ws.welfareAt = last + secs * 1000;
    state.online.seconds += secs;
    let granted = false;
    for (const tier of onlineTiers)
      if (
        !state.online.tiers[tier.minutes] &&
        state.online.seconds >= tier.minutes * 60 &&
        grantAll(ws, tier.rewards)
      ) {
        state.online.tiers[tier.minutes] = true;
        granted = true;
        notice(ws, `Nhận quà online ${tier.minutes} phút!`);
      }
    if (granted) {
      save();
      onChange(ws);
      sendOnline(ws);
      sendHint(ws);
    }
  }
  function loginClaim(ws, day) {
    const state = init(ws.role),
      currentTime = now();
    refreshOnline(state, currentTime);
    const tier = loginTiers.find((x) => x.day === day);
    if (tier && !state.online.logins[day] && state.online.loginTotal >= day) {
      if (!grantAll(ws, tier.rewards)) {
        notice(ws, 'Túi đồ đã đầy, không thể nhận quà đăng nhập.');
        return;
      }
      state.online.logins[day] = now();
      save();
      onChange(ws);
      notice(ws, `Nhận quà đăng nhập ngày thứ ${day}!`);
    } else if (tier && state.online.logins[day]) notice(ws, 'Quà đăng nhập này đã nhận.');
    else notice(ws, 'Chưa đủ số ngày đăng nhập cho mốc này.');
    sendOnline(ws);
    sendHint(ws);
  }
  const { codeRedeem } = createGiftCodes({
    SERVER_PACKET,
    send,
    save,
    grant,
    onChange,
    roles,
    now,
    codeMap,
    notice,
    init,
    reward,
  });

  // --- empty/closed answers for the out-of-scope welfare tabs ------------------------------------
  const sendBox = (ws) => send(ws, SERVER_PACKET.Box, (writer) => writer.u8(0).i32(0));
  const sendActive = (ws) =>
    send(ws, SERVER_PACKET.Active, (writer) => writer.i32(0).i32(0).u8(0).u8(0).u8(0).u16(0).u8(0));
  const sendBenefit = (ws) =>
    send(ws, SERVER_PACKET.Benefit, (writer) =>
      writer.f64(0).i32(0).i32(0).i32(0).i32(0).i32(0).u8(0),
    );
  const sendPending = (ws) => send(ws, SERVER_PACKET.Pending, (writer) => writer.u16(0));
  const sendAffiche = (ws) => send(ws, SERVER_PACKET.Affiche, (writer) => writer.u8(0));

  function hintFlags(ws) {
    const state = init(ws.role),
      currentTime = now();
    refreshSign(state, currentTime);
    refreshOnline(state, currentTime);
    let flags = 0;
    const today = new Date(currentTime).getDate();
    if (!(state.sign.mask & (1 << today)) || signTiers.some((x) => signState(state, x) === 1))
      flags |= HINT.sign;
    if (loginTiers.some((x) => loginState(state, x) === 1)) flags |= HINT.login;
    return flags;
  }
  function sendHint(ws) {
    send(ws, SERVER_PACKET.Hint, (writer) => writer.u8(hintFlags(ws)));
    onHint(ws);
  }
  // Login-day and online-time rewards with their state, for the "Nhận quà" panel (gift-events.cjs).
  function overview(ws) {
    const state = init(ws.role);
    refreshOnline(state, now());
    return {
      loginTotal: state.online.loginTotal,
      seconds: state.online.seconds,
      logins: loginTiers.map((x) => ({
        day: x.day,
        rewards: x.rewards,
        state: loginState(state, x),
      })),
      online: onlineTiers.map((x) => ({
        minutes: x.minutes,
        rewards: x.rewards,
        granted: !!state.online.tiers[x.minutes],
      })),
    };
  }

  function grantAll(ws, rewards) {
    const role = ws.role,
      staged = JSON.parse(JSON.stringify(role));
    for (const reward of rewards) if (!grant(staged, reward.id, reward.count)) return false;
    if (staged.inventory) role.inventory = staged.inventory;
    return true;
  }

  function login(ws) {
    const state = init(ws.role),
      currentTime = now();
    refreshSign(state, currentTime);
    refreshOnline(state, currentTime);
    const today = dayKey(currentTime);
    if (state.online.loginDate !== today) {
      state.online.loginDate = today;
      state.online.loginTotal++;
      save();
    }
    ws.welfareAt = currentTime;
    sendHint(ws);
  }
  function tick(ws) {
    accrue(ws);
  }

  function handle(ws, id, body) {
    if (!Object.values(CLIENT_PACKET).includes(id)) return false;
    if (!ws.ready || !ws.role) return true;
    switch (id) {
      case CLIENT_PACKET.SignInfo:
        sendSign(ws);
        break;
      case CLIENT_PACKET.SignCheck:
        signCheck(ws);
        break;
      case CLIENT_PACKET.SignClaim:
        if (body.length !== 4) throw Error('welfare length');
        signClaim(ws, body.readInt32BE(0));
        break;
      case CLIENT_PACKET.OnlineInfo:
        sendOnline(ws);
        break;
      case CLIENT_PACKET.LoginClaim:
        if (body.length !== 4) throw Error('welfare length');
        loginClaim(ws, body.readInt32BE(0));
        break;
      case CLIENT_PACKET.CodeRedeem: {
        if (body.length < 2) throw Error('welfare length');
        const lastTier = body.readUInt16BE(0);
        if (2 + lastTier + 4 !== body.length) throw Error('welfare length');
        codeRedeem(ws, body.toString('utf8', 2, 2 + lastTier), body.readInt32BE(2 + lastTier));
        break;
      }
      case CLIENT_PACKET.CodeCheck:
        break; // query only; nothing to push for the local build
      case CLIENT_PACKET.BoxClaim:
        sendBox(ws);
        break;
      case CLIENT_PACKET.ActiveInfo:
      case CLIENT_PACKET.ActiveCheck:
        sendActive(ws);
        sendHint(ws);
        break;
      case CLIENT_PACKET.ChestClaim:
        sendActive(ws);
        break;
      case CLIENT_PACKET.BenefitInfo:
        sendBenefit(ws);
        break;
      case CLIENT_PACKET.PendingTake:
        sendPending(ws);
        break;
      case CLIENT_PACKET.Affiche:
        sendAffiche(ws);
        break;
      default:
        return false;
    }
    return true;
  }

  return {
    init,
    handle,
    login,
    tick,
    accrue,
    sendSign,
    sendOnline,
    sendHint,
    overview,
    loginClaim,
    writeReward: reward,
    definitions: { config, codes: codeMap },
    C: CLIENT_PACKET,
    S: SERVER_PACKET,
  };
};
module.exports.packets = {
  sizes: {
    530: 0,
    531: 0,
    532: 4,
    533: 0,
    534: 4,
    535: 0,
    536: 0,
    537: 0,
    538: 1,
    539: 0,
    542: 4,
    543: 0,
  },
};
module.exports.C = {
  SignInfo: 530,
  SignCheck: 531,
  SignClaim: 532,
  OnlineInfo: 533,
  LoginClaim: 534,
  BoxClaim: 535,
  ActiveInfo: 536,
  ActiveCheck: 537,
  ChestClaim: 538,
  BenefitInfo: 539,
  CodeCheck: 540,
  CodeRedeem: 541,
  PendingTake: 542,
  Affiche: 543,
};
module.exports.S = {
  Sign: 550,
  Online: 551,
  Box: 552,
  Active: 553,
  Benefit: 554,
  Code: 555,
  CodeDone: 556,
  Pending: 557,
  Hint: 558,
  Affiche: 559,
  Open: 560,
};
