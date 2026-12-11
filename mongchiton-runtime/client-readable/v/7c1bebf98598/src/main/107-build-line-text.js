import "./106-window-view.js";
import { a as pn, b as pt } from "../guild/siege-tax.js";
import { a as a97 } from "../core/feature-registry.js";
import { b as abc } from "../guild/cannon-window.js";
import {
  a as PACKET66,
  b as PACKET67,
  c as VALUE_200372,
  d as VALUE_200024,
  e as VALUE_1680,
  f as VALUE_2211,
  g as VALUE_50021,
  h as VALUE_6009,
  i as VALUE_501,
  k as abm,
  l as VALUE_21000,
  m as MID10062,
  n as VALUE_366,
  o as readRecord146,
  p as readRecord147,
  q as readRecord148,
  r as readRecord149,
  s as readRecord150,
  t as readRecord151,
  u as readRecord152,
  v as readRecord153,
  w as readRecord154,
} from "../guild/cannon-packets.js";
import { p as TextureAtlas2 } from "../rendering/texture-atlas.js";
import { d as buildLord } from "../guild/siege-window.js";
import { a as LABELS110, b as SiegeLabels, c as adT, j as adU } from "../guild/siege-labels.js";
import { e as afD } from "../ui-kit/text-format.js";
import { m as ahT } from "../ui-kit/rich-text.js";
import { t as kind5, v as VALUE_374 } from "../core/core-packets.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { x as getSrc8 } from "../core/environment.js";
var BANGHUI_MSG_RECEIVED_PROXY = "Banghui_MsgReceivedProxy#";
var NUMBERS51 = Object.freeze({ tx: 131, ty: 15 });
var VALUE_226 = 2;
var VALUE_703 = 70;
var VALUE_150002 = 15000;
var VALUE_50012 = 500;
var src30 = getSrc8("/art/program526/skin/ui.tse/2113.png");
var src31 = getSrc8("/art/program526/skin/ui.tse/2117.png");
var f$ = Object.freeze({ bow: ["eid10162", "eid10163"], cannon: ["eid10165", "eid10164"] });
var VALUE_100010 = 1000;
var VALUE_1_44 = 1.4;
var VALUE_75 = 75;
var VALUE_2012 = 20;
var VALUE_164 = 16;
var LABELS50 = Object.freeze({ ring: "eid2879", column: "eid2475", orbs: "eid10610" });
var VALUE_0_62 = 0.6;
var VALUE_2600 = 2600;
var NUMBERS52 = [0.7, 1];
function Ylt(al1, al2, al3, al4) {
  return Math.max(Math.abs(al1 - al3), Math.abs(al2 - al4));
}
function Vs(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildLineText(leadParaElement, joined, al3) {
  leadParaElement.textContent = "";
  for (let line of afD(joined, al3).lines) {
    let lineTextElement = Vs("div", "sg-line-text");
    for (let al6 of line) {
      let al7 = Vs("span", "", al6.t);
      al7.style.color = al6.c;
      lineTextElement.appendChild(al7);
    }
    if (line.length === 0) {
      lineTextElement.textContent = "\u00a0";
    }
    leadParaElement.appendChild(lineTextElement);
  }
}
function Xlt(store, scene) {
  let al3 = TextureAtlas2.prototype;
  if (al3.sgHeadNames) {
    al3.sgHeadNames.store = store;
    al3.sgHeadNames.scene = scene;
    return;
  }
  let sgHeadNames = { store: store, scene: scene };
  al3.sgHeadNames = sgHeadNames;
  let headName = al3.headName;
  al3.headName = function () {
    let sgNameBase = headName.call(this);
    if (this.kind === VALUE_374) {
      return this.cfgId === VALUE_21000 ? this.name : sgNameBase;
    }
    if (this.kind !== kind5) {
      return sgNameBase;
    }
    let guildTags = sgHeadNames.scene.guildTags,
      sgNameSuffix = sgHeadNames.store.suffixOf(
        this.id,
        guildTags ? guildTags.get(this.id) : undefined,
      );
    return sgNameSuffix === ""
      ? sgNameBase
      : ((this.sgNameBase !== sgNameBase || this.sgNameSuffix !== sgNameSuffix) &&
          ((this.sgNameBase = sgNameBase),
          (this.sgNameSuffix = sgNameSuffix),
          (this.sgName = sgNameBase + sgNameSuffix)),
        this.sgName);
  };
}
function Vlt() {
  let al1 = () => {},
    al2 = () => ({ open: al1, close: al1, set: al1, setTime: al1, setAuto: al1 });
  return {
    open: al1,
    close: al1,
    isOpen: () => false,
    setLord: al1,
    refresh: al1,
    closeAll: al1,
    revenue: al2(),
    submit: al2(),
    todo: al2(),
    help: al2(),
  };
}
a97({
  name: "siege",
  init(al1) {
    let { bus, scene, game, socket } = al1;
    al1.addStyle("css/guild.css");
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/siege.css");
    let store = new SiegeLabels(),
      emitNotice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      al8 = () => (scene.info ? scene.info.id : 0);
    Xlt(store, scene);
    let actions = {
        askLord: () => socket.send(PACKET66.Lord),
        askTax: () => socket.send(PACKET66.TaxInfo),
        setTax: (tax) =>
          socket.send(PACKET66.TaxSet, (writer) => writer.i32(Math.round((tax / 100) * 10000))),
        takeTax: () => socket.send(PACKET66.TaxTake),
        askList: () => socket.send(PACKET66.List),
        askDate: () => socket.send(PACKET66.Date),
        register: () => socket.send(PACKET66.Register),
        setAuto: (auto) => socket.send(PACKET66.Auto, (writer) => writer.u8(auto ? 1 : 0)),
        shop: () => {
          let record = { sale: 1, handled: false };
          bus.emit("prestige:open", record);
          if (!record.handled) {
            emitNotice('Chức năng "' + LABELS110["城战声望商店购物"] + '" chưa mở', 1);
          }
        },
      },
      lord = buildTouch3() ? Vlt() : buildLord(al1.ui, actions),
      cannon = abc(al1.ui, {
        scene: () => scene.info,
        self: () => scene.main,
        ask: (alR, alS) => socket.send(PACKET66.CannonInfo, (writer) => writer.i32(alR).i32(alS)),
        buy: (alR, alS, alT) =>
          socket.send(PACKET66.CannonBuy, (writer) => writer.i32(alR).i32(alS).i32(alT)),
        fire: (alR, alS, slot, slot2) =>
          socket.send(PACKET66.CannonFire, (writer) =>
            writer.i32(alR).i32(alS).i16(slot).i16(slot2),
          ),
        damageText: (damage) => "Giảm " + damage + "% SL tối đa",
      }),
      castElement = Vs("div", "sg-cast hidden"),
      castTextElement = Vs("div", "sg-cast-text"),
      castBarElement = Vs("div", "sg-cast-bar"),
      castClipElement = Vs("div", "sg-cast-clip"),
      castBgElement = Vs("img", "sg-cast-bg"),
      castFillElement = Vs("img", "sg-cast-fill");
    castBgElement.alt = "";
    castFillElement.alt = "";
    castClipElement.appendChild(castFillElement);
    castBarElement.append(castBgElement, castClipElement);
    castElement.append(castTextElement, castBarElement);
    let timer = 0,
      alj = () => {
        if (timer !== 0) {
          clearTimeout(timer);
          timer = 0;
        }
        castElement.classList.add("hidden");
      },
      buildCastFill = (textContent, alS) => {
        alj();
        castBgElement.src = src30;
        castFillElement.src = src31;
        castTextElement.textContent = textContent;
        castElement.classList.remove("hidden");
        castClipElement.style.animation = "none";
        castClipElement.offsetWidth;
        castClipElement.style.animation = "sg-cast-fill " + alS + "ms linear forwards";
        timer = setTimeout(alj, alS);
      },
      realtimeElement = Vs("div", "sg-realtime hidden"),
      documentElement = typeof document < "u" ? document.documentElement : null,
      aln = () => {
        let duLongDao = game.trochien && game.trochien.duLongDao;
        if (duLongDao) {
          duLongDao.setHolder(store.holderId());
          duLongDao.updateFromPacket(
            store.realtime ? store.realtime.x : -1,
            store.realtime ? store.realtime.y : -1,
          );
        }
      },
      buildSgRt = () => {
        aln();
        let realtime = store.realtime;
        bus.emit(
          "siege:wuqi",
          realtime && al8() === VALUE_200372
            ? { scene: VALUE_200372, x: realtime.x, y: realtime.y }
            : null,
        );
        if (!store.realtime) {
          realtimeElement.classList.add("hidden");
          documentElement?.classList.remove("vl-sg-rt");
          return;
        }
        buildLineText(realtimeElement, store.realtimeHtml());
        realtimeElement.classList.remove("hidden");
        documentElement?.classList.add("vl-sg-rt");
      },
      leadsElement = Vs("div", "sg-leads"),
      leadElement = null,
      alr = () => {
        if (leadElement) {
          leadElement.remove();
          leadElement = null;
        }
      },
      emitTravelTo = () =>
        bus.emit("travel:to", {
          sceneId: VALUE_200024,
          tx: NUMBERS51.tx,
          ty: NUMBERS51.ty,
          npcId: VALUE_1680,
        }),
      buildLead = (record) => {
        alr();
        leadElement = Vs("div", "sg-lead");
        let leadTitleElement = Vs("div", "sg-lead-title", record.title),
          leadTextElement = Vs("div", "sg-lead-text");
        for (let joined of adU(record.html)) {
          let leadParaElement = Vs("div", "sg-lead-para");
          buildLineText(leadParaElement, joined);
          leadTextElement.appendChild(leadParaElement);
        }
        let leadButtonsElement = Vs("div", "sg-lead-buttons"),
          btn2Element = Vs(
            "button",
            "gd-btn2 gd-skin",
            record.npcId > 0 ? LABELS110["前往参与"] : LABELS110["确定"],
          );
        btn2Element.type = "button";
        btn2Element.addEventListener("click", () => {
          alr();
          if (record.npcId === VALUE_1680) {
            emitTravelTo();
          }
        });
        leadButtonsElement.appendChild(btn2Element);
        let leadCloseElement = Vs("button", "sg-lead-close", "Đóng");
        leadCloseElement.type = "button";
        leadCloseElement.addEventListener("click", alr);
        leadElement.append(leadTitleElement, leadTextElement, leadButtonsElement, leadCloseElement);
        leadsElement.appendChild(leadElement);
      };
    al1.ui.append(castElement, realtimeElement, leadsElement);
    socket.on(PACKET67.Head, (reader) => {
      let head = readRecord146(reader);
      if (!reader.bad) {
        store.setHead(head);
        aln();
      }
    });
    socket.on(PACKET67.Tax, (reader) => {
      let tax = reader.i32();
      if (!reader.bad) {
        store.setTax(tax);
        pn(tax);
        bus.emit("siege:tax", { rate: store.taxRate });
      }
    });
    socket.on(PACKET67.Lord, (reader) => {
      let lord2 = readRecord147(reader);
      if (!reader.bad) {
        store.lord = lord2;
        if (lord2.guildId === store.head.guildId) {
          lord.setLord(lord2);
        }
      }
    });
    socket.on(PACKET67.Gift, (reader) => {
      if (reader.u8() === 1 && !reader.bad) {
        lord.refresh();
      }
    });
    socket.on(PACKET67.List, (reader) => {
      let record = readRecord148(reader);
      if (!reader.bad) {
        if (record.length === 0) {
          emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "目前没有攻城信息"]);
        }
        lord.todo.set(record);
      }
    });
    socket.on(PACKET67.Date, (reader) => {
      let alS = reader.f64();
      if (reader.bad) {
        return;
      }
      lord.submit.setTime(alS);
      let auto = reader.u8() === 1,
        alU = reader.u8() === 1;
      if (!reader.bad) {
        lord.submit.setAuto(auto, alU);
      }
    });
    socket.on(PACKET67.Register, () =>
      emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "攻城申请提交成功"]),
    );
    socket.on(PACKET67.TaxInfo, (reader) => {
      let record = readRecord149(reader);
      if (!reader.bad) {
        lord.revenue.set(record);
      }
    });
    socket.on(PACKET67.TaxSet, () =>
      emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "修改税率成功"]),
    );
    socket.on(PACKET67.TaxTake, () =>
      emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "领取税收成功"]),
    );
    socket.on(PACKET67.CannonInfo, (reader) => {
      let cannon2 = readRecord150(reader);
      if (!reader.bad) {
        store.cannon = cannon2;
        cannon.setInfo(cannon2);
      }
    });
    socket.on(PACKET67.CannonBuy, () => {
      emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "购买炮弹成功"]);
      cannon.refresh();
    });
    socket.on(PACKET67.CannonDelay, (reader) => {
      let alS = reader.u8();
      if (!reader.bad) {
        buildCastFill(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "炮弹发射中"], alS * 1000);
      }
    });
    socket.on(PACKET67.CannonResult, (reader) => {
      let record = readRecord151(reader);
      if (!reader.bad) {
        if (record.ok) {
          emitNotice(adT(record));
          cannon.explode(record.ammo, record.x, record.y);
          cannon.refresh();
        } else {
          emitNotice(record.text, 1);
        }
        alj();
      }
    });
    socket.on(PACKET67.SwordBar, (reader) => {
      let alS = reader.u8();
      if (!reader.bad) {
        buildCastFill(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "拔剑中"], alS * 1000);
      }
    });
    socket.on(PACKET67.SwordResult, (reader) => {
      let alS = reader.u8() === 1,
        text = alS ? "" : reader.str();
      if (!reader.bad) {
        if (alS) {
          emitNotice(LABELS110[BANGHUI_MSG_RECEIVED_PROXY + "拔剑成功"]);
        } else {
          emitNotice(text, 1);
        }
        alj();
      }
    });
    socket.on(PACKET67.Realtime, (reader) => {
      let realtime = readRecord152(reader);
      if (!reader.bad) {
        store.realtime = realtime;
        buildSgRt();
      }
    });
    socket.on(PACKET67.Close, () => {
      store.realtime = null;
      buildSgRt();
    });
    socket.on(PACKET67.Tip, (reader) => {
      let record = readRecord154(reader);
      if (!reader.bad) {
        buildLead(record);
      }
    });
    let record = {},
      alw = (ammo) => {
        let alS = ammo === VALUE_501 ? "bow" : "cannon";
        if (!record[alS]) {
          record[alS] = {
            pass: al1.avatars.acquire("effect", f$[alS][0], 20),
            hit: al1.avatars.acquire("effect", f$[alS][1], 20),
          };
        }
        return record[alS];
      },
      list = [],
      map = new Map(),
      alz = (alR) => {
        let list = map.get(alR);
        if (!list) {
          list = [0, 0];
          let alT = alR * 25;
          for (let alU = 0; alU <= alT; alU += VALUE_75) {
            for (let alV = 0; alV <= alT; alV += VALUE_75) {
              if (!(alU === 0 && alV === 0)) {
                if (alU === 0) {
                  list.push(0, alV, 0, -alV);
                } else {
                  if (alV === 0) {
                    list.push(alU, 0, -alU, 0);
                  } else {
                    list.push(alU, alV, alU, -alV, -alU, alV, -alU, -alV);
                  }
                }
              }
            }
          }
          map.set(alR, list);
        }
        return list;
      };
    socket.on(PACKET67.CannonFx, (reader) => {
      let record = readRecord153(reader);
      if (reader.bad || list.length >= VALUE_164) {
        return;
      }
      let x = record.x * 25,
        y = record.y * 25,
        alV = (Math.random() * 2 - 1) * VALUE_100010,
        alW = (Math.random() < 0.5 ? -1 : 1) * Math.sqrt(VALUE_100010 * VALUE_100010 - alV * alV),
        alX = x + alV,
        alY = y + alW;
      list.push({
        res: alw(record.ammo),
        fx: alX,
        fy: alY,
        x: x,
        y: y,
        at: game.nowMs,
        fly: Math.hypot(x - alX, y - alY) * VALUE_1_44,
        rad: Math.atan2(y - alY, x - alX) - Math.PI / 2,
        grid: alz(Math.max(0, Math.min(record.scope, VALUE_2012))),
        shook: false,
      });
    });
    scene.hooks.drawOver.push(function (alR, nowMs) {
      if (list.length !== 0) {
        for (let alT = list.length - 1; alT >= 0; alT--) {
          let alU = list[alT],
            alV = nowMs - alU.at;
          if (alV < alU.fly) {
            let alZ = alU.res.pass.status("stand"),
              am0 = alZ
                ? alU.res.pass.frame(
                    "stand",
                    0,
                    Math.floor(alV / Math.max(alZ.time, 16)) % Math.max(alZ.frames, 1),
                  )
                : null;
            if (am0 && am0.tex) {
              let am1 = alV / alU.fly;
              alR.drawRotated(
                am0.tex,
                am0.sx,
                am0.sy,
                am0.w,
                am0.h,
                Math.round(alU.fx + (alU.x - alU.fx) * am1),
                Math.round(alU.fy + (alU.y - alU.fy) * am1),
                am0.tx,
                am0.ty,
                alU.rad,
                1,
                0,
                16777215,
              );
            }
            continue;
          }
          if (!alU.shook) {
            alU.shook = true;
            if (typeof scene.shake == "function") {
              scene.shake(0.4, 60, nowMs);
            }
          }
          let alW = alU.res.hit.status("stand"),
            alX = alW ? Math.floor((alV - alU.fly) / Math.max(alW.time, 16)) : 0;
          if (alW ? alX >= alW.frames : alV > alU.fly + 3000) {
            list.splice(alT, 1);
            continue;
          }
          let alY = alW ? alU.res.hit.frame("stand", 0, alX) : null;
          if (alY && alY.tex) {
            let grid = alU.grid;
            for (let am3 = 0; am3 < grid.length; am3 += 2) {
              alR.draw(
                alY.tex,
                alY.sx,
                alY.sy,
                alY.w,
                alY.h,
                alU.x + grid[am3] - alY.tx,
                alU.y + grid[am3 + 1] - alY.ty,
                alY.w,
                alY.h,
                1,
                false,
                0,
                16777215,
              );
            }
          }
        }
      }
    });
    let record2 = {},
      alB = (alR, alS, value06) => {
        let alU = record2[alR];
        if (!alU) {
          alU = record2[alR] = {
            res: al1.avatars.acquire("effect", LABELS50[alR], 25),
            time: 0,
            frames: 0,
          };
        }
        if (!alU.res.ready) {
          return null;
        }
        if (alU.frames === 0) {
          let alV = alU.res.status("stand");
          if (!alV) {
            return null;
          }
          alU.time = Math.max(alV.time, 16);
          alU.frames = Math.max(alV.frames, 1);
        }
        return alU.res.frame("stand", 0, Math.floor((alS * value06) / alU.time) % alU.frames);
      },
      alC = (alR, alS, px, alU, alV, alW) => {
        if (alS && alS.tex) {
          alR.draw(
            alS.tex,
            alS.sx,
            alS.sy,
            alS.w,
            alS.h,
            px - alS.tx,
            alU - alS.ty,
            alS.w,
            alS.h,
            alV,
            alS.flip,
            alW,
            16777215,
          );
        }
      },
      alD = () => {
        let alR = al8() === VALUE_200372 ? store.holderId() : 0,
          char = alR !== 0 ? scene.chars.get(alR) : undefined;
        return char && char.kind === kind5 && !char.dead ? char : null;
      };
    scene.hooks.drawGround.push(function (alR, alS) {
      let alT = alD();
      if (!alT) {
        return;
      }
      let px = Math.round(alT.px),
        alV = Math.round(alT.py - (alT.lift || 0));
      alC(alR, alB("ring", alS, 1), px, alV, 1, 0);
      if (scene.fxLevel !== 0) {
        let [first, second] = NUMBERS52,
          alY = 0.5 + 0.5 * Math.sin((alS * 2 * Math.PI) / VALUE_2600);
        alC(alR, alB("column", alS, VALUE_0_62), px, alV, first + (second - first) * alY, 0);
      }
    });
    scene.hooks.drawOver.push(function (alR, alS) {
      let alT = scene.fxLevel !== 0 ? alD() : null;
      if (alT) {
        alC(
          alR,
          alB("orbs", alS, 1),
          Math.round(alT.px),
          Math.round(alT.py - (alT.lift || 0)),
          1,
          0,
        );
      }
    });
    let alE = (char) => !!char && char.kind === VALUE_374 && char.cfgId === VALUE_21000,
      record3 = null,
      record4 = null,
      sendTakeSword = (id) => socket.send(PACKET66.TakeSword, (writer) => writer.u32(id)),
      alI = game.interact.bind(game);
    game.interact = (target) => {
      if (!alE(target) || !game.canAct) {
        alI(target);
        return;
      }
      game.setTarget(target);
      record4 = null;
      record3 = null;
      if (game.approachPx(target.tx, target.ty, VALUE_703) > 0) {
        record3 = { id: target.id, route: game.route, until: game.nowMs + VALUE_150002 };
      } else {
        sendTakeSword(target.id);
      }
    };
    let alJ = game.canAttack.bind(game);
    game.canAttack = (char) => !alE(char) && alJ(char);
    let alK = (npcId, ammo, name) => {
        lord.closeAll();
        cannon.open(npcId, ammo, name);
      },
      alL = typeof game.onNpcClick == "function" ? game.onNpcClick.bind(game) : null;
    game.onNpcClick = (alR) => {
      let ammo = abm[alR.cfgId];
      if (ammo === undefined) {
        if (alL) {
          alL(alR);
        }
        return;
      }
      record3 = null;
      record4 = {
        charId: alR.id,
        npcId: alR.cfgId,
        ammo: ammo,
        name: alR.name,
        until: game.nowMs + VALUE_150002,
      };
    };
    let alM = 0;
    scene.hooks.update.push(function (alR) {
      let main = scene.main;
      if (record3) {
        let char = scene.chars.get(record3.id);
        if (
          !main ||
          main.dead ||
          !char ||
          (game.route !== null && game.route !== record3.route) ||
          alR > record3.until
        ) {
          record3 = null;
        } else {
          if (!main.moving) {
            let id = record3.id;
            record3 = null;
            sendTakeSword(id);
          }
        }
      }
      if (record4) {
        let alV = record4,
          char = scene.chars.get(alV.charId);
        if (!main || !char || scene.target !== char || alR > alV.until) {
          record4 = null;
        } else {
          if (Ylt(main.tx, main.ty, char.tx, char.ty) <= VALUE_226 + 1 && !main.moving) {
            record4 = null;
            alK(alV.npcId, alV.ammo, alV.name);
          }
        }
      }
      if (alR >= alM && al8() === VALUE_200372) {
        alM = alR + VALUE_50012;
        for (let char of scene.chars.values()) {
          if (alE(char) && char.nameStyle !== ahT) {
            char.nameStyle = ahT;
            char.hpShownUntil = 0;
            char.noBar = true;
          }
        }
      }
    });
    let open = () => {
      cannon.close();
      lord.open();
    };
    bus.on("siege:open", open);
    bus.on("guild:panel", (payload) => {
      if (
        payload &&
        !payload.handled &&
        (payload.panel === "xiangyang" || payload.panel === "siege")
      ) {
        payload.handled = true;
        open();
      }
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || payload.handled)) {
        if (payload.func === VALUE_2211) {
          payload.handled = true;
          emitNotice(LABELS110["Banghui_ToCanglongtanCommand#正在准备传送"], type6);
          socket.send(PACKET66.Enter, (writer) => writer.i32(payload.npcId));
        } else {
          if (
            payload.func >= VALUE_50021 &&
            payload.func <= VALUE_6009 &&
            abm[payload.npcId] === payload.func
          ) {
            payload.handled = true;
            alK(payload.npcId, payload.func, payload.name || "");
          }
        }
      }
    });
    bus.on("activity:banner", (payload) => {
      if (payload && payload.kind === VALUE_366) {
        payload.handled = true;
        emitTravelTo();
      }
    });
    let alO = null,
      alP = (alR) => {
        if (alR && alO === null && al1.avatars) {
          alO = al1.avatars.acquire("clothes", MID10062, 20);
        } else {
          if (!alR && alO !== null) {
            al1.avatars.release(alO);
            alO = null;
          }
        }
      };
    bus.on("scene:enter", (payload) => {
      store.realtime = null;
      buildSgRt();
      pt(payload && payload.id ? payload.id : al8());
      record3 = null;
      record4 = null;
      list.length = 0;
      alM = 0;
      alj();
      if (al8() !== VALUE_200372) {
        cannon.close();
      }
      alP(((payload && payload.id) || al8()) === VALUE_200372);
    });
    let alQ = () => {
      store.realtime = null;
      buildSgRt();
      alj();
      alr();
      cannon.close();
      lord.closeAll();
      record3 = null;
      record4 = null;
      list.length = 0;
    };
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        alQ();
      }
    });
    bus.on("kick", alQ);
    game.siege = {
      store: store,
      open: open,
      taxRate: () => store.taxRate,
      lord: lord,
      cannon: cannon,
      actions: actions,
    };
  },
});
