import "./037-eid.js";
import { a as LABELS114, c as afC, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { k as buildSlot2, l as buildFilled } from "../items/item-descriptions.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as buildHao, b as aik } from "../hud/hud-frame.js";
import { h as aiC } from "../core/hotkeys-and-open-events.js";
import { buildLead, v0, w0 } from "./019-dialog-view.js";
import {
  HU,
  ID_20001,
  If,
  KIND_2,
  KIND_3,
  LABELS19,
  NUMBERS10,
  NUMBERS11,
  NUMBERS12,
  PACKET6,
  VALUE_1007,
  duration,
  duration2,
  iQ,
  jj,
  key10,
  key11,
  key4,
  key5,
  key6,
  key7,
  key8,
  key9,
  sQ,
} from "./037-eid.js";
import { Mf, fs } from "./039-build-hold.js";
function buildLeadIcon(al1, settings) {
  let { bus, socket, game } = al1,
    map = new Map(),
    map2 = new Map(),
    al8 = false,
    al9 = () => !aiC() && !settings.on("guideOff") && !!game.self,
    ala = () => game.items || null;
  function alb(key) {
    let als = map.get(key);
    if (als) {
      als.node.remove();
      map.delete(key);
    }
  }
  function alc(key, als, alu = {}) {
    alb(key);
    if (!al9()) {
      return;
    }
    let node = buildLead(al1.ui, { ...als, onClose: () => alb(key) });
    map.set(key, { node: node, ...alu });
  }
  let ald = (first, list) => (alu) =>
    buildLine3(alu, afD(sQ(afC(iQ(v0(LABELS19[first])), list)), LABELS114.WHITE), undefined, true);
  function buildLeadIcon(item) {
    let als = ala(),
      view = buildSlot2("npc-lead-icon"),
      def = als ? als.def(item.id) : undefined;
    buildFilled(view, def, item, { mark: false });
    agN(
      view.root,
      () => item,
      () => ala(),
    );
    return view.root;
  }
  let emitTravelTo = (numbers) => bus.emit("travel:to", numbers);
  function alg(store) {
    let slots = [];
    for (let slot of store.slots.values()) {
      let alv = store.def(slot.id);
      if (
        slot.slot >= 1 &&
        slot.slot <= 14 &&
        alv &&
        alv.kind === KIND_2 &&
        slot.durMax > 0 &&
        slot.dur <= 0
      ) {
        slots.push(slot);
      }
    }
    return slots;
  }
  function alh(store) {
    let als = false,
      set = new Set();
    for (let slot of store.slots.values()) {
      if (slot.slot < 1 || slot.slot > 14) {
        continue;
      }
      set.add(slot.slot);
      let alx = map2.get(slot.slot);
      if (alx !== undefined && alx > 0 && slot.dur <= 0 && slot.durMax > 0) {
        als = true;
      }
      map2.set(slot.slot, slot.dur);
    }
    for (let key of [...map2.keys()]) {
      if (!set.has(key)) {
        map2.delete(key);
      }
    }
    let alv = alg(store);
    if (als && alv.length > 0) {
      alc(key4, {
        title: LABELS19["【装备修理】"],
        icons: alv.slice(0, 6).map(buildLeadIcon),
        text: ald("ImageLeadCanvas#以上装备没有耐久度了", [LABELS114.GREEN]),
        buttons: [
          { label: LABELS19["前往修理"], at: "center", run: () => emitTravelTo(NUMBERS10) },
        ],
      });
    } else {
      if (alv.length === 0) {
        alb(key4);
      }
    }
  }
  function ali(store, als) {
    for (let slot of store.slots.values()) {
      let alv = store.def(slot.id);
      if (slot.slot >= VALUE_1007 && alv && alv.kind === KIND_3 && If(slot.id) === als) {
        return true;
      }
    }
    return false;
  }
  function emitItemBagOpen(store, als) {
    for (let alu of als) {
      let alv = store.def(alu.id),
        alw = alv && alv.kind === KIND_3 ? If(alu.id) : 0;
      if (alw) {
        alb(HU[alw]);
      }
    }
    if (store.freeSlots() <= 0) {
      alc(key5, {
        title: LABELS19["【包裹满了】"],
        text: ald("ImageLeadCanvas#您的包裹满了", [LABELS114.GREEN, LABELS114.YELLOW]),
        buttons: [
          { label: LABELS19["打开包裹"], at: "center", run: () => bus.emit("item:bag-open") },
        ],
      });
    }
  }
  function alk(store, als) {
    let alu = map.get(key7);
    for (let alv of als) {
      if (alu && alu.slot === alv.slot) {
        alb(key7);
      }
      let alw = store.def(alv.id),
        alx = alw && alw.kind === KIND_3 && alv.slot >= VALUE_1007 ? If(alv.id) : 0;
      if (alx && !ali(store, alx)) {
        let [first, second] = jj[alx];
        alc(HU[alx], {
          title: LABELS19["【药品短缺】"],
          text: ald(first, [LABELS114.GREEN, second, LABELS114.GREEN]),
          buttons: [
            {
              label: LABELS19["前往药店买药"],
              at: "center",
              run: () =>
                emitTravelTo(
                  al1.scene && al1.scene.info && al1.scene.info.id === ID_20001
                    ? NUMBERS12
                    : NUMBERS11,
                ),
            },
          ],
        });
      }
    }
    alb(key5);
  }
  function buildLeadFly(element, item) {
    let alu = ala(),
      def = alu ? alu.def(item.id) : undefined,
      element2 = al1.ui.querySelector(".hud-function");
    if (!def || !element2 || typeof element.getBoundingClientRect != "function") {
      return;
    }
    let rect = al1.ui.getBoundingClientRect(),
      rect2 = element.getBoundingClientRect(),
      rect3 = element2.getBoundingClientRect(),
      view = buildSlot2("npc-lead-fly");
    buildFilled(view, def, item, { mark: false });
    let root = view.root;
    root.style.position = "absolute";
    root.style.left = "0";
    root.style.top = "0";
    root.style.zIndex = "120";
    root.style.pointerEvents = "none";
    al1.ui.append(root);
    let transform =
        "translate(" +
        Math.round(rect2.left - rect.left) +
        "px, " +
        Math.round(rect2.top - rect.top) +
        "px)",
      transform2 =
        "translate(" +
        Math.round(rect3.left - rect.left + 40) +
        "px, " +
        Math.round(rect3.top - rect.top) +
        "px)";
    if (typeof root.animate != "function") {
      root.remove();
      return;
    }
    let alE = root.animate([{ transform: transform }, { transform: transform2 }], {
      duration: duration,
      easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      fill: "forwards",
    });
    alE.onfinish = () => {
      let alF = root.animate(
        [
          { transform: transform2, opacity: 1 },
          { transform: transform2, opacity: 0 },
        ],
        { duration: duration2, fill: "forwards" },
      );
      alF.onfinish = () => root.remove();
    };
  }
  socket.on(PACKET6.GuideBetterEquip, (reader) => {
    let slot = reader.i16(),
      alu = ala(),
      item = !reader.bad && alu && alu.store ? alu.store.slots.get(slot) : null,
      alw = item ? alu.def(item.id) : undefined;
    if (!(!item || !alw)) {
      alc(
        key7,
        {
          title: alw.name,
          icons: [buildLeadIcon(item)],
          text: ald("ImageLeadCanvas#您获得了一件更好的装备", [
            LABELS114.GREEN,
            LABELS114.YELLOW,
            LABELS114.GREEN,
          ]),
          buttons: [
            {
              label: LABELS19["佩戴物品"],
              at: "center",
              run: () => {
                let alx = map.get(key7);
                if (alx) {
                  buildLeadFly(alx.node.querySelector(".npc-lead-text") || alx.node, item);
                }
                let aly = ala();
                if (aly && aly.store && aly.store.slots.get(slot) === item) {
                  aly.store.activate(slot);
                }
              },
            },
          ],
        },
        { slot: slot },
      );
    }
  });
  socket.on(PACKET6.GuidePickTip, () => {
    alc(key8, {
      title: LABELS19["【拾取物品】"],
      text: ald("ImageLeadCanvas#看到地面上爆出的物品了吗", [LABELS114.GOLD, LABELS114.YELLOW]),
      buttons: [{ label: LABELS19["确定"], at: "center", run: () => {} }],
    });
  });
  socket.on(PACKET6.GuideKuafuGift, () => {
    alc(key11, {
      title: LABELS19["【跨服收益】"],
      text: ald("ImageLeadCanvas#您有跨服收益尚未领取", [LABELS114.WHITE, LABELS114.RED]),
      buttons: [
        {
          label: LABELS19["打开领取面板"],
          at: "center",
          run: () => bus.emit("arena:bag-open", { ifClosed: true }),
        },
      ],
    });
  });
  socket.on(PACKET6.GuideSideTask, () => {
    if (al9()) {
      bus.emit("guide:side-task");
    }
  });
  bus.on("zhenqi", ({ now, max }) => {
    if (max > 0 && now >= max) {
      al8 = true;
      alc(key6, {
        title: LABELS19["【真气修炼已满】"],
        text: ald("ImageLeadCanvas#打坐修炼的真气已经达到上限", [LABELS114.GREEN]),
        inset: true,
        buttons: [
          {
            label: LABELS19["经脉冲穴"],
            at: "left",
            run: () => bus.emit("meridian:open", { tab: "meridian" }),
          },
          { label: LABELS19["提升武功"], at: "right", run: () => bus.emit("skill:open") },
        ],
      });
    } else {
      if (al8) {
        al8 = false;
        alb(key6);
      }
    }
  });
  let alm = false,
    have = false;
  bus.on("hidden:info", (payload) => {
    if (payload.needUpgrade) {
      if (!map.has(key9)) {
        alc(key9, {
          title: LABELS19["【暗器修炼已达到瓶颈】"],
          text: ald("ImageLeadCanvas#您的暗器修炼已达到瓶颈阶段", [LABELS114.GREEN]),
          buttons: [
            {
              label: LABELS19["尝试突破瓶颈"],
              at: "center",
              run: () => bus.emit("weapon:open", { page: "anqi" }),
            },
          ],
        });
      }
    } else {
      alb(key9);
    }
    if (alm && !have && payload.have) {
      alc(key10, {
        title: LABELS19["【第一件暗器】"],
        text: ald("ImageLeadCanvas#打开人物属性面板", [LABELS114.GREEN]),
        buttons: [
          {
            label: LABELS19["打开暗器面板"],
            at: "center",
            run: () => bus.emit("weapon:open", { page: "anqi" }),
          },
        ],
      });
    }
    alm = true;
    have = payload.have;
  });
  let alo = false;
  function alp() {
    let alr = ala();
    if (alo || !alr || typeof alr.onChange != "function" || !alr.store) {
      return;
    }
    alo = true;
    let store = alr.store;
    alr.onChange((alu, alv) => {
      if (alu === "body") {
        alh(store);
      } else {
        if (alu === "added") {
          emitItemBagOpen(store, alv);
        } else {
          if (alu === "removed") {
            alk(store, alv);
          }
        }
      }
    });
    alh(store);
  }
  alp();
  bus.on("scene:enter", alp);
  function alq() {
    for (let key of [...map.keys()]) {
      alb(key);
    }
    map2.clear();
    al8 = false;
  }
  bus.on("self:info", () => {
    alq();
    alm = false;
    have = false;
  });
  bus.on("settings:changed", ({ key, value: als }) => {
    if (key === "guideOff" && als) {
      alq();
    }
  });
  al1.onKey("Escape", () => w0(al1.ui));
  return {
    get shown() {
      return [...map.keys()];
    },
  };
}
var DATA_GUIDE_JSON = "data/guide.json";
var VALUE_4004 = 400;
var VALUE_262 = 26;
var VALUE_192 = 19;
var VALUE_232 = 23;
var VALUE_407 = 40;
var buildTouch = () =>
  typeof document < "u" &&
  document.documentElement &&
  document.documentElement.classList.contains("vl-touch");
var VALUE_8000 = 8000;
var buildOn2 = () =>
  typeof document < "u" &&
  !!document.documentElement &&
  document.documentElement.classList.contains("mk-on");
var HUONG_DAN_TAN_THU = "Hướng dẫn tân thủ";
function cx(fragmentShader) {
  let rect = fragmentShader.getBoundingClientRect(),
    al3 = fragmentShader.offsetWidth * fragmentShader.offsetHeight,
    al4 = al3 > 0 && rect.width > 0 ? Math.sqrt((rect.width * rect.height) / al3) : 1,
    scale = (typeof window < "u" && window.visualViewport && window.visualViewport.scale) || 1;
  return 1 / (al4 * scale);
}
function zU(al1, al2 = 1) {
  let w = Math.max(al1.w, al1.h);
  return w / al2 > 72 || w > 1.6 * Math.max(1, Math.min(al1.w, al1.h));
}
function buildGlowLon(glow, record, al3) {
  glow.classList.toggle("lead-glow-lon", al3);
  glow.style.left = Math.round(record.x) + "px";
  glow.style.top = Math.round(record.y) + "px";
  glow.style.width = Math.round(record.w) + "px";
  glow.style.height = Math.round(record.h) + "px";
  glow.style.setProperty("--lg-d", al3 ? Math.ceil(Math.hypot(record.w, record.h)) + "px" : "");
  if (al3) {
    buildHao(glow, Math.round(record.w), Math.round(record.h));
  } else {
    aik(glow);
  }
}
function buildStep(title, al2, count) {
  let al4 = fs("div", al2 ? "lead-step lead-dau" : "lead-dau");
  al4.append(fs("span", "lead-ten", title));
  if (al2) {
    al4.append(fs("span", "lead-buoc", count ? "Bước " + al2 + "/" + count : "Bước " + al2));
  }
  let list = [al4];
  if (count > 1) {
    let chamElement = fs("div", "lead-cham");
    for (let index = 1; index <= count; index++) {
      chamElement.append(fs("i", index < al2 ? "xong" : index === al2 ? "nay" : ""));
    }
    list.push(chamElement);
  }
  return list;
}
function XU(fragmentShader) {
  return [...fragmentShader.querySelectorAll(".mkh-i-luoi, .mkh-luoi > :not(.mkh-luoi-cham)")]
    .filter(
      (item) => getComputedStyle(item).visibility !== "hidden" && item.getClientRects().length > 0,
    )
    .map((element) => Mf(fragmentShader, element))
    .filter(Boolean);
}
function hx(x, y, offsetWidth, offsetHeight, offsetWidth2, offsetHeight2, max, al8, record) {
  let ala = (x, y, item) =>
    x < item.x + item.w &&
    x + offsetWidth > item.x &&
    y < item.y + item.h &&
    y + offsetHeight > item.y;
  if (!al8.some((item) => ala(x, y, item))) {
    return [x, y];
  }
  let flatMap = al8
    .flatMap((item) => [
      [x, item.y - offsetHeight - max],
      [x, item.y + item.h + max],
      [item.x - offsetWidth - max, y],
      [item.x + item.w + max, y],
    ])
    .filter(
      ([x, y]) =>
        x >= max &&
        y >= max &&
        x + offsetWidth <= offsetWidth2 - max &&
        y + offsetHeight <= offsetHeight2 - max &&
        !al8.some((item) => ala(x, y, item)) &&
        !(record && ala(x, y, record)),
    )
    .sort(
      (left, right) =>
        Math.abs(left[0] - x) +
        Math.abs(left[1] - y) -
        Math.abs(right[0] - x) -
        Math.abs(right[1] - y),
    );
  return flatMap.length ? flatMap[0] : [x, y];
}
function fx(fragmentShader, tip, al3, box, arrow, glow, al7 = null) {
  let al8 = cx(fragmentShader),
    offsetWidth = fragmentShader.offsetWidth,
    offsetHeight = fragmentShader.offsetHeight,
    alb = offsetHeight > offsetWidth;
  tip.style.setProperty("--lp", String(al8));
  box.style.width = Math.round(Math.min(alb ? 366 : 300, offsetWidth / al8 - 24) * al8) + "px";
  let alc = Math.max(8, Math.min(14, (Math.max(al3.w, al3.h) / al8) * 0.25)) * al8,
    record = { x: al3.x - alc, y: al3.y - alc, w: al3.w + 2 * alc, h: al3.h + 2 * alc },
    ale = 44 * al8,
    max = 6 * al8,
    map = [...fragmentShader.querySelectorAll(".guide-bar .guide-btn")]
      .filter((item) => getComputedStyle(item).visibility !== "hidden")
      .map((element) => Mf(fragmentShader, element))
      .filter(Boolean),
    record2 = {
      right: offsetWidth - record.x - record.w,
      left: record.x,
      bottom: offsetHeight - record.y - record.h,
      top: record.y,
    },
    ali = alb ? ["bottom", "top"] : al7 || ["right", "left", "bottom", "top"];
  if (
    !alb &&
    al7 &&
    (ali[0] === "left" || ali[0] === "right") &&
    record2[ali[0]] - ale - max < box.offsetWidth &&
    record2[ali[0]] - ale - max >= 160 * al8
  ) {
    box.style.width = Math.floor(record2[ali[0]] - ale - max) + "px";
  }
  let offsetWidth2 = box.offsetWidth,
    offsetHeight2 = box.offsetHeight,
    record3 = {
      right: offsetWidth2 + ale + max,
      left: offsetWidth2 + ale + max,
      bottom: offsetHeight2 + ale + max,
      top: offsetHeight2 + ale + max,
    },
    alm = (y, max, alL) => Math.max(max, Math.min(alL, y)),
    aln = al3.x + al3.w / 2,
    alo = al3.y + al3.h / 2,
    alp = (mkSide) => [
      alm(
        mkSide === "right"
          ? record.x + record.w + ale
          : mkSide === "left"
            ? record.x - ale - offsetWidth2
            : aln - offsetWidth2 / 2,
        max,
        offsetWidth - offsetWidth2 - max,
      ),
      alm(
        mkSide === "bottom"
          ? record.y + record.h + ale
          : mkSide === "top"
            ? record.y - ale - offsetHeight2
            : alo - offsetHeight2 / 2,
        max,
        offsetHeight - offsetHeight2 - max,
      ),
    ],
    alq = XU(fragmentShader),
    alr = (mkSide) => {
      let [max, max2] = alp(mkSide);
      return map.reduce(
        (total, alN) =>
          total +
          Math.max(0, Math.min(max + offsetWidth2, alN.x + alN.w) - Math.max(max, alN.x)) *
            Math.max(0, Math.min(max2 + offsetHeight2, alN.y + alN.h) - Math.max(max2, alN.y)),
        0,
      );
    },
    als = (mkSide) => {
      let [first, second] = alp(mkSide);
      return alq.some(
        (item) =>
          first < item.x + item.w &&
          first + offsetWidth2 > item.x &&
          second < item.y + item.h &&
          second + offsetHeight2 > item.y,
      );
    },
    alu = ali.filter((item) => record2[item] >= record3[item]),
    alv = alu.some((mkSide) => !als(mkSide)) ? alu.filter((mkSide) => !als(mkSide)) : alu,
    alw = alv.filter((mkSide) => alr(mkSide) === 0),
    mkSide = tip.dataset.mkSide,
    mkSide2 =
      mkSide && alv.includes(mkSide) && (al7 || alr(mkSide) === 0 || !alw.length)
        ? mkSide
        : alv.length
          ? al7 && !alb
            ? alv[0]
            : alv.reduce((total, mkSide) => (alr(mkSide) < alr(total) ? mkSide : total))
          : ali.slice().sort((left, right) => record2[right] - record2[left])[0];
  tip.dataset.mkSide = mkSide2;
  let [x, y] = alp(mkSide2),
    alB = offsetWidth / 2 - 54 * al8,
    alC = Math.min(
      map.filter((item) => item.x >= aln).reduce((total, alK) => Math.min(total, alK.x), 1 / 0),
      aln < offsetWidth / 2 ? alB : 1 / 0,
    );
  if (
    al7 &&
    !alb &&
    (ali[0] === "left" || ali[0] === "right") &&
    (mkSide2 === "top" || mkSide2 === "bottom") &&
    (alr(mkSide2) > 0 || x + offsetWidth2 > alC) &&
    alC - 2 * max >= 160 * al8
  ) {
    box.style.width = Math.floor(Math.min(offsetWidth2, alC - 2 * max)) + "px";
    offsetWidth2 = box.offsetWidth;
    offsetHeight2 = box.offsetHeight;
    [x, y] = alp(mkSide2);
    x = Math.max(max, Math.min(x, alC - max - offsetWidth2));
  }
  [x, y] = hx(x, y, offsetWidth2, offsetHeight2, offsetWidth, offsetHeight, max, alq, record);
  let alD = (alJ) =>
      x < alJ.x + alJ.w &&
      x + offsetWidth2 > alJ.x &&
      y < alJ.y + alJ.h &&
      y + offsetHeight2 > alJ.y,
    alE = alq.filter(alD).sort((left, right) => left.x - right.x)[0];
  if (alE && alE.x - max - x >= 200 * al8) {
    box.style.width = Math.floor(alE.x - max - x) + "px";
    offsetWidth2 = box.offsetWidth;
    offsetHeight2 = box.offsetHeight;
    y = alm(y, max, offsetHeight - offsetHeight2 - max);
    [x, y] = hx(x, y, offsetWidth2, offsetHeight2, offsetWidth, offsetHeight, max, alq, record);
  }
  box.style.left = Math.round(x) + "px";
  box.style.top = Math.round(y) + "px";
  let alF = 20 * al8 + 2 * al8,
    [first, second, third] =
      mkSide2 === "right"
        ? [record.x + record.w + alF, alo, 90]
        : mkSide2 === "left"
          ? [record.x - alF, alo, -90]
          : mkSide2 === "bottom"
            ? [aln, record.y + record.h + alF, 180]
            : [aln, record.y - alF, 0];
  arrow.style.left = Math.round(first - 23 * al8) + "px";
  arrow.style.top = Math.round(second - 20 * al8) + "px";
  arrow.style.transform = third ? "rotate(" + third + "deg)" : "";
  if (glow) {
    let alJ = zU(al3, al8),
      record2 = alJ
        ? { x: al3.x - 3 * al8, y: al3.y - 3 * al8, w: al3.w + 6 * al8, h: al3.h + 6 * al8 }
        : record;
    buildGlowLon(glow, record2, alJ);
  }
  return { x: x, y: y, w: offsetWidth2, h: offsetHeight2, side: mkSide2 };
}
export {
  DATA_GUIDE_JSON,
  HUONG_DAN_TAN_THU,
  VALUE_192,
  VALUE_232,
  VALUE_262,
  VALUE_4004,
  VALUE_407,
  VALUE_8000,
  XU,
  buildGlowLon,
  buildLeadIcon,
  buildOn2,
  buildStep,
  buildTouch,
  cx,
  fx,
  hx,
  zU,
};
