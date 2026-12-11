import "./2-bow.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  T as buildThanh,
  ba as getHead,
  p as q,
  q as r,
} from "../../ui-kit/mobile-window.js";
import {
  L as LABELS7,
  M as LABELS8,
  c as dongxiaoPath,
  d as getSrc,
  g as PACKET,
  k as U,
  l as W,
} from "../weapon-systems.js";
import { a as LABELS9 } from "../../ui-kit/shared-labels.js";
import { w as getPanelSau } from "../../ui-kit/art-loader.js";
import {
  V,
  anqi,
  buildHoi,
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
import { P, Sn, bow, nt, z } from "./2-bow.js";
function xiao(record, win) {
  let { win: win2, env } = record,
    xiao = win2.pages.xiao,
    { store } = env,
    vao = buildTrang(win.el, "mbk-tieu");
  vao.classList.add("hidden");
  buildI(vao, "xt-nen", 302, 155, 858, 491);
  buildI(vao, "khung-hinh", 302, 152, 229, 229);
  let tranh = buildTranh(vao, { x: 311.5, y: 161.5, w: 210, h: 210, cw: 137, ch: 132 });
  tranh.fb.play();
  buildI(vao, "xt-o", 539, 151, 366, 84);
  let list = [539, 719],
    list2 = [];
  for (let index = 0; index < 5; index++) {
    for (let index2 = 0; index2 < 2; index2++) {
      let aS = 151 + 28 * index;
      list2.push({
        nhan: buildT(vao, "", "mbk-ngoc", list[index2] + 10, aS + 0.5, 100),
        gt: buildT(vao, "", "mbk-so mbk-phai", list[index2] + 80, aS + 3, 90),
      });
    }
  }
  list2[0].gt.style.width = "270px";
  let slabElement = buildT(vao, "", "mbk-slab mbk-tieu-moi", 539, 299, 360, 85);
  slabElement.classList.add("mbk-cuon");
  buildT(vao, z.progress, "mbk-ngoc", 540, 393);
  let thanh = buildThanh({ x: 629, y: 402.5, w: 256, h: 8, chu: "so", vao: vao });
  buildT(
    vao,
    z.intro.replace(/\s*\n\s*/g, "\x20"),
    "mbk-slab mbk-ngoc",
    312,
    425,
    583,
    88,
  ).classList.add("mbk-cuon");
  buildT(vao, z.skills, "mbk-vang", 312, 539);
  let vao2 = buildTrang(vao),
    af = () => {
      let list = [];
      for (let aU of env.data.dongxiao) {
        if (!list.some((item) => item.grade === aU.grade)) {
          list.push(aU);
        }
      }
      return list;
    },
    mucLop = buildMucLop(vao, {
      y: 160,
      h: 260,
      buoc: 38,
      veChu: (aT) => {
        let xiao2 = store.xiao,
          xiao3 = xiao2 && xiao2.id > 0 ? env.data.xiaoById.get(xiao2.id) : null,
          xiao4 = env.data.xiaoById.get(xiao.shown);
        return {
          chu: aT.name,
          mau:
            xiao3 && aT.grade < xiao3.grade
              ? "#74cfc2"
              : xiao4 && aT.grade === xiao4.grade
                ? "#73eebb"
                : "#145146",
        };
      },
      onChon: (aT) => {
        let aU = af()[aT];
        if (aU) {
          let xiao2 = store.xiao,
            xiao3 = xiao2 && xiao2.id > 0 ? env.data.xiaoById.get(xiao2.id) : null;
          xiao.shown = xiao3 && xiao3.grade === aU.grade ? xiao3.id : aU.id;
          xiao.render();
          aP();
        }
      },
    });
  buildT(vao, "Bậc", "mbk-vang-vien", 937, 440);
  let nut = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "x",
      chu: "",
      x: 987,
      y: 436,
      w: 17.5,
      h: 35,
      nhan: z.prev,
      onBam: () => xiao.prev.click(),
      vao: vao,
    }),
    nut2 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "x",
      chu: "",
      x: 1114.5,
      y: 436,
      w: 17.5,
      h: 35,
      nhan: z.next,
      onBam: () => xiao.next.click(),
      vao: vao,
    });
  nut.classList.remove("mk-nut", "mk-nut--x");
  nut2.classList.remove("mk-nut", "mk-nut--x");
  nut.classList.add("mbk-mui", "mbk-mui-trai");
  nut2.classList.add("mbk-mui", "mbk-mui-phai");
  let bacElement = r(q("div", "mbk-bac"), { x: 1019.5, y: 438.5, w: 80, h: 30 });
  vao.append(bacElement);
  let tick = buildTick(vao, {
      chu: nt(z.show),
      x: 937,
      y: 487,
      kieu: "vang",
      onDoi: () => xiao.showCheck.box.click(),
    }),
    tick2 = buildTick(vao, {
      chu: z.use,
      x: 937,
      y: 527,
      kieu: "vang",
      onDoi: () => xiao.useCheck.box.click(),
    }),
    nut3 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: z.train,
      x: 937.5,
      y: 571,
      onBam: () => xiao.actBtn.click(),
      vao: vao,
    }),
    ao = (aT) => aT + 9,
    ap = (aT) => aT + 9,
    pop = buildPop({
      ten: "mbk-xt-tang",
      nen: ["xt-tang-nen", ao(300), ap(202), 662, 329],
      dong: [ao(919), ap(170)],
      onDong: () => xiao.train.panel.setOpen(false),
    });
  buildI(pop.g, "xt-tang-bang", ao(318), ap(249), 622, 187);
  buildTieuDe(pop.g, "td-338", ao(482), ap(187), 338, P.trainTitle);
  let camElement = buildT(pop.g, "", "mbk-cam mbk-giua", ao(336.5), ap(269), 72),
    vao3 = r(q("div", "mbk-neo"), { x: ao(342.5), y: ap(296) });
  pop.g.append(vao3);
  P.trainLabels
    .split("\x0a")
    .map(nt)
    .forEach((item, index) => buildT(pop.g, item, "mbk-ngoc", ao(436.5), ap(270.5) + 40 * index));
  let slabElement2 = buildT(pop.g, "", "mbk-slab mbk-vang", ao(556.5), ap(271.5), 360),
    slabElement3 = buildT(pop.g, "", "mbk-slab mbk-vang", ao(556.5), ap(311.5), 360),
    soElement = buildT(pop.g, "", "mbk-so", ao(556.5), ap(353), 360);
  buildT(pop.g, P.trainHint, "mbk-gt mbk-xanh", ao(569), ap(389));
  let ax = (chu, kieu, aV, aW) =>
    buildNut({
      khe: { x: 10, y: 10 },
      kieu: kieu,
      chu: chu,
      x: ao(aV),
      y: ap(446),
      onBam: () => xiao.train.panel.body.querySelectorAll(".wp-btn2")[aW].click(),
      vao: pop.g,
    });
  ax(P.train, "vang", 320, 0);
  ax(P.useAll, "to", 527, 1);
  ax(P.cancel, "to", 737, 2);
  let ay = (aT) => aT + 15,
    az = (second) => second - 5,
    pop2 = buildPop({
      ten: "mbk-xt-nang",
      nen: ["xt-nang-nen", ay(398), az(106), 454, 550],
      dong: [ay(821), az(75)],
      onDong: () => xiao.upgrade.panel.setOpen(false),
    });
  buildI(pop2.g, "xt-nang-bg", ay(418), az(146), 414, 415);
  buildTieuDe(pop2.g, "td-268", ay(491), az(90), 268, P.upTitle);
  let aB = [146, 304].map((item) =>
    buildTranh(pop2.g, { x: ay(423), y: az(item + 5), w: 105, h: 105, cw: 137, ch: 132 }),
  );
  [
    [P.name, 153],
    [P.grade, 190],
    [P.level, 227],
  ].forEach(([first, second]) => buildT(pop2.g, nt(first), "mbk-ngoc", ay(553), az(second)));
  let slabElement4 = buildT(pop2.g, "", "mbk-slab mbk-vang mbk-phai", ay(650), az(154), 172),
    soElement2 = buildT(pop2.g, "", "mbk-so mbk-phai", ay(650), az(192.5), 172),
    soElement3 = buildT(pop2.g, "", "mbk-so mbk-phai", ay(650), az(229), 172);
  buildT(pop2.g, P.after, "mbk-vang mbk-giua", ay(596), az(311), 183);
  [
    [P.name, 348],
    [P.grade, 385],
  ].forEach(([first, second]) => buildT(pop2.g, nt(first), "mbk-ngoc", ay(553), az(second)));
  let gtElement = buildT(pop2.g, "", "mbk-gt mbk-vang mbk-phai", ay(650), az(348), 172),
    soElement4 = buildT(pop2.g, "", "mbk-so mbk-phai", ay(650), az(387.5), 172);
  buildT(pop2.g, nt(P.costTitle), "mbk-ngoc", ay(443), az(446));
  let gtElement2 = buildT(pop2.g, "", "mbk-gt mbk-phai", ay(611), az(446), 186);
  buildT(pop2.g, nt(P.copper), "mbk-ngoc", ay(443), az(473));
  let soElement5 = buildT(pop2.g, "", "mbk-so mbk-phai", ay(611), az(475.5), 186);
  buildT(pop2.g, nt(P.rateTitle), "mbk-ngoc", ay(443), az(500));
  buildT(pop2.g, nt(P.luckTitle), "mbk-ngoc", ay(443), az(527));
  let thanh2 = buildThanh({ x: ay(635), y: az(509.5), w: 172, h: 8, vao: pop2.g }),
    thanh3 = buildThanh({ x: ay(635), y: az(536.5), w: 172, h: 8, chu: "so", vao: pop2.g }),
    nut4 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: P.start,
      x: ay(420),
      y: az(571),
      onBam: () => xiao.upgrade.startBtn.click(),
      vao: pop2.g,
    }),
    nut5 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: P.auto,
      x: ay(630),
      y: az(571),
      onBam: () => xiao.upgrade.autoBtn.click(),
      vao: pop2.g,
    });
  function aN() {
    let xiao2 = store.xiao && store.xiao.id > 0 ? env.data.xiaoById.get(store.xiao.id) : null;
    if (!xiao2 || !xiao.train.panel.open) {
      return;
    }
    let count = store.count(PACKET.xiaoStone);
    camElement.textContent = P.stone;
    slabElement2.textContent = xiao2.name;
    slabElement3.textContent = xiao2.grade + P.duan;
    soElement.textContent = store.xiao.progress + "/" + xiao2.mastery;
    vao3.textContent = "";
    pt(
      vao3,
      {
        x: 0,
        y: 0,
        icon: env.data.itemIcon(PACKET.xiaoStone),
        count: count,
        id: PACKET.xiaoStone,
        tat: count <= 0,
      },
      env.items,
    );
  }
  function aO() {
    let xiao2 = store.xiao,
      xiao3 = xiao2 && xiao2.id > 0 ? env.data.xiaoById.get(xiao2.id) : null,
      xiao4 = xiao3 ? env.data.xiaoById.get(xiao3.id + 1) : null;
    if (!xiao3 || !xiao4 || xiao2.state !== 2 || !xiao.upgrade.panel.open) {
      return;
    }
    slabElement4.textContent = xiao3.name;
    soElement2.textContent = String(xiao3.grade);
    soElement3.textContent = xiao2.progress + "/" + xiao3.mastery;
    gtElement.textContent = xiao4.name;
    soElement4.textContent = String(xiao3.grade + 1);
    aB[0].fb.show(dongxiaoPath(xiao3.grade));
    aB[1].fb.show(dongxiaoPath(xiao4.grade));
    let aW = store.count(xiao3.goodsId) + store.count(PACKET.advanced);
    gtElement2.textContent =
      (env.data.itemName(xiao3.goodsId) || xiao3.goodsName) + "×" + xiao3.goodsCount;
    gtElement2.style.color = aW >= xiao3.goodsCount ? "rgb(56, 255, 38)" : "rgb(255, 36, 36)";
    soElement5.textContent = String(xiao3.copper);
    thanh2.datGiaTri(xiao3.successRate * 100, 10000);
    thanh3.datGiaTri(Math.min(xiao2.luck, xiao3.maxLucky), xiao3.maxLucky);
    nut5.datChu(xiao.upgrade.autoBtn.textContent);
    nut4.datTat(xiao.upgrade.startBtn.disabled);
  }
  for (let [upgrade, second, panelSau] of [
    [xiao.train, pop, aN],
    [xiao.upgrade, pop2, aO],
  ]) {
    let panel = upgrade.panel;
    panel.win.classList.add("mbk-an");
    V(panel, "setOpen", (aX) => {
      if (aX) {
        second.hien();
        panelSau();
      } else {
        second.an();
      }
    });
    V(upgrade, "render", panelSau);
  }
  function aP() {
    if (!win2.visible || win2.current !== "xiao" || !env.data.ready) {
      return;
    }
    let xiao2 = store.xiao,
      xiao3 = env.data.xiaoById.get(xiao.shown);
    if (!xiao3) {
      return;
    }
    tranh.fb.show(dongxiaoPath(xiao3.grade));
    let aZ = W(xiao3.id);
    list2.forEach((item) => {
      item.nhan.textContent = "";
      item.gt.textContent = "";
    });
    let b0 = (b3, textContent, textContent2) => {
      list2[b3].nhan.textContent = textContent;
      list2[b3].gt.textContent = textContent2;
    };
    b0(0, nt(z.name), xiao3.name);
    list2[0].gt.style.width = "270px";
    b0(2, nt(z.grade), xiao3.grade + z.duan);
    b0(3, nt(z.level), aZ + "\x20" + z.levelUnit.trim());
    b0(4, z.bonus, "");
    U(xiao3)
      .map(Sn)
      .slice(0, 5)
      .forEach((item, index) => b0([6, 7, 8, 9, 5][index], item.nhan, item.gt));
    slabElement.textContent = String(xiao3.des || "").replace(/<br\s*\/?>/gi, "\x0a");
    thanh.datGiaTri(
      xiao2 && xiao2.id > 0 && xiao.shown === xiao2.id
        ? xiao2.progress
        : xiao2 && xiao2.id > xiao.shown
          ? xiao3.mastery
          : 0,
      xiao3.mastery,
    );
    let b1 = af();
    mucLop.dat(
      b1,
      Math.max(
        0,
        b1.findIndex((item) => item.grade === xiao3.grade),
      ),
    );
    let xiao4 = xiao2 && xiao2.id > 0 ? env.data.xiaoById.get(xiao2.id) : null;
    vao2.textContent = "";
    xiao3.skills.forEach((skill, index) => {
      let xiaoSkill = env.data.xiaoSkillById.get(skill),
        b6 = !!xiao4 && xiao4.id >= xiao.shown,
        head = getHead({
          khe: { x: 10, y: 10 },
          x: 327 + 82 * index,
          y: 573,
          hinh: getSrc(xiaoSkill ? xiaoSkill.icon : 0),
          tat: !b6,
          vao: vao2,
        }),
        b8 = env.skills ? env.skills() : null;
      if (b8 && b8.bindTip) {
        b8.bindTip(head.el, () => ({ skill: { id: skill, isLearn: b6 ? 1 : 0 } }));
      }
    });
    bacElement.textContent = xiao.pageText.textContent.replace(/\(.*\)/, "").trim();
    nut.datTat(xiao.prev.disabled);
    nut2.datTat(xiao.next.disabled);
    tick.datBat(xiao.showCheck.on);
    tick.datTat(xiao.showCheck.box.disabled);
    tick2.datBat(xiao.useCheck.on);
    tick2.datTat(xiao.useCheck.box.disabled);
    nut3.datChu(xiao.actBtn.textContent);
    nut3.datTat(xiao.actBtn.disabled);
    nut3.classList.toggle("hidden", xiao.actBtn.classList.contains("hidden"));
  }
  return {
    el: vao,
    ve: aP,
    bat(aX) {
      vao.classList.toggle("hidden", !aX);
      if (aX) {
        tranh.fb.play();
        aP();
      } else {
        tranh.fb.stop();
      }
    },
  };
}
function buildWin(a2, a3) {
  let tabs = a3.win.tabs,
    a5 = LABELS8.map((item) => a3.view(item));
  if (a5.some((item) => !item) || LABELS8.some((item) => !tabs.items.get(item))) {
    return false;
  }
  a2.addStyle("css/m/binh-khi.css");
  let win = getWin({
    tieuDe: LABELS9["人物属性"],
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mbk-win",
    onDong: () => a3.panel.close(),
  });
  buildBang({ x: 96, y: 132, w: 1088, h: 534, vao: win.el });
  let iElement = q("div", "mbk-i mbk-i-nen");
  r(iElement, { x: 293, y: 141, w: 880, h: 516 });
  win.el.append(iElement);
  let a8 = () => a3.win.visible && tabs.tab === "weapon",
    a9 = () => (tabs.active && tabs.active.tab === "weapon" ? tabs.active.key : ""),
    record = {};
  LABELS8.forEach((item, index) => {
    let win2 = {
      pages: { [item]: a5[index].m.page },
      get visible() {
        return a8();
      },
      get current() {
        return a9();
      },
    };
    record[item] = { anqi: anqi, bow: bow, xiao: xiao }[item](
      { win: win2, env: a5[index].m.env },
      win,
    );
  });
  let vao = r(q("div", "mbk-the"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao);
  let ac = () =>
      LABELS8.filter((item) => !tabs.items.get(item).button.classList.contains("hidden")),
    text = "";
  function ae() {
    vao.textContent = "";
    let ah = ac(),
      the = getThe({
        ds: ah.map((item) => LABELS7[item]),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        chon: Math.max(0, ah.indexOf(a9())),
        onChon: (ak) => {
          tabs.items.get(ah[ak]).button.click();
          the.datChon(Math.max(0, ah.indexOf(a9())));
        },
      }),
      the2 = getThe({
        ds: [LABELS7.char, LABELS7.weapon],
        x: 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        chon: 1,
        onChon: (ak) => {
          if (ak === 0) {
            tabs.selectTab("char");
          } else {
            the2.datChon(1);
          }
        },
      });
  }
  function buildAn() {
    let ah = a8() && a9() !== "";
    a3.win.root.classList.toggle("mbk-an", ah);
    if (ah) {
      let ai = a9() + "|" + ac().join();
      if (!win.mo) {
        win.hien();
      }
      if (ai !== text) {
        text = ai;
        ae();
        for (let aj of LABELS8) {
          record[aj].bat(aj === a9());
        }
      }
    } else {
      if (win.mo) {
        text = "";
        win.an();
        for (let ak of LABELS8) {
          record[ak].bat(false);
        }
      }
    }
  }
  let panelSau = () => {
    if (win.mo && record[a9()]) {
      record[a9()].ve();
    }
  };
  LABELS8.forEach((item, index) => {
    V(a5[index].m.page, "onStore", panelSau);
    V(a5[index].m.page, "render", panelSau);
  });
  new MutationObserver(buildAn).observe(a3.win.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAn();
  return true;
}
function buildDown(a2) {
  let record = {};
  a2.bus.emit("weapon:m-noi", record);
  let record2 = {};
  a2.bus.emit("attr:m-noi", record2);
  if (!record.win || !record2.panel) {
    return;
  }
  a2.addStyle("css/m/binh-khi.css");
  let { win, env } = record,
    a7 = win.light.bind(win);
  win.light = () => {
    let ah = win.weaponTab ? [...win.weaponTab.parentNode.children] : [],
      ai = ah.map((item) => item.classList.contains("is-down"));
    a7();
    win.lit = false;
    ah.forEach((item, index) => item.classList.toggle("is-down", ai[index]));
  };
  let win2 = getWin({
    tieuDe: LABELS9["人物属性"],
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mbk-win",
    onDong: () => record2.panel.close(),
  });
  buildBang({ x: 96, y: 132, w: 1088, h: 534, vao: win2.el });
  let iElement = q("div", "mbk-i mbk-i-nen");
  r(iElement, { x: 293, y: 141, w: 880, h: 516 });
  win2.el.append(iElement);
  let hoi = buildHoi();
  for (let ah of ["ask", "answer"]) {
    env.confirm[ah] = hoi[ah];
  }
  Object.defineProperty(env.confirm, "visible", { get: () => hoi.visible });
  for (let ai of ["message", "okButton", "cancelButton"]) {
    Object.defineProperty(env.confirm, ai, { get: () => hoi[ai] });
  }
  let record3 = { anqi: anqi(record, win2), bow: bow(record, win2), xiao: xiao(record, win2) },
    vao = r(q("div", "mbk-the"), { x: 0, y: 0, w: 0, h: 0 });
  win2.el.append(vao);
  let labels = [];
  function ae() {
    vao.textContent = "";
    labels = LABELS8.filter((item) => !win.menuButtons[item].classList.contains("hidden"));
    let the = getThe({
        ds: labels.map((label) => LABELS7[label]),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        chon: Math.max(0, labels.indexOf(win.current)),
        onChon: (ao) => {
          win.select(labels[ao]);
          the.datChon(Math.max(0, labels.indexOf(win.current)));
        },
      }),
      children = [...win.weaponTab.parentNode.children].filter(
        (item) => !item.classList.contains("hidden"),
      ),
      index = children.indexOf(win.weaponTab),
      the2 = getThe({
        ds: children.map((item) => (item.textContent || "").trim()),
        x: children.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        chon: index,
        onChon: (ao) => {
          if (ao !== index) {
            children[ao].click();
          }
          the2.datChon(index);
        },
      });
  }
  function panelSau() {
    let visible = win.visible && record2.panel.visible;
    win.frame.classList.toggle("mbk-an", visible);
    if (visible) {
      if (!win2.mo) {
        win2.hien();
      }
      ae();
      for (let ak of LABELS8) {
        record3[ak].bat(ak === win.current);
      }
    } else {
      if (win2.mo) {
        win2.an();
        for (let al of LABELS8) {
          record3[al].bat(false);
        }
        hoi.answer(false);
      }
    }
  }
  let panelSau2 = getPanelSau(() => {
    if (win2.mo && record3[win.current]) {
      record3[win.current].ve();
    }
  });
  V(win, "sync", panelSau);
  V(win, "onStore", (aj) => {
    if ((aj === "features" || aj === "attr" || aj === "reset") && win2.mo) {
      ae();
    }
    panelSau2();
  });
  V(win, "render", panelSau2);
  panelSau();
}
export { buildDown, buildWin };
