import "./1-gear.js";
import { a as f } from "../../rendering/canvas-image.js";
import { a as LABELS2, e as getTextContent } from "../../ui-kit/progress-bar.js";
import { a as aa } from "../../ui-kit/item-icon.js";
import { l as ad, p as af, t as getSrc, v as ah } from "../../ui-kit/art-cache.js";
var VALUE_28 = 2;
var map = new Map();
function rt(avatar) {
  return It(avatar).then((result) => (result ? result[0] : null));
}
function It(avatar) {
  let aj = map.get(avatar);
  if (!aj) {
    aj = qt(avatar).catch(() => null);
    map.set(avatar, aj);
  }
  return aj;
}
async function qt(avatar) {
  if (!(avatar > 0) || typeof fetch != "function") {
    return null;
  }
  let aj = "mid" + avatar,
    rel = "res/data/avatar/clothes/" + aj + ".tse",
    [first, second] = await Promise.all([af(rel), import("../../rendering/tse-decode.js")]);
  if (!first.ok) {
    return null;
  }
  let { statuses } = await second.decodeTseBuffer(first.data),
    statuse = statuses.find((statuse) => statuse.name === "stand"),
    parts = [];
  for (let index = 0; statuse && statuse.parts && index < statuse.frameCount; index++) {
    let part = statuse.parts[VALUE_28 * statuse.frameCount + index];
    if (part && part.w > 0 && part.h > 0) {
      parts.push(part);
    }
  }
  if (!parts.length) {
    return null;
  }
  if (ad(rel)) {
    let list = [];
    for (let part of parts) {
      let url = await f(statuse, part);
      if (url) {
        list.push({
          url: url,
          sheetW: part.w,
          sheetH: part.h,
          sx: 0,
          sy: 0,
          w: part.w,
          h: part.h,
          flip: !!part.flip,
        });
      }
    }
    return list.length ? list : null;
  }
  let name = aj + ".stand",
    ar = await ah(rel, name);
  if (!ar) {
    return null;
  }
  let url = getSrc(rel, name, { version: ar.version });
  return parts.map((part) => ({
    url: url,
    sheetW: ar.entry.w,
    sheetH: ar.entry.h,
    sx: part.sx,
    sy: part.sy,
    w: part.w,
    h: part.h,
    flip: !!part.flip,
  }));
}
function buildRepeat(avatar, frame, avatarBox) {
  let style = avatar.style;
  if (!frame) {
    style.backgroundImage = "";
    style.width = "0";
    style.height = "0";
    return;
  }
  let am = frame.h !== avatarBox.boxH ? avatarBox.boxH / frame.h : 1,
    an = frame.w > avatarBox.boxW ? avatarBox.boxW / frame.w : 1,
    ao = Math.min(am, an),
    ap = frame.w * ao,
    aq = frame.h * ao;
  style.width = Math.round(ap) + "px";
  style.height = Math.round(aq) + "px";
  style.left = Math.round(avatarBox.cx - ap / 2) + "px";
  style.top = Math.round(avatarBox.cy - aq / 2) + "px";
  style.backgroundImage = 'url("' + frame.url + "\x22)";
  style.backgroundRepeat = "no-repeat";
  style.backgroundSize = frame.sheetW * ao + "px " + frame.sheetH * ao + "px";
  style.backgroundPosition = -frame.sx * ao + "px " + -frame.sy * ao + "px";
  style.transform = frame.flip ? "scaleX(-1)" : "";
}
var VALUE_175 = 175;
var y = 174;
var VALUE_2222 = 222;
var VALUE_45 = 4;
var LABELS = ["", "#普通", "#优良", "#稀有", "#神级", "#传说"];
function Pt(mount, aj = Date.now()) {
  if (!mount || !(mount.end > 0)) {
    return null;
  }
  let ak = mount.end - aj;
  if (ak <= 0) {
    return { expired: true, text: "Đã hết hạn" };
  }
  let al = Math.floor(ak / 3600000),
    date = new Date(mount.end),
    an = (ao) => String(ao).padStart(2, "0");
  return {
    expired: false,
    text:
      "Còn " +
      Math.floor(al / 24) +
      " ngày " +
      (al % 24) +
      " giờ (hết hạn lúc " +
      an(date.getDate()) +
      "/" +
      an(date.getMonth() + 1) +
      "\x20" +
      an(date.getHours()) +
      ":" +
      an(date.getMinutes()) +
      ")",
  };
}
function buildTagGone(mount, aj = Date.now()) {
  if (!mount || !(mount.end > 0)) {
    return null;
  }
  let ak = mount.end - aj;
  return ak <= 0
    ? { text: "[Hết hạn]", tone: "zq-tag-gone" }
    : ak >= 86400000
      ? { text: "[" + Math.round(ak / 86400000) + " ngày]", tone: "" }
      : ak >= 3600000
        ? { text: "[còn " + Math.min(Math.round(ak / 3600000), 23) + " giờ]", tone: "zq-tag-soon" }
        : {
            text: "[còn " + Math.min(Math.max(Math.round(ak / 60000), 1), 59) + " phút]",
            tone: "zq-tag-soon",
          };
}
function As(ai, aj = Date.now()) {
  if (!(ai > 0)) {
    return null;
  }
  if (ai <= aj) {
    return { expired: true, text: "Đã hết hạn" };
  }
  let date = new Date(ai),
    al = (am) => String(am).padStart(2, "0");
  return {
    expired: false,
    text:
      "Thú cưỡi có hạn — hết hạn lúc " +
      al(date.getDate()) +
      "/" +
      al(date.getMonth() + 1) +
      "\x20" +
      al(date.getHours()) +
      ":" +
      al(date.getMinutes()),
  };
}
function Ht(rowNameElement, joined, className) {
  let lastChild = rowNameElement;
  for (; lastChild.lastChild;) {
    lastChild = lastChild.lastChild;
  }
  if (lastChild.nodeType !== 3 || !lastChild.data.endsWith(joined)) {
    return;
  }
  let am = aa("span", className),
    an = lastChild.splitText(lastChild.data.length - joined.length);
  an.replaceWith(am);
  am.append(an);
}
function getTextContent2(quality) {
  return getTextContent(LABELS[quality] || "");
}
function Wt(mount, mount2 = null) {
  let dream = mount ? mount.dream : 1,
    dreamSavvy = mount ? mount.dreamSavvy : 1,
    dreamPot = mount ? mount.dreamPot : 1,
    dreamSkill = mount ? mount.dreamSkill : 1,
    dreamPills = mount ? mount.dreamPills : 1;
  return (
    "<font color='" +
    LABELS2.GREEN +
    "\x27>" +
    getTextContent("#总梦幻度越高，则坐骑为您加成的额外附加属性就会越高，最大可翻倍加成") +
    "</font><br><font color='" +
    LABELS2.YELLOW +
    "\x27>" +
    getTextContent("#总梦幻度：") +
    dream +
    "%<br>　　" +
    getTextContent("#总梦幻度") +
    "=\x20" +
    getTextContent("#悟性梦幻度") +
    "+" +
    getTextContent("#四项潜力梦幻度") +
    "+" +
    getTextContent("#技能梦幻度") +
    "+" +
    getTextContent("#本坐骑使用梦幻丹颗数") +
    "*1%</font><br><font color='" +
    LABELS2.BLUE +
    "\x27>" +
    getTextContent("#坐骑悟性梦幻度：") +
    dreamSavvy +
    "%<br>　　 " +
    getTextContent("#当前悟性") +
    " / " +
    getTextContent("#悟性最大值") +
    "  / 10 * 100%</font><br><font color='" +
    LABELS2.BLUE +
    "\x27>" +
    getTextContent("#四项潜力梦幻度：") +
    dreamPot +
    "%<br>　　 " +
    getTextContent("#四项潜力当前值之和") +
    " / " +
    getTextContent("#四项潜力最大值之和") +
    "  / 3* 100%</font><br><font color='" +
    LABELS2.BLUE +
    "\x27>" +
    getTextContent("#坐骑技能梦幻度：") +
    dreamSkill +
    "%<br>　　 " +
    getTextContent("#当前技能数量") +
    " / " +
    getTextContent("#最大技能数量") +
    "  / 10 *100%</font><br><font color='" +
    LABELS2.BLUE +
    "\x27>" +
    getTextContent("#梦幻丹追加比例：") +
    dreamPills +
    "%<br>　　" +
    getTextContent("#本坐骑使用梦幻丹颗数：") +
    dreamPills +
    "</font><br>" +
    Ft(mount2)
  );
}
function Ft(mount) {
  let flag = !!(mount && mount.god),
    green = flag ? LABELS2.GREEN : LABELS2.RED,
    al = (am) => String((flag && Number(am)) || 0);
  return (
    "<font color='" +
    green +
    "\x27>" +
    getTextContent(flag ? "#梦幻神丹已激活" : "#梦幻神丹未激活") +
    "</font><br><font color='" +
    green +
    "'>   " +
    getTextContent("#攻击:+") +
    al(mount && mount.godAtk) +
    "\x20" +
    getTextContent("#防御:+") +
    al(mount && mount.godDef) +
    "\x20" +
    getTextContent("#血量上限:+") +
    al(mount && mount.godHp) +
    "</font>"
  );
}
var avatarBox = { cx: 286, cy: 63, boxW: 148, boxH: 84 };
var VALUE_20 = 20;
var NUMBERS = { w: 105, h: 20, line: 20 };
var VALUE_102 = 10;
export {
  As,
  Ht,
  It,
  NUMBERS,
  Pt,
  VALUE_102,
  VALUE_175,
  VALUE_20,
  VALUE_2222,
  VALUE_45,
  Wt,
  avatarBox,
  buildRepeat,
  buildTagGone,
  getTextContent2,
  rt,
  y,
};
