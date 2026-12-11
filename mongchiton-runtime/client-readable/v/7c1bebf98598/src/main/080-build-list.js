import "./079-win-view.js";
import { c as buildApplyWin } from "../social/red-packets.js";
import { d as buildBox, e as z, f as A } from "../game/network-and-world.js";
import {
  D as a23,
  a as LABELS85,
  b as PACKET41,
  c as PACKET42,
  d as VALUE_200012,
  e as VALUE_1681,
  f as VALUE_563,
  g as VALUE_572,
  h as VALUE_144,
  i as VALUE_258,
  j as readRecord79,
  k as readRecord80,
  l as readRecord81,
  m as readRecord82,
  n as readRecord83,
  o as readRecord84,
  p as a2H,
} from "../quests/assassin-quest.js";
import {
  b as a3l,
  c as a3m,
  e as buildText2,
  g as a3o,
  h as readRecord90,
  i as readRecord91,
  j as readRecord92,
} from "../social/feast-window-frame.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as getImage,
  b as getNode,
  c as getOkBtn,
  e as buildOff,
} from "../social/team-window-frame.js";
import { e as ahO } from "../ui-kit/rich-text.js";
import { h as buildEvent } from "../hud/hud-frame.js";
import { b as aiv } from "../core/data-fetch.js";
import { c as aix } from "../core/hotkeys-and-open-events.js";
import { v as VALUE_374 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { $g } from "./005-effects.js";
import { WinView } from "./079-win-view.js";
var order = 4;
var VALUE_12000 = 12000;
a97({
  name: "cisha",
  init(al1) {
    let { game, socket, bus } = al1,
      tasks = game.tasks;
    if (!tasks || !tasks.store) {
      akc.warn("cisha", "chưa có hệ nhiệm vụ (features/npc): bỏ qua nhiệm vụ Thích Khách");
      return;
    }
    al1.addStyle("css/cisha.css");
    let store = tasks.store,
      map = new Map(),
      record = null,
      env = {
        itemDef: (item) => (game.items && game.items.store ? game.items.store.def(item) : null),
        askDefs: (set) => {
          if (game.items && typeof game.items.askDefs == "function") {
            game.items.askDefs(set);
          }
        },
        sceneId: () => (game.scene && game.scene.info ? game.scene.info.id : 0),
      },
      record2 = {
        refreshTarget: () => socket.send(PACKET41.Order, (writer) => writer.u8(1)),
        goNpc: () => {
          let info = store.infos.get(VALUE_200012),
            acceptNpc = info ? info.acceptNpc || info.endNpc : null;
          tasks.goTo(
            acceptNpc && acceptNpc.id > 0
              ? { npcId: acceptNpc.id, sceneId: acceptNpc.sceneId, x: acceptNpc.x, y: acceptNpc.y }
              : { npcId: VALUE_1681, sceneId: 0, x: 0, y: 0 },
          );
        },
        cancelTask: () => bus.emit("cisha:cancel", { taskId: VALUE_200012 }),
        claim: () => socket.send(PACKET41.Claim),
        avenge: (picked) => socket.send(PACKET41.Avenge, (writer) => writer.i32(picked)),
        refreshAvenge: () => socket.send(PACKET41.Reward, (writer) => writer.u8(2)),
        exchange: (id, slot) =>
          socket.send(PACKET41.Exchange, (writer) => writer.i32(id).i16(slot)),
        sound: (alq) => bus.emit("audio:play", { id: alq ? "ui.open" : "ui.close" }),
        notice: (text) => bus.emit("notice", { type: 0, text: text }),
        openBank: () => socket.send(PACKET41.Bank),
      },
      touch = buildTouch3(),
      panels = touch
        ? {
            showOrder() {},
            showExplain() {},
            toggleExplain: () => false,
            showReward() {},
            showAvenge() {},
            renderAvenge() {},
            onDefs() {},
            showBank() {},
            isOpen: () => false,
            close() {},
            closeAll() {},
            showIntro() {},
            closeIntroIfOpen: () => false,
          }
        : new WinView(al1.ui, env, record2);
    if (touch) {
      game.cishaM = { panels: panels, env: env, on: record2 };
    }
    let headBtn = buildEvent({
        key: "cisha",
        order: order,
        className: "cs-head-btn",
        label: a2H.GROUP,
        tip: () => a2H.GROUP,
        onClick: () => {
          if (a23(store.cisha)) {
            if (!panels.closeIntroIfOpen()) {
              ale = true;
              socket.send(PACKET41.Reward, (writer) => writer.u8(3));
            }
            return;
          }
          panels.toggleExplain(true, null);
        },
      }),
      ale = false,
      alf = (alq, skin, tip, onClick) => ({
        show(alv) {
          if (alv) {
            buildBox(alq, { skin: skin, tip: tip, onClick: onClick }, al1.ui);
          } else {
            z(alq, al1.ui);
          }
        },
        get visible() {
          return A(alq, al1.ui);
        },
      }),
      rewardBtn = alf(
        "cisha",
        "ci",
        LABELS85["你顺利完成刺杀任务，奖励不要忘记领取，点击领取！"],
        () => socket.send(PACKET41.Reward, (writer) => writer.u8(0)),
      ),
      avengeBtn = alf("fuchou", "fu", LABELS85["你手刃了仇人，奖励不要忘记领取，点击领取！"], () =>
        socket.send(PACKET41.Reward, (writer) => writer.u8(1)),
      );
    game.cishaIsMyTarget = (alq) => {
      let cisha = store.cisha;
      return !!cisha && cisha.status === VALUE_144 && cisha.target > 0 && cisha.target === alq.id;
    };
    game.pkExempt = (alq) => {
      let cisha = store.cisha;
      return cisha && (cisha.status === VALUE_144 || cisha.status === VALUE_258)
        ? game.cishaIsMyTarget(alq)
        : map.has(alq.id);
    };
    aix(
      () => {
        let cisha = store.cisha;
        return !!cisha && (cisha.status === VALUE_144 || cisha.status === VALUE_258);
      },
      (text) => bus.emit("notice", { type: 1, text: text }),
    );
    let ali = () => (game.self ? game.self.id : 0);
    function alj(char, alr) {
      if (char.id === ali()) {
        if (alr) {
          if (char.name !== a2H.NICK) {
            char.cishaName = char.name;
            char.name = a2H.NICK;
          }
        } else {
          if (char.cishaName !== undefined) {
            if (char.name === a2H.NICK) {
              char.name = char.cishaName;
            }
            char.cishaName = undefined;
          }
        }
      }
    }
    function alk(char) {
      if (game.scene && game.scene.target === char && typeof game.emitTarget == "function") {
        game.emitTarget();
      }
    }
    let all = new $g(() => (game.jump && game.jump.trail ? game.jump.trail : null));
    function alm(id) {
      map.delete(id);
      all.forget(id);
      let char = game.scene && game.scene.chars ? game.scene.chars.get(id) : null;
      if (char) {
        alj(char, false);
      }
    }
    if (game.scene && game.scene.hooks && game.scene.hooks.update) {
      game.scene.hooks.update.push(function (alq) {
        if (map.size === 0) {
          return;
        }
        let now = Date.now();
        for (let [id, second] of map) {
          if (now > second) {
            alm(id);
            continue;
          }
          let char = game.scene.chars.get(id);
          if (char) {
            alj(char, true);
            all.step(char, alq);
          }
        }
      });
    }
    socket.on(PACKET42.State, (reader) => {
      let cisha = readRecord79(reader);
      if (reader.bad) {
        return;
      }
      let cisha2 = store.cisha;
      cisha.at = Date.now();
      store.cisha = cisha;
      bus.emit("cike:change");
      headBtn.show(!cisha.closed);
      rewardBtn.show(!!cisha.reward);
      avengeBtn.show(!!cisha.avenge);
      headBtn.dot(!!(cisha.reward || cisha.avenge));
      if (cisha.status === VALUE_144 || cisha.status === VALUE_258) {
        map.set(ali(), 1 / 0);
      } else {
        alm(ali());
      }
      if (cisha.status !== VALUE_144) {
        panels.close("order");
      }
      if (!a23(cisha)) {
        panels.close("intro");
      }
      if (!cisha.foe) {
        record = null;
      }
      if (
        !cisha2 ||
        cisha2.status !== cisha.status ||
        cisha2.taken !== cisha.taken ||
        cisha2.limit !== cisha.limit
      ) {
        tasks.refresh();
      }
    });
    socket.on(PACKET42.Order, (reader) => {
      let record = readRecord80(reader);
      if (!reader.bad) {
        panels.showOrder(record);
      }
    });
    let aln = false;
    function alo() {
      if (!aln && game.items && typeof game.items.onChange == "function") {
        aln = true;
        game.items.onChange((alq) => {
          if (alq === "defs") {
            panels.onDefs();
          }
        });
      }
    }
    socket.on(PACKET42.Reward, (reader) => {
      let record = readRecord81(reader);
      if (!reader.bad) {
        if (record.kind === 3) {
          if (ale && record.intro) {
            ale = false;
            alo();
            panels.showIntro(record.intro, store.cisha);
          }
        } else {
          if (record.kind === 0) {
            if (record.amount > 0) {
              panels.showReward(record.amount);
            } else {
              panels.close("reward");
            }
          } else {
            alo();
            panels.showAvenge(record.items);
          }
        }
      }
    });
    socket.on(PACKET42.Bank, (reader) => {
      let record = readRecord82(reader);
      if (!reader.bad) {
        alo();
        panels.showBank(record);
      }
    });
    socket.on(PACKET42.Clue, (reader) => {
      let record2 = readRecord83(reader);
      if (!reader.bad) {
        record = record2;
        if (panels.isOpen("explain")) {
          panels.showExplain(false, record);
        }
      }
    });
    socket.on(PACKET42.Marks, (reader) => {
      let record = readRecord84(reader);
      if (reader.bad) {
        return;
      }
      let als = ali();
      if (record.full) {
        for (let key of [...map.keys()]) {
          if (key !== als) {
            alm(key);
          }
        }
      }
      let alu = Date.now() + VALUE_12000;
      for (let row of record.rows) {
        if (row.id !== als) {
          if (row.on) {
            map.set(row.id, alu);
          } else {
            alm(row.id);
          }
        }
      }
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || payload.handled)) {
        if (payload.func === VALUE_563) {
          payload.handled = true;
          let foe = store.cisha && store.cisha.foe;
          if (panels.toggleExplain(false, foe ? record : null) && foe) {
            socket.send(PACKET41.Clue, (writer) => writer.i32(payload.npcId).u8(1));
          }
        } else {
          if (payload.func === VALUE_572) {
            payload.handled = true;
            socket.send(PACKET41.Bank);
          }
        }
      }
    });
    let alp = ({ id }) => {
      let char = game.scene && game.scene.chars ? game.scene.chars.get(id) : null;
      if (char) {
        alk(char);
      }
    };
    bus.on("entity:name", alp);
    bus.on("entity:look", alp);
    bus.on("scene:enter", () => {
      let alq = ali();
      for (let key of [...map.keys()]) {
        if (key !== alq) {
          map.delete(key);
        }
      }
      all.clear();
    });
    bus.on("self:info", () => {
      panels.closeAll();
      map.clear();
      all.clear();
      record = null;
      store.cisha = null;
      headBtn.show(false);
      headBtn.dot(false);
      rewardBtn.show(false);
      avengeBtn.show(false);
    });
    game.cisha = {
      panels: panels,
      marks: map,
      state: () => store.cisha,
      headBtn: headBtn,
      rewardBtn: rewardBtn,
      avengeBtn: avengeBtn,
    };
  },
});
function buildLeads3(al1) {
  let image = getImage("div", "fe-leads");
  al1.append(image);
  let map = new Map();
  function drop(key) {
    let al7 = map.get(key);
    if (al7) {
      al7.remove();
      map.delete(key);
    }
  }
  function show(key, al7) {
    drop(key);
    let image2 = getImage("div", "fe-lead"),
      image3 = getImage("div", "fe-lead-text");
    for (let textContent of a3l(a3m(al7.text, "", ...(al7.args || [])))) {
      let image = getImage("div", "fe-line");
      image.textContent = textContent;
      image3.append(image);
    }
    let image4 = getImage("div", "fe-lead-buttons");
    image4.append(
      getOkBtn("tm-btn", "secondButton", al7.button, () => {
        drop(key);
        if (al7.run) {
          al7.run();
        }
      }),
    );
    let node = getNode("fe-close fe-lead-close", "", () => drop(key));
    image2.append(getImage("div", "fe-lead-title", al7.title), image3, image4, node);
    image.append(image2);
    map.set(key, image2);
  }
  return {
    show: show,
    drop: drop,
    clear() {
      for (let key of [...map.keys()]) {
        drop(key);
      }
    },
    has: (al6) => map.has(al6),
  };
}
function buildList(api, panels, al3) {
  let al4 = api.t,
    state = { page: 1, pages: 1, rows: [], selected: -1 },
    rows = { 0: al4("#未开始"), 1: al4("#进行中"), 2: al4("#已结束") },
    image = getImage("div", "fe-list"),
    okBtn = getOkBtn("tm-small fe-list-prev", "smallButton", al4("#上一页"), () => alf(-1)),
    image2 = getImage("div", "fe-text fe-center fe-list-count"),
    okBtn2 = getOkBtn("tm-small fe-list-next", "smallButton", al4("#下一页"), () => alf(1)),
    okBtn3 = getOkBtn("tm-btn fe-list-help", "secondButton", al4("WeddingList#婚宴帮助"), () =>
      panels.toggleHelp(),
    ),
    okBtn4 = getOkBtn("tm-btn fe-list-give", "secondButton", al4("WeddingList#送上红包"), () => {
      let row = state.rows[state.selected];
      if (row) {
        api.send(1162, (writer) => writer.i32(row.id).i32(-1));
      }
    }),
    okBtn5 = getOkBtn("tm-btn fe-list-take", "secondButton", al4("WeddingList#领取红包"), () =>
      panels.gifts.toggle(),
    );
  al3.append(
    buildText2("fe-glow fe-c-blue50 fe-list-head", al4("WeddingList#婚宴规模"), 5, 8),
    image,
    okBtn,
    image2,
    okBtn2,
    okBtn3,
    okBtn4,
    okBtn5,
  );
  function buildListRow() {
    image2.textContent = state.page + "/" + state.pages;
    buildOff(okBtn, state.page > 1);
    buildOff(okBtn2, state.page < state.pages);
    buildOff(okBtn4, state.rows.length > 0);
    image.textContent = "";
    if (api.onList) {
      api.onList(state, rows);
    }
    state.rows.forEach((row, index) => {
      let image2 = getImage(
        "div",
        "fe-list-row" + (index === state.selected ? " is-selected" : ""),
      );
      image2.append(
        getImage("div", "fe-col-type", api.typeName(row.type)),
        getImage("div", "fe-col-time", a3o(row.start)),
        getImage("div", "fe-col-state", rows[row.state] || ""),
        getImage("div", "fe-col-groom", row.groom),
        getImage("div", "fe-col-bride", row.bride),
        getImage("div", "fe-col-line", String(row.channel)),
      );
      image2.addEventListener("click", () => {
        state.selected = index;
        buildListRow();
      });
      image.append(image2);
    });
  }
  function alf(alg) {
    let page = state.page + alg;
    if (page >= 1 && page <= state.pages) {
      state.page = page;
      api.send(1166, (writer) => writer.u8(page));
    }
  }
  return {
    state: state,
    act: {
      goto: (alg) => alf(alg - state.page),
      select(selected) {
        state.selected = selected;
        buildListRow();
      },
      help: () => panels.toggleHelp(),
      give: () => okBtn4.click(),
      take: () => okBtn5.click(),
    },
    show() {
      state.page = 1;
      state.pages = 1;
      state.rows = [];
      state.selected = -1;
      buildListRow();
      api.send(1166, (writer) => writer.u8(1));
    },
    update(alg) {
      if (alg.page === state.page) {
        state.pages = Math.max(alg.pages, 1);
        state.rows = alg.rows;
        state.selected = alg.rows.length > 0 ? 0 : -1;
        buildListRow();
      }
    },
  };
}
var DATA_FEAST_JSON = "data/feast.json";
var VALUE_200004 = 20000;
var mobType = 7;
var VALUE_5008 = 500;
function mq(text) {
  return (al2) => text[al2] || "";
}
function gq(al1, type) {
  return type === 1 ? al1("#普通") : type === 2 ? al1("#富贵") : type === 3 ? al1("#豪门") : "";
}
a97({
  name: "feast",
  init(al1) {
    al1.addStyle("css/feast.css");
    let { game, scene, socket, bus } = al1,
      data = { sceneId: 0, types: [], tableIds: [], text: {} },
      set = new Set(),
      al8 = mq(data.text),
      map = new Map(),
      now = 0,
      api = {
        data: data,
        t: (alo) => al8(alo),
        typeName: (type) => gq(al8, type),
        send: (alo, alp) => socket.send(alo, alp),
        notice: (text) => bus.emit("notice", { type: 1, text: text }),
        closeTablePanels: () => {},
      },
      alc = buildTouch3()
        ? (game.feastM = {
            api: api,
            impl: null,
            gan(impl) {
              this.impl = impl;
            },
            panels: null,
            cho: [],
            khiCo(alo) {
              if (this.panels) {
                alo(this.panels);
              } else {
                this.cho.push(alo);
              }
            },
          })
        : null,
      panels = null,
      list = null,
      leads = buildLeads3(al1.ui),
      isTable = (char) => !!char && char.kind === VALUE_374 && set.has(char.cfgId);
    function alh() {
      let teamPanel = game.teamPanel;
      if (!teamPanel || list) {
        return;
      }
      let alp = teamPanel.addTab({
        key: "feast",
        label: al8("#婚宴列表"),
        onShow: () => list.show(),
      });
      list = buildList(api, panels, alp);
    }
    function ali() {
      panels = buildApplyWin(al1, api);
      if (alc) {
        alc.panels = panels;
        alc.cho.splice(0).forEach((item) => item(panels));
        let record = {
          openHost: panels.openHost,
          toggleHelp: panels.toggleHelp,
          closeAll: panels.closeAll,
        };
        panels.openHost = () => {
          if (!alc.impl) {
            record.openHost();
            return;
          }
          alc.impl.mo(true);
          panels.gifts.open();
        };
        panels.toggleHelp = () => (alc.impl ? alc.impl.doi() : record.toggleHelp());
        panels.closeAll = () => {
          record.closeAll();
          if (alc.impl) {
            alc.impl.dong();
          }
        };
      }
      if (!game.wedding || al1.ui.querySelector(".tm-page-consort")) {
        alh();
      } else {
        bus.on("wedding:ready", alh);
        setTimeout(alh, 5000);
      }
    }
    aiv(DATA_FEAST_JSON)
      .then((result) => {
        Object.assign(data, result);
        al8 = mq(data.text);
        set.clear();
        for (let tableId of data.tableIds) {
          set.add(tableId);
          scene.mobTypes?.set(tableId, mobType);
          scene.pixelHitIds?.add(tableId);
        }
        ali();
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu tiệc cưới" });
        console.error("feast: không nạp được " + DATA_FEAST_JSON, error);
      });
    let record = null;
    function alk(view) {
      if (panels) {
        if (view.gave && view.tableId > 0) {
          panels.dine.show(view);
        } else {
          if (!view.gave) {
            panels.give.show(view);
          }
        }
      }
    }
    socket.on(1177, (reader) => {
      let view = readRecord91(reader);
      if (reader.bad) {
        return;
      }
      record = null;
      if (view.tableId === -1 || view.sceneId !== game.sceneId) {
        alk(view);
        return;
      }
      let main = scene.main;
      if ((main && main.tx === view.x && main.ty === view.y) || !game.moveTo(view.x, view.y)) {
        alk(view);
        return;
      }
      record = { view: view, route: game.route, until: game.nowMs + VALUE_200004 };
    });
    let all = game.interact.bind(game);
    game.interact = (target) => {
      if (!isTable(target) || !game.canAct) {
        all(target);
        return;
      }
      game.setTarget(target);
      record = null;
      socket.send(1162, (writer) => writer.i32(0).i32(target.id));
    };
    let alm = game.canAttack.bind(game);
    game.canAttack = (char) => !isTable(char) && alm(char);
    let aln = 0;
    scene.hooks.update.push((alo) => {
      if (record) {
        let main = scene.main;
        if (!main || main.dead || (game.route !== null && game.route !== record.route)) {
          record = null;
        } else {
          if (!main.moving || alo > record.until) {
            let view = record.view;
            record = null;
            alk(view);
          }
        }
      }
      if (alo >= aln && set.size > 0 && game.sceneId === data.sceneId) {
        aln = alo + VALUE_5008;
        for (let char of scene.chars.values()) {
          if (char.nameStyle === null && isTable(char)) {
            char.nameStyle = ahO;
            char.noBar = true;
            char.mobType = mobType;
          }
        }
      }
    });
    socket.on(1176, (reader) => {
      let record = readRecord90(reader);
      if (!reader.bad && panels) {
        panels.gifts.update(record);
      }
    });
    socket.on(1178, (reader) => {
      let record = readRecord92(reader);
      if (!reader.bad && list) {
        list.update(record);
      }
    });
    socket.on(1175, (reader) => {
      let alp = reader.u8(),
        alq = reader.i32(),
        type = reader.u8(),
        als = reader.u8();
      if (!reader.bad) {
        if (alp === 0) {
          leads.show("feast-soon", {
            title: al8("#【新的婚宴】"),
            text: al8("ImageLeadCanvas#TA特地为您举办了一场"),
            args: [gq(al8, type), alq, als],
            button: al8("#确定"),
          });
        } else {
          if (alp === 1) {
            leads.show("feast-money", {
              title: al8("#【婚宴红包】"),
              text: al8("ImageLeadCanvas#您还没有领走您的婚宴红包"),
              button: al8("#领取红包"),
              run: () => {
                if (panels && !panels.gifts.isOpen()) {
                  panels.gifts.open();
                }
              },
            });
          }
        }
      }
    });
    socket.on(1179, (reader) => {
      let id = reader.i32(),
        ms = reader.u32();
      if (!reader.bad) {
        map.set(id, game.nowMs + ms);
        bus.emit("couple:cd", { id: id, ms: ms });
      }
    });
    bus.on("feast:open", () => panels && panels.openHost());
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 1) {
        record = null;
        if (panels) {
          api.closeTablePanels();
        }
      }
    });
    bus.on("self:info", () => {
      record = null;
      map.clear();
      leads.clear();
      if (panels) {
        panels.closeAll();
      }
    });
    game.feast = {
      data: data,
      isTable: isTable,
      openHost: () => panels && panels.openHost(),
      requestGifts: () => socket.send(1161, (writer) => writer.u8(1)),
      panels: () => panels,
      list: () => list,
      leads: leads,
    };
    game.coupleSkill = {
      ids: [6003, 6004],
      has: (alo) => alo === 6003 || alo === 6004,
      cooldownLeft: (id) => Math.max(0, (map.get(id) || 0) - game.nowMs),
      cast(known) {
        let now2 = Date.now();
        return !this.has(known) || !game.canAct || now2 - now < 350
          ? false
          : ((now = now2), socket.send(1167, (writer) => writer.i32(known)), true);
      },
    };
  },
});
