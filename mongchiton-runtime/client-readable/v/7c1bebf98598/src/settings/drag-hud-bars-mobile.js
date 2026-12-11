import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  p,
  q as f,
  t as buildAn,
} from "../ui-kit/mobile-window.js";
import { e as VL_RAW } from "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import { i as buildLabel } from "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VLCM_M_THANH = "vlcm.m.thanh.",
  THEM = "them-",
  LABELS = {
    xianshi: "Phúc Lợi",
    discord: "Discord",
    rank: "Đua Top",
    zhizhan: "Cổ Lôi",
    qianzhuang: "Tiền Trang",
  },
  nt = [
    ["hao-huu", "Bạn bè", ".mkh-i-g-hao-huu"],
    ["bang-hoi", "Bang hội", ".mkh-i-g-bang-hoi"],
    ["to-doi", "Tổ đội", ".mkh-i-g-to-doi"],
    ["nhiem-vu", "Nhiệm vụ", ".mkh-i-g-nhiem-vu"],
    ["hoat-dong", "Hoạt động", ".mkh-i-g-hoat-dong"],
    ["ruong-dong", "Rương động", ".mkh-i-g-ruong-dong"],
    ["bxh", "Xếp hạng", ".mkh-i-g-bxh"],
    ["chien-luc", "Chiến lực", ".mkh-i-g-chien-luc"],
    ["cai-dat", "Thiết lập", ".mkh-i-g-cai-dat"],
    ["vo-cong", "Võ Công", ".mkh-i-vo-cong"],
    ["thu-cuoi", "Thú Cưỡi", ".mkh-i-thu-cuoi"],
    ["nhan-vat", "Nhân Vật", ".mkh-i-nhan-vat"],
    ["tui-do", "Túi Đồ", ".mkh-i-tui-do"],
  ];
function ft(k) {
  k.addStyle("css/m/keo-tha-thanh.css");
  let timer = setInterval(() => {
    let element = document.querySelector(".mkh-sub");
    if (element) {
      clearInterval(timer);
      buildHang(k, element);
    }
  }, 500);
}
function ht(record, them, key) {
  let record2 = {};
  for (let [key2, entry] of Object.entries(record)) {
    if (entry !== key && key2 !== them) {
      record2[key2] = entry;
    }
  }
  if (key !== them) {
    record2[them] = key;
  }
  return record2;
}
function buildHang(l, element) {
  let n = (() => {
      try {
        return window.localStorage;
      } catch {
        return null;
      }
    })(),
    o = () => (l.game && l.game.self ? l.game.self.id | 0 : 0),
    r = -1,
    record = {},
    u = () => {
      let al = o();
      if (al !== r) {
        r = al;
        record = {};
        try {
          let parsed = al && n ? JSON.parse(n.getItem(VLCM_M_THANH + al) || "null") : null;
          if (parsed && typeof parsed == "object" && !Array.isArray(parsed)) {
            for (let [key, entry] of Object.entries(parsed)) {
              if (typeof entry == "string") {
                record[key] = entry;
              }
            }
          }
        } catch {}
      }
    },
    v = () => {
      let al = o();
      try {
        if (al && n) {
          if (Object.keys(record).length) {
            n.setItem(VLCM_M_THANH + al, JSON.stringify(record));
          } else {
            n.removeItem(VLCM_M_THANH + al);
          }
        }
      } catch {}
    },
    buildHang = () => {
      let al = buildLabel().map((item) => ({
          key: item.key,
          ten: LABELS[item.key] || item.el.dataset.mttNhan || item.label,
          el: item.el,
          sk: true,
        })),
        element2 = element.querySelector(".mkh-sub-ch");
      if (element2) {
        al.push({ key: "cua-hang", ten: "Cửa Hàng", el: element2, sk: false });
      }
      for (let [key, ten, third] of nt) {
        let element = document.querySelector(".mkh " + third);
        if (element) {
          al.push({ key: key, ten: ten, el: element, sk: false });
        }
      }
      return al;
    },
    J = (item) => !item.sk || !item.el.classList.contains("hidden"),
    buildThem = (al) => {
      if (!al || !element.contains(al)) {
        return null;
      }
      let ancestor = al.closest(".hud-event, .mkh-sub-ch");
      if (!ancestor) {
        return null;
      }
      if (ancestor.classList.contains("mtt-them")) {
        return ancestor.classList.contains("hidden") ? null : ancestor.dataset.o;
      }
      let an = buildHang().find((item) => item.el === ancestor);
      return an ? an.key : null;
    },
    map = new Map(),
    buildThay = (item) => {
      if (!map.has(item.key) && !item.el.classList.contains("mtt-thay")) {
        let computedStyle = getComputedStyle(item.el),
          float = parseFloat(computedStyle.width) || 60,
          float2 = parseFloat(computedStyle.height) || 60,
          ap = computedStyle.backgroundSize
            .split("\x20")
            .map((item, index) =>
              item.endsWith("%")
                ? (parseFloat(item) / 100) * (index ? float2 : float)
                : parseFloat(item) || (index ? float2 : float),
            ),
          aq = computedStyle.backgroundPosition
            .split("\x20")
            .map((item) => (item.endsWith("%") ? 0 : parseFloat(item) || 0));
        if (computedStyle.backgroundImage && computedStyle.backgroundImage !== "none") {
          map.set(item.key, {
            img: computedStyle.backgroundImage,
            w: float,
            h: float2,
            sw: ap[0],
            sh: ap[1] === undefined ? ap[0] : ap[1],
            px: aq[0],
          });
        }
      }
      return map.get(item.key) || null;
    },
    a0 = (al, thay, height) => {
      let ao = height / thay.h;
      al.style.setProperty("--mtt-img", thay.img);
      al.style.setProperty("--mtt-w", thay.w * ao + "px");
      al.style.setProperty("--mtt-h", height + "px");
      al.style.setProperty("--mtt-size", thay.sw * ao + "px " + thay.sh * ao + "px");
      al.style.setProperty("--mtt-pos", thay.px * ao + "px 0");
    },
    a1 = false,
    goiY = null,
    a3 = false,
    buildLabel2 = () => {
      u();
      let hang = buildHang(),
        map = new Map(hang.map((item) => [item.key, item]));
      for (let item of hang) {
        buildThay(item);
      }
      for (let ao of hang) {
        if (!ao.el || !element.contains(ao.el)) {
          continue;
        }
        let item = map.get(record[ao.key]),
          thay = item && J(item) ? buildThay(item) : null;
        if (thay) {
          a0(ao.el, thay, 60);
          ao.el.dataset.thay = item.key;
          ao.el.setAttribute("aria-label", item.ten);
          if (!ao.el.classList.contains("mtt-thay")) {
            ao.el.classList.add("mtt-thay");
          }
        } else {
          if (ao.el.classList.contains("mtt-thay")) {
            ao.el.classList.remove("mtt-thay");
            delete ao.el.dataset.thay;
            ao.el.setAttribute("aria-label", ao.el.dataset.mttNhan || ao.ten);
          }
        }
      }
      buildHang2(hang, map);
      if (goiY && !a3) {
        goiY.ve();
      }
    },
    a5 = () => element.querySelector(".hud-events"),
    list = [],
    buildEvent = (index) => {
      for (; list.length < index;) {
        let eventElement = p("button", "hud-event mtt-them hidden");
        eventElement.type = "button";
        eventElement.dataset.o = THEM + (list.length + 1);
        eventElement.style.order = String(-1 - list.length);
        list.push(eventElement);
      }
      return list[index - 1];
    },
    max = 0;
  function buildHang2(hang, map) {
    let an = a5(),
      element2 = element.querySelector(".mkh-sub-hang"),
      offsetParent = element.offsetParent;
    if (!an || !element2 || !offsetParent) {
      return;
    }
    for (let count = nt.length; count > max; count--) {
      if (record[THEM + count] && map.get(record[THEM + count])) {
        max = count;
        break;
      }
    }
    let set = new Set();
    for (let as of hang) {
      if (element.contains(as.el) && !(as.sk && as.el.classList.contains("hidden"))) {
        set.add(as.el.dataset.thay || as.key);
      }
    }
    for (let index = 1; index <= Math.max(max, list.length); index++) {
      let event = buildEvent(index),
        aw = event.dataset.o,
        item = index <= max ? map.get(record[aw]) : null;
      if (item && (!J(item) || set.has(item.key))) {
        item = null;
      }
      if (index <= max && !item && !record[aw]) {
        item =
          hang.find(
            (item) => !item.sk && item.key !== "cua-hang" && !set.has(item.key) && buildThay(item),
          ) || null;
      }
      let thay = item ? buildThay(item) : null;
      if (thay) {
        set.add(item.key);
        a0(event, thay, 60);
        event.dataset.thay = item.key;
        event.setAttribute("aria-label", item.ten);
      }
      let flag = !thay;
      if (event.classList.contains("hidden") !== flag) {
        event.classList.toggle("hidden", flag);
      }
      if (!event.classList.contains("mtt-thay")) {
        event.classList.add("mtt-thay");
      }
      if (event.parentNode !== an) {
        an.append(event);
      }
    }
  }
  let buildThay2 = () => {
      let list2 = [];
      for (let am of buildHang()) {
        if (element.contains(am.el) && !am.el.classList.contains("hidden")) {
          list2.push({
            el: am.el,
            o: am.key,
            f:
              am.el.classList.contains("mtt-thay") && am.el.dataset.thay
                ? am.el.dataset.thay
                : am.key,
          });
        }
      }
      for (let an of list) {
        if (!an.classList.contains("hidden") && an.dataset.thay) {
          list2.push({ el: an, o: an.dataset.o, f: an.dataset.thay });
        }
      }
      return list2;
    },
    ab = () => {
      for (let al of list) {
        if (!al.classList.contains("hidden") && al.dataset.thay && !record[al.dataset.o]) {
          record[al.dataset.o] = al.dataset.thay;
        }
      }
    };
  for (let al of buildHang()) {
    al.el.dataset.mttNhan = al.el.getAttribute("aria-label") || al.ten;
  }
  element.addEventListener(
    "click",
    (event) => {
      if (a1 || ac) {
        return;
      }
      let ancestor = event.target.closest && event.target.closest(".mtt-thay");
      if (!ancestor || !element.contains(ancestor)) {
        return;
      }
      event.stopPropagation();
      event.preventDefault();
      let ao = buildHang().find((item) => item.key === ancestor.dataset.thay);
      if (ao) {
        a1 = true;
        try {
          ao.el.click();
        } finally {
          a1 = false;
        }
      }
    },
    true,
  );
  let ac = false;
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    ac = true;
    buildThu();
  });
  element.addEventListener(
    "pointerdown",
    () => {
      ac = false;
    },
    true,
  );
  element.addEventListener(
    "click",
    (event) => {
      if (ac) {
        ac = false;
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
  let buff = p("button", "mkh-nut mtt-but");
  buff.type = "button";
  buff.setAttribute("aria-label", "Sắp xếp thanh");
  buildAn(buff);
  buff.addEventListener("click", () => {
    buff.blur();
    buildThu();
  });
  element.append(buff);
  l.bus.on("thanh:sap-xep", () => buildThu());
  let frameRequest = 0;
  new MutationObserver(() => {
    if (!frameRequest) {
      frameRequest = requestAnimationFrame(() => {
        frameRequest = 0;
        for (let am of buildHang()) {
          if (!am.el.dataset.mttNhan) {
            am.el.dataset.mttNhan = am.el.getAttribute("aria-label") || am.ten;
          }
        }
        buildLabel2();
      });
    }
  }).observe(element, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class"],
  });
  l.bus.on("game:features", () => buildLabel2());
  addEventListener("resize", () => setTimeout(buildLabel2, 300));
  let element2 = element.querySelector(".mkh-sub-hang");
  if (element2) {
    element2.addEventListener("transitionend", () => buildLabel2());
  }
  buildLabel2();
  function buildThu() {
    if (element.classList.contains("is-thu")) {
      let element = document.querySelector(".mkh-sub-mui");
      if (element) {
        element.click();
      }
    }
    if (!goiY) {
      goiY = buildGoiY();
    }
    u();
    goiY.ve();
    goiY.w.hien();
  }
  function buildGoiY() {
    let win = getWin({
      tieuDe: "Sắp xếp thanh",
      x: 280,
      y: 100,
      w: 720,
      h: 590,
      tieuDeW: 300,
      ten: "mtt",
    });
    win.el.append(
      f(
        p(
          "div",
          "mtt-goi-y",
          "Kéo một biểu tượng thả lên một ô của thanh phía trên để thay / đổi chỗ ô đó",
        ),
        { x: 300, y: 146, w: 680 },
      ),
    );
    buildBang({ x: 300, y: 180, w: 680, h: 420, vao: win.el });
    let luoiElement = f(p("div", "mtt-luoi"), { x: 300, y: 180, w: 680, h: 420 });
    win.el.append(luoiElement);
    buildNut({
      chu: "Khôi phục mặc định",
      kieu: "to",
      x: 540,
      y: 612,
      w: 200,
      h: 65,
      vao: win.el,
      onBam: () => {
        record = {};
        v();
        buildLabel2();
      },
    });
    let list = [
      ["thay", "Đang thấy trên thanh", " (ô mờ)"],
      ["chua", "Chưa có trên thanh", " — kéo lên một ô để thay"],
    ];
    return {
      w: win,
      ve: () => {
        let scrollTop = luoiElement.scrollTop;
        luoiElement.textContent = "";
        let set = new Set(buildThay2().map((item) => item.f)),
          record = { thay: [], chua: [] };
        for (let item of buildHang()) {
          let thay = buildThay(item);
          if (!thay || !J(item)) {
            continue;
          }
          let av = set.has(item.key) ? "thay" : "chua",
            aw = p("div", "mtt-o " + VL_RAW + (av === "thay" ? " is-tren" : ""));
          aw.dataset.key = item.key;
          let oHinhElement = p("div", "mtt-o-hinh");
          a0(oHinhElement, thay, 56);
          aw.append(oHinhElement, p("div", "mtt-o-ten", item.ten));
          if (av === "chua") {
            buildDich(aw, thay, item, oHinhElement);
          }
          record[av].push(aw);
        }
        for (let [first, second, third] of list) {
          if (record[first].length) {
            let dauNhomElement = p("div", "mtt-dau-nhom");
            dauNhomElement.append(p("b", null, second), third);
            luoiElement.append(dauNhomElement, ...record[first]);
          }
        }
        luoiElement.scrollTop = scrollTop;
      },
    };
  }
  let ai = () => buildThay2().map((item) => item.el),
    buildThaDuoc = (am) => {
      let an = am ? ai() : [];
      for (let ao of buildThay2()) {
        if (ao.el.classList.contains("mtt-tha-duoc") !== an.includes(ao.el)) {
          ao.el.classList.toggle("mtt-tha-duoc", an.includes(ao.el));
        }
      }
    };
  function buildDich(am, thay, item, oHinhElement) {
    am.addEventListener("pointerdown", (event) => {
      if (event.button > 0) {
        return;
      }
      a3 = true;
      let clientX = event.clientX,
        clientY = event.clientY,
        bongElement = null,
        av = null,
        rect = oHinhElement.getBoundingClientRect();
      try {
        am.setPointerCapture(event.pointerId);
      } catch {}
      let buildDich = (aB) => {
          if (av !== aB) {
            if (av) {
              av.classList.remove("mtt-dich");
            }
            av = aB;
            if (av) {
              av.classList.add("mtt-dich");
            }
          }
        },
        ay = (clientX, clientY) => {
          for (let aD of document.elementsFromPoint(clientX, clientY)) {
            if (buildThem(aD)) {
              let ancestor = aD.closest(".hud-event, .mkh-sub-ch");
              return { o: ai().includes(ancestor) ? ancestor : null };
            }
          }
          return {};
        },
        buildBong = (event2) => {
          if (event2.pointerId === event.pointerId) {
            if (
              !bongElement &&
              Math.hypot(event2.clientX - clientX, event2.clientY - clientY) > 6
            ) {
              bongElement = p("div", "mtt-bong");
              a0(bongElement, thay, rect.height);
              document.body.append(bongElement);
              am.classList.add("is-keo");
              buildThaDuoc(true);
            }
            if (bongElement) {
              bongElement.style.left = event2.clientX - rect.width / 2 + "px";
              bongElement.style.top = event2.clientY - rect.height / 2 + "px";
              buildDich(ay(event2.clientX, event2.clientY).o || null);
            }
          }
        },
        buildKeo = (event2) => {
          if (event2.pointerId !== event.pointerId) {
            return;
          }
          am.removeEventListener("pointermove", buildBong);
          am.removeEventListener("pointerup", buildKeo);
          am.removeEventListener("pointercancel", buildKeo);
          am.classList.remove("is-keo");
          a3 = false;
          let aC =
            event2.type === "pointerup" && bongElement && av && ai().includes(av) ? av : null;
          buildDich(null);
          if (bongElement) {
            bongElement.remove();
            bongElement = null;
          }
          buildThaDuoc(false);
          let them = aC ? buildThem(aC) : null;
          if (them) {
            ab();
            record = ht(record, them, item.key);
            v();
            buildLabel2();
            aC.classList.remove("mtt-nhay");
            aC.offsetWidth;
            aC.classList.add("mtt-nhay");
            setTimeout(() => aC.classList.remove("mtt-nhay"), 1400);
          } else {
            if (goiY) {
              goiY.ve();
            }
          }
        };
      am.addEventListener("pointermove", buildBong);
      am.addEventListener("pointerup", buildKeo);
      am.addEventListener("pointercancel", buildKeo);
    });
  }
}
export { ft as dung, ht as thaVao };
