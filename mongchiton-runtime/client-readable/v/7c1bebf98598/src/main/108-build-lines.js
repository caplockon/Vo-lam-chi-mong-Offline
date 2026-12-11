import "./107-build-line-text.js";
import { b as abc } from "../guild/cannon-window.js";
import { a as acO } from "../arena/arena-hud.js";
import {
  a as add,
  b as ade,
  d as adf,
  g as adg,
  h as adh,
  i as LABELS107,
} from "../arena/arena-window-frame.js";
import { a as LABELS110, c as adT } from "../guild/siege-labels.js";
import {
  $ as buildDialog,
  ba as buildAbs7,
  pa as AlertView,
  ra as getArea,
} from "../guild/guild-window.js";
import { m as ahT, n as ahU, o as ahV } from "../ui-kit/rich-text.js";
import { d as VALUE_1112, t as kind5, v as VALUE_374 } from "../core/core-packets.js";
import { M as type8 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { a as XAC_NHAN2, b as HUY_BO2, f as getBox } from "../ui-kit/alert-dialog.js";
import { r as akm, s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
var PACKET13 = Object.freeze({
  Lines: 2600,
  Ask: 2601,
  Enter: 2602,
  Pull: 2603,
  CannonInfo: 2604,
  CannonBuy: 2605,
  CannonFire: 2606,
  Rank: 2607,
  MyRank: 2608,
  Honor: 2609,
  Leave: 2610,
});
var PACKET14 = Object.freeze({
  Lines: 2620,
  Confirm: 2621,
  Hud: 2622,
  Guilds: 2623,
  State: 2624,
  Lock: 2625,
  CannonInfo: 2626,
  CannonBuy: 2627,
  CannonResult: 2628,
  Rank: 2629,
  MyRank: 2630,
});
var ID_20197 = 20197;
var NPC_ID_1680 = 1680;
var FUNC_29 = 29;
var PACKET15 = Object.freeze({ 1763: 501, 1764: 502 });
var NUMBERS53 = Object.freeze({ 22401: 1, 22301: 2, 22201: 3, 22101: 4 });
var NUMBERS54 = Object.freeze({ 1: 13, 2: 14, 3: 15, 4: 12 });
var wC = Object.freeze(new Set([10131, 10133, 10135, 10137]));
var LABELS51 = Object.freeze(["mid10123", "mid10124", "mid10125", "mid10126"]);
var LABELS52 = Object.freeze({ 1: "#轩辕神剑", 2: "#轩辕天剑", 3: "#轩辕地剑", 4: "#轩辕人剑" });
var KIND_25 = 2;
var KIND_34 = 3;
function readRecord204(reader) {
  let al2 = reader.u8(),
    list = [];
  for (let index = 0; index < al2 && !reader.bad; index++) {
    list.push({ id: reader.u8(), name: reader.str(), pop: reader.i32() });
  }
  return list;
}
function readRecord205(reader) {
  let record = { line: reader.u8(), kind: reader.u8(), leaderLine: "" };
  if (record.kind === KIND_25 || record.kind === KIND_34) {
    record.leaderLine = reader.str();
  }
  return record;
}
function readRecord206(reader) {
  let record = {
      swordRate: reader.i16(),
      holder: reader.str(),
      zoneRate: reader.i16(),
      exp: reader.f64(),
      remain: reader.i32(),
      swords: [],
    },
    al3 = reader.u8();
  for (let index = 0; index < al3 && !reader.bad; index++) {
    record.swords.push({
      type: reader.u8(),
      x: reader.i16(),
      y: reader.i16(),
      held: reader.u8() === 1,
    });
  }
  return record;
}
function readRecord207(reader) {
  let al2 = reader.u8(),
    list = [];
  for (let index = 0; index < al2 && !reader.bad; index++) {
    list.push({ id: reader.i32(), name: reader.str() });
  }
  return list;
}
function readRecord208(reader) {
  let inLine = reader.u8() === 1;
  if (!inLine) {
    return { inLine: inLine, line: 0, name: "", portal: null };
  }
  let record = { inLine: inLine, line: reader.u8(), name: reader.str(), portal: null };
  if (reader.left >= 4) {
    let x = reader.i16(),
      y = reader.i16();
    record.portal = x >= 0 && y >= 0 ? { x: x, y: y } : null;
  }
  return record;
}
function readRecord209(reader) {
  let al2 = reader.u8() === 1;
  return al2 ? { on: al2, secs: reader.i16(), text: reader.str() } : { on: al2, secs: 0, text: "" };
}
function readRecord210(reader) {
  reader.u8();
  let al2 = reader.u8(),
    al3 = reader.u8(),
    rows = [];
  for (let index = 0; index < al3 && !reader.bad; index++) {
    rows.push({
      id: reader.i32(),
      name: reader.str(),
      server: reader.str(),
      level: reader.i16(),
      rate: reader.str(),
      score: reader.i32(),
      line: reader.u8(),
      assists: reader.i32(),
      best: reader.i32(),
    });
  }
  return { my: al2, rows: rows };
}
function readRecord211(reader) {
  return { onRank: reader.u8() === 1, count: reader.u8() };
}
var DATA_HSLK_JSON = "data/hslk.json";
var KIND_4 = 4;
var VALUE_327 = 3;
var VALUE_227 = 2;
var VALUE_129 = 1;
var VALUE_150003 = 15000;
var VALUE_50013 = 500;
var su = Object.freeze([
  [100, "#【顺畅】", "hs-pop-green-strong"],
  [150, "#【良好】", "hs-pop-green"],
  [200, "#【繁忙】", "hs-pop-yellow"],
  [250, "#【爆满】", "hs-pop-red"],
  [1 / 0, "#【满员】", "hs-pop-red"],
]);
var src32 = getSrc8("/art/program526/skin/ui.tse/2113.png");
var src33 = getSrc8("/art/program526/skin/ui.tse/2117.png");
var VALUE_1422 = 142;
var VALUE_1242 = 124;
var VALUE_256 = 25;
function hy(al1, al2, x, y) {
  return Math.max(Math.abs(al1 - x), Math.abs(al2 - y));
}
function buildLines(al1, text) {
  let { socket, bus, game, scene } = al1,
    al7 = adg(text),
    al8 = (amg, amh) => socket.send(amg, amh || (() => {})),
    emitNotice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
    touch = buildTouch3(),
    lines = buildDialog(al1.ui, {
      title: "",
      width: 256,
      height: 405,
      kind: "big",
      cls: "hs-lines",
    }),
    area = getArea(lines.canvas, "hs-line-list", 29, 2, 194, 326, 225),
    list = [],
    id = 0,
    buildPicked = (id2) => {
      id = id2;
      for (let amh of list) {
        amh.row.classList.toggle("is-picked", amh.id === id2);
      }
    },
    chon = (id) => {
      if (id > 0) {
        al8(PACKET13.Ask, (writer) => writer.u8(id));
        lines.close();
      }
    },
    mark = buildAbs7(al7("#进入"), () => chon(id)),
    mark2 = buildAbs7(al7("#离开"), () => lines.close());
  lines.canvas.append(adf(mark, 48, 340), adf(mark2, 145, 340));
  let buildLineRow = (kind) => {
      if (touch) {
        bus.emit("arena:bag-open");
        bus.emit("hslk:m-lines", {
          ds: kind.map((item) => {
            let ami = su.find((item2) => item.pop < item2[0]) || su[su.length - 1];
            return { id: item.id, chu: item.name + al7(ami[1]), lop: ami[2] };
          }),
          vao: al7("#进入"),
          roi: al7("#离开"),
          chon: chon,
        });
        return;
      }
      area.content.replaceChildren();
      list = [];
      for (let amh of kind) {
        let ami = su.find((item) => amh.pop < item[0]) || su[su.length - 1],
          row = add("div", "hs-line-row " + ami[2]);
        row.append(add("span", "hs-line-bg"), add("span", "hs-line-text", amh.name + al7(ami[1])));
        row.addEventListener("click", () => {
          buildPicked(amh.id);
          chon(amh.id);
        });
        area.content.append(row);
        list.push({ id: amh.id, row: row });
      }
      buildPicked(kind.length > 0 ? kind[0].id : 0);
      lines.open();
      area.fit();
      bus.emit("arena:bag-open");
    },
    confirm = new AlertView(al1.ui),
    all = touch
      ? (dong, onDongY, dongY, huy, onHuy) =>
          bus.emit("hslk:m-hoi", {
            dong: dong,
            onDongY: onDongY,
            dongY: dongY,
            huy: huy,
            onHuy: onHuy,
          })
      : confirm.ask.bind(confirm),
    alm = false,
    aln = () => {
      if (alm) {
        al8(PACKET13.Lines);
      }
      alm = false;
    },
    alo = (amg) => {
      let amh = () => {
        alm = false;
        al8(PACKET13.Enter, (writer) => writer.u8(amg.line));
      };
      alm = false;
      if (amg.kind === KIND_25) {
        alm = true;
        all(
          [
            al7("#您的帮主当前所在战场为：") + amg.leaderLine,
            "",
            al7("#您确定不与帮主在同一战场游戏吗？"),
            al7("#您在论剑台内的收益计算公式为："),
            al7("#等级*等级*所在帮会持有轩辕剑经验倍数*所处论剑台位置经验倍数"),
          ],
          amh,
          al7("#确定进入"),
          al7("#重新选择"),
          aln,
        );
      } else {
        if (amg.kind === KIND_34) {
          all(
            [
              al7("#本帮帮主已前往跨服论剑台：") + amg.leaderLine,
              "",
              al7("#在跨服论剑台中您将可以获取高额经验收益，"),
              al7("#如果战胜对手则可以获得论剑声望，"),
              al7("#使用论剑声望可以购买声望商店中的珍稀物品。"),
              al7("#在论剑台中同样存在各种珍贵商城道具爆出，"),
              al7("#（只有60级以上可以进入跨服论剑台）"),
            ],
            amh,
            al7("#传送我"),
            al7("#不传送"),
            aln,
          );
        } else {
          all([al7("#确定要传入跨服论剑台吗？")], amh, al7("#确定"), al7("#取消"), aln);
        }
      }
    },
    hud = add("div", "ar-hud hs-hud hidden"),
    hudTitleElement = add("img", "hs-hud-title");
  hudTitleElement.alt = "";
  hudTitleElement.draggable = false;
  hudTitleElement.src = getSrc7(LABELS122.UI, "ui.main.kuafu.guizhe.title");
  let hudBoxElement = add("div", "ar-hud-box hs-hud-box"),
    hudTextElement = add("div", "hs-hud-text"),
    hudBtnsElement = add("div", "hs-hud-btns");
  hudBtnsElement.append(
    ade("ar-btn hs-hud-btn", al7("#规则查询"), () => bus.emit("arena:rules")),
    ade("ar-btn hs-hud-btn", al7("#收益查询"), () => bus.emit("arena:bag-open")),
    ade("ar-btn hs-hud-btn", al7("#打开跨服包裹"), () => bus.emit("arena:bag-open")),
  );
  hudBoxElement.append(hudTextElement, hudBtnsElement);
  let hudToggleElement = ade("ar-hud-toggle hs-hud-toggle", "", () => {
    let foldedElement = hud.classList.toggle("is-folded");
    hudToggleElement.setAttribute("aria-label", foldedElement ? "Mở" : "Thu gọn");
  });
  hudToggleElement.setAttribute("aria-label", "Thu gọn");
  hud.append(hudTitleElement, hudBoxElement, hudToggleElement);
  al1.ui.append(hud);
  let documentElement = typeof document < "u" ? document.documentElement : null,
    buildHslk = (amg) => {
      hud.classList.toggle("hidden", !amg || touch);
      if (touch && !amg) {
        bus.emit("hslk:m-hud", null);
      }
      if (documentElement && documentElement.classList) {
        documentElement.classList.toggle("vl-hslk", amg);
      }
    },
    emitHslkMHud = (amg) => {
      let main = scene.main,
        level = main && main.level ? main.level : 1,
        swordRate = amg.swordRate,
        zoneRate = amg.zoneRate,
        aml = level + " * " + level + " * " + swordRate + " * " + zoneRate,
        list = [
          LABELS107.GREEN,
          LABELS107.PURPLE50,
          swordRate,
          amg.holder,
          LABELS107.ORANGE,
          zoneRate,
          level,
          LABELS107.BLUE,
          level * level * swordRate * zoneRate,
          LABELS107.BLUE,
          aml,
          LABELS107.BLUE,
          Math.floor(amg.remain / 60),
          amg.remain % 60,
        ];
      adh(hudTextElement, al7("KuaFuLunJianGuiZheCanvas#跨服论剑规则"), list);
      if (touch) {
        bus.emit("hslk:m-hud", {
          ve: (amn) => adh(amn, al7("KuaFuLunJianGuiZheCanvas#跨服论剑规则"), list),
          nut: [al7("#规则查询"), al7("#收益查询"), al7("#打开跨服包裹")],
        });
      }
      buildHslk(true);
      alG(amg.swords);
    },
    marksElement = null,
    map = new Map(),
    list2 = [],
    record = null,
    pathName = "",
    buildMarks = () => {
      if (!marksElement) {
        let element = al1.ui.querySelector(".minimap-panel");
        if (!element) {
          return null;
        }
        marksElement = add("div", "hs-marks");
        element.append(marksElement);
      }
      return marksElement;
    },
    buildMark = () => {
      let marks = buildMarks(),
        info = scene.info;
      if (!marks || !info || list2.length === 0) {
        return;
      }
      if (!record) {
        if (pathName !== info.pathName && typeof Image == "function") {
          let pathName2 = info.pathName;
          pathName = pathName2;
          let image = new Image();
          image.onload = () => {
            if (scene.info && scene.info.pathName === pathName2) {
              record = { w: image.naturalWidth, h: image.naturalHeight };
              buildMark();
            }
          };
          akm(image, "smallMap/" + info.pathName + ".jpg");
        }
        return;
      }
      let main = scene.main,
        amj = acO(record.w, record.h, info.w, info.h, main ? main.tx : 0, main ? main.ty : 0);
      for (let amm of list2) {
        let mark = map.get(amm.type);
        if (!mark) {
          mark = add("img", "hs-mark");
          mark.alt = "";
          mark.draggable = false;
          mark.src = getSrc7(LABELS122.UI, "ui.map.cutline." + NUMBERS54[amm.type]);
          marks.append(mark);
          map.set(amm.type, mark);
        }
        let amo = (amm.x + 0.5) * VALUE_256 * amj.scaleX - amj.offX,
          amp = (amm.y + 0.5) * VALUE_256 * amj.scaleY - amj.offY,
          amq = amo >= 0 && amp >= 0 && amo <= VALUE_1422 && amp <= VALUE_1242;
        mark.classList.toggle("hidden", !amq);
        if (amq) {
          adf(mark, Math.round(amo), Math.round(amp));
        }
      }
    },
    alG = (swords) => {
      list2 = swords || [];
      if (list2.length === 0) {
        for (let amh of map.values()) {
          amh.remove();
        }
        map.clear();
        return;
      }
      buildMark();
    };
  bus.on("self:pos", () => {
    if (list2.length > 0) {
      buildMark();
    }
  });
  let lock = add("div", "hs-lock hidden"),
    lockBoxElement = add("div", "hs-lock-box"),
    lockTextElement = add("div", "hs-lock-text"),
    lockBarElement = add("div", "hs-lock-bar"),
    lockBgElement = add("img", "hs-lock-bg"),
    lockClipElement = add("div", "hs-lock-clip"),
    lockFillElement = add("img", "hs-lock-fill");
  lockBgElement.alt = "";
  lockFillElement.alt = "";
  lockClipElement.append(lockFillElement);
  lockBarElement.append(lockBgElement, lockClipElement);
  lockBoxElement.append(lockTextElement, lockBarElement);
  lock.append(lockBoxElement);
  al1.ui.append(lock);
  let timer = 0,
    alP = () => {
      if (timer) {
        clearInterval(timer);
        timer = 0;
      }
      lock.classList.add("hidden");
    },
    alQ = (amg) => {
      alP();
      if (!amg.on) {
        return;
      }
      lockBgElement.src = src32;
      lockFillElement.src = src33;
      let amh = Date.now() + amg.secs * 1000,
        ami = () => {
          let amj = Math.max(0, Math.ceil((amh - Date.now()) / 1000));
          lockTextElement.textContent = amg.text + "\x20(" + amj + ")";
          lockClipElement.style.width =
            Math.round(155 * (1 - Math.min(1, (amh - Date.now()) / (amg.secs * 1000)))) + "px";
          if (Date.now() > amh + 15000) {
            alP();
          }
        };
      ami();
      timer = setInterval(ami, 250);
      lock.classList.remove("hidden");
    },
    alR = () => !!scene.info && scene.info.id === ID_20197,
    alS = (char) =>
      !!char && char.kind === VALUE_374 && NUMBERS53[char.cfgId] !== undefined && alR(),
    getAlwaysShow = (char) => {
      let look = char.look;
      for (let index = 0; index < look.length; index++) {
        if (look[index].kind === VALUE_1112 && wC.has(look[index].avatar)) {
          return true;
        }
      }
      return false;
    },
    record2 = null,
    record3 = null,
    alW = (id) => al8(PACKET13.Pull, (writer) => writer.u32(id)),
    alX = game.interact.bind(game);
  game.interact = (target) => {
    if (!alS(target) || !game.canAct) {
      alX(target);
      return;
    }
    game.setTarget(target);
    record3 = null;
    let main = scene.main;
    if (main && hy(main.tx, main.ty, target.tx, target.ty) <= VALUE_327) {
      record2 = null;
      alW(target.id);
      return;
    }
    game.approach(target, VALUE_327);
    record2 = { id: target.id, route: game.route, until: game.nowMs + VALUE_150003 };
  };
  let alY = game.canAttack.bind(game);
  game.canAttack = (char) => !alS(char) && alY(char);
  let alZ = "Banghui_GongchengGongchengchePanelMediator#减生命百分比",
    cannon = abc(al1.ui, {
      scene: () => scene.info,
      self: () => scene.main,
      ask: (amg) => al8(PACKET13.CannonInfo, (writer) => writer.i32(amg)),
      buy: (amg, amh, ami) => al8(PACKET13.CannonBuy, (writer) => writer.i32(amg).i32(ami)),
      fire: (amg, amh, slot, slot2) =>
        al8(PACKET13.CannonFire, (writer) => writer.i32(amg).i16(slot).i16(slot2)),
      damageText: (damage) => (al7(alZ) || "Giảm $0% SL tối đa").replace("$0", String(damage)),
    }),
    am1 = (npcId, name) => cannon.open(npcId, PACKET15[npcId], name),
    am2 = typeof game.onNpcClick == "function" ? game.onNpcClick.bind(game) : null;
  game.onNpcClick = (amg) => {
    if (PACKET15[amg.cfgId] === undefined || !alR()) {
      if (am2) {
        am2(amg);
      }
      return;
    }
    record2 = null;
    record3 = {
      charId: amg.id,
      npcId: amg.cfgId,
      ammo: PACKET15[amg.cfgId],
      name: amg.name,
      until: game.nowMs + VALUE_150003,
    };
  };
  let portal = null,
    box = null,
    am5 = false,
    am6 = () => {
      if (box) {
        box.close();
        box = null;
      }
    },
    am7 = () => !!(game.auto && game.auto.state && game.auto.state.isStart === true),
    am8 = (main) => {
      let flag = !!main.jumping,
        ami = !!main.moving && !flag,
        amj = am5 && !ami && !flag;
      am5 = ami;
      if (portal === null || main.dead || hy(main.tx, main.ty, portal.x, portal.y) > VALUE_129) {
        am6();
        return;
      }
      if (!(!amj || box || am7() || !lock.classList.contains("hidden"))) {
        box = getBox({
          root: al1.ui,
          text: al7("Engine_SceneWalkCommand#您确定传出本副本"),
          buttons: [
            {
              label: XAC_NHAN2,
              run: () => {
                box = null;
                emitNotice(al7("#正在准备传送..."), type8);
                al8(PACKET13.Leave);
              },
            },
            {
              label: HUY_BO2,
              run: () => {
                box = null;
              },
            },
          ],
        });
      }
    },
    am9 = 0,
    set = new Set();
  scene.hooks.update.unshift(function () {
    let visible = scene.visible;
    if (visible && amb && alR()) {
      let guildTags = scene.guildTags;
      for (let index = 0; index < visible.length; index++) {
        let amj = visible[index];
        if (amj.kind === kind5 && !amj.isSelf && amj !== scene.target) {
          let guildTag = guildTags ? guildTags.get(amj.id) : undefined;
          amj.nameStyle =
            guildTag && set.has(guildTag.slice(guildTag.indexOf("]") + 1)) ? ahU : ahV;
        }
      }
    }
  });
  scene.hooks.update.push(function (amg) {
    let main = scene.main;
    if (main && amb && portal !== null && alR()) {
      am8(main);
    }
    if (record2) {
      let char = scene.chars.get(record2.id);
      if (
        !main ||
        main.dead ||
        !char ||
        (game.route !== null && game.route !== record2.route) ||
        amg > record2.until
      ) {
        record2 = null;
      } else {
        if (!main.moving) {
          let id = record2.id,
            amk = hy(main.tx, main.ty, char.tx, char.ty) <= VALUE_327;
          record2 = null;
          if (amk) {
            alW(id);
          }
        }
      }
    }
    if (record3) {
      let aml = record3,
        char = scene.chars.get(aml.charId);
      if (!main || !char || scene.target !== char || amg > aml.until) {
        record3 = null;
      } else {
        if (hy(main.tx, main.ty, char.tx, char.ty) <= VALUE_227 + 1 && !main.moving) {
          record3 = null;
          am1(aml.npcId, aml.name);
        }
      }
    }
    if (amg >= am9 && alR()) {
      am9 = amg + VALUE_50013;
      for (let char of scene.chars.values()) {
        if (alS(char) && char.nameStyle !== ahT) {
          char.nameStyle = ahT;
          char.hpShownUntil = 0;
        } else {
          if (char.kind === kind5 && !char.isSelf) {
            char.alwaysShow = getAlwaysShow(char);
          }
        }
      }
    }
  });
  bus.on("npc:function", (payload) => {
    if (!(!payload || payload.handled)) {
      if (payload.func === FUNC_29 && payload.npcId === NPC_ID_1680) {
        payload.handled = true;
        emitNotice(al7("#正在准备传送..."), type8);
        al8(PACKET13.Lines);
      } else {
        if (PACKET15[payload.npcId] !== undefined && PACKET15[payload.npcId] === payload.func) {
          payload.handled = true;
          am1(payload.npcId, payload.name || "");
        }
      }
    }
  });
  bus.on("activity:banner", (payload) => {
    if (payload && !payload.handled && payload.kind === KIND_4) {
      payload.handled = true;
      bus.emit("arena:open-hoason");
    }
  });
  bus.on("hslk:conquer", () => {
    if (game.xserver && game.xserver.onHost) {
      bus.emit("hslk:rank", { my: 0, rows: [] });
      bus.emit("hslk:my-rank", { onRank: false, count: 0 });
      return;
    }
    al8(PACKET13.Rank, (writer) => writer.str(""));
    al8(PACKET13.MyRank);
  });
  let amb = false,
    emitHslkState = () => {
      let amg = amb;
      amb = false;
      portal = null;
      set = new Set();
      am5 = false;
      am6();
      buildHslk(false);
      alG([]);
      cannon.close();
      record2 = null;
      record3 = null;
      if (amg) {
        bus.emit("hslk:state", { inLine: false });
      }
    },
    list3 = [],
    ame = (amg) => {
      if (amg && list3.length === 0 && al1.avatars) {
        list3 = LABELS51.map((pickBag) => al1.avatars.acquire("clothes", pickBag, 20));
      } else {
        if (!amg && list3.length > 0) {
          list3.forEach((item) => al1.avatars.release(item));
          list3 = [];
        }
      }
    };
  bus.on("scene:enter", (payload) => {
    record = null;
    pathName = "";
    am9 = 0;
    ame((payload && payload.id) === ID_20197);
    if ((payload && payload.id) !== ID_20197 && amb) {
      emitHslkState();
      alP();
    }
  });
  let emitHslkMLines = () => {
    emitHslkState();
    alP();
    lines.close();
    confirm.close();
    if (touch) {
      bus.emit("hslk:m-lines", null);
      bus.emit("hslk:m-hoi", null);
    }
  };
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      emitHslkMLines();
    }
  });
  bus.on("kick", emitHslkMLines);
  bus.on("xserver:target", emitHslkMLines);
  return {
    lines: (kind) => buildLineRow(kind),
    confirm: (amg) => alo(amg),
    hud: (amg) => {
      if (amb) {
        emitHslkMHud(amg);
      }
    },
    guilds: (amg) => {
      set = new Set(amg.map((item) => item.name).filter(Boolean));
    },
    state: (amg) => {
      if (amg.inLine) {
        amb = true;
        portal = amg.portal;
      } else {
        emitHslkState();
      }
      bus.emit("hslk:state", amg);
    },
    lock: (amg) => alQ(amg),
    cannonInfo: (amg) => cannon.setInfo(amg),
    cannonBuy: () => {
      emitNotice(LABELS110["Banghui_MsgReceivedProxy#购买炮弹成功"]);
      cannon.refresh();
    },
    cannonResult: (record) => {
      if (record.ok) {
        emitNotice(adT(record));
        cannon.explode(record.ammo, record.x, record.y);
        cannon.refresh();
      } else {
        emitNotice(record.text, 1);
      }
    },
    rank: (muc) => bus.emit("hslk:rank", muc),
    myRank: (amg) => bus.emit("hslk:my-rank", amg),
    parts: {
      lines: lines,
      confirm: confirm,
      hud: hud,
      lock: lock,
      cannon: cannon,
      marks: () => marksElement,
    },
  };
}
export {
  DATA_HSLK_JSON,
  PACKET14,
  buildLines,
  readRecord204,
  readRecord205,
  readRecord206,
  readRecord207,
  readRecord208,
  readRecord209,
  readRecord210,
  readRecord211,
  wC,
};
