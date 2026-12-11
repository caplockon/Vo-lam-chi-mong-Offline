import "./1-emit-net-state.js";
import { b as textContent } from "../gm-badge.js";
import { a as LABELS3 } from "../../social/friend-labels.js";
import {
  E as VALUE_0,
  F as VALUE_1,
  G as VALUE_2,
  J as VALUE_5,
  K as VALUE_6,
  L as VALUE_12,
  M as VALUE_22,
  N as VALUE_43,
  O as VALUE_32,
  S as VALUE_90,
  a as VALUE_390,
  l as VALUE_400,
} from "../../social/friend-state.js";
import { a as x, b as y, c as A, e as C, f as buildMenu } from "../chat-window-frame.js";
import {
  b as F,
  c as M,
  d as O,
  e as LABELS4,
  f as VALUE_28,
  g as Y,
  h as getSrc,
  i as a1,
  j as VALUE_33,
  k as pattern,
  l as a4,
  m as getSayParts,
  n as buildArt,
} from "../emotes.js";
import { p as a7, q as a8, r as a9 } from "../../ui-kit/rich-text.js";
import { f as buildTip, k as ab } from "../../hud/hud-frame.js";
import { y as ac } from "../../core/core-packets.js";
import {
  L as VALUE_222,
  n as VALUE_30,
  o as ag,
  p as ah,
  q as ai,
  r as aj,
  s as ak,
} from "../../ui-kit/art-loader.js";
import {
  $,
  En,
  Fe,
  J,
  LABELS,
  LABELS2,
  MYPOS,
  Nn,
  P,
  Ue,
  VALUE_10,
  VI_TRI,
  Ve,
  Ye,
  _n,
  set,
  wn,
} from "./1-emit-net-state.js";
function buildChat(aw, ax) {
  let element = aw.ui.querySelector(".chat-panel"),
    element2 = element && element.querySelector(".chat-tabs"),
    element3 = element && element.querySelector(".chat-log"),
    element4 = element && element.querySelector(".chat-input-row"),
    element5 = element && element.querySelector(".chat-input");
  if (!element2 || !element3 || !element4 || !element5) {
    throw new Error("không thấy khung chat của lõi");
  }
  element.classList.add("sx-chat");
  element5.maxLength = VALUE_90;
  if (document.documentElement.classList.contains("vl-touch")) {
    element5.placeholder = "Nhập tin nhắn...";
    element5.addEventListener("beforeinput", (event) => {
      if (
        event.data &&
        element5.value.length >= VALUE_90 &&
        element5.selectionStart === element5.selectionEnd
      ) {
        aw.bus.emit("notice", { type: 1, text: "Tin nhắn tối đa " + VALUE_90 + " ký tự" });
      }
    });
  }
  Fe().catch(() => {});
  let value0 = "all",
    value02 = VALUE_0,
    name = "",
    list = [],
    names = [],
    aI = () => (aw.game.self ? aw.game.self.id : 0),
    aJ = () => (aw.game.self ? aw.game.self.name : ""),
    map = new Map();
  for (let value0 of En) {
    let bz = y("sx-tab sx-frame sx-tab-" + value0, "", () => buildActive(value0));
    bz.append(
      x(
        "span",
        "sx-tab-pc",
        value0 === "all" ? "Tổng" : value0 === "sys" ? "Hệ thống" : J[value0].label,
      ),
      x("span", "sx-tab-m", LABELS2[value0]),
    );
    map.set(value0, bz);
    element2.append(bz);
  }
  function buildSys(bA) {
    return value0 === "sys"
      ? bA.classList.contains("sx-sys")
      : value0 === "all"
        ? bA.dataset.all === "1"
        : Number(bA.dataset.kho) === value0;
  }
  function buildActive(value02) {
    value0 = value02;
    for (let [first, second] of map) {
      second.classList.toggle("is-active", first === value02);
    }
    map.get(value02).classList.remove("is-flash");
    if (value02 !== "all" && value02 !== "sys") {
      buildOn(value02);
    }
    for (let bD of element3.children) {
      bD.classList.toggle("hidden", !buildSys(bD));
    }
    aN();
  }
  function aN() {
    element3.scrollTop = element3.scrollHeight;
    aj();
  }
  let btnElement = y("sx-btn sx-frame sx-channel", "", (event) => {
      event.stopPropagation();
      channelMenuElement.classList.toggle("hidden");
      element5.focus();
    }),
    map2 = new Map();
  for (let bA of Ve) {
    let channelLabelElement = x("span", "sx-channel-label", J[bA].label);
    map2.set(bA, channelLabelElement);
    btnElement.append(channelLabelElement);
  }
  buildTip(btnElement, () => "Nhấp đổi kênh trò chuyện", "is-white");
  let channelMenuElement = x("div", "sx-channel-menu sx-frame hidden");
  for (let value0 of Ve) {
    let btnElement = y("sx-btn sx-frame", J[value0].label, (event) => {
      event.stopPropagation();
      channelMenuElement.classList.add("hidden");
      aZ(value0);
    });
    buildTip(
      btnElement,
      () => [{ text: Ye[value0][0], tone: "is-green" }, { text: Ye[value0][1] }],
      "is-white",
    );
    channelMenuElement.append(btnElement);
  }
  element.append(channelMenuElement);
  let chatFieldElement = x("div", "sx-chat-field");
  chatFieldElement.append(element5);
  let iconBtnElement = y("sx-icon-btn sx-face-btn", "Biểu cảm", (event) => {
    event.stopPropagation();
    buildFaces();
  });
  buildTip(iconBtnElement, () => "thêm biểu cảm", "is-white");
  buildArt(iconBtnElement, O);
  let iconBtnElement2 = y("sx-icon-btn sx-send-btn", "Gửi", () => {
    let text = ah(element5.value.trim());
    if (text) {
      if (!onSubmit(text)) {
        aw.bus.emit("ui:chat", { channel: VALUE_0, text: text });
      }
      element5.value = "";
    }
  });
  buildTip(
    iconBtnElement2,
    () => [{ text: "Gửi tin chat" }, { text: "（ENTER）", tone: "is-green" }],
    "is-white",
  );
  buildArt(iconBtnElement2, M);
  let buildTall = () => {
      element.classList.toggle("is-tall");
      aN();
    },
    iconBtnElement3 = y("sx-icon-btn sx-size-btn", "Thu/Phóng", buildTall);
  buildTip(
    iconBtnElement3,
    () => [{ text: "Thu/Phóng khung chat  " }, { text: "（R）", tone: "is-green" }],
    "is-white",
  );
  aw.onKey("KeyR", buildTall);
  buildArt(iconBtnElement3, F);
  let aW = false,
    btnElement2 = y("sx-btn sx-frame sx-pos-btn", "Vị trí", (event) => {
      event.stopPropagation();
      if (!element5.value.includes(VI_TRI)) {
        if (VALUE_90 - element5.value.length < VI_TRI.length + 1) {
          emitNotice();
          return;
        }
        element5.value =
          (element5.value && !element5.value.endsWith("\x20")
            ? element5.value + "\x20"
            : element5.value) + VI_TRI;
      }
      aW = true;
      element5.focus();
    });
  element4.replaceChildren(
    iconBtnElement3,
    btnElement,
    chatFieldElement,
    btnElement2,
    iconBtnElement,
    iconBtnElement2,
  );
  element.addEventListener("mousedown", (event) => {
    let target = event.target,
      documentElement = document.documentElement;
    if (
      target &&
      typeof target.closest == "function" &&
      target.closest("button") &&
      documentElement &&
      documentElement.classList.contains("vl-touch")
    ) {
      event.preventDefault();
    }
  });
  function buildOn(value0) {
    value02 = value0;
    for (let [first, second] of map2) {
      second.classList.toggle("is-on", first === value0);
    }
    if (P.doiMat) {
      P.doiMat(name, value0 === VALUE_2);
    }
  }
  function aZ(value0) {
    buildOn(value0);
    if (value0 === VALUE_2) {
      b0(name);
    }
    element5.focus();
  }
  function b0(name) {
    element5.value = name && P.anTienTo ? "" : name ? "/" + name + "\x20" : b8();
    if (P.doiMat) {
      P.doiMat(name, value02 === VALUE_2);
    }
    if (element5.setSelectionRange) {
      element5.setSelectionRange(element5.value.length, element5.value.length);
    }
  }
  function setWhisper(name2) {
    name = name2;
    if (name2) {
      buildOn(VALUE_2);
      b0(name2);
      element5.focus();
    } else {
      if (value02 === VALUE_2) {
        buildOn(VALUE_0);
      }
    }
  }
  element5.addEventListener("input", () => {
    let value0 = _n[element5.value];
    if (value0 !== undefined) {
      buildOn(value0);
      element5.value = "";
    }
  });
  let facesElement = null,
    b3 = 0,
    b4 = Math.ceil(Y.length / VALUE_28);
  function b5(bE) {
    return bE < LABELS.length ? LABELS3[LABELS[bE]] || LABELS[bE] : LABELS4[bE - LABELS.length];
  }
  function buildTouch() {
    for (; facesElement.firstChild;) {
      facesElement.removeChild(facesElement.firstChild);
    }
    ab();
    let touchElement = document.documentElement.classList.contains("vl-touch");
    for (let bH = b3 * VALUE_28; bH < Math.min(Y.length, (b3 + 1) * VALUE_28); bH++) {
      let bI = Y[bH],
        faceCellElement = y("sx-face-cell", "", () => {
          if (element5.value.length < VALUE_90) {
            element5.value += bI.code;
            buildFaces();
          } else {
            emitNotice();
          }
          element5.focus();
        });
      buildTip(faceCellElement, () => b5(bH) + "\x20" + bI.code, "is-white");
      let bK = a1(bI);
      if (touchElement) {
        bK.src = bI.url2;
        bK.removeAttribute("srcset");
      }
      faceCellElement.append(bK);
      facesElement.append(faceCellElement);
    }
    let facePagerElement = x("div", "sx-face-pager"),
      bG = (bL) => () => {
        b3 = (b3 + bL + b4) % b4;
        buildTouch();
        element5.focus();
      };
    facePagerElement.append(
      y("sx-btn sx-face-prev", "‹", bG(-1)),
      x("span", "sx-face-page", b3 + 1 + "/" + b4),
      y("sx-btn sx-face-next", "›", bG(1)),
    );
    facesElement.append(facePagerElement);
  }
  function buildFaces() {
    if (facesElement) {
      facesElement.remove();
      facesElement = null;
      ab();
      return;
    }
    facesElement = x("div", "sx-faces");
    b3 = 0;
    buildTouch();
    element.append(facesElement);
  }
  function b8() {
    return $() ? "/w " : "/";
  }
  function b9(text) {
    let bF = text.replace(/ξ[^;]*;?/g, "").replace(/\[[^\]]+?\]/g, "");
    if (bF !== "") {
      list.push(bF);
      if (list.length > VALUE_10) {
        list.shift();
      }
    }
  }
  function ba(name) {
    names.push(name);
    if (names.length > VALUE_10) {
      names.shift();
    }
  }
  function emitNotice() {
    aw.bus.emit("notice", { type: VALUE_222, text: LABELS3["输入文本过长"] });
  }
  function onSubmit(text) {
    let text2 = text.normalize("NFC");
    if (aW && text2.includes(VI_TRI)) {
      text2 = text2.replace(VI_TRI, MYPOS);
    }
    aW = false;
    let channel = value02;
    if ((text2.match(pattern) || []).length > VALUE_33) {
      aw.bus.emit("notice", { type: VALUE_222, text: LABELS3["最多输入三个表情"] });
      queueMicrotask(() => {
        if (element5.value === "") {
          element5.value = text;
          if (element5.setSelectionRange) {
            element5.setSelectionRange(text.length, text.length);
          }
        }
      });
      return true;
    }
    if (text2.startsWith("#")) {
      return true;
    }
    let text3 = text2,
      bI = wn(text2);
    if (bI) {
      if (bI.name) {
        setWhisper(bI.name);
        ba(bI.name);
      } else {
        buildOn(VALUE_2);
      }
      if (!bI.text) {
        return true;
      }
      text2 = bI.text;
      channel = VALUE_2;
      b9(text2);
    } else {
      if (text2.startsWith("/")) {
        let bJ = "/" + name,
          index = text2.indexOf("\x20"),
          name2 = "",
          text = "";
        if (name && (text2 === bJ || text2.startsWith(bJ + "\x20"))) {
          name2 = name;
          text = text2.slice(bJ.length);
        } else {
          if (!$() && (index >= 0 || value02 === VALUE_2)) {
            name2 = index < 0 ? text2.slice(1) : text2.slice(1, index);
            text = index < 0 ? "" : text2.slice(index);
          }
        }
        if (name2) {
          setWhisper(name2);
          ba(name2);
          text2 = text.trim();
          if (!text2) {
            return true;
          }
          channel = VALUE_2;
          b9(text2);
        } else {
          if ($()) {
            return false;
          }
          b9(text3);
        }
      } else {
        if (text2.startsWith("!")) {
          channel = VALUE_0;
          text2 = text2.slice(1);
          b9(text3);
        } else {
          b9(text3);
          if (channel === VALUE_2 && name) {
            ba(name);
          }
        }
      }
    }
    if (channel === VALUE_2 && name) {
      let name2 = name;
      queueMicrotask(() => b0(name2));
    }
    if (channel === VALUE_0 || channel === VALUE_1) {
      aw.bus.emit("ui:chat", { channel: channel, text: text2 });
    } else {
      let trim = channel === VALUE_2 ? name : "";
      aw.socket.send(VALUE_390, (writer) => writer.u8(channel).str(trim).str(text2));
    }
    return true;
  }
  let logListElement = null,
    list2 = [],
    key = 0,
    bh = true;
  function bi() {
    if (logListElement) {
      logListElement.remove();
      logListElement = null;
    }
  }
  function bj() {
    let bE = list2[key],
      bF = /\s/.test(bE) && $() ? "\x22" + bE + "\x22" : bE;
    element5.value = bh ? bE : b8() + bF + "\x20";
    if (typeof element5.setSelectionRange == "function") {
      element5.setSelectionRange(element5.value.length, element5.value.length);
    }
  }
  function buildSelect() {
    [...logListElement.children].forEach((item, index) =>
      item.classList.toggle("is-select", index === key),
    );
  }
  function buildLogList(list, bF) {
    list2 = list.slice();
    bh = bF;
    key = 0;
    logListElement = x("div", "sx-log-list sx-frame");
    for (let [key2, entry] of list2.entries()) {
      logListElement.append(
        y("sx-log-item", entry, (event) => {
          event.stopPropagation();
          key = key2;
          bj();
          bi();
          element5.focus();
        }),
      );
    }
    element.append(logListElement);
    buildSelect();
  }
  let bm = () => ($() ? /^\/w?\s*$/i : /^\/$/).test(element5.value);
  element5.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Enter" && logListElement) {
        event.preventDefault();
        event.stopImmediatePropagation();
        bj();
        bi();
      } else {
        if (event.key === "Escape") {
          bi();
        } else {
          if (event.key === "ArrowUp") {
            event.preventDefault();
            if (logListElement) {
              key = (key + list2.length - 1) % list2.length;
              buildSelect();
              bj();
            } else {
              if (bm() && names.length > 0) {
                buildLogList(names, false);
              } else {
                if (!bm() && list.length > 0) {
                  buildLogList(list, true);
                }
              }
            }
          } else {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              if (logListElement) {
                key = (key + 1) % list2.length;
                buildSelect();
                bj();
              } else {
                if (bm() && names.length > 1) {
                  buildLogList(names, false);
                } else {
                  if (!bm() && list.length > 1) {
                    buildLogList(list, true);
                  }
                }
              }
            }
          }
        }
      }
    },
    true,
  );
  element5.addEventListener("input", bi);
  function bo(channel, fromId) {
    if (!set.has(channel) || !ac(fromId)) {
      return false;
    }
    let siege = aw.game.siege,
      lordId = siege && siege.store && siege.store.head ? siege.store.head.lordId : 0;
    return lordId !== 0 && fromId === lordId;
  }
  function buildLord() {
    return x("span", "sx-lord", LABELS3["【城主】"]);
  }
  function buildGm() {
    return x("span", "sx-gm", textContent);
  }
  function br(channel, fromId, text) {
    let bH = channel === VALUE_0 ? a7 : channel === VALUE_1 ? a8 : channel === VALUE_6 ? a9 : null,
      game = aw.game,
      char =
        bH && ac(fromId) && game && game.scene && game.scene.chars
          ? game.scene.chars.get(fromId)
          : null,
      bK = Nn(text);
    if (char && bK !== "" && typeof char.say == "function") {
      char.say(bK, game.nowMs || 0, bH);
      char.sayParts = getSayParts(bK.split(/[\r\n]/)[0]);
    }
  }
  function buildN(name, tint) {
    if (tint > 0 && tint <= 8) {
      name.classList.add("tsd-n", "tsd-n" + tint);
      name.dataset.text = name.textContent;
      Ue(name);
    }
    return name;
  }
  function buildName(fromId, fromName) {
    let nameElement = x("span", "sx-name", fromName);
    if (ac(fromId) && fromId !== aI()) {
      nameElement.classList.add("is-link");
      nameElement.dataset.role = String(fromId);
      emitSocialSendFlower(nameElement, fromId, fromName);
    }
    return nameElement;
  }
  function emitSocialSendFlower(nameElement, id, name) {
    nameElement.addEventListener("click", (event) => {
      event.stopPropagation();
      let items = [
        { label: "Mật", order: 1, run: () => setWhisper(name) },
        { label: "Kết bạn", order: 3, run: () => ax.addFriend(name) },
        {
          label: LABELS3["送花"],
          order: 8,
          run: () => aw.bus.emit("social:send-flower", { id: id, name: name }),
        },
        { label: LABELS3["双修"], order: 10, run: () => {} },
      ];
      aw.bus.emit("social:name-menu", { id: id, name: name, items: items, source: "chat" });
      items.sort((left, right) => (left.order || 99) - (right.order || 99));
      buildMenu(aw.ui, event.clientX, event.clientY, items);
    });
  }
  function buildText(text) {
    let span = x("span", "sx-text");
    ai(span, text, [a4()]);
    return span;
  }
  function addLine(record) {
    let bF = !!record.system || record.channel === VALUE_5,
      channel = J[record.channel] || bF ? record.channel : VALUE_0;
    aw.bus.emit("chat:hud", {
      channel: channel,
      name: bF ? "" : record.fromName,
      tint: bF ? 0 : record.tint | 0,
      text: record.content ? "[Tin thoại]" : record.text,
    });
    let bH = x("div", "chat-line sx-line sx-ch-" + channel);
    bH.dataset.ch = String(channel);
    let VALUE_02 = bF && channel === VALUE_5 && !record.roll ? VALUE_0 : channel;
    bH.dataset.kho = String(VALUE_02);
    if (bF) {
      bH.classList.add("sx-sys");
      bH.classList.toggle("sx-sys-err", !!record.error);
      bH.append(
        x("span", "sx-tag", "『" + (record.fromName || "Hệ thống") + "』\x20"),
        buildText(record.text),
      );
    } else {
      let bL = record.fromId === aI(),
        bM = (name) => buildN(name, record.tint),
        buildYou = (textContent) => {
          let youElement = bM(x("span", "sx-you", textContent));
          if (record.tint && !record.system) {
            youElement.classList.add("is-link");
            youElement.addEventListener("click", (event) => {
              event.stopPropagation();
              aw.bus.emit("tenmau:open");
            });
          }
          return youElement;
        },
        buildSep = () =>
          channel === VALUE_2
            ? [
                bL ? buildYou("Bạn") : bM(buildName(record.fromId, record.fromName)),
                x("span", "sx-sep", " > "),
                bL ? buildName(record.toId, record.toName) : x("span", "sx-you", "Bạn"),
              ]
            : [bL ? buildYou(aJ()) : bM(buildName(record.fromId, record.fromName))],
        whoElement = x("div", "sx-who"),
        flag = !!record.gm;
      if (flag) {
        bH.classList.add("sx-gm-line");
        whoElement.append(buildGm());
      }
      let bR = bo(channel, record.fromId);
      if (bR) {
        whoElement.append(buildLord());
      }
      whoElement.append(...buildSep());
      bH.append(whoElement, x("span", "sx-tag", J[channel].tag + "\x20"));
      if (flag) {
        bH.append(buildGm());
      }
      if (bR) {
        bH.classList.add("sx-lord-line");
        bH.append(buildLord());
      }
      bH.append(...buildSep());
      bH.append(x("span", "sx-sep", "\x20："), record.content || buildText(record.text));
      if (
        !bL &&
        value0 !== channel &&
        map.has(channel) &&
        channel !== VALUE_0 &&
        channel !== VALUE_1
      ) {
        map.get(channel).classList.add("is-flash");
      }
    }
    bH.dataset.all = "1";
    element3.append(bH);
    let bJ = 0,
      bK = 0;
    for (let bS of [...element3.children].reverse()) {
      if (bS.dataset.all === "1" && ++bK > VALUE_30) {
        bS.dataset.all = "";
      }
      let bT = Number(bS.dataset.kho);
      if (
        !(bT === VALUE_5 ? false : bT !== VALUE_02 || ++bJ <= VALUE_30) &&
        bS.dataset.all !== "1"
      ) {
        bS.remove();
      } else {
        if (value0 === "all") {
          bS.classList.toggle("hidden", bS.dataset.all !== "1");
        }
      }
    }
    bH.classList.toggle("hidden", !buildSys(bH));
    if (channel === VALUE_6 && !bF && typeof bH.cloneNode == "function") {
      let clone = bH.cloneNode(true);
      clone.classList.remove("hidden");
      for (let bV of clone.querySelectorAll(".sx-face")) {
        bV.src = getSrc(bV.alt);
      }
      for (let nameElement of clone.querySelectorAll(".sx-name")) {
        if (nameElement.dataset.role) {
          emitSocialSendFlower(
            nameElement,
            Number(nameElement.dataset.role),
            nameElement.textContent,
          );
        }
      }
      ak(clone);
      if (P.chayLoa) {
        P.chayLoa(record.fromName || "", record.text || "");
      }
    }
    aN();
  }
  ag.onMessage = (bE) => {
    addLine({
      channel: bE.channel,
      fromId: bE.id,
      fromName: bE.name,
      text: String(bE.text),
      gm: !!bE.gm,
      tint: bE.tint | 0,
    });
    br(bE.channel, bE.id, bE.text);
    return true;
  };
  ag.onSubmit = onSubmit;
  ag.system = ({ label, text, error }) => {
    addLine({
      channel: VALUE_5,
      system: true,
      fromName: label,
      text: String(text),
      error: !!error,
      roll: true,
    });
    return true;
  };
  aw.socket.on(VALUE_400, (reader) => {
    let channel = reader.u8(),
      bG = reader.u8(),
      record = {
        channel: channel,
        system: (bG & VALUE_12) !== 0,
        gm: (bG & VALUE_22) !== 0,
        roll: (bG & VALUE_43) !== 0,
        tint: (bG >> VALUE_32) & 15,
        fromId: reader.u32(),
        fromName: reader.str(),
        toId: reader.u32(),
        toName: reader.str(),
        text: reader.str(),
      };
    if (!reader.bad) {
      addLine(record);
      aw.bus.emit("chat:line", record);
      if (!record.system) {
        br(channel, record.fromId, record.text);
      }
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (logListElement && !A(event.target, "sx-log-list")) {
      bi();
    }
    if (!A(event.target, "sx-menu")) {
      C();
    }
    if (facesElement && !A(event.target, "sx-faces") && event.target !== iconBtnElement) {
      buildFaces();
    }
    if (!A(event.target, "sx-channel-menu") && !A(event.target, "sx-channel")) {
      channelMenuElement.classList.add("hidden");
    }
  });
  buildOn(VALUE_0);
  buildActive("all");
  return {
    setWhisper: setWhisper,
    addLine: addLine,
    sendChannel: () => value02,
    whisperTarget: () => name,
    row: element4,
  };
}
export { buildChat };
