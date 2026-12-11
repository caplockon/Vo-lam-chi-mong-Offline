'use strict';
// Nhận quà: the event-bar "Nhận quà" panel (title "Thời hạn đổi thưởng", tabs: events + Giftcode). The client side
// is chunk-HGOYDMSI (packet ids `qt`/`$t`, readers `zt` List, `Qt` Info, `ee` Dots, window `Tt`)
// wired by the `gift` plugin in main.js, build 7c1bebf98598. Layouts: docs/PROTOCOL-WELFARE.md.
//
//   C 1240 List (i32 tab)   1241 Info (i32 eventId)   1242 Claim (i32 eventId, i32 choice, i32 order)
//   S 1260 List             1261 Info                 1265 Dots
//
// No original event table was captured, so the panel invents no rewards: it is a second view of the
// LOCAL welfare rules (data/welfare.json, data/giftcodes.json), and every claim goes through
// welfare.cjs. Giftcodes are redeemed with C 541, which welfare.cjs already answers. The codes
// themselves are never listed here. Quote/Buy/SkillPill/NpcClaim (1243-1246) belong to event kinds
// this server does not have and stay unanswered.
const C = { List: 1240, Info: 1241, Claim: 1242 };
const S = { List: 1260, Info: 1261, Dots: 1265 };
const EVENT = Object.freeze({ login: 1, online: 2, code: 9100000 }); // code: the client's fixed `b` id
// Content kinds (`view`) of an Info entry: rewards with one claim button, rewards only, code entry.
const VIEW = Object.freeze({ claim: 3, rewards: 62, code: 64 });
const CODE_ENTRY_ID = 1;
const CLAIMABLE = 1; // welfare reward state: 0 chưa đủ, 1 có thể nhận, 2 đã nhận; the button uses the same
const SECONDS_PER_MINUTE = 60;

module.exports = function giftEvents({ send, welfare, now = Date.now }) {
  const hasClaimable = ws => welfare.overview(ws).logins.some(t => t.state === CLAIMABLE);

  function rewards(w, list) {
    w.u8(list.length);
    for (const rw of list) { welfare.writeReward(w, rw); w.u8(0); }   // bind 0
  }
  function dots(ws) {
    const ids = hasClaimable(ws) ? [EVENT.login] : [];
    send(ws, S.Dots, w => { w.u16(ids.length); for (const id of ids) w.i32(id); w.u8(0); });
  }
  function sendList(ws) {
    const events = [[EVENT.login, 'Quà đăng nhập'], [EVENT.online, 'Quà online']];
    send(ws, S.List, w => {
      w.i32(1).str('Nhập mã quà tặng ở thẻ Giftcode.').u16(events.length);
      for (const [id, name] of events) w.i32(id).str(name).u8(0);
    });
  }
  function sendLogin(ws) {
    const { loginTotal, logins } = welfare.overview(ws);
    send(ws, S.Info, w => {
      w.i32(EVENT.login).u16(logins.length);
      for (const t of logins) {
        w.i32(EVENT.login).u8(VIEW.claim).str(`Đăng nhập đủ ${t.day} ngày (hiện có: ${loginTotal} ngày)`);
        rewards(w, t.rewards);
        w.i32(t.day).str('Nhận');
      }
      // No time span, no limited-time items, then one button state per entry (cur/need 0: no top-up note).
      w.u8(0).u16(0).u16(logins.length);
      logins.forEach((t, i) => w.u16(i).i32(0).u8(t.state).i32(0).i32(0));
    });
  }
  function sendOnline(ws) {
    const { seconds, online } = welfare.overview(ws), minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
    send(ws, S.Info, w => {
      w.i32(EVENT.online).u16(online.length);
      for (const t of online) {
        const status = t.granted ? 'đã nhận hôm nay' : `hôm nay: ${minutes}/${t.minutes} phút`;
        w.i32(EVENT.online).u8(VIEW.rewards).str(`Online ${t.minutes} phút, quà tự động vào túi (${status})`);
        rewards(w, t.rewards);
      }
    });
  }
  function sendCode(ws) {
    send(ws, S.Info, w => {
      w.i32(EVENT.code).u16(1).i32(EVENT.code).u8(VIEW.code).str('Nhập mã quà tặng');
      w.i32(CODE_ENTRY_ID).str('').str('Nhập mã vào ô Mã số rồi bấm Nhận thưởng.\nMỗi tài khoản chỉ dùng được một mã một lần.');
      w.str('').u32(0).u32(0).u32(Math.floor(now() / 1000)).u8(0).str('');   // no time limit, not claimed
      rewards(w, []);
    });
  }
  function sendInfo(ws, eventId) {
    if (eventId === EVENT.login) sendLogin(ws);
    else if (eventId === EVENT.online) sendOnline(ws);
    else if (eventId === EVENT.code) sendCode(ws);
    else send(ws, S.Info, w => w.i32(eventId).u16(0));
  }
  function claim(ws, eventId, order) {
    if (eventId !== EVENT.login) return;                 // the only event with claim buttons
    welfare.loginClaim(ws, order);                       // checks the tier, grants, notices, pushes the dots
    sendLogin(ws);
  }

  function handle(ws, id, b) {
    if (!Object.values(C).includes(id)) return false;
    if (!ws.ready || !ws.role) return true;
    if (b.length !== module.exports.packets.sizes[id]) throw Error('gift event length');
    if (id === C.List) sendList(ws);
    else if (id === C.Info) sendInfo(ws, b.readInt32BE(0));
    else claim(ws, b.readInt32BE(0), b.readInt32BE(8));
    return true;
  }
  return { handle, dots };
};
module.exports.packets = { sizes: { [C.List]: 4, [C.Info]: 4, [C.Claim]: 12 } };
module.exports.C = C;
module.exports.S = S;
module.exports.EVENT = EVENT;
module.exports.VIEW = VIEW;
