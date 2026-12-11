import { g as emitHudButton, h as buildEvent } from "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/art-cache.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildThu(e) {
  let { bus } = e,
    event = buildEvent({
      key: "m-thu",
      order: 998,
      className: "ev-m-thu",
      label: "Thư",
      cross: true,
      onClick() {
        bus.emit("ui:function", { name: "mail", key: "KeyH" });
        bus.emit("mail:open");
      },
    }),
    event2 = buildEvent({
      key: "m-tro-chien",
      order: 999,
      className: "ev-m-tro-chien",
      label: "Trợ Chiến",
      cross: true,
      onClick: () => emitHudButton("trochien"),
    });
  event.show(true);
  event2.show(true);
  let buildCoThu = (k) => {
    event.dot(!!k && (k.unread > 0 || k.gifts > 0));
    document.documentElement.classList.toggle("mkh-co-thu", !!k && k.unread > 0);
  };
  bus.on("mail:counts", buildCoThu);
  buildCoThu(e.game && e.game.mail && e.game.mail.counts());
}
export { buildThu as dung };
