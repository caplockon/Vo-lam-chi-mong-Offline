import "./051-tinh-nang-hien-chua-mo.js";
import { n as I, o as NHAP_DOI_PK, p as HUONG_DAN_PK2, q as L } from "../game/network-and-world.js";
import {
  k as VALUE_138,
  l as VALUE_238,
  m as VALUE_139,
  n as VALUE_239,
} from "../martial-arts/kungfu-window.js";
import { I as id8 } from "../character/skill-tree.js";
import { t as kind5 } from "../core/core-packets.js";
import { a as aiS } from "../ui-kit/tooltip-placement.js";
import { d as ajP } from "../ui-kit/window-placement.js";
import { x as getSrc8 } from "../core/environment.js";
function qJ(key, al2, data) {
  let al4 = al2.flags | 0;
  if (key === "dck") {
    return {
      grade: al2.grade,
      lucky: 0,
      jiyuan: 0,
      bless: (al4 & VALUE_138) !== 0,
      hoatHuyet: (al4 & VALUE_238) !== 0,
      hoatHuyetSeconds: 0,
      have: -1,
    };
  }
  if (key === "dugu") {
    return {
      grade: al2.grade,
      lucky: 0,
      hidden: (al4 & VALUE_139) !== 0,
      aura: (al4 & VALUE_239) !== 0,
      canAura: false,
      have: -1,
      zhenqi: 0,
      ticketUp: -1,
      ticketDown: -1,
    };
  }
  let al5 = ((data && data.gl18) || []).find((item) => item.grade === al2.grade),
    unlock = al5 ? Math.min(Math.max(al5.mixUnlock | 0, 0), 4) : 0;
  return {
    grade: al2.grade,
    lucky: 0,
    unlock: unlock,
    mainSkill: al2.mainSkill,
    mix: al2.mix.slice(0, 4),
    ready: false,
    have: -1,
  };
}
function Qi(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildLabel2(className, line, al3) {
  let al4 = Qi("button", className);
  al4.type = "button";
  al4.setAttribute("aria-label", line);
  al4.addEventListener("click", (event) => {
    event.stopPropagation();
    al4.blur();
    al3();
  });
  return al4;
}
function buildBtn8(al1, al2) {
  let al3 = I[0],
    btn = buildLabel2("pk-btn pk-art-peace", "Chế độ PK", () =>
      ale(menu.classList.contains("hidden")),
    );
  (al1.querySelector(".hud-self") || al1).append(btn);
  let tipElement = Qi("div", "hud-tip pk-tip hidden"),
    tipModeElement = Qi("div", "pk-tip-mode"),
    toneGreenElement = Qi("div", "pk-tone-green", NHAP_DOI_PK);
  tipElement.append(tipModeElement, toneGreenElement);
  al1.append(tipElement);
  let al8 = (alg) => {
      if (!menu.classList.contains("hidden")) {
        al9();
        return;
      }
      tipElement.classList.remove("hidden");
      let offsetWidth = tipElement.offsetWidth,
        offsetHeight = tipElement.offsetHeight,
        alj = aiS(
          btn.getBoundingClientRect(),
          offsetWidth,
          offsetHeight,
          window.innerWidth,
          window.innerHeight,
        );
      tipElement.style.left = Math.max(0, alj.x) + "px";
      tipElement.style.top = Math.max(0, alj.y) + "px";
    },
    al9 = () => tipElement.classList.add("hidden");
  btn.addEventListener("mouseenter", al8);
  btn.addEventListener("mouseleave", al9);
  let menu = Qi("div", "pk-menu hidden"),
    list = [];
  I.forEach((item, index) => {
    let ali = () => {
        ale(false);
        al2(item.mode);
      },
      label = buildLabel2("pk-row-btn pk-art-" + item.key, item.line, ali);
    label.style.top = 10 + 25 * index + "px";
    let alk = Qi("div", "pk-row-text pk-tone-" + item.tone, item.line);
    alk.style.top = 15 + 25 * index + "px";
    let label2 = buildLabel2("pk-check", item.line, ali);
    label2.style.top = 13 + 25 * index + "px";
    let lineElement = Qi("div", "pk-line");
    lineElement.style.top = 33 + 25 * index + "px";
    list.push(label2);
    menu.append(label, alk, label2, lineElement);
  });
  menu.append(Qi("div", "pk-guide-title", HUONG_DAN_PK2));
  let guideElement = Qi("div", "pk-guide");
  for (let alg of L) {
    let alh = Qi("div", "pk-guide-part pk-tone-" + alg.tone);
    for (let line of alg.lines) {
      alh.append(Qi("div", "pk-guide-line", line));
    }
    guideElement.append(alh);
  }
  menu.append(guideElement);
  al1.append(menu);
  function ald() {
    let rect = btn.getBoundingClientRect();
    menu.style.left = Math.max(0, Math.min(rect.left, window.innerWidth - menu.offsetWidth)) + "px";
    menu.style.top = rect.bottom + "px";
  }
  function ale(alj) {
    menu.classList.toggle("hidden", !alj);
    if (alj) {
      al9();
      ald();
    }
  }
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (menu.classList.contains("hidden")) {
        return;
      }
      let target = event.target;
      if (!menu.contains(target) && !btn.contains(target)) {
        ale(false);
      }
    },
    true,
  );
  function setMode(mode, alk) {
    al3 = I.find((item) => item.mode === mode) || I[0];
    btn.className = "pk-btn pk-art-" + al3.key;
    I.forEach((item, index) => list[index].classList.toggle("is-on", item === al3));
    tipModeElement.className = "pk-tip-mode pk-tone-" + al3.tipTone;
    tipModeElement.replaceChildren(Qi("div", "", al3.tip[0]), Qi("div", "", al3.tip[1]));
    menu.classList.toggle("is-locked", !!alk);
  }
  setMode(I[0].mode, false);
  return {
    setMode: setMode,
    close() {
      let flag = !menu.classList.contains("hidden");
      ale(false);
      return flag;
    },
    btn: btn,
    menu: menu,
  };
}
var VALUE_1022 = 102;
var VALUE_209 = 20;
var VALUE_3009 = 300;
var VALUE_10002 = 1000;
var VALUE_6005 = 600;
var TIEP2 = "Tiếp";
var BO_QUA2 = "Bỏ qua";
var XONG2 = "Xong";
var HUONG_DAN_PK = "Hướng dẫn PK";
var buildOn4 = () => document.documentElement.classList.contains("mk-on");
function Ji(al1, al2) {
  let element = al1.querySelector(al2);
  return element && element.getClientRects().length > 0 ? element : null;
}
function Hx(al1) {
  let al2 = Ji(al1, ".mkh-pk-chip");
  if (al2) {
    al2.click();
  }
}
var $4 = (al1, al2) => "{link# color:" + al1 + ", type:a}" + al2 + "{/link}";
var K4 = (al1) => $4("ff0000", al1);
var QJ = (al1) =>
  (I.find((item) => item.mode === al1) || I[0]).line.replace(/^\[([^\]]*)\].*$/, "$1");
var pl = [
  {
    key: "chip",
    anchor: { sel: ".mkh-pk-chip", side: "bottom", dx: "mid", at: 30, gap: 46 },
    text: (al1) =>
      "Muốn PK (đánh người chơi khác), trước hết đổi chế độ PK.\nChế độ đang dùng: " +
      $4("ffcc00", QJ(al1.mode())) +
      ". Chạm vào đây để đổi.",
    done: (al1) => !!Ji(al1, ".mkh-pk.is-mo"),
    next: (al1) => !Ji(al1, ".mkh-pk.is-mo") && Hx(al1),
  },
  {
    key: "chon",
    anchor: { sel: ".mkh-pk.is-mo", side: "bottom", dx: "mid", at: 30, gap: 30 },
    text: () =>
      [
        "Hòa bình: không đánh được ai.",
        "Tổ đội / Bang hội: đánh người ngoài nhóm / ngoài bang.",
        "Toàn thể: đánh được mọi người chơi.",
        "Chạm một dòng để chọn chế độ.",
      ].join("\x0a"),
    done: (al1) => !Ji(al1, ".mkh-pk.is-mo"),
    next: (al1) => Ji(al1, ".mkh-pk.is-mo") && Hx(al1),
  },
  {
    key: "luoi",
    anchor: { sel: ".mkh-i-luoi", side: "left" },
    text: () => "Đang mở lưới nút. Chạm vào đây tới khi hiện lại cụm nút đánh.",
    when: (al1) => !Ji(al1, ".vl-ctl-pk") && !!Ji(al1, ".mkh-i-luoi"),
    done: (al1) => !!Ji(al1, ".vl-ctl-pk"),
    next: (al1) => {
      for (let index = 0; index < 3 && !Ji(al1, ".vl-ctl-pk") && Ji(al1, ".mkh-i-luoi"); index++) {
        Ji(al1, ".mkh-i-luoi").click();
      }
    },
  },
  {
    key: "muc-tieu",
    anchor: { sel: ".vl-ctl-pk", side: "left" },
    text: () =>
      [
        "Chọn người cần đánh: chạm thẳng vào nhân vật đó,",
        "hoặc chạm nút PK để tự chọn người gần nhất.",
        "Người dưới cấp 30 được bảo vệ, thành Tương Dương cấm PK.",
      ].join("\x0a"),
    done: (al1, al2) => al2.hasPlayerTarget(),
  },
  {
    key: "danh",
    anchor: { sel: ".vl-ctl-attack", side: "left" },
    text: () =>
      "Chạm Tấn Công hoặc ô chiêu xung quanh để ra đòn.\nBị đánh trước: chạm nút PK để phản công.",
    hit: ".vl-ctl-attack, .vl-ctl-skill, .vl-ctl-pk",
  },
  {
    key: "luu-y",
    anchor: { sel: ".mkh-pk-chip", side: "bottom", dx: "mid", at: 30, gap: 46 },
    text: () =>
      [
        K4("Lưu ý: bị hạ thì phải về thành hoặc dùng Hoa Hồng Đỏ hồi sinh,"),
        K4("người hạ bạn bị ghi vào danh sách Thù."),
        "Thôi đánh: chạm đây chọn Hòa bình. Người khác vẫn đánh được bạn,",
        "muốn an toàn thì về thành Tương Dương (cấm PK).",
      ].join("\x0a"),
    last: true,
  },
];
function getGuide2(al1, al2) {
  let al3 = al1.ui,
    { game, scene, bus } = al1,
    al7 = -1,
    al8 = 0,
    al9 = false,
    timer = 0,
    timer2 = 0,
    alc = () => game.guide && game.guide.view,
    ald = () => game.guide && game.guide.book,
    record = {
      mode: () => al2().mode,
      hasPlayerTarget: () => {
        let target = scene.target;
        return !!(target && target.kind === kind5 && !target.isSelf && target !== scene.main);
      },
    },
    alf = (alp) => {
      let alq = pl[alp];
      return !!alq && ((alq.done && alq.done(al3, record)) || (!!alq.hit && alp === al7 && al9));
    },
    alg = (alp) => {
      let alq = pl[alp];
      return (alq.when && !alq.when(al3)) || (alp !== al7 && alq.done && alq.done(al3, record));
    };
  function alh() {
    if (!(al7 < 0)) {
      al7 = -1;
      clearInterval(timer);
      timer = 0;
      document.removeEventListener("pointerdown", alk, true);
      if (alc()) {
        alc().hide(VALUE_1022);
      }
      if (Ji(al3, ".mkh-pk.is-mo")) {
        Hx(al3);
      }
    }
  }
  function ali(alp) {
    let alq = alp;
    for (; alq < pl.length && alg(alq);) {
      alq++;
    }
    if (alq >= pl.length) {
      alh();
      return;
    }
    if (alq !== al7) {
      al8++;
      al9 = false;
    }
    al7 = alq;
    let alr = pl[alq];
    alc().show(VALUE_1022, alr.text(record), {
      anchor: alr.anchor,
      title: HUONG_DAN_PK,
      no: al8,
      total: al8 + pl.slice(alq + 1).filter((item) => !item.when || item.when(al3)).length,
      glow: true,
      buttons: alr.last
        ? [{ label: XONG2, run: alh }]
        : [
            {
              label: TIEP2,
              run: () => {
                if (alr.next) {
                  alr.next(al3);
                }
                ali(al7 + 1);
              },
            },
            { label: BO_QUA2, run: alh },
          ],
      onClose: alh,
      onLost: () => (alf(al7) ? ali(al7 + 1) : alh()),
    });
  }
  function alj() {
    if (al7 >= 0 && alf(al7)) {
      ali(al7 + 1);
    }
  }
  function alk(alp) {
    let alq = pl[al7],
      target = alp.target;
    if (alq && alq.hit && target instanceof Element && target.closest(alq.hit)) {
      al9 = true;
    }
  }
  function start(alp = 0) {
    if (alc()) {
      alh();
      al8 = 0;
      ali(alp);
      if (!(al7 < 0)) {
        timer = setInterval(alj, VALUE_3009);
        document.addEventListener("pointerdown", alk, true);
      }
    }
  }
  function alm() {
    let alp = ald(),
      level = (game.attr && game.attr.level) || (scene.main && scene.main.level) || 0;
    return (
      buildOn4() &&
      level >= VALUE_209 &&
      !!scene.info &&
      scene.info.permitPvp === true &&
      !al2().locked &&
      !!alp &&
      !(alp.loaded && (alp.done(102) || !alp.listed.has(102) || !alp.enabled()))
    );
  }
  function aln() {
    let alp = ald();
    return !!(
      alp &&
      alp.loaded &&
      !game.loading &&
      ajP().length === 0 &&
      !al3.querySelector(".tci-wrap, .vl-alert, .lead-tip, .lead-level") &&
      Ji(al3, ".mkh-pk-chip")
    );
  }
  function alo() {
    if (timer2 || al7 >= 0 || !alm()) {
      return;
    }
    let alp = 0;
    timer2 = setInterval(() => {
      if (al7 >= 0 || !alm() || ++alp > VALUE_6005) {
        clearInterval(timer2);
        timer2 = 0;
        return;
      }
      if (aln()) {
        clearInterval(timer2);
        timer2 = 0;
        if (ald().mark(102)) {
          start(0);
        }
      }
    }, VALUE_10002);
  }
  bus.on("scene:enter", alo);
  bus.on("self:attr", alo);
  bus.on("pk:mode", alo);
  bus.on("pk:guide", () => {
    if (buildOn4()) {
      start(0);
    }
  });
  return {
    start: start,
    stop: alh,
    replay: () => start(0),
    get step() {
      return al7;
    },
    get key() {
      return al7 >= 0 ? pl[al7].key : "";
    },
  };
}
var z4 = id8;
var VALUE_30010 = 300;
var VALUE_10003 = 1000;
var VALUE_6006 = 600;
var NUT_PK = "Nút PK";
var buildOn5 = () => document.documentElement.classList.contains("mk-on");
function Ux(al1, sel) {
  let element = al1.querySelector(sel);
  return element && element.getClientRects().length > 0 ? element : null;
}
var nZ = (al1, al2) => "{link# color:" + al1 + ", type:a}" + al2 + "{/link}";
var Nd = [
  {
    key: "bat",
    anchor: { sel: ".vl-ctl-pkf", side: "left" },
    text: () =>
      [
        "Nút " + nZ("ffcc00", "PK") + ": chạm để bật (nút đỏ sáng), chạm lại để tắt.",
        "Bật: tự chạy tới đánh NGƯỜI CHƠI đánh được trong màn hình trước (theo chế độ PK; bỏ tổ đội, bang, hảo hữu, phu thê, sư đồ);",
        "không có người thì đánh quái gần nhất. Người bạn chọn tay được giữ.",
        "Mục tiêu ngã, ra khỏi màn hình hoặc không đánh được thì tự đổi sang người gần nhất. Đánh người sẽ tự nhảy.",
      ].join("\x0a"),
  },
  {
    key: "xoay",
    anchor: { sel: ".vl-ctl-skill", side: "left" },
    text: () =>
      [
        "Khi bật, nhân vật xoay mọi kỹ năng tấn công đã gán phím tắt (mọi trang):",
        "chiêu lâu chưa ra nhất đã hết hồi, đủ nội lực dùng trước; hết thì Đánh Thường.",
        "Gán kỹ năng ở Võ Công → «Cài đặt phím tắt». Giữ nút PK để xem lại hướng dẫn này.",
      ].join("\x0a"),
    last: true,
  },
];
function getPkfGuide(al1) {
  let al2 = al1.ui,
    { game, bus } = al1,
    al5 = -1,
    timer = 0,
    timer2 = 0,
    al8 = () => game.guide && game.guide.view,
    al9 = () => game.guide && game.guide.book;
  function ala() {
    if (!(al5 < 0)) {
      al5 = -1;
      clearInterval(timer);
      timer = 0;
      if (al8()) {
        al8().hide(z4);
      }
    }
  }
  function alb(alg) {
    if (alg >= Nd.length || !Ux(al2, Nd[alg].anchor.sel)) {
      ala();
      return;
    }
    al5 = alg;
    let alh = Nd[alg];
    al8().show(z4, alh.text(), {
      anchor: alh.anchor,
      title: NUT_PK,
      no: alg + 1,
      total: Nd.length,
      glow: true,
      xuyen: true,
      buttons: alh.last
        ? [{ label: "Xong", run: ala }]
        : [
            { label: "Tiếp", run: () => alb(al5 + 1) },
            { label: "Bỏ qua", run: ala },
          ],
      onClose: ala,
      onLost: ala,
    });
  }
  function start(alg = 0) {
    if (al8()) {
      ala();
      alb(alg);
      if (al5 >= 0) {
        timer = setInterval(() => {
          if (al5 >= 0 && !Ux(al2, Nd[al5].anchor.sel)) {
            ala();
          }
        }, VALUE_30010);
      }
    }
  }
  function ald() {
    let alg = al9();
    return (
      buildOn5() &&
      !!alg &&
      !(alg.loaded && (alg.done(id8) || !alg.listed.has(id8) || !alg.enabled()))
    );
  }
  function ale() {
    let alg = al9();
    return !!(
      alg &&
      alg.loaded &&
      !game.loading &&
      ajP().length === 0 &&
      !al2.querySelector(".tci-wrap, .vl-alert, .lead-steps, .lead-btns, .lead-level") &&
      Ux(al2, ".vl-ctl-pkf")
    );
  }
  function alf() {
    if (timer2 || al5 >= 0 || !ald()) {
      return;
    }
    let alg = 0;
    timer2 = setInterval(() => {
      if (al5 >= 0 || !ald() || ++alg > VALUE_6006) {
        clearInterval(timer2);
        timer2 = 0;
        return;
      }
      if (ale()) {
        clearInterval(timer2);
        timer2 = 0;
        if (al9().mark(id8)) {
          start(0);
        }
      }
    }, VALUE_10003);
  }
  bus.on("scene:enter", alf);
  bus.on("self:attr", alf);
  bus.on("pkf:guide", () => {
    if (buildOn5()) {
      start(0);
    }
  });
  return {
    start: start,
    stop: ala,
    get step() {
      return al5;
    },
    get key() {
      return al5 >= 0 ? Nd[al5].key : "";
    },
  };
}
var src21 = getSrc8("/res/data/ico_big/ico2446.png");
var src22 = getSrc8("/res/data/ico_big/ico10219.png");
export { buildBtn8, getGuide2, getPkfGuide, qJ, src21, src22 };
