import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  ba as getHead,
  p as i,
  q as l,
} from "../ui-kit/mobile-window.js";
import { a as n, b as o, c as p } from "./divine-weapon.js";
import { f as NUMBERS, n as VALUE_9657, o as NUMBERS2 } from "./equipment-packets.js";
import { a as LABELS2, c as getTextContent, e as y } from "./upgrade-progress.js";
import "../items/bag-window.js";
import { e as getTextContent2 } from "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import { j as C } from "../items/item-descriptions.js";
import "./equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = {
    [LABELS2.white]: "#f4ed8a",
    "#ffd700": "#f4ed8a",
    "#87ceeb": "#f4ed8a",
    [LABELS2.yellow]: "#ffba2f",
    [LABELS2.green]: "#38ff26",
    [LABELS2.red]: "#ff3a3a",
  },
  P = /(color=.)(#[0-9a-f]{6})/gi;
function K(F) {
  return F.replace(/<br>(<font[^>]*>) {4}100%/, " <font color='" + LABELS[LABELS2.green] + "'>100%")
    .replace(P, (H, I, J) => I + (LABELS[J.toLowerCase()] || J))
    .replace(/ {4}/g, "•\x20");
}
var Z = {
  open: {
    nen: [["khai", 57, 81, 564, 533]],
    intro: [78, 89],
    info: [73, 217],
    nut: 634,
    o: [
      { x: 182.5, y: 512, chon: true },
      { x: 450.5, y: 512 },
    ],
    ten: [
      { x: 151.5, y: 480, w: 122 },
      { x: 410.5, y: 480, w: 140 },
    ],
  },
  spirit: {
    nen: [["linh", 57, 81, 564, 534]],
    intro: [78, 89],
    info: [74, 228],
    nut: 635,
    o: [{ x: 316, y: 513, chon: true }],
    ten: [{ x: 285, y: 481, w: 122 }],
  },
  wash: {
    nen: [
      ["tren", 57, 81, 563, 117],
      ["tay", 54, 157, 567, 296],
      ["duoi", 57, 464, 563, 151],
    ],
    intro: [67, 91],
    info: [68, 222],
    nut: 635,
    o: [{ x: 309, y: 515, chon: true }],
    ten: [{ x: 253, y: 483, w: 172 }],
  },
  expand: {
    nen: [
      ["tren", 57, 81, 563, 117],
      ["mo", 54, 157, 567, 296],
      ["duoi", 57, 464, 563, 151],
    ],
    intro: [67, 91],
    info: [68, 222],
    nut: 635,
    o: [{ x: 309, y: 515, chon: true }],
    ten: [{ x: 253, y: 483, w: 172 }],
  },
};
function buildAbs(O) {
  let items = O.game && O.game.items,
    record = {};
  O.bus.emit("equip:m-noi", record);
  let store = record.store;
  if (!items || !store) {
    return;
  }
  O.addStyle("css/m/hanh-ly.css");
  O.addStyle("css/m/than-binh.css");
  let store2 = items.store,
    a3 = (def, anchor) =>
      items.tooltip.show(
        def.id,
        () =>
          C(def, null, {
            level: store2.level,
            sex: store2.sex,
            party: store2.party,
            desc: store2.desc(def.id),
            where: "bag",
            nameOf: (ak) => store2.nameOf(ak),
            iconOf: (ak) => store2.iconOf(ak),
          }),
        0,
        0,
        { anchor: anchor },
      );
  function a4(item, vao) {
    let def,
      head = getHead({
        ...item,
        co: 60,
        vao: vao,
        onBam: () => def && a3(def, head.el),
        onGiu: () => def && a3(def, head.el),
      });
    head.dat = (am, an, ao, ap = "") => {
      def = am;
      head.datDo({
        hinh: am ? iconPath(am.icon) : "",
        so: an > 1 ? an : "",
        pc: ap,
        chon: item.chon,
        tat: !!am && ao,
        nhan: am ? am.name : "",
      });
    };
    return head;
  }
  let getAttr = (textContent, x, y, w, h, className) =>
      l(i("div", className, textContent), { x: x, y: y, w: w, h: h }),
    win = null,
    record2 = {},
    text = "",
    slot = 0;
  function buildAbs() {
    win = getWin({
      tieuDe: "",
      x: 37,
      y: 35,
      w: 603,
      h: 677,
      tieuDeW: 300,
      ten: "mthb",
      onDong: () => ab(),
    });
    for (let key of Object.keys(p)) {
      let aj = Z[key],
        vao = i("div", "mk-abs mthb-bang hidden");
      for (let [first, x, y, w, h] of aj.nen) {
        vao.append(l(i("div", "mthb-nen mthb-nen-" + first), { x: x, y: y, w: w, h: h }));
      }
      let attr = getAttr("", aj.intro[0], aj.intro[1], 529, 100, "mthb-chu");
      y(
        attr,
        K(o(p[key].intro)).replace(P, (au, av) => av + LABELS[LABELS2.white]),
      );
      let attr2 = getAttr("", aj.info[0], aj.info[1], 529, 225, "mthb-chu"),
        mats = aj.o.map((item, index) => ({
          ten: getAttr("", aj.ten[index].x, aj.ten[index].y, aj.ten[index].w, 27, "mhl-nhan-tien"),
          o: a4(item, vao),
        })),
        nut = buildNut({
          kieu: "to",
          chu: getTextContent(p[key].start),
          x: 239,
          y: aj.nut,
          w: 200,
          vao: vao,
          onBam: () => store.shenbingStart(p[key].op, slot),
        });
      vao.append(attr, attr2, ...mats.map((mat) => mat.ten));
      win.them(vao);
      record2[key] = { el: vao, loi: attr, thongTin: attr2, mats: mats, nut: nut };
    }
  }
  function ab() {
    slot = 0;
    items.tooltip.hide();
  }
  function ac(ai, aj) {
    if (!win) {
      buildAbs();
    }
    let ak = p[ai];
    text = ai;
    slot = aj.slot;
    win.tieuDe(getTextContent(ak.title));
    for (let [key, entry] of Object.entries(record2)) {
      entry.el.classList.toggle("hidden", key !== ai);
    }
    win.hien();
    if (ai === "expand" && !NUMBERS2.includes(aj.itemId)) {
      return;
    }
    let al = record2[ai],
      list = [];
    al.mats.forEach((mat, index) => {
      let mat2 = aj.mats[index],
        as = mat2 ? store2.def(mat2.id) : undefined,
        at = mat2 ? store2.countOf(mat2.id) : 0;
      mat.ten.textContent = as ? as.name : "";
      mat.o.dat(as, at, at <= 0);
      if (mat2) {
        let textContent =
          (index === 0 ? "    " : "") +
          ak.cost(as ? as.name : "", mat2.count) +
          (index < al.mats.length - 1 ? ak.joiner : "");
        list.push(n(at >= mat2.count ? LABELS2.green : LABELS2.red, textContent));
      }
    });
    y(al.thongTin, K(ak.body(list.join(""))));
  }
  let win2 = null,
    slot2 = 0;
  function buildNen() {
    win2 = getWin({
      tieuDe: getTextContent("#史诗开封"),
      x: 10,
      y: 168,
      w: 630,
      h: 394,
      tieuDeW: 385,
      ten: "mthb",
      onDong: () => {
        slot2 = 0;
        items.tooltip.hide();
      },
    });
    buildBang({ x: 30, y: 210, w: 590, h: 331, vao: win2.el });
    let nenElement = l(i("div", "mthb-nen mthb-nen-bg9"), { x: 40, y: 220, w: 570, h: 152 });
    win2.them(nenElement);
    win2.nhan = [
      getAttr(getTextContent("#当前装备"), 138.5, 238, 122, 27, "mhl-nhan-tien"),
      getAttr(getTextContent("#开封材料"), 397.5, 238, 140, 27, "mhl-nhan-tien"),
    ];
    win2.them(...win2.nhan);
    win2.o = [a4({ x: 169.5, y: 270 }, win2.el), a4({ x: 437.5, y: 270 }, win2.el)];
    win2.attr = getAttr("", 44, 380, 566, 25, "mthb-chu");
    win2.desc = getAttr("", 44, 405, 566, 50, "mthb-chu");
    win2.them(win2.attr, win2.desc);
    buildNut({
      kieu: "to",
      chu: getTextContent("#开封"),
      x: 125,
      y: 466,
      w: 200,
      vao: win2.el,
      onBam: () => store.shenbingStart(NUMBERS.Legend, slot2),
    });
    buildNut({
      kieu: "to",
      chu: getTextContent2("#取消"),
      x: 335,
      y: 466,
      w: 200,
      vao: win2.el,
      onBam: () => win2.dong(),
    });
  }
  function ag(ai) {
    if (!win2) {
      buildNen();
    }
    slot2 = ai.slot;
    win2.hien();
    let slot = store2.slots.get(ai.slot),
      ak = slot ? store2.def(slot.id) : undefined;
    win2.o[0].dat(ak, 1, false, slot && slot.quality >= 2 ? slot.quality : "");
    let mat = ai.mats[0],
      am = mat ? store2.def(mat.id) : undefined,
      an = mat ? store2.countOf(mat.id) : 0;
    win2.o[1].dat(am, an, !!mat && an < mat.count);
    if (mat && mat.id === VALUE_9657) {
      let textContent = ai.kind === 1 ? getTextContent("#攻击") : "";
      y(
        win2.attr,
        n(LABELS[LABELS2.white], getTextContent("#开封后增加属性") + ":\x20") +
          n(LABELS[LABELS2.yellow], textContent) +
          n(LABELS[LABELS2.green], "+" + ai.value),
      );
      y(
        win2.desc,
        n(
          LABELS[LABELS2.green],
          getTextContent(
            "#上古神兵都将可以进行开封，开封后进阶为史诗神兵，从而施放神兵内强大的能量。",
          ),
        ),
      );
    } else {
      y(win2.attr, "");
      y(win2.desc, "");
    }
  }
  let ah = (ai) => Object.keys(p).find((key) => p[key].op === ai);
  store.onChange((ai, aj) => {
    if (ai === "reset") {
      if (win) {
        win.dong();
      }
      if (win2) {
        win2.dong();
      }
    } else {
      if (ai === "shenbingInfo") {
        if (aj.op === NUMBERS.Legend) {
          ag(aj);
        } else {
          if (ah(aj.op)) {
            ac(ah(aj.op), aj);
          }
        }
      } else {
        if (ai === "shenbingResult") {
          if (aj.op === NUMBERS.Legend) {
            if (win2) {
              win2.dong();
            }
          } else {
            if (win && ah(aj.op) === text) {
              if (aj.status === 1) {
                win.dong();
              } else {
                slot = aj.slot;
              }
            }
          }
        }
      }
    }
  });
}
export { buildAbs as dung };
