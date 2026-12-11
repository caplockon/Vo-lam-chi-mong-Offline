import "./1-get-cuon.js";
import { a as c, b as buildChe } from "../quest-window-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  ba as getHead,
  p as n,
  q as o,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  F as r,
  G as s,
  H as t,
  L as u,
  M as v,
  P as LABELS,
  T as x,
  U as y,
  V as A,
  W as buildTouch,
  X as E,
  _ as K,
  aa as M,
  ba as ACCEPTED,
  ca as ACCEPTABLE,
  da as LABELS2,
  q as S,
} from "../assassin-quest.js";
import { c as src } from "../quest-tracker-art.js";
import { g as VALUE_5, k as VALUE_12, l as VALUE_10, z as VALUE_0 } from "../quest-dialog-text.js";
import { a as LABELS3 } from "../daily-quest-labels.js";
import { d as a6 } from "../../ui-kit/item-tooltip-bindings.js";
import { Fn, HIEN_KHUNG_THEO_DOI, N, R, Vn, X, buildCoXanh, getCuon, h } from "./1-get-cuon.js";
async function buildNpc(a9) {
  let tasks = a9.game && a9.game.tasks,
    panel = tasks && tasks.panel;
  if (!panel || !panel.box) {
    return;
  }
  await c();
  let bus = a9.bus,
    ad = (endNpc) => {
      let aH = y(endNpc);
      if (aH) {
        panel.on.go(aH);
      }
    },
    ae = (id) => panel.on.next && panel.on.next(id),
    af = () => {
      let aG = panel.current();
      if (aG && !aG.ext) {
        ae(aG.info.id);
      }
    };
  panel.box.style.display = "none";
  let npcId = 0;
  if (bus && bus.on) {
    bus.on("travel:ended", (payload) => {
      if (payload && payload.reason === "no-npc" && payload.npcId) {
        npcId = payload.npcId;
        buildOn();
      }
    });
  }
  function buildTrai(ten) {
    let aH = Fn[ten],
      win = getWin({
        tieuDe: "Nhiệm vụ",
        ...aH.win,
        tieuDeW: 385,
        ten: "nvm nvm-" + ten,
        onDong: () => panel.close(),
      }),
      tabs = getThe({
        ds: [LABELS.TAB_ACCEPTED, LABELS.TAB_ACCEPTABLE],
        x: 457.5,
        y: 71,
        kieu: "ngang",
        vao: win.el,
        onChon: (aY) => panel.setTab(aY === 0 ? ACCEPTED : ACCEPTABLE),
      }),
      bang = buildBang({ ...aH.bang, vao: win.el }),
      traiElement = o(n("div", "nvm-trai"), aH.trai);
    traiElement.style.backgroundImage = "var(--mk-i-" + aH.trai.hinh + ")";
    win.el.append(traiElement);
    let aM = o(n("div", "nvm-dem nvm-dem--" + ten), aH.dem),
      demChu = n("span", "nvm-dem-chu");
    aM.append(demChu);
    win.el.append(aM);
    let cuon = getCuon({ ...aH.cay });
    win.el.append(cuon.el);
    let cuon2 = getCuon({ ...aH.phai });
    cuon2.el.classList.add("nvm-phai");
    win.el.append(cuon2.el);
    let tick = getTick({
        chu: HIEN_KHUNG_THEO_DOI,
        ...aH.tick,
        bat: true,
        vao: win.el,
        onDoi: (aY) => panel.on.showTracker(aY),
      }),
      chamThe = tabs.nodes.map((node, index) => {
        let dotElement = n("span", "hud-dot nvm-cham hidden");
        o(dotElement, { x: 457.5 + index * 181 + 164, y: 78 });
        win.el.append(dotElement);
        return dotElement;
      }),
      goi = o(n("div", "mk-hop-toi nvm-goi"), aH.goi);
    win.el.append(goi);
    let huy,
      chinh = null;
    if (ten === "a") {
      huy = buildNut({
        kieu: "nho",
        chu: LABELS.ABANDON + "\x20" + LABELS.TASK.toLowerCase(),
        x: 551,
        y: 630,
        w: 150,
        onBam: () => panel.askAbandon(),
        vao: win.el,
      });
      huy.classList.add("nvm-huy");
      chinh = buildNut({
        kieu: "vang",
        chu: "",
        x: 815,
        y: 616,
        w: 226,
        h: 56,
        onBam: () => af(),
        vao: win.el,
      });
      chinh.classList.add("nvm-chinh");
    } else {
      huy = n("button", "nvm-nut nvm-nut--vang40");
      huy.type = "button";
      huy.textContent = LABELS.ABANDON + "\x20" + LABELS.TASK.toLowerCase();
      huy.addEventListener("click", () => panel.askAbandon());
      buildAn(huy);
      o(huy, { x: 911, y: 135, w: 180, h: 35 });
      getBuff(huy, 180, 35);
      win.el.append(huy);
    }
    let x = ten === "a" ? 711 : 440,
      skip = buildNut({
        kieu: "nho",
        chu: LABELS.DEBUG_SKIP,
        x: x,
        y: 630,
        w: 90,
        onBam: () => panel.askDebug(true),
        vao: win.el,
      }),
      get = buildNut({
        kieu: "nho",
        chu: LABELS.DEBUG_GET,
        x: ten === "a" ? x : 540,
        y: 630,
        w: 90,
        onBam: () => panel.askDebug(false),
        vao: win.el,
      });
    skip.classList.add("hidden");
    get.classList.add("hidden");
    return {
      ten: ten,
      K: aH,
      win: win,
      tabs: tabs,
      bang: bang,
      cay: cuon,
      phai: cuon2,
      demChu: demChu,
      tick: tick,
      huy: huy,
      skip: skip,
      get: get,
      chamThe: chamThe,
      goi: goi,
      chinh: chinh,
    };
  }
  let record = { a: buildTrai("a"), b: buildTrai("b") };
  for (let aG of [record.a, record.b]) {
    if (aG.win.el.parentNode === panel.box.parentNode) {
      panel.box.parentNode.insertBefore(aG.win.el, panel.box);
    }
  }
  let aj = null,
    cuons = [];
  function al(aH, textContent) {
    if (!aH || aH.ext) {
      return textContent;
    }
    let text = K(aH.type).trim();
    return "" + text.charAt(0).toUpperCase() + text.slice(1) + "\x20(" + aH.rows.length + ")";
  }
  function am(textContent) {
    let joined = [LABELS.LIST_DOING, LABELS.LIST_READY, LABELS.LIST_ABLE].join("|");
    return textContent.replace(/^\[\d+\]/, "").replace(new RegExp("\\((" + joined + ")\\)$"), "");
  }
  function buildGroup(aH) {
    let noi = aH.cay.noi;
    noi.textContent = "";
    let list = [...panel.treeEl.children],
      aK = panel.groups(),
      aL = -1;
    for (let aM of list) {
      let textContent = (aM.querySelector(".tp-node-label") || {}).textContent || "";
      if (aM.classList.contains("tp-group")) {
        aL++;
        let openElement = aM.classList.contains("is-open"),
          buff = n("button", "nvm-nhom" + (openElement ? " is-mo" : ""));
        buff.type = "button";
        buff.append(n("span", "nvm-nhom-chu", al(aK[aL], textContent)));
        buff.addEventListener("click", () => aM.dispatchEvent(new Event("pointerdown")));
        buildAn(buff);
        noi.append(buff);
      } else {
        let selectElement = aM.classList.contains("is-select"),
          aR = Number((/tp-task-(\d)/.exec(aM.className) || [])[1] || 0),
          entry = panel.entries.find((entry) => String(entry.info.id) === aM.dataset.task),
          buff = n("button", "nvm-dong" + (selectElement ? " is-chon" : ""));
        buff.type = "button";
        buff.dataset.task = aM.dataset.task || "";
        let icoElement = n("span", "nvm-ico");
        icoElement.style.backgroundImage =
          "var(--mk-i-" + buildCoXanh(entry ? entry.info.type : 0, aR, selectElement) + ")";
        buff.append(
          icoElement,
          n("span", "nvm-dong-chu", am(textContent)),
          n("span", "nvm-tt nvm-tt--" + aR, N.TT[aR] || ""),
        );
        if (aR !== 1) {
          buff.append(n("span", "hud-dot nvm-cham"));
        }
        buff.addEventListener("click", () => aM.dispatchEvent(new Event("pointerdown")));
        buildAn(buff);
        noi.append(buff);
      }
    }
    for (let element of noi.querySelectorAll(".nvm-nhom-chu")) {
      R(element, 20, 14);
    }
    for (let element of noi.querySelectorAll(".nvm-dong-chu")) {
      R(element, 18, 15);
    }
    aH.cay.capNhat(true);
  }
  function buildGoiT(aH) {
    let aI = panel.suggest(),
      goi = aH.goi;
    goi.textContent = "";
    let goiTElement = n("div", "nvm-goi-t");
    goiTElement.append(n("span", "hud-dot"), LABELS2.TIEU);
    goi.append(goiTElement);
    if (!aI.entry) {
      goi.append(n("div", "nvm-goi-p nvm-goi-rong", LABELS2.RONG));
      return;
    }
    let { info } = aI.entry,
      ready =
        aI.kind === "ready"
          ? LABELS2.READY
          : aI.kind === "main"
            ? LABELS2.MAIN
            : aI.kind === "doing"
              ? LABELS2.DOING
              : LABELS2.ABLE + "\x20" + x(info.acceptNpc),
      element = n("div", "nvm-goi-c", info.name),
      element2 = n("div", "nvm-goi-p", ready);
    goi.append(element, element2);
    R(element, 17, 12);
    R(element2, 15, 11);
    let chu = aI.kind === "ready" ? N.DI_TRA : aI.kind === "able" ? N.DI_NHAN : N.DI_TOI;
    buildNut({
      kieu: "nho-vang",
      chu: chu,
      x: 177,
      y: 36,
      w: 96,
      onBam: () => ae(info.id),
      vao: goi,
    });
    if (panel.tab === ACCEPTED && aI.kind !== "able" && aI.able > 0) {
      let goiPElement = n("div", "nvm-goi-p nvm-goi-xem"),
        [first, second, third] = N.CO_NHAN(aI.able),
        aU = n("u", "", N.XEM);
      aU.addEventListener("click", () => panel.setTab(ACCEPTABLE));
      aU.style.position = "relative";
      goiPElement.append(first, n("b", "", second), third, aU);
      goi.append(goiPElement);
    }
  }
  function buildO(bOElement, aI) {
    let head = getHead({
      hinh: aI.icon > 0 ? "" + src + aI.icon + ".jpg" : "",
      so: aI.count > 1 ? aI.count : "",
      nhan: aI.name,
    });
    a6(
      head.el,
      () => (aI.id > 0 ? { id: aI.id, count: aI.count } : null),
      () => a9.game.items,
    );
    head.el.classList.add("nvm-o");
    bOElement.append(head.el);
    return head;
  }
  function ar(info, loop) {
    let list = [];
    if (info.exp > 0) {
      list.push([LABELS.EXP, info.exp]);
    }
    if (info.copper > 0) {
      list.push([LABELS.COPPER.trim(), info.copper]);
    }
    if (loop && loop.active && loop.zhenqi > 0) {
      list.push([LABELS.ZHENQI, loop.zhenqi]);
    }
    return list;
  }
  function buildHang(noi, aI) {
    let { info, task } = aI,
      touch = buildTouch(info, task, panel.env.level()),
      list = [];
    for (let aN of touch) {
      let hangElement = h("nvm-hang");
      X(hangElement, aN.segs, panel.on.go);
      list.push(hangElement);
    }
    if (E(task)) {
      let hangElement = h("nvm-hang");
      X(
        hangElement,
        [
          { text: LABELS.REPORT_TO + "\x20", tone: "label" },
          { text: x(info.endNpc), tone: "link", go: y(info.endNpc) },
          { text: "!", tone: "label" },
        ],
        panel.on.go,
      );
      list.push(hangElement);
    }
    if (list.length === 0) {
      list.push(h("nvm-hang", ""));
    }
    return list;
  }
  function at(aH) {
    aH.phai.noi.textContent = "";
    aH.phai.capNhat();
  }
  function buildMuc(aH, aI) {
    let noi = aH.phai.noi,
      buildMuc = (aL, aM) => {
        if (aM) {
          noi.append(h("nvm-muc", aM));
        }
        let hopElement = h("nvm-hop");
        for (let aO of aL) {
          if (aO.classList && aO.classList.contains("q-head")) {
            hopElement.append(h("nvm-dong-muc", aO.textContent));
          } else {
            let aP = Vn(aO);
            aP.classList.add("nvm-hang");
            hopElement.append(aP);
          }
        }
        noi.append(hopElement);
      };
    buildMuc([...panel.contentEl.children]);
    buildMuc([...panel.tipEl.children]);
    noi.classList.add("nvm-khac");
  }
  function buildTen(aH, aI) {
    let noi = aH.phai.noi,
      { info, task, loop } = aI,
      aN = panel.tab === ACCEPTED,
      aO = task.state === VALUE_0 ? 0 : E(task) ? 2 : 1,
      element = h("nvm-ten", info.name);
    noi.append(element);
    let chipsElement = h("nvm-chips");
    chipsElement.append(
      n("span", "nvm-tt nvm-tt--loai", K(info.type).trim()),
      n("span", "nvm-tt nvm-tt--" + aO, N.TT[aO]),
    );
    noi.append(chipsElement);
    noi.append(h("nvm-muc2", N.MUC));
    let vao = h("nvm-hop2 nvm-muc-hop " + (aN ? "nvm-hangs" : "nvm-a-npc"));
    if (aN) {
      vao.append(...buildHang(noi, aI));
    } else {
      let hangElement = h("nvm-hang");
      X(
        hangElement,
        [
          { text: N.NHAN_O + "\x20", tone: "label" },
          { text: x(info.acceptNpc), tone: "link", go: y(info.acceptNpc) },
        ],
        panel.on.go,
      );
      vao.append(hangElement);
    }
    let endNpc = aN ? info.endNpc : info.acceptNpc;
    if (endNpc && endNpc.id && npcId === endNpc.id) {
      vao.append(h("nvm-khong", "(Chưa tìm thấy)"));
    }
    buildNut({
      kieu: "nho-vang",
      chu: N.DI_TOI,
      x: 366,
      y: 13,
      w: 124,
      onBam: () => ae(info.id),
      vao: vao,
    });
    noi.append(vao);
    noi.append(h("nvm-muc2", N.MOTA));
    let hop2Element = h("nvm-hop2 nvm-mt-hop"),
      publishDes = aN ? (E(task) ? info.endDes : info.unEndDes) : info.publishDes;
    X(hop2Element, A(publishDes || ""), panel.on.go);
    noi.append(hop2Element);
    noi.append(h("nvm-muc2", N.THUONG));
    noi.append(buildTh(info, loop));
    R(element, 28, 18);
  }
  function buildTh(info, loop) {
    let thElement = h("nvm-th"),
      record = { [LABELS.EXP]: N.KINH_NGHIEM, [LABELS.COPPER.trim()]: N.DONG };
    for (let [first, second] of ar(info, loop)) {
      let soThElement = h("nvm-so-th");
      soThElement.append(n("b", "", record[first] || first), n("span", "", String(second)));
      thElement.append(soThElement);
    }
    for (let aO of M(info, panel.env.party())) {
      let vpElement = h("nvm-vp");
      buildO(vpElement, aO);
      vpElement.append(h("nvm-vp-ten", aO.name || ""));
      thElement.append(vpElement);
    }
    return thElement;
  }
  function buildBTieu(aH, aI) {
    let noi = aH.phai.noi,
      { info, task, loop } = aI,
      aN = panel.tab === ACCEPTED,
      aO = aN && loop && t(info.type),
      endNpc = aN ? info.endNpc : info.acceptNpc;
    noi.append(h("nvm-b-tieu", ""));
    noi.lastChild.append(h("nvm-ten", info.name));
    let bMotaElement = h("nvm-b-mota nvm-b-mota--cuon"),
      cuon = getCuon({ x: 0, y: 8, w: 600, h: 110, thanh: true });
    cuons.push(cuon);
    if (aO) {
      cuon.noi.append(buildTk(info, loop));
    }
    let motaElement = h("nvm-mota"),
      publishDes = aN ? (E(task) ? info.endDes : info.unEndDes) : info.publishDes;
    X(motaElement, A(publishDes || ""), panel.on.go);
    cuon.noi.append(motaElement);
    bMotaElement.append(cuon.el);
    noi.append(bMotaElement);
    if (aN) {
      let bDauElement = h("nvm-b-dau");
      bDauElement.append(n("span", "nvm-b-dau-chu", LABELS.TASK_TRACK));
      if (aO && loop.difficulty > VALUE_12) {
        bDauElement.append(
          n("span", "nvm-b-ghi", u(loop)),
          buildNut2(r.EASIER, () => panel.on.easier(info.id), "giam"),
        );
      }
      noi.append(bDauElement);
      let hangsElement = h("nvm-hangs");
      hangsElement.append(...buildHang(noi, aI));
      noi.append(hangsElement);
    }
    let bDauElement = h("nvm-b-dau");
    bDauElement.append(n("span", "nvm-b-dau-chu", LABELS.REWARD));
    if (aO && loop.bonus < VALUE_10) {
      bDauElement.append(
        n("span", "nvm-b-ghi", v(loop)),
        buildNut2(r.RICHER, () => panel.on.richer(info.id), "tang"),
      );
    }
    noi.append(bDauElement);
    let aV = ar(info, loop),
      bSoElement = h("nvm-b-so");
    aV.forEach(([first, second]) => {
      let bSoOElement = h("nvm-b-so-o");
      bSoOElement.append(n("span", "nvm-so-ten", first), n("span", "nvm-so-tri", String(second)));
      bSoElement.append(bSoOElement);
    });
    if (aV.length > 0) {
      noi.append(bSoElement);
    }
    let aX = M(info, panel.env.party());
    if (aX.length > 0) {
      let bOElement = h("nvm-b-o");
      for (let b3 of aX.slice(0, 5)) {
        buildO(bOElement, b3);
      }
      noi.append(bOElement);
    }
    let bDauElement2 = h("nvm-b-dau nvm-b-dau--npc");
    bDauElement2.append(n("span", "nvm-b-dau-chu", aN ? LABELS.HANDIN_NPC : LABELS.ACCEPT_NPC));
    if (aO) {
      bDauElement2.append(
        n("span", "nvm-b-ghi", r.QUICK_COST),
        buildNut2(r.QUICK, () => panel.on.quick(info.id), "nhanh"),
      );
    }
    noi.append(bDauElement2);
    let buff = n("button", "nvm-npc-bar" + (aN ? (E(task) ? " is-cam" : " is-toi") : ""));
    buff.type = "button";
    buff.append(n("span", "nvm-npc-bar-chu", x(endNpc)));
    buff.addEventListener("click", () => ad(endNpc));
    buildAn(buff);
    getBuff(buff, 600, 36);
    noi.append(buff);
  }
  function buildTk(info, loop) {
    let aJ = "CycTaskPanel#",
      aK = info.type === VALUE_5,
      aL = (aO) => LABELS3[aJ + aO] || "",
      tkElement = h("nvm-tk"),
      buildTkDong = (aO, loop, aQ) => {
        let tkDongElement = h("nvm-tk-dong");
        tkDongElement.append(
          n("span", "nvm-tk-nhan", aO.replace(/[:：]\s*$/, "")),
          n("span", "nvm-tk-so", loop ? ":\x20" + loop : ""),
          n("span", "nvm-tk-ghi", aQ),
        );
        return tkDongElement;
      };
    tkElement.append(
      buildTkDong(
        aL(aK ? "本周接取次数" : "今日接取次数"),
        loop.loop + 1,
        aL(aK ? "每周最多可接取200次试炼任务" : "每日最多可接取金钱帮任务20次"),
      ),
      buildTkDong(
        aL(aK ? "本周完成次数" : "今日完成次数"),
        loop.loop,
        aL(aK ? "次数=100时" : "次数=10时"),
      ),
      buildTkDong("", "", aL(aK ? "次数=200" : "次数=20时")),
    );
    return tkElement;
  }
  function buildNut2(aH, aI, aJ) {
    let buff = n("button", "nvm-nut nvm-nut--" + aJ, aH);
    buff.type = "button";
    buff.addEventListener("click", aI);
    buildAn(buff);
    getBuff(buff, 180, 35);
    return buff;
  }
  function aA(aH) {
    if (aH && aH.ext) {
      return "a";
    }
    let type = aH ? aH.info.type : null;
    if (type === null && panel.selected.startsWith("g")) {
      type = panel.selected.slice(1);
      type = Number.isNaN(Number(type)) ? type : Number(type);
    }
    return typeof type == "number" && s(type) ? "b" : "a";
  }
  function buildOn() {
    if (!panel.isOpen) {
      record.a.win.an();
      record.b.win.an();
      aj = null;
      return;
    }
    let aH = panel.current(),
      aI = aA(aH),
      aJ = record[aI],
      aK = record[aI === "a" ? "b" : "a"];
    if (aK.win.mo) {
      aK.win.an();
    }
    if (!aJ.win.mo) {
      aJ.win.hien();
    }
    aj = aJ;
    aJ.tabs.datChon(panel.tab === ACCEPTABLE ? 1 : 0);
    aJ.demChu.textContent =
      LABELS.TASK_COUNT + ":\x20" + (/\d+\/\d+/.exec(panel.countEl.textContent) || ["0/30"])[0];
    aJ.tick.datBat(panel.checkBtn.classList.contains("is-on"));
    aJ.chamThe[0].classList.toggle("hidden", !panel.dots.ready);
    aJ.chamThe[1].classList.toggle("hidden", !panel.dots.able);
    buildGoiT(aJ);
    buildGroup(aJ);
    aJ.phai.noi.textContent = "";
    aJ.phai.noi.className = "nvm-vs-noi";
    cuons = [];
    let aL = panel.tab === ACCEPTED,
      aM = !!aH && !panel.cancelBtn.disabled;
    aJ.huy.classList.toggle("hidden", !aL || !aM);
    aJ.skip.classList.toggle("hidden", !panel.debugShown || !aL || !aH);
    aJ.get.classList.toggle("hidden", !panel.debugShown || aL || !aH);
    if (aJ.chinh) {
      let aN = !!aH && !aH.ext && !S(aH.info.type);
      aJ.chinh.classList.toggle("hidden", !aN);
      aJ.chinh.datChu(aN ? (aL ? (E(aH.task) ? N.TRA : N.TIM_DUONG) : N.NHAN) : "");
    }
    if (aH) {
      if (aH.ext || S(aH.info.type)) {
        buildMuc(aJ, aH);
      } else {
        if (aI === "a") {
          buildTen(aJ, aH);
        } else {
          buildBTieu(aJ, aH);
        }
      }
    } else {
      at(aJ);
    }
    for (let element of aJ.phai.noi.querySelectorAll(".nvm-npc-bar-chu")) {
      R(element, 20, 14);
    }
    aJ.phai.capNhat(true);
    for (let cuon of cuons) {
      cuon.capNhat();
    }
  }
  let aC = false,
    aD = () => {
      if (!aC) {
        aC = true;
        queueMicrotask(() => {
          aC = false;
          buildOn();
        });
      }
    };
  new MutationObserver(aD).observe(panel.box, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "disabled"],
  });
  new MutationObserver((aH) => {
    for (let aI of aH) {
      for (let addedNode of aI.addedNodes) {
        if (addedNode.nodeType === 1 && addedNode.classList.contains("tp-alert")) {
          aF(addedNode);
        }
      }
    }
  }).observe(a9.ui, { childList: true });
  function aE(aH) {
    return aH === LABELS.ABANDON_ASK
      ? "Hủy nhiệm vụ"
      : /hoàn thành/i.test(aH) || /直接/.test(aH)
        ? "Trực tiếp hoàn thành"
        : "Thông báo";
  }
  function aF(addedNode) {
    addedNode.style.display = "none";
    let lines = [...addedNode.querySelectorAll(".tp-alert-line")].map((item) => ({
        text: item.textContent,
        do: /q-(todo|warn)/.test(item.className),
      })),
      list = [...addedNode.querySelectorAll(".tp-alert-btn")],
      che = buildChe({
        tieu: aE(lines[0] ? lines[0].text : ""),
        lines: lines,
        nuts: list.map((item) => ({ chu: item.textContent, onBam: () => item.click() })),
        coX: false,
        onDong: () => list.length > 0 && list[list.length - 1].click(),
      }),
      mutationObserver = new MutationObserver(() => {
        if (!addedNode.isConnected) {
          mutationObserver.disconnect();
          che.huy();
        }
      });
    mutationObserver.observe(a9.ui, { childList: true });
  }
  buildOn();
  return { ve: buildOn };
}
export { buildNpc };
