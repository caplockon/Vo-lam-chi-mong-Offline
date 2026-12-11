import "./025-slot-view.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS106 } from "../character/skill-tree.js";
import { a as CENTER, b as RIGHT, c as buildTipsM } from "../guild/guild-window.js";
import { a as getTextContent20 } from "../social/friend-search.js";
import { a as getSrc4 } from "../character/avatar-picker.js";
import { a as aft } from "../social/friend-panels.js";
import { p as TipView3 } from "../ui-kit/progress-bar.js";
import { k as buildSlot2, l as buildFilled } from "../items/item-descriptions.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as agO } from "../ui-kit/art-button.js";
import { a as LABELS120 } from "../social/friend-labels.js";
import {
  A as VALUE_12012,
  B as VALUE_12062,
  C as VALUE_627,
  h as VALUE_399,
  u as VALUE_4132,
  z as VALUE_1109,
} from "../social/friend-state.js";
import { a as ahD, b as ahE, g as buildWin4 } from "../chat/chat-window-frame.js";
import { p as ahJ } from "../chat/emotes.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { h as ajT, i as ajU, t as getTouch, v as ak7 } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import {
  B0,
  SlotView,
  VALUE_2080,
  VALUE_2090,
  VALUE_2091,
  VALUE_2092,
  VALUE_2093,
  VALUE_2094,
  VALUE_2095,
  VALUE_56,
} from "./025-slot-view.js";
var DATA_MOUNTFIGHT_JSON = "data/mountfight.json";
var set8 = new Set([55005, 55006, 55007]);
var VALUE_30005 = 3000;
function V1(al1) {
  return al1 > 0 ? "eid" + al1 : "";
}
a97({
  name: "mountfight",
  init(al1) {
    al1.addStyle("css/mountfight.css");
    let { game, scene, socket, bus } = al1,
      data = { models: {}, skills: new Map() },
      record = { id: 0, horseId: 0, grade: 0, skills: [] },
      al8 = new B0(al1, data),
      element = typeof document < "u" ? document.getElementById("game") : null;
    if (element !== null && typeof window < "u") {
      let ald = (event) => {
        let rect = element.getBoundingClientRect(),
          zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1;
        return al8.petAt(
          (event.clientX - rect.left) / zoom + Math.round(scene.camX),
          (event.clientY - rect.top) / zoom + Math.round(scene.camY),
        );
      };
      element.addEventListener("pointermove", (event) => {
        if ((event.pointerType || "mouse") === "mouse") {
          al8.setHover(ald(event));
        }
      });
      element.addEventListener("pointerleave", (event) => {
        if ((event.pointerType || "mouse") === "mouse") {
          al8.setHover(null);
        }
      });
      window.addEventListener(
        "pointerdown",
        (event) => {
          if (event.target === element && event.pointerType && event.pointerType !== "mouse") {
            let hovered = ald(event);
            if (hovered) {
              al8.setHover(hovered, game.nowMs + VALUE_30005);
            }
          }
        },
        true,
      );
    }
    let host = game.skillBar && game.skillBar.rideHost ? game.skillBar.rideHost : null,
      slotView = new SlotView(host, data, {
        use: (ale) => {
          let skill = data.skills.get(ale),
            alg = game.self ? al8.petOf(game.self.id) : undefined,
            target = scene.target,
            flag = !!(alg && alg.engaged && target && alg.engaged !== target.id),
            text =
              skill && skill.shortType !== 1 && !flag && typeof game.noHitReason == "function"
                ? game.noHitReason(target)
                : "";
          if (text) {
            bus.emit("notice", { type: 1, text: text });
            return;
          }
          socket.send(VALUE_2080, (writer) => writer.i32(ale));
        },
        notify: (text) => bus.emit("notice", { type: 1, text: text }),
        now: () => game.nowMs,
        tip: host && typeof document < "u" ? new TipView3(al1.ui) : null,
        skillTip: (ale, alf) => {
          let skillBar = game.skillBar;
          return !skillBar || !skillBar.bindTip ? false : (skillBar.bindTip(ale, alf), true);
        },
        coolingText: LABELS106["该技能处于冷却时间内"] || "",
      });
    function emitMountFight() {
      slotView.set(record.skills);
      bus.emit("mount:fight", {
        id: record.id,
        horseId: record.horseId,
        grade: record.grade,
        skills: record.skills,
      });
    }
    if (typeof fetch == "function") {
      aiv(DATA_MOUNTFIGHT_JSON)
        .then((result) => {
          data.models = result.models || {};
          for (let skill of result.skills || []) {
            data.skills.set(skill.id, {
              ...skill,
              e0File: V1(skill.e0),
              e1File: V1(skill.e1),
              e2File: V1(skill.e2),
            });
          }
          al8.nextScan = 0;
          emitMountFight();
        })
        .catch((error) =>
          akc.warn(
            "mountfight",
            "không nạp được " + DATA_MOUNTFIGHT_JSON + ", thú xuất chiến không được vẽ:",
            error && error.message,
          ),
        );
    }
    game.mountFight = {
      id: () => record.id,
      slotSkill: (index) => (slotView.slots[index] ? slotView.slots[index].skillId : 0),
      skillIcon: (skill) => {
        let skill2 = data.skills.get(skill);
        return skill2 && skill2.icon > 0 ? skill2.icon : 0;
      },
      skillCd: (skill) => slotView.cds.get(skill),
      isAttack: (skill) => {
        let skill2 = data.skills.get(skill);
        return !!skill2 && skill2.shortType !== 1;
      },
      mainSkill: () => slotView.mainSkill,
      useSlot: (slot) => slotView.use(slot),
      autoSkills() {
        let list = [];
        for (let skill of record.skills) {
          let skill2 = data.skills.get(skill.id);
          if (skill2 && skill2.useway === 1 && !set8.has(skill.id)) {
            list.push({ id: skill.id, name: skill2.name });
          }
        }
        return list;
      },
      use: (ale) => slotView.use(ale),
      petChar: (id) => {
        let pet = al8.petOf(id);
        return pet ? pet.char : null;
      },
    };
    socket.on(VALUE_2090, (reader) => {
      let id = reader.i32(),
        horseId = reader.i32(),
        grade = reader.u16(),
        skills = [];
      for (let alj = reader.u8(); alj > 0 && !reader.bad; alj--) {
        skills.push({ id: reader.i32(), left: reader.u32(), total: reader.u32() });
      }
      if (!reader.bad) {
        record.id = id;
        record.horseId = horseId;
        record.grade = grade;
        record.skills = skills;
        emitMountFight();
      }
    });
    socket.on(VALUE_2093, (reader) => {
      let alf = reader.i32(),
        alg = reader.u32(),
        max = reader.u32();
      if (!reader.bad) {
        slotView.setCd(alf, alg, max);
      }
    });
    socket.on(VALUE_2091, (reader) => {
      let alf = reader.u32(),
        engaged = reader.u32(),
        x = reader.i16(),
        y = reader.i16(),
        alj = reader.u16();
      if (!reader.bad) {
        al8.onGo(alf, engaged, x, y, alj, game.nowMs);
      }
    });
    socket.on(VALUE_2092, (reader) => {
      let alf = reader.u32(),
        alg = reader.i32(),
        alh = reader.u32();
      reader.u16();
      let x = reader.i16(),
        y = reader.i16();
      if (!reader.bad) {
        al8.onCast(alf, alg, alh, x, y, game.nowMs);
      }
    });
    socket.on(VALUE_2094, (reader) => {
      let alf = reader.u32(),
        alg = reader.i32();
      if (!reader.bad) {
        al8.onName(alf, alg, game.nowMs);
      }
    });
    socket.on(VALUE_2095, (reader) => {
      let alf = reader.u32(),
        grade = reader.u16();
      if (!reader.bad) {
        record.grade = grade;
        al8.onLevel(alf, game.nowMs);
      }
    });
    bus.on("entity:look", () => {
      al8.nextScan = 0;
    });
    bus.on("combat:hit", (payload) => {
      if (payload.skillId >= 54000 && payload.skillId < 56000) {
        al8.onHit(payload.skillId, payload.targetId, game.nowMs);
      }
    });
    scene.hooks.update.push(function (ale, alf) {
      al8.update(ale, alf);
      slotView.tick(ale);
    });
    scene.hooks.drawGround.push(function () {
      al8.insertVisible();
    });
    scene.hooks.drawOver.push(function (ale, startAt) {
      al8.drawOver(ale, startAt);
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 1) {
        al8.clear();
      }
    });
    for (let index = 0; index < VALUE_56; index++) {
      al1.onKey("Ctrl+Digit" + (index + 1), () => slotView.use(index));
    }
  },
});
function buildAddreq(al1, al2) {
  let win = buildWin4("sx-addreq", LABELS120["AddFriendPanel#添加好友"], () => alh()),
    addreqArtElement = ahD("div", "sx-addreq-art"),
    addreqHeadElement = ahD("img", "sx-addreq-head");
  addreqHeadElement.alt = "";
  addreqHeadElement.draggable = false;
  let addreqLabelsElement = ahD(
      "div",
      "sx-addreq-labels",
      lV(LABELS120["AddFriendPanel#昵称帮派"]),
    ),
    addreqNameElement = ahD("span", "sx-addreq-name"),
    addreqLevelElement = ahD("span", "sx-addreq-level"),
    addreqGuildElement = ahD("span", "sx-addreq-guild"),
    addreqPartyElement = ahD("span", "sx-addreq-party"),
    addreqTipElement = ahD("div", "sx-addreq-tip"),
    btn2Element = ahE(
      "sx-btn2 sx-frame sx-addreq-look",
      LABELS120["AddFriendPanel#查看资料"],
      () => {
        if (alf) {
          al1.bus.emit("look:open", { id: alf.id });
        }
      },
    ),
    btn2Element2 = ahE(
      "sx-btn2 sx-frame sx-addreq-add",
      LABELS120["AddFriendPanel#添加好友"],
      () => {
        if (alf && !btn2Element2.disabled) {
          let alm = alf;
          alg();
          al2.answer(alm, true);
        }
      },
    ),
    btn2Element3 = ahE("sx-btn2 sx-frame sx-addreq-cancel", LABELS120["取消"], () => alh());
  win.body.append(
    addreqArtElement,
    addreqHeadElement,
    addreqLabelsElement,
    addreqNameElement,
    addreqLevelElement,
    addreqGuildElement,
    addreqPartyElement,
    addreqTipElement,
    btn2Element,
    btn2Element2,
    btn2Element3,
  );
  al1.ui.append(win.win);
  let alf = null;
  function alg() {
    win.win.classList.add("hidden");
    alf = null;
  }
  function alh() {
    let alm = alf;
    alg();
    if (alm) {
      al2.answer(alm, false);
    }
  }
  function buildDisabled(alm) {
    alf = alm;
    addreqHeadElement.src = alm.head > 0 ? getSrc4(alm.head) : "";
    addreqHeadElement.classList.toggle("hidden", !(alm.head > 0));
    addreqNameElement.textContent = alm.name;
    addreqLevelElement.textContent = "" + alm.level + LABELS120["级"];
    addreqGuildElement.textContent = alm.guild;
    addreqPartyElement.textContent = getTextContent20(alm.party);
    let aln = al2.isFriend(alm.id);
    btn2Element2.disabled = aln;
    btn2Element2.classList.toggle("is-disabled", aln);
    addreqTipElement.textContent = aln
      ? LABELS120["AddFriendPanel#您已经和该玩家"]
      : LABELS120["AddFriendPanel#该玩家已经将您加为好友"];
    if (!(
      aft.mo &&
      aft.mo({
        loai: "ket-ban",
        tieuDe: LABELS120["AddFriendPanel#添加好友"],
        ten: alm.name,
        anh: alm.head > 0 ? getSrc4(alm.head) : "",
        dong: [
          ["Tên", alm.name],
          [LABELS120["等级"], String(alm.level)],
          ["Bang", alm.guild],
          ["Môn phái", addreqPartyElement.textContent],
        ],
        loi: addreqTipElement.textContent,
        dongY: btn2Element2.textContent,
        huy: btn2Element3.textContent,
        xem: btn2Element.textContent,
        tatDongY: aln,
        onDongY: () => btn2Element2.click(),
        onHuy: () => alh(),
        onXem: () => btn2Element.click(),
      })
    )) {
      win.win.classList.remove("hidden");
      ajU(win.win);
      ak7(win.win);
    }
  }
  function buildIcotip(alm) {
    let node = ahE("sx-icotip sx-icotip-friend", "", (event) => {
      event.stopPropagation();
      node.remove();
      map.delete(alm.id);
      buildDisabled(map2.get(alm.id) || alm);
    });
    node.dataset.requestId = String(alm.id);
    map2.set(alm.id, alm);
    node.style.backgroundImage = 'url("' + ahJ + "\x22)";
    map.set(alm.id, node);
    buildTipsM(CENTER, node, al1.ui);
  }
  let map = new Map(),
    map2 = new Map();
  return {
    show(alm) {
      if (alf && alf.id === alm.id) {
        alf = alm;
        return;
      }
      let aln = map.get(alm.id);
      if (aln && aln.parentNode) {
        map2.set(alm.id, alm);
        return;
      }
      buildIcotip(alm);
    },
    visible: () => !win.win.classList.contains("hidden"),
    close: () => {
      alf = null;
      win.win.classList.add("hidden");
    },
    tips: () => map.size,
  };
}
function lV(al1) {
  return String(al1 || "").replace(/<[^>]*(>|$)/g, "");
}
function cl(textContent) {
  return String(textContent || "")
    .replace(/<br\s*\/?>/gi, "\x0a")
    .replace(/<[^>]*>/g, "")
    .replace(/\n+$/, "");
}
function getTextContent24(al1, ...al2) {
  return String(al1 || "").replace(/\$(\d)/g, (al3, al4) =>
    al2[Number(al4)] !== undefined ? String(al2[Number(al4)]) : al3,
  );
}
var VALUE_483 = 483;
var type = 5;
var type2 = 2;
function H6(id) {
  return id >= VALUE_12012 && id <= VALUE_12062;
}
function buildFlower(al1, al2 = {}) {
  let al3 = () => (al1.game && al1.game.items) || null,
    emitNotice = (text, type = 1) => al1.bus.emit("notice", { type: type, text: text }),
    al5 = buildTouch3()
      ? (al1.game.flowerM = {
          impl: null,
          pc: null,
          gan(impl) {
            this.impl = impl;
          },
        })
      : null,
    al6 = () => !!(al5 && al5.impl),
    win = buildWin4("sx-flower", LABELS120["赠送鲜花"], () => close()),
    flowerArtElement = ahD("div", "sx-flower-art"),
    flowerWhoElement = ahD("span", "sx-flower-who", LABELS120["LargessFlowerPanel#受赠人"]),
    flowerNameElement = ahD("span", "sx-flower-name"),
    flowerHintElement = ahD("span", "sx-flower-hint", LABELS120["LargessFlowerPanel#0"]),
    box = ahD("div", "sx-flower-box"),
    list = [];
  for (let index = 0; index < VALUE_627; index++) {
    let slot = buildSlot2("sx-flower-slot");
    slot.root.style.left = index * 40 + "px";
    slot.root.addEventListener("click", (event) => {
      event.stopPropagation();
      if (index < list2.length) {
        list2.splice(index, 1);
        buildDisabled();
      }
    });
    agO(slot.root);
    agN(slot.root, () => {
      let alA = al3(),
        inst = index < list2.length && alA && alA.store ? alA.store.slots.get(list2[index]) : null;
      return inst ? { id: inst.id, inst: inst } : null;
    });
    list.push(slot);
    box.append(slot.root);
  }
  let btn2Element = ahE(
      "sx-btn2 sx-frame sx-flower-pick",
      LABELS120["LargessFlowerPanel#选择花朵"],
      () => alo(),
    ),
    btn2Element2 = ahE("sx-btn2 sx-frame sx-flower-ok", LABELS120["LargessFlowerPanel#赠出"], () =>
      alp(),
    ),
    btn2Element3 = ahE(
      "sx-btn2 sx-frame sx-flower-cancel",
      LABELS120["LargessFlowerPanel#取消"],
      () => close(),
    );
  win.body.append(
    flowerArtElement,
    flowerWhoElement,
    flowerNameElement,
    flowerHintElement,
    box,
    btn2Element,
    btn2Element2,
    btn2Element3,
  );
  al1.ui.append(win.win);
  if (al5) {
    al5.pc = {
      box: box,
      pick: () => alo(),
      submit: () => alp(),
      huy: () => close(),
      dem: () => list2.length,
    };
  }
  let alh = 0,
    list2 = [],
    alj = false,
    visible = () => (al6() ? al5.impl.isOpen() : !win.win.classList.contains("hidden"));
  function buildDisabled() {
    let alA = al3();
    for (let index = 0; index < VALUE_627; index++) {
      let alC = list2[index],
        slot = alC !== undefined && alA && alA.store ? alA.store.slots.get(alC) : null;
      buildFilled(list[index], slot ? alA.def(slot.id) : undefined, slot || null);
    }
    btn2Element2.disabled = list2.length === 0;
    btn2Element2.classList.toggle("is-disabled", list2.length === 0);
    if (al6()) {
      al5.impl.ve(list2.length);
    }
  }
  function buildFlowerAlert(alA) {
    let alB = al3(),
      slot = alB && alB.store ? alB.store.slots.get(alA) : null;
    if (slot) {
      if (!H6(slot.id)) {
        getBox({
          root: al1.ui,
          text: LABELS120["该道具不是玫瑰花，不能赠送！"],
          cls: "sx-flower-alert",
        });
        return;
      }
      if (list2.length >= VALUE_627) {
        getBox({
          root: al1.ui,
          text: LABELS120["玫瑰花已满，不能再添加了！"],
          cls: "sx-flower-alert",
        });
        return;
      }
      if (!list2.includes(alA)) {
        list2.push(alA);
        buildDisabled();
      }
    }
  }
  function aln() {
    if (alj) {
      alj = false;
      let alA = al3();
      if (alA && typeof alA.pickOnce == "function") {
        alA.pickOnce(null);
      }
    }
  }
  function alo() {
    let alA = al3();
    if (!(!alA || typeof alA.pickOnce != "function")) {
      alj = true;
      alA.pickOnce((alB) => {
        alj = false;
        buildFlowerAlert(alB);
        if (visible() && list2.length < VALUE_627) {
          alo();
        }
      });
    }
  }
  function alp() {
    if (list2.length === 0 || alh <= 0) {
      return;
    }
    let list = list2.slice(0, VALUE_627),
      id = alh;
    al1.socket.send(VALUE_399, (writer) => {
      writer.u32(id).u8(list.length);
      for (let page of list) {
        writer.u16(page);
      }
    });
    close();
  }
  function open(alA, alB) {
    if (alA > 0) {
      alw();
      alh = alA;
      list2 = [];
      flowerNameElement.textContent = String(alB || "");
      buildDisabled();
      if (al6()) {
        al5.impl.mo(String(alB || ""));
        al1.bus.emit("item:bag-open");
        return;
      }
      win.win.classList.remove("hidden");
      ajU(win.win);
      ak7(win.win);
      ajT(win.win, alr());
      al1.bus.emit("item:bag-open");
      als();
      ajU(win.win);
    }
  }
  function alr() {
    let alA = al3();
    return [alA && alA.bag && alA.bag.root, al2.friendWin].filter(Boolean);
  }
  function als() {
    let alA = al3(),
      root = alA && alA.bag && alA.bag.root,
      friendWin = al2.friendWin;
    if (!root || getTouch() || typeof window > "u") {
      return;
    }
    let alD = (root, alH, alI) => {
        root.style.transform = "none";
        root.style.right = "auto";
        root.style.left = Math.max(0, Math.min(alH, window.innerWidth - 60)) + "px";
        root.style.top = Math.max(0, Math.min(alI, window.innerHeight - 30)) + "px";
      },
      rect = root.getBoundingClientRect(),
      alF = Math.round(window.innerWidth / 2);
    if (friendWin && !friendWin.classList.contains("hidden")) {
      let rect2 = friendWin.getBoundingClientRect(),
        alH = Math.max(
          0,
          Math.min(
            alF - Math.round(rect2.width),
            window.innerWidth - Math.round(rect2.width) - Math.round(rect.width),
          ),
        ),
        alI = Math.round(window.innerHeight / 2 - rect2.height / 2);
      alD(friendWin, alH, alI);
      alD(root, alH + Math.round(rect2.width), alI);
    } else {
      alD(root, alF, Math.round(window.innerHeight / 2 - VALUE_483 / 2));
    }
  }
  function close() {
    aln();
    list2 = [];
    ajT(win.win, null);
    win.win.classList.add("hidden");
    if (al6()) {
      al5.impl.an();
    }
  }
  let alv = false;
  function alw() {
    let alA = al3();
    if (!(alv || !alA || typeof alA.onChange != "function")) {
      alv = true;
      alA.onChange(() => {
        if (!visible() || list2.length === 0) {
          return;
        }
        let alB = al3(),
          list = list2.filter((item) => {
            let slot = alB && alB.store ? alB.store.slots.get(item) : null;
            return slot && H6(slot.id);
          });
        if (list.length !== list2.length) {
          list2 = list;
        }
        buildDisabled();
      });
    }
  }
  function buildIcotip(alA) {
    let node = ahE("sx-icotip", "", (event) => {
      event.stopPropagation();
      node.remove();
      alA();
    });
    node.style.backgroundImage = 'url("' + ahJ + "\x22)";
    buildTipsM(RIGHT, node, al1.ui);
  }
  al1.socket.on(VALUE_4132, (reader) => {
    let dir = reader.u8(),
      id = reader.u32(),
      name = reader.str(),
      count = reader.u16(),
      favor = reader.i32(),
      spouse = reader.u8() === 1;
    if (!reader.bad) {
      if (dir === VALUE_1109) {
        let textContent = spouse
          ? getTextContent24(
              LABELS120["Friend_MsgReceivedProxy#您收到了来自TA的玫瑰花"],
              count,
              favor,
            )
          : getTextContent24(
              LABELS120["Friend_MsgReceivedProxy#您收到了来自玩家的玫瑰花"],
              name,
              count,
              favor,
            );
        buildIcotip(() => emitNotice(textContent, type2));
      } else {
        let textContent = getTextContent24(
          LABELS120["Friend_MsgReceivedProxy#成功赠出玫瑰花"],
          count,
          name,
          favor,
        );
        buildIcotip(() => emitNotice(textContent, type));
      }
      al1.bus.emit("social:flower", {
        dir: dir,
        id: id,
        name: name,
        count: count,
        favor: favor,
        spouse: spouse,
      });
    }
  });
  return {
    open: open,
    close: close,
    visible: visible,
    tips: () => document.querySelectorAll(".sx-icotip").length,
  };
}
export { buildAddreq, buildFlower, cl, getTextContent24 };
