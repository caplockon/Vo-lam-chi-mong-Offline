import "./1-build-pane.js";
import { a as c } from "../../hud/mobile-hud-layout.js";
import {
  C as buildBang,
  F as buildNut,
  N as o,
  O as p,
  S as buildLopLoiBao,
  p as t,
  q as u,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { H as id } from "../skill-tree.js";
import { P as V, Q as W, o as Y } from "../../hud/skill-pad.js";
import { d as a2 } from "../../ui-kit/window-placement.js";
import { x as getSrc4 } from "../../core/environment.js";
import { buildChon, buildI, buildMuc, buildT, st } from "./1-build-pane.js";
import { buildTa } from "./3-build-ta.js";
var Xt = id;
var VALUE_300 = 300;
var VALUE_1000 = 1000;
var VALUE_600 = 600;
var from = 2;
var TIEP = "Tiếp";
var BO_QUA = "Bỏ qua";
var XONG = "Xong";
var HUONG_DAN_CHINH_KY_NANG = "Hướng dẫn chỉnh kỹ năng";
var buildOn = () => document.documentElement.classList.contains("mk-on");
function hn(a4, sel) {
  let element = a4.querySelector(sel);
  return element && element.getClientRects().length > 0 ? element : null;
}
var MVC_CS_MVPT_NOT_HIDDEN = ".mvc-cs .mvpt:not(.hidden)";
var Rt = (record) => ".vl-pad .mkh-dk-s" + (record.cai ? record.cai.slot : 0);
var mt = (record) => !!record.cai && record.cai.page !== record.page();
function ko(a4) {
  for (let index = 0; index < 3 && !hn(a4, ".vl-pad .mkh-dk-s0"); index++) {
    let a6 = hn(a4, ".mkh-i-luoi");
    if (!a6) {
      return;
    }
    a6.click();
  }
}
var pn = [
  {
    key: "vo-cong",
    anchor: { sel: ".mkh-i-vo-cong", side: "top" },
    text: () =>
      "Muốn đổi kỹ năng trên các nút đánh ở góc phải màn hình:\nchạm Võ Công để mở bảng Kĩ năng võ công.",
    done: (a4) => !!hn(a4, '.mvc-cs [data-the="phim-tat"]'),
  },
  {
    key: "the",
    anchor: { sel: '.mvc-cs [data-the="phim-tat"]', side: "bottom", dx: "mid", at: 30, gap: 50 },
    text: () => "Chạm thẻ «Cài đặt phím tắt».",
    done: (a4) => !!hn(a4, MVC_CS_MVPT_NOT_HIDDEN + " .mvpt-o"),
  },
  {
    key: "o",
    anchor: { sel: MVC_CS_MVPT_NOT_HIDDEN + " .mvpt-o", side: "left" },
    text: () =>
      "Chạm chọn một ô trống bên phải (chạm ô đang có kỹ năng là gỡ kỹ năng).\nMỗi ô là một nút kỹ năng trên màn hình chơi (cùng số).",
    done: (a4) => !!hn(a4, MVC_CS_MVPT_NOT_HIDDEN + " .mvpt-o.is-chon"),
  },
  {
    key: "ky-nang",
    anchor: {
      sel: MVC_CS_MVPT_NOT_HIDDEN + " .mvcb-ban",
      side: "bottom",
      dx: "mid",
      at: 30,
      gap: 46,
    },
    text: () =>
      "Chạm một kỹ năng đã học để cài vào ô vừa chọn,\nhoặc giữ kỹ năng rồi kéo thả vào ô.",
    hit: MVC_CS_MVPT_NOT_HIDDEN + " .mvcb-ban",
  },
  {
    key: "dong",
    anchor: { sel: ".mvc-cs .mk-close", side: "left" },
    text: () => "Cài xong. Đóng bảng để xem kỹ năng trên nút ở màn hình chơi.",
    done: (a4) => !hn(a4, ".mvc-cs .mk-close"),
  },
  {
    key: "luoi",
    anchor: { sel: ".mkh-i-luoi", side: "left" },
    text: () => "Đang mở lưới nút. Chạm vào đây tới khi hiện lại cụm nút đánh.",
    when: (a4) => !hn(a4, ".vl-pad .mkh-dk-s0") && !!hn(a4, ".mkh-i-luoi"),
    done: (a4) => !!hn(a4, ".vl-pad .mkh-dk-s0"),
    next: ko,
    pre: true,
  },
  {
    key: "trang",
    anchor: { sel: ".vl-pad .mkh-dk-spage", side: "left" },
    text: (a4) =>
      "Kỹ năng vừa cài ở trang " +
      (a4.cai.page + 1) +
      ".\nChạm nút đổi trang tới khi số trên nút là " +
      (a4.cai.page + 1) +
      ".",
    when: (a4, a5) => mt(a5) && !!hn(a4, ".vl-pad .mkh-dk-spage"),
    done: (a4, a5) => !mt(a5),
    next: (a4, a5) => a5.setPage(a5.cai.page),
    pre: true,
  },
  {
    key: "hud",
    anchor: (record) => ({ sel: Rt(record), side: "left" }),
    text: () =>
      "Kỹ năng vừa cài nằm ở nút này, chạm để ra chiêu.\nNút xoay vòng dưới ô to ẩn / hiện các ô kỹ năng.",
    when: (a4, record) => !mt(record) && !!hn(a4, Rt(record)),
    last: true,
  },
];
function getSkillGuide(a4) {
  let a5 = a4.ui || document.getElementById("ui"),
    { game, bus } = a4,
    a8 = -1,
    from2 = 0,
    aa = false,
    timer = 0,
    timer2 = 0,
    record = {
      cai: null,
      page: () => {
        let pad = a4.mobile && a4.mobile.pad;
        return pad ? Math.min(3, Math.max(0, pad.opt("padPage") | 0)) : 0;
      },
      setPage: (page) => {
        let pad = a4.mobile && a4.mobile.pad;
        if (pad) {
          pad.setOpt("padPage", page);
        }
      },
    },
    ae = (av) => pn.slice(from2, av + 1).filter((item) => !item.pre).length + (pn[av].pre ? 1 : 0),
    af = () => pn.slice(from2).filter((item) => !item.pre).length,
    ag = () => game.guide && game.guide.view,
    ah = () => game.guide && game.guide.book,
    ai = (av) => {
      let aw = pn[av];
      return !!aw && ((aw.done && aw.done(a5, record)) || (!!aw.hit && av === a8 && aa));
    },
    aj = (av) => {
      let aw = pn[av];
      return (aw.when && !aw.when(a5, record)) || (av !== a8 && aw.done && aw.done(a5, record));
    };
  function ak() {
    if (!(a8 < 0)) {
      a8 = -1;
      clearInterval(timer);
      timer = 0;
      document.removeEventListener("pointerdown", ap, true);
      if (ag()) {
        ag().hide(Xt);
      }
    }
  }
  function al(from) {
    let aw = from;
    for (; aw < pn.length && aj(aw);) {
      aw++;
    }
    if (aw >= pn.length) {
      ak();
      return;
    }
    if (aw !== a8) {
      aa = false;
    }
    a8 = aw;
    let ax = pn[aw];
    ag().show(Xt, ax.text(record), {
      anchor: typeof ax.anchor == "function" ? ax.anchor(record) : ax.anchor,
      title: HUONG_DAN_CHINH_KY_NANG,
      no: ae(aw),
      total: af(),
      glow: true,
      buttons: ax.last
        ? [{ label: XONG, run: ak }]
        : [
            {
              label: TIEP,
              run: () => {
                if (ax.next) {
                  ax.next(a5, record);
                }
                al(a8 + 1);
              },
            },
            { label: BO_QUA, run: ak },
          ],
      onClose: ak,
      onLost: () => (ai(a8) ? al(a8 + 1) : ak()),
    });
  }
  function am() {
    if (a8 >= 0 && ai(a8)) {
      al(a8 + 1);
    }
  }
  function ap(av) {
    let aw = pn[a8],
      target = av.target;
    if (aw && aw.hit && target instanceof Element && target.closest(aw.hit)) {
      aa = true;
    }
  }
  function start(from = 0) {
    if (ag()) {
      ak();
      from2 = from;
      record.cai = null;
      al(from);
      if (!(a8 < 0)) {
        timer = setInterval(am, VALUE_300);
        document.addEventListener("pointerdown", ap, true);
      }
    }
  }
  function ar() {
    let av = ah();
    return (
      buildOn() && !!av && !(av.loaded && (av.done(id) || !av.listed.has(id) || !av.enabled()))
    );
  }
  function as() {
    let av = ah();
    return !!(
      av &&
      av.loaded &&
      !game.loading &&
      a2().length === 0 &&
      !a5.querySelector(".tci-wrap, .vl-alert, .lead-steps, .lead-btns, .lead-level") &&
      hn(a5, pn[0].anchor.sel)
    );
  }
  function au() {
    if (timer2 || a8 >= 0 || !ar()) {
      return;
    }
    let av = 0;
    timer2 = setInterval(() => {
      if (a8 >= 0 || !ar() || ++av > VALUE_600) {
        clearInterval(timer2);
        timer2 = 0;
        return;
      }
      if (as()) {
        clearInterval(timer2);
        timer2 = 0;
        if (ah().mark(id)) {
          start(0);
        }
      }
    }, VALUE_1000);
  }
  bus.on("scene:enter", au);
  bus.on("skill:pad-set", (payload) => {
    if (a8 >= 0 && payload && Number.isInteger(payload.slot)) {
      record.cai = { slot: payload.slot, page: payload.page | 0 };
    }
  });
  bus.on("skill:guide", (payload) => {
    if (buildOn()) {
      start(payload && Number.isInteger(payload.from) ? payload.from : 0);
    }
  });
  au();
  return {
    start: start,
    stop: ak,
    replay: () => start(from),
    get step() {
      return a8;
    },
    get key() {
      return a8 >= 0 ? pn[a8].key : "";
    },
  };
}
var getSrc2 = (icon) => getSrc4("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
var LABELS = {
  mota: "Chọn một biểu tượng kỹ năng đã học từ bảng bên trái, kéo biểu tượng đã chọn thả vào ô phím tắt tùy chọn bên phải để cài đặt kỹ năng.",
  chonO: "Hãy chạm chọn một ô bên phải trước",
  huongDan: "Hướng dẫn",
};
var bo = -282;
var yo = -60;
var xo = (a4) => {
  let a5 = c.find((item) => item.id === a4);
  return { x: a5.x + bo, y: a5.y + yo, w: a5.w, h: a5.h };
};
var Yt = Array.from({ length: 10 }, (a4, a5) => xo("s" + a5));
function buildPane2(a4) {
  let { win, ui: a6, game, bus, model } = a4,
    vao = t("div", "mvc-pane mvcb mvpt hidden");
  win.el.append(vao);
  let ab = () => a4.pad(),
    opt = (aG) => (ab() ? ab().opt(aG) | 0 : 0),
    ad = () => 0,
    ae = () => game.skillBar || null,
    dich = -1;
  buildBang({ x: 200, y: 134, w: 880, h: 544, vao: vao });
  buildI(vao, "cb-trai", 210, 144, 350, 524);
  vao.append(u(t("div", "mvcb-phai"), { x: 570, y: 144, w: 500, h: 524 }));
  buildI(vao, "cb-mota", 592, 163, 456, 132);
  buildT(vao, LABELS.mota, "mvcb-mota", 603, 176, 430, 100);
  let ag = Yt.map((item, index) => {
    let neo = u(t("div", "mvcb-o mvpt-o"), item);
    neo.dataset.slot = String(index);
    neo.dataset.vlTap = "1";
    let oHinhElement = t("img", "mvcb-o-hinh");
    oHinhElement.alt = "";
    oHinhElement.draggable = false;
    neo.append(
      t("div", "mvc-o-chon"),
      t("div", "mvcb-o-khung"),
      oHinhElement,
      buildChon("mvcb-o-so", String((index + 1) % 10)),
    );
    getBuff(neo, item.w, item.h, 6);
    neo.addEventListener("click", () => ap(index));
    p(neo, (xuyen) => {
      let aL = ah(index),
        def = aL && aL.known ? aL.known.def : null;
      return def ? buildTa(neo, a6.tipModel(def, model.known.get(def.id) || null), xuyen) : null;
    });
    vao.append(neo);
    return { n: neo, ic: oHinhElement };
  });
  buildNut({
    kieu: "nho-vang",
    chu: LABELS.huongDan,
    x: 920,
    y: 608,
    w: 130,
    vao: vao,
    onBam: () => bus.emit("skill:guide", { from: from }),
  }).classList.add("mvpt-huong-dan");
  function ah(index) {
    let aH = Y(ad(), index),
      aI = ae();
    if (!aI) {
      return null;
    }
    if (aH.bar >= 0) {
      return (aI.bar && aI.bar[aH.bar]) || null;
    }
    let id = opt("padX" + aH.extra),
      known = id > 0 && typeof aI.known == "function" ? aI.known(id) : null;
    return known ? { known: known } : null;
  }
  function ai(itemId) {
    let aH = game.items && typeof game.items.def == "function" ? game.items.def(itemId) : null;
    return aH && aH.icon > 0 ? aH.icon : 0;
  }
  function aj(dich, skill) {
    al(ak(dich), skill);
    aD();
  }
  function ak(dich) {
    let aH = Y(ad(), dich);
    return aH.bar >= 0 ? aH.bar : 10 + aH.extra;
  }
  function al(aG, skill) {
    V(ae(), opt, (aI, aJ) => ab() && ab().setOpt(aI, aJ), aG, skill);
  }
  function am(tuO, dich) {
    let aI = ah(tuO),
      skill = aI && aI.known ? aI.known.def.id : 0;
    if (!(skill > 0) || tuO === dich) {
      return;
    }
    let aK = ah(dich),
      skill2 = aK && aK.known ? aK.known.def.id : 0,
      aM = ak(tuO),
      aN = ak(dich);
    if (skill2 > 0 && aM >= 10) {
      al(aM, skill2);
      al(aN, skill);
    } else {
      al(aN, skill);
      if (skill2 > 0 && aN >= 10) {
        al(aM, skill2);
      }
    }
    aD();
  }
  function ap(dich2) {
    if (ah(dich2)) {
      dich = dich2;
      aj(dich2, 0);
      buildChon2();
      return;
    }
    dich = dich === dich2 ? -1 : dich2;
    buildChon2();
  }
  function emitSkillPadSet(id) {
    let slot = dich;
    if (slot < 0) {
      slot = Yt.findIndex((item, index) => !ah(index));
    }
    if (slot < 0) {
      buildLopLoiBao(LABELS.chonO);
      return;
    }
    dich = -1;
    aj(slot, id);
    bus.emit("skill:pad-set", { slot: slot, page: ad() });
    buildChon2();
  }
  function ar() {
    let aG = ae(),
      aH = aG && typeof aG.coupleList == "function" ? aG.coupleList() : [],
      aI = [...(model && model.known ? model.known.values() : []), ...aH].filter(
        (item) => item.def.mode !== 2 && item.def.icon > 0,
      );
    return st(W(aI).map((item) => item.def));
  }
  let muc = buildMuc(vao, { ui: a6, model: model, onCham: (id) => emitSkillPadSet(id) }),
    au = 250,
    av = 8,
    record = null;
  function getDich(clientX, clientY) {
    let aI = document.elementFromPoint(clientX, clientY),
      ancestor = aI && aI.closest ? aI.closest(".mvpt-o") : null;
    return ancestor && vao.contains(ancestor) ? Number(ancestor.dataset.slot) : -1;
  }
  function ay() {
    let aG = (event) => {
      event.stopPropagation();
      event.preventDefault();
    };
    addEventListener("click", aG, true);
    setTimeout(() => removeEventListener("click", aG, true), 400);
  }
  function buildKeo() {
    removeEventListener("pointermove", buildBong, true);
    removeEventListener("pointerup", emitSkillPadSet2, true);
    removeEventListener("pointercancel", emitSkillPadSet2, true);
    if (record && record.bong) {
      record.bong.remove();
    }
    ag.forEach((item) => item.n.classList.remove("is-keo"));
    record = null;
  }
  function buildBong(event) {
    if (!record || event.pointerId !== record.id) {
      return;
    }
    let aH = event.clientX - record.x0,
      aI = event.clientY - record.y0;
    if (!record.bong) {
      let aJ = performance.now() - record.t0 >= au,
        distance = Math.hypot(aH, aI);
      if (
        record.tuO >= 0
          ? distance > av
          : aJ
            ? distance > 4
            : Math.abs(aH) > av && Math.abs(aH) > 2 * Math.abs(aI)
      ) {
        let rect = (record.src.querySelector("img") || record.src).getBoundingClientRect(),
          bong = t("img", "mvpt-bong");
        bong.alt = "";
        bong.draggable = false;
        bong.src = getSrc2(record.icon);
        record.w = rect.width * 1.4;
        record.h = rect.height * 1.4;
        bong.style.width = record.w + "px";
        bong.style.height = record.h + "px";
        document.body.append(bong);
        record.bong = bong;
        o(() => null);
      } else {
        if (!aJ && Math.abs(aI) > av) {
          buildKeo();
        }
        return;
      }
    }
    event.stopPropagation();
    event.preventDefault();
    record.bong.style.left = event.clientX - record.w / 2 + "px";
    record.bong.style.top = event.clientY - record.h + "px";
    record.dich = getDich(event.clientX, event.clientY);
    ag.forEach((item, index) => item.n.classList.toggle("is-keo", index === record.dich));
  }
  function emitSkillPadSet2(event) {
    if (!record || event.pointerId !== record.id) {
      return;
    }
    let aH = record;
    buildKeo();
    if (aH.bong) {
      ay();
      if (!(event.type !== "pointerup" || aH.dich < 0)) {
        dich = -1;
        if (aH.tuO < 0) {
          aj(aH.dich, aH.skill);
          bus.emit("skill:pad-set", { slot: aH.dich, page: ad() });
        } else {
          am(aH.tuO, aH.dich);
        }
        buildChon2();
      }
    }
  }
  vao.addEventListener("pointerdown", (event) => {
    if (record) {
      buildKeo();
    }
    let src =
      (event.button || 0) === 0 && event.target.closest
        ? event.target.closest(".mvcb-ban, .mvpt-o")
        : null;
    if (!src) {
      return;
    }
    let tuO = src.classList.contains("mvpt-o") ? Number(src.dataset.slot) : -1,
      aJ = tuO >= 0 ? ah(tuO) : null,
      known =
        tuO >= 0
          ? aJ && aJ.known
          : ae() && typeof ae().known == "function"
            ? ae().known(Number(src.dataset.skill))
            : null,
      def = known ? known.def : null;
    if (!(!def || !(def.icon > 0))) {
      record = {
        id: event.pointerId,
        tuO: tuO,
        skill: def.id,
        icon: def.icon,
        x0: event.clientX,
        y0: event.clientY,
        t0: performance.now(),
        src: src,
        bong: null,
        dich: -1,
        w: 0,
        h: 0,
      };
      addEventListener("pointermove", buildBong, true);
      addEventListener("pointerup", emitSkillPadSet2, true);
      addEventListener("pointercancel", emitSkillPadSet2, true);
    }
  });
  let timer = 0;
  function aD() {
    clearTimeout(timer);
    timer = setTimeout(buildChon2, 400);
  }
  let json = "";
  function buildChon2() {
    if (vao.classList.contains("hidden")) {
      return;
    }
    let ids = [];
    ag.forEach((item, index) => {
      let aL = ah(index),
        known = aL && aL.known ? aL.known : null,
        icon = known ? known.def.icon | 0 : aL ? ai(aL.itemId) : 0;
      if (known) {
        ids.push(known.def.id);
      }
      item.n.classList.toggle("is-chon", index === dich);
      item.n.classList.toggle("is-co", icon > 0);
      if (icon > 0) {
        let src = getSrc2(icon);
        if (item.ic.getAttribute("src") !== src) {
          item.ic.src = src;
        }
      } else {
        item.ic.removeAttribute("src");
      }
      item.n.setAttribute(
        "aria-label",
        "Ô\x20" + (index + 1) + ":\x20" + (known ? known.def.name : aL ? "vật phẩm" : "trống"),
      );
    });
    let aH = ar(),
      json2 = JSON.stringify([aH.map((item) => item.map((item) => item.id)), ids]);
    if (json2 !== json) {
      json = json2;
      muc(aH, ids);
    }
  }
  bus.on("skill:learned", buildChon2);
  bus.on("settings:changed", (payload) => {
    if (
      payload &&
      typeof payload.key == "string" &&
      (payload.key.startsWith("padX") || payload.key === "padPage")
    ) {
      buildChon2();
    }
  });
  return {
    el: vao,
    ve: buildChon2,
    mo() {
      vao.classList.remove("hidden");
      dich = -1;
      json = "";
      buildChon2();
    },
    an() {
      vao.classList.add("hidden");
      clearTimeout(timer);
      buildKeo();
    },
    get dang() {
      return !vao.classList.contains("hidden");
    },
    get chon() {
      return dich;
    },
    get trang() {
      return ad();
    },
  };
}
export { buildPane2, getSkillGuide };
