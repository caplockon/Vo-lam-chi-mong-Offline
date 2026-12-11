import "./052-build-btn.js";
import {
  m as BANG_HOI,
  r as M,
  s as N,
  t as O,
  u as P,
  v as Q,
  w as BAN_DO_NAY_CAM_PK,
  x as S,
  y as getNameStyle,
  z as U,
} from "../game/network-and-world.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  e as afj,
  h as readRecord179,
  i as writeRecord2,
  j as FriendSearch,
} from "../social/friend-search.js";
import { b as afu } from "../social/friend-panels.js";
import { a as LABELS120 } from "../social/friend-labels.js";
import { a as ahD, b as ahE, g as buildWin4 } from "../chat/chat-window-frame.js";
import { c as getSrc5 } from "../hud/hud-frame.js";
import { h as aiC } from "../core/hotkeys-and-open-events.js";
import { t as kind5 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { h as getVeil, i as ajL } from "../ui-kit/alert-dialog.js";
import {
  a as ajM,
  b as getTransform,
  g as ajS,
  i as ajU,
  v as ak7,
} from "../ui-kit/window-placement.js";
import { x as getSrc8 } from "../core/environment.js";
import { cl, getTextContent24 } from "./026-build-flower.js";
import { buildBtn8, getGuide2, getPkfGuide, src21, src22 } from "./052-build-btn.js";
var LABELS23 = [
  "Trước cấp 30 được hồi sinh miễn phí.",
  "Sau cấp 30 dùng hoa hồng để hồi sinh.",
  "Bạn muốn hồi sinh tại chỗ không?",
];
var GIAY_TU_DONG_VE_THANH_HOI_SINH = " giây tự động về thành hồi sinh.";
var BAN_CO_MUON_HOI_SINH_HAY_KHONG = "Bạn có muốn Hồi Sinh hay không ?";
var KHONG = "Không";
var cZ =
  "Ở trường đấu Đại Hội Tỷ Võ, dùng Thiên Sơn Tuyết Liên để hồi sinh tại chỗ. Bây giờ muốn hồi sinh?";
var ROI_CHIEN_TRUONG = "Rời chiến trường";
var GIAY_TU_DONG_ROI_CHIEN_TRUONG = " giây tự động rời chiến trường.";
var src23 = getSrc8("/res/data/ico_big/ico5419.png");
function _a(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function Fx(className, textContent, al3) {
  let al4 = _a("button", className, textContent);
  al4.type = "button";
  al4.addEventListener("click", () => {
    al4.blur();
    al3();
  });
  return al4;
}
function buildRevive(al1, al2) {
  let win = _a("div", "pk-revive hidden"),
    rvTitleElement = _a("div", "pk-rv-title pk-frame"),
    rvCloseElement = Fx("pk-rv-close", "", () => close());
  rvCloseElement.setAttribute("aria-label", "Đóng");
  rvTitleElement.append(_a("span", "pk-rv-caption", "Hồi sinh"), rvCloseElement);
  let rvBodyElement = _a("div", "pk-rv-body pk-frame"),
    rvItemElement = _a("img", "pk-rv-item");
  rvItemElement.alt = "";
  rvItemElement.draggable = false;
  rvItemElement.src = src21;
  let rvTextElement = _a("div", "pk-rv-text");
  function al9(flag, flag2) {
    rvTextElement.textContent = "";
    for (let textContent of flag2 ? [cZ] : flag ? [BAN_CO_MUON_HOI_SINH_HAY_KHONG] : LABELS23) {
      rvTextElement.append(_a("div", "", textContent));
    }
  }
  al9(false);
  let tip = _a("div", "pk-rv-tip", ""),
    hereBtn = Fx("pk-rv-btn pk-rv-here pk-frame", "Hồi sinh", () => alj(0)),
    townBtn = Fx("pk-rv-btn pk-rv-town pk-frame", "Về thành", () => alj(1));
  rvBodyElement.append(
    rvItemElement,
    rvTextElement,
    _a("div", "pk-rv-line"),
    tip,
    hereBtn,
    townBtn,
  );
  win.append(rvTitleElement, rvBodyElement);
  let veil = getVeil(al1, win);
  veil.classList.add("rv-veil");
  ajL(() => !win.classList.contains("hidden"));
  let ale = 0,
    timer = 0,
    giayTuDongRoiChienTruong = GIAY_TU_DONG_VE_THANH_HOI_SINH;
  function alh() {
    if (timer) {
      clearInterval(timer);
      timer = 0;
    }
  }
  function close() {
    alh();
    win.classList.add("hidden");
    veil.classList.add("hidden");
  }
  function alj(alm) {
    close();
    al2(alm);
  }
  function show(alm) {
    alh();
    let flag = !!alm.cisha,
      flag2 = !!alm.tyvo;
    al9(flag, flag2);
    rvItemElement.src = flag2 ? src23 : flag ? src22 : src21;
    townBtn.textContent = flag2 ? ROI_CHIEN_TRUONG : flag ? KHONG : "Về thành";
    win.classList.toggle("is-cisha", flag || flag2);
    giayTuDongRoiChienTruong = flag2
      ? GIAY_TU_DONG_ROI_CHIEN_TRUONG
      : GIAY_TU_DONG_VE_THANH_HOI_SINH;
    ale = Math.max(0, Math.min(255, alm.secs | 0));
    tip.textContent = ale + giayTuDongRoiChienTruong;
    rvItemElement.classList.toggle("is-off", !(alm.roses > 0));
    let alp = alm.roses > 0 || !!alm.free;
    hereBtn.disabled = !alp;
    hereBtn.classList.toggle("is-off", !alp);
    veil.classList.remove("hidden");
    win.classList.remove("hidden");
    timer = setInterval(() => {
      ale--;
      if (ale <= 0) {
        close();
        return;
      }
      tip.textContent = ale + giayTuDongRoiChienTruong;
    }, 1000);
  }
  let record = null;
  rvTitleElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target === rvCloseElement) {
      return;
    }
    let rect = win.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      win.style.transform = getTransform(ajM(win));
      win.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      win.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
  return {
    show: show,
    close: close,
    isOpen: () => !win.classList.contains("hidden"),
    win: win,
    hereBtn: hereBtn,
    townBtn: townBtn,
    tip: tip,
  };
}
function buildSnoop(al1) {
  let win = buildWin4("sx-snoop", LABELS120["打探玩家"], () => close()),
    snoopArtElement = ahD("div", "sx-snoop-art"),
    snoopHeadElement = ahD("img", "sx-snoop-head hidden");
  snoopHeadElement.alt = "";
  snoopHeadElement.draggable = false;
  let snoopIntroElement = ahD(
      "div",
      "sx-snoop-intro",
      LABELS120["SnoopEnemyPanel#打探玩家当前所在"],
    ),
    snoopLabelsElement = ahD("div", "sx-snoop-labels", LABELS120["SnoopEnemyPanel#玩家所在坐标"]),
    snoopNameElement = ahD("span", "sx-snoop-name"),
    snoopLevelElement = ahD("span", "sx-snoop-level"),
    snoopMapElement = ahD("span", "sx-snoop-map"),
    snoopPointElement = ahD("span", "sx-snoop-point"),
    snoopWhyElement = ahD("div", "sx-snoop-why"),
    btn2Element = ahE("sx-btn2 sx-frame sx-snoop-ok", LABELS120["SnoopEnemyPanel#打探"], () => {
      if (id > 0) {
        al1.socket.send(808, (writer) => writer.u32(id));
      }
    }),
    btn2Element2 = ahE("sx-btn2 sx-frame sx-snoop-cancel", LABELS120["取消"], () => close());
  win.body.append(
    snoopArtElement,
    snoopHeadElement,
    snoopIntroElement,
    snoopLabelsElement,
    snoopNameElement,
    snoopLevelElement,
    snoopMapElement,
    snoopPointElement,
    snoopWhyElement,
    btn2Element,
    btn2Element2,
  );
  al1.ui.append(win.win);
  let id = 0,
    touch = buildTouch3(),
    alg = false,
    record = {
      get id() {
        return id;
      },
      get ten() {
        return snoopNameElement.textContent;
      },
      get cap() {
        return snoopLevelElement.textContent;
      },
      get banDo() {
        return snoopMapElement.textContent;
      },
      get toaDo() {
        return snoopPointElement.textContent;
      },
      get lyDo() {
        return snoopWhyElement.textContent;
      },
      get anh() {
        return snoopHeadElement.classList.contains("hidden")
          ? ""
          : snoopHeadElement.getAttribute("src") || "";
      },
      thamDo: () => btn2Element.click(),
      dong: () => close(),
    },
    ali = () => {
      if (alg && afu.doTim) {
        afu.doTim.ve(record);
      }
    };
  function alj() {
    snoopWhyElement.textContent = "";
    snoopMapElement.textContent = "";
    snoopPointElement.textContent = "";
    snoopLevelElement.textContent = "";
  }
  function emitUiPlayerHead(id) {
    snoopHeadElement.classList.add("hidden");
    snoopHeadElement.removeAttribute("src");
    id2 = 0;
    let scene = al1.scene;
    if (scene && scene.chars && scene.chars.get(id)) {
      id2 = id;
      al1.bus.emit("ui:player-head", { id: id });
    }
  }
  let id2 = 0;
  al1.bus.on("player:head", (payload) => {
    let src = payload && payload.id === id2 && id2 === id ? getSrc5(payload.head) : "";
    if (src) {
      snoopHeadElement.src = src;
      snoopHeadElement.classList.remove("hidden");
      ali();
    }
  });
  function open(id2, alp) {
    ajS(win.win, al1.ui.querySelector(".sx-friends"));
    id = id2;
    alj();
    emitUiPlayerHead(id2);
    snoopNameElement.textContent = String(alp || "");
    if (touch && afu.doTim) {
      alg = true;
      afu.doTim.mo(record);
      return;
    }
    win.win.classList.remove("hidden");
    ajU(win.win);
    ak7(win.win);
  }
  function close() {
    win.win.classList.add("hidden");
    if (alg && afu.doTim) {
      alg = false;
      afu.doTim.dong();
    }
  }
  al1.socket.on(809, (reader) => {
    let alp = reader.u32(),
      alq = reader.u8() === 1,
      record;
    if (alq) {
      record = { lv: reader.u16(), map: reader.str(), x: reader.u16(), y: reader.u16() };
    } else {
      record = { reason: reader.str() };
    }
    if (!(reader.bad || alp !== id)) {
      if (alq) {
        snoopMapElement.textContent = record.map;
        snoopPointElement.textContent = "x=" + record.x + "  y=" + record.y;
        snoopLevelElement.textContent = "[" + record.lv + "]";
        snoopWhyElement.textContent = "";
      } else {
        snoopMapElement.textContent = LABELS120["Friend_MsgReceivedProxy#未知"];
        snoopPointElement.textContent = LABELS120["Friend_MsgReceivedProxy#未知坐标"];
        snoopLevelElement.textContent = "[0]";
        snoopWhyElement.textContent = getTextContent24(
          LABELS120["Friend_MsgReceivedProxy#打探失败"],
          record.reason,
        );
      }
      ali();
    }
  });
  al1.bus.on("social:friends-closed", close);
  return { open: open, close: close, visible: () => alg || !win.win.classList.contains("hidden") };
}
var channel = 5;
var VALUE_10004 = 1000;
var EID24752 = "eid2475";
var THOI_GIAN_HOI_SINH = "Thời gian hồi sinh: ";
function readRecord192(reader) {
  return {
    id: reader.u32(),
    name: reader.str(),
    hate: reader.i32(),
    level: reader.u16(),
    online: reader.u8() === 1,
  };
}
a97({
  name: "pk",
  init(al1) {
    al1.addStyle("css/pk.css");
    let { game, scene, socket, bus } = al1,
      record = { mode: 0, locked: false, team: new Set(), guildTag: "", guildTags: undefined },
      al7 = (target) =>
        !!(
          target &&
          target.kind === kind5 &&
          !target.isSelf &&
          !target.dead &&
          game.pkExempt &&
          game.pkExempt(target)
        ),
      btn = buildBtn8(al1.ui, (alo) => socket.send(800, (writer) => writer.u8(alo)));
    socket.on(810, (reader) => {
      let mode = reader.u8(),
        locked = reader.u8() === 1;
      if (reader.bad) {
        return;
      }
      record.mode = mode;
      record.locked = locked;
      btn.setMode(mode, locked);
      bus.emit("pk:mode", { mode: mode, locked: locked });
      let target = scene.target;
      if (
        target &&
        target.kind === kind5 &&
        game.autoAttack &&
        !O(record, target) &&
        !al7(target)
      ) {
        game.autoAttack = false;
        game.pursueId = 0;
      }
    });
    al1.onKey("Escape", () => btn.close());
    let al9 = (target) => {
        let store = game.buffBar ? game.buffBar.store : null,
          alq = store && typeof store.holder == "function" ? store.holder(target.id) : undefined;
        return P(alq ? alq.list : undefined, record.guildTag !== "");
      },
      ala = (target) =>
        target && target.kind === kind5 && !al7(target) && S(scene.info, al9(target))
          ? BAN_DO_NAY_CAM_PK
          : "";
    game.pkBlockReason = ala;
    let flag = false,
      now = 0;
    bus.on("flag:hour", ({ open }) => {
      flag = !!open;
    });
    game.pkBlockPrelude = () => {
      let now2 = Date.now();
      if (!(!flag || record.guildTag !== "" || now2 - now < VALUE_10004)) {
        now = now2;
        bus.emit("notice", { type: 1, text: Q });
      }
    };
    game.canHitPlayer = (target) => al7(target) || (O(record, target) && ala(target) === "");
    game.tabSkipPlayer = (target) =>
      record.mode === 1 ? M(record, target) : record.mode === 2 ? N(record, target) : false;
    bus.on("team:state", ({ members }) => {
      record.team = new Set(members || []);
    });
    bus.on("guild:self", ({ id, name }) => {
      record.guildTag = id ? BANG_HOI + name : "";
    });
    socket.on(812, (reader) => {
      let id = reader.u32();
      if (
        !reader.bad &&
        (game.pursueId === id || (scene.target !== null && scene.target.id === id))
      ) {
        game.autoAttack = false;
        game.pursueId = 0;
      }
      if (!reader.bad) {
        bus.emit("pk:refuse", { id: id });
      }
    });
    socket.on(811, (reader) => {
      let alp = reader.u8();
      reader.u32();
      let name = reader.str();
      if (!reader.bad) {
        if (alp === 1) {
          bus.emit("chat", {
            channel: channel,
            id: 0,
            name: "",
            text: "Bạn tấn công [ " + name + "\x20]",
          });
        } else {
          if (alp === 2) {
            bus.emit("chat", {
              channel: channel,
              id: 0,
              name: "",
              text: "Bạn bị [ " + name + " ] tấn công",
            });
            bus.emit("pk:attacked", { name: name });
          }
        }
      }
    });
    scene.hooks.update.push(function () {
      record.guildTags = scene.guildTags;
      let visible = scene.visible,
        target = scene.target;
      for (let index = 0; index < visible.length; index++) {
        let target2 = visible[index];
        if (target2.kind === kind5 && !target2.isSelf) {
          target2.nameStyle = getNameStyle(record, target2, target2 === target);
        }
      }
    });
    game.reviveUi = true;
    let revive = buildRevive(al1.ui, (alo) => socket.send(801, (writer) => writer.u8(alo)));
    socket.on(813, (reader) => {
      reader.u8();
      reader.u32();
      reader.str();
      let record = {
          secs: reader.u8(),
          roses: reader.u16(),
          free: reader.u8() === 1,
          cisha: false,
          tyvo: false,
        },
        alq = 0;
      if (reader.left > 0) {
        alq = reader.u8();
        record.cisha = alq === 1;
        record.tyvo = alq === 3;
      }
      if (!reader.bad && alq === 2) {
        revive.close();
      } else {
        if (!reader.bad) {
          btn.close();
          revive.show(record);
        }
      }
    });
    bus.on("self:revive", () => revive.close());
    let list = [];
    socket.on(814, (reader) => {
      let id = reader.u32(),
        left = reader.u8();
      if (!reader.bad) {
        if (game.self && id === game.self.id) {
          revive.close();
        }
        for (let alr = list.length - 1; alr >= 0; alr--) {
          if (list[alr].id === id) {
            list.splice(alr, 1);
          }
        }
        if (left > 0) {
          list.push({ id: id, left: left, nextAt: 0 });
        }
      }
    });
    let list2 = [],
      alg = al1.avatars.acquire("effect", EID24752, 30);
    socket.on(815, (reader) => {
      let id = reader.u32();
      if (!reader.bad && scene.chars.has(id) && list2.length < 32) {
        list2.push({ id: id, at: game.nowMs });
      }
    });
    scene.hooks.update.push(function (nowMs) {
      for (let alp = list.length - 1; alp >= 0; alp--) {
        let alq = list[alp],
          char = scene.chars.get(alq.id);
        if (!char || !char.dead || alq.left <= 0) {
          list.splice(alp, 1);
        } else {
          if (nowMs >= alq.nextAt) {
            scene.float(char, THOI_GIAN_HOI_SINH + alq.left, "revive", nowMs);
            alq.left--;
            alq.nextAt = nowMs + 1000;
          }
        }
      }
    });
    scene.hooks.drawOver.push(function (alo, alp) {
      if (list2.length === 0) {
        return;
      }
      let alq = alg.status("stand");
      for (let alr = list2.length - 1; alr >= 0; alr--) {
        let als = list2[alr],
          char = scene.chars.get(als.id),
          alv = alq ? Math.floor((alp - als.at) / Math.max(alq.time, 16)) : 0;
        if (!char || (alq ? alv >= alq.frames : alp - als.at > 3000)) {
          list2.splice(alr, 1);
          continue;
        }
        if (!alq) {
          continue;
        }
        let alw = alg.frame("stand", 0, alv);
        if (alw && alw.tex) {
          alo.draw(
            alw.tex,
            alw.sx,
            alw.sy,
            alw.w,
            alw.h,
            Math.round(char.px) - alw.tx,
            Math.round(char.py - (char.lift || 0)) - alw.ty,
            alw.w,
            alw.h,
            1,
            false,
            0,
            16777215,
          );
        }
      }
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        list.length = 0;
        list2.length = 0;
        revive.close();
        btn.close();
      }
    });
    let list3 = new FriendSearch({
        send: (alo, alp, page, alr, trim) =>
          socket.send(804, (writer) => writeRecord2(writer, alo, alp, page, alr, trim)),
        noMatch: () => al1.bus.emit("notice", { type: 1, text: afj }),
      }),
      map = new Map(),
      snoop = buildSnoop(al1);
    al1.onKey("Escape", () => snoop.close());
    let record2 = {
      label: LABELS120["仇人"],
      order: 1,
      head: [LABELS120["EnemyCanvas#仇人名称"], LABELS120["EnemyCanvas#仇恨度"]],
      note: LABELS120["EnemyCanvas#系统自动记录PK"],
      open: () => list3.refresh(),
      list: list3,
      row: (alo) => ({
        id: alo.id,
        name: alo.name,
        right: String(alo.hate),
        off: !alo.online,
        title: U(alo.name, alo.hate),
        valueTip: all(alo),
        menu: emitSocialNameMenu(alo),
      }),
      rows: () => [],
      refresh: null,
      confirm: null,
    };
    function all(alo) {
      let textContent = "";
      if (alo.hate < 0) {
        textContent = getTextContent24(LABELS120["EnemyCanvas#0"], alo.name, Math.abs(alo.hate));
      } else {
        if (alo.hate > 0) {
          textContent = getTextContent24(LABELS120["EnemyCanvas#1"], alo.name, alo.hate);
        }
      }
      return cl(LABELS120["EnemyCanvas#2"] + textContent);
    }
    function emitSocialNameMenu(alo) {
      let items = [],
        items2 = [];
      bus.emit("social:name-menu", { id: alo.id, name: alo.name, items: items2, source: "enemy" });
      let item = items2.find((item) => item && item.label === "Xem tin");
      if (item) {
        items.push(item);
      }
      if (alo.online) {
        items.push({ label: LABELS120["打探"], run: () => snoop.open(alo.id, alo.name) });
      }
      let run = () => socket.send(803, (writer) => writer.u32(alo.id));
      items.push({
        label: LABELS120["删除"],
        run: () => {
          if (!record2.confirm) {
            run();
            return;
          }
          record2.confirm({
            text: cl(
              getTextContent24(LABELS120["Friend_Mediator#相逢一笑泯恩仇"], "#ff0000", alo.name),
            ),
            buttons: [
              { label: LABELS120["是"], run: run },
              { label: LABELS120["否"], run: () => {} },
            ],
          });
        },
      });
      return items;
    }
    let aln = () => record2.refresh && record2.refresh();
    socket.on(816, (reader) => {
      let records = [];
      for (let alq = reader.u8(); alq > 0 && !reader.bad; alq--) {
        records.push(readRecord192(reader));
      }
      if (!reader.bad) {
        map.clear();
        for (let record of records) {
          map.set(record.id, record.hate);
        }
      }
    });
    socket.on(805, (reader) => {
      let record = readRecord179(reader),
        records = [];
      for (let count = record.count; count > 0 && !reader.bad; count--) {
        records.push(readRecord192(reader));
      }
      if (!reader.bad) {
        for (let record of records) {
          map.set(record.id, record.hate);
        }
        if (list3.apply(record, records)) {
          aln();
        }
      }
    });
    socket.on(817, (reader) => {
      let record = readRecord192(reader);
      if (!reader.bad) {
        map.set(record.id, record.hate);
        list3.upsert(record);
        aln();
      }
    });
    socket.on(818, (reader) => {
      let alp = reader.u32();
      if (!reader.bad) {
        map.delete(alp);
        list3.remove(alp);
        aln();
      }
    });
    bus.emit("social:add-tab", record2);
    game.pk = {
      mode: () => record.mode,
      locked: () => record.locked === true,
      setMode: (mode) => socket.send(800, (writer) => writer.u8(mode)),
      sameTeam: (char) => M(record, char),
      sameGuild: (char) => N(record, char),
      hasTeam: () => record.team.size > 1,
      hasGuild: () => record.guildTag !== "",
      hate: (id) => map.get(id) || 0,
      askEnemies: () => {
        if (!aiC()) {
          socket.send(802);
        }
      },
      blockReason: ala,
    };
    game.pk.guide = getGuide2(al1, () => record);
    game.pk.pkfGuide = getPkfGuide(al1);
  },
});
