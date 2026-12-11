import "./006-xinfa-view.js";
import { d as buildBox } from "../game/network-and-world.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  B as aci,
  E as ShortcutsView,
  F as buildLoi,
  a as LABELS106,
  b as PACKET69,
  c as PACKET70,
  d as VALUE_1017,
  e as VALUE_195,
  f as MODE_2,
  g as VALUE_367,
  h as acy,
  i as VALUE_196,
  j as VALUE_2101,
  k as VALUE_368,
  l as VALUE_197,
  m as VALUE_017,
  s as VALUE_1100,
  t as VALUE_2103,
  w as TAB_5,
} from "../character/skill-tree.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as NUMBERS96, t as kind5 } from "../core/core-packets.js";
import { H as type6, M as type8, O as type9 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { a as akC } from "../core/event-bus.js";
import { Pg, SKILL_ID_50000 } from "./003-pose.js";
import { Effects, Kg, W8, al, z8 } from "./005-effects.js";
import {
  C9,
  ID_50001,
  S9,
  VALUE_2500,
  VALUE_300,
  VALUE_400,
  VALUE_500,
  VALUE_800,
  XinfaView,
  a1,
  j8,
  k9,
  needTarget,
  text,
  text2,
  text3,
  text4,
  text5,
  text6,
  y9,
} from "./006-xinfa-view.js";
a97({
  name: "skills",
  init(al1) {
    let { game, scene, socket } = al1,
      cssLoi = buildLoi(al1.addStyle, ["css/skills.css"], "kỹ năng"),
      model = {
        defs: new Map(),
        known: new Map(),
        bar: new Array(VALUE_1017).fill(null),
        barItems: new Array(VALUE_1017).fill(0),
        barCouple: new Array(VALUE_1017).fill(0),
        couple: new Map(),
        append: new Map(),
        mental: 0,
        guildGong: 0,
        party: 0,
        flags: 0,
        mp: 0,
        mpMax: 0,
        up: new Map(),
        totalLevel: 0,
        zhenqi: -1,
        adx: 0,
      };
    game.skills = {
      model: model,
      slotUsed: (alM) =>
        alM >= 1 &&
        alM <= VALUE_1017 &&
        (model.bar[alM - 1] != null ||
          model.barItems[alM - 1] !== 0 ||
          model.barCouple[alM - 1] !== 0),
      setItemSlot: (slot, dragFrom) =>
        socket.send(PACKET69.QuickItem, (writer) => writer.i16(slot).u8(dragFrom)),
    };
    let effects = new Effects(
        scene,
        al1.avatars,
        () => (game.jump && game.jump.trail ? game.jump.trail : null),
        al(game),
      ),
      al8 = new Pg(al1, effects, model.defs),
      record = { mp: 0, mpMax: 0 };
    function emitSkillMp() {
      record.mp = model.mp;
      record.mpMax = model.mpMax;
      akC.emit("skill:mp", record);
    }
    function emitNotice(text, type = 1) {
      akC.emit("notice", { type: type, text: text });
    }
    function alc(text) {
      emitNotice(text, type8);
    }
    function noteAutoPk(target) {
      if (
        target &&
        target.kind === kind5 &&
        game.auto &&
        game.auto.state &&
        game.auto.state.isStart
      ) {
        emitNotice(text5);
      }
    }
    let record2 = {
      active: false,
      known: null,
      targetId: 0,
      area: false,
      retry: false,
      route: null,
      nextRepathAt: 0,
      resumeAuto: false,
    };
    function alf() {
      record2.active = false;
      record2.known = null;
      record2.route = null;
    }
    let record3 = { skillId: 0, targetId: 0, at: -VALUE_2500, area: false, retry: false };
    function alh(skillId, targetId, area, retry, nowMs) {
      record3.skillId = skillId;
      record3.targetId = targetId;
      record3.at = nowMs;
      record3.area = area;
      record3.retry = retry;
    }
    let record4 = { cast: 0, stand: 0, deep: 0 };
    function alj(def, area, retry) {
      let range = def.range,
        alQ = !area && def.maxTargets <= 1;
      record4.stand =
        Math.max(alQ ? (retry ? range - 1 : range) : retry ? range - 2 : range - 1, 1) * 25;
      record4.cast = retry ? record4.stand : range * 25;
      record4.deep = retry ? record4.stand : Math.max(range - 1, 1) * 25;
      return record4;
    }
    function alk(main, target, cast) {
      let alP = target.px - main.px,
        alQ = target.py - main.py;
      return alP * alP + alQ * alQ <= cast * cast;
    }
    function sendStop() {
      let main = scene.main,
        path = main.path;
      if (!path) {
        return;
      }
      let alO = Math.min(main.pi, path.length / 2 - 1);
      if (alO < path.length / 2 - 1) {
        let path2 = path.slice(0, (alO + 1) * 2);
        main.path = path2;
        game.route = path2;
        game.routeSent = Math.min(game.routeSent, alO);
        socket.send(NUMBERS96.Stop, (writer) =>
          writer
            .i16(path2[alO * 2])
            .i16(path2[alO * 2 + 1])
            .u8(main.dir),
        );
      }
      game.keyWalking = false;
      record2.route = game.route;
    }
    function alm() {
      let mainSkillId = shortcutsView.mainSkillId,
        alN = mainSkillId !== 0 ? model.known.get(mainSkillId) : null;
      return alN && j8(alN.def) ? alN : model.known.get(SKILL_ID_50000);
    }
    game.hitSkill = {
      reachPx() {
        let alM = alm();
        return alM ? alM.def.range * 25 : 75;
      },
      cooling() {
        let alM = alm();
        return !!alM && (game.nowMs < alM.cdEnd || game.nowMs - alM.sentAt < VALUE_300);
      },
      send(target) {
        let alN = alm();
        if (!alN) {
          return;
        }
        let nowMs = game.nowMs;
        if (nowMs < alN.cdEnd) {
          alc(text);
          return;
        }
        if (nowMs - alN.sentAt < VALUE_300) {
          return;
        }
        alf();
        noteAutoPk(target);
        let id = alN.def.id,
          id2 = target.id;
        socket.send(PACKET69.Cast, (writer) => writer.i32(id).u32(id2));
        alN.sentAt = nowMs;
        alh(id, id2, acy(alN.def), false, nowMs);
      },
    };
    function aln(target, stand) {
      let grid = scene.grid,
        main = scene.main,
        alQ = grid.nearestWalkable(target.tx, target.ty);
      if (!alQ) {
        return false;
      }
      let path = grid.findPath(main.tx, main.ty, alQ[0], alQ[1], 40000);
      if (!path) {
        return false;
      }
      let index = path.length / 2 - 1;
      for (let index2 = 0; index2 <= index; index2++) {
        let alV = (path[index2 * 2] - target.tx) * 25,
          alW = (path[index2 * 2 + 1] - target.ty) * 25;
        if (alV * alV + alW * alW <= stand * stand) {
          index = index2;
          break;
        }
      }
      if (index < 1) {
        return true;
      }
      let path2 = path.slice(0, (index + 1) * 2);
      game.keyWalking = false;
      game.chaseWalk = true;
      game.startRoute(path2);
      game.chaseWalk = false;
      record2.route = path2;
      return true;
    }
    function alo(main, target, deep) {
      let path = main.path;
      if (!path) {
        return true;
      }
      let alQ = path.length / 2 - 1,
        alR = (alS) => {
          let alT = (path[alS * 2] - target.tx) * 25,
            alU = (path[alS * 2 + 1] - target.ty) * 25;
          return alT * alT + alU * alU > deep * deep;
        };
      return !alR(Math.min(main.pi, alQ)) || alR(alQ);
    }
    function sendCast(sentAt) {
      let main = scene.main;
      if (!game.canAct) {
        alf();
        return;
      }
      if (game.keyWalking || (main.moving && game.route !== record2.route)) {
        alf();
        return;
      }
      let known = record2.known,
        def = known.def,
        target = null;
      if (record2.targetId !== 0) {
        target = scene.chars.get(record2.targetId);
        if (!target || target.dead) {
          alf();
          return;
        }
        let alV = alj(def, record2.area, record2.retry);
        if (!alk(main, target, alV.cast)) {
          let route = record2.route;
          if (main.moving && route) {
            let alX = (route[route.length - 2] - target.tx) * 25,
              alY = (route[route.length - 1] - target.ty) * 25;
            if (alX * alX + alY * alY <= alV.cast * alV.cast) {
              return;
            }
          }
          if (game.stickHeld === true) {
            alf();
            return;
          }
          if (sentAt < record2.nextRepathAt) {
            return;
          }
          record2.nextRepathAt = sentAt + VALUE_400;
          if (!aln(target, alV.stand)) {
            alf();
            emitNotice("Không tới được mục tiêu");
          }
          return;
        }
      }
      if (main.moving) {
        if (!target || alo(main, target, alj(def, record2.area, record2.retry).deep)) {
          sendStop();
        }
        return;
      }
      if (target) {
        main.face(target.tx, target.ty);
      }
      let id = def.id,
        targetId = record2.targetId;
      socket.send(PACKET69.Cast, (writer) => writer.i32(id).u32(targetId));
      known.sentAt = sentAt;
      alh(id, targetId, acy(def), record2.retry, sentAt);
      let resumeAuto = record2.resumeAuto;
      alf();
      let target2 = scene.target;
      if (resumeAuto && game.canAttack(target2)) {
        game.autoAttack = true;
        game.pursueId = target2.id;
      }
    }
    function alq(known, targetId, area, retry, nowMs) {
      game.autoAttack = false;
      game.pursueId = 0;
      game.keyWalking = false;
      record2.active = true;
      record2.known = known;
      record2.targetId = targetId;
      record2.area = area;
      record2.retry = retry;
      record2.route = game.route;
      record2.nextRepathAt = 0;
      record2.resumeAuto = false;
      sendCast(nowMs);
    }
    function alr(known) {
      if (!known || !game.canAct || known.def.mode === MODE_2 || known.def.mode === VALUE_367) {
        return;
      }
      if (known.def.mode === VALUE_195 || acy(known.def)) {
        noteAutoPk(scene.target);
      }
      let nowMs = game.nowMs;
      if (nowMs < known.cdEnd) {
        alc(text);
        return;
      }
      if (nowMs - known.sentAt < VALUE_300) {
        return;
      }
      let def = known.def,
        area = acy(def),
        target = scene.target,
        targetId = 0;
      if (def.mode === VALUE_195) {
        if (!game.canAttack(target)) {
          let text = typeof game.noHitReason == "function" ? game.noHitReason(target) : "";
          if (text) {
            emitNotice(text);
          } else {
            emitNotice(needTarget, type6);
          }
          return;
        }
        targetId = target.id;
      }
      let main = scene.main;
      if (
        area &&
        game.canAttack(target) &&
        main &&
        !(
          (game.stickHeld === true || main.jumping === true) &&
          !alk(main, target, alj(def, true, false).cast)
        )
      ) {
        targetId = target.id;
      }
      if (
        targetId !== 0 &&
        main &&
        main.jumping === true &&
        !alk(main, target, alj(def, area, false).cast)
      ) {
        emitNotice(text3);
        return;
      }
      alq(known, targetId, area, false, nowMs);
    }
    function als(id) {
      let alN = record3;
      if (alN.skillId !== id || game.nowMs - alN.at > VALUE_2500) {
        return false;
      }
      alN.skillId = 0;
      if (alN.targetId === 0) {
        return alN.area ? (emitNotice(needTarget, type6), true) : false;
      }
      let char = scene.chars.get(alN.targetId);
      if (!char) {
        return false;
      }
      if (char.dead) {
        emitNotice(text4, type9);
        return true;
      }
      let known = model.known.get(id),
        main = scene.main,
        flag = !!(game.auto && game.auto.state && game.auto.state.isStart === true);
      return !alN.retry &&
        known &&
        main &&
        game.canAct &&
        game.canAttack(char) &&
        !record2.active &&
        !game.autoAttack &&
        !flag &&
        !game.keyWalking &&
        game.stickHeld !== true &&
        !main.moving &&
        main.jumping !== true &&
        game.nowMs >= known.cdEnd
        ? (alq(known, char.id, alN.area, true, game.nowMs), true)
        : (emitNotice(text2), true);
    }
    let items = () => game.items;
    function coupleHas(alM) {
      let def = model.defs.get(alM),
        wedding = game.wedding,
        alP = wedding && wedding.state ? wedding.state.self : null;
      return !!(
        def &&
        alP &&
        alP.spouseId !== 0 &&
        (game.attr ? game.attr.level : 1) >= def.needLevel
      );
    }
    function coupleUsable(id) {
      let wedding = game.wedding,
        alO = wedding && wedding.state ? wedding.state.self : null;
      if (!alO || alO.spouseId === 0 || !Array.isArray(alO.skills) || !alO.skills.includes(id)) {
        return false;
      }
      let alP = alx(id);
      return !!alP && alP.mode === VALUE_367;
    }
    function alx(id) {
      let def = model.defs.get(id);
      if (def) {
        return def.tab === TAB_5 ? def : null;
      }
      let alO =
        game.wedding && typeof game.wedding.skill == "function" ? game.wedding.skill(id) : null;
      if (!alO) {
        return null;
      }
      let alP = aci({
        id: id,
        name: alO.name,
        desc: alO.descr || "",
        iconBig: alO.iconBig,
        useway: alO.useway,
        coolMs: alO.cooldown,
      });
      alP.icon = alO.icon | 0;
      alP.tab = TAB_5;
      alP.mode = alO.useway === 1 ? VALUE_367 : MODE_2;
      alP.range = 0;
      alP.party = 0;
      return alP;
    }
    function aly(id) {
      let record = model.couple.get(id);
      if (!record) {
        let def = alx(id);
        if (!def) {
          return null;
        }
        record = {
          def: def,
          level: 1,
          slot: 0,
          mpCost: 0,
          cdMs: 0,
          cdEnd: 0,
          cdTotal: 0,
          sentAt: -VALUE_300,
          couple: true,
        };
        let cdTotal =
          game.coupleSkill && game.coupleSkill.has(id) ? game.coupleSkill.cooldownLeft(id) : 0;
        if (cdTotal > 0) {
          record.cdEnd = game.nowMs + cdTotal;
          record.cdTotal = cdTotal;
        }
        model.couple.set(id, record);
      }
      return record;
    }
    function alz(def) {
      if (!game.canAct) {
        return;
      }
      if (def.tab === TAB_5) {
        let alO = model.couple.get(def.id);
        if (alO && game.nowMs < alO.cdEnd) {
          alc(text);
          return;
        }
        if (game.coupleSkill && game.coupleSkill.has(def.id)) {
          game.coupleSkill.cast(def.id);
        } else {
          if (coupleUsable(def.id) && game.wedding && typeof game.wedding.songPhi == "function") {
            game.wedding.songPhi(def.id);
          }
        }
        return;
      }
      if (def.id === ID_50001) {
        if (game.jump && typeof game.jump.setMode == "function") {
          game.jump.setMode(!game.jump.state.mode);
        }
        return;
      }
      let alN = C9[def.id];
      if (alN) {
        S9(alN.code, alN.ctrl);
      }
    }
    let useSongPhi = W8(game, alc, y9);
    game.skills.useSongPhi = useSongPhi;
    al1.onKey("Ctrl+KeyX", z8(game, useSongPhi));
    function alB(known) {
      if (known) {
        if (known.def.mode === VALUE_367) {
          alz(known.def);
        } else {
          alr(known);
        }
      }
    }
    function alC(itemId) {
      let alN = items();
      if (!alN || !alN.store || !game.canAct) {
        return;
      }
      if (alN.store.cooldownLeft(itemId) > 0) {
        emitNotice(text6, type6);
        return;
      }
      let bagSlot = shortcutsView.bagSlotOf(itemId);
      if (bagSlot !== 0) {
        alN.store.use(bagSlot, 1);
      }
    }
    function use(index) {
      let alN = model.bar[index];
      if (alN) {
        if (alN.known) {
          let def = alN.known.def;
          if (j8(def)) {
            shortcutsView.setMainSkill(def.id);
          }
          alB(alN.known);
        } else {
          alC(alN.itemId);
        }
      }
    }
    let shortcutsView = new ShortcutsView(al1.ui, model, {
      cssLoi: cssLoi,
      use: use,
      setSlot(id, dragFrom) {
        socket.send(PACKET69.Slot, (writer) => writer.i32(id).u8(dragFrom));
      },
      setItemSlot(slot, dragFrom) {
        socket.send(PACKET69.QuickItem, (writer) => writer.i16(slot).u8(dragFrom));
      },
      items: items,
      coupleHas: coupleHas,
      coupleUsable: coupleUsable,
      coupleSlot: (id) => {
        let index = model.barCouple.indexOf(id);
        return id !== 0 && index >= 0 ? index + 1 : 0;
      },
      onPick(id) {
        akC.emit("skill:pick", { id: id });
      },
      guildGong() {
        return model.guildGong;
      },
      learn(alM) {
        let alN = items(),
          bagSlot = shortcutsView.bagSlotOf(alM.book);
        if (alN && alN.store && bagSlot !== 0) {
          alN.store.use(bagSlot, 1);
        }
      },
      level() {
        return game.attr ? game.attr.level : 1;
      },
      copper() {
        return game.attr && typeof game.attr.copper == "number" ? game.attr.copper : 0;
      },
      upgrade(id, useItem) {
        socket.send(PACKET69.Upgrade, (writer) => writer.i32(id).u8(useItem ? 1 : 0));
      },
    });
    if (typeof fetch == "function") {
      aiv("data/skilltip.json")
        .then((result) => {
          shortcutsView.resTable.load(result);
        })
        .catch((error) => {
          akc.warn(
            "skill",
            "không nạp được data/skilltip.json, chú giải võ học dựng từ danh mục: " + error.message,
          );
        });
    }
    let xinfa = new XinfaView(al1.ui, model, {
      pick: (alM) => socket.send(PACKET69.Mental, (writer) => writer.i32(alM)),
      tip: (alM, alN, alO, alP) => shortcutsView.showTip(alM, alN, alO, alP),
      moveTip: (alM) => shortcutsView.moveTip(alM),
      hideTip: () => shortcutsView.hideTip(),
      sound: (alM) => akC.emit("audio:play", { id: alM ? "ui.open" : "ui.close" }),
    });
    akC.on("dazuo:xinfa", (payload) => {
      if (payload) {
        payload.handled = true;
      }
      if (!!game.self) {
        if (!xinfa.open && game.xserver && game.xserver.onHost) {
          akC.emit("notice", { type: 0, text: LABELS106["跨服服务器中，禁用此功能"] });
          return;
        }
        xinfa.toggle();
      }
    });
    for (let index = 0; index < VALUE_1017; index++) {
      al1.onKey("Digit" + ((index + 1) % 10), () => use(index));
    }
    al1.onKey("KeyV", () => shortcutsView.togglePanel());
    akC.on("skill:open", () => {
      if (shortcutsView.panelOpen) {
        ajU(shortcutsView.panel);
      } else {
        shortcutsView.togglePanel();
      }
    });
    if (buildTouch3()) {
      game.skillPanels = { ui: shortcutsView, xinfa: xinfa };
    }
    al1.onKey("Escape", () => {
      if (xinfa.open) {
        xinfa.setOpen(false);
      } else {
        if (shortcutsView.panelOpen) {
          shortcutsView.togglePanel();
        }
      }
    });
    socket.on(PACKET70.Defs, (reader) => {
      model.defs.clear();
      for (let alO = reader.u16(); alO > 0 && !reader.bad; alO--) {
        let record = {
          id: reader.i32(),
          name: reader.str(),
          desc: reader.str(),
          icon: reader.i32(),
          party: reader.u8(),
          needLevel: reader.u16(),
          mode: reader.u8(),
          range: reader.u8(),
          maxTargets: reader.u8(),
          e0File: a1(reader.i32()),
          e1File: a1(reader.i32()),
          e2File: a1(reader.i32()),
          sound: reader.i32(),
          tab: reader.u8(),
          showOrder: reader.u8(),
          scope: reader.u8(),
          book: 0,
          bookIcon: 0,
          iconBig: 0,
          skillType: 2,
          depParam: 0,
          depValue: 0,
          bangGong: 0,
          cdOwn: 0,
          flags: 0,
        };
        if (!reader.bad) {
          model.defs.set(record.id, record);
        }
      }
      akc.info("skill", "danh mục " + model.defs.size + " kỹ năng");
    });
    socket.on(PACKET70.Extra, (reader) => {
      for (let alO = reader.u16(); alO > 0 && !reader.bad; alO--) {
        let alP = reader.i32(),
          record = {
            book: reader.i32(),
            bookIcon: reader.i32(),
            iconBig: reader.i32(),
            skillType: reader.u8(),
            depParam: reader.u8(),
            depValue: reader.u16(),
            bangGong: reader.u16(),
            cdOwn: reader.u32(),
            flags: reader.u8(),
          },
          def = model.defs.get(alP);
        if (def && !reader.bad) {
          Object.assign(def, record);
        }
      }
      shortcutsView.refreshDetail();
    });
    function alG() {
      model.bar.fill(null);
      for (let known of model.known.values()) {
        if (known.slot >= 1 && known.slot <= VALUE_1017) {
          model.bar[known.slot - 1] = { known: known };
        }
      }
      for (let index = 0; index < VALUE_1017; index++) {
        if (model.barItems[index] !== 0) {
          model.bar[index] = { itemId: model.barItems[index] };
        } else {
          if (model.barCouple[index] !== 0) {
            let known = aly(model.barCouple[index]);
            if (known) {
              known.slot = index + 1;
              model.bar[index] = { known: known };
            }
          }
        }
      }
    }
    socket.on(PACKET70.State, (reader) => {
      let nowMs = game.nowMs;
      model.party = reader.u8();
      model.flags = reader.u8();
      model.mp = reader.i32();
      model.mpMax = reader.i32();
      let known = model.known,
        map = new Map();
      for (let alR = reader.u8(); alR > 0 && !reader.bad; alR--) {
        let alS = reader.i32(),
          level = reader.u16(),
          slot = reader.u8(),
          mpCost = reader.u16(),
          cdMs = reader.u32(),
          alX = reader.u32(),
          cdTotal = reader.u32(),
          def = model.defs.get(alS);
        if (reader.bad || !def) {
          continue;
        }
        let am0 = known.get(alS),
          record = {
            def: def,
            level: level,
            slot: slot,
            mpCost: mpCost,
            cdMs: cdMs,
            cdEnd: alX > 0 ? nowMs + alX : 0,
            cdTotal: cdTotal,
            sentAt: am0 ? am0.sentAt : -VALUE_300,
            grp: am0 ? am0.grp : 0,
          };
        map.set(alS, record);
        if (slot >= 1 && slot <= VALUE_1017) {
          model.barItems[slot - 1] = 0;
          model.barCouple[slot - 1] = 0;
        }
      }
      model.known = map;
      alG();
      if (record2.active) {
        alf();
      }
      shortcutsView.refresh();
      xinfa.refresh(known.size > 0 && [...map.keys()].some((key) => !known.has(key)));
      emitSkillMp();
      if (known.size > 0) {
        let keys = [];
        for (let key of map.keys()) {
          if (!known.has(key)) {
            keys.push(key);
          }
        }
        for (let id of keys) {
          akC.emit("skill:learned", { id: id });
        }
        if (keys.length === 1) {
          let def = model.defs.get(keys[0]);
          if (
            def &&
            (def.tab === VALUE_1100 || def.tab === VALUE_2103) &&
            def.skillType === 2 &&
            def.mode !== MODE_2
          ) {
            shortcutsView.openAt(def.id);
            let am6 = map.get(def.id),
              index = model.bar.findIndex((item) => !item),
              slot = am6 && am6.slot >= 1 && am6.slot <= VALUE_1017 ? am6.slot : index + 1;
            if (am6 && !(am6.slot >= 1 && am6.slot <= VALUE_1017) && index >= 0) {
              socket.send(PACKET69.Slot, (writer) => writer.i32(def.id).u8(slot));
            }
            if (slot >= 1) {
              setTimeout(() => shortcutsView.flyToBar(def.id, slot), 0);
            }
          }
        }
      }
    });
    socket.on(PACKET70.QuickBar, (reader) => {
      let alO = reader.u8(),
        barItems = new Array(VALUE_1017).fill(0),
        barCouple = new Array(VALUE_1017).fill(0);
      for (let index = 0; index < alO && !reader.bad; index++) {
        let alS = reader.u8(),
          alT = reader.i32();
        if (index < VALUE_1017 && alS === VALUE_2101) {
          barItems[index] = alT;
        } else {
          if (index < VALUE_1017 && alS === VALUE_368) {
            barCouple[index] = alT;
          } else {
            if (index < VALUE_1017 && alS === VALUE_196) {
              let alU = model.known.get(alT);
              if (alU) {
                alU.slot = index + 1;
              }
            }
          }
        }
      }
      if (!reader.bad) {
        model.barItems = barItems;
        model.barCouple = barCouple;
        for (let alV of model.couple.values()) {
          alV.slot = 0;
        }
        for (let alW of model.known.values()) {
          if (
            alW.slot >= 1 &&
            alW.slot <= VALUE_1017 &&
            (barItems[alW.slot - 1] !== 0 || barCouple[alW.slot - 1] !== 0)
          ) {
            alW.slot = 0;
          }
        }
        alG();
        shortcutsView.refresh();
      }
    });
    function alH(alN) {
      if (!(
        !alN ||
        !(alN.train > 0) ||
        alN.train < alN.total ||
        !model.known.has(alN.id) ||
        (game.xserver && game.xserver.onHost)
      )) {
        buildBox(
          "kungfu",
          {
            skin: "ji",
            tip: LABELS106["你有武功可以升级。"],
            onClick: () => {
              if (!shortcutsView.panelOpen) {
                shortcutsView.togglePanel();
              }
            },
          },
          al1.ui,
        );
      }
    }
    socket.on(PACKET70.Train, (reader) => {
      let alO = reader.i32(),
        train = reader.i32(),
        alQ = model.up.get(alO);
      if (!reader.bad && alQ) {
        alQ.train = train;
        shortcutsView.refreshDetail();
      }
      let def = model.defs.get(alO);
      if (!reader.bad && def && def.mode === MODE_2) {
        let text = def.name + LABELS106["Skill_XinFaXiuLian_Mediator#熟练度"];
        if (scene.main) {
          scene.float(scene.main, text, "xinfaTrain", game.nowMs);
        }
        akC.emit("notice", { type: type8, text: text });
      }
      if (!reader.bad && alQ) {
        alH(alQ);
      }
    });
    socket.on(PACKET70.Append, (reader) => {
      let map = new Map();
      for (let alP = reader.u8(); alP > 0 && !reader.bad; alP--) {
        let alQ = reader.i32();
        map.set(alQ, reader.u16());
      }
      if (!reader.bad) {
        model.append = map;
        shortcutsView.refresh();
        xinfa.refresh();
      }
    });
    socket.on(PACKET70.Mental, (reader) => {
      let alO = reader.i32();
      if (!reader.bad) {
        model.mental = alO;
        xinfa.refresh();
        akC.emit("skill:mental", { id: alO });
      }
    });
    akC.on("guild:self", (payload) => {
      model.guildGong = payload && typeof payload.gong == "number" ? payload.gong : 0;
      shortcutsView.refreshDetail();
    });
    let alI = false;
    function alJ() {
      let alN = items();
      if (!(alI || !alN || typeof alN.onChange != "function")) {
        alI = true;
        alN.onChange((alO) => {
          if (alO === "bag" || alO === "defs" || alO === "cross") {
            shortcutsView.refresh();
          }
        });
      }
    }
    akC.on("self:info", alJ);
    game.skillBar = {
      slots: VALUE_1017,
      rideHost: shortcutsView.rideHost,
      beginDrag: (event, id) => {
        if (!model.known.has(id) && coupleUsable(id)) {
          let alP = aly(id);
          shortcutsView.startDrag(event, id, alP ? alP.slot : 0);
          return;
        }
        shortcutsView.beginExternalDrag(event, id);
      },
      endDrag: () => shortcutsView.endDrag(),
      dragSkill: () => shortcutsView.dragId,
      takeDrop: () => shortcutsView.takeDrop(),
      picked: () =>
        shortcutsView.panelOpen || (shortcutsView.giuChon && shortcutsView.giuChon())
          ? shortcutsView.pickId
          : 0,
      clearPick: () => shortcutsView.setPick(0),
      use: use,
      bar: model.bar,
      cast: (known) => alB(known),
      noteAutoPk: noteAutoPk,
      useItem: (item) => alC(item),
      pending: () => record2.active,
      place(id, alO) {
        let alP = model.known.get(id) || (coupleUsable(id) ? aly(id) : null);
        if (
          !alP ||
          alP.def.mode === MODE_2 ||
          !(alO >= 1 && alO <= VALUE_1017) ||
          alP.slot === alO
        ) {
          return false;
        }
        let slot = alP.slot,
          alR = model.bar[alO - 1];
        socket.send(PACKET69.Slot, (writer) => writer.i32(id).u8(alO));
        if (alR && slot >= 1 && slot <= VALUE_1017) {
          shortcutsView.moveEntry(alR, slot);
        }
        return true;
      },
      clear: (alN) => shortcutsView.clearSlot(alN - 1),
      text: { needTarget: needTarget },
      known: (id) => model.known.get(id) || (coupleUsable(id) ? aly(id) : null),
      coupleList: () => {
        let wedding = game.wedding,
          skills =
            wedding && wedding.state && Array.isArray(wedding.state.self.skills)
              ? wedding.state.self.skills
              : [],
          list = [];
        for (let id of skills) {
          let alR = coupleUsable(id) ? aly(id) : null;
          if (alR) {
            list.push(alR);
          }
        }
        return list;
      },
      def: (alN) => model.defs.get(alN) || null,
      levelText: (alN) =>
        model.known.has(alN) ? shortcutsView.levelText(model.known.get(alN)) : "",
      bindTip: (alN, alO) => shortcutsView.bindExternalTip(alN, alO),
      tipModel: (def) => shortcutsView.tipModelOf(def),
      showEntryTip: (anchor, alO) => shortcutsView.showEntryTip(anchor, alO),
      externalDef: aci,
      mental: () => model.mental,
      setMental: (mental) => socket.send(PACKET69.Mental, (writer) => writer.i32(mental)),
    };
    socket.on(PACKET70.Up, (reader) => {
      let totalLevel = reader.f64(),
        map = new Map();
      for (let alQ = reader.u8(); alQ > 0 && !reader.bad; alQ--) {
        let record = {
          id: reader.i32(),
          level: reader.u16(),
          need: reader.u16(),
          copper: reader.f64(),
          total: reader.i32(),
          train: reader.i32(),
          top: reader.u8() === 1,
        };
        if (!reader.bad) {
          map.set(record.id, record);
        }
      }
      if (!reader.bad) {
        model.totalLevel = totalLevel;
        model.up = map;
        shortcutsView.refreshDetail();
        for (let alS of map.values()) {
          alH(alS);
        }
      }
    });
    akC.on("zhenqi", ({ now }) => {
      if (model.zhenqi !== now) {
        model.zhenqi = now;
        shortcutsView.refreshDetail();
      }
    });
    let text7 = "";
    akC.on("self:attr", (payload) => {
      let alO = payload ? payload.level + "|" + payload.copper : "";
      if (alO !== text7) {
        text7 = alO;
        shortcutsView.refreshDetail();
      }
    });
    akC.on("attr:sheet", (payload) => {
      let adx = payload && payload.attackSpeed > 0 ? payload.attackSpeed : 0;
      if (adx !== model.adx) {
        model.adx = adx;
        shortcutsView.refreshDetail();
      }
    });
    socket.on(PACKET70.Mp, (reader) => {
      model.mp = reader.i32();
      model.mpMax = reader.i32();
      shortcutsView.refreshMp();
      emitSkillMp();
    });
    socket.on(PACKET70.Cd, (reader) => {
      let nowMs = game.nowMs,
        list = [];
      for (let alQ = reader.u8(); alQ > 0 && !reader.bad; alQ--) {
        let alR = reader.i32(),
          alS = reader.u32(),
          cdTotal = reader.u32(),
          alU = model.known.get(alR);
        if (alU && !reader.bad) {
          alU.cdEnd = alS > 0 ? nowMs + alS : 0;
          alU.cdTotal = cdTotal;
          list.push(alU);
        }
      }
      if (list.length > 1) {
        let grp = Math.min(...list.map((item) => item.def.id));
        for (let alW of list) {
          alW.grp = grp;
        }
      }
    });
    socket.on(PACKET70.Cast, (reader) => al8.onPacket(reader));
    socket.on(PACKET70.Fail, (reader) => {
      let id = reader.i32(),
        reason = reader.u8();
      if (!reader.bad) {
        if (reason !== VALUE_017 || !als(id)) {
          alc(k9[reason] || "Không xuất được chiêu");
        }
        akC.emit("skill:fail", { id: id, reason: reason });
      }
    });
    let alL = new Kg(scene, () => (game.jump && game.jump.trail ? game.jump.trail : null));
    socket.on(PACKET70.Knock, (reader) => {
      let alO = reader.u32(),
        x = reader.i16(),
        y = reader.i16(),
        alR = reader.u8(),
        char = scene.chars.get(alO);
      if (reader.bad || !char) {
        return;
      }
      let alT = alR === VALUE_197 && char.kind === kind5;
      if (char.isSelf) {
        game.route = null;
        game.keyWalking = false;
      }
      let nowMs = game.nowMs,
        px = char.px,
        py = char.py;
      char.slideTo(x, y, alT ? VALUE_800 : VALUE_500, nowMs);
      if (alT) {
        alL.start(char, x, y, px, py, nowMs);
      } else {
        alL.cancel(char);
      }
    });
    socket.on(PACKET70.BuffFx, (reader) => {
      let char = scene.chars.get(reader.u32()),
        def = model.defs.get(reader.i32()),
        alQ = reader.i16(),
        alR = reader.i16();
      if (char && def && def.e2File && !reader.bad) {
        effects.spot(def.e2File, char, alQ * 25, alR * 25, game.nowMs);
      }
    });
    socket.on(PACKET70.Sub, (reader) => {
      let char = scene.chars.get(reader.u32()),
        def = model.defs.get(reader.i32());
      if (char && def && !reader.bad) {
        scene.float(char, def.name, "xinfa", game.nowMs);
      }
    });
    akC.on("combat:swing", (payload) => {
      if (payload.skill === 0) {
        al8.swing(payload.attackerId, payload.targetId);
      }
    });
    akC.on("combat:hit", (payload) => {
      let def = model.defs.get(payload.skillId === 0 ? SKILL_ID_50000 : payload.skillId);
      if (def && def.e2File) {
        let char = scene.chars.get(payload.targetId);
        if (char) {
          effects.attach(def.e2File, char, game.nowMs);
        }
      }
    });
    if (Array.isArray(game.targetHolds)) {
      game.targetHolds.push((alN) => record2.active && record2.targetId === alN.id);
    }
    scene.hooks.update.push((sentAt, alO) => {
      if (record2.active) {
        sendCast(sentAt);
      }
      al8.update(sentAt);
      effects.update(sentAt, alO);
      shortcutsView.tick(sentAt);
      alL.update(sentAt);
    });
    scene.hooks.drawOver.push((alN) => {
      if (scene.fxLevel !== 0) {
        effects.draw(alN);
      }
    });
    akC.on("scene:loading", ({ progress }) => {
      if (progress < 1) {
        alf();
        al8.clear();
        effects.clear();
        alL.clear();
        shortcutsView.hideTip();
      }
    });
    akC.on("scene:enter", () => shortcutsView.show());
    akC.on("couple:cd", ({ id, ms }) => {
      let alP = model.couple.get(id);
      if (alP) {
        alP.cdEnd = ms > 0 ? game.nowMs + ms : 0;
        alP.cdTotal = ms;
      }
    });
    akC.on("wedding:self", (payload) => {
      let max = payload && payload.songPhiMs > 0 ? payload.songPhiMs : 0;
      for (let alP of model.couple.values()) {
        if (alP.def.mode === VALUE_367 && !(game.coupleSkill && game.coupleSkill.has(alP.def.id))) {
          if (max > 0 && game.nowMs + max > alP.cdEnd) {
            alP.cdEnd = game.nowMs + max;
            alP.cdTotal = Math.max(max, alP.def.cdOwn || 0);
          } else {
            if (max <= 0) {
              alP.cdEnd = 0;
            }
          }
        }
      }
      shortcutsView.refresh();
    });
    akC.on("self:info", () => {
      model.couple.clear();
      model.barCouple.fill(0);
    });
  },
});
