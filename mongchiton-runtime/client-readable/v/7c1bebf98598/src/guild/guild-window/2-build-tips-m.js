import "./1-part.js";
import { a as buildMwCompact } from "../../ui-kit/window-bands.js";
import { a as g, f as h } from "../guild-art.js";
import { a as i } from "../../ui-kit/title-tooltip.js";
import { k as o } from "../../ui-kit/art-loader.js";
import {
  a as s,
  b as getTransform,
  i as y,
  s as buildMwBack,
} from "../../ui-kit/window-placement.js";
import { s as LABELS3 } from "../../ui-kit/art-cache.js";
import { C, LABELS, LABELS2, readRecord5 } from "./1-part.js";
function readRecord6(reader) {
  let record = { id: reader.i32(), found: reader.u8() === 1 };
  if (!record.found) {
    return record;
  }
  record.name = reader.str();
  record.level = reader.u8();
  record.createdAt = reader.f64();
  record.leader = reader.str();
  record.members = reader.u16();
  record.max = reader.u16();
  record.totalLevel = reader.u32();
  record.notice = reader.str();
  record.autoJoin = reader.u8() === 1;
  record.officers = [];
  for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
    record.officers.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      rank: reader.u8(),
      title: reader.str(),
      contrib: reader.i32(),
      online: reader.u8() === 1,
    });
  }
  record.mine = reader.u8() === 1;
  if (record.mine) {
    record.stock = readRecord5(reader, true);
    record.upgrade = readRecord5(reader, false);
    record.expand = readRecord5(reader, false);
    record.myContrib = reader.i32();
    record.myCopper = reader.f64();
  }
  return record;
}
function readRecord7(reader) {
  let record = { rev: reader.u32(), changed: reader.u8() === 1 };
  if (!record.changed) {
    return record;
  }
  record.serverNow = reader.f64();
  record.autoJoin = reader.u8() === 1;
  record.max = reader.u16();
  record.tokens = [];
  for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
    record.tokens.push(reader.i32());
  }
  record.list = [];
  for (let a5 = reader.u16(); a5 > 0 && !reader.bad; a5--) {
    let record2 = {
      id: reader.i32(),
      name: reader.str(),
      sex: reader.u8(),
      level: reader.u16(),
      rank: reader.u8(),
      title: reader.str(),
      online: reader.u8() === 1,
      seenAt: reader.f64(),
      contrib: reader.i32(),
      copper: reader.f64(),
      joinAt: reader.f64(),
      tokens: [],
    };
    for (let index = 0; index < record.tokens.length; index++) {
      record2.tokens.push(reader.i32());
    }
    record.list.push(record2);
  }
  return record;
}
function readRecord8(reader) {
  let record = { serverNow: reader.f64(), list: [] };
  for (let a4 = reader.u16(); a4 > 0 && !reader.bad; a4--) {
    record.list.push({
      id: reader.i32(),
      name: reader.str(),
      sex: reader.u8(),
      level: reader.u16(),
      online: reader.u8() === 1,
      at: reader.f64(),
    });
  }
  return record;
}
function readRecord9(reader) {
  let record = { serverNow: reader.f64(), lines: [] };
  for (let a4 = reader.u16(); a4 > 0 && !reader.bad; a4--) {
    record.lines.push({ at: reader.f64(), text: reader.str() });
  }
  return record;
}
function readRecord10(reader) {
  return {
    guildId: reader.i32(),
    guildName: reader.str(),
    level: reader.u8(),
    byId: reader.i32(),
    byName: reader.str(),
    byLevel: reader.u16(),
  };
}
function readRecord11(reader) {
  return { id: reader.u32(), name: reader.str(), rank: reader.u8(), text: reader.str() };
}
function readRecord12(reader) {
  return {
    id: reader.i32(),
    flagName: reader.str(),
    flagImg: reader.u8(),
    buff: reader.i32(),
    bossWeek: reader.i32(),
    skipHelp: reader.u8() === 1,
    buffIcon: reader.i32(),
    buffName: reader.str(),
    buffDesc: reader.str(),
  };
}
function readRecord13(reader) {
  let list = [];
  for (let a4 = reader.u16(); a4 > 0 && !reader.bad; a4--) {
    list.push({
      id: reader.i32(),
      head: reader.u8(),
      party: reader.u8(),
      kungfu: reader.f64(),
      jingmai: reader.i32(),
      chengjiu: reader.i32(),
      shengwang: reader.i32(),
      boss: reader.i32(),
    });
  }
  return list;
}
function readRecord14(reader) {
  let record = { name: reader.str(), page: reader.u16(), rows: [] };
  for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      party: reader.u8(),
    });
  }
  return record;
}
function readRecord15(reader) {
  let record = { guildId: reader.i32(), rows: [] };
  for (let a4 = reader.u16(); a4 > 0 && !reader.bad; a4--) {
    record.rows.push({ id: reader.i32(), head: reader.u8(), party: reader.u8() });
  }
  return record;
}
var text = "Bang mở rộng được tối đa 500 thành viên";
function getPlaceholder(nav, ...a3) {
  let a4 = LABELS[nav];
  return a4 === undefined
    ? nav
    : a3.length === 0
      ? a4
      : a4.replace(/\$(\d)/g, (a5, a6) =>
          a3[Number(a6)] === undefined ? a5 : String(a3[Number(a6)]),
        );
}
function ct(nav, ...a3) {
  return getPlaceholder(nav, ...a3)
    .replace(/<\/?textformat[^>]*>/g, "")
    .split(/<br\s*\/?>|\n/);
}
function getTextContent(party) {
  return LABELS2[party] || "";
}
function hn(name) {
  let a3 = String(name || "");
  return a3.charAt(0) === "[" && a3.indexOf("]") !== -1 ? a3.split("]")[1] : a3;
}
function cn(info, a3 = false) {
  let nav = a3
      ? "兑换帮派扩展符2"
      : "兑换帮派扩展符需要消耗帮主令18个，青龙令268个，白虎令268个，玄武令268个，铜币168888888",
    expand = info && info.expand;
  if (!expand || expand.length === 0) {
    return ct(nav);
  }
  let map = new Map((info.stock || []).map((item) => [item.item, item.name])),
    a7 = expand
      .filter((item) => item.item !== C)
      .map((item) => item.count + "\x20" + (map.get(item.item) || item.item)),
    a8 = expand.find((item) => item.item === C),
    a9 =
      "Bùa Mở Rộng Bang cần tiêu hao " +
      a7.join(",\x20") +
      (a8 ? ", và " + a8.count.toLocaleString("vi-VN") + " đồng" : "") +
      ".";
  return a3 ? [a9, "Bạn muốn đổi Bùa Mở Rộng Bang?"] : [a9];
}
function c(a2, className = "", textContent = "") {
  let element = document.createElement(a2);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function l(a2, listX, listY, a5, listH) {
  a2.style.left = listX + "px";
  a2.style.top = listY + "px";
  if (a5 !== undefined) {
    a2.style.width = a5 + "px";
  }
  if (listH !== undefined) {
    a2.style.height = listH + "px";
  }
  return a2;
}
function u(className, text, third, a5 = "") {
  let a6 = c("button", className, text);
  a6.type = "button";
  if (a5) {
    i(a6, a5);
  }
  a6.addEventListener("click", (event) => {
    a6.blur();
    third(event);
  });
  return a6;
}
function q(className, a3 = {}) {
  let a4 = c(a3.multiline ? "textarea" : "input", className);
  if (!a3.multiline) {
    a4.type = "text";
  }
  a4.autocomplete = "off";
  a4.spellcheck = false;
  if (a3.maxLength) {
    a4.maxLength = a3.maxLength;
  }
  if (a3.placeholder) {
    a4.placeholder = a3.placeholder;
  }
  a4.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter" && !a3.multiline) {
      event.preventDefault();
      if (a3.onEnter) {
        a3.onEnter();
      }
    } else {
      if (event.key === "Escape") {
        a4.blur();
        if (a3.onEscape) {
          a3.onEscape();
        }
      }
    }
  });
  return a4;
}
function x(tabChat, a3, editing) {
  if (editing) {
    tabChat.classList.add(a3);
  } else {
    tabChat.classList.remove(a3);
  }
}
function v(a2, editing) {
  x(a2, "hidden", editing);
}
function j(content) {
  content.textContent = "";
}
var CENTER = "center";
var RIGHT = "right";
var VALUE_35 = 35;
var gt = -500;
var VALUE_5000 = 5000;
var ut = (80 * VALUE_35) / 36;
function getPhone(icoKind) {
  let documentElement = typeof document < "u" && document.documentElement;
  return (
    icoKind === CENTER &&
    !!(documentElement && documentElement.classList && documentElement.classList.contains("mk-on"))
  );
}
var map = new WeakMap();
function z(kind, index, tipCount, phone) {
  return phone
    ? ((1 - tipCount) / 2 + index) * ut - VALUE_35 / 2
    : kind === RIGHT
      ? -(index + 1) * VALUE_35
      : (-tipCount * VALUE_35) / 2 + index * VALUE_35;
}
function pt(icoKind, tipCount, phone) {
  return phone
    ? z(icoKind, tipCount - 1, tipCount, true)
    : icoKind === RIGHT
      ? -tipCount * VALUE_35
      : (-tipCount * VALUE_35) / 2;
}
function buildTips(kind, a3) {
  let record = map.get(a3);
  if (!record) {
    record = {};
    map.set(a3, record);
  }
  let record2 = record[kind];
  if (record2 && record2.root.parentNode === a3) {
    return record2;
  }
  let element = document.createElement("div");
  element.className = "ico-tips ico-tips-" + (kind === RIGHT ? "right" : "center");
  a3.append(element);
  record2 = { root: element, kind: kind, tips: [], phone: false };
  record[kind] = record2;
  if (typeof MutationObserver == "function") {
    new MutationObserver((a7) => {
      if (a7.some((item) => item.removedNodes.length > 0)) {
        _(record2);
      }
    }).observe(element, { childList: true });
  }
  return record2;
}
function _(tips) {
  if (!tips) {
    return;
  }
  let kind = tips.kind;
  tips.tips = tips.tips.filter((tip) => tip.parentNode === tips.root);
  let tipCount = tips.tips.length;
  tips.tips.forEach((tip, index) => {
    if (tip.dataset.icoFly !== "1") {
      tip.style.transition = "none";
      tip.style.left = z(kind, index, tipCount, tips.phone) + "px";
      tip.style.opacity = "1";
    }
  });
}
function buildTipsM(icoKind, node, parent) {
  let a5 = parent || document.getElementById("ui") || document.body,
    tips = buildTips(icoKind, a5);
  tips.phone = getPhone(icoKind);
  tips.root.classList.toggle("ico-tips-m", tips.phone);
  node.classList.add("ico-tip");
  if (![...node.children].some((item) => item.classList.contains("ico-tip-fx"))) {
    let span = document.createElement("span");
    span.className = "ico-tip-fx";
    node.append(span);
    o(span, LABELS3.UI, "ui.skill.default");
  }
  node.dataset.icoKind = icoKind;
  node.dataset.icoFly = "1";
  node.style.transition = "none";
  node.style.left = gt + "px";
  node.style.opacity = "0";
  tips.root.append(node);
  tips.tips.push(node);
  if (tips.phone) {
    _(tips);
  }
  let tipCount = tips.tips.filter((tip) => tip.parentNode === tips.root).length;
  node.offsetWidth;
  node.style.transition = "";
  node.style.left = pt(icoKind, tipCount, tips.phone) + "px";
  node.style.opacity = "1";
  let a8 = () => {
    if (node.dataset.icoFly === "1") {
      node.dataset.icoFly = "0";
      _(tips);
    }
  };
  node.addEventListener("transitionend", (event) => {
    if (event.target === node && event.propertyName === "left") {
      a8();
    }
  });
  setTimeout(a8, VALUE_5000 + 100);
  return node;
}
var roots = [];
var Z = false;
var tt = false;
function buildHasArt(root) {
  if (Z) {
    root.classList.add("gd-has-art");
    return;
  }
  roots.push(root);
  if (!tt) {
    tt = true;
    h(g("ui.button.close.up"), () => {
      Z = true;
      for (let root of roots) {
        root.classList.add("gd-has-art");
      }
      roots.length = 0;
    });
  }
}
function I(parentNode) {
  let rect = parentNode.getBoundingClientRect();
  return parentNode.offsetWidth > 0 && rect.width > 0 ? rect.width / parentNode.offsetWidth : 1;
}
function mt(root, titleElement) {
  titleElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
      return;
    }
    let parentNode = root.parentNode,
      a6 = I(root),
      offsetLeft = root.offsetLeft,
      offsetTop = root.offsetTop,
      clientX = event.clientX,
      clientY = event.clientY,
      ab = (event) => {
        let ae = Math.max(0, (parentNode.clientWidth || window.innerWidth) - root.offsetWidth),
          af = Math.max(
            0,
            (parentNode.clientHeight || window.innerHeight) - titleElement.offsetHeight,
          ),
          ag = Math.max(0, Math.min(ae, offsetLeft + (event.clientX - clientX) / a6)),
          ah = Math.max(0, Math.min(af, offsetTop + (event.clientY - clientY) / a6));
        root.style.left = Math.round(ag) + "px";
        root.style.top = Math.round(ah) + "px";
        root.style.transform = getTransform(s(root));
      },
      ac = () => {
        window.removeEventListener("pointermove", ab);
        window.removeEventListener("pointerup", ac);
      };
    window.addEventListener("pointermove", ab);
    window.addEventListener("pointerup", ac);
    event.preventDefault();
  });
}
function buildDialog(a2, a3) {
  let kind = a3.kind || "big",
    root = c(
      "div",
      (kind === "small" ? "gd-dialog" : "gd-window") +
        (kind === "plain" ? " gd-plain" : "") +
        (a3.cls ? "\x20" + a3.cls : "") +
        " hidden",
    );
  root.style.width = a3.width + "px";
  root.style.height = a3.height + "px";
  let titleElement = c("div", "gd-title gd-skin"),
    title = c("div", "gd-title-text", a3.title);
  titleElement.appendChild(title);
  let canvas = c("div", "gd-canvas gd-skin"),
    record = {
      root: root,
      canvas: canvas,
      title: title,
      get visible() {
        return !root.classList.contains("hidden");
      },
      open() {
        if (!record.visible) {
          root.classList.remove("hidden");
          if (a3.onOpen) {
            a3.onOpen();
          }
        }
        y(root);
      },
      close() {
        if (record.visible) {
          root.classList.add("hidden");
          if (a3.onClose) {
            a3.onClose();
          }
        }
      },
      toggle() {
        if (record.visible && buildMwBack(root)) {
          y(root);
          return;
        }
        if (record.visible) {
          record.close();
        } else {
          record.open();
        }
      },
    };
  titleElement.appendChild(u("gd-close", "Đóng", () => record.close()));
  root.appendChild(titleElement);
  root.appendChild(canvas);
  mt(root, titleElement);
  buildHasArt(root);
  a2.appendChild(root);
  buildMwCompact(root);
  return record;
}
function buildAbs(canvas, a3, listX, listY, a6, listH) {
  let a8 = l(c("div", "gd-abs gd-bg " + a3), listX, listY, a6, listH);
  canvas.appendChild(a8);
  return a8;
}
function buildAbs2(placeholder, third) {
  return u("gd-abs gd-btn2 gd-skin", placeholder, third);
}
function getMax(placeholder, third) {
  return u("gd-abs gd-btn gd-skin", placeholder, third);
}
function buildAbs3(placeholder, x, y, a5 = "") {
  let a6 = c("div", "gd-abs gd-l " + a5, placeholder);
  a6.style.left = x + "px";
  a6.style.top = y + "px";
  return a6;
}
function getPageText(text, listX, y, a5, listH, a7 = "gd-center") {
  return l(c("div", "gd-abs gd-l gd-clip " + a7, text), listX, y, a5, listH);
}
function buildAbs4(a2, listX, listY, a5 = "") {
  let a6 = l(c("div", "gd-abs gd-l " + a5), listX, listY);
  for (let textContent of a2) {
    a6.appendChild(c("div", "gd-line", textContent));
  }
  return a6;
}
export {
  CENTER,
  I,
  RIGHT,
  buildAbs,
  buildAbs2,
  buildAbs3,
  buildAbs4,
  buildDialog,
  buildHasArt,
  buildTipsM,
  c,
  cn,
  ct,
  getMax,
  getPageText,
  getPlaceholder,
  getTextContent,
  hn,
  j,
  l,
  q,
  readRecord10,
  readRecord11,
  readRecord12,
  readRecord13,
  readRecord14,
  readRecord15,
  readRecord6,
  readRecord7,
  readRecord8,
  readRecord9,
  text,
  u,
  v,
  x,
};
