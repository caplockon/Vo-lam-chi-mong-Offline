import "./030-search.js";
import { l as Reader } from "../game/network-and-world.js";
import {
  a as a4V,
  c as LABELS88,
  d as a4X,
  e as RankingWindow,
  j as WindowView6,
} from "../arena/ranking-window.js";
import { u as RenameView } from "../items/bag-password-window.js";
import { a as a97 } from "../core/feature-registry.js";
import { g as buildAlert6 } from "../social/team-window-frame.js";
import { xa as VALUE_2100 } from "../mounts/mount-window.js";
import { b as Info, c as News, d as Kungfu } from "../guild/guild-info-page.js";
import { b as PACKET73 } from "../character/titles.js";
import {
  C as NUMBERS94,
  E as VALUE_434,
  H as readRecord166,
  d as LABELS112,
  l as PACKET76,
  la as aeJ,
  oa as MenuView,
  pa as AlertView,
  qa as TipIcoView,
  u as af0,
} from "../guild/guild-window.js";
import { c as PACKET78 } from "../guild/guild-art.js";
import { a as MenuView2 } from "../items/item-menu.js";
import { a as ah1 } from "../chat/chat-box.js";
import { a as ah8 } from "../core/gm-tools.js";
import { t as ahX } from "../ui-kit/rich-text.js";
import { a as NUMBERS96, t as kind5 } from "../core/core-packets.js";
import { a as aiS } from "../ui-kit/tooltip-placement.js";
import { v as ajq } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { g as ajS, i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { Contribute, Copper, Token } from "./028-contribute.js";
import { Create, List, Members } from "./029-members.js";
import { Join, Search, Title, z0 } from "./030-search.js";
var AV = ahX;
var VALUE_45 = 4;
var LABELS10 = ["members", "news", "contribute", "kungfu", "search", "title", "copper", "token"];
var LABELS11 = [
  "join",
  "title",
  "search",
  "copper",
  "token",
  "create",
  "kungfu",
  "news",
  "contribute",
  "members",
  "list",
  "info",
];
a97({
  name: "guild",
  init(al1) {
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/guild.css");
    let { socket, bus, scene } = al1,
      store = new z0(socket),
      say = (text, type = 1) => bus.emit("notice", { type: type, text: text }),
      menu = new MenuView(al1.ui),
      alert = new AlertView(al1.ui),
      tipIcoView = new TipIcoView(al1.ui),
      panels = {},
      alb = (name) => String(name || "").normalize("NFC"),
      actions = {
        create: (name, name2, name3, alp) =>
          socket.send(PACKET76.CreateFlag, (writer) =>
            writer.str(alb(name)).str(alb(name2)).str(alb(name3)).u8(alp),
          ),
        checkName: (name) => socket.send(PACKET76.CheckName, (writer) => writer.str(alb(name))),
        apply: (alm) => socket.send(PACKET76.Apply, (writer) => writer.i32(alm)),
        applyRole: (id, name) =>
          socket.send(PACKET76.ApplyRole, (writer) => writer.i32(id > 0 ? id : 0).str(alb(name))),
        answerApply: (id, aln) =>
          socket.send(PACKET76.AnswerApply, (writer) => writer.i32(id).u8(aln ? 1 : 0)),
        invite: (name) => socket.send(PACKET76.Invite, (writer) => writer.str(alb(name))),
        answerInvite: (guildId, aln) =>
          socket.send(PACKET76.AnswerInvite, (writer) => writer.i32(guildId).u8(aln ? 1 : 0)),
        leave: () => socket.send(PACKET76.Leave),
        kick: (id) => socket.send(PACKET76.Kick, (writer) => writer.i32(id)),
        setRank: (id, aln) => socket.send(PACKET76.SetRank, (writer) => writer.i32(id).u8(aln)),
        setTitle: (alm, name) =>
          socket.send(PACKET76.SetTitle, (writer) => writer.i32(alm).str(alb(name))),
        setNotice: (notice) => socket.send(PACKET76.SetNotice, (writer) => writer.str(alb(notice))),
        setAutoJoin: (autoJoin) =>
          socket.send(PACKET76.SetAutoJoin, (writer) => writer.u8(autoJoin ? 1 : 0)),
        setAutoInvite: (autoInvite) =>
          socket.send(PACKET76.SetAutoInvite, (writer) => writer.u8(autoInvite ? 1 : 0)),
        donate: (alm) => socket.send(PACKET76.Donate, (writer) => writer.f64(alm)),
        donateTokens: (alm) =>
          socket.send(PACKET76.Tokens, (writer) => {
            writer.u8(alm.length);
            for (let alo of alm) {
              writer.i32(alo.item).i32(alo.count);
            }
          }),
        charm: () => socket.send(PACKET76.Charm),
        disband: () => socket.send(PACKET76.Disband),
        flagUp: (alm) => socket.send(PACKET76.FlagUp, (writer) => writer.u8(alm)),
        setFlagHelp: (flagHelp) => {
          socket.send(PACKET76.FlagHelp, (writer) => writer.u8(flagHelp ? 1 : 0));
          let aln = store.more.get(store.self.id);
          if (aln) {
            aln.skipHelp = !!flagHelp;
          }
        },
        openPanel: (panel) => {
          let record = { panel: panel, handled: false };
          bus.emit("guild:panel", record);
          if (!record.handled) {
            say("Chưa mở");
          }
        },
        openFlag: () => actions.openPanel("flag"),
        gm: (trim) => socket.send(NUMBERS96.GM, (writer) => writer.str(trim)),
        lookPlayer: (id) => bus.emit("look:open", { id: id }),
        lookGuild: (id) => panels.info.look(id),
        addFriend: (name) => bus.emit("social:add-friend", { name: name }),
        learnSkill: (item) => {
          let items = al1.game.items;
          if (!(!items || !items.store) && !(items.store.countOf(item.book) <= 0)) {
            for (let [first, second] of items.store.slots) {
              if (second.id === item.book) {
                items.store.use(first, 1);
                return;
              }
            }
          }
        },
        itemIconOf: (id) => {
          let items = al1.game.items,
            alo =
              items && items.store && typeof items.store.def == "function"
                ? items.store.def(id)
                : null;
          return alo && alo.icon ? alo.icon : PACKET78[id] || 0;
        },
      };
    function watch() {
      let set = new Set();
      for (let aln of ["info", "list", "members", "contribute", "news"]) {
        let panel = panels[aln];
        if (panel && panel.p.visible) {
          for (let need of panel.needs) {
            set.add(need);
          }
        }
      }
      if (store.self.id && af0(store.self.rank)) {
        set.add("applies");
      }
      store.watch([...set]);
    }
    let env = {
      ui: al1.ui,
      game: al1.game,
      bus: bus,
      store: store,
      actions: actions,
      menu: menu,
      alert: alert,
      say: say,
      panels: panels,
      watch: watch,
      get gm() {
        return ah8();
      },
      open: (alm) => panels[alm].p.open(),
      toggle: (alm) => panels[alm].p.toggle(),
    };
    panels.info = new Info(env);
    panels.list = new List(env);
    panels.create = new Create(env);
    panels.members = new Members(env);
    panels.search = new Search(env);
    ajS(panels.search.p.root, panels.members.p.root);
    panels.title = new Title(env);
    panels.join = new Join(env);
    panels.contribute = new Contribute(env);
    panels.copper = new Copper(env);
    panels.token = new Token(env);
    panels.news = new News(env);
    panels.kungfu = new Kungfu(env);
    al1.game.guild = {
      store: store,
      actions: { flagUp: actions.flagUp, setFlagHelp: actions.setFlagHelp },
      env: env,
    };
    ah1()
      .then(() => panels.list.render())
      .catch(() => {});
    bus.on("gm:tools", () => panels.list.render());
    function alf() {
      if (store.known) {
        if (store.self.id) {
          if (panels.info.visible && buildMwBack(panels.info.p.root)) {
            ajU(panels.info.p.root);
          } else {
            if (panels.info.visible) {
              panels.info.close();
            } else {
              panels.info.look(store.self.id);
            }
          }
        } else {
          panels.list.p.toggle();
        }
      }
    }
    function alg() {
      menu.close();
      alert.close();
      aeJ();
      tipIcoView.clear();
      for (let alm of LABELS11) {
        panels[alm].p.close();
      }
    }
    store.on("self", ({ moved, first }) => {
      let alo = store.self;
      bus.emit("guild:self", {
        id: alo.id,
        name: alo.name,
        rank: alo.rank,
        level: alo.level,
        gong: alo.gong,
      });
      if (moved && !first) {
        if (alo.id) {
          tipIcoView.prune("inv:", new Set());
          if (!panels.info.visible || !panels.info.isOwn()) {
            panels.info.look(alo.id);
          }
        } else {
          panels.info.close();
          for (let alp of LABELS10) {
            panels[alp].p.close();
          }
        }
      }
      if (!alo.id || !af0(alo.rank)) {
        tipIcoView.prune("app:", new Set());
      }
      watch();
    });
    let guildRename = new RenameView(al1.ui, {
      title: "Thẻ Đổi Tên Bang",
      note: "Chú ý: chỉ bang chủ dùng được. Tên 2-6 chữ, không trùng bang khác; đổi xong mới trừ thẻ.",
      className: "gd-rename",
      onRename: (name) => socket.send(PACKET76.Rename, (writer) => writer.str(alb(name))),
      sound: (alm) => bus.emit("audio:play", { id: alm ? "ui.open" : "ui.close" }),
    });
    bus.on("bagpass:m-noi", (payload) => {
      payload.guildRename = guildRename;
    });
    store.on("result", ({ op: alm, ok }) => {
      if (ok) {
        if (alm === NUMBERS94.RenameOpen) {
          guildRename.show(store.self.name || "");
          return;
        }
        if (alm === NUMBERS94.Rename) {
          guildRename.input.value = "";
          guildRename.close();
          return;
        }
        if (alm === NUMBERS94.Create) {
          panels.create.done();
          panels.list.p.close();
          if (!panels.info.visible) {
            panels.info.look(store.self.id);
          }
        } else {
          if (alm === NUMBERS94.Donate) {
            panels.copper.p.close();
          } else {
            if (alm === NUMBERS94.Apply) {
              store.ask("list", true);
            } else {
              if (alm === NUMBERS94.FlagUp) {
                let partytask = al1.game.partytask;
                if (
                  partytask &&
                  partytask.store &&
                  typeof partytask.store.needFlags == "function"
                ) {
                  partytask.store.needFlags(true);
                }
                store.ask("info", true);
              }
            }
          }
        }
      }
    });
    store.on("invited", (payload) => {
      let aln = "inv:" + payload.guildId;
      tipIcoView.remove(aln);
      tipIcoView.add(aln, payload.guildName, () => {
        let invite = store.invites.find((invite) => invite.guildId === payload.guildId);
        if (invite) {
          panels.join.show(
            { kind: "invite", guildId: invite.guildId, playerId: invite.byId },
            {
              name: invite.byName,
              level: invite.byLevel,
              head: invite.byHead || 0,
              party: invite.byParty || 0,
              guild: invite.guildName,
            },
          );
        }
      });
    });
    store.on("applies", () => {
      let list = store.applies ? store.applies.list : [],
        set = new Set(list.map((item) => "app:" + item.id));
      tipIcoView.prune("app:", set);
      if (!(!store.self.id || !af0(store.self.rank))) {
        for (let alo of list) {
          tipIcoView.add("app:" + alo.id, alo.name, () => {
            let alp = store.applies ? store.applies.list.find((item) => item.id === alo.id) : null;
            if (alp) {
              panels.join.show(
                { kind: "apply", id: alp.id, playerId: alp.id },
                {
                  name: alp.name,
                  level: alp.level,
                  head: alp.head || 0,
                  party: alp.party || 0,
                  guild: store.self.name,
                },
              );
            }
          });
        }
      }
    });
    let ali = false;
    bus.on("self:info", () => {
      if (!ali) {
        ali = true;
        bus.on("social:name-menu", alj);
      }
    });
    function alj({ id, name, items }) {
      let id2 = al1.game.self ? al1.game.self.id : 0;
      if (!Array.isArray(items) || !store.known || (id > 0 && id === id2) || (!(id > 0) && !name)) {
        return;
      }
      let record = {
          label: LABELS112["帮邀"],
          order: 6,
          run: () => (store.self.id ? actions.invite(name) : actions.applyRole(id, name)),
        },
        index = items.findIndex((item) => item && item.label === "Tổ đội");
      if (index >= 0) {
        items.splice(index + 1, 0, record);
      } else {
        items.push(record);
      }
    }
    ajq({
      id: VALUE_434,
      label: "Bang Hội",
      send: (trim) => socket.send(PACKET76.Chat, (writer) => writer.str(trim)),
    });
    store.on("chat", (payload) =>
      bus.emit("chat", {
        channel: VALUE_434,
        id: payload.id,
        name: payload.name,
        text: payload.text,
      }),
    );
    let tags = store.tags;
    store.hold = (alm) => {
      let game = al1.game;
      if (game.watchHold === null || !game.loading) {
        return false;
      }
      let alo = new Uint8Array(
        alm.view.buffer,
        alm.view.byteOffset + alm.p,
        alm.end - alm.p,
      ).slice();
      game.watchHold.push(() =>
        store.applyTags(readRecord166(new Reader(new DataView(alo.buffer)))),
      );
      return true;
    };
    scene.guildTags = tags;
    scene.hooks.drawOver.push(function (alm) {
      if (tags.size === 0) {
        return;
      }
      let visible = scene.visible;
      for (let index = 0; index < visible.length; index++) {
        let alp = visible[index];
        if (
          alp.kind !== kind5 ||
          alp.dead ||
          alp.alpha < 1 ||
          alp.cike ||
          (scene.hideMask && (scene.hideMask(alp) & 2) !== 0)
        ) {
          continue;
        }
        let tag = tags.get(alp.id);
        if (tag === undefined) {
          continue;
        }
        let label = al1.labels.get(tag, AV);
        if (!label || !label.w) {
          continue;
        }
        let als = alp.nameTop + VALUE_45;
        alm.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          Math.round(alp.px) - (label.w >> 1),
          als - label.h,
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
        alp.headTop = Math.min(alp.headTop, als - label.h);
      }
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        tags.clear();
      }
    });
    bus.on("self:info", () => {
      alg();
      store.reset();
    });
    bus.on("self:attr", (payload) => {
      if (panels.copper.p.visible && typeof payload.copper == "number") {
        panels.copper.setHave(payload.copper);
      }
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alg();
      }
    });
    bus.on("guild:open", () => {
      if (store.known && !panels.info.visible && !panels.list.p.visible) {
        alf();
      } else {
        if (panels.info.visible) {
          panels.info.p.open();
        } else {
          if (panels.list.p.visible) {
            panels.list.p.open();
          }
        }
      }
    });
    bus.on("guild:invite-player", (payload) => {
      if (!(!payload || !(payload.id > 0))) {
        payload.handled = true;
        if (store.self.id > 0) {
          actions.invite(String(payload.name || ""));
        } else {
          actions.applyRole(payload.id, String(payload.name || ""));
        }
      }
    });
    let element = al1.ui.querySelector(".key-hints");
    if (element) {
      element.textContent += " · G bang hội";
    }
    al1.onKey("KeyG", alf);
    al1.onKey("Escape", () => {
      if (menu.visible) {
        menu.close();
      } else {
        if (alert.visible) {
          alert.close();
        } else {
          if (!panels.token.picking) {
            let alm = LABELS11.find((item) => panels[item].p.visible);
            if (alm) {
              panels[alm].p.close();
            }
          }
        }
      }
    });
  },
});
a97({
  name: "rank",
  init(al1) {
    al1.addStyle("css/items.css");
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/rank.css");
    let store = new RankingWindow((alf, alg) => al1.socket.send(alf, alg)),
      menuView = new MenuView2(al1.ui),
      env = {
        self: () => ({
          id: al1.game.self ? al1.game.self.id : 0,
          level: al1.game.attr ? al1.game.attr.level : 1,
        }),
        notice: (text) => al1.bus.emit("notice", { type: 1, text: text }),
        alert: (alf) => buildAlert6(al1.ui, [alf], [{ label: "Xác nhận", run() {} }]),
        items: () => al1.game.items,
        rideFrame: (rideDetail) =>
          al1.game.mounts && al1.game.mounts.rankFrame
            ? al1.game.mounts.rankFrame(rideDetail)
            : null,
        viewMount: (id) => {
          if (al1.game.mounts && al1.game.mounts.view) {
            al1.game.mounts.view(VALUE_2100, id, 0);
          }
        },
        rowMenu: (row, event) => {
          let alh = a4X(
            row,
            event.type,
            env.self().id,
            (ali, alj) => al1.bus.emit(ali, alj),
            event.instance,
            event.online !== false,
          );
          menuView.show(
            event.clientX || 0,
            event.clientY || 0,
            alh.map((item) => ({ label: item.label, action: () => item.run() })),
          );
        },
        sound: (alf) => al1.bus.emit("audio:play", { id: alf ? "ui.open" : "ui.close" }),
      },
      windowView = null,
      windowView2 = null,
      windowViews = [];
    if (!buildTouch3()) {
      windowView = new WindowView6(al1.ui, store, env);
      windowView2 = new WindowView6(al1.ui, store, env, { panel: "instance" });
      windowViews.push(windowView, windowView2);
    }
    al1.game.rank = {
      store: store,
      env: env,
      gan(alf, alg) {
        windowView = alf;
        windowView2 = alg;
        windowViews.push(alf, alg);
      },
    };
    let al8 = () => {
      if (windowView) {
        if (!windowView.open && al1.game.xserver && al1.game.xserver.onHost) {
          env.notice(LABELS88["跨服服务器中，禁用此功能"]);
          return;
        }
        windowView.toggle();
      }
    };
    store.onCatalog = () => {
      for (let windowView of windowViews) {
        if (windowView.open) {
          windowView.renderCatalog();
        }
      }
    };
    store.onPage = (page) => windowViews.forEach((windowView) => windowView.onPage(page));
    store.onStats = (stats) => windowViews.forEach((windowView) => windowView.onStats(stats));
    store.onPlayer = (payload) => {
      windowViews.forEach((windowView) => windowView.onPlayer(payload));
      al1.bus.emit("rank:player", payload);
    };
    store.onEquip = (alf) => {
      windowViews.forEach((windowView) => windowView.onEquip(alf));
      al1.bus.emit("rank:equip", alf);
    };
    store.onVote = (payload) => {
      windowViews.forEach((windowView) => windowView.onVote(payload));
      al1.bus.emit("rank:vote", payload);
    };
    al1.bus.on("rank:player-request", (payload) => {
      if (payload && Number.isInteger(payload.id) && payload.id > 0) {
        store.requestPlayer(payload.id);
      }
    });
    al1.bus.on("rank:vote-request", (payload) => {
      if (
        payload &&
        Number.isInteger(payload.id) &&
        payload.id > 0 &&
        (payload.kind === 0 || payload.kind === 1)
      ) {
        store.vote(payload.id, payload.kind);
      }
    });
    store.onAward = () => windowViews.forEach((windowView) => windowView.onAward());
    al1.bus.on("mount:rank-view", (payload) =>
      windowViews.forEach((windowView) => windowView.onRideView(payload)),
    );
    al1.bus.on("rank:instance", (payload) => {
      if (payload) {
        payload.handled = true;
      }
      if (!!windowView2) {
        if (
          payload &&
          !windowView2.open &&
          Number.isInteger(payload.muc) &&
          typeof windowView2.setMuc == "function"
        ) {
          windowView2.setMuc(payload.muc);
        }
        if (!windowView2.open && al1.game.xserver && al1.game.xserver.onHost) {
          env.notice(LABELS88["跨服服务器中，禁用此功能"]);
          return;
        }
        windowView2.toggle();
      }
    });
    al1.socket.on(PACKET73.Catalog, (reader) => store.handleCatalog(reader));
    al1.socket.on(PACKET73.List, (reader) => store.handleList(reader));
    al1.socket.on(PACKET73.Stats, (reader) => store.handleStats(reader));
    al1.socket.on(PACKET73.Player, (reader) => store.handlePlayer(reader));
    al1.socket.on(PACKET73.Equip, (reader) => store.handleEquip(reader));
    al1.socket.on(PACKET73.Vote, (reader) => store.handleVote(reader));
    al1.socket.on(PACKET73.AwardInfo, (reader) => store.handleAward(reader));
    let button = document.createElement("button");
    button.type = "button";
    button.className = "rk-open-btn hidden";
    button.textContent = "Hạng";
    let element = document.createElement("div");
    element.className = "hud-tip rk-open-tip hidden";
    let span = document.createElement("span");
    span.className = "is-green";
    span.textContent = "（K）";
    element.append(LABELS88["查看排行榜信息"], span);
    al1.ui.append(element);
    let alc = () => element.classList.add("hidden");
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") {
        return;
      }
      element.classList.remove("hidden");
      let alg = aiS(
        button.getBoundingClientRect(),
        element.offsetWidth,
        element.offsetHeight,
        window.innerWidth,
        window.innerHeight,
      );
      element.style.left = Math.max(0, alg.x) + "px";
      element.style.top = Math.max(0, alg.y) + "px";
    });
    button.addEventListener("pointerleave", alc);
    button.addEventListener("click", () => {
      alc();
      button.blur();
      al8();
    });
    a4V(button, "small");
    let element2 = al1.ui.querySelector(".minimap-panel");
    if (element2) {
      element2.append(button);
    } else {
      button.classList.add("is-float");
      al1.ui.append(button);
    }
    al1.onKey("KeyK", al8);
    al1.bus.on("hud:button", (payload) => {
      if (payload && payload.name === "yn-rank" && !payload.handled) {
        payload.handled = true;
        al8();
      }
    });
    al1.onKey("Escape", () => {
      if (windowView2) {
        if (windowView2.open) {
          windowView2.setOpen(false);
        } else {
          if (windowView.open) {
            windowView.setOpen(false);
          }
        }
      }
    });
    al1.bus.on("scene:enter", () => button.classList.remove("hidden"));
    let level = 0;
    al1.bus.on("self:attr", (payload) => {
      if (payload.level !== level) {
        level = payload.level;
        for (let windowView of windowViews) {
          if (windowView.open && windowView.scope !== 0) {
            windowView.showPage();
          }
        }
      }
    });
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        windowViews.forEach((windowView) => windowView.setOpen(false));
        store.reset();
        button.classList.add("hidden");
      }
    });
  },
});
