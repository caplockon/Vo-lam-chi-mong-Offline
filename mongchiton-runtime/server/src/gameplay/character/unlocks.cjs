// Mở tính năng (feature unlocks): the S 1190 feature list. The guide steps and Công pháp tabs below
// are reported open for every character; level gates stay (the client applies them itself). The
// systems the original gated on a Trưởng Lão side quest follow that quest again: Ám khí (508) and the
// first bow (509) in weapon.cjs, Đan điền (510) in dantian.cjs. See docs/FEATURE-UNLOCKS.md.
//
// S 1190 FeatureList  u16 n × {i32 id, u8 open, i32 request}
//   Read by the `eventbar` plugin in main.js (build 7c1bebf98598), which stores it as the
//   `game.features` Map that every `features.get(id) === true` check in the client reads.
//   The client replaces the whole map on each packet, so the list must be complete every time.
//   `request` only matters for ids <= 100 (the "Nhận quà" gift event countdown).
const S_FEATURES = 1190;

// The ids the client checks, from `Fc` (the guide), `Bi` (the Công pháp tabs) and `qd` (the event
// bar) in main.js. Opened: the quest-gated ones, and the event-bar buttons whose panels this server
// answers.
const FEATURE = Object.freeze({
  cisha: 2002, // Thích Khách Mật Lệnh (guide step only; the system has its own state packet)
  chienhon: 2064, // Chiến hồn (guide step)
  dugu: 2070, // Công pháp → Độc Cô 9 Kiếm tab (level 62 stays)
  gl18: 2077, // Công pháp → GL 18 Chưởng tab (level 70 stays)
  dck: 2090, // Công pháp → Dịch Cân Kinh tab (level 61 stays)
  dantian: 2092, // Đan điền guide step (its text: "mở sau nhiệm vụ của Trưởng Lão ở Tương Dương")
  gift: 1, // event bar "Nhận quà" button and guide step (gift-events.cjs); no countdown (request 0)
  rank: 2099, // event bar "Bảng Xếp Hạng" button (ranking.cjs)
  bank: 2221, // event bar "Tiền Trang Chi Mộng" button, linked to the storage (depot.cjs, client-files/client-patches.cjs)
  sign: 3005, // event bar "Điểm danh" button (welfare.cjs)
});
const OPEN = Object.freeze(Object.values(FEATURE));
// Left closed on purpose: they are operator switches, not quest locks, and open UI for systems this
// server does not implement (mount "Thần" buttons 105/107,
// Đoạn Chiến Thương 3004).

module.exports = function ({ send }) {
  function features(ws) {
    send(ws, S_FEATURES, (writer) => {
      writer.u16(OPEN.length);
      for (const id of OPEN) writer.i32(id).u8(1).i32(0);
    });
  }
  return {
    features,
    login(ws) {
      features(ws);
    },
  };
};
module.exports.S_FEATURES = S_FEATURES;
module.exports.FEATURE = FEATURE;
module.exports.OPEN = OPEN;
