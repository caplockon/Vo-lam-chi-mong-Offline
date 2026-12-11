import "./1-build-chinh.js";
import {
  D as getXem,
  F as buildNut,
  G as getTick,
  L as getLuckSo,
  ca as buildLuoi,
  p as w,
  q as x,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { A as mode, a as VALUE_45, b as E, c as F } from "../../game/network-and-world.js";
import { M as type, P as T, q as U } from "../../ui-kit/art-loader.js";
import { buildT, khe } from "./1-build-chinh.js";
function suaBoCuc(a0) {
  let { TEXT: text } = a0,
    frame = buildFrame({ ten: "mdk-sua-bo-cuc", an: true, z: 66 });
  getXem({ x: 290, y: 4, w: 700, h: 178, kieu: "toi", vao: frame });
  frame.append(x(w("div", "mdk-t mdk-huong-dan", text.editTitle), { x: 300, y: 10, w: 680 }));
  buildT(frame, text.preset, 308, 40, 100);
  let ticks = [];
  for (let index = 0; index < a0.PRESETS; index++) {
    ticks.push(
      getTick({
        chu: String(index + 1),
        x: 412 + index * 60,
        y: 40,
        khe: khe,
        vao: frame,
        onDoi: () => {
          a0.setPreset(index);
          a4();
        },
      }),
    );
  }
  let a4 = () => ticks.forEach((tick, index) => tick.datBat(a0.preset() === index)),
    a5 = [
      [false, text.dragOne],
      [true, text.dragGroup],
    ].map(([drag, chu], index) =>
      getTick({
        chu: chu,
        x: 622 + index * 150,
        y: 40,
        khe: khe,
        vao: frame,
        onDoi: () => a0.setDrag(drag),
      }),
    ),
    markDrag = (aj) => a5.forEach((item, index) => item.datBat((index === 1) == !!aj));
  markDrag(false);
  let tElement = x(w("div", "mdk-t mdk-ten", text.none), { x: 308, y: 90, w: 220 });
  frame.append(tElement);
  buildT(frame, text.size, 532, 90, 52);
  let luckSo = getLuckSo({
    x: 584,
    y: 84,
    w: 56,
    kheY: 8,
    ...a0.size,
    buoc: a0.size.step,
    vao: frame,
    onDoi: (w) => a0.setSize(w, true),
  });
  buildT(frame, text.alpha, 752, 90, 50);
  let luckSo2 = getLuckSo({
    x: 802,
    y: 84,
    w: 56,
    kheY: 8,
    ...a0.alpha,
    buoc: a0.alpha.step,
    vao: frame,
    onDoi: (aj) => a0.setAlpha(aj, true),
  });
  luckSo.el.classList.add("mdk-co");
  luckSo2.el.classList.add("mdk-ro");
  let aa = (chu, x, onBam, am) => {
      let nut = buildNut({
        kieu: "nho",
        chu: chu,
        x: x,
        y: 132,
        w: 160,
        khe: { x: 10, y: 8 },
        vao: frame,
        onBam: onBam,
      });
      nut.classList.add(am);
      return nut;
    },
    catElement = aa(text.stow, 308, a0.stow, "mdk-cat");
  aa(text.tray, 478, a0.tray, "mdk-luoi");
  aa(text.reset, 648, a0.reset, "mdk-mac-dinh");
  aa(text.done, 818, a0.done, "mdk-luu");
  let vao = w("div", "mdk-chieu hidden");
  frame.append(vao);
  getXem({ x: 290, y: 188, w: 550, h: 74, kieu: "toi", vao: vao });
  let list = [],
    luoi = buildLuoi({
      x: 304,
      y: 200,
      cot: 7,
      hang: 1,
      co: 50,
      buocX: 58,
      tong: 0,
      vao: vao,
      layDo: (aj) => ({ hinh: list[aj].icon, chon: list[aj].on, nhan: list[aj].name }),
      onBam: (aj) => list[aj] && list[aj].pick(),
    }),
    af = null,
    nut = buildNut({
      kieu: "nho",
      chu: text.empty,
      x: 718,
      y: 205,
      w: 110,
      khe: { x: 10 },
      vao: vao,
      onBam: () => af && af(),
    });
  nut.classList.add("mdk-bo-trong");
  return {
    root: frame,
    get mo() {
      return !frame.classList.contains("hidden");
    },
    hien: () => frame.classList.remove("hidden"),
    an: () => frame.classList.add("hidden"),
    markDrag: markDrag,
    sync: () => a4(),
    hienChon(aj) {
      tElement.textContent = aj.label;
      luckSo.datGiaTri(aj.size);
      luckSo.datTat(aj.sizeOff);
      luckSo2.datGiaTri(aj.alpha);
      catElement.classList.toggle("hidden", !aj.stow);
      vao.classList.toggle("hidden", aj.slot < 0);
      a4();
    },
    veChieu(list2, ak) {
      list = list2;
      af = ak;
      nut.classList.toggle("hidden", !ak);
      luoi.datTong(list2.length);
    },
  };
}
var Uo =
  ".mkh button, .mkh-nv, .mkh-chat, .mkh-nvu, .mkh-dk, .mkh-chinh, .mkh-luoi > *, .vl-pad > .vl-ctl";
var uo =
  ".hud > .hud-target, .mkh-bo-chon, #ui > :is(.sg-cast, .mount-cast, .ar-cast, .am-bar), #ui > .ico-tips-center > *";
var Yo = Uo + ",\x20" + uo;
var VALUE_2 = 2;
var VALUE_40 = 40;
var VALUE_5 = 5;
var VALUE_22 = 2;
var Qo = (a0, item) =>
  a0.left < item.right + VALUE_2 &&
  item.left < a0.right + VALUE_2 &&
  a0.top < item.bottom + VALUE_2 &&
  item.top < a0.bottom + VALUE_2;
var Ht = (element) =>
  element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden";
function Jo(rect) {
  return [...document.querySelectorAll(Yo)]
    .filter((element) => !element.closest(".guide-bar") && Ht(element))
    .map(ti)
    .filter((item) => item.width > 0 && item.height > 0 && item.width < rect.width * 0.9);
}
function Fn(element) {
  let transform = element.style.transform;
  if (!transform) {
    return element.getBoundingClientRect();
  }
  element.style.transform = "";
  let rect = element.getBoundingClientRect();
  element.style.transform = transform;
  return rect;
}
function ti(element) {
  let a1 = Fn(element);
  if (!element.matches(".ico-tip") || !element.offsetWidth) {
    return a1;
  }
  let computedStyle = getComputedStyle(element, "::after"),
    a3 = a1.width / element.offsetWidth,
    [first, second, third, fourth] = [
      computedStyle.left,
      computedStyle.top,
      computedStyle.width,
      computedStyle.height,
    ].map(parseFloat);
  if (![first, second, third, fourth].every(Number.isFinite)) {
    return a1;
  }
  let left = Math.min(a1.left, a1.left + first * a3),
    top = Math.min(a1.top, a1.top + second * a3);
  return new DOMRect(
    left,
    top,
    Math.max(a1.right, a1.left + (first + third) * a3) - left,
    Math.max(a1.bottom, a1.top + (second + fourth) * a3) - top,
  );
}
function ni(a0, a1) {
  let parentElement = a0.parentElement;
  if (!a1 || !parentElement) {
    return [];
  }
  let rect = parentElement.getBoundingClientRect(),
    rect2 = a0.getBoundingClientRect(),
    a5 = rect2.height / (a0.offsetHeight || rect2.height || 1),
    scale = (window.visualViewport && window.visualViewport.scale) || 1,
    a7 = VALUE_40 / scale,
    a8 = Math.max(VALUE_45 * a5, a7),
    a9 = Jo(rect),
    element = document.querySelector(".mkh-nvu"),
    ab = element && Ht(element) ? Fn(element) : null,
    element2 = document.querySelector(".mkh-i-kenh"),
    ad = element2 && Ht(element2) ? Fn(element2) : null,
    ae = ab
      ? ab.right + VALUE_2 + 1 - 25 * a5 + a7 / 2
      : Math.max(
          rect.left + a7 / 2 - 25 * a5,
          ad ? (ad.left + ad.right) / 2 - 25 * a5 : rect2.left,
        ),
    af = ab ? ab.top - 25 * a5 + a7 / 2 : ad ? ad.bottom + VALUE_2 + a7 / 2 - 25 * a5 : rect2.top,
    ag = [...document.querySelectorAll(".mkh-chat-the, .mkh-chat")]
      .filter(Ht)
      .map((item) => item.getBoundingClientRect().top),
    ah = Math.min(rect.bottom, ...ag) - VALUE_2,
    aj = (am, an) => ({
      left: am + 25 * a5 - a7 / 2,
      top: an + 25 * a5 - a7 / 2,
      right: am + 25 * a5 + a7 / 2,
      bottom: an + 25 * a5 + a7 / 2,
    }),
    list = [];
  for (let index = 0; index < VALUE_22 && list.length < Math.min(a1, VALUE_5); index++) {
    let an = af;
    for (; list.length < Math.min(a1, VALUE_5);) {
      let ap = aj(ae + index * a8, an);
      if (ap.bottom > ah) {
        break;
      }
      let aq = a9.find((item) => Qo(ap, item));
      if (ap.right <= rect.right && !aq) {
        list.push({ x: (ae + index * a8 - rect2.left) / a5, y: (an - rect2.top) / a5 });
        an += a8;
      } else {
        an +=
          aq && aq.top <= ap.top && aq.bottom + VALUE_2 - ap.top < a8
            ? aq.bottom + VALUE_2 - ap.top + 0.01
            : a8;
      }
    }
  }
  for (; list.length < a1;) {
    list.push({ x: 0, y: 0, an: true });
  }
  let al = [...document.querySelectorAll(".tci-box")]
    .filter(Ht)
    .map((item) => item.getBoundingClientRect());
  if (al.length) {
    list.forEach((item, index) => {
      let record = {
          left: rect2.left + item.x * a5 + 5 * a5,
          top: rect2.top + item.y * a5 + 5 * a5,
        },
        record2 = {
          left: record.left,
          top: record.top,
          right: record.left + 40 * a5,
          bottom: record.top + 40 * a5,
        };
      if (
        !item.an &&
        al.some(
          (item) =>
            record2.left < item.right &&
            item.left < record2.right &&
            record2.top < item.bottom &&
            item.top < record2.bottom,
        )
      ) {
        list[index] = { ...item, an: true };
      }
    });
  }
  return list;
}
function buildWrap(a0) {
  E(ni);
  let a1 = () => requestAnimationFrame(() => F());
  addEventListener("resize", () => setTimeout(a1, 350));
  a0(a1);
  let element = document.querySelector(".mkh-nvu");
  if (element && typeof ResizeObserver == "function") {
    new ResizeObserver(a1).observe(element);
  }
  let element2 = document.getElementById("ui");
  if (element2) {
    element2.addEventListener(
      "transitionend",
      (event) => event.target instanceof Element && event.target.closest(".ico-tips") && a1(),
      true,
    );
  }
  if (element2 && typeof MutationObserver == "function") {
    let a5 = (addedNode) => {
      if (!addedNode.__daiNhac) {
        addedNode.__daiNhac = true;
        new MutationObserver(a1).observe(addedNode, {
          attributes: true,
          attributeFilter: ["style", "class"],
          subtree: true,
        });
      }
    };
    new MutationObserver((a6) => {
      a6.forEach((item) =>
        item.addedNodes.forEach(
          (addedNode) =>
            addedNode.classList && addedNode.classList.contains("tci-wrap") && a5(addedNode),
        ),
      );
      if (
        a6.some((item) =>
          [...item.addedNodes, ...item.removedNodes].some(
            (item) => item.classList && item.classList.contains("tci-wrap"),
          ),
        )
      ) {
        a1();
      }
    }).observe(element2, { childList: true });
    element2.querySelectorAll(":scope > .tci-wrap").forEach(a5);
  }
  let joined = "";
  setInterval(() => {
    let joined2 = [...document.querySelectorAll(uo)]
      .filter(Ht)
      .map((item) => {
        let rect = item.getBoundingClientRect();
        return [rect.left, rect.top, rect.right, rect.bottom].map(Math.round).join(",");
      })
      .join(";");
    if (joined2 !== joined) {
      joined = joined2;
      a1();
    }
  }, 500);
  a1();
  return a1;
}
var VALUE_100 = 100;
var ht = {
  tip: "Tin bế quan",
  tipPhu: "Ngồi thiền · cưỡi thú · bế quan — không còn nổi che màn",
  tb: "Thông báo",
  tbPhu: "Lời hệ thống tự phát và lời do mình bấm — giữ 100 dòng gần nhất",
  dangNgoi: (a0) => "Đang ngồi thiền — đã ngồi " + a0 + " phút",
  khongNgoi: "Đang không ngồi thiền",
  congDon: "Cộng dồn phiên này: ",
  rong: "Chưa có thông báo.",
  rongTip: "Chưa có tin bế quan.",
  xoa: "Xoá danh sách",
};
var go = {
  bq: ["Ngồi thiền", "is-bq"],
  he: ["Hệ thống", "is-he"],
  tt: ["Thành tựu", "is-tt"],
  tr: ["Trạng thái", "is-tr"],
  ban: ["Mình bấm", "is-ban"],
  pk: ["Bị tấn công", "is-pk"],
};
var ei = /( đang tấn công bạn!$|^Bị .+ đánh bại)/;
var ko = (hours) => (hours < 10 ? "0" : "") + hours;
var oi = (a0) => {
  let date = new Date(a0);
  return ko(date.getHours()) + ":" + ko(date.getMinutes());
};
var yo = (a0) => Math.max(0, Math.round(a0)).toLocaleString("vi-VN");
function ii(payload) {
  if (ei.test(String(payload.text || ""))) {
    return "pk";
  }
  if (payload.noi) {
    return "ban";
  }
  let a1 = String(payload.text || "");
  return /thành tựu/i.test(a1)
    ? "tt"
    : payload.type === type || /trạng thái/i.test(a1)
      ? "tr"
      : "he";
}
function si(payload, ngoi) {
  return payload.beQuan ||
    (ngoi && payload.tuCo && !payload.noi && (payload.loai === "exp" || payload.loai === "qi"))
    ? "tip"
    : "tb";
}
function buildTinI({ f: a0, dz: a1, nutHinh, bus }) {
  T.vaoDanhSach = true;
  let tip = { ds: [], moi: 0, demNhip: false, bq: null, ngoi: false, batDau: 0, kn: 0, ck: 0 },
    record = { ds: [], moi: 0 },
    text = "",
    list = [864, 784, 644, 644],
    iTb = nutHinh(
      "mkh-tin-i mkh-i-thong-bao mkh-tren-sb",
      { x: list[0], y: list[2], w: 44, h: 44, ax: "c", ay: "b" },
      () => moBang(text === "tb" ? "" : "tb"),
    ),
    iTip = nutHinh(
      "mkh-tin-i mkh-i-tin-bq mkh-tren-sb",
      { x: list[1], y: list[3], w: 44, h: 44, ax: "c", ay: "b" },
      () => moBang(text === "tip" ? "" : "tip"),
    );
  iTb.setAttribute("aria-label", ht.tb);
  iTip.setAttribute("aria-label", ht.tip);
  let tinSoElement = w("span", "mkh-tin-so hidden"),
    tinSoElement2 = w("span", "mkh-tin-so hidden");
  iTb.append(tinSoElement);
  iTip.append(tinSoElement2);
  let buildTin = (av, tip, tbPhu) => {
      let ay = a1(w("div", "mkh-tin mk-hop-meo mk-meo hidden " + av), {
        x: 420,
        y: 106,
        w: 440,
        h: 330,
        ax: "c",
        ay: "b",
      });
      ay.style.left = "max(calc(50% - 220px), 433px)";
      ay.style.right = "max(calc(50% - 220px), 436px)";
      ay.style.width = "auto";
      ay.append(w("div", "mkh-tin-tieu", tip), w("div", "mkh-tin-phu", tbPhu));
      let nut = buildNut({ kieu: "x", nhan: "Đóng", onBam: () => moBang("") });
      nut.classList.add("mkh-tin-x");
      ay.append(nut);
      a0.append(ay);
      return ay;
    },
    bTip = buildTin("is-tip", ht.tip, ht.tipPhu),
    tinTheElement = w("div", "mkh-tin-the mkh-tin-phien"),
    tinTheElement2 = w("div", "mkh-tin-the mkh-tin-bq hidden"),
    tinBqChuElement = w("div", "mkh-tin-bq-chu"),
    nut = buildNut({
      kieu: "nho",
      w: 220,
      chu: "",
      onBam: () => tip.bq && tip.bq.nhan && tip.bq.nhan(),
    });
  nut.classList.add("mkh-tin-bq-nut");
  tinTheElement2.append(tinBqChuElement, nut);
  let tinDsElement = w("div", "mkh-tin-ds");
  bTip.append(tinTheElement, tinTheElement2, tinDsElement);
  let bTb = buildTin("is-tb", ht.tb, ht.tbPhu),
    tinDsElement2 = w("div", "mkh-tin-ds"),
    nut2 = buildNut({
      kieu: "nho",
      w: 170,
      chu: ht.xoa,
      onBam: () => {
        record.ds.length = 0;
        record.moi = 0;
        buildTinSoXanh();
      },
    });
  nut2.classList.add("mkh-tin-xoa");
  bTb.append(tinDsElement2, nut2);
  let buildTinDong = (av) => {
      let tinDongElement = w("div", "mkh-tin-dong"),
        [first, second] = go[av.loai] || go.he,
        span = w("span", "mkh-tin-chu");
      if (av.chu.includes("ξ")) {
        U(span, av.chu);
      } else {
        span.textContent = av.chu.replace(/<[^>]*>/g, "");
      }
      tinDongElement.append(
        w("span", "mkh-tin-gio", oi(av.at)),
        w("span", "mkh-tin-loai " + second, first),
        span,
      );
      if (av.n > 1) {
        tinDongElement.append(w("span", "mkh-tin-lap", "×" + av.n));
      }
      return tinDongElement;
    },
    buildTinDong2 = (tinDsElement, aw, rong) => {
      tinDsElement.textContent = "";
      if (aw.length === 0) {
        tinDsElement.append(w("div", "mkh-tin-dong is-rong", rong));
        return;
      }
      tinDsElement.append(...aw.map(buildTinDong));
    },
    buildTron = (tinSoElement, moi, ax) => {
      tinSoElement.classList.toggle("hidden", moi <= 0 && !ax);
      tinSoElement.classList.toggle("is-tron", moi <= 0 && ax);
      tinSoElement.textContent = moi > 0 ? (moi > 99 ? "99+" : String(moi)) : "";
    };
  function buildTinSoXanh() {
    buildTron(tinSoElement2, tip.moi, !!tip.bq);
    buildTron(tinSoElement, record.moi, false);
    bus.emit("mkh:tin-so", tip.moi + record.moi);
    if (text === "tip") {
      tinTheElement.textContent = "";
      tinTheElement.append(
        w(
          "b",
          "",
          tip.ngoi ? ht.dangNgoi(Math.floor((Date.now() - tip.batDau) / 60000)) : ht.khongNgoi,
        ),
      );
      if (tip.ngoi || tip.kn > 0 || tip.ck > 0) {
        tinTheElement.append(
          w("br"),
          ht.congDon + "Kinh nghiệm ",
          w("span", "mkh-tin-so-xanh", "+" + yo(tip.kn)),
          " · Chân khí ",
          w("span", "mkh-tin-so-xanh", "+" + yo(tip.ck)),
        );
      }
      tinTheElement2.classList.toggle("hidden", !tip.bq);
      if (tip.bq) {
        tinBqChuElement.textContent = "";
        tinBqChuElement.append(w("b", "", tip.bq.tieuDe || ""), "\x20" + (tip.bq.loi || ""));
        nut.textContent = tip.bq.nutChu || "";
      }
      buildTinDong2(tinDsElement, tip.ds, ht.rongTip);
    } else {
      if (text === "tb") {
        buildTinDong2(tinDsElement2, record.ds, ht.rong);
      }
    }
  }
  function moBang(av) {
    text = av;
    bTip.classList.toggle("hidden", av !== "tip");
    bTb.classList.toggle("hidden", av !== "tb");
    iTip.classList.toggle("is-bat", av === "tip");
    iTb.classList.toggle("is-bat", av === "tb");
    document.documentElement.classList.toggle("mkh-tin-mo", !!av);
    if (av === "tip") {
      tip.moi = 0;
      tip.demNhip = false;
    } else {
      if (av === "tb") {
        record.moi = 0;
      }
    }
    buildTinSoXanh();
  }
  document.addEventListener(
    "pointerdown",
    (event) => {
      let target = event.target;
      if (
        text &&
        !bTip.contains(target) &&
        !bTb.contains(target) &&
        !iTip.contains(target) &&
        !iTb.contains(target)
      ) {
        moBang("");
      }
    },
    true,
  );
  let au = (av, aw) => {
    let ax = av[0];
    return ax && ax.chu === aw.chu && ax.loai === aw.loai
      ? ((ax.n = (ax.n || 1) + 1), (ax.at = aw.at), true)
      : (av.unshift(aw), av.length > VALUE_100 && (av.length = VALUE_100), false);
  };
  bus.on("notice:phai", (payload) => {
    if (!payload || typeof payload.text != "string" || payload.text === "") {
      return;
    }
    let now = Date.now();
    if (si(payload, tip.ngoi) === "tip") {
      let flag = !payload.beQuan;
      if (flag && payload.so > 0) {
        tip[payload.loai === "qi" ? "ck" : "kn"] += payload.so;
      }
      let ay = au(tip.ds, { at: now, chu: payload.text, loai: "bq" });
      if (text !== "tip" && (!ay || tip.moi === 0) && (!flag || !tip.demNhip)) {
        tip.moi++;
        tip.demNhip = tip.demNhip || flag;
      }
    } else {
      let loai = ii(payload),
        aA = au(record.ds, { at: now, chu: payload.text, loai: loai });
      if (text !== "tb" && (!aA || record.moi === 0)) {
        record.moi++;
      }
    }
    buildTinSoXanh();
  });
  bus.on("dazuo:self", (payload) => {
    let ngoi = !!payload && payload.mode !== mode;
    if (ngoi && !tip.ngoi) {
      tip.batDau = Date.now();
      tip.kn = 0;
      tip.ck = 0;
    }
    tip.ngoi = ngoi;
    buildTinSoXanh();
  });
  bus.on("biguan:tip", (payload) => {
    if (payload && payload.on) {
      if (!tip.bq) {
        au(tip.ds, {
          at: Date.now(),
          chu: (payload.tieuDe || "") + "\x20" + (payload.loi || ""),
          loai: "bq",
        });
        if (text !== "tip") {
          tip.moi++;
        }
      }
      tip.bq = payload;
    } else {
      tip.bq = null;
    }
    buildTinSoXanh();
  });
  setInterval(() => text === "tip" && tip.ngoi && buildTinSoXanh(), 30000);
  buildTinSoXanh();
  return { iTip: iTip, iTb: iTb, bTip: bTip, bTb: bTb, moBang: moBang, tip: tip, tb: record };
}
export { buildTinI, buildWrap, suaBoCuc };
