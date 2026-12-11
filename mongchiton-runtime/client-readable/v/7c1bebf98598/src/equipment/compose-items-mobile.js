import {
  a as LABELS,
  b as e,
  c as buildNhan,
  d as buildDoan,
  f as n,
  g as buildXam,
  h as buildGrey,
  i as q,
  j as buildAn,
  k as buildCho,
  l as u,
} from "./gem-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  D as getXem,
  F as buildNut,
  G as getTick,
  T as buildThanh,
  p as L,
  q as M,
  r as buildChu,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { p as PACKET } from "./equipment-packets.js";
import { a as LABELS2, o as VALUE_3, p as VALUE_9 } from "./compose-labels.js";
import { c as getTextContent, k as getTextContent2 } from "./upgrade-progress.js";
import "../items/item-descriptions.js";
import "./equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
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
var A = (part) =>
  String(part)
    .replace(/\s*[:：]\s*$/, "")
    .trim();
function buildNhom(a7) {
  let nhomElement = L("div", "mdq-nhom");
  a7.append(nhomElement);
  return nhomElement;
}
function K(doan, parts, a9) {
  parts.forEach((part, index) => {
    let ac = L("div", "", part);
    if (a9[index]) {
      ac.style.color = a9[index];
    }
    doan.append(ac);
  });
  return doan;
}
function vn(a7) {
  a7.addStyle("css/m/da-quy.css");
  let a8 = false,
    a9 = () => {
      let equip = a7.game.equip,
        gems = a7.game.gems;
      if (!(a8 || !equip || !equip.synth || !gems || !gems.material || !gems.expBox)) {
        a8 = true;
        buildChoHop(equip, gems);
      }
    };
  a9();
  a7.bus.on("equip:ready", a9);
}
function buildChoHop(equip, gems) {
  let synth = equip.synth,
    aa = buildAn(synth, () => buildHop(equip, gems)),
    cho = buildCho({
      ten: "mdq-cho-hop",
      tam: "hop",
      tamBox: { x: 64, y: 35, w: 544, h: 677 },
      vong: { x: 250, y: 288 },
      hop: { x: 455, y: 561 },
      chuDung: LABELS2["终止批量合成"],
      onDung: () => gems.material.onBatch(),
    });
  u(
    equip.deps.wait,
    cho,
    () => !!(aa.win() && aa.win().win.mo),
    () => gems.material.auto,
  );
  q(gems.material, () => cho.mo && cho.datDung(gems.material.auto), "render");
}
function buildHop(equip, gems) {
  let synth = equip.synth,
    store = equip.deps.store,
    items = equip.deps.items,
    win = getWin({
      tieuDe: getTextContent("#物品合成"),
      x: 64,
      y: 35,
      w: 544,
      h: 677,
      tieuDeW: 300,
      ten: "mdq-hop",
      onDong: () => synth.close(),
    }),
    ad = synth.pages
      .map((page) => page.tab.textContent)
      .map((item, index) => {
        let neo = M(L("button", "mdq-the"), { x: 110 + index * 151, y: 74 });
        neo.type = "button";
        let chu = buildChu(item, "the");
        neo.append(chu);
        getBuff(neo, 150, 63, { x: 1 });
        neo.addEventListener("click", () => {
          if (!store.busy()) {
            synth.selectTab(index);
            buildChon();
          }
        });
        win.el.append(neo);
        return { b: neo, c: chu };
      }),
    list = [buildNhom(win.el), buildNhom(win.el), buildNhom(win.el)],
    list2 = [
      buildBg(equip, win, list[0]),
      buildBg2(equip, gems.material, list[1]),
      buildBg3(equip, gems.expBox, list[2]),
    ];
  function buildChon() {
    let page = synth.page;
    ad.forEach((item, index) => {
      item.b.classList.toggle("is-chon", index === page);
      item.c.className = "mk-chu mk-chu--the" + (index === page ? "-chon" : "");
    });
    list.forEach((item, index) => item.classList.toggle("hidden", index !== page));
    if (list2[page]) {
      list2[page]();
    }
  }
  q(synth, () => win.mo && buildChon());
  q(gems.material, () => win.mo && buildChon());
  q(gems.expBox, () => win.mo && buildChon());
  return { win: win, ve: buildChon };
}
function buildBg(equip, win, vao) {
  let synth = equip.synth,
    store = equip.deps.items.store;
  e("mdq-bg mdq-bg-hop-tc", { x: 82, y: 133, w: 508, h: 496 }, "", vao);
  let parts = n(getTextContent("EquipSynthesizeCanvas#104", ["#ffffff"])).split("\x0a");
  K(buildDoan(vao, 104, 150, 457, 75), parts, [LABELS.vang, LABELS.cam, LABELS.cam]);
  let list = [PACKET.Upgrade, PACKET.StarCharm, PACKET.SoulCharm],
    list2 = ["Đá Thăng Cấp", "Tinh Phù", "Hồn Phù"],
    af = [
      [235, 86],
      [341.5, 93],
      [451.5, 93],
    ].map(([x, w]) => buildNhan(vao, "", x, 250, w)),
    nhan = buildNhan(vao, "", 115.5, 250, 51, 54),
    record = {
      equip: buildXam({
        x: 111,
        y: 304,
        vao: vao,
        lay: () => buildGrey(synth.equipFace),
        onBam: () => synth.onPut(),
      }),
      next: buildXam({ x: 111, y: 520, vao: vao, lay: () => buildGrey(synth.nextFace) }),
      mat: [synth.stoneFace, synth.starFace, synth.soulFace].map((item, index) =>
        buildXam({ x: [248, 358, 468][index], y: 277, vao: vao, lay: () => buildGrey(item) }),
      ),
    };
  n(getTextContent("EquipSynthesizeCanvas#3", ["#ffffff"]))
    .split("\x0a")
    .forEach((item, index) => {
      let index2 = item.indexOf(":"),
        doan = buildDoan(vao, 210, 347 + 27 * index, 329, 27);
      doan.style.whiteSpace = "nowrap";
      let au = L("span", "", index2 >= 0 ? item.slice(0, index2) : item);
      au.style.color = LABELS.cam;
      doan.append(au, L("span", "", index2 >= 0 ? ":" + item.slice(index2 + 1) : ""));
    });
  e(
    "mdq-dong",
    { x: 208, y: 454.5, w: 105, h: 27 },
    getTextContent("EquipStrengthenCanvas#本次操作消耗铜钱"),
    vao,
  );
  e(
    "mdq-dong",
    { x: 208, y: 488, w: 105, h: 27 },
    getTextContent("EquipStrengthenCanvas#本次操作成功几率"),
    vao,
  );
  e(
    "mdq-dong",
    { x: 208, y: 520, w: 105, h: 27 },
    getTextContent("EquipStrengthenCanvas#本次操作消耗材料"),
    vao,
  );
  let soElement = e("mdq-so", { x: 323, y: 453, w: 245, h: 30 }, "", vao),
    thanh = buildThanh({ x: 323, y: 497.5, w: 245, h: 8, giaTri: 0, toiDa: 100, vao: vao }),
    giaTriElement = e("mdq-gia-tri", { x: 323, y: 520, w: 245, h: 27 }, "", vao);
  giaTriElement.style.textAlign = "left";
  giaTriElement.classList.add("is-vang");
  let al = [
      [synth.starCheck, 208, "Dùng Tinh Phù."],
      [synth.soulCheck, 398, "Dùng Hồn Phù."],
    ].map(([first, x, textContent]) => {
      let tick = getTick({ chu: "", x: x, y: 567.5, onDoi: () => first.root.click(), vao: vao });
      tick.el.style.pointerEvents = "auto";
      buildNhan(vao, textContent, x + 35, 570, 102);
      return tick;
    }),
    nut = buildNut({
      kieu: "to",
      chu: getTextContent("#开始合成"),
      x: 233,
      y: 637,
      w: 200,
      vao: vao,
      onBam: () => synth.onStart(),
    }),
    ao = buildXn(),
    ap = synth.onCharm.bind(synth);
  synth.onCharm = (aq, ar, as, at, au) => {
    let notice = synth.deps.notice,
      text = "";
    synth.deps.notice = (ax) => {
      text = ax;
    };
    try {
      ap(aq, ar, as, at, au);
    } finally {
      synth.deps.notice = notice;
    }
    if (text) {
      if (aq.on) {
        ao.hien(text);
      } else {
        notice(text);
      }
    }
  };
  return () => {
    let slot = synth.slot !== 0 ? store.slots.get(synth.slot) : null,
      info = synth.info;
    nhan.textContent = synth.putBtn.textContent.replace(/\s+/, "\x0a");
    af.forEach((item, index) => {
      let ax = store.def(list[index]);
      item.textContent = ax ? ax.name : list2[index];
    });
    record.equip.ve();
    record.next.ve();
    record.mat.forEach((item) => item.ve());
    let price = info ? info.cost : 0,
      count = info ? info.count : 0,
      au = info !== null && store.countOf(PACKET.Upgrade) >= count;
    soElement.textContent = getTextContent2(price);
    soElement.style.color = store.copper < price ? LABELS.do : "";
    thanh.datGiaTri(info ? info.rate : 0, 100);
    giaTriElement.textContent = slot
      ? n(getTextContent("BaseSynthesize#生阶石数量", ["#ffffff", count]))
      : getTextContent("#请先放入装备");
    giaTriElement.style.color = slot ? (au ? LABELS.xanh : LABELS.do) : "";
    al[0].datBat(synth.starCheck.on);
    al[1].datBat(synth.soulCheck.on);
    nut.datTat(synth.startBtn.disabled);
  };
}
function buildXn() {
  let vao = buildFrame({ ten: "mdq-xn", an: true, z: 56 });
  vao.dataset.stack = "none";
  vao.append(L("div", "mdq-cho-bat"));
  getXem({ x: 340, y: 263, w: 600, h: 154, kieu: "toi", vao: vao });
  let chuHopElement = e("mdq-chu-hop", { x: 369, y: 283, w: 543, h: 54 }, "", vao);
  buildNut({
    kieu: "nho",
    chu: "Xác nhận",
    x: 560,
    y: 357,
    w: 160,
    vao: vao,
    onBam: () => vao.classList.add("hidden"),
  });
  return {
    hien(a9) {
      let index = a9.indexOf(".\x20");
      chuHopElement.replaceChildren(
        ...(index < 0 ? [a9] : [a9.slice(0, index + 1), a9.slice(index + 2)]).map((item, index) =>
          L("div", index ? "c-cam" : "", item),
        ),
      );
      vao.classList.remove("hidden");
    },
  };
}
function buildBg2(equip, material, vao) {
  e("mdq-bg mdq-bg-hop-nl", { x: 82, y: 133, w: 508, h: 496 }, "", vao);
  let parts = n(LABELS2["MaterialSynthesizeCanvas#102"]).split("\x0a");
  K(buildDoan(vao, 104, 152, 457, 125), parts, [LABELS.vang, LABELS.vang, LABELS.cam, LABELS.cam]);
  buildNhan(vao, "Nguyên liệu", 101.5, 304, 79);
  [226, 316, 406].forEach((x) => buildNhan(vao, "Phụ liệu", x, 304, 54));
  buildNhan(vao, "May mắn", 491.5, 304, 63);
  buildNhan(vao, "Kết quả", 115.5, 580, 51);
  let record = {
      main: buildXam({
        x: 111,
        y: 331,
        vao: vao,
        lay: () => buildGrey(material.mainFace),
        onBam: () => material.onPut(),
      }),
      next: buildXam({ x: 111, y: 520, vao: vao, lay: () => buildGrey(material.nextFace) }),
      lucky: buildXam({
        x: 493,
        y: 331,
        vao: vao,
        lay: () => buildGrey(material.luckyFace),
        onBam: () => material.check.root.click(),
      }),
    },
    ac = [223, 313, 403].map((x) =>
      buildXam({ x: x, y: 331, vao: vao, lay: () => buildGrey2(material, x) }),
    );
  K(buildDoan(vao, 210, 401, 284, 50), n(LABELS2["MaterialSynthesizeCanvas#1"]).split("\x0a"), [
    LABELS.vang,
    LABELS.vang,
  ]);
  e("mdq-dong", { x: 209, y: 492.5, w: 105, h: 27 }, "Chân khí", vao);
  e("mdq-dong", { x: 209, y: 526, w: 105, h: 27 }, A(LABELS2["MaterialSynthesizeCanvas#4"]), vao);
  e("mdq-dong", { x: 209, y: 564, w: 105, h: 27 }, "Đá May Mắn", vao);
  let soElement = e("mdq-so", { x: 324, y: 491, w: 245, h: 30 }, "", vao),
    thanh = buildThanh({ x: 324, y: 535.5, w: 245, h: 8, giaTri: 0, toiDa: 100, vao: vao }),
    nut = buildNut({
      kieu: "tru",
      x: 324,
      y: 558,
      vao: vao,
      nhan: "Giảm Đá May Mắn",
      onBam: () => {
        if (material.check.on) {
          if (material.lucky > 1) {
            material.onPickLucky(material.lucky - 1);
          } else {
            material.check.root.click();
          }
        }
      },
    }),
    soElement2 = e("mdq-so is-giua", { x: 379, y: 566.5, w: 135, h: 22 }, "1", vao);
  soElement2.style.lineHeight = "22px";
  let nut2 = buildNut({
      kieu: "cong",
      x: 524,
      y: 558,
      vao: vao,
      nhan: "Tăng Đá May Mắn",
      onBam: () => {
        if (material.check.on) {
          if (material.lucky < VALUE_9) {
            material.onPickLucky(material.lucky + 1);
          }
        } else {
          material.check.root.click();
        }
      },
    }),
    nut3 = buildNut({
      kieu: "to",
      chu: LABELS2["开始合成"],
      x: 84,
      y: 637,
      w: 200,
      vao: vao,
      onBam: () => material.startPlay(),
    }),
    nut4 = buildNut({
      kieu: "to",
      chu: "",
      x: 388,
      y: 637,
      w: 200,
      vao: vao,
      onBam: () => material.onBatch(),
    });
  return () => {
    record.main.ve();
    record.next.ve();
    record.lucky.ve();
    ac.forEach((item) => item.ve());
    let info = material.info;
    soElement.textContent = info ? getTextContent2(info.price) : "0";
    thanh.datGiaTri(info ? Math.min(info.rate + material.luckyCount() * VALUE_3, 100) : 0, 100);
    soElement2.textContent = material.count.textContent;
    nut.datTat(!material.check.on);
    nut2.datTat(material.check.on && material.lucky >= VALUE_9);
    nut3.datTat(material.startBtn.disabled);
    nut4.datChu(material.batchBtn.textContent);
    nut4.datTat(material.batchBtn.disabled);
  };
}
function buildGrey2(material, x) {
  let subFace = material.subFace;
  if (!subFace.def || !subFace.inst) {
    return {};
  }
  let index = [223, 313, 403].indexOf(x),
    count = subFace.inst.count,
    count2 = Math.min(count, 3);
  return index >= count2
    ? {}
    : {
        def: subFace.def,
        inst: { ...subFace.inst, count: index === count2 - 1 ? count - (count2 - 1) : 1 },
        xam: subFace.root.classList.contains("eq-grey"),
      };
}
function buildBg3(equip, expBox, vao) {
  buildBang({ x: 84, y: 135, w: 504, h: 492, vao: vao });
  e("mdq-bg mdq-bg-hop-kn", { x: 93, y: 144, w: 487, h: 474 }, "", vao);
  let parts = n(LABELS2["JingYanHeCanvas#经验盒合成说明"]).split("\x0a"),
    doan = buildDoan(vao, 104, 150, 464, 175);
  K(doan, parts, [LABELS.vang, LABELS.vang, LABELS.cam, LABELS.cam]);
  let ac = L(
    "div",
    "",
    n(LABELS2["JingYanHeCanvas#五品经验盒为最高经验盒经验盒可增加人物或者圣兽经验"]),
  );
  ac.style.color = LABELS.xanh;
  ac.style.marginTop = "10px";
  doan.append(ac);
  let nhan = buildNhan(vao, "", 100, 346, 82, 54);
  buildNhan(vao, "Kết quả", 115.5, 580, 51);
  e(
    "mdq-pill",
    { x: 327.5, y: 341, w: 121, h: 27 },
    LABELS2["StoneMakeCanvas#合成结果"].replace(/\\n|\n/g, "\x20"),
    vao,
  );
  buildNhan(vao, LABELS2["StoneMakeCanvas#合成成功"], 249, 373, 78);
  buildNhan(vao, LABELS2["退返"], 367.5, 373, 41);
  buildNhan(vao, LABELS2["剩余"], 465.5, 373, 45);
  let record = {
      main: buildXam({
        x: 111,
        y: 400,
        vao: vao,
        lay: () => buildGrey(expBox.mainFace),
        onBam: () => expBox.onPut(),
      }),
      next: buildXam({ x: 111, y: 520, vao: vao, lay: () => buildGrey(expBox.nextFace) }),
      res: [258, 358, 458].map((x, index) =>
        buildXam({ x: x, y: 400, vao: vao, lay: () => un(expBox, index) }),
      ),
    },
    parts2 = n(
      LABELS2[
        "JingYanHeCanvas#本次合成需要铜币：本次合成成功率：注意：本处合成为一次性批量合成您可以将经验盒拆分后再进行部分合成"
      ],
    ).split("\x0a");
  e("mdq-dong", { x: 209, y: 491.5, w: 105, h: 27 }, A(parts2[0]), vao);
  e("mdq-dong", { x: 209, y: 525, w: 105, h: 27 }, A(parts2[1]), vao);
  let soElement = e("mdq-so", { x: 324, y: 490, w: 245, h: 30 }, "", vao),
    thanh = buildThanh({ x: 324, y: 534.5, w: 245, h: 8, giaTri: 0, toiDa: 100, vao: vao });
  buildDoan(vao, 209, 557, 360, 50, "is-do").textContent = parts2.slice(2).join("");
  let nut = buildNut({
    kieu: "to",
    chu: LABELS2["开始合成"],
    x: 236,
    y: 637,
    w: 200,
    vao: vao,
    onBam: () => expBox.onStart(),
  });
  return () => {
    record.main.ve();
    record.next.ve();
    record.res.forEach((item) => item.ve());
    nhan.textContent = expBox.putBtn.textContent.replace(/\s+/, "\x0a");
    let info = expBox.info;
    soElement.textContent = info ? getTextContent2(info.price) : "0";
    thanh.datGiaTri(info ? info.rate : 0, 100);
    nut.datTat(expBox.startBtn.disabled);
  };
}
function un(expBox, index) {
  let a9 = expBox.result[index],
    def = a9 && a9.count > 0 ? expBox.items.store.def(a9.id) : undefined;
  return def ? { def: def, inst: { count: a9.count, quality: 1, bind: false } } : {};
}
export { vn as dung };
