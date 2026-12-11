import { b as d } from "../hud/mobile-hud.js";
import "../hud/mobile-hud-layout.js";
import {
  A as getWin,
  C as buildBang,
  ba as getHead,
  ea as getArea,
  p as i,
} from "../ui-kit/mobile-window.js";
import {
  b as LABELS,
  c as DA_NHAN_TRANG_THAI_TANG_THEM,
  d as l,
  e as n,
  f as getSrc,
} from "../items/item-tip-data.js";
import "../game/network-and-world.js";
import "../social/player-readers.js";
import "../martial-arts/progress-labels.js";
import "../settings/settings-store.js";
import "../hud/skill-pad.js";
import "../rendering/texture-atlas.js";
import "../rendering/webgl-renderer.js";
import "../rendering/avatar-parts.js";
import "../rendering/walk-grid.js";
import "../core/session-guard.js";
import "../core/gm-tools.js";
import "../chat/gm-badge.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "./auto-play-labels.js";
import "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "./avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/api-client.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var H = LABELS["ItemTipData#剩余时间"];
function buildDong(q) {
  q.addStyle("css/m/ds-buff.css");
  let win = getWin({
    tieuDe: DA_NHAN_TRANG_THAI_TANG_THEM,
    x: 260,
    y: 90,
    w: 760,
    h: 560,
    tieuDeW: 385,
    ten: "mdb",
  });
  buildBang({ x: 280, y: 135, w: 720, h: 495, vao: win.el });
  let area = getArea({
      x: 290,
      y: 145,
      w: 700,
      h: 475,
      dongCao: 80,
      khe: 6,
      ds: [],
      vao: win.el,
      veDong(M, N, vao) {
        vao.classList.add("mdb-dong");
        vao.style.height = "auto";
        vao.dataset.id = String(M.id);
        getHead({
          x: 10,
          y: 10,
          co: 60,
          hinh: M.icon > 0 ? getSrc(M.icon) : "",
          vao: vao,
        }).el.classList.add("mdb-o");
        let chuElement = i("div", "mdb-chu");
        M.rows.forEach((row, index) => {
          let W = i("div", index === 0 ? "mdb-ten" : "mdb-dong-chu", row.text);
          W.style.color = row.color;
          chuElement.append(W);
        });
        vao.append(chuElement, i("div", "mdb-gio", M.gio));
      },
    }),
    selfRev = -1,
    textRev = -1,
    C = () => q.game.buffBar,
    F = () => performance.now(),
    G = (entry, now) => (entry.span > 0 && entry.endAt > now ? d(entry.endAt - now) : ""),
    I = () => (C() ? C().store.bar.filter((item) => (item.flags & 4) !== 0) : []);
  function J() {
    let store = C().store;
    selfRev = store.selfRev;
    textRev = store.textRev;
    let now = F(),
      O = I().map((entry) => {
        let text = store.texts.get(entry.id);
        if (!text) {
          store.ask(entry.id);
        }
        let rows = n(entry.id, l(entry, text, now, Date.now())).filter(
          (item) => !item.text.startsWith(H),
        );
        return {
          id: entry.id,
          icon: entry.icon || (text ? text.icon : 0),
          rows: rows,
          b: entry,
          gio: G(entry, now),
        };
      });
    area.datDs(O, true);
    let parentNode = area.rows.length > 0 ? area.rows[0].parentNode : null;
    if (parentNode) {
      area.vs.update(parentNode.offsetHeight, true);
    }
    return O;
  }
  let list = [];
  setInterval(() => {
    if (!win.mo || !C()) {
      return;
    }
    let store = C().store;
    if (
      (store.selfRev !== selfRev || store.textRev !== textRev) &&
      ((list = J()), list.length === 0)
    ) {
      win.an();
      return;
    }
    let now = F();
    list.forEach((item, index) => {
      let element = area.rows[index] && area.rows[index].querySelector(".mdb-gio"),
        textContent = G(item.b, now);
      if (element && element.textContent !== textContent) {
        element.textContent = textContent;
      }
    });
  }, 500);
  q.bus.on("buff:m-ds", () => {
    if (C()) {
      win.hien();
      list = J();
      if (list.length === 0) {
        win.an();
      }
    }
  });
}
export { buildDong as dung };
