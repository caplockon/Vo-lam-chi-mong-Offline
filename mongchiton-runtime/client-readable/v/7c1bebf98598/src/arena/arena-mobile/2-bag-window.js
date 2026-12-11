import "./1-conquer-window.js";
import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  F as buildNut,
  p as r,
  q as s,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { B as BtnView, g as VALUE_400, w as HudView } from "../arena-hud.js";
import { h as a7 } from "../arena-window-frame.js";
import { buildI, confirmPanel, conquerWindow, getW, resultPanel } from "./1-conquer-window.js";
var bagWindow = class extends BtnView {
  constructor(ac, ad, ae) {
    super(ac, ad, ae);
    this.win.remove();
    let af = (this.w = getW(
      { tieuDe: ad("#跨服包裹"), x: 156, y: 65, w: 411, h: 640, tieuDeW: 270, ten: "mld-tui" },
      this,
    ));
    this.win = af.el;
    let vao = af.el;
    buildI(vao, "tui-nen", 171, 104, 381, 538);
    this.info = s(r("div", "mld-tui-tin"), { x: 182, y: 112, w: 346, h: 105 });
    vao.append(this.info);
    let absElement = s(r("div", "mk-abs"), { x: 0, y: 0, w: 0, h: 0 });
    for (let view of this.views) {
      let ak = view.slot - VALUE_400;
      view.root.classList.add("mld-o");
      view.root.style.left = 177 + 62 * (ak % 6) + "px";
      view.root.style.top = 236 + 62 * Math.floor(ak / 6) + "px";
      absElement.append(view.root);
    }
    vao.append(absElement);
    let tElement = s(r("div", "mld-t mld-xanh mld-tui-loi"), { x: 182, y: 591, w: 346, h: 42 });
    a7(tElement, ad("KuafuLunjianBackpack#本包裹将与跨服战场连通1"));
    vao.append(tElement);
    this.batchBtn = buildNut({
      chu: ad("#批量存取"),
      kieu: "nho",
      x: 207,
      y: 652,
      w: 150,
      h: 40,
      khe: { x: 10 },
      onBam: () => ae.batch(),
      vao: vao,
    });
    this.claimBtn = buildNut({
      chu: ad("#领取收益"),
      kieu: "nho-vang",
      x: 367,
      y: 652,
      w: 150,
      h: 40,
      khe: { x: 10 },
      onBam: () => ae.claim(),
      vao: vao,
    });
    this.syncButtons();
    this.set({ line: 1, exp: 0, prestige: 0, copper: 0, zhenqi: 0, items: [] });
  }
  setArena(arena) {
    super.setArena(arena);
    delete this.win.dataset.place;
  }
  set(ac) {
    super.set(ac);
    if (!this.info) {
      return;
    }
    let ad = this.t;
    this.info.replaceChildren(r("div", "", ad("#跨服战场：") + ad("#战场") + ac.line));
    let list = [
      [ad("#所获经验："), ac.exp, "mld-xanh"],
      [ad("#所获声望："), ac.prestige, "mld-xanh"],
      [ad("#所获铜币："), ac.copper, "mld-xanh"],
      [ad("#所获真气："), ac.zhenqi, "mld-lam"],
    ];
    for (let [first, second, className] of list) {
      if (second > 0) {
        let ai = r("div", "", first);
        ai.append(r("span", className, String(second)));
        this.info.append(ai);
      }
    }
  }
};
var battleHud = class extends HudView {
  constructor(ac, ad, onBam) {
    super(ac, ad, onBam);
    this.node.remove();
    let frame = (this.node = buildFrame({ ten: "mld-ht", full: true, an: true, z: 20 }));
    frame.dataset.stack = "none";
    let buff = getBuff(buildAn(r("button", "mld-i mld-i-ht-the mld-ht-the")), 100, 45);
    buff.type = "button";
    buff.setAttribute("aria-label", "Thu gọn");
    s(buff, { x: 200, y: 87, w: 100, h: 45 });
    buff.addEventListener("click", () => {
      let foldedElement = frame.classList.toggle("is-folded");
      buff.setAttribute("aria-label", foldedElement ? "Mở" : "Thu gọn");
    });
    let vao = s(r("div", "mld-ht-than"), { x: 0, y: 0, w: 0, h: 0 });
    buildI(vao, "ht-nen", 100, 129, 300, 292);
    this.cuon = getCuon({ x: 112, y: 140, w: 280, h: 229, vao: vao });
    this.text = this.cuon.noi;
    this.text.classList.add("mld-ht-chu");
    buildNut({
      chu: ad("#打开跨服包裹"),
      kieu: "nho",
      x: 173,
      y: 376,
      w: 154,
      h: 40,
      onBam: onBam,
      vao: vao,
    });
    frame.append(buff, vao);
  }
  set(ac) {
    super.set(ac);
    this.cuon.capNhat(true);
  }
};
var ct = {
  ConquerWindow: conquerWindow,
  ConfirmPanel: confirmPanel,
  ResultPanel: resultPanel,
  BagWindow: bagWindow,
  BattleHud: battleHud,
};
function emitArenaMSan(ac) {
  ac.addStyle("css/m/lien-dau.css");
  ac.bus.on("arena:m-lop", (payload) => {
    payload.da = true;
    payload.ok(ct);
  });
  ac.bus.emit("arena:m-san", ct);
}
export { bagWindow, battleHud, emitArenaMSan };
