import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  ea as getArea,
  p as l,
  q as m,
  r as buildChu,
  s as o,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = { x: 304, y: 179, w: 592, h: 497 },
  NUMBERS2 = { x: 228, y: 129, w: 824, h: 547 },
  NUMBERS3 = { x: 916, y: 189, w: 260, h: 427, row: 43, gap: 5 },
  VALUE_376 = 376,
  VALUE_62 = 62,
  yt = { mob: "Điểm đánh quái" };
function gt(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
function K(t, x, y, w) {
  let chu = buildChu(t, "nhan");
  m(chu, { x: x, y: y, w: w });
  chu.style.position = "absolute";
  chu.style.textAlign = "center";
  return chu;
}
function buildChon(t, x, y, w) {
  let chu = buildChu(t, "the-chon");
  m(chu, { x: x, y: y, w: w });
  chu.style.position = "absolute";
  chu.style.textAlign = "center";
  return chu;
}
async function buildNen(I) {
  let element = I.ui.querySelector(".wm-window");
  if (!element) {
    return;
  }
  await gt("css/m/bando.css");
  element.style.display = "none";
  let a0 = (aJ) => element.querySelector(aJ),
    a1 = a0(".wm-close"),
    list = [...element.querySelectorAll(".wm-tab")],
    a3 = a0(".wm-map-box"),
    a4 = a0(".wm-art-view"),
    a5 = a0(".wm-art"),
    list2 = [...element.querySelectorAll(".wm-goto-input")],
    a7 = a0(".wm-goto .wm-btn"),
    element2 = a0(".wm-npc-list"),
    list3 = [...element.querySelectorAll(".wm-check")],
    element3 = a0(".wm-scene-name"),
    element4 = a0(".wm-tag"),
    game = I.game;
  function ad(aJ) {
    game.banDoDi = (game.banDoDi || 0) + 1;
    try {
      return aJ();
    } finally {
      game.banDoDi--;
    }
  }
  let win = getWin({
      tieuDe: "Bản đồ",
      x: 64,
      y: 38,
      w: 1152,
      h: 668,
      tieuDeW: 385,
      ten: "bdm",
      onDong: () => a1.click(),
    }),
    vao = win.el,
    bang = buildBang({ x: 84, y: 119, w: 1112, h: 567, vao: vao }),
    nenElement = l("div", "bdm-nen bdm-nen-hien"),
    nenElement2 = l("div", "bdm-nen bdm-nen-gioi");
  vao.append(nenElement, nenElement2);
  let aj = 0,
    the = getThe({
      ds: ["Hiện tại", "Thế giới"],
      x: 459.5,
      y: 71,
      kieu: "ngang",
      vao: vao,
      chon: 0,
      onChon: (aJ) => {
        the.datChon(aJ);
        list[aJ].click();
        buildActive();
      },
    }),
    vao2 = l("div", "bdm-hien");
  vao.append(vao2);
  vao2.append(
    buildChon("Tìm tọa độ", 151, 137, 86),
    buildChon("Hiển thị bộ lọc", 137, 315, 115),
    buildChon("Hiện tại", 332, 137, 65),
    buildChon("NPC ở khu vực hiện tại", 957, 137, 178),
    K("X", 116, 199, 10),
    K("Y", 201, 199, 10),
  );
  let firstChild = buildChon("", 450, 140, 300),
    trangThaiElement = l("div", "bdm-trang-thai");
  m(trangThaiElement, { x: 758, y: 143, w: 118 });
  vao2.append(firstChild, trangThaiElement);
  let ao = [136, 221].map((x) => {
    let neo = l("input", "bdm-nhap");
    neo.type = "text";
    neo.inputMode = "numeric";
    neo.maxLength = 4;
    neo.addEventListener("input", () => {
      neo.value = neo.value.replace(/[^0-9]/g, "");
    });
    neo.autocomplete = "off";
    m(neo, { x: x, y: 198, w: 50, h: 30 });
    getBuff(neo, 50, 30, { x: 35 });
    vao2.append(neo);
    return neo;
  });
  for (let aJ of ao) {
    aJ.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        aJ.blur();
        onBam();
      }
    });
  }
  function onBam() {
    if (!(ao[0].value === "" || ao[1].value === "")) {
      list2[0].value = ao[0].value;
      list2[1].value = ao[1].value;
      ad(() => a7.click());
    }
  }
  buildNut({
    chu: "Đến vị trí này",
    kieu: "nho",
    x: 114,
    y: 246,
    w: 160,
    h: 40,
    onBam: onBam,
    vao: vao2,
    khe: { y: 20 },
  });
  let list4 = list3.filter((item) => item.dataset.filter !== "player"),
    ar = list4.map((item, index) => {
      let y = VALUE_376 + index * VALUE_62,
        aN = yt[item.dataset.filter] || item.querySelector(".wm-check-label").textContent,
        tick = getTick({
          chu: "",
          x: 114,
          y: y,
          bat: item.classList.contains("is-on"),
          khe: { y: 20 },
          onDoi: () => item.click(),
        }),
        aP = K(aN, 149, y + 2.5, 200);
      aP.style.textAlign = "left";
      aP.addEventListener("click", () => tick.el.click());
      vao2.append(tick.el, aP);
      return tick;
    }),
    mapElement = l("div", "bdm-map");
  m(mapElement, NUMBERS);
  a3.classList.add("bdm-mapbox");
  mapElement.append(a3);
  vao2.append(mapElement);
  let element5 = a3.querySelector("canvas"),
    element6 = a3.querySelector(".wm-tip");
  mapElement.addEventListener(
    "click",
    () => {
      game.banDoDi = (game.banDoDi || 0) + 1;
    },
    true,
  );
  mapElement.addEventListener("click", () => {
    game.banDoDi--;
  });
  let aw = () => {
    let float = Number.parseFloat(element5.style.width) || element5.width || 1,
      float2 = Number.parseFloat(element5.style.height) || element5.height || 1;
    a3.style.width = float + "px";
    a3.style.height = float2 + "px";
    a3.style.left = "0px";
    a3.style.top = "0px";
    a3.style.transform = "scale(" + NUMBERS.w / float + ",\x20" + NUMBERS.h / float2 + ")";
    element6.style.transformOrigin = "0 0";
    element6.style.transform = "scaleX(" + NUMBERS.h / float2 / (NUMBERS.w / float) + ")";
  };
  new MutationObserver(aw).observe(element5, {
    attributes: true,
    attributeFilter: ["style", "width", "height"],
  });
  aw();
  let id = 0,
    list5 = [],
    az = (id, aL) => {
      let aM = list5.find((item) => item.id === id);
      if (aM) {
        aM.pc.dispatchEvent(new MouseEvent(aL ? "mouseenter" : "mouseleave"));
      }
    },
    area = getArea({
      x: NUMBERS3.x,
      y: NUMBERS3.y,
      w: NUMBERS3.w,
      h: NUMBERS3.h,
      dongCao: NUMBERS3.row,
      khe: NUMBERS3.gap,
      kieu: "tron",
      vao: vao2,
      veDong(aK, aL, aM) {
        aM.classList.add("bdm-dong");
        aM.dataset.id = String(aK.id);
        aM.append(l("span", "bdm-dong-trai", aK.sub), l("span", "bdm-dong-phai", aK.name));
      },
      onChon(aK) {
        az(id, false);
        id = aK.id;
        az(id, true);
        nut.datTat(false);
      },
    });
  area.el.classList.add("bdm-ds");
  let nut = buildNut({
      chu: "Tự động đến chỗ này",
      kieu: "nho-vang",
      x: 916,
      y: 626,
      w: 260,
      h: 40,
      tat: true,
      vao: vao2,
      onBam: () => {
        let aK = list5.find((item) => item.id === id);
        if (aK) {
          ad(() => aK.pc.click());
        }
      },
    }),
    buildWar = () => {
      list5 = [...element2.querySelectorAll(".wm-npc-row")]
        .filter((item) => !item.classList.contains("hidden"))
        .map((item) => ({
          id: Number(item.dataset.npc),
          name: item.querySelector(".wm-row-name").textContent,
          sub: (item.querySelector(".wm-row-sub") || { textContent: "" }).textContent,
          pc: item,
        }));
      let index = list5.findIndex((item) => item.id === id);
      if (index < 0) {
        az(id, false);
        index = list5.length > 0 ? 0 : -1;
        id = index === 0 ? list5[0].id : 0;
        nut.datTat(index < 0);
      }
      area.datDs(list5, true);
      area.datChon(index);
    },
    gioiElement = l("div", "bdm-gioi");
  m(gioiElement, NUMBERS2);
  gioiElement.append(a4);
  vao.append(gioiElement);
  let aE = () => {
    let aK = Math.min(NUMBERS2.w / a5.offsetWidth, NUMBERS2.h / a5.offsetHeight);
    a5.style.transform = "scale(" + aK + ")";
    a5.style.transformOrigin = "0 0";
    a5.style.position = "absolute";
    a5.style.left = (NUMBERS2.w - a5.offsetWidth * aK) / 2 + "px";
    a5.style.top = (NUMBERS2.h - a5.offsetHeight * aK) / 2 + "px";
  };
  a4.style.display = "block";
  a4.style.position = "absolute";
  a4.style.inset = "0";
  aE();
  function buildActive() {
    aj = list[1].classList.contains("is-active") ? 1 : 0;
    the.datChon(aj);
    vao2.classList.toggle("hidden", aj !== 0);
    gioiElement.classList.toggle("hidden", aj !== 1);
    nenElement.classList.toggle("hidden", aj !== 0);
    nenElement2.classList.toggle("hidden", aj !== 1);
    bang.classList.toggle("hidden", aj !== 0);
    if (aj === 0) {
      aw();
    } else {
      aE();
    }
  }
  function buildWar2() {
    o(firstChild, element3.textContent || "");
    trangThaiElement.textContent = (element4.textContent || "").replace(/[【】]/g, "");
    trangThaiElement.classList.toggle("is-war", element4.classList.contains("is-war"));
  }
  function buildOn() {
    list4.forEach((item, index) => ar[index].datBat(item.classList.contains("is-on")));
    buildWar();
  }
  let aI = (element, aL, buildWar) => {
    let aN = false;
    new MutationObserver(() => {
      if (!aN) {
        aN = true;
        queueMicrotask(() => {
          aN = false;
          buildWar();
        });
      }
    }).observe(element, aL);
  };
  aI(
    element2,
    { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] },
    buildWar,
  );
  for (let element of list3) {
    aI(element, { attributes: true, attributeFilter: ["class"] }, buildOn);
  }
  for (let element of list) {
    aI(element, { attributes: true, attributeFilter: ["class"] }, buildActive);
  }
  aI(element3, { childList: true, characterData: true, subtree: true }, buildWar2);
  aI(
    element4,
    {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    },
    buildWar2,
  );
  aI(element, { attributes: true, attributeFilter: ["class"] }, () => {
    let flag = !element.classList.contains("hidden");
    if (flag !== win.mo) {
      if (flag) {
        az(id, false);
        id = 0;
        buildActive();
        buildWar2();
        buildOn();
        win.hien();
        aw();
        aE();
      } else {
        win.an();
      }
    }
  });
  buildActive();
  buildWar2();
  buildOn();
  if (!element.classList.contains("hidden")) {
    win.hien();
  }
}
export { buildNen as dung };
