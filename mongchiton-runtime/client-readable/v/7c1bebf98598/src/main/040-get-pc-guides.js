import "./039-build-hold.js";
import { a as values } from "../settings/settings-store.js";
import { H as id7, J as VALUE_1172 } from "../character/skill-tree.js";
import { d as ajP } from "../ui-kit/window-placement.js";
import { buildWin6 } from "./041-build-win.js";
var VALUE_3008 = 300;
var VALUE_20004 = 2000;
var VALUE_50004 = 5000;
var TIEP = "Tiếp";
var BO_QUA = "Bỏ qua";
var XONG = "Xong";
var CAM_NANG = "Cẩm nang";
var VALUE_152 = 15;
var NUMBERS14 = Object.freeze({ pk: 20, cisha: 20, arena: 20, guild: 30, dck: 61 });
var NUMBERS15 = Object.freeze({ gift: 1, cisha: 2002, chienhon: 2064, dck: 2090, dantian: 2092 });
var buildOn3 = () => document.documentElement.classList.contains("mk-on");
function ai(al1, cpChar) {
  for (let al3 of al1.querySelectorAll(cpChar)) {
    if (al3.getClientRects().length > 0) {
      return al3;
    }
  }
  return null;
}
function Pf(al1, al2, al3) {
  for (let al4 of al1.querySelectorAll(al2)) {
    if (al4.textContent.trim() === al3 && al4.getClientRects().length > 0) {
      return al4;
    }
  }
  return null;
}
function px(al1, al2) {
  for (let al3 of al1.querySelectorAll(".dl-activity .ac-card")) {
    if (
      al3.getClientRects().length > 0 &&
      [...al3.querySelectorAll("*")].some(
        (item) => item.children.length === 0 && item.textContent.trim() === al2,
      )
    ) {
      return al3;
    }
  }
  return null;
}
var buildDown = (al1) => !!al1 && al1.classList.contains("is-down");
var qn = (cpChar, side, al3 = {}) => ({ find: (al4) => ai(al4, cpChar), side: side, ...al3 });
var db = (al1, al2, side, al4 = {}) => ({ find: (al5) => Pf(al5, al1, al2), side: side, ...al4 });
var DL_ACTIVITY = ".dl-activity";
var QU = {
  anchor: qn(".dl-hud-active", "left"),
  text: () => "Bấm Hoạt động để mở bảng các hoạt động trong ngày.",
  done: (al1) => !!ai(al1, DL_ACTIVITY),
};
var JU = (al1) => ({
  anchor: db(DL_ACTIVITY + " .dl-tab", al1, "bottom", { dx: "mid", at: 30 }),
  text: () => "Bấm thẻ «" + al1 + "».",
  done: (al2) => buildDown(Pf(al2, DL_ACTIVITY + " .dl-tab", al1)),
});
var CP_CHAR = ".cp-char";
var mx = {
  anchor: qn(".hud-fn-char", "top"),
  text: () => "Bấm Nhân vật (phím C) để mở bảng Thuộc tính.",
  done: (al1) => !!ai(al1, CP_CHAR),
};
var gx = (al1) => db(CP_CHAR + " .cp-menu-btn", al1, "left");
var kx = [
  {
    id: 106,
    key: "nhan-qua",
    title: "Nhận quà + Giftcode",
    cond: (al1) => Ko(al1) >= VALUE_152 && Gc(al1, NUMBERS15.gift),
    steps: [
      {
        anchor: qn(".ev-xianshi", "bottom", { dx: "mid", at: 30 }),
        text: () =>
          "Nhận quà: các sự kiện đổi quà đang mở.\nChấm đỏ là có quà nhận được ngay. Bấm để mở.",
        done: (al1) => !!ai(al1, ".gf-events"),
      },
      {
        anchor: qn(".gf-events .gf-view", "right"),
        text: () =>
          "Mỗi dòng là một sự kiện: bấm để xem thời gian,\nđiều kiện và quà; đủ điều kiện thì bấm Nhận.",
      },
      {
        anchor: db(".gf-events .dl-tab", "Giftcode", "bottom", { dx: "mid", at: 30 }),
        text: () =>
          "Có mã quà: bấm thẻ «Giftcode», nhập mã vào ô Mã số\nrồi bấm Nhận thưởng. Quà vào túi ngay.",
        last: true,
      },
    ],
  },
  {
    id: 107,
    key: "cap-nhat",
    title: "Thư hệ thống + Thư ghim",
    cond: (al1) => Ko(al1) >= VALUE_152,
    steps: [
      {
        anchor: qn(".hud-fn-mail", "top"),
        text: () => "Phi Cáp Truyền Thư: thư hệ thống và quà gửi qua thư.\nBấm để mở hộp thư.",
        done: (al1) => !!ai(al1, ".ml-window"),
      },
      {
        anchor: qn(".ml-window .ml-row.is-pin", "left"),
        text: () =>
          "Thư có dấu [Ghim] luôn nằm đầu danh sách:\nlịch các hoạt động của máy chủ (giờ Việt Nam). Bấm để đọc.",
        when: (al1) => !!ai(al1, ".ml-window .ml-row.is-pin"),
        last: true,
      },
      {
        anchor: qn(".ml-window .ml-list", "left"),
        text: () =>
          "Thư [Ghim] của hệ thống (lịch các hoạt động của máy chủ)\nluôn nằm đầu danh sách khi có.",
        when: (al1) => !ai(al1, ".ml-window .ml-row.is-pin"),
        last: true,
      },
    ],
  },
  {
    id: 108,
    key: "pk",
    title: "Hướng dẫn PK",
    cond: (al1) => Ko(al1) >= NUMBERS14.pk,
    steps: [
      {
        anchor: qn(".pk-btn", "right"),
        text: () => "Nút chế độ PK (dưới khung nhân vật).\nBấm để chọn chế độ.",
        done: (al1) => !!ai(al1, ".pk-menu"),
      },
      {
        anchor: qn(".pk-menu", "right"),
        text: () =>
          "Hòa bình: không đánh ai. Tổ đội / Bang hội: không đánh\nngười cùng nhóm / cùng bang. Toàn thể: đánh được mọi người.\nChọn xong, bấm chuột trái vào người chơi để đánh;\ngiữ SHIFT + phím 1-9 để ra chiêu.",
        last: true,
      },
    ],
  },
  {
    id: 109,
    key: "kinh-mach",
    title: "Kinh mạch + Bế quan",
    cond: (al1) => Ko(al1) >= VALUE_152,
    steps: [
      {
        anchor: qn(".ev-biguan", "bottom", { dx: "mid", at: 30 }),
        text: () =>
          "Bế Quan: lúc rời game vẫn tích kinh nghiệm và chân khí;\nvào lại bấm đây để nhận thưởng. Chân khí dùng để đả thông kinh mạch.",
      },
      mx,
      {
        anchor: gx("Mạch"),
        text: () => "Bấm Mạch: đả thông kinh mạch bằng chân khí\nđể tăng thuộc tính.",
        done: (al1) => buildDown(Pf(al1, CP_CHAR + " .cp-menu-btn", "Mạch")),
      },
      {
        anchor: qn(CP_CHAR + " .mr-ven-menu", "left"),
        text: () =>
          "Chọn một mạch ở cột này, rồi bấm huyệt trên hình\nđể đả thông khi đủ chân khí (tích qua ngồi thiền, Bế Quan).",
        last: true,
      },
    ],
  },
  {
    id: 110,
    key: "dan-dien",
    title: "Đan Điền + Dịch Cân Kinh",
    cond: (al1) =>
      Ko(al1) >= NUMBERS14.dck && (Gc(al1, NUMBERS15.dck) || Gc(al1, NUMBERS15.dantian)),
    steps: [
      mx,
      {
        anchor: gx("Đan điền"),
        text: () =>
          "Đan điền: mở sau nhiệm vụ của Trưởng Lão ở Tương Dương;\nnâng cấp tầng để tăng thuộc tính.",
        when: (al1) => !!Pf(al1, CP_CHAR + " .cp-menu-btn", "Đan điền"),
      },
      {
        anchor: qn(CP_CHAR + " .kf-char-tab", "bottom", { dx: "mid", at: 30 }),
        text: () => "Bấm thẻ «Công pháp».",
        done: (al1) => buildDown(ai(al1, CP_CHAR + " .kf-char-tab")),
        when: (al1, al2) => Gc(al2, NUMBERS15.dck),
      },
      {
        anchor: qn(CP_CHAR + " .kf-dck-learn", "left"),
        text: () => "Dịch Cân Kinh: xem từng thức (Thức trước / Thức sau),\nbấm Bắt đầu để luyện.",
        when: (al1, al2) => Gc(al2, NUMBERS15.dck),
        last: true,
      },
    ],
  },
  {
    id: 111,
    key: "chien-hon",
    title: "Chiến Hồn",
    cond: (al1) => Ko(al1) >= VALUE_152 && Gc(al1, NUMBERS15.chienhon),
    steps: [
      mx,
      {
        anchor: gx("Chiến hồn"),
        text: () => "Bấm Chiến hồn: khảm Chiến Hồn vào trang bị\nđể tăng thuộc tính.",
        done: (al1) => !!ai(al1, CP_CHAR + " .ch-eq"),
      },
      {
        anchor: qn(CP_CHAR + " .ch-eq", "left"),
        text: () =>
          "Chọn trang bị ở cột này, kéo Chiến Hồn từ Túi chiến hồn\nvào ô để khảm. Đổi, hủy, bán trang bị đã khảm thì mất Chiến Hồn.",
      },
      {
        anchor: qn(CP_CHAR + " .ch-go", "left"),
        text: () => "Bấm Chiến Hồn để mở bảng chiêu hồn, nhận Chiến Hồn mới.",
        last: true,
      },
    ],
  },
  {
    id: 112,
    key: "thu-cuoi",
    title: "Thú cưỡi",
    cond: (al1) =>
      Ko(al1) >= VALUE_152 &&
      !!al1.mounts &&
      typeof al1.mounts.list == "function" &&
      (al1.mounts.list() || []).length > 0,
    steps: [
      {
        anchor: qn(".hud-fn-ride", "top"),
        text: () => "Bấm Thú cưỡi (phím N) để mở bảng Thú của tôi.",
        done: (al1) => !!ai(al1, ".zq-ride-win"),
      },
      {
        anchor: qn(".zq-ride-win .zq-list", "left"),
        text: () => "Danh sách thú đang mang: bấm một con để xem chỉ số.",
      },
      {
        anchor: qn(".zq-ride-win .zq-row-btn", "bottom", { at: 30 }),
        text: () =>
          "Cưỡi: lên thú để chạy nhanh. Luyện: nâng cấp thú.\nChiến: cho thú xuất chiến cùng bạn.",
        last: true,
      },
    ],
  },
  {
    id: 113,
    key: "pho-ban",
    title: "Phó bản",
    cond: (al1) => Ko(al1) >= VALUE_152,
    steps: [
      QU,
      JU("Phó bản"),
      {
        anchor: qn(DL_ACTIVITY + " .ac-card", "left"),
        text: () =>
          "Mỗi phó bản một dòng; bấm dòng để xem giờ, điều kiện,\ncách chơi ở khung phải. Bấm Đến nhận để đi tới nơi vào phó bản.",
        last: true,
      },
    ],
  },
  {
    id: 114,
    key: "bang-hoi",
    title: "Bang hội + Cờ Bang + Vận tiêu",
    cond: (al1) => Ko(al1) >= NUMBERS14.guild,
    steps: [
      {
        anchor: qn(".hud-fn-party", "top"),
        text: () => "Bấm Bang hội (phím G).",
        done: (al1) => !!ai(al1, ".gd-window"),
      },
      {
        anchor: db(".gd-list-win .gd-btn2", "Xin vào bang", "top"),
        text: () =>
          "Chưa có bang: chọn một bang rồi bấm Xin vào bang,\nhoặc bấm Tạo bang để tự lập bang.",
        when: (al1) => !!Pf(al1, ".gd-list-win .gd-btn2", "Xin vào bang"),
      },
      {
        anchor: qn(".gd-window .gd-title-text", "top", { dx: "mid", at: 120 }),
        text: () =>
          "Cờ Bang Tranh Đoạt: giờ xem ở bảng Hoạt động (thẻ PK nhiệt huyết)\nvà thư [Ghim]. Áp tiêu cá nhân: thẻ Năng động (nhận ở Hàn Nã Sơn).",
        last: true,
      },
    ],
  },
  {
    id: 115,
    key: "thich-khach",
    title: "Thích Khách Mật Lệnh",
    cond: (al1, al2) =>
      Ko(al1) >= NUMBERS14.cisha && Gc(al1, NUMBERS15.cisha) && !!ai(al2, ".cs-head-btn"),
    steps: [
      {
        anchor: qn(".cs-head-btn", "bottom", { dx: "mid", at: 30 }),
        text: () => "Nhiệm vụ Thích Khách Mật Lệnh: bấm để xem.",
        done: (al1) => !!ai(al1, ".cs-intro"),
      },
      {
        anchor: qn(".cs-intro .cs-intro-accept", "top"),
        text: () =>
          "Đọc điều kiện, nơi nhận, phần thưởng ở trên;\nbấm Nhận nhiệm vụ để đi tới nơi nhận.",
      },
      {
        anchor: qn(".cs-intro .cs-intro-guide", "top"),
        text: () => "Bấm Hướng dẫn để xem luật chơi đầy đủ.",
        last: true,
      },
    ],
  },
  {
    id: 116,
    key: "dau-truong",
    title: "Đấu Trường 3vs3 + Hoa Sơn",
    cond: (al1) => Ko(al1) >= NUMBERS14.arena,
    steps: [
      QU,
      JU("PK nhiệt huyết"),
      {
        anchor: { find: (al1) => px(al1, "Đấu Trường 3vs3"), side: "left" },
        text: () =>
          "Đấu Trường 3vs3 (liên server): bấm dòng để xem giờ, luật\nở khung phải; bấm Đến nhận để vào báo danh.",
        when: (al1) => !!px(al1, "Đấu Trường 3vs3"),
      },
      {
        anchor: { find: (al1) => px(al1, "Vô Địch Luận Kiếm Liên Server"), side: "left" },
        text: () =>
          "Hoa Sơn Luận Kiếm: điều kiện, giờ mở ghi ở khung phải\nkhi chọn dòng này (lịch cũng có trong thư [Ghim]).",
        last: true,
      },
    ],
  },
  {
    id: VALUE_1172,
    key: "phong-to",
    title: "Phóng to / thu nhỏ màn hình",
    mobile: true,
    cond: (al1) =>
      !!al1.guide &&
      !!al1.guide.book &&
      (al1.guide.book.done(id7) || !al1.guide.book.listed.has(id7)),
    steps: [
      {
        anchor: {
          rect: (fragmentShader) => ({
            x: fragmentShader.offsetWidth / 2 - 40,
            y: fragmentShader.offsetHeight / 2 - 70,
            w: 80,
            h: 100,
          }),
          side: "bottom",
        },
        text: () =>
          "Đặt hai ngón lên cảnh: mở rộng hai ngón để phóng to,\nchụm lại để thu nhỏ (" +
          values[0] +
          "% tới " +
          values[values.length - 1] +
          "%).",
        done: (al1, game, al3) => getZoom0(game) !== al3.zoom0,
      },
      {
        anchor: qn(".mkh-i-g-cai-dat", "left"),
        text: () => "Chỉnh từng nấc: chạm Cài Đặt, thẻ Giao diện, dòng Tầm nhìn.",
        last: true,
      },
    ],
  },
];
function LQ(game) {
  let state = game.withdraw && game.withdraw.state,
    book = game.guide && game.guide.book;
  return !!(
    state &&
    state.available &&
    state.open &&
    state.tpoint > 0 &&
    book &&
    book.listed.has(101) &&
    !book.done(101)
  );
}
function Ko(al1) {
  return al1.attr ? al1.attr.level | 0 : 0;
}
function Gc(al1, al2) {
  return !!al1.features && al1.features.get(al2) === true;
}
function getZoom0(game) {
  let al2 = game.scene && game.scene.r;
  return al2 && al2.touchScale > 0 ? al2.touchScale : 1;
}
function getPcGuides(al1) {
  let al2 = al1.ui,
    { game, bus } = al1,
    al5 = null,
    item = -1,
    max = 0,
    timer = 0,
    timer2 = 0,
    record = { zoom0: 1 },
    alb = () => game.guide && game.guide.view,
    alc = () => game.guide && game.guide.book,
    ald = (alp) => !!alp.mobile === buildOn3(),
    ale = (item) => {
      let step = al5.steps[item];
      return !step.when || step.when(al2, game, record);
    },
    alf = (item) => {
      let step = al5 && al5.steps[item];
      return !!step && !!step.done && step.done(al2, game, record);
    };
  function alg() {
    if (!al5) {
      return;
    }
    let id = al5.id;
    al5 = null;
    item = -1;
    clearInterval(timer);
    timer = 0;
    if (alb()) {
      alb().hide(id);
    }
  }
  function alh(alp) {
    let item2 = alp;
    for (; item2 < al5.steps.length && (!ale(item2) || (item2 !== item && alf(item2)));) {
      item2++;
    }
    if (item2 >= al5.steps.length) {
      alg();
      return;
    }
    if (item2 !== item) {
      max++;
    }
    item = item2;
    let step = al5.steps[item2],
      map = al5.steps.map((step, index) => index).filter((item) => ale(item));
    alb().show(al5.id, step.text(game), {
      anchor: step.anchor,
      title: al5.title,
      no: max,
      total: Math.max(max, map.length),
      glow: true,
      buttons: step.last
        ? [{ label: XONG, run: alg }]
        : [
            {
              label: TIEP,
              run: () => {
                if (step.done && !alf(item)) {
                  let alu = step.anchor.find ? step.anchor.find(al2) : null;
                  if (alu) {
                    alu.click();
                  }
                  return;
                }
                alh(item + 1);
              },
            },
            { label: BO_QUA, run: alg },
          ],
      onClose: alg,
      hold: () => !!ai(al2, ".vl-pop-veil") || (buildOn3() && ajP().length > 0),
      onLost: () => (alf(item) ? alh(item + 1) : alg()),
    });
  }
  function ali() {
    if (al5 && item >= 0 && alf(item)) {
      alh(item + 1);
    }
  }
  function alj(alp) {
    return !alb() ||
      (alg(), (al5 = alp), (max = 0), (item = -1), (record.zoom0 = getZoom0(game)), alh(0), !al5)
      ? false
      : ((timer = setInterval(ali, VALUE_3008)), true);
  }
  function alk(alp) {
    let alq = alc();
    if (
      !(alq && alq.loaded && !game.loading && ajP().length === 0) ||
      al2.querySelector(
        buildOn3()
          ? ".tci-wrap, .vl-alert, .lead-steps, .lead-btns, .lead-level, .lead-xuyen"
          : ".tci-wrap, .vl-alert, .lead-steps, .lead-btns",
      ) ||
      ai(al2, ".vl-pop-veil")
    ) {
      return false;
    }
    let step = alp.steps.find((step) => !step.when || step.when(al2, game, { zoom0: 1 }));
    return !!step && (step.anchor.rect ? true : !!step.anchor.find(al2));
  }
  function all() {
    let alp = alc();
    if (!(al5 || !alp || !alp.loaded || !alp.enabled() || LQ(game))) {
      for (let alq of kx) {
        if (
          ald(alq) &&
          alp.listed.has(alq.id) &&
          !alp.done(alq.id) &&
          alq.cond(game, al2) &&
          alk(alq)
        ) {
          if (alp.mark(alq.id)) {
            alj(alq);
          }
          return;
        }
      }
    }
  }
  let alm = () => {
    clearInterval(timer2);
    timer2 = 0;
    setTimeout(() => {
      if (!timer2) {
        timer2 = setInterval(all, VALUE_20004);
      }
    }, VALUE_50004);
  };
  bus.on("scene:enter", alm);
  bus.on("scene:loading", ({ progress }) => {
    if (progress < 1) {
      alg();
    }
  });
  bus.on("settings:changed", ({ key, value: alq }) => {
    if (key === "guideOff" && alq) {
      alg();
    }
  });
  alm();
  let win = buildWin6(al1, (alp) => start(alp));
  function start(alp) {
    let alq = kx.find((item) => item.key === alp);
    return !!alq && ald(alq) && alj(alq);
  }
  return {
    start: start,
    stop: alg,
    openBook: () => win.open(),
    get key() {
      return al5 ? al5.key : "";
    },
    get step() {
      return item;
    },
  };
}
export { CAM_NANG, buildOn3, getPcGuides, kx };
