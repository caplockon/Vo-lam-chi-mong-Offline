import "./3-build-ta.js";
import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  D as getXem,
  F as buildNut,
  G as getTick,
  H as getMoneyBox,
  M as buildLopChuGiai,
  N as o,
  O as p,
  T as buildThanh,
  ba as getHead,
  p as t,
  q as u,
  r as buildChu,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  A as NUMBERS9,
  D as C,
  F as buildLoi,
  a as LABELS2,
  f as MODE_2,
  v as TAB_4,
  w as TAB_5,
  x as VALUE_13,
  z as id3,
} from "../skill-tree.js";
import { j as VALUE_102, o as Y } from "../../hud/skill-pad.js";
import { a as buildMask } from "../../ui-kit/cross-server-mask.js";
import { w as getPanelSau } from "../../ui-kit/art-loader.js";
import { buildPane } from "./1-build-pane.js";
import { buildPane2, getSkillGuide } from "./2-build-pane.js";
import {
  Mn,
  Oo,
  VALUE_1,
  VALUE_2,
  VALUE_5,
  Z,
  bn,
  buildI2,
  buildNhe,
  buildTa,
  buildTen2,
  getSrc3,
  getTong,
  mn,
  src2,
  src3,
  w2,
  wn,
  zt,
} from "./3-build-ta.js";
function buildCs(a4) {
  let { bus, game } = a4,
    skillPanels = game && game.skillPanels;
  if (!skillPanels) {
    return;
  }
  let loi = buildLoi(
    a4.addStyle,
    ["css/skills.css", "css/m/vo-cong.css", "css/m/vo-cong-combo.css"],
    "kỹ năng",
  );
  game.skillGuide = getSkillGuide(a4);
  let a9 = skillPanels.ui,
    xinfa = skillPanels.xinfa,
    model = a9.model;
  a9.mTip = (neo, aZ) => o((xuyen) => buildTa(neo, aZ, xuyen));
  let ac = (neo, def, item) =>
      p(neo, (xuyen) =>
        buildTa(neo, a9.tipModel(def, model.known.get(def.id) || item || null), xuyen),
      ),
    win = null,
    the = null,
    vao = null,
    cayElement = null,
    ctElement = null,
    text = "",
    map = new Map(),
    map2 = new Map(),
    record = null,
    flag = false,
    pane = null,
    pane2 = null,
    value2 = 0,
    as;
  function buildCs() {
    win = getWin({
      tieuDe: LABELS2["武功技能"],
      x: 180,
      y: 53,
      w: 920,
      h: 645,
      tieuDeW: 385,
      ten: "mvc-cs",
      onDong: () => aM(),
    });
    vao = t("div", "mvc-pane");
    win.el.append(vao);
    pane = buildPane2({
      win: win,
      ui: a9,
      game: game,
      bus: bus,
      model: model,
      pad: () => a4.mobile && a4.mobile.pad,
    });
    pane2 = buildPane({
      win: win,
      ui: a9,
      game: game,
      bus: bus,
      model: model,
      pad: () => a4.mobile && a4.mobile.pad,
    });
    buildMask(win.el, 580, 540, 480, 128);
    the = getThe({
      ds: [...wn.map((item) => item.chu), Mn.phimTat, Mn.combo],
      x: 238,
      y: 86,
      buoc: 161,
      kieu: "ngang",
      vao: win.el,
      onChon: (b0) => {
        value2 = Math.max(0, b0 - wn.length + 1);
        if (value2) {
          as = undefined;
        } else {
          a9.tab = wn[b0].id;
          a9.selectedId = 0;
        }
        buildCay();
      },
    });
    the.nodes[wn.length].dataset.the = "phim-tat";
    the.nodes[wn.length + 1].dataset.the = "combo";
    let nut = buildAn(
      getBuff(u(t("button", "mvc-nut-cg"), { x: 1118, y: 645, w: 150, h: 35 }), 150, 35),
    );
    nut.type = "button";
    nut.append(t("span", "mvc-nut-cg-chu", LABELS2["武学境界"]));
    nut.addEventListener("click", () => {
      flag = !flag;
      buildMo();
    });
    win.el.append(nut);
    record = { nut: nut, el: t("div", "mvc-cg"), rows: [] };
    buildI2(record.el, "cg-nen", 1015, 89, 253, 546);
    getTong(record.el, Mn.cgTieuDe, "mvc-muc-chu mvc-giua", 1067, 102, 148, 27);
    NUMBERS9.forEach((need, index) => {
      let y = 145 + 64 * index,
        oElement = buildI2(record.el, "cg-o", 1025, 148.5 + 64 * index, 47, 47),
        img = t("img", "mvc-cg-hinh");
      img.alt = "";
      img.draggable = false;
      img.src = src2 + "ui.jingjie.j" + (index + 1) + ".png";
      u(img, { x: 1026, y: 149.5 + 64 * index, w: 45, h: 45 });
      record.el.append(img);
      let tong = getTong(record.el, Mn.cg[index], "mvc-cg-ten", 1081, y, 175, 27),
        tong2 = getTong(
          record.el,
          LABELS2["KungFuLvCanvas#0"].replace("$0", String(need)),
          "mvc-cg-can",
          1081,
          y + 27,
          175,
          27,
        );
      record.rows.push({ need: need, o: oElement, img: img, ten: tong, can: tong2 });
    });
    record.tong = getTong(record.el, "", "mvc-cg-tong mvc-giua", 1015, 598, 253, 27);
    let cgClipElement = u(t("div", "mvc-cg-clip"), { x: 1015, y: 89, w: 253, h: 546 });
    cgClipElement.append(record.el);
    win.el.append(cgClipElement);
  }
  function buildMo() {
    if (!record) {
      return;
    }
    let totalLevel = model.totalLevel;
    record.nut.classList.toggle("is-mo", flag);
    record.el.classList.toggle("is-mo", flag);
    for (let row of record.rows) {
      let b0 = totalLevel >= row.need;
      row.o.className = "mvc-i mvc-i-cg-o" + (b0 ? "" : "-xam");
      row.img.classList.toggle("is-xam", !b0);
      row.ten.classList.toggle("is-xam", !b0);
      row.can.classList.toggle("is-xam", !b0);
    }
    record.tong.textContent = LABELS2["KungFuLvCanvas#1"].replace("$0", String(totalLevel));
  }
  function buildO(def, aZ) {
    let item = model.known.get(def.id) || null,
      b1 = a9.learnedIn(def),
      neo = u(
        t("div", "mvc-o" + (b1 ? "" : " is-xam") + (def.id === a9.selectedId ? " is-chon" : "")),
        { x: aZ[0], y: aZ[1], w: 50, h: 50 },
      );
    neo.dataset.skill = String(def.id);
    neo.dataset.vlTap = "1";
    neo.append(t("div", "mvc-o-khung"));
    let oHinhElement = t("img", "mvc-o-hinh");
    oHinhElement.alt = "";
    oHinhElement.draggable = false;
    oHinhElement.src = getSrc3(def.icon);
    neo.append(oHinhElement);
    if (a9.tab !== id3 || def.tab === TAB_4) {
      neo.append(t("span", "mvc-o-cap", a9.levelText(item)));
    }
    if (a9.canLevelUp(def, item)) {
      let oCongElement = t("img", "mvc-o-cong");
      oCongElement.alt = "";
      oCongElement.src = src3;
      neo.append(oCongElement);
    }
    neo.append(t("div", "mvc-o-chon"));
    getBuff(neo, 50, 50, 8);
    neo.addEventListener("click", () => {
      a9.setPick(item ? def.id : 0);
      if (a9.selectedId !== def.id) {
        a9.selectedId = def.id;
        buildCay();
      }
    });
    ac(neo, def, item);
    return neo;
  }
  function buildKe(line, lit) {
    let list = [];
    if (line.g) {
      let [x, y, w, h, fifth] = line.g,
        b6 = t("div", "mvc-ke mvc-ke-" + fifth + (lit ? " is-sang" : ""));
      if (fifth === "v") {
        u(b6, { x: x, y: y, w: w, h: h });
      } else {
        if (fifth === "tl") {
          u(b6, { x: x - 1.5, y: y - 1.5, w: w + 1.5, h: h + 1.5 });
        } else {
          u(b6, { x: x, y: y - 1.5, w: w + 1.5, h: h + 1.5 });
        }
      }
      list.push(b6);
    }
    if (line.m) {
      list.push(
        u(t("div", "mvc-i mvc-i-mui-" + (lit ? "vang" : "xam")), {
          x: line.m[0],
          y: line.m[1],
          w: 20,
          h: 10.5,
        }),
      );
    }
    return list;
  }
  function buildNhan(hangElement, x, b0, textContent) {
    hangElement.append(u(t("div", "mvc-nhan", b0), { x: x, y: 0, w: 80, h: 27 }));
    let gtElement = u(t("div", "mvc-gt"), { x: x + 90, y: 0, w: 135, h: 27 });
    if (textContent instanceof HTMLElement) {
      gtElement.append(textContent);
    } else {
      gtElement.textContent = textContent;
    }
    hangElement.append(gtElement);
  }
  function buildNgoc(aY, cgTieuDe, chu, b1) {
    getTong(vao, cgTieuDe, "mvc-ngoc", 580, 549.5 + 40 * aY, 135, 27);
    getMoneyBox({
      x: 715,
      y: 548 + 40 * aY,
      w: 205,
      h: 30,
      chu: chu,
      mau: b1 ? "" : "rgb(255, 58, 58)",
      vao: vao,
    });
  }
  function buildCay() {
    if (!win || !win.mo) {
      return;
    }
    if (value2 === VALUE_1) {
      aD();
      the.datChon(wn.length);
      pane2.an();
      if (pane.dang) {
        pane.ve();
      } else {
        pane.mo();
      }
      buildMo();
      return;
    }
    pane.an();
    if (value2 === VALUE_2) {
      aD();
      the.datChon(wn.length + 1);
      if (pane2.dang) {
        pane2.ve();
      } else {
        pane2.mo(as);
      }
      as = undefined;
      buildMo();
      return;
    }
    pane2.an();
    let index = Math.max(
        0,
        wn.findIndex((item) => item.id === a9.tab),
      ),
      aZ = wn[index];
    the.datChon(index);
    let b0 = a9.tabSkills();
    if (!b0.some((item) => item.id === a9.selectedId)) {
      a9.selectedId = b0.length > 0 ? b0[0].id : 0;
    }
    let def = model.defs.get(a9.selectedId),
      b2 =
        index +
        "|" +
        b0.map((item) => item.id).join(",") +
        "|" +
        (aZ.id === id3 ? a9.selectedId : "");
    if (b2 !== text) {
      aD();
      text = b2;
      cayElement = t("div", "mvc-cay");
      cayElement.style.display = "contents";
      ctElement = t("div", "mvc-ct");
      ctElement.style.display = "contents";
      vao.append(cayElement, ctElement);
      buildGon(aZ, b0, def);
    } else {
      aF(aZ, b0);
    }
    ctElement.textContent = "";
    let b3 = vao;
    vao = ctElement;
    try {
      let def = model.defs.get(a9.selectedId);
      if (def) {
        buildO2(def, model.known.get(def.id) || null);
      }
    } finally {
      vao = b3;
    }
    buildMo();
  }
  let aB = (def) => {
      let item = model.known.get(def.id) || null;
      return (
        (a9.learnedIn(def) ? 1 : 0) +
        "|" +
        (item ? 1 : 0) +
        "|" +
        a9.levelText(item) +
        "|" +
        (a9.canLevelUp(def, item) ? 1 : 0) +
        "|" +
        (def.id === a9.selectedId ? 1 : 0)
      );
    },
    aC = (def) => def !== undefined && a9.learnedIn(def);
  function aD() {
    vao.textContent = "";
    text = "";
    cayElement = null;
    ctElement = null;
    map.clear();
    map2.clear();
  }
  function buildGon(aY, aZ, def) {
    let b1 = vao;
    vao = cayElement;
    try {
      let b2 = buildI2(vao, aY.nen, 198, 132, 884, 548);
      if (aY.id === id3) {
        let b3 = !!def && zt(def);
        if (b3 || (def && !a9.learnedIn(def) && !def.book)) {
          b2.classList.add("is-gon");
          buildI2(vao, "khac-bu", 569, 499, 504, 6);
        }
        if (b3) {
          buildI2(vao, "tang-bu", 952, 152, 110, 33);
        }
        Oo.forEach(([first, y, third], index) =>
          getTong(vao, Mn.nhom[index], "mvc-muc-chu mvc-giua", first - 20, y, third + 40, 27),
        );
      }
      for (let line of aY.lines) {
        let lit = aC(aZ.find((item) => item.showOrder === line.o)),
          els = buildKe(line, lit);
        vao.append(...els);
        map2.set(line, { lit: lit, els: els });
      }
      for (let def of aZ) {
        let b8 = aY.pos[def.showOrder];
        if (b8) {
          let b9 = buildO(def, b8);
          vao.append(b9);
          map.set(def.id, { ky: aB(def), el: b9 });
        }
      }
    } finally {
      vao = b1;
    }
  }
  function aF(aY, aZ) {
    for (let line of aY.lines) {
      let lit = aC(aZ.find((item) => item.showOrder === line.o)),
        b2 = map2.get(line);
      if (b2 && b2.lit !== lit && b2.els.length > 0) {
        let els = buildKe(line, lit);
        b2.els[0].before(...els);
        b2.els.forEach((item) => item.remove());
        map2.set(line, { lit: lit, els: els });
      }
    }
    for (let def of aZ) {
      let b5 = map.get(def.id),
        b6 = b5 ? aB(def) : "";
      if (b5 && b5.ky !== b6) {
        let b7 = buildO(def, aY.pos[def.showOrder]);
        b5.el.replaceWith(b7);
        map.set(def.id, { ky: b6, el: b7 });
      }
    }
  }
  function buildO2(def, aZ) {
    let b0 = a9.learnedIn(def),
      b1 = zt(def),
      b2 = def.mode !== MODE_2,
      b3 = def.tab === TAB_5,
      b4 = model.up.get(def.id) || null,
      tat = b3 || !b4 || b4.top,
      b6 = u(t("div", "mvc-o" + (b0 || b1 ? "" : " is-xam")), { x: 580, y: 154, w: 50, h: 50 });
    b6.append(t("div", "mvc-o-khung"));
    let oHinhElement = t("img", "mvc-o-hinh");
    oHinhElement.alt = "";
    oHinhElement.src = getSrc3(def.icon);
    b6.append(oHinhElement);
    vao.append(b6);
    buildTen2(vao, 640, 149, 320)(def.name);
    if (!b1) {
      if (b0) {
        buildNhe(vao, bn(4) + (aZ ? aZ.level : 0), "mvc-cam mvc-giua", 958, 155.5, 97, 27);
        if (b4) {
          let bb = a9.actions.level(),
            bc = b4.total - b4.train,
            cgTieuDe = bn(7),
            be = "mvc-xanh";
          if (bb <= b4.need) {
            cgTieuDe = bn(5);
          } else {
            if (a9.actions.copper() < b4.copper || model.zhenqi < bc) {
              cgTieuDe = bn(6).replace("$0", String(bb));
              be = "mvc-ngoc";
            }
          }
          getTong(vao, cgTieuDe, be, 641, 176, 400, 27);
        }
      } else {
        let bf = a9.actions.level() >= def.needLevel;
        getTong(vao, Z(bf ? 4 : 5), bf ? "mvc-xanh" : "mvc-do", 641, 176, 320, 27);
        buildNhe(vao, Z(0), "mvc-cam mvc-giua", 973, 155.5, 67, 27);
      }
    }
    let cuon = getCuon({ x: 580, y: 234, w: 485, h: 247, vao: vao });
    cuon.noi.style.position = "relative";
    cuon.noi.style.width = "455px";
    let list = [];
    if (!b1) {
      list.push([mn(Z(6)), Z(b2 ? 7 : 9)]);
      if (b2) {
        list.push([mn(Z(8)), def.scope === 1 ? Z(16) : Z(12)]);
      }
      if (b0) {
        if (tat) {
          list.push([mn(bn(9)), mn(bn(8).replace(bn(9), ""))]);
        } else {
          let thanh = buildThanh({ x: 0, y: 9.5, w: 135, h: 8, giaTri: b4.train, toiDa: b4.total });
          list.push([mn(bn(9)), thanh.el]);
        }
      }
      if (b2) {
        list.push([mn(Z(10)), String(def.range)]);
      }
    }
    for (let bh = 0; bh < list.length; bh += 2) {
      let hangElement = t("div", "mvc-hang");
      buildNhan(hangElement, 0, list[bh][0], list[bh][1]);
      if (list[bh + 1]) {
        buildNhan(hangElement, 230, list[bh + 1][0], list[bh + 1][1]);
      }
      cuon.noi.append(hangElement);
    }
    let subElement = t("div", "mvc-sub");
    subElement.append(t("span", "", mn(b1 ? LABELS2["OtherCanvas#1"] : Z(11))));
    cuon.noi.append(subElement);
    for (let bj of String(def.desc || "").split("\x0a")) {
      cuon.noi.append(t("div", "mvc-mota", bj));
    }
    requestAnimationFrame(() => cuon.capNhat());
    if (!b1) {
      if (b0) {
        buildMucChu(def, aZ, b4, tat, b3);
      } else {
        buildVang(def);
      }
    }
  }
  function buildVang(def) {
    if (!def.book) {
      return;
    }
    let aZ = a9.actions.level(),
      b0 = a9.actions.items(),
      b1 = b0 && b0.store ? b0.store.countOf(def.book) : 0,
      b2 = def.tab === TAB_4;
    buildNgoc(0, mn(Z(13)), String(def.needLevel), aZ >= def.needLevel);
    buildNgoc(1, mn(Z(14)), b2 || b1 === 0 ? a9.bookName(def) : "", b1 > 0);
    if (b2) {
      buildNgoc(2, mn(Z(15)), String(def.bangGong), !(def.bangGong > a9.actions.guildGong()));
    }
    let b3 = b0 && b0.def ? b0.def(def.book) : undefined,
      icon = b3 && b3.icon > 0 ? b3.icon : def.bookIcon;
    if (icon > 0) {
      let head = getHead({
        x: 965,
        y: 548,
        hinh: getSrc3(icon),
        so: b1 > 1 ? b1 : "",
        tat: b1 === 0,
        nhan: a9.bookName(def),
        onBam: () => a9.showItemTip(def.book, head.el),
        onGiu: () => a9.showItemTip(def.book, head.el),
        vao: vao,
      });
    }
    buildNut({
      chu: Z(3),
      kieu: "nho-vang",
      x: 930,
      y: 618,
      w: 130,
      h: 40,
      tat: b1 === 0,
      vao: vao,
      onBam: () => a9.actions.learn(def),
    }).classList.add("mvc-nut-hoc");
  }
  function buildMucChu(def, aZ, b0, tat, b2) {
    buildI2(vao, "muc", 580, 510, 480, 29);
    getTong(vao, Mn.dieuKien, "mvc-muc-chu mvc-giua", 760, 511, 120, 27);
    if (b2) {
      return;
    }
    let b3 = a9.actions.level(),
      b4 = a9.actions.copper(),
      b5 = b0 ? b0.total - b0.train : 0;
    buildNgoc(0, mn(Z(13)), tat ? "0" : String(b0.need), tat || b3 >= b0.need);
    buildNgoc(1, mn(bn(2)), tat ? "0" : String(b0.copper), tat || b4 >= b0.copper);
    buildNgoc(2, mn(bn(3)), tat ? "0" : String(b5), tat || model.zhenqi >= b5);
    buildNut({
      chu: Mn.nangCap,
      kieu: "nho-vang",
      x: 930,
      y: 578,
      w: 130,
      h: 40,
      tat: tat,
      vao: vao,
      khe: { y: 14 },
      onBam: () => a9.actions.upgrade(def.id, a9.useItem),
    });
    if (tat) {
      a9.useItem = false;
    } else {
      let tick = getTick({
        chu: "",
        x: 930,
        y: 620,
        bat: a9.useItem,
        khe: { y: 14 },
        vao: vao,
        onDoi: (useItem) => {
          a9.useItem = useItem;
        },
      });
      tick.el.classList.add("mvc-tick");
      let parts = LABELS2["使用武功升级丹"].split("\x20"),
        b8 = Math.ceil(parts.length / 2),
        element = tick.el.querySelector(".mk-tick-chu");
      [parts.slice(0, b8), parts.slice(b8)]
        .filter((item) => item.length)
        .forEach((item) => element.append(buildChu(item.join("\x20"), "tick-don")));
    }
  }
  function aJ() {
    if (loi.hong()) {
      loi.bao(a4.ui || document.getElementById("ui"), aJ);
      return;
    }
    aL = false;
    if (!win) {
      buildCs();
    }
    a9.panelOpen = true;
    win.hien();
    buildCay();
  }
  let aK = () => !!document.querySelector(".cp-char.kf-on:not(.hidden)"),
    aL = false;
  a9.giuChon = () => aL && aK();
  function aM() {
    value2 = 0;
    a9.tab = VALUE_13;
    a9.selectedId = 0;
    if (pane2) {
      pane2.an();
      pane.an();
    }
    a9.panelOpen = false;
    a9.hideTip();
    aL = a9.pickId > 0 && aK();
    if (!aL) {
      a9.setPick(0);
    }
    if (win) {
      win.an();
    }
  }
  a9.togglePanel = () => {
    if (win && win.mo) {
      aM();
    } else {
      aJ();
    }
  };
  a9.openCombo = (aY) => {
    value2 = VALUE_2;
    as = aY;
    if (!win || !win.mo) {
      aJ();
    } else {
      buildCay();
    }
  };
  a9.openPhimTat = () => {
    value2 = VALUE_1;
    if (!win || !win.mo) {
      aJ();
    } else {
      buildCay();
    }
  };
  bus.on("skill:phim-tat", () => a9.openPhimTat());
  bus.on("pkchain:open", (payload) =>
    a9.openCombo(payload && Number.isInteger(payload.chain) ? payload.chain : undefined),
  );
  bus.on("pkchain:close", () => {
    if (value2 === VALUE_2 && win && win.mo) {
      aM();
    }
  });
  a9.openAt = (selectedId) => {
    let def = model.defs.get(selectedId),
      tab = def ? C(def) : 0;
    if (tab) {
      a9.tab = tab;
      a9.selectedId = selectedId;
      value2 = 0;
      aJ();
    }
  };
  let aN = a9.refresh.bind(a9),
    refreshDetail = getPanelSau(buildCay);
  a9.refresh = () => {
    aN();
    refreshDetail();
  };
  a9.refreshDetail = refreshDetail;
  a9.flyToBar = (aY, aZ) => {
    let def = model.defs.get(aY),
      element = vao && vao.querySelector('.mvc-o[data-skill="' + aY + "\x22]"),
      pad = a4.mobile && a4.mobile.pad,
      b3 = null;
    for (let index = 0; pad && !b3 && index < VALUE_102; index++) {
      b3 =
        pad.ctl["s" + index] && Y(pad.page(), index).bar === aZ - 1
          ? pad.ctl["s" + index].el
          : null;
    }
    if (!def || !element || !b3) {
      return;
    }
    let rect = element.getBoundingClientRect(),
      rect2 = b3.getBoundingClientRect();
    if (rect.width <= 0 || rect2.width <= 0) {
      return;
    }
    let flyElement = t("div", "skill-fly"),
      iconElement = t("img", "skill-icon");
    iconElement.alt = "";
    iconElement.draggable = false;
    iconElement.src = getSrc3(def.icon);
    flyElement.append(iconElement, t("span", "skill-key", String(aZ % 10)));
    Object.assign(flyElement.style, {
      position: "fixed",
      left: rect.left + "px",
      top: rect.top + "px",
      width: rect.width + "px",
      height: rect.height + "px",
      zIndex: "100000",
    });
    Object.assign(iconElement.style, { width: rect.width + "px", height: rect.height + "px" });
    document.body.append(flyElement);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        flyElement.style.transform =
          "translate(" +
          Math.round(rect2.left - rect.left) +
          "px, " +
          Math.round(rect2.top - rect.top) +
          "px)";
      }),
    );
    setTimeout(() => flyElement.remove(), 4100);
  };
  let record2 = null,
    id = 0,
    flag2 = false,
    text2 = "",
    aT = (aY) => aY.map((item) => item.def.id).join(",");
  function buildTp() {
    let w = getWin({
        tieuDe: LABELS2["心法修炼"],
        x: 420,
        y: 160,
        w: 440,
        h: 445,
        tieuDeW: 288,
        ten: "mvc-tp",
        onDong: () => aX(false),
      }),
      vao = w.el;
    buildI2(vao, "tp-nen", 438, 200.5, 404, 326);
    getTong(
      vao,
      LABELS2["打坐时您不但可以获得经验与真气收益，还可以选择修炼一种心法，增加熟练度"],
      "mvc-vang mvc-giua mvc-xuong",
      465,
      212,
      351,
      54,
    );
    getTong(
      vao,
      LABELS2["XinfaPanel#请在本处选择一种心法"].replace(/<br>/g, "\x20"),
      "mvc-muc-chu mvc-giua",
      519,
      276,
      242,
      27,
    );
    let ten = buildTen2(vao, 489, 314, 190);
    getTong(vao, LABELS2["当前层数"] + ":", "mvc-ngoc mvc-nhe", 499, 342.5, 85, 27);
    let tong = getTong(vao, "", "mvc-vang mvc-nhe", 584, 342.5, 95, 27),
      head = getHead({ x: 688, y: 313, vao: vao });
    p(head.el, (xuyen) => {
      let bb = aV();
      return bb
        ? buildTa(head.el, a9.tipModel(bb.def, model.known.get(bb.def.id) || bb), xuyen)
        : null;
    });
    let moBtn = buildAn(
      getBuff(u(t("button", "mvc-tp-mo"), { x: 750, y: 313, w: 22, h: 59 }), 22, 59, { x: 4 }),
    );
    moBtn.type = "button";
    moBtn.setAttribute("aria-label", LABELS2["XinfaPanel#心法层数"].replace("$0", "").trim());
    moBtn.addEventListener("click", () => {
      flag2 = !flag2;
      buildMo2();
    });
    vao.append(moBtn);
    let [first, second] = LABELS2["XinfaPanel#武功或心法的熟练度"].split("</u></font>"),
      neo = u(t("div", "mvc-tp-note"), { x: 450, y: 413, w: 380, h: 102 });
    neo.append(t("div", "mvc-cam-dam", LABELS2["温馨提示"] + ":"));
    let tpNoteThanElement = t("div", "mvc-tp-note-than");
    tpNoteThanElement.append(
      t("span", "", LABELS2["当"] + "\x20"),
      t("span", "mvc-cam", first),
      t("span", "", second),
    );
    neo.append(tpNoteThanElement);
    neo.dataset.vlTap = "1";
    neo.addEventListener("click", () => {
      let ba = (bb, mau) =>
        LABELS2[bb]
          .split("<br>")
          .filter(Boolean)
          .map((chu) => ({ chu: chu, mau: mau }));
      buildLopChuGiai({
        neo: neo,
        w: 420,
        dong: [
          ...ba("XinfaPanel#武功层数信息", "var(--mk-vang)"),
          ...ba("XinfaPanel#武功熟练度信息", "var(--mk-xanh)"),
          ...ba("XinfaPanel#武功熟练度信息2", "var(--mk-cam)"),
        ],
      });
    });
    vao.append(neo);
    let ok = buildNut({
      chu: LABELS2["确定"],
      kieu: "nho-vang",
      x: 495,
      y: 545,
      w: 120,
      h: 40,
      vao: vao,
      onBam: () => {
        let ba = aV();
        if (ba) {
          xinfa.actions.pick(ba.def.id);
        }
        aX(false);
      },
    });
    buildNut({
      chu: LABELS2["取消"],
      kieu: "nho",
      x: 665,
      y: 545,
      w: 120,
      h: 40,
      vao: vao,
      onBam: () => aX(false),
    });
    let menu = t("div", "mvc-tp-menu hidden");
    vao.append(menu);
    record2 = { w: w, ten: ten, cap: tong, o: head, moBtn: moBtn, ok: ok, menu: menu };
  }
  function aV() {
    return xinfa.list().find((item) => item.def.id === id) || null;
  }
  function buildMo2() {
    if (!record2 || !record2.w.mo) {
      return;
    }
    let aY = xinfa.list(),
      aZ = aV();
    record2.ten(aZ ? aZ.def.name : "");
    record2.cap.textContent = aZ ? xinfa.levelText(aZ) : "";
    record2.o.datDo({ hinh: aZ ? getSrc3(aZ.def.icon) : "", nhan: aZ ? aZ.def.name : "" });
    record2.ok.datTat(!aZ);
    record2.moBtn.classList.toggle("is-mo", flag2);
    record2.menu.classList.toggle("hidden", !flag2);
    record2.menu.textContent = "";
    if (flag2) {
      let b0 = Math.max(1, Math.ceil(aY.length / 4)),
        VALUE_52 = Math.min(b0, VALUE_5),
        w = b0 > VALUE_52 ? 290 + w2 : 290,
        xem = getXem({ x: 779, y: 303, w: w, h: 10 + 70 * VALUE_52, kieu: "toi" });
      record2.menu.append(xem.el || xem);
      let cuon = getCuon({
        x: 779,
        y: 303,
        w: 290,
        h: 10 + 70 * VALUE_52,
        thanh: { x: 290, y: 0, w: w2, h: 10 + 70 * VALUE_52 },
        vao: record2.menu,
      });
      cuon.el.classList.add("mvc-tp-cuon");
      cuon.noi.style.position = "relative";
      cuon.noi.style.height = 10 + 70 * b0 + "px";
      aY.forEach((item, index) => {
        let head = getHead({
          x: 10 + 70 * (index % 4),
          y: 10 + 70 * Math.floor(index / 4),
          hinh: getSrc3(item.def.icon),
          so: xinfa.levelText(item),
          chon: item.def.id === id,
          nhan: item.def.name,
          khe: 10,
          vao: cuon.noi,
          onBam: () => {
            id = item.def.id;
            flag2 = false;
            buildMo2();
          },
        });
        ac(head.el, item.def, item);
      });
      requestAnimationFrame(() => cuon.capNhat());
    }
  }
  function aX(open) {
    let aZ = open !== xinfa.open;
    xinfa.open = open;
    flag2 = false;
    a9.hideTip();
    if (open) {
      if (!record2) {
        buildTp();
      }
      record2.w.hien();
      let b0 = xinfa.list(),
        b1 = b0.find((item) => item.def.id === model.mental);
      id = b1 ? b1.def.id : b0.length > 0 ? b0[0].def.id : 0;
      text2 = aT(b0);
      buildMo2();
    } else {
      if (record2) {
        record2.w.an();
      }
    }
    if (aZ && xinfa.actions.sound) {
      xinfa.actions.sound(open);
    }
  }
  xinfa.toggle = () => aX(!(record2 && record2.w.mo));
  xinfa.setOpen = (open) => aX(open);
  xinfa.refresh = (aY = false) => {
    if (!record2 || !record2.w.mo) {
      return;
    }
    let aZ = xinfa.list(),
      b0 = aT(aZ);
    if (aY || b0 !== text2) {
      text2 = b0;
      id = aZ.length > 0 ? aZ[0].def.id : 0;
    }
    buildMo2();
  };
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      if (win && win.mo) {
        aM();
      }
      if (record2 && record2.w.mo) {
        aX(false);
      }
    }
  });
}
export { buildCs };
