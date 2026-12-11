import "./3-emit-notice.js";
import { a as values } from "../../settings/settings-store.js";
import {
  P as t,
  Q as u,
  a as v,
  b as x,
  c as max2,
  d as VALUE_1_4,
  e as max3,
  k as G,
  m as I,
  n as J,
  o as K,
  v as S,
  w as T,
  x as U,
} from "../../hud/skill-pad.js";
import { x as getSrc3 } from "../../core/environment.js";
import { DONG, THIET_LAP, text6 } from "./3-emit-notice.js";
var blocks = [
  ["mobHideTask", "Nhiệm vụ"],
  ["mobHideEvents", "Nút sự kiện"],
  ["mobHideChat", "Chat"],
  ["mobHideMap", "Bản đồ nhỏ"],
  ["mobHideInfo", "Giờ / FPS / ping"],
  ["mobHideTeam", "Đồng đội"],
];
var pkModes = ["Hòa bình", "Tổ đội", "Bang hội", "Toàn thể"];
var LABELS2 = {
  joy: "Cần điều khiển",
  attack: "Nút Tấn Công",
  jump: "Nút Khinh Công",
  tab: "Nút khoá / đổi mục tiêu",
  pk: "Nút PK",
  pick: "Nút Nhặt",
  auto: "Nút Tự Đánh",
  ride: "Nút Ngựa",
  sit: "Nút Ngồi",
  fly: "Nút Khinh Công (cột trái)",
  m0: "Ô chiêu thú 1",
  m1: "Ô chiêu thú 2",
  m2: "Ô chiêu thú 3",
  m3: "Ô chiêu thú 4",
  m4: "Ô chiêu thú 5",
  act: "Nút Hành động",
  eye: "Nút chế độ PK",
  grid: "Nút lưới chức năng",
  chat: "Nút chat nhanh",
  buff: "Nút BUFF",
  pkf: "Nút PK mọi phím tắt",
  bag: "Nút Hành trang",
  chain: "Nút Chuỗi chiêu",
  p0: "Ô thuốc sinh lực",
  p1: "Ô thuốc nội lực",
  pages: "Dải nút đổi trang chiêu",
  mail: "Nút Phi Cáp Truyền Thư",
  tuchoi: "Nút Tự chơi (nhiệm vụ ngày / tuần)",
};
var LABELS3 = {
  self: "Khung nhân vật",
  map: "Bản đồ nhỏ",
  target: "Khung mục tiêu",
  quest: "Dải nhiệm vụ",
  chat: "Khung chat",
};
var Er = {
  self: [".hud-self"],
  map: [".minimap-panel"],
  target: [".hud-target"],
  quest: [".task-tracker", ".tm-hud"],
  chat: [".chat-log", ".chat-bg", ".chat-tabs", ".chat-input-row"],
};
var LABELS4 = {
  skills: "Cụm chiêu",
  top: "Hàng nút trên",
  left: "Cột trái",
  mount: "Ô chiêu thú",
  joy: "Cần điều khiển",
};
var buildLabel = (b8) =>
  J(b8.id) >= 0
    ? "Ô chiêu " + (J(b8.id) + 1) + " của trang đang hiện"
    : LABELS2[b8.id] || (G(b8.id) && b8.el && b8.el.getAttribute("aria-label")) || b8.id;
var iconPath = (icon) => getSrc3("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
function buildBtn(b8) {
  let { doc, ui: bb, layer, game } = b8;
  function bf(bX, className, textContent) {
    let element = doc.createElement(bX);
    element.className = className;
    if (textContent !== undefined) {
      element.textContent = textContent;
    }
    return element;
  }
  function buildBtn(bX, bY, bZ = "") {
    let c0 = bf("div", "vl-btn " + bZ, bX);
    c0.setAttribute("role", "button");
    c0.addEventListener("click", bY);
    return c0;
  }
  function buildPanelX(bX) {
    let panelXElement = bf("div", "vl-panel-x");
    panelXElement.setAttribute("role", "button");
    panelXElement.setAttribute("aria-label", DONG);
    panelXElement.addEventListener("click", (event) => {
      if (event && typeof event.stopPropagation == "function") {
        event.stopPropagation();
      }
      bX();
    });
    return panelXElement;
  }
  function buildPpRow(bX) {
    let ppRowElement = bf("div", "vl-pp-row");
    ppRowElement.append(bf("div", "vl-pp-label", bX));
    return ppRowElement;
  }
  function buildPpSeg(ppRow, list, bZ) {
    let ppSegElement = bf("div", "vl-pp-seg"),
      c1 = list.map((item) => {
        let btn = buildBtn(item.text, () => bZ(item.value));
        ppSegElement.append(btn);
        return btn;
      });
    ppRow.append(ppSegElement);
    return (c2) =>
      c1.forEach((item, index) => item.classList.toggle("is-on", list[index].value === c2));
  }
  function buildPpRange(ppRow, min, max, step) {
    let input = doc.createElement("input");
    input.className = "vl-pp-range";
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    let out = bf("div", "vl-pp-value");
    ppRow.append(input, out);
    let fill = () => {
      if (typeof input.style.setProperty == "function") {
        input.style.setProperty(
          "--vl-pp-fill",
          String((Number(input.value) - min) / (max - min || 1)),
        );
      }
    };
    input.addEventListener("input", fill);
    return { input: input, out: out, fill: fill };
  }
  function openSetup() {
    bM(padPanel);
    b8.bus.emit("settings:open", { tab: "mobile" });
  }
  function openChain() {
    bM(padPanel);
    b8.bus.emit("pkchain:open", {});
  }
  let bq = null;
  function settingsApi() {
    return {
      TEXT: text6,
      TEXT_SETUP: THIET_LAP,
      BLOCKS: blocks,
      PK_MODES: pkModes,
      opt: b8.opt,
      setOpt: b8.setOpt,
      pkMode: () => (game.pk ? game.pk.mode() : 0),
      setPkMode: (pkMode) => game.pk && game.pk.setMode(pkMode),
      openEdit: () => openEdit(),
      openSetup: openSetup,
      openChain: openChain,
    };
  }
  let padPanel = null;
  b8.bus.on("pk:mode", () => {
    if (padPanel !== null && padPanel.mo) {
      padPanel.sync();
    }
  });
  function buildPadPanel() {
    if (bq !== null && bq.caiDat) {
      return bq.caiDat(settingsApi());
    }
    let root = bf("div", "vl-pad-panel vl-pad-settings hidden");
    root.append(bf("div", "vl-pp-title", text6.settings));
    root.append(buildPanelX(() => bM(padPanel)));
    let list = [],
      ppRowElement = bf("div", "vl-pp-row vl-pp-tabs"),
      list2 = [
        bf("div", "vl-pp-page"),
        bf("div", "vl-pp-page hidden"),
        bf("div", "vl-pp-page hidden"),
      ],
      show = (ck) => {
        list2.forEach((item, index) => item.classList.toggle("hidden", index !== ck));
        ppSeg(ck);
      },
      ppSeg = buildPpSeg(
        ppRowElement,
        [
          { value: 0, text: text6.pageControl },
          { value: 1, text: text6.pageView },
          { value: 2, text: text6.pagePk },
        ],
        show,
      );
    ppSeg(0);
    root.append(ppRowElement, ...list2);
    let c3 = (ck, cm, cp, list3) => {
      let ppRow = buildPpRow(cm),
        ppSeg = buildPpSeg(ppRow, list3, (cv) => b8.setOpt(cp, cv));
      list.push(() => ppSeg(b8.opt(cp)));
      list2[ck].append(ppRow);
    };
    c3(0, text6.move, "padMove", [
      { value: 0, text: text6.moveFree },
      { value: 1, text: text6.moveDir8 },
    ]);
    c3(0, text6.stick, "padStick", [
      { value: 0, text: text6.stickFloat },
      { value: 1, text: text6.stickFixed },
    ]);
    let ppRow = buildPpRow(text6.jump),
      ppRange = buildPpRange(ppRow, 6, 20, 1);
    ppRange.input.addEventListener("input", () => {
      ppRange.out.textContent = ppRange.input.value + text6.tiles;
    });
    ppRange.input.addEventListener("change", () =>
      b8.setOpt("padJump", Math.round(Number(ppRange.input.value))),
    );
    list.push(() => {
      ppRange.input.value = String(b8.opt("padJump"));
      ppRange.out.textContent = b8.opt("padJump") + text6.tiles;
      ppRange.fill();
    });
    list2[0].append(ppRow);
    c3(0, text6.hold, "padHold", [
      { value: 1, text: text6.holdOn },
      { value: 0, text: text6.holdOff },
    ]);
    c3(0, text6.hand, "padHand", [
      { value: 0, text: text6.handRight },
      { value: 1, text: text6.handLeft },
    ]);
    let ppRow2 = buildPpRow(text6.text);
    ppRow2.append(buildBtn(THIET_LAP, () => openSetup()));
    list2[1].append(ppRow2);
    let ppRow3 = buildPpRow(text6.zoom),
      ppRange2 = buildPpRange(ppRow3, values[0], values[values.length - 1], values[1] - values[0]);
    ppRange2.input.setAttribute("aria-label", text6.zoom);
    ppRange2.input.addEventListener("input", () => {
      ppRange2.out.textContent = ppRange2.input.value + "%";
    });
    ppRange2.input.addEventListener("change", () =>
      b8.setOpt("mobZoom", Math.round(Number(ppRange2.input.value))),
    );
    list.push(() => {
      ppRange2.input.value = String(b8.opt("mobZoom"));
      ppRange2.out.textContent = b8.opt("mobZoom") + "%";
      ppRange2.fill();
    });
    list2[1].append(ppRow3);
    c3(1, text6.autoHide, "mobAutoHide", [
      { value: 1, text: text6.autoHideOn },
      { value: 0, text: text6.autoHideOff },
    ]);
    c3(1, text6.focus, "mobFocus", [
      { value: 0, text: text6.off },
      { value: 1, text: text6.on },
    ]);
    let ppRow4 = buildPpRow(text6.blocks);
    ppRow4.classList.add("vl-pp-wide");
    let ppSegElement = bf("div", "vl-pp-seg");
    for (let [first, second] of blocks) {
      let btn = buildBtn(second, () => b8.setOpt(first, b8.opt(first) === 1 ? 0 : 1));
      list.push(() => btn.classList.toggle("is-on", b8.opt(first) !== 1));
      ppSegElement.append(btn);
    }
    ppRow4.append(ppSegElement);
    list2[1].append(ppRow4);
    let ppRow5 = buildPpRow(text6.pkMode);
    ppRow5.classList.add("vl-pp-wide");
    let ce = settingsApi(),
      ppSeg2 = buildPpSeg(
        ppRow5,
        pkModes.map((pkMode, index) => ({ value: index, text: pkMode })),
        ce.setPkMode,
      );
    list.push(() => ppSeg2(ce.pkMode()));
    list2[2].append(ppRow5);
    c3(2, text6.pkLock, "padPkLock", [
      { value: 1, text: text6.pkLockOn },
      { value: 0, text: text6.pkLockOff },
    ]);
    c3(2, text6.pkAfk, "padPkAfk", [
      { value: 0, text: text6.pkAfkGo },
      { value: 1, text: text6.pkStop },
      { value: 2, text: text6.pkCounter },
    ]);
    c3(2, text6.pkPath, "padPkPath", [
      { value: 0, text: text6.pkPathGo },
      { value: 1, text: text6.pkStop },
      { value: 2, text: text6.pkCounter },
    ]);
    let ppRow6 = buildPpRow(text6.chain);
    ppRow6.classList.add("vl-pp-wide");
    ppRow6.append(buildBtn(text6.chainSet, openChain));
    list2[2].append(ppRow6);
    c3(2, text6.chainBasic, "padChainBasic", [
      { value: 1, text: text6.chainBasicOn },
      { value: 0, text: text6.chainBasicOff },
    ]);
    let ppRowElement2 = bf("div", "vl-pp-row vl-pp-foot");
    ppRowElement2.append(
      buildBtn(text6.edit, () => openEdit()),
      buildBtn(THIET_LAP, () => openSetup()),
    );
    root.append(ppRowElement2);
    bb.append(root);
    return bx(root, { sync: () => list.forEach((item) => item()), show: show });
  }
  function bx(root, bY) {
    Object.defineProperty(bY, "mo", { get: () => !root.classList.contains("hidden") });
    return Object.assign(bY, {
      root: root,
      hien: () => root.classList.remove("hidden"),
      an: () => root.classList.add("hidden"),
    });
  }
  let padPanel2 = null,
    ctl = null,
    id = "",
    flag = false,
    record = {
      c: null,
      block: "",
      id: -1,
      ox: 0,
      oy: 0,
      sx: 0,
      sy: 0,
      bdx: 0,
      bdy: 0,
      members: [],
      centers: [],
    },
    map = new Map(),
    trayHit = null,
    record2 = {
      TEXT: text6,
      PRESETS: 3,
      size: { min: Math.round(0.6 * 100), max: Math.round(1.7 * 100), step: 5 },
      alpha: { min: Math.round(0.25 * 100), max: Math.round(100), step: 5 },
      preset() {
        return b8.opt("padPreset");
      },
      setPreset(preset) {
        select(null);
        b8.setOpt("padPreset", preset);
      },
      setDrag(drag) {
        flag = !!drag;
        if (padPanel2 !== null) {
          padPanel2.markDrag(flag);
          bK();
        }
      },
      setSize(w, h) {
        let scale = Number(w) / 100;
        if (ctl) {
          b8.layout()[ctl.id].scale = scale;
          b8.place(ctl);
        } else {
          if (id && b8.blocks && (x.find((item) => item.id === id) || {}).scale) {
            b8.blocks()[id].scale = Math.min(VALUE_1_4, Math.max(max2, scale));
            b8.applyBlocks();
            placeFrames();
          }
        }
        if (h) {
          b8.save();
        }
      },
      setAlpha(bX, bY) {
        let alpha = Number(bX) / 100;
        if (ctl) {
          b8.layout()[ctl.id].alpha = alpha;
          b8.place(ctl);
        } else {
          if (id && b8.blocks) {
            b8.blocks()[id].alpha = Math.max(max3, alpha);
            b8.applyBlocks();
          }
        }
        if (bY) {
          b8.save();
        }
      },
      save: () => b8.save(),
      stow() {
        if (ctl && b8.hide && b8.hide(ctl.id)) {
          select(null);
        }
      },
      tray: () => b8.bus.emit("pad:tray", { toggle: true }),
      reset() {
        b8.resetPreset();
        select(null);
        placeFrames();
      },
      done: () => closeEdit(),
    };
  function buildPadPanel2() {
    if (bq !== null && bq.suaBoCuc) {
      return bq.suaBoCuc(record2);
    }
    let root = bf("div", "vl-pad-panel vl-pad-edit hidden"),
      ppTitleElement = bf("div", "vl-pp-title");
    ppTitleElement.append(
      bf("span", "vl-pp-tfull", text6.editTitle),
      bf("span", "vl-pp-tshort", text6.edit),
    );
    root.append(ppTitleElement);
    let ppRow = buildPpRow(text6.preset),
      list = [];
    for (let index = 0; index < 3; index++) {
      list.push({ value: index, text: String(index + 1) });
    }
    let ppSeg = buildPpSeg(ppRow, list, record2.setPreset),
      ppValueElement = bf("div", "vl-pp-value vl-pp-name", text6.none);
    ppRow.append(ppValueElement);
    let ppRowElement = bf("div", "vl-pp-row"),
      markDrag = buildPpSeg(
        ppRowElement,
        [
          { value: false, text: text6.dragOne },
          { value: true, text: text6.dragGroup },
        ],
        record2.setDrag,
      );
    markDrag(false);
    let ppRow2 = buildPpRow(text6.size),
      ppRange = buildPpRange(ppRow2, record2.size.min, record2.size.max, record2.size.step),
      ppRow3 = buildPpRow(text6.alpha),
      ppRange2 = buildPpRange(ppRow3, record2.alpha.min, record2.alpha.max, record2.alpha.step);
    ppRange.input.addEventListener("input", () => {
      ppRange.out.textContent = ppRange.input.value + "%";
      record2.setSize(ppRange.input.value, false);
    });
    ppRange2.input.addEventListener("input", () => {
      ppRange2.out.textContent = ppRange2.input.value + "%";
      record2.setAlpha(ppRange2.input.value, false);
    });
    ppRange.input.addEventListener("change", () => b8.save());
    ppRange2.input.addEventListener("change", () => b8.save());
    let ppRow4 = buildPpRow(text6.skill);
    ppRow4.classList.add("vl-pp-pick");
    let ppSkillsElement = bf("div", "vl-pp-skills");
    ppRow4.append(ppSkillsElement);
    let ppRowElement2 = bf("div", "vl-pp-row vl-pp-foot"),
      btn = buildBtn(text6.stow, record2.stow);
    ppRowElement2.append(
      btn,
      buildBtn(text6.tray, record2.tray),
      buildBtn(text6.reset, record2.reset),
      buildBtn(text6.done, record2.done),
    );
    root.append(ppRow, ppRowElement, ppRow2, ppRow3, ppRowElement2, ppRow4);
    bb.append(root);
    return bx(root, {
      markDrag: markDrag,
      sync() {
        ppSeg(b8.opt("padPreset"));
        bK();
      },
      hienChon(ch) {
        ppValueElement.textContent = ch.label;
        ppRange.input.value = String(ch.size);
        ppRange2.input.value = String(ch.alpha);
        ppRange.out.textContent = ch.size + "%";
        ppRange2.out.textContent = ch.alpha + "%";
        ppRange.fill();
        ppRange2.fill();
        ppRange.input.disabled = ch.sizeOff;
        btn.classList.toggle("hidden", !ch.stow);
        ppRow4.classList.toggle("hidden", ch.slot < 0);
      },
      veChieu(list, cj) {
        ppSkillsElement.replaceChildren();
        for (let ck of list) {
          let image = doc.createElement("img");
          image.className = "vl-pp-skill";
          image.alt = ck.name;
          image.draggable = false;
          image.src = ck.icon;
          image.classList.toggle("is-on", ck.on);
          image.addEventListener("click", ck.pick);
          ppSkillsElement.append(image);
        }
        if (cj) {
          ppSkillsElement.append(buildBtn(text6.empty, cj));
        }
      },
    });
  }
  function bH(slot) {
    let model = game.skills ? game.skills.model : null,
      skillBar = game.skillBar;
    if (!model || !skillBar || typeof skillBar.place != "function") {
      padPanel2.veChieu([], null);
      return;
    }
    let c0 = K(b8.page ? b8.page() : 0, slot),
      c1 = c0.extra >= 0 ? "padX" + c0.extra : "",
      c2 = c0.bar >= 0 && skillBar.bar ? skillBar.bar[c0.bar] : null,
      c3 = c1 ? b8.opt(c1) : 0,
      c4 = typeof skillBar.coupleList == "function" ? skillBar.coupleList() : [],
      list = [];
    for (let c6 of u(
      [...model.known.values(), ...c4].filter((item) => item.def.mode !== 2 && item.def.icon > 0),
    )) {
      let id = c6.def.id;
      list.push({
        id: id,
        name: c6.def.name,
        icon: iconPath(c6.def.icon),
        on: !!(c2 && c2.known === c6) || (c3 > 0 && c3 === id),
        pick() {
          t(skillBar, b8.opt, b8.setOpt, c0.bar >= 0 ? c0.bar : 10 + c0.extra, id);
          bJ(slot);
        },
      });
    }
    padPanel2.veChieu(list, () => {
      if (c1) {
        b8.setOpt(c1, 0);
      } else {
        skillBar.clear(c0.bar + 1);
      }
      bJ(slot);
    });
  }
  let timer = 0;
  function bJ(slot) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (padPanel2 !== null && ctl !== null && J(ctl.id) === slot) {
        bH(slot);
      }
    }, 400);
  }
  function bK() {
    let bX = ctl,
      bY = bX ? b8.layout()[bX.id] : null,
      block = !bX && id && b8.blocks ? b8.blocks()[id] : null,
      c0 = block ? x.find((item) => item.id === id) : null,
      none = text6.none;
    if (bX) {
      let c3 = flag ? v(bX.id) : "";
      none = buildLabel(bX) + (c3 && LABELS4[c3] ? "\x20(" + LABELS4[c3] + ")" : "");
    } else {
      if (block) {
        none = LABELS3[id] || id;
      }
    }
    let slot = bX ? J(bX.id) : -1;
    padPanel2.hienChon({
      label: none,
      slot: slot,
      selected: !!(bX || block),
      size: bY ? Math.round(bY.scale * 100) : block ? Math.round(block.scale * 100) : 100,
      alpha: bY ? Math.round(bY.alpha * 100) : block ? Math.round(block.alpha * 100) : 100,
      sizeOff: !!c0 && !c0.scale,
      stow: !!(bX && I(bX.id)),
    });
    if (slot >= 0) {
      bH(slot);
    }
  }
  function select(ctl2, id2 = "") {
    if (ctl !== null) {
      ctl.el.classList.remove("is-sel");
    }
    if (id && map.has(id)) {
      map.get(id).classList.remove("is-sel");
    }
    ctl = ctl2;
    id = ctl2 ? "" : id2;
    if (ctl2 !== null) {
      ctl2.el.classList.add("is-sel");
    }
    if (id && map.has(id)) {
      map.get(id).classList.add("is-sel");
    }
    if (padPanel2 !== null) {
      bK();
    }
  }
  function bM(padPanel) {
    if (padPanel !== null) {
      padPanel.an();
    }
  }
  function bN(first) {
    let rect = bb.getBoundingClientRect(),
      left = 1 / 0,
      top = 1 / 0,
      max = -1 / 0,
      max2 = -1 / 0,
      defaultView = doc.defaultView || (typeof window < "u" ? window : null);
    for (let flat of Er[first].flatMap((item) => [...bb.querySelectorAll(item)])) {
      let rect = flat.getBoundingClientRect(),
        computedStyle =
          defaultView && typeof defaultView.getComputedStyle == "function"
            ? defaultView.getComputedStyle(flat)
            : null;
      if (!(
        !(rect.width > 0 && rect.height > 0) ||
        (computedStyle && computedStyle.visibility === "hidden")
      )) {
        left = Math.min(left, rect.left);
        top = Math.min(top, rect.top);
        max = Math.max(max, rect.left + rect.width);
        max2 = Math.max(max2, rect.top + rect.height);
      }
    }
    return left < max && top < max2
      ? { x: left - rect.left, y: top - rect.top, w: max - left, h: max2 - top }
      : null;
  }
  function placeFrames() {
    for (let [first, second] of map) {
      let bZ = bN(first);
      second.classList.toggle("hidden", bZ === null);
      if (bZ) {
        second.style.left = Math.round(bZ.x) + "px";
        second.style.top = Math.round(bZ.y) + "px";
        second.style.width = Math.round(bZ.w) + "px";
        second.style.height = Math.round(bZ.h) + "px";
      }
    }
  }
  function buildBlk() {
    if (!(!b8.blocks || map.size > 0)) {
      for (let bX of x) {
        let blkElement = bf("div", "vl-blk hidden vl-raw");
        blkElement.setAttribute("role", "button");
        blkElement.setAttribute("aria-label", LABELS3[bX.id]);
        blkElement.append(bf("div", "vl-blk-name", LABELS3[bX.id]));
        blkElement.addEventListener("pointerdown", (event) => {
          select(null, bX.id);
          let block = b8.blocks()[bX.id];
          record.c = null;
          record.block = bX.id;
          record.id = event.pointerId;
          record.sx = event.clientX;
          record.sy = event.clientY;
          record.bdx = block.dx;
          record.bdy = block.dy;
          bR(blkElement, event);
        });
        blkElement.addEventListener("pointermove", (event) => bT(event));
        blkElement.addEventListener("pointerup", (event) => bU(event));
        blkElement.addEventListener("pointercancel", (event) => bU(event));
        map.set(bX.id, blkElement);
        bb.append(blkElement);
      }
    }
  }
  function buildEdit(bX) {
    for (let bY of map.values()) {
      bY.classList.toggle("is-edit", bX);
    }
    if (bX) {
      placeFrames();
    }
  }
  function bR(blkElement, event) {
    if (typeof blkElement.setPointerCapture == "function") {
      try {
        blkElement.setPointerCapture(event.pointerId);
      } catch {}
    }
    if (typeof event.preventDefault == "function") {
      event.preventDefault();
    }
  }
  function bS() {
    let bX = b8.fit() > 0 ? b8.fit() : 1;
    return (b8.scale() > 0 ? b8.scale() : 1) / bX;
  }
  function bT(event) {
    if (event.pointerId !== record.id) {
      return;
    }
    if (record.block) {
      let c3 = b8.scale() > 0 ? b8.scale() : 1,
        block = b8.blocks()[record.block];
      block.dx = Math.round(record.bdx + (event.clientX - record.sx) * c3);
      block.dy = Math.round(record.bdy + (event.clientY - record.sy) * c3);
      b8.applyBlocks();
      placeFrames();
      return;
    }
    let bY = record.c;
    if (bY === null) {
      return;
    }
    let bZ = bS(),
      rect = layer.getBoundingClientRect(),
      w = rect.width * bZ,
      h = rect.height * bZ;
    if (record.members.length > 1) {
      let c5 = U(
        record.centers,
        (event.clientX - record.sx) * bZ,
        (event.clientY - record.sy) * bZ,
        w,
        h,
      );
      for (let index = 0; index < record.members.length; index++) {
        let member = record.members[index];
        T(
          b8.layout()[member.id],
          record.centers[index].x + c5.dx,
          record.centers[index].y + c5.dy,
          w,
          h,
          b8.flip(),
        );
        b8.place(member);
      }
      return;
    }
    T(
      b8.layout()[bY.id],
      (event.clientX - record.ox - rect.left) * bZ,
      (event.clientY - record.oy - rect.top) * bZ,
      w,
      h,
      b8.flip(),
    );
    b8.place(bY);
  }
  function bU(event) {
    if (event.pointerId !== record.id) {
      return;
    }
    let bY = record.c,
      bZ = bY !== null && record.members.length <= 1;
    record.c = null;
    record.block = "";
    record.id = -1;
    record.members = [];
    record.centers = [];
    if (
      bZ &&
      trayHit !== null &&
      trayHit(event.clientX, event.clientY) &&
      b8.hide &&
      b8.hide(bY.id)
    ) {
      select(null);
    }
    b8.save();
  }
  function openEdit() {
    bM(padPanel);
    if (!(typeof b8.openPageEditor == "function" && b8.openPageEditor())) {
      if (padPanel2 === null) {
        padPanel2 = buildPadPanel2();
      }
      buildBlk();
      b8.setEditing(true);
      select(null);
      padPanel2.sync();
      padPanel2.hien();
      buildEdit(true);
    }
  }
  function closeEdit() {
    select(null);
    record.c = null;
    record.block = "";
    record.id = -1;
    b8.save();
    bM(padPanel2);
    buildEdit(false);
    b8.setEditing(false);
  }
  return {
    get editing() {
      return padPanel2 !== null && padPanel2.mo;
    },
    get selected() {
      return ctl;
    },
    get selectedBlock() {
      return id;
    },
    setDragGroup(dragGroup) {
      flag = !!dragGroup;
      if (padPanel2 !== null) {
        padPanel2.markDrag(flag);
      }
    },
    setTrayHit(trayHit2) {
      trayHit = typeof trayHit2 == "function" ? trayHit2 : null;
    },
    openEdit: openEdit,
    closeEdit: closeEdit,
    select: select,
    placeFrames: placeFrames,
    settingsApi: settingsApi,
    setView(view) {
      bq = view || null;
    },
    toggleSettings(bX) {
      if (this.editing) {
        closeEdit();
        return;
      }
      if (padPanel === null) {
        padPanel = buildPadPanel();
      }
      if (bX !== undefined) {
        padPanel.show(bX);
      }
      padPanel.sync();
      if (padPanel.mo) {
        padPanel.an();
      } else {
        padPanel.hien();
      }
    },
    sync() {
      if (padPanel !== null && padPanel.mo) {
        padPanel.sync();
      }
      if (padPanel2 !== null && padPanel2.mo) {
        padPanel2.sync();
        placeFrames();
      }
    },
    editStart(ctl, event) {
      select(ctl);
      let rect = ctl.el.getBoundingClientRect();
      record.c = ctl;
      record.block = "";
      record.id = event.pointerId;
      record.ox = event.clientX - (rect.left + rect.width / 2);
      record.oy = event.clientY - (rect.top + rect.height / 2);
      record.sx = event.clientX;
      record.sy = event.clientY;
      record.members = [ctl];
      record.centers = [];
      let c0 = flag ? v(ctl.id) : "";
      if (c0) {
        let c1 = bS(),
          rect = layer.getBoundingClientRect(),
          c3 = rect.width * c1,
          c4 = rect.height * c1,
          c5 = b8.layout(),
          object = Object.values(b8.ctl).filter(
            (item) =>
              item &&
              item.el &&
              v(item.id) === c0 &&
              c5[item.id] &&
              c5[item.id].on !== false &&
              !item.el.classList.contains("hidden"),
          );
        record.members = object.length > 0 ? object : [ctl];
        record.centers = record.members.map((member) =>
          S(c5[member.id], c3, c4, b8.flip(), { x: 0, y: 0 }),
        );
      }
      bR(ctl.el, event);
    },
    editMove(event) {
      bT(event);
    },
    editEnd(event) {
      bU(event);
    },
  };
}
export { buildBtn };
