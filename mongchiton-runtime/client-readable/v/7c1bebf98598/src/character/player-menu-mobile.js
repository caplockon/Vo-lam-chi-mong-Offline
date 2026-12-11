import { a as c, b as buildI } from "../social/friends-mobile-kit.js";
import {
  F as buildNut,
  p as f,
  q as g,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { b as LABELS, c as m } from "./player-menu.js";
import "./other-player-pages.js";
import "../ui-kit/hover-tip.js";
import "./other-attributes.js";
import "../core/feature-registry.js";
import "./formula-details.js";
import "../social/team-window-frame.js";
import "../social/team-art.js";
import "../ui-kit/stat-bar.js";
import "./titles.js";
import "../items/worn-equipment.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "./attribute-details.js";
import "../rendering/canvas-image.js";
import "../guild/guild-art.js";
import "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../social/friend-state.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "./avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var A = [
  ["Xem tin", ".lk-target-btn"],
  ["Giao dịch", ".tr-target-btn"],
  ["Mời kết bạn", ".tg-friend"],
  ["Mời tổ đội", ".tm-target-btn"],
  ["Chat mật", ".tg-chat"],
];
function buildSub(n) {
  c(n);
  let t = () => n.ui.querySelector(".hud-target"),
    vao = buildFrame({ ten: "mhh mhh-tuong-tac", an: true });
  vao.dataset.stack = "none";
  vao.style.zIndex = "31";
  let subElement = g(f("div", "mhh-sub"), { x: 475, y: 85, w: 150, h: 295 });
  vao.append(subElement);
  let neo = g(f("button", "mhh-khac-the", "Khác"), { x: 475, y: 85, w: 150, h: 35 });
  neo.type = "button";
  getBuff(neo, 150, 35, { y: 10 });
  vao.append(neo);
  let vao2 = g(f("div", "mk-abs hidden"), { x: 0, y: 0 }),
    khacElement = buildI(vao2, "cot-khac", 630, 119, 150, 361);
  vao.append(vao2);
  let buildMo = (R) => {
    vao2.classList.toggle("hidden", !R);
    neo.classList.toggle("is-mo", R);
    if (R) {
      K();
    }
  };
  neo.addEventListener("click", () => buildMo(vao2.classList.contains("hidden")));
  let H = (element) => {
      if (element && !element.disabled) {
        element.click();
      }
    },
    I = A.map(([chu, sel], index) => ({
      b: buildNut({
        chu: chu,
        kieu: "nho",
        x: 485,
        y: 130 + index * 50,
        w: 130,
        h: 40,
        khe: { y: 10 },
        vao: vao,
        onBam: () => {
          let W = t();
          H(W && W.querySelector(sel));
        },
      }),
      sel: sel,
    })),
    list = [];
  function K() {
    list.forEach((item) => item.remove());
    let R = t(),
      U = R ? [...R.querySelectorAll(".tg-menu .tg-menu-item")] : [];
    g(khacElement, { h: U.length * 50 + 11 });
    list = U.map((item, index) =>
      buildNut({
        chu: item.textContent === LABELS["帮邀"] ? "Mời bang" : item.textContent,
        kieu: "nho",
        x: 640,
        y: 130 + index * 50,
        w: 130,
        h: 40,
        khe: { y: 10 },
        vao: vao2,
        onBam: () => {
          buildMo(false);
          item.click();
        },
      }),
    );
  }
  let N = false;
  function O() {
    let R = N && m(n.scene && n.scene.target);
    vao.classList.toggle("hidden", !R);
    buildMo(false);
    if (!R) {
      return;
    }
    let U = t();
    for (let V of I) {
      let element = U && U.querySelector(V.sel);
      V.b.datTat(!element || element.disabled);
    }
  }
  let P = () => {
      if (N) {
        N = false;
        O();
      }
    },
    id = 0;
  n.bus.on("target", (payload) => {
    let target = payload ? n.scene && n.scene.target : null,
      id2 = target && target.id === payload.id ? target.id : 0;
    if (id2 !== id) {
      id = id2;
      N = false;
      O();
    } else {
      if (N) {
        let W = t();
        for (let Z of I) {
          let element = W && W.querySelector(Z.sel);
          Z.b.datTat(!element || element.disabled);
        }
      }
    }
  });
  document.addEventListener(
    "pointerdown",
    (event) => {
      let target = event.target,
        V = t();
      if (V && V.contains(target)) {
        N = !N && id !== 0;
        O();
      } else {
        if (N && !vao.contains(target)) {
          P();
        }
      }
    },
    true,
  );
  setInterval(() => {
    let scene = n.scene,
      target = scene && scene.target;
    if (!(!N || !target || !scene.r)) {
      if (
        target.px < scene.camX ||
        target.px > scene.camX + scene.r.width ||
        target.py < scene.camY ||
        target.py > scene.camY + scene.r.height
      ) {
        P();
      }
    }
  }, 250);
}
export { buildSub as dung };
