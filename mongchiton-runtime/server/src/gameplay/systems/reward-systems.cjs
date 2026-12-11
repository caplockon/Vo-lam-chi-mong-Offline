// Builds the newer-build panels, seclusion, voice, daily rewards, storage, achievements and
// quest monsters.
const { reward } = require('../character/progression.cjs');

function createRewardSystems({
  send,
  clients,
  save,
  world,
  collision,
  roles,
  dummies,
  where,
  game,
}) {
  // Newer-build 29ee050459b0 ADD-SAFE modules (fresh packet ranges). Each is dormant for the mirrored
  // build 7c1bebf98598, which ships none of these panels. See docs/BUILD-29ee050459b0.md + PROTOCOL-*.md.
  // The Chí Tôn set is drawn in the wearer's sect art, so a sect change re-sends the S116 look too.
  const doiPhai = require('../newer-build/doi-phai.cjs')({
    send,
    save,
    onChange: (ws) => {
      game.self(ws);
      game.sheet(ws);
      game.showLook(ws);
    },
  });
  const honHoan = require('../newer-build/hon-hoan.cjs')({
    send,
    save,
    onChange: (ws) => {
      game.self(ws);
      game.sheet(ws);
    },
  });
  const lucLong = require('../newer-build/luc-long.cjs')({ send, save });
  const thienPhu = require('../newer-build/thien-phu.cjs')({ send, save });
  const yuanpan = require('../newer-build/yuanpan.cjs')({
    send,
    save,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
    onChange: (ws) => game.inventory.snapshot(ws),
  });
  const vanBao = require('../newer-build/van-bao.cjs')({ send, save });
  // Bế Quan (biguan): passive seclusion cultivation (mirrored build). Shares packet 740 (system 4)
  // with the Mạch family; claimed for exp (progression.reward) + chân khí (r.zhenqi). docs/PROTOCOL-BE-QUAN.md.
  const biguan = require('../martial-arts/biguan.cjs')({
    send,
    save,
    reward,
    onChange: game.refreshAll,
    onZhenqi: (ws) => game.meridian.qi(ws),
  });
  // Thoại trong game (voice): recorded push-to-talk clips relayed over chat channels. docs/PROTOCOL-THOAI.md.
  const voice = require('../social/voice.cjs')({ send, clients, save });
  // Phúc lợi (điểm danh / quà online / giftcode), read out of the client; see docs/PROTOCOL-WELFARE.md.
  const welfare = require('../rewards/welfare.cjs')({
    send,
    save,
    roles,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
    onChange: (ws) => {
      game.sheet(ws);
      game.self(ws);
      game.inventory.snapshot(ws);
      game.inventory.wallet(ws);
    },
    onHint: (ws) => giftEvents.dots(ws),
  });
  // Nhận quà: the event-bar panel over the same welfare rewards and giftcodes.
  const giftEvents = require('../rewards/gift-events.cjs')({ send, welfare });
  // Kho đồ: item and tiền đồng storage (Thủ Khố, and the "Tiền Trang Chi Mộng" button). docs/PROTOCOL-KHO.md.
  const depot = require('../items/depot.cjs')({
    send,
    save,
    inventory: game.inventory,
    onChange: game.refreshAll,
  });
  // Thành tựu (achievement half of the unified "Thành tựu và danh hiệu" panel). Owns the shared
  // Catalog(570->580)/Info(571->581) packets plus Claim/Search/Compare; see docs/PROTOCOL-THANH-TUU.md.
  const achievements = require('../character/achievements.cjs')({
    send,
    roles,
    clients,
    save,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
    notice: game.notice,
  });
  // Quái theo nhiệm vụ (server-side only, no client packet); see docs/PROTOCOL-QUEST-SPAWNS.md.
  const questSpawns = require('../quests/quest-spawns.cjs')({
    send,
    world,
    collision,
    save,
    effects: game.effects,
    actors: (key) => dummies.get(key),
    placeKey: (ws) => where(ws),
    definitions: game.tasks.definitions,
  });

  return {
    doiPhai,
    honHoan,
    lucLong,
    thienPhu,
    yuanpan,
    vanBao,
    biguan,
    voice,
    welfare,
    giftEvents,
    depot,
    achievements,
    questSpawns,
  };
}

module.exports = { createRewardSystems };
