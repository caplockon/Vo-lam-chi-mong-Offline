'use strict';
// Nhận quà: the event-bar "Nhận quà" panel (title "Thời hạn đổi thưởng", tabs: events + Giftcode). The client side
// is chunk-HGOYDMSI (packet ids `qt`/`$t`, readers `zt` List, `Qt` Info, `ee` Dots, window `Tt`)
// wired by the `gift` plugin in main.js, build 7c1bebf98598. Layouts: docs/PROTOCOL-WELFARE.md.
//
//   C 1240 List (i32 tab)   1241 Info (i32 eventId)   1242 Claim (i32 eventId, i32 choice, i32 order)
//   S 1260 List             1261 Info                 1265 Dots
//
// No original event table was captured, so the panel invents no rewards: it is a second view of the
// LOCAL welfare rules (data/rewards/welfare.json, data/rewards/giftcodes.json), and every claim goes through
// welfare.cjs. Giftcodes are redeemed with C 541, which welfare.cjs already answers. The codes
// themselves are never listed here. Quote/Buy/SkillPill/NpcClaim (1243-1246) belong to event kinds
// this server does not have and stay unanswered.
const CLIENT_PACKET = { List: 1240, Info: 1241, Claim: 1242 };
const SERVER_PACKET = { List: 1260, Info: 1261, Dots: 1265 };
const EVENT = Object.freeze({ login: 1, online: 2, code: 9100000 }); // code: the client's fixed `b` id
// Content kinds (`view`) of an Info entry: rewards with one claim button, rewards only, code entry.
const VIEW = Object.freeze({ claim: 3, rewards: 62, code: 64 });
const CODE_ENTRY_ID = 1;
const CLAIMABLE = 1; // welfare reward state: 0 chưa đủ, 1 có thể nhận, 2 đã nhận; the button uses the same
const SECONDS_PER_MINUTE = 60;

module.exports = function giftEvents({ send, welfare, now = Date.now }) {
  const hasClaimable = (ws) =>
    welfare.overview(ws).logins.some((login) => login.state === CLAIMABLE);

  function rewards(writer, list) {
    writer.u8(list.length);
    for (const reward of list) {
      welfare.writeReward(writer, reward);
      writer.u8(0);
    } // bind 0
  }
  function dots(ws) {
    const ids = hasClaimable(ws) ? [EVENT.login] : [];
    send(ws, SERVER_PACKET.Dots, (writer) => {
      writer.u16(ids.length);
      for (const id of ids) writer.i32(id);
      writer.u8(0);
    });
  }
  function sendList(ws) {
    const events = [
      [EVENT.login, 'Quà đăng nhập'],
      [EVENT.online, 'Quà online'],
    ];
    send(ws, SERVER_PACKET.List, (writer) => {
      writer.i32(1).str('Nhập mã quà tặng ở thẻ Giftcode.').u16(events.length);
      for (const [id, name] of events) writer.i32(id).str(name).u8(0);
    });
  }
  function sendLogin(ws) {
    const { loginTotal, logins } = welfare.overview(ws);
    send(ws, SERVER_PACKET.Info, (writer) => {
      writer.i32(EVENT.login).u16(logins.length);
      for (const login of logins) {
        writer
          .i32(EVENT.login)
          .u8(VIEW.claim)
          .str(`Đăng nhập đủ ${login.day} ngày (hiện có: ${loginTotal} ngày)`);
        rewards(writer, login.rewards);
        writer.i32(login.day).str('Nhận');
      }
      // No time span, no limited-time items, then one button state per entry (cur/need 0: no top-up note).
      writer.u8(0).u16(0).u16(logins.length);
      logins.forEach((login, i) => writer.u16(i).i32(0).u8(login.state).i32(0).i32(0));
    });
  }
  function sendOnline(ws) {
    const { seconds, online } = welfare.overview(ws),
      minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
    send(ws, SERVER_PACKET.Info, (writer) => {
      writer.i32(EVENT.online).u16(online.length);
      for (const tier of online) {
        const status = tier.granted
          ? 'đã nhận hôm nay'
          : `hôm nay: ${minutes}/${tier.minutes} phút`;
        writer
          .i32(EVENT.online)
          .u8(VIEW.rewards)
          .str(`Online ${tier.minutes} phút, quà tự động vào túi (${status})`);
        rewards(writer, tier.rewards);
      }
    });
  }
  function sendCode(ws) {
    send(ws, SERVER_PACKET.Info, (writer) => {
      writer.i32(EVENT.code).u16(1).i32(EVENT.code).u8(VIEW.code).str('Nhập mã quà tặng');
      writer
        .i32(CODE_ENTRY_ID)
        .str('')
        .str(
          'Nhập mã vào ô Mã số rồi bấm Nhận thưởng.\nMỗi tài khoản chỉ dùng được một mã một lần.',
        );
      writer
        .str('')
        .u32(0)
        .u32(0)
        .u32(Math.floor(now() / 1000))
        .u8(0)
        .str(''); // no time limit, not claimed
      rewards(writer, []);
    });
  }
  function sendInfo(ws, eventId) {
    if (eventId === EVENT.login) sendLogin(ws);
    else if (eventId === EVENT.online) sendOnline(ws);
    else if (eventId === EVENT.code) sendCode(ws);
    else send(ws, SERVER_PACKET.Info, (writer) => writer.i32(eventId).u16(0));
  }
  function claim(ws, eventId, order) {
    if (eventId !== EVENT.login) return; // the only event with claim buttons
    welfare.loginClaim(ws, order); // checks the tier, grants, notices, pushes the dots
    sendLogin(ws);
  }

  function handle(ws, id, body) {
    if (!Object.values(CLIENT_PACKET).includes(id)) return false;
    if (!ws.ready || !ws.role) return true;
    if (body.length !== module.exports.packets.sizes[id]) throw Error('gift event length');
    if (id === CLIENT_PACKET.List) sendList(ws);
    else if (id === CLIENT_PACKET.Info) sendInfo(ws, body.readInt32BE(0));
    else claim(ws, body.readInt32BE(0), body.readInt32BE(8));
    return true;
  }
  return { handle, dots };
};
module.exports.packets = {
  sizes: { [CLIENT_PACKET.List]: 4, [CLIENT_PACKET.Info]: 4, [CLIENT_PACKET.Claim]: 12 },
};
module.exports.C = CLIENT_PACKET;
module.exports.S = SERVER_PACKET;
module.exports.EVENT = EVENT;
module.exports.VIEW = VIEW;
