import { P as buildLopMeo } from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import { a as textContent, b as SAO_CHEP_LINK, e as h } from "./discord-link.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildDiscordNote(j) {
  j.bus.on("discord:m", (payload) => {
    payload.doc.querySelector(".ev-discord-note")?.remove();
    let lopMeo = buildLopMeo({
      x: 420,
      y: 270,
      w: 470,
      chu: textContent,
      nut: {
        chu: SAO_CHEP_LINK,
        onBam: () =>
          h(payload.win, payload.doc, payload.link, () =>
            lopMeo.el.querySelector(".mk-nut--nho").datChu("Đã sao chép"),
          ),
      },
    });
    lopMeo.noiDung.style.fontSize = "24px";
    lopMeo.noiDung.style.lineHeight = "32px";
    lopMeo.el.classList.add("ev-discord-note");
    payload.done = true;
  });
}
export { buildDiscordNote as dung };
