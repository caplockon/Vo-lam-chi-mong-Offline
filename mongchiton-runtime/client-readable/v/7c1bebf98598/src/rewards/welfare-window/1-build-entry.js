import { k as MUA, r as HET_LUOT } from "../../shops/mall-labels.js";
import "../daily-window-frame.js";
import { b as buildLine } from "../../martial-arts/kungfu-pill.js";
import {
  a as o,
  b as r,
  d as buildBtn,
  h as buildItem,
  u as VALUE_100,
} from "../../ui-kit/activity-item-slot.js";
import { c as LABELS2 } from "../welfare-art.js";
import {
  a as a4,
  b as a5,
  c as a6,
  d as LABELS3,
  e as LABELS4,
  f as a9,
  h as aa,
  i as hourText,
  j as ac,
  l as LABELS5,
  m as getTextContent,
  p as getTextContent2,
} from "../reward-text.js";
import { a as ah, c as ai } from "../../ui-kit/title-tooltip.js";
import "../../ui-kit/art-loader.js";
import { x as getSrc } from "../../core/environment.js";
function ft(span, am, className = "gf-entry gf-countdown") {
  let ao = o("div", className),
    now = performance.now(),
    aq = () => {
      ao.textContent = getTextContent2(
        span,
        span.now + Math.floor((performance.now() - now) / 1000),
      );
    };
  aq();
  if (Math.max(span.start, span.end) > span.now) {
    am(aq);
  }
  return ao;
}
var DA_BAN_HET = "Đã bán hết";
var CHUA_MO_BAN = "Chưa mở bán";
var HET_GIO_BAN = "Hết giờ bán";
var NGUNG_BAN = "Ngừng bán";
function Lt(al, shop, span, ao) {
  if (!al) {
    return { text: MUA, row: null };
  }
  let row = al.find((item) => item.id === shop);
  return row
    ? row.left <= 0
      ? { text: DA_BAN_HET, row: null }
      : row.perRole > 0 && row.roleLeft <= 0
        ? { text: HET_LUOT, row: null, note: pt(row) }
        : { text: MUA, row: row, note: pt(row) }
    : span && span.start > 0 && ao < span.start
      ? { text: CHUA_MO_BAN, row: null }
      : span && span.end > 0 && ao > span.end
        ? { text: HET_GIO_BAN, row: null }
        : { text: NGUNG_BAN, row: null };
}
function pt(row) {
  return row.perRole > 0 && !(row.total > 0) && !(row.saleTotal > 0)
    ? "Mỗi người cả đợt còn: " + Math.max(row.roleLeft, 0) + "/" + row.perRole
    : "";
}
function buildShopBuy(actions, content, span, ao, npcNoteElement) {
  let row = null,
    node = ao(() => row && actions.shopBuy(row)),
    now = Date.now();
  node.classList.add("gf-shop-buy");
  node.disabled = true;
  actions.shopWatch(node, (au) => {
    let av = span ? span.now + Math.floor((Date.now() - now) / 1000) : 0,
      aw = Lt(au, content.shop, span, av);
    row = aw.row;
    node.textContent = aw.text;
    node.disabled = !aw.row;
    if (npcNoteElement) {
      npcNoteElement.textContent = aw.note || "";
      npcNoteElement.hidden = !aw.note;
    }
  });
  return node;
}
var PACKET = Object.freeze({
  List: 1240,
  Info: 1241,
  Claim: 1242,
  Quote: 1243,
  Buy: 1244,
  SkillPill: 1245,
  NpcClaim: 1246,
});
var PACKET2 = Object.freeze({
  List: 1260,
  Info: 1261,
  Quote: 1262,
  Buy: 1263,
  SkillPill: 1264,
  Dots: 1265,
});
var VIEW_3 = 3;
var VIEW_9 = 9;
var VIEW_10 = 10;
var VALUE_51 = 51;
var VIEW_60 = 60;
var VIEW_61 = 61;
var VIEW_62 = 62;
var VIEW_64 = 64;
var ID_9100000 = 9100000;
var VALUE_880000 = 880000;
var w = (id) => id > VALUE_880000 && id <= VALUE_880000 + 99999;
var DUA_TOP = "Đua TOP";
var openTab = 0;
var VALUE_1 = 1;
var VALUE_2 = 2;
var STATE_1 = 1;
var STATE_2 = 2;
var VALUE_3 = 3;
var VALUE_4 = 4;
var VALUE_2046 = 2046;
var VALUE_1_5 = 1.5;
var VALUE_22 = 2;
var STATE_12 = 1;
var STATE_22 = 2;
function readRecord(reader) {
  let record = { tab: reader.i32(), desc: reader.str(), events: [], npcEvents: new Map() };
  for (let an = reader.u16(); an > 0 && !reader.bad; an--) {
    let record2 = { id: reader.i32(), name: reader.str(), isNew: reader.u8() === 1 };
    if (!reader.bad) {
      record.events.push(record2);
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let ap = reader.u16(); ap > 0 && !reader.bad; ap--) {
      let aq = reader.i32(),
        ar = reader.i32();
      if (!reader.bad && !record.npcEvents.has(ar)) {
        record.npcEvents.set(ar, aq);
      }
    }
  }
  return record;
}
function getAwards(reader) {
  let list = [];
  for (let an = reader.u8(); an > 0 && !reader.bad; an--) {
    let record = {
      id: reader.i32(),
      count: reader.i32(),
      name: reader.str(),
      icon: reader.i32(),
      bind: reader.u8() === 1,
    };
    if (!reader.bad) {
      list.push(record);
    }
  }
  return list;
}
function readRecord2(reader) {
  let record = { id: reader.i32(), contents: [] };
  for (let an = reader.u16(); an > 0 && !reader.bad; an--) {
    let record2 = {
      eventId: reader.i32(),
      view: reader.u8(),
      text: reader.str(),
      awards: [],
      order: 0,
      btn: "",
      iconBig: 0,
    };
    switch (record2.view) {
      case VIEW_3:
      case VIEW_9:
        record2.awards = getAwards(reader);
        record2.order = reader.i32();
        record2.btn = reader.str();
        break;
      case VIEW_10:
        record2.awards = [{ id: reader.i32(), count: 0, name: reader.str(), icon: 0 }];
        record2.iconBig = reader.i32();
        record2.btn = reader.str();
        break;
      case VALUE_51:
        break;
      case VIEW_60:
        record2.race = {
          state: reader.u8(),
          start: reader.u32(),
          end: reader.u32(),
          now: reader.u32(),
          column: reader.str(),
          rank: reader.u16(),
          has: reader.u8() === 1,
          value: reader.f64(),
          note: reader.str(),
        };
        break;
      case VIEW_61: {
        let table = { column: reader.str(), rows: [], footer: "" };
        for (let aq = reader.u8(); aq > 0 && !reader.bad; aq--) {
          let record = { rank: reader.u16(), name: reader.str(), value: reader.f64() };
          if (!reader.bad) {
            table.rows.push(record);
          }
        }
        table.footer = reader.str();
        record2.table = table;
        break;
      }
      case VIEW_62:
        record2.awards = getAwards(reader);
        break;
      case VIEW_64:
        record2.code = {
          id: reader.i32(),
          desc: reader.str(),
          howTo: reader.str(),
          timeText: reader.str(),
          start: reader.u32(),
          end: reader.u32(),
          now: reader.u32(),
          claimed: reader.u8() === 1,
          claimedAt: 0,
          hourText: reader.str(),
          showCode: "",
        };
        record2.awards = getAwards(reader);
        break;
      default:
        reader.bad = true;
    }
    if (!reader.bad) {
      record.contents.push(record2);
    }
  }
  if (!reader.bad && reader.left > 0 && reader.u8() === 1) {
    let span = { start: reader.u32(), end: reader.u32(), now: reader.u32() };
    if (!reader.bad) {
      record.span = span;
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let au = reader.u16(); au > 0 && !reader.bad; au--) {
      let av = reader.u16(),
        aw = reader.u8(),
        hours = reader.i32(),
        award = !reader.bad && record.contents[av] && record.contents[av].awards[aw];
      if (award) {
        award.hours = hours;
      }
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let az = reader.u16(); az > 0 && !reader.bad; az--) {
      let aA = reader.u16(),
        npc = { func: reader.i32(), state: reader.u8(), cur: reader.i32(), need: reader.i32() };
      if (!reader.bad && record.contents[aA]) {
        record.contents[aA].npc = npc;
      }
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let aC = reader.u16(); aC > 0 && !reader.bad; aC--) {
      let aD = reader.u16(),
        shop = reader.i32();
      if (!reader.bad && record.contents[aD]) {
        record.contents[aD].shop = shop;
      }
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let aF = reader.u16(); aF > 0 && !reader.bad; aF--) {
      let aG = reader.u16(),
        showCode = reader.str(),
        content = !reader.bad && record.contents[aG];
      if (content && content.code) {
        content.code.showCode = showCode;
      }
    }
  }
  if (!reader.bad && reader.left > 0) {
    for (let aJ = reader.u16(); aJ > 0 && !reader.bad; aJ--) {
      let aK = reader.u16(),
        claimedAt = reader.u32(),
        content = !reader.bad && record.contents[aK];
      if (content && content.code) {
        content.code.claimedAt = claimedAt;
      }
    }
  }
  return record;
}
function readRecord3(reader) {
  return {
    eventId: reader.i32(),
    itemId: reader.i32(),
    price: reader.i32(),
    money: reader.u8(),
    name: reader.str(),
    iconBig: reader.i32(),
    effect: reader.str(),
  };
}
function readRecord4(reader) {
  return { itemId: reader.i32(), ok: reader.u8() === 1, kind: reader.u8(), count: reader.i32() };
}
function readRecord5(reader) {
  let list = [];
  for (let an = reader.u8(); an > 0 && !reader.bad; an--) {
    let record = { id: reader.i32(), name: reader.str(), icon: reader.i32(), level: reader.u16() };
    if (!reader.bad) {
      list.push(record);
    }
  }
  return list;
}
function readRecord6(reader) {
  let list = [];
  for (let an = reader.u16(); an > 0 && !reader.bad; an--) {
    let ao = reader.i32();
    if (!reader.bad) {
      list.push(ao);
    }
  }
  list.fresh = reader.left > 0 && reader.u8() === 1;
  return list;
}
var NHAN_THUONG = "Nhận thưởng";
function buildEntry(content, am) {
  let code = content.code,
    node = o("div", "gf-entry gf-code-event"),
    buildText = (aw) => buildLine(o("div", "gf-text"), "<HTML><BODY>" + aw + "</BODY></HTML>"),
    buildSang = null;
  if (code.showCode) {
    let showCodeElement = o("div", "gf-show-code"),
      showValElement = o("span", "gf-show-val", code.showCode);
    showValElement.title = LABELS3.tip;
    showValElement.addEventListener("click", () => buildSang());
    showCodeElement.append(
      o("span", "gf-show-label", LABELS3.label),
      showValElement,
      buildBtn("dl-second gf-btn", LABELS3.fill, LABELS2.second, () => buildSang()),
    );
    if (navigator.clipboard && window.isSecureContext) {
      showCodeElement.append(
        buildBtn("dl-second gf-btn", LABELS3.copy, LABELS2.second, () =>
          navigator.clipboard
            .writeText(code.showCode)
            .catch(() => null)
            .then(() => buildSang()),
        ),
      );
    }
    node.append(buildText(a5(content.text, code)), showCodeElement);
    let ay = a6(code);
    if (ay) {
      node.append(buildText(ay));
    }
  } else {
    node.append(buildLine(o("div", "gf-text"), a4(content.text, code)));
  }
  if (content.awards.some(aa)) {
    node.append(o("div", "gf-che-qua", hourText));
  }
  node.append(am.strip(content.awards));
  if (code.claimed) {
    let daNhanElement = o("div", "gf-da-nhan");
    daNhanElement.append(
      o("span", "gf-da-nhan-dau", LABELS4.stamp),
      o("span", "gf-da-nhan-gio", a9(code.claimedAt) || LABELS4.note),
    );
    node.append(daNhanElement);
  }
  let codeFormElement = o("div", "gf-code-form"),
    input = r(o("input", "dl-abs dl-input"), 60, 2, 360, 18);
  input.type = "text";
  input.maxLength = VALUE_100;
  input.autocomplete = "off";
  input.spellcheck = false;
  let au = () =>
    am.redeem(
      String(input.value || "")
        .trim()
        .slice(0, VALUE_100),
      code.id,
    );
  input.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      au();
    }
  });
  let absElement = r(buildBtn("dl-abs dl-second gf-btn", NHAN_THUONG, LABELS2.second, au), 440, 0);
  codeFormElement.append(
    r(o("div", "dl-abs dl-orange gf-code-ask", "Mã số:"), 5, 2),
    input,
    absElement,
  );
  node.append(codeFormElement);
  if (code.claimed) {
    input.disabled = true;
    for (let aA of node.querySelectorAll("button")) {
      aA.disabled = true;
      aA.classList.add("gf-mo");
    }
  }
  buildSang = () => {
    input.value = code.showCode;
    input.focus();
    absElement.classList.remove("gf-sang");
    absElement.offsetWidth;
    absElement.classList.add("gf-sang");
  };
  return { node: node, input: input };
}
function buildBiAn(award) {
  let ancestor = buildItem(award);
  if (aa(award)) {
    ancestor.classList.add("gf-bi-an");
    ah(ancestor, ac);
    ai(ancestor);
    return ancestor;
  }
  let an = LABELS5[award.id];
  if (an) {
    ancestor.classList.add(an);
    let element = ancestor.querySelector(".dl-item-count");
    if (element) {
      element.textContent = getTextContent(award.count);
    }
  }
  return ancestor;
}
function Nt(content) {
  let npc = content.npc;
  if (!npc) {
    return { btn: content.btn, off: false, note: "" };
  }
  let note =
    npc.need > 0 && npc.state !== STATE_22
      ? "Đã nạp hôm nay " + O(Math.min(npc.cur, npc.need)) + " / " + O(npc.need)
      : "";
  return {
    btn: npc.state === STATE_22 ? "Đã nhận" : content.btn,
    off: npc.state !== STATE_12,
    note: note,
  };
}
var width = 755;
var height = 518;
var h = 382;
var titleStep = 37;
var h2 = 410;
var entryTop = 3;
var entryGap = 8;
var src = getSrc("/res/data/ico_big/ico");
function xt(al) {
  let am = Math.max(0, Math.floor(al)),
    list = [
      [Math.floor(am / 86400), "ngày"],
      [Math.floor((am % 86400) / 3600), "giờ"],
      [Math.floor((am % 3600) / 60), "phút"],
      [am % 60, "giây"],
    ];
  for (; list.length > 1 && list[0][0] === 0;) {
    list.shift();
  }
  return list.map(([first, second]) => first + "\x20" + second).join("\x20");
}
function O(need) {
  let am = Math.round(Number(need) || 0),
    an = String(Math.abs(am)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return am < 0 ? "-" + an : an;
}
function Ht(name) {
  let am = String(name);
  return am.charAt(0) === "[" && am.indexOf("]") !== -1 ? am.split("]")[1] : am;
}
var map = new Map();
function buildIcon(iconBigElement, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        iconBigElement.style.backgroundImage = 'url("' + src + "\x22)";
        iconBigElement.classList.add("has-icon");
      }
    },
    buildIcons = map.get(src);
  if (buildIcons === true || buildIcons === false) {
    buildIcon(buildIcons);
    return;
  }
  if (Array.isArray(buildIcons)) {
    buildIcons.push(buildIcon);
    return;
  }
  let list = [buildIcon];
  map.set(src, list);
  let image = new Image(),
    ar = (as) => {
      map.set(src, as);
      for (let au of list) {
        au(as);
      }
    };
  image.onload = () => ar(true);
  image.onerror = () => ar(false);
  image.src = src;
}
export {
  DUA_TOP,
  Ht,
  ID_9100000,
  Nt,
  O,
  PACKET,
  PACKET2,
  STATE_1,
  STATE_2,
  VALUE_1,
  VALUE_1_5,
  VALUE_2,
  VALUE_2046,
  VALUE_22,
  VALUE_3,
  VALUE_4,
  VALUE_51,
  VIEW_10,
  VIEW_3,
  VIEW_60,
  VIEW_61,
  VIEW_62,
  VIEW_64,
  VIEW_9,
  buildBiAn,
  buildEntry,
  buildIcon,
  buildShopBuy,
  entryGap,
  entryTop,
  ft,
  h,
  h2,
  height,
  openTab,
  readRecord,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  src,
  titleStep,
  w,
  width,
  xt,
};
