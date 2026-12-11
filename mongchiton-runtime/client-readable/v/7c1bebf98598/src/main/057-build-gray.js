import "./056-xem-am-khi-cua-ta.js";
import { I as q } from "../game/network-and-world.js";
import {
  E as PageView4,
  H as PageView5,
  K as PageView6,
  L as LABELS65,
} from "../equipment/weapon-systems.js";
import {
  c as getRoot2,
  d as a7q,
  e as buildText3,
  g as buildImg,
  i as getWoundFrame,
  j as buildLine,
  k as getClaim2,
  l as buildIbtn,
  m as getBar2,
  p as a7C,
  r as getSlot,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS99 } from "../character/player-menu.js";
import { a as a93, c as a94 } from "../character/other-player-pages.js";
import { e as NUMBERS93 } from "../ui-kit/hover-tip.js";
import { i as ajU, o as ak0 } from "../ui-kit/window-placement.js";
import { C as akb } from "../ui-kit/art-cache.js";
function LF(slots, id) {
  let slots2 = Array.isArray(slots) ? slots : [],
    index = slots2.findIndex((slot) => slot && slot.item === id && slot.count > 0);
  if (index >= 0) {
    return index + 1;
  }
  let al5 = [0, 1].find(
    (item) => !slots2[item] || !(slots2[item].item > 0) || !(slots2[item].count > 0),
  );
  return al5 === undefined ? 1 : al5 + 1;
}
function buildHost2(env, store) {
  let al3 = () => {},
    al4 = LABELS65,
    buildHost = (key, page, label, level, pageView, alb, alc, low, denied) =>
      a93({
        key: key,
        page: page,
        tab: "weapon",
        label: label,
        level: level,
        low: low,
        denied: denied,
        host: "wp-host",
        create: () => {
          let record = {
              hidden: null,
              bow: null,
              xiao: null,
              bag: new Map(),
              attr: { level: 0, atk: 0, copper: 0 },
              features: { anqi: true, bow: true, xiao: true },
              zhenqi: -1,
              count: () => 0,
            },
            proxy = new Proxy(record, { get: (alj, alk) => (alk in alj ? alj[alk] : al3) }),
            env2 = Object.create(env, {
              store: { value: proxy },
              readOnly: { value: true },
              gm: { value: false },
              notice: { value: al3 },
            }),
            page = new pageView(env2);
          return {
            root: page.root,
            m: { page: page, env: env2 },
            show: (alj, alk) => {
              record.attr = { level: alk ? alk.level : 0, atk: 0, copper: 0 };
              alc(record, alj);
              page.onStore(alb, record[alb]);
            },
            clear: () => {
              record.hidden = record.bow = record.xiao = null;
              page.onStore("reset");
            },
            setActive: (active) => page.setActive(active),
          };
        },
      });
  buildHost(
    "anqi",
    NUMBERS93.Anqi,
    al4.anqi,
    14,
    PageView4,
    "hidden",
    (al6, al7) => {
      al6.hidden = {
        have: al7.id > 0,
        id: al7.id,
        progress: al7.progress,
        level: al7.level,
        levelMax: al7.levelMax,
        luck: 0,
        use: al7.use,
        attr: al7.attr,
        unsealed: al7.unsealed,
        nowKf: false,
        skill: 0,
        needUpgrade: false,
      };
      al6.attr.atk = al7.atk;
    },
    LABELS99["很抱歉，只有14级以上玩家才可以获得暗器"],
    al4.viewNone,
  );
  buildHost("bow", NUMBERS93.Bow, al4.bow, 60, PageView5, "bow", (al6, al7) => {
    al6.bow = {
      id: al7.id,
      use: al7.use,
      visible: false,
      lucky: 0,
      books: al7.books,
      slots: al7.slots,
    };
  });
  buildHost("xiao", NUMBERS93.Xiao, al4.xiao, 68, PageView6, "xiao", (al6, al7) => {
    al6.xiao = {
      id: al7.id,
      progress: al7.progress,
      luck: 0,
      use: al7.use,
      visible: false,
      state: 1,
      next: 0,
    };
  });
  store.onChange((al6, record) => {
    if (al6 === "hiddenView") {
      a94("anqi", record.roleId, record);
    } else {
      if (al6 === "bowView") {
        a94("bow", record.roleId, record);
      } else {
        if (al6 === "xiaoView") {
          a94("xiao", record.roleId, record);
        }
      }
    }
  });
}
var Bet = {
  panel_btn: { title: "title", body: "canvas_btn", head: 34, textY: 7 },
  sceondPanel: { title: "sceond_title", body: "second_canvas", head: 25, textY: 2 },
  sceondPanel_btn: { title: "sceond_title", body: "second_canvas_btn", head: 25, textY: 2 },
};
var VALUE_300010 = 3000;
function IF(body) {
  let style = body.style,
    match = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(
      String(style.borderImageSource || style.borderImage || style.backgroundImage || ""),
    );
  if (!match || typeof Image != "function") {
    return Promise.resolve();
  }
  let image = new Image();
  image.src = match[1];
  return typeof image.decode == "function"
    ? image.decode().catch(() => {})
    : new Promise((resolve) => {
        image.onload = image.onerror = () => resolve();
      });
}
var LABELS28 = Object.freeze({
  white: "dz-c-white",
  orange: "dz-c-orange",
  green: "dz-c-green",
  blue: "dz-c-blue",
  red: "dz-c-red",
  yellow: "dz-c-yellow",
  purple: "dz-c-purple",
});
function buildWindow4(root, al2) {
  let al3 = Bet[al2.kind],
    root2 = getRoot2("div", "mr-window dz-window hidden " + (al2.className || ""));
  root2.style.width = al2.w + "px";
  root2.style.height = al2.h + "px";
  if (!al2.child) {
    root2.style.left = "calc(50% - " + Math.round(al2.w / 2) + "px)";
    root2.style.top = "calc(50% - " + Math.round(al2.h / 2) + "px)";
  }
  let tip = a7q(getRoot2("div", "mr-window-head"), 0, 0, al2.w, al3.head),
    al6 = akb(tip, al3.title, { mode: "slice" }),
    root3 = getRoot2("div", "t-title mr-window-title", al2.title);
  root3.style.top = al3.textY + 2 + "px";
  tip.appendChild(root3);
  let body = a7q(getRoot2("div", "mr-window-body"), 0, al3.head - 1, al2.w, al2.h - al3.head + 1),
    al9 = akb(body, al3.body, { mode: "slice" });
  root2.append(body, tip);
  let ala = false,
    timer = 0,
    alc = () => {
      ala = true;
      clearTimeout(timer);
      root2.style.visibility = "";
    };
  Promise.all([al6, al9])
    .then(() => Promise.all([IF(tip), IF(body)]))
    .then(alc, alc);
  let record = {
    root: root2,
    body: body,
    get visible() {
      return !root2.classList.contains("hidden");
    },
    open() {
      a7C(root2, false);
      ajU(root2);
      if (!ala) {
        root2.style.visibility = "hidden";
        clearTimeout(timer);
        timer = setTimeout(alc, VALUE_300010);
      }
    },
    close() {
      if (record.visible) {
        a7C(root2, true);
        if (al2.onClose) {
          al2.onClose();
        }
      }
    },
  };
  if (al2.closeButton !== false) {
    let y = Math.floor((al3.head - 18) / 2),
      alf = a7q(
        buildIbtn({ skin: "closeButton" }, "Đóng", () => record.close()),
        al2.w - 19 - y,
        y,
        19,
        18,
      );
    alf.classList.add("dz-close");
    root2.appendChild(alf);
  }
  if (al2.drag !== false && !al2.child) {
    let record = null;
    tip.classList.add("dz-drag");
    tip.addEventListener("pointerdown", (event) => {
      if (event.button === 0) {
        let rect = root2.getBoundingClientRect();
        record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
      }
    });
    window.addEventListener("pointermove", (event) => {
      if (record) {
        root2.style.left =
          Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
        root2.style.top =
          Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
      }
    });
    window.addEventListener("pointerup", () => {
      record = null;
    });
  }
  root.appendChild(root2);
  return record;
}
function buildRich3(tipX, introY, al3, al4, al5 = {}) {
  let root = getRoot2("div", "dz-rich t-label " + al4);
  a7q(root, tipX + 2, introY + 2);
  if (al3 !== undefined) {
    root.style.width = al3 - 4 + "px";
    if (al5.wrap === false) {
      root.style.whiteSpace = "nowrap";
    }
  } else {
    root.style.whiteSpace = "nowrap";
  }
  function set(al8, al9) {
    let ala = q(al8, al9);
    root.replaceChildren();
    root.style.lineHeight = ala.leading > 0 ? "calc(var(--lh-12) + " + ala.leading + "px)" : "";
    if (al5.h !== undefined) {
      let alb = 15 + (ala.leading > 0 ? ala.leading : 0);
      root.style.height = Math.max(1, Math.floor((al5.h - 2 - 15) / alb) + 1) * alb + "px";
      root.style.overflow = "hidden";
    }
    ala.lines.forEach((line, index) => {
      if (index > 0) {
        root.appendChild(document.createElement("br"));
      }
      for (let ale of line) {
        if (ale.text !== "") {
          root.appendChild(getRoot2("span", ale.tone, ale.text));
        }
      }
    });
  }
  return { node: root, set: set };
}
function buildInput(x, y, w, maxLength) {
  let root = getRoot2("input", "dz-input t-label");
  root.type = "text";
  root.maxLength = maxLength;
  root.autocomplete = "off";
  root.spellcheck = false;
  a7q(root, x, y, w, 19);
  return root;
}
var id9102 = 9101;
var ID_9102 = 9102;
var id91022 = 9103;
var id91023 = 9115;
var max2 = 10000;
function buildGray(al1, record) {
  let al3 = record.t,
    item = (id9102) => (record.data.items && record.data.items[id9102]) || undefined,
    state = {
      zhenqi: 0,
      max: max2,
      soulCount: 1,
      times: 1,
      superSoulCount: 1,
      waitInject: false,
      waitExtract: false,
    };
  function al6(id9102) {
    let items = al1.game.items;
    return items && items.store ? items.store.countOf(id9102) : -1;
  }
  function al7(id9102) {
    let items = al1.game.items;
    if (!items || !items.store) {
      return;
    }
    let slot;
    for (let slot2 of items.store.slots.values()) {
      if (slot2.id === id9102 && (!slot || slot2.slot < slot.slot)) {
        slot = slot2;
      }
    }
    return slot;
  }
  function buildGray(extract, id9102, id91022, alq, slot) {
    let als = alq && al6(id91022) === 0;
    extract.dollSlot = slot.slot;
    extract.slot1.set(item(id9102), slot.count);
    extract.slot2.set(item(id91022), alq && !als ? 1 : 0);
    extract.slot2.root.classList.toggle("mr-gray", als);
    extract.start.disabled = false;
  }
  function al9(extract, id9102, id91022, alq) {
    let items = al1.game.items;
    if (!items || typeof items.pickOnce != "function" || !items.store) {
      let slot = al7(id9102);
      if (slot) {
        buildGray(extract, id9102, id91022, alq, slot);
      }
      return;
    }
    items.pickOnce((alu) => {
      let slot = items.store.slots.get(alu);
      if (slot && slot.id === id9102) {
        buildGray(extract, id9102, id91022, alq, slot);
      } else {
        record.notice(al3("ZhenqiDoll_Mediator#该道具不能被放入"), 22);
      }
    });
  }
  function buildDollPage(body, alo) {
    let root = a7q(getRoot2("div", "dz-doll-page"), 10, 22, 354, 245);
    root.append(getWoundFrame("box", 0, 0, 354, 210));
    if (alo.titleImg) {
      root.append(buildImg(alo.titleImg, 4, 5));
    }
    let intro = buildRich3(4, alo.introY, undefined, LABELS28.white);
    intro.set(alo.intro, alo.introArgs);
    root.append(intro.node, buildLine(2, 136, 350));
    let slot = getSlot(),
      slot2 = getSlot();
    root.append(a7q(slot.root, 20, 160), a7q(slot2.root, 100, 160));
    let img = buildImg("ui.kungfu.tree.line.light.7", alo.arrowX, alo.arrowY);
    img.classList.add(alo.arrowTurn < 0 ? "dz-turn-left" : "dz-turn-right");
    root.append(img);
    root.append(
      buildText3(alo.slotLabelX, 140, "mr-c-white", alo.slotLabel),
      buildText3(alo.qiLabelX, 140, "mr-c-white", alo.qiLabel),
    );
    let tip = buildRich3(alo.tipX, 158, undefined, alo.tipTone);
    root.append(tip.node);
    let bar = getBar2("ui.char.attribute.colorBar.bg", 109, 99, 5, 3);
    root.append(a7q(bar.root, 230, 142));
    let put = a7q(getClaim2("smallButton", alo.putLabel, alo.onPut), alo.putX, 140),
      claim2 = getClaim2("secondButton", alo.startLabel, alo.onStart);
    claim2.style.position = "absolute";
    claim2.style.top = "220px";
    claim2.classList.add("mr-center-x");
    claim2.disabled = true;
    root.append(put, claim2);
    body.append(root);
    return {
      root: root,
      slot1: slot,
      slot2: slot2,
      tip: tip,
      bar: bar,
      start: claim2,
      put: put,
      intro: intro,
      dollSlot: -1,
    };
  }
  let win = buildWindow4(al1.ui, {
      kind: "panel_btn",
      title: al3("#醍醐灌顶"),
      w: 374,
      h: 308,
      className: "dz-doll",
      onClose() {
        inject.slot1.set(undefined);
        inject.slot2.set(undefined);
        extract.slot1.set(undefined);
        extract.slot2.set(undefined);
        inject.dollSlot = -1;
        extract.dollSlot = -1;
      },
    }),
    tabsElement = a7q(getRoot2("div", "dz-tabs"), 10, 2);
  win.body.append(tabsElement);
  let claim2s = [];
  function buildTab(aln, onPut) {
    let claim2 = getClaim2("tabBarButton", aln, onPut);
    claim2.classList.add("dz-tab");
    tabsElement.append(claim2);
    claim2s.push(claim2);
    return claim2;
  }
  let inject = buildDollPage(win.body, {
      titleImg: "ui.zhenQiBaby.text.zqww",
      introY: 22,
      intro: "<textformat leading='1'>" + al3("ZhenQi_fullCanvas#充气娃娃") + "</textformat>",
      introArgs: [LABELS28.green, LABELS28.blue],
      arrowX: 65,
      arrowY: 190,
      arrowTurn: -1,
      slotLabelX: 97,
      slotLabel: al3("ZhenQi_fullCanvas#灌注后"),
      qiLabelX: 175,
      qiLabel: al3("#您拥有真气"),
      tipX: 145,
      tipTone: LABELS28.green,
      putX: 10,
      putLabel: al3("#放入娃娃"),
      startLabel: al3("ZhenQi_fullCanvas#开始灌注"),
      onPut: () => al9(inject, id9102, ID_9102, false),
      onStart() {
        state.waitInject = true;
        record.send(746, (writer) => writer.u8(1));
      },
    }),
    extract = buildDollPage(win.body, {
      titleImg: "ui.zhenQiBaby.text.gsjh",
      introY: 25,
      intro: "<textformat leading='1'>" + al3("ZhenQi_emptyCanvas#充气娃娃") + "</textformat>",
      introArgs: [LABELS28.green, LABELS28.blue],
      arrowX: 95,
      arrowY: 170,
      arrowTurn: 1,
      slotLabelX: 96,
      slotLabel: al3("ZhenQi_emptyCanvas#所需精魄"),
      qiLabelX: 175,
      qiLabel: al3("ZhenQi_emptyCanvas#您拥有真气"),
      tipX: 155,
      tipTone: LABELS28.green,
      putX: 10,
      putLabel: al3("ZhenQi_emptyCanvas#放入娃娃"),
      startLabel: al3("ZhenQi_emptyCanvas#开始提取"),
      onPut: () => al9(extract, ID_9102, id91022, true),
      onStart() {
        if (!(extract.dollSlot < 0)) {
          state.waitExtract = true;
          record.send(746, (writer) => writer.u8(2).i16(extract.dollSlot));
          win.close();
        }
      },
    });
  function buildDown(aln) {
    inject.root.classList.toggle("hidden", aln !== 0);
    extract.root.classList.toggle("hidden", aln !== 1);
    claim2s.forEach((claim2, index) => {
      claim2.classList.toggle("is-down", index === aln);
      claim2.classList.toggle("mr-dim", index !== aln);
    });
  }
  buildTab(al3("#真气灌注"), () => buildDown(0));
  buildTab(al3("#真气提取"), () => buildDown(1));
  buildDown(0);
  let sup = buildWindow4(al1.ui, {
    kind: "panel_btn",
    title: al3("#醍醐灌顶"),
    w: 374,
    h: 308,
    className: "dz-doll dz-doll-super",
    onClose() {
      extract2.slot1.set(undefined);
      extract2.slot2.set(undefined);
      extract2.dollSlot = -1;
    },
  });
  for (let aln of [win, sup]) {
    aln.root.style.left = "";
    aln.root.style.top = "";
  }
  let tabsElement2 = a7q(getRoot2("div", "dz-tabs"), 10, 2),
    claim2 = getClaim2("tabBarButton", al3("#真气提取"), () => {});
  claim2.classList.add("dz-tab", "is-down");
  tabsElement2.append(claim2);
  sup.body.append(tabsElement2);
  let extract2 = buildDollPage(sup.body, {
    titleImg: "",
    introY: 5,
    intro: "<textformat leading='4'>" + al3("SuperJingHunCanvas#超级古木精魄") + "</textformat>",
    introArgs: [LABELS28.orange, LABELS28.green, LABELS28.orange, LABELS28.blue, LABELS28.red],
    arrowX: 95,
    arrowY: 170,
    arrowTurn: 1,
    slotLabelX: 96,
    slotLabel: al3("#超级精魄"),
    qiLabelX: 155,
    qiLabel: al3("#您拥有真气"),
    tipX: 145,
    tipTone: LABELS28.purple,
    putX: 12,
    putLabel: al3("#放入娃娃"),
    startLabel: al3("#开始提取"),
    onPut: () => al9(extract2, ID_9102, id91023, true),
    onStart() {
      if (!(extract2.dollSlot < 0)) {
        state.waitExtract = true;
        record.send(746, (writer) => writer.u8(3).i16(extract2.dollSlot));
        sup.close();
      }
    },
  });
  extract2.tip.set(al3("SuperJingHunCanvas#在拥有充足的超级古树精魄时"), [LABELS28.yellow]);
  function alm() {
    let alo = state.zhenqi + "/" + max2;
    inject.bar.set(state.zhenqi, max2, alo);
    extract.bar.set(state.zhenqi, max2, alo);
    extract2.bar.set(state.zhenqi, max2, alo);
    inject.tip.set(
      al3(state.zhenqi < max2 ? "ZhenQi_fullCanvas#无法灌注" : "ZhenQi_fullCanvas#可以灌注"),
      [LABELS28.red],
    );
    extract.tip.set(al3("ZhenQi_emptyCanvas#本次提取需要消耗古树精魄1枚"), [
      LABELS28.red,
      state.soulCount,
      state.times,
    ]);
  }
  alm();
  al1.bus.on("zhenqi", ({ now, max }) => {
    let zhenqi = state.zhenqi;
    state.zhenqi = now;
    state.max = max;
    if (state.waitInject && zhenqi - now >= max2) {
      state.waitInject = false;
      ak0();
      win.close();
      sup.close();
      record.charge(() => {
        if (!win.visible) {
          alm();
          win.open();
        }
      });
      record.notice(al3("ZhenqiDoll_MsgReceivedProxy#恭喜您成功灌入真气"));
    } else {
      if (state.waitExtract && now > zhenqi) {
        state.waitExtract = false;
        record.charge();
      }
    }
    if (win.visible || sup.visible) {
      alm();
    }
  });
  return {
    win: win,
    sup: sup,
    state: state,
    pages: { inject: inject, extract: extract, super: extract2 },
    item: item,
    onDoll(record) {
      state.soulCount = record.soulCount;
      state.times = record.times;
      state.superSoulCount = record.superSoulCount;
      alm();
      if (record.tab === 1) {
        let slot = al7(id9102);
        if (slot) {
          buildGray(inject, id9102, ID_9102, false, slot);
        }
        buildDown(0);
        win.open();
      } else {
        if (record.tab === 2) {
          let items = al1.game.items,
            slot =
              record.slot >= 0 && items && items.store
                ? items.store.slots.get(record.slot)
                : undefined;
          if (slot && slot.id === ID_9102) {
            buildGray(extract, ID_9102, id91022, true, slot);
          }
          buildDown(1);
          win.open();
        } else {
          if (record.tab === 3) {
            sup.open();
          }
        }
      }
      for (let als of [inject, extract, extract2]) {
        als.start.disabled = false;
      }
    },
    request() {
      record.send(1003);
    },
    closeAll() {
      win.close();
      sup.close();
      state.waitInject = false;
      state.waitExtract = false;
    },
  };
}
export { LABELS28, LF, buildGray, buildHost2, buildInput, buildRich3, buildWindow4 };
