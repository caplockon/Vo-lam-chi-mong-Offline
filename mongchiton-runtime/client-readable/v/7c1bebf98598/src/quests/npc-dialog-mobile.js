import {
  ea as getArea,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { T as VALUE_1, f as VALUE_3, g as VALUE_52 } from "./quest-dialog-text.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { i as m } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var nt = /^\u261e\s*/,
  VALUE_20 = 20,
  w2 = 279,
  VALUE_319 = 319,
  w3 = 540,
  h = 35,
  VALUE_10 = 10,
  max = 11,
  size = 14,
  VALUE_46 = 46,
  VALUE_672 = 672,
  VALUE_5 = 5,
  w4 = 865;
function ct(p) {
  return p === VALUE_1 ? "chinh" : p === VALUE_3 ? "ngay" : p === VALUE_52 ? "tuan" : "phu";
}
function o(p, className, textContent) {
  let element = document.createElement(p);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function st(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
var thuocElement = null;
function buildThuoc(textContent, r, size2, u) {
  if (!thuocElement) {
    thuocElement = o("span", "npcm-thuoc");
    document.body.appendChild(thuocElement);
  }
  let v = (size) => {
      thuocElement.style.fontSize = size + "px";
      thuocElement.style.fontWeight = String(u);
      thuocElement.textContent = textContent;
      return thuocElement.getBoundingClientRect().width;
    },
    z = v(size2);
  if (z <= r) {
    return { size: size2, two: false };
  }
  let size3 = Math.floor(((size2 * r) / z) * 2) / 2;
  if (size3 >= max) {
    return { size: size3, two: false };
  }
  let L = v(size);
  return {
    size: Math.max(max, Math.min(size, Math.floor(((size * 2 * r * 0.92) / L) * 2) / 2)),
    two: true,
  };
}
function Q(element) {
  let element2 = element.querySelector(".npc-btn-text");
  return (element2 ? element2.textContent : element.textContent).replace(nt, "");
}
function w(element) {
  return (event) => {
    event.stopPropagation();
    element.click();
  };
}
function buildLeave(element) {
  let leaveElement = element.classList.contains("npc-leave"),
    buff = o(
      "button",
      "npcm-nut" +
        (leaveElement ? " npcm-nut--roi" : "") +
        (element.classList.contains("npc-row-dim") ? " is-mo" : ""),
    );
  buff.type = "button";
  let textContent = Q(element),
    nutChuElement = o("span", "npcm-nut-chu", textContent),
    thuoc = buildThuoc(textContent, w2 - 31 - 8, 20, 600);
  nutChuElement.style.fontSize = thuoc.size + "px";
  buff.append(nutChuElement);
  if (thuoc.two) {
    buff.classList.add("npcm-2");
  }
  buff.addEventListener("click", w(element));
  buildAn(buff);
  getBuff(buff, w2, thuoc.two ? VALUE_46 : h, { x: 10, y: VALUE_10 });
  return buff;
}
function buildTip(element) {
  if (element.classList.contains("npc-tip")) {
    let nvElement = o("div", "npcm-nv npcm-nv--meta"),
      nvChuElement = o("span", "npcm-nv-chu", element.textContent),
      thuoc = buildThuoc(element.textContent, w3 - 10 - 8, 18, 400);
    nvChuElement.style.fontSize = thuoc.size + "px";
    nvElement.append(nvChuElement);
    nvElement.classList.toggle("npcm-2", thuoc.two);
    return nvElement;
  }
  let s = (/npc-task-(accept|talk|handin|doing|fail)/.exec(element.className) || [])[1] || "accept",
    element2 = element.querySelector(".npc-task-link"),
    buff = o(element2 ? "div" : "button", "npcm-nv npcm-nv--" + s);
  if (!element2) {
    buff.type = "button";
    buff.addEventListener("click", w(element));
    buildAn(buff);
  }
  let E = o("span", "npcm-nv-ico npcm-nv-ico--" + ct(Number(element.dataset.loai)));
  buff.append(E);
  let textContent = element2
      ? (element.querySelector(".npc-btn-text") || { textContent: "" }).textContent
      : Q(element),
    nvChuElement = o("span", "npcm-nv-chu", textContent);
  if (element2) {
    let nvLinkElement = o("button", "npcm-nv-link", element2.textContent);
    nvLinkElement.type = "button";
    nvLinkElement.addEventListener("click", w(element2));
    nvChuElement.append("\x20", nvLinkElement);
  }
  let thuoc = buildThuoc(
    element2 ? textContent + "\x20" + element2.textContent : textContent,
    w3 - 49 - 8,
    18,
    400,
  );
  nvChuElement.style.fontSize = thuoc.size + "px";
  buff.append(nvChuElement);
  if (thuoc.two) {
    buff.classList.add("npcm-2");
  }
  at(buff);
  return buff;
}
function at(buff) {
  if (buff.tagName === "BUTTON") {
    getBuff(buff, w3, buff.classList.contains("npcm-2") ? VALUE_46 : h, { x: 10, y: VALUE_10 });
  }
}
function buildNv(element) {
  let buff = o(
    "button",
    "npcm-nv npcm-nv--meta" + (element.classList.contains("npc-row-dim") ? " is-mo" : ""),
  );
  buff.type = "button";
  let element2 = element.querySelector(".npc-dest-meta");
  buff.append(o("span", "npcm-nv-chu", element2 ? element2.textContent : ""));
  buff.addEventListener("click", w(element));
  buildAn(buff);
  getBuff(buff, w3, h, { x: 10, y: VALUE_10 });
  return buff;
}
async function buildBox(q) {
  let dialog = q.game && q.game.tasks && q.game.tasks.dialog;
  if (!dialog || !dialog.box) {
    return;
  }
  await st("css/m/npc.css");
  dialog.box.style.display = "none";
  let frame = buildFrame({ ten: "npcm", an: true }),
    boxElement = o("div", "npcm-box"),
    topElement = o("div", "npcm-top"),
    tenElement = o("div", "npcm-ten"),
    loiElement = o("div", "npcm-loi"),
    ghiElement = o("div", "npcm-ghi");
  topElement.append(tenElement, loiElement, ghiElement);
  topElement.append(dialog.portrait);
  let duoiElement = o("div", "npcm-duoi"),
    vao = o("div", "npcm-ds");
  duoiElement.append(vao);
  duoiElement.addEventListener("click", () => dialog.underEl.click());
  boxElement.append(topElement, duoiElement);
  let closeElement = o("button", "npcm-close");
  closeElement.type = "button";
  closeElement.addEventListener("click", () => dialog.close());
  frame.append(boxElement, closeElement);
  if (dialog.box.parentNode === frame.parentNode) {
    frame.parentNode.insertBefore(frame, dialog.box);
  }
  boxElement.style.bottom = 720 - VALUE_672 + "px";
  let area = null,
    a4 = false;
  function buildWarn() {
    if (!!dialog.box.classList.contains("hidden")) {
      frame.classList.add("hidden");
      a4 = false;
      return;
    }
    tenElement.textContent = dialog.nameEl.textContent;
    loiElement.textContent = dialog.textEl.textContent;
    ghiElement.replaceChildren(
      ...[...dialog.extraEl.children].map((item) =>
        o("div", item.classList.contains("npc-warn") ? "npcm-ghi-do" : "", item.textContent),
      ),
    );
    let listEl = dialog.listEl,
      element = listEl.querySelector(".npc-reply");
    if (area) {
      area.el.remove();
      area = null;
    }
    vao.replaceChildren();
    duoiElement.classList.toggle("npcm-duoi--tl", !!element);
    if (element) {
      vao.style.height = "";
      vao.append(o("div", "npcm-dap", element.textContent));
    } else {
      let list;
      if (listEl.classList.contains("npc-list-menu")) {
        let list2 = [...listEl.querySelectorAll(".npc-col-func > *")],
          list3 = [...listEl.querySelectorAll(".npc-col-task > *")];
        list = [];
        for (let index = 0; index < Math.max(list2.length, list3.length); index++) {
          list.push({
            l: list2[index] ? buildLeave(list2[index]) : null,
            r: list3[index] ? buildTip(list3[index]) : null,
          });
        }
      } else {
        list = [...listEl.children].map((element) => ({
          l: buildLeave(element),
          r: element.querySelector(".npc-dest-meta") ? buildNv(element) : null,
        }));
      }
      let dongCao = list.some(
          (item) =>
            (item.l && item.l.classList.contains("npcm-2")) ||
            (item.r && item.r.classList.contains("npcm-2")),
        )
          ? VALUE_46
          : h,
        count = Math.min(list.length, VALUE_5),
        h2 = Math.max(dongCao, count * (dongCao + VALUE_10) - VALUE_10);
      vao.style.height = h2 + "px";
      area = getArea({
        x: 0,
        y: 0,
        w: w4,
        h: h2,
        dongCao: dongCao,
        khe: VALUE_10,
        kieu: "tron",
        ds: list,
        vao: vao,
        veDong(aj, ak, al) {
          al.classList.add("npcm-dong");
          if (aj.l) {
            aj.l.style.left = "0px";
            al.append(aj.l);
          }
          if (aj.r) {
            aj.r.style.left = VALUE_319 - VALUE_20 + "px";
            al.append(aj.r);
          }
        },
      });
      let af = (className, ak, w, count) => {
        if (count > 0) {
          let an = o("div", className);
          an.style.cssText =
            "position:absolute;left:" +
            ak +
            "px;top:0;width:" +
            w +
            "px;height:" +
            (Math.min(count, VALUE_5) * (dongCao + VALUE_10) - VALUE_10) +
            "px;margin:0;pointer-events:none";
          vao.append(an);
        }
      };
      if (listEl.classList.contains("npc-list-menu")) {
        af("npc-col-func", 0, w2, listEl.querySelectorAll(".npc-col-func > *").length);
        af(
          "npc-col-task",
          VALUE_319 - VALUE_20,
          w3,
          listEl.querySelectorAll(".npc-col-task > *").length,
        );
      }
    }
    duoiElement.classList.toggle(
      "npc-under-next",
      dialog.underEl.classList.contains("npc-under-next"),
    );
    frame.classList.remove("hidden");
    if (!a4) {
      m(frame);
    }
    a4 = true;
  }
  let a6 = dialog.guide.bind(dialog);
  dialog.guide = (a9, aa) => {
    buildWarn();
    a6(a9, aa);
  };
  let a7 = false,
    a8 = () => {
      if (!a7) {
        a7 = true;
        queueMicrotask(() => {
          a7 = false;
          buildWarn();
        });
      }
    };
  new MutationObserver(a8).observe(dialog.box, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class"],
  });
  buildWarn();
}
export { buildBox as dung };
