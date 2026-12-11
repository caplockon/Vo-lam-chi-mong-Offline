import "./1-anqi.js";
import {
  D as getXem,
  F as buildNut,
  M as buildLopChuGiai,
  O as m,
  T as buildThanh,
  ba as getHead,
  p as q,
  q as r,
} from "../../ui-kit/mobile-window.js";
import {
  F as LABELS3,
  G as LABELS4,
  I as LABELS5,
  J as LABELS6,
  b as gongjianPath,
  d as getSrc,
  e as getSrc2,
  g as PACKET,
  j as T,
} from "../weapon-systems.js";
import {
  V,
  buildI,
  buildMucLop,
  buildPop,
  buildT,
  buildTick,
  buildTieuDe,
  buildTrang,
  buildTranh,
  pt,
} from "./1-anqi.js";
var kt = LABELS4;
var at = LABELS3;
var Ht = (rateLabel) => rateLabel.replace(/\s+/g, "\x20").replace(/:\s*$/, "").trim();
var VALUE_7 = 7;
function Bn(nhan) {
  let match = /^(.*\S)\s+(\S+)$/.exec(nhan);
  return match ? { nhan: match[1], gt: match[2] } : { nhan: nhan, gt: "" };
}
function buildTa(a2, neo, bowSkill, a5, xuyen) {
  let a7 =
    a2 && a2.tipModel
      ? a2.tipModel({ id: bowSkill.id, isLearn: a5 ? 1 : 0, level: 1, isGongJian: 1 })
      : null;
  if (!a7) {
    return;
  }
  let dong = [{ chu: a7.name, mau: "rgb(255, 186, 47)" }];
  for (let line of a7.lines) {
    if (line.rule) {
      dong.push(
        {
          chu: a7.desc.map((item) => item.text).join(""),
          kieu: "mo-ta",
          mau: a7.desc[0] ? a7.desc[0].color : undefined,
        },
        { kieu: "ke" },
      );
    } else {
      if (line.text.trim()) {
        dong.push({ chu: line.text, mau: line.color });
      }
    }
  }
  let lopChuGiai = buildLopChuGiai({ neo: neo, w: 327, dong: dong, xuyen: xuyen }),
    [first, ...ab] = [...lopChuGiai.noiDung.children],
    ac = q("div");
  ac.style.cssText = "display:flex;align-items:flex-start;gap:15px;margin-bottom:20px";
  let head = getHead({ co: 60, hinh: getSrc(bowSkill.icon) });
  head.el.style.cssText += ";position:relative;left:auto;top:auto;flex:none";
  let ae = q("div");
  ae.append(first);
  if (
    !a5 &&
    ab[0] &&
    !ab[0].classList.contains("mk-chu-giai-mo-ta") &&
    !ab[0].classList.contains("mk-chu-giai-ke")
  ) {
    ae.append(ab[0]);
  }
  ac.append(head.el, ae);
  lopChuGiai.noiDung.prepend(ac);
  lopChuGiai.datCho();
  return lopChuGiai;
}
function bow(record, win) {
  let { win: win2, env } = record,
    bow = win2.pages.bow,
    { store } = env,
    vao = buildTrang(win.el, "mbk-cung");
  vao.classList.add("hidden");
  buildI(vao, "cung-nen", 302, 152, 858, 494);
  buildI(vao, "phai", 915, 155, 245, 489);
  let tranh = buildTranh(vao, { x: 311, y: 161, w: 174, h: 232, cw: 135, ch: 161 }),
    artElement = q("div", "wp-art wp-bow-stamp hidden");
  artElement.style.left = "8px";
  artElement.style.top = "18px";
  tranh.el.firstChild.append(artElement);
  tranh.fb.play();
  let ongElement = q("img", "mbk-ong");
  ongElement.alt = "";
  ongElement.draggable = false;
  r(ongElement, { x: 312.5, y: 415, w: 104, h: 128 });
  vao.append(ongElement);
  let ac = [412, 481].map((y, index) => ({ y: y, i: index, el: null })),
    xem = getXem({ x: 500, y: 410, w: 260, h: 120, kieu: "toi", vao: vao });
  xem.classList.add("hidden", "mbk-chon");
  buildT(vao, kt.name, "mbk-ngoc", 514, 157);
  buildT(vao, "Cấp", "mbk-ngoc", 514, 194);
  let gtElement = buildT(vao, "", "mbk-gt", 579, 157, 313),
    soElement = buildT(vao, "", "mbk-so", 579, 196.5, 313);
  buildT(vao, kt.bonus, "mbk-ngoc", 514, 231, 380);
  let vao2 = buildTrang(vao);
  buildT(vao, kt.history, "mbk-ngoc", 514, 428);
  let slabElement = buildT(vao, "", "mbk-slab mbk-gt", 579, 428, 313, 75);
  slabElement.style.whiteSpace = "normal";
  let mucLop = buildMucLop(vao, {
      y: 160,
      h: 294,
      buoc: 43,
      veChu: (aM, aN) => {
        let id = store.bow ? store.bow.id : 0;
        return {
          chu: aM.name,
          mau: aN + 1 < id ? "#6e9e97" : aN + 1 === bow.page ? "#73eebb" : "#145146",
          dau: aN + 1 < id ? "xam" : aN + 1 === id ? "xanh" : "",
        };
      },
      onChon: (aM) => {
        if (!bow.env.readOnly) {
          bow.page = aM + 1;
          bow.closePicker();
          bow.render();
          buildBowStamp();
        }
      },
    }),
    tick = buildTick(vao, {
      chu: Ht(kt.show),
      x: 925,
      y: 480,
      onDoi: () => bow.showCheck.box.click(),
    }),
    tick2 = buildTick(vao, { chu: kt.use, x: 925, y: 522, onDoi: () => bow.useCheck.box.click() }),
    nut = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: kt.upgrade,
      x: 937.5,
      y: 569,
      onBam: () => bow.upBtn.click(),
      vao: vao,
    }),
    nut2 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "nho",
      chu: kt.grant,
      x: 770,
      y: 600,
      onBam: () => bow.grantBtn.click(),
      vao: vao,
    }),
    giuaElement = buildT(vao, "", "mbk-giua", 317, 569, 90, 60);
  giuaElement.style.whiteSpace = "normal";
  let vao3 = buildTrang(vao),
    pop = buildPop({
      ten: "mbk-cung-nang",
      nen: ["cung-nang-nen", 413, 41, 454, 646],
      dong: [836, 10],
      onDong: () => bow.upgrade.panel.setOpen(false),
    });
  buildTieuDe(pop.g, "td-268", 506, 25, 268, at.title);
  let ar = [465, 676.4].map((item) =>
    buildTranh(pop.g, { x: item + 5, y: 115, w: 128, h: 170, cw: 135, ch: 161 }),
  );
  buildT(pop.g, Ht(at.current), "mbk-ngoc mbk-giua", 491, 300, 86);
  buildT(pop.g, Ht(at.next), "mbk-ngoc mbk-giua", 689.9, 300, 111);
  let as = [465, 676.4].map((x) => buildT(pop.g, "", "mbk-gt mbk-giua", x, 327, 138)),
    nut3 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "nho",
      chu: at.god,
      x: 676.4,
      y: 357,
      w: 138,
      h: 28,
      onBam: () => bow.upgrade.godBtn.click(),
      vao: pop.g,
    });
  nut3.classList.add("mbk-than");
  let camElement = buildT(pop.g, "", "mbk-cam mbk-giua", 435, 388, 88),
    vao4 = r(q("div", "mbk-neo"), { x: 449, y: 415 });
  pop.g.append(vao4);
  let ax = at.labels.split("\x0a").map(Ht);
  [ax[3], ax[1].replace(/\s*may mắn$/i, ""), ax[2]].forEach((item, index) =>
    buildT(pop.g, item, "mbk-ngoc", 545, 389.5 + 40 * index),
  );
  let gtElement2 = buildT(pop.g, "", "mbk-gt", 630, 389.5, 205),
    soElement2 = buildT(pop.g, "", "mbk-so", 630, 432, 205),
    soElement3 = buildT(pop.g, "", "mbk-so", 630, 472, 205),
    ngocElement = buildT(pop.g, Ht(at.rateLabel), "mbk-ngoc", 545, 508),
    ngocElement2 = buildT(pop.g, ax[0].replace(/\s*may mắn$/i, ""), "mbk-ngoc", 545, 545),
    thanh = buildThanh({ x: 665, y: 517.5, w: 172, h: 8, vao: pop.g }),
    thanh2 = buildThanh({ x: 665, y: 554.5, w: 172, h: 8, chu: "so", vao: pop.g }),
    camElement2 = buildT(pop.g, at.sure, "mbk-cam", 545, 508, 292),
    camElement3 = buildT(pop.g, at.noAdvanced, "mbk-cam", 545, 545, 292);
  for (let aM of [camElement2, camElement3]) {
    aM.style.whiteSpace = "normal";
    aM.classList.add("hidden");
  }
  let nut4 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: at.start,
      x: 435,
      y: 602,
      onBam: () => bow.upgrade.startBtn.click(),
      vao: pop.g,
    }),
    nut5 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: at.auto,
      x: 645,
      y: 602,
      onBam: () => bow.upgrade.autoBtn.click(),
      vao: pop.g,
    });
  function panelSau() {
    let bow2 = store.bow,
      bow3 = bow2 ? env.data.bowById.get(bow2.id) : null,
      bow4 = bow3 ? env.data.bowById.get(bow3.id + 1) : null;
    if (!bow3 || !bow4 || !bow.upgrade.panel.open) {
      return;
    }
    as[0].textContent = bow3.name;
    as[1].textContent = bow4.name;
    ar[0].fb.show(gongjianPath(bow3.id));
    ar[1].fb.show(gongjianPath(bow4.id));
    let aQ = bow3.id >= VALUE_7,
      aR = store.count(bow3.goodsId) + (aQ ? 0 : store.count(PACKET.advanced)) >= bow3.goodsCount,
      getColor = (aT) => (aT ? "" : "rgb(255, 36, 36)");
    gtElement2.textContent =
      (env.data.itemName(bow3.goodsId) || bow3.goodsName) + "×" + bow3.goodsCount;
    gtElement2.style.color = aR ? "rgb(56, 255, 38)" : "rgb(255, 36, 36)";
    soElement2.textContent = String(bow2.lucky);
    soElement3.textContent = String(bow3.copper);
    soElement3.style.color = getColor(store.attr.copper >= bow3.copper);
    camElement.textContent = env.data.itemName(bow3.goodsId) || bow3.goodsName;
    vao4.textContent = "";
    pt(
      vao4,
      {
        x: 0,
        y: 0,
        icon: env.data.itemIcon(bow3.goodsId),
        count: store.count(bow3.goodsId),
        id: bow3.goodsId,
        tat: !aR,
      },
      env.items,
    );
    for (let aT of [ngocElement, thanh.el]) {
      aT.classList.toggle("hidden", aQ);
    }
    camElement2.classList.toggle("hidden", !aQ);
    camElement3.classList.toggle("hidden", !aQ);
    ngocElement2.classList.toggle("hidden", aQ);
    thanh2.el.classList.toggle("hidden", aQ);
    thanh.datGiaTri(bow3.rate, 10000);
    thanh2.datGiaTri(Math.min(10, bow.upgrade.lastGain || 0), 10);
    nut5.datChu(bow.upgrade.autoBtn.textContent);
    nut4.datTat(bow.upgrade.startBtn.disabled);
    nut3.datTat(false);
  }
  let panel = bow.upgrade.panel;
  panel.win.classList.add("mbk-an");
  V(panel, "setOpen", (aN) => {
    if (aN) {
      pop.hien();
      panelSau();
    } else {
      pop.an();
    }
  });
  V(bow.upgrade, "render", panelSau);
  V(bow.upgrade, "floatGain", (aN) => {
    let camElement = buildT(pop.g, "+" + aN, "mbk-cam mbk-giua mbk-bay", 665, 524, 172);
    camElement.addEventListener("animationend", () => camElement.remove());
  });
  function buildBowStamp() {
    if (!win2.visible || win2.current !== "bow" || !env.data.ready) {
      return;
    }
    let bow2 = store.bow,
      id = bow2 ? bow2.id : 0,
      id2 = bow.page >= 1 ? bow.page : id > 0 ? id : 1,
      bow3 = env.data.bowById.get(id2);
    if (!bow3) {
      return;
    }
    let aR = id > 0 && id2 === id;
    tranh.fb.show(gongjianPath(id2));
    let aS = id <= 0 ? (id2 > 1 ? 2 : 1) : id2 > id ? 2 : 0;
    artElement.classList.toggle("hidden", aS === 0);
    artElement.classList.toggle("wp-bow-stamp-2", aS === 2);
    mucLop.dat(env.data.bow, id2 - 1);
    gtElement.textContent = bow3.name;
    soElement.textContent = String(bow3.step);
    vao2.textContent = "";
    T(bow3)
      .map(Bn)
      .forEach((item, index) => {
        let b2 = index < 4,
          x = b2 ? (index % 2 === 0 ? 514 : 708) : 514,
          y = b2 ? 263 + 32 * Math.floor(index / 2) : 327 + 32 * (index - 4);
        buildT(vao2, item.nhan, "mbk-cam", x, y, b2 ? 110 : 170);
        buildT(vao2, item.gt, "mbk-so mbk-trang", b2 ? x + 110 : 684, y + 2.5, 70);
      });
    slabElement.textContent = bow3.history || "";
    let slots = bow2 ? bow2.slots : [],
      aU = slots.some((slot) => slot.item > 0);
    ongElement.src = getSrc2(id2, aU);
    ac.forEach((item) => {
      let slot = slots[item.i],
        b2 = !!slot && slot.item > 0;
      if (item.el) {
        item.el.el.remove();
      }
      item.el = pt(
        vao,
        {
          x: 436,
          y: item.y,
          icon: b2 ? env.data.itemIcon(slot.item) : 0,
          count: b2 ? slot.count : undefined,
          id: b2 ? slot.item : 0,
          tat: !aR,
          onBam: () => {
            bow.clickArrow(item.i + 1);
            buildBowStamp();
          },
        },
        env.items,
      );
    });
    let aV = bow.picking ? [...bow.picker.querySelectorAll(".wp-picker-row")] : [];
    xem.textContent = "";
    if (aV.length) {
      r(xem, { x: 500, y: bow.picking === 1 ? 330 : 400, w: 260, h: 14 + 48 * aV.length });
      aV.forEach((item, index) => {
        let chonDongElement = q("button", "mbk-chon-dong");
        chonDongElement.type = "button";
        r(chonDongElement, { x: 10, y: 7 + 48 * index, w: 240, h: 46 });
        let element = item.querySelector("img"),
          chonHinhElement = q("span", "mbk-chon-hinh");
        if (element && element.src) {
          chonHinhElement.style.backgroundImage = 'url("' + element.src + "\x22)";
        }
        chonDongElement.append(
          chonHinhElement,
          q("span", "mbk-chon-chu", (item.querySelector("span") || item).textContent),
        );
        chonDongElement.addEventListener("click", () => {
          item.click();
          buildBowStamp();
        });
        xem.append(chonDongElement);
      });
    }
    xem.classList.toggle("hidden", aV.length === 0);
    let bowSkills = env.data.bowSkillsOf(id2),
      books = bow2 ? bow2.books : [],
      count = bowSkills.filter((bowSkill) => books.includes(bowSkill.id)).length;
    giuaElement.textContent = kt.skills
      .replace("$0", String(count))
      .replace("$1", String(bowSkills.length));
    vao3.textContent = "";
    let aZ = bowSkills.length > 6 ? (834 - 429.5) / (bowSkills.length - 1) : 79.6;
    bowSkills.forEach((bowSkill, index) => {
      let b2 = books.includes(bowSkill.id),
        b3 = !b2 && aR,
        head = getHead({
          khe: { x: 10, y: 10 },
          x: 429.5 + aZ * index,
          y: 567,
          hinh: getSrc(bowSkill.icon),
          tat: !b2,
          vao: vao3,
          onBam: b3
            ? () => {
                bow.learn(bowSkill);
                buildBowStamp();
              }
            : undefined,
        });
      m(head.el, (xuyen) =>
        buildTa(env.skills ? env.skills() : null, head.el, bowSkill, b2, xuyen),
      );
    });
    tick.datBat(bow.showCheck.on);
    tick.datTat(bow.showCheck.box.disabled);
    tick2.datBat(bow.useCheck.on);
    tick2.datTat(bow.useCheck.box.disabled);
    nut.datTat(bow.upBtn.disabled);
    nut.classList.toggle("hidden", !!bow.env.readOnly);
    nut2.classList.toggle("hidden", bow.grantBtn.classList.contains("hidden"));
  }
  return {
    el: vao,
    ve: buildBowStamp,
    bat(aN) {
      vao.classList.toggle("hidden", !aN);
      if (aN) {
        tranh.fb.play();
        buildBowStamp();
      } else {
        tranh.fb.stop();
        xem.classList.add("hidden");
      }
    },
  };
}
var z = LABELS6;
var P = LABELS5;
var nt = (a2) => a2.replace(/\s+/g, "\x20").replace(/:\s*$/, "").trim();
function Sn(nhan) {
  let match = /^(.*\S)\s+(\S+)$/.exec(nhan);
  return match ? { nhan: match[1], gt: match[2] } : { nhan: nhan, gt: "" };
}
export { P, Sn, bow, nt, z };
