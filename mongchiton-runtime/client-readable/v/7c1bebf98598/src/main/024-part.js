import "./023-attr-win-view.js";
import { a as LABELS99 } from "../character/player-menu.js";
import { a as a93 } from "../character/other-player-pages.js";
import { e as NUMBERS93 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as MountList,
  b as AlertRichView2,
  i as SuperWinView,
  n as AohoaWinView,
} from "../mounts/mount-list.js";
import { d as PromptWideView } from "../items/depot-expansion.js";
import {
  $ as VALUE_1770,
  A as VALUE_015,
  Aa as VALUE_2520,
  B as VALUE_188,
  Ba as VALUE_2530,
  C as readRecord135,
  Ca as VALUE_016,
  Ha as readRecord136,
  Ia as VALUE_1790,
  Ja as VALUE_1791,
  Ka as VALUE_1795,
  L as TAB_9,
  La as VALUE_1796,
  Ma as VALUE_3510,
  Na as readRecord137,
  R as readRecord138,
  S as readRecord139,
  T as readRecord140,
  Ta as aa2,
  U as readRecord141,
  V as VALUE_1760,
  W as VALUE_1761,
  X as VALUE_1762,
  Y as VALUE_1763,
  Ya as RideWinView,
  Z as VALUE_1764,
  _ as VALUE_1765,
  a as VALUE_3512,
  aa as VALUE_1771,
  b as VALUE_3522,
  ba as VALUE_1772,
  c as VALUE_3532,
  ca as VALUE_1773,
  d as VALUE_3542,
  da as VALUE_1774,
  e as VALUE_3552,
  f as VALUE_3572,
  g as VALUE_3603,
  h as VALUE_3612,
  i as VALUE_3622,
  j as VALUE_3632,
  k as kind2,
  m as VALUE_299,
  n as VALUE_1340,
  o as VALUE_1341,
  p as VALUE_1342,
  q as VALUE_1343,
  qa as readRecord142,
  r as VALUE_1344,
  ra as readRecord143,
  s as VALUE_1347,
  sa as VALUE_25007,
  t as VALUE_1346,
  ta as VALUE_2510,
  u as VALUE_1345,
  ua as VALUE_2511,
  v as VALUE_1350,
  va as where,
  w as VALUE_1351,
  x as VALUE_1352,
  xa as VALUE_2100,
  y as VALUE_1354,
  ya as readRecord144,
  z as VALUE_1353,
  za as readRecord145,
} from "../mounts/mount-window.js";
import {
  a as LABELS115,
  c as afK,
  e as getTextContent22,
  p as TipView3,
} from "../ui-kit/progress-bar.js";
import { a as aiu } from "../core/data-fetch.js";
import { v as VALUE_374 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { FeedWinView } from "./022-feed-win-view.js";
import {
  AX,
  AttrWinView,
  DATA_MOUNT_JSON,
  FX,
  Hc,
  LABELS8,
  TotalView,
  VALUE_25002,
  VALUE_3202,
  VALUE_347,
  VALUE_37,
  VALUE_405,
  VALUE_424,
  buildArt6,
  src16,
  src17,
  src18,
  src19,
  src20,
  vd,
} from "./023-attr-win-view.js";
a97({
  name: "mount",
  init(al1) {
    let { game, scene, socket, bus } = al1;
    al1.addStyle("css/items.css");
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/mount.css");
    let record = {
        maxSlot: 0,
        mounts: [],
        rideId: 0,
        rideGear: [],
        fightId: 0,
        speed: 160,
        permit: true,
        wild: new Set(),
        cast: { kind: kind2, endAt: 0, sent: false },
        catching: false,
        pending: null,
        lastRoute: null,
        info: null,
        lucky: 0,
        level: 1,
        userOpen: false,
      },
      notice = (text) => {
        if (text) {
          bus.emit("notice", { type: 1, text: text });
        }
      },
      al8 = null,
      al9 = null,
      dialogs = null,
      tip = null,
      alc = null,
      ald = null,
      ale = null,
      record2 = null,
      alg = null,
      mount = () => (al8 && record.info && record.info.id === al8.selected ? record.info : null);
    function ali(rideId, slot) {
      let items = game.items,
        slot2 = items && items.store ? items.store.slots.get(slot) : null,
        alW = () => socket.send(VALUE_1760, (writer) => writer.i32(rideId).i16(slot));
      if (slot2 && slot2.quality >= 4 && !slot2.bind && dialogs) {
        dialogs.alert(
          "<font color='" +
            LABELS115.RED +
            "\x27>" +
            getTextContent22("#该装备佩戴后将与您绑定。确定佩戴么？") +
            "</font>",
          alW,
        );
      } else {
        alW();
      }
    }
    bus.on("item:use", (payload) => {
      if (
        !payload ||
        payload.handled ||
        !payload.inst ||
        !AX(payload.inst.id) ||
        (!dialogs && !buildTouch3())
      ) {
        return;
      }
      payload.handled = true;
      let slot = payload.slot,
        id = payload.inst.id,
        run = () => {
          let store = game.items && game.items.store,
            slot2 = store ? store.slots.get(slot) : null;
          if (slot2 && slot2.id === id) {
            store.use(slot, 1);
          }
        };
      if (buildTouch3()) {
        bus.emit("mount:m-hoc", { id: id, run: run });
      } else {
        dialogs.skillStudy(() => game.items, id, run);
      }
    });
    bus.on("item:mount-equip", (payload) => {
      if (!(!payload || payload.handled)) {
        payload.handled = true;
        if (record.rideId === 0) {
          notice(getTextContent22("#您当前没有骑乘坐骑"));
          return;
        }
        ali(record.rideId, payload.slot);
      }
    });
    function buildWithFeed() {
      if (!al9 || !al8 || !mount() || al8.timed()) {
        return;
      }
      let flag = !al9.visible;
      al9.open();
      al8.root.classList.add("zq-with-feed");
      if (!payload) {
        alk();
      }
      if (flag) {
        al9.openFirst();
      }
    }
    function alk() {
      let root = al8.root,
        clientWidth = al1.ui.clientWidth || (typeof window < "u" ? window.innerWidth : 0),
        offsetLeft = root.offsetLeft,
        alV = offsetLeft + VALUE_424 + VALUE_347;
      if (clientWidth > 0 && alV > clientWidth) {
        root.style.left = Math.max(0, offsetLeft - (alV - clientWidth)) + "px";
      }
    }
    function all() {
      if (al9 && al9.visible) {
        al9.close();
      }
    }
    let payload = null,
      aln = false;
    bus.on("mount:m-lop", (payload2) => {
      payload = payload2;
      if (aln && !al8) {
        buildWithFeed2();
      }
    });
    function buildWithFeed2() {
      if (buildTouch3() && !payload) {
        return;
      }
      let alS = payload || {};
      tip = new TipView3(al1.ui);
      tip.skillBar = () => game.skillBar;
      dialogs = new (alS.MountDialogs || AlertRichView2)(al1.ui);
      al8 = new (alS.RideWindow || RideWinView)(al1.ui, {
        tip: tip,
        onClose: () => {
          let lucky = record.lucky,
            alU = al9.visible && mount();
          if (al9.visible) {
            al9.visible = false;
            al9.root.classList.add("hidden");
            al9.reset();
          }
          al8.root.classList.remove("zq-with-feed");
          tip.hide();
          if (lucky > 0 && alU) {
            dialogs.feedTip(() => alq());
          }
        },
        onSelect: (selected) => {
          record.info = null;
          record.lucky = 0;
          if (selected > 0) {
            socket.send(VALUE_1340, (writer) => writer.i32(selected));
          } else {
            all();
          }
        },
        onRide: (selected) => socket.send(VALUE_3512, (writer) => writer.i32(selected)),
        onBreak: () => socket.send(VALUE_3522),
        onFeed: () => buildWithFeed(),
        onFight: (selected, alU) =>
          socket.send(VALUE_1344, (writer) => writer.i32(selected).u8(alU ? 1 : 0)),
        onRelease: (selected) => {
          let mount = record.mounts.find((mount) => mount.id === selected);
          dialogs.release(() => {
            let alV = () => socket.send(VALUE_3532, (writer) => writer.i32(selected)),
              mount = record.mounts.find((mount) => mount.id === selected),
              alX = mount && aa2(mount) ? Math.floor(mount.bank || 0) : 0;
            if (alX > 0) {
              dialogs.alert("Thú còn " + alX + " exp chưa chuyển, thả là mất. Vẫn thả?", alV);
            } else {
              alV();
            }
          }, mount);
        },
        onMoveExp: (selected) => {
          let mounts = record.mounts.filter(
            (mount) => !aa2(mount) && mount.id !== record.rideId && mount.id !== record.fightId,
          );
          if (mounts.length === 0) {
            notice("Không có thú cưỡi thường đang nghỉ để nhận exp");
            return;
          }
          dialogs.pickMount(mounts, (alV) =>
            socket.send(VALUE_1346, (writer) => writer.i32(selected).i32(alV).u8(0)),
          );
        },
        onExtend: () => socket.send(VALUE_1345, (writer) => writer.u8(VALUE_015)),
        onStrengthen: (second) => {
          buildWithFeed();
          if (al9.visible) {
            al9.showStrengthenByName(second);
          }
        },
        items: () => game.items,
        onAohoa: () => alK(),
        onEquip: (rideId, slot) => ali(rideId, slot),
        onUnequip: (selected, selected2) =>
          socket.send(VALUE_1761, (writer) => writer.i32(selected).i16(selected2)),
      });
      ald = new (alS.RideAttrWindow || AttrWinView)(al1.ui, { tip: tip, items: () => game.items });
      alc = new (alS.DanPanels || MountList)(al1.ui, {
        tip: tip,
        dialogs: dialogs,
        items: () => game.items,
        mounts: () => ({ list: record.mounts, maxSlot: record.maxSlot, rideId: record.rideId }),
        show: (alT, alU) => socket.send(VALUE_1762, (writer) => writer.u8(alT).i32(alU)),
        resetSkill: (selected, id, id2, itemId) =>
          socket.send(VALUE_1763, (writer) => writer.i32(selected).i32(id).i32(id2).i32(itemId)),
        potPill: (selected, pot, type) =>
          socket.send(VALUE_1764, (writer) => writer.i32(selected).i32(pot).u8(type)),
        dreamPill: (selected) => socket.send(VALUE_1765, (writer) => writer.i32(selected)),
      });
      al9 = new (alS.FeedPanel || FeedWinView)(al8.root, {
        tip: tip,
        dialogs: dialogs,
        notice: notice,
        items: () => game.items,
        features: () => game.features,
        level: () => record.level,
        mount: mount,
        onClose: () => {
          al8.root.classList.remove("zq-with-feed");
          al9.reset();
        },
        show: (alT, alU) => socket.send(VALUE_1341, (writer) => writer.i32(alT).u8(alU)),
        begin: (alT, alU, slot) =>
          socket.send(VALUE_1342, (writer) => writer.i32(alT).u8(alU).i16(slot)),
        beginGod: (id) => socket.send(VALUE_1343, (writer) => writer.i32(id)),
        beginGodApt: (id, planeType) =>
          socket.send(VALUE_1347, (writer) => writer.i32(id).u8(planeType)),
      });
      al8.setList(record.mounts, record.maxSlot);
      al8.setRide(record.rideId);
      al8.setFight(record.fightId);
      ale = new (alS.AohoaWindow || AohoaWinView)(al1.ui, {
        tip: tip,
        send: (alT, alU) => socket.send(VALUE_2520, (writer) => writer.u8(alT).i32(alU)),
      });
      if (record2) {
        ale.setState(record2);
        al8.setAohoa?.(true);
      }
      alg = new (alS.SuperPanel || SuperWinView)(al1.ui, {
        items: () => game.items,
        info: (alT) => socket.send(VALUE_1790, (writer) => writer.i32(alT)),
        change: (selected, selected2) =>
          socket.send(VALUE_1791, (writer) => writer.i32(selected).u8(selected2)),
        sound: (alT) => bus.emit("audio:play", { id: alT ? "ui.open" : "ui.close" }),
      });
      buildMount();
      if (game.items && typeof game.items.onChange == "function") {
        game.items.onChange((alT) => {
          if (alT === "bag" && al9.visible && mount()) {
            al9.refresh();
          }
          if (alT === "bag") {
            alg.refresh();
          }
        });
      }
    }
    function buildMount() {
      let alS = () => {};
      a93({
        key: "mount",
        page: NUMBERS93.Mount,
        tab: "char",
        label: LABELS99["坐骑"],
        level: -9,
        read: readRecord139,
        create: (alT) => {
          let element = document.createElement("div"),
            id = 0,
            payload2 = buildTouch3() && payload ? payload : null,
            alX = alS,
            ride = new (payload2 ? payload2.RideWindow : RideWinView)(payload2 ? al1.ui : element, {
              tip: tip,
              readOnly: true,
              items: () => game.items,
              onClose: () => alX(),
              onRide: alS,
              onBreak: alS,
              onFeed: alS,
              onFight: alS,
              onRelease: alS,
              onExtend: alS,
              onStrengthen: alS,
              onSelect: (selected) => {
                if (selected > 0) {
                  alT.ask(selected);
                }
              },
            }),
            element2 = document.createElement("div");
          element2.className = "lk-mount";
          if (!payload2) {
            element2.appendChild(ride.ride);
          }
          return {
            root: element2,
            m: payload2 ? { ride: ride, datDong: (am0) => (alX = am0) } : undefined,
            show: (am0) => {
              ride.setList(am0.mounts, am0.maxSlot);
              ride.setRide(am0.ride);
              ride.setFight(am0.fight);
              if (am0.info) {
                id = am0.info.id;
                ride.selected = am0.info.id;
                ride.info = null;
                ride.reset();
                ride.renderList();
                ride.setInfo(am0.info);
                ride.setGear(am0.info.id, am0.gear);
                if (am0.more) {
                  ride.setMore(am0.more);
                }
                ride.setLeft(am0.info.id === am0.fight ? "fight" : "adds");
              } else {
                id = 0;
                ride.selected = 0;
                ride.reset();
                ride.renderList();
                ride.setLeft("intro");
              }
            },
            clear: () => {
              id = 0;
              ride.selected = 0;
              ride.setList([], 0);
              ride.setRide(0);
              ride.setFight(0);
              ride.reset();
              ride.setLeft("intro");
            },
            setActive: (active) => {
              if (!active) {
                tip.hide();
              }
            },
          };
        },
      });
    }
    function alq() {
      if (al8) {
        record.userOpen = true;
        al8.open();
        al8.setList(record.mounts, record.maxSlot);
        al8.setRide(record.rideId);
        al8.selectDefault();
      }
    }
    function alr(selected) {
      if (al8) {
        if (record.mounts.some((mount) => mount.id === selected)) {
          al8.selected = selected;
        }
        alq();
        if (buildMwBack(al8.root)) {
          ajU(al8.root);
        }
      }
    }
    let dockElement = Hc("div", "mount-dock hidden"),
      art = buildArt6("mount-ride", src16, "Cưỡi", [
        { text: "Cưỡi/Cất " },
        { text: "(Phím tắt: W)", tone: "is-green" },
      ]),
      art2 = buildArt6("mount-sit", src17, "Ngồi thiền", [
        { text: "Ngồi thiền, luyện chân khí và kinh nghiệm" },
        { text: "\n(Phím tắt: X)", tone: "is-green" },
      ]),
      art3 = buildArt6("mount-open", src18, "Thú cưỡi", "Thú cưỡi (N)", true);
    dockElement.append(art, art2, art3);
    let castElement = Hc("div", "mount-cast hidden"),
      castTextElement = Hc("div", "mount-cast-text"),
      castBarElement = Hc("div", "mount-cast-bar"),
      castClipElement = Hc("div", "mount-cast-clip");
    castClipElement.append(vd("mount-cast-fill", src20, ""));
    castBarElement.append(vd("mount-cast-bg", src19, ""), castClipElement);
    castElement.append(castTextElement, castBarElement);
    al1.ui.append(dockElement, castElement);
    function alB() {
      if (al8) {
        if (al8.visible && buildMwBack(al8.root)) {
          ajU(al8.root);
        } else {
          if (al8.visible) {
            al8.close();
          } else {
            alq();
          }
        }
      }
    }
    art3.addEventListener("click", alB);
    function buildCastFill(kind, alT) {
      if (kind === VALUE_299) {
        record.catching = true;
      } else {
        if (kind !== kind2) {
          record.catching = false;
        }
      }
      record.cast.kind = kind;
      record.cast.sent = false;
      if (kind === kind2) {
        castElement.classList.add("hidden");
        return;
      }
      record.cast.endAt = performance.now() + alT;
      castTextElement.textContent = LABELS8[kind] || "";
      castElement.classList.remove("hidden");
      castClipElement.style.animation = "none";
      castClipElement.offsetWidth;
      castClipElement.style.animation = "mount-cast-fill " + alT + "ms linear forwards";
    }
    function alD() {
      let main = scene.main;
      if (main) {
        main.baseSpeed = record.speed;
        main.speed = record.speed;
      }
    }
    let promptWideView = null;
    socket.on(VALUE_1353, (reader) => {
      let record = readRecord135(reader);
      if (reader.bad) {
        return;
      }
      if (record.kind === VALUE_188) {
        notice(getTextContent22("Mount_MsgReceivedProxy#增加槽位成功"));
        if (promptWideView) {
          promptWideView.hide();
        }
        if (dialogs && dialogs.dongViTri) {
          dialogs.dongViTri();
        }
        return;
      }
      let items = game.items;
      if (record.kind !== VALUE_015 || record.itemId <= 0 || !items) {
        return;
      }
      let onOk = () => socket.send(VALUE_1345, (writer) => writer.u8(VALUE_188));
      if (buildTouch3()) {
        if (dialogs && dialogs.moViTri) {
          dialogs.moViTri({
            index: record.slots + 1,
            itemId: record.itemId,
            def: items.def(record.itemId),
            need: record.need,
            have: items.store.countOf(record.itemId),
            onBuy: (itemId) => bus.emit("mall:quote", { itemId: itemId }),
            onOk: onOk,
          });
        }
        return;
      }
      if (!promptWideView) {
        promptWideView = new PromptWideView(al1.ui, {
          onBuy: (itemId) => bus.emit("mall:quote", { itemId: itemId }),
        });
      }
      promptWideView.open({
        ride: true,
        slot: true,
        index: record.slots + 1,
        itemId: record.itemId,
        def: items.def(record.itemId),
        need: record.need,
        have: items.store.countOf(record.itemId),
        onOk: onOk,
      });
    });
    socket.on(VALUE_1354, (reader) => {
      let alT = reader.i32(),
        alU = reader.i32(),
        alV = reader.f64(),
        alW = reader.u16(),
        mount = (record.mounts || []).find((mount) => mount.id === alU);
      if (!(reader.bad || !mount)) {
        dialogs.alert("Thú " + mount.name + " nhận " + alV + " exp, lên tới cấp " + alW, () =>
          socket.send(VALUE_1346, (writer) => writer.i32(alT).i32(alU).u8(1)),
        );
      }
    });
    socket.on(VALUE_3603, (reader) => {
      let record2 = readRecord138(reader),
        mounts = record2.mounts;
      if (!reader.bad) {
        let mounts2 = record.mounts || [];
        record.maxSlot = record2.maxSlot;
        record.mounts = mounts;
        if (record.catching) {
          record.catching = false;
          if (mounts.length > mounts2.length) {
            bus.emit("mount:caught");
          }
        }
        for (let mount of mounts) {
          let mount2 = mounts2.find((mount2) => mount2.id === mount.id);
          if (
            mount2 &&
            mount.grade > mount2.grade &&
            (mount.id === record.rideId || mount.id === record.fightId)
          ) {
            bus.emit("mount:level-up", { id: mount.id });
          }
        }
        bus.emit("mount:list", { mounts: mounts });
        if (al8) {
          let selected = al8.selected;
          al8.setList(mounts, record.maxSlot);
          if (al8.visible && selected > 0 && al8.selected === 0) {
            record.info = null;
            al8.selectDefault();
          }
        }
        if (alc) {
          alc.mountsChanged();
        }
        if (alg) {
          alg.setList(mounts);
        }
      }
    });
    socket.on(VALUE_1771, (reader) => {
      let id = reader.i32(),
        rideGear = readRecord142(reader);
      if (!reader.bad) {
        if (id === record.rideId) {
          record.rideGear = rideGear;
        }
        if (al8) {
          al8.setGear(id, rideGear);
        }
      }
    });
    socket.on(VALUE_2510, (reader) => {
      let more = readRecord144(reader);
      if (more && al8) {
        al8.setMore(more);
      }
    });
    let now = -1 / 0,
      alG = null,
      timer = 0;
    function alI(alS) {
      let now2 = performance.now();
      if (now2 - now >= VALUE_3202 && !timer) {
        now = now2;
        socket.send(VALUE_25007, (writer) => writer.u8(alS.where).i32(alS.role).i32(alS.id));
        return;
      }
      alG = alS;
      if (!timer) {
        timer = setTimeout(
          () => {
            timer = 0;
            let alU = alG;
            alG = null;
            if (alU) {
              alI(alU);
            }
          },
          Math.max(0, VALUE_3202 - (now2 - now)),
        );
      }
    }
    function alJ(where, role, id) {
      if (role > 0) {
        if (where !== VALUE_2100) {
          if (!ald) {
            return;
          }
          ald.expect(where, role, id);
        }
        alI({ where: where, role: role, id: id });
      }
    }
    bus.on("mount:view", (payload) => {
      if (payload) {
        alJ(payload.where, payload.role, payload.id);
      }
    });
    bus.on("depot:mount-look", (payload) => {
      if (payload && payload.mount && ald && game.self) {
        payload.handled = true;
        alJ(where, game.self.id, payload.mount.id);
      }
    });
    socket.on(VALUE_2511, (reader) => {
      let record = readRecord145(reader);
      if (record) {
        if (record.where === VALUE_2100) {
          bus.emit("mount:rank-view", record);
        } else {
          if (ald) {
            ald.onView(record);
          }
        }
      }
    });
    socket.on(VALUE_1770, (reader) => {
      let itemId = reader.i32();
      if (!reader.bad && alc && game.self) {
        alc.openFor(itemId);
      }
    });
    socket.on(VALUE_1772, (reader) => {
      let record = readRecord143(reader);
      if (record && alc) {
        alc.onDan(record);
      }
    });
    socket.on(VALUE_1773, (reader) => {
      let record = reader.u8(),
        selected = reader.i32();
      if (!reader.bad && alc) {
        alc.onDone(record, selected);
      }
    });
    socket.on(VALUE_1774, (reader) => {
      let selected = reader.i32();
      if (!reader.bad) {
        alr(selected);
      }
    });
    function alK() {
      if (ale) {
        socket.send(VALUE_2520, (writer) => writer.u8(VALUE_016).i32(0));
        ale.open();
      }
    }
    socket.on(VALUE_2530, (reader) => {
      let record = readRecord136(reader);
      if (record) {
        record2 = record;
        if (ale) {
          ale.setState(record);
          if (al8) {
            al8.setAohoa?.(true);
          }
          if (record.open) {
            ale.open();
          }
        }
      }
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || payload.handled || payload.func !== VALUE_3510 || !alg)) {
        payload.handled = true;
        if (game.xserver && game.xserver.onHost) {
          notice(getTextContent22("#跨服服务器中，禁用此功能"));
          return;
        }
        alg.toggle(record.mounts);
      }
    });
    socket.on(VALUE_1795, (reader) => {
      let record = readRecord137(reader);
      if (record && alg) {
        alg.core.setInfo(record);
      }
    });
    socket.on(VALUE_1796, (reader) => {
      let alT = reader.i32(),
        alU = reader.u8() === 1;
      if (!reader.bad && alg && alg.visible) {
        alg.core.done(alT, alU);
      }
    });
    socket.on(VALUE_1350, (reader) => {
      let info = readRecord140(reader);
      if (
        !(!info || !al8 || info.id !== al8.selected) &&
        ((record.info = info), al8.setInfo(info), !!al8.visible)
      ) {
        if (al8.timed()) {
          record.userOpen = false;
          all();
          return;
        }
        if (record.userOpen) {
          record.userOpen = false;
          buildWithFeed();
        } else {
          if (al9.visible) {
            al9.refresh();
          }
        }
      }
    });
    socket.on(VALUE_1351, (reader) => {
      let upgrade = readRecord141(reader);
      if (!(!upgrade || !al9 || !al9.visible)) {
        if (
          upgrade.ok &&
          upgrade.lucky !== undefined &&
          record.info &&
          upgrade.id === record.info.id
        ) {
          record.lucky = upgrade.lucky;
        }
        al9.onPractice(upgrade);
      }
    });
    socket.on(VALUE_1352, (reader) => {
      let alT = reader.i32(),
        alU = reader.u8(),
        alV = reader.u8(),
        text = reader.str();
      if (
        reader.bad ||
        (notice(text),
        al9 && al9.onResult && al9.onResult(alU, alV, text),
        !al8 || !al8.visible || alU === TAB_9)
      ) {
        return;
      }
      let selected = alV === 1 && alT > 0 ? alT : al8.selected;
      if (record.mounts.some((mount) => mount.id === selected)) {
        al8.select(selected);
      }
    });
    socket.on(VALUE_3612, (reader) => {
      let rideId = reader.i32(),
        speed = reader.u16(),
        permit = reader.u8() === 1;
      if (!reader.bad) {
        if (rideId !== record.rideId) {
          bus.emit("mount:ride", { rideId: rideId });
          record.rideGear = [];
          if (rideId > 0 && !(al8 && al8.visible && al8.selected === rideId)) {
            socket.send(VALUE_1340, (writer) => writer.i32(rideId));
          }
        }
        record.rideId = rideId;
        record.speed = speed;
        record.permit = permit;
        alD();
        if (al8) {
          al8.setRide(rideId);
          if (al8.visible && al8.selected > 0) {
            socket.send(VALUE_1340, (writer) => writer.i32(al8.selected));
          }
        }
        if (alc) {
          alc.mountsChanged();
        }
      }
    });
    bus.on("mount:fight", (payload) => {
      record.fightId = payload.id;
      if (al8) {
        al8.setFight(payload.id);
      }
    });
    socket.on(VALUE_3622, (reader) => {
      let kind = reader.u8(),
        alU = reader.u16();
      if (!reader.bad) {
        buildCastFill(kind, alU);
      }
    });
    socket.on(VALUE_3632, (reader) => {
      record.wild.clear();
      for (let alT = reader.u16(); alT > 0 && !reader.bad; alT--) {
        record.wild.add(reader.i32());
      }
    });
    let look = null,
      id = 0,
      cikeBody = 0;
    bus.on("entity:look", ({ id: id2, look: look2, cike }) => {
      if (game.self && id2 === game.self.id) {
        look = look2;
        id = id2;
        cikeBody = cike || 0;
      }
    });
    bus.on("scene:enter", () => {
      dockElement.classList.remove("hidden");
      buildCastFill(kind2, 0);
      record.pending = null;
      record.lastRoute = null;
      let main = scene.main;
      if (main && look !== null && game.self && game.self.id === id && main.look.length === 0) {
        main.look = look;
        main.cikeBody = cikeBody;
      }
      alD();
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        buildCastFill(kind2, 0);
        record.pending = null;
        record.rideId = 0;
        record.rideGear = [];
        if (ald) {
          ald.close();
        }
      }
    });
    function alO() {
      if (game.canAct) {
        if (record.rideId !== 0) {
          socket.send(VALUE_3522);
        } else {
          socket.send(VALUE_3512, (writer) => writer.i32(-1));
        }
      }
    }
    function alP() {
      if (game.canAct) {
        if (!(game.dazuo && game.dazuo.sitBlockedByWater())) {
          socket.send(VALUE_3552);
        }
      }
    }
    game.mounts = {
      list: () => record.mounts,
      rideId: () => record.rideId,
      maxSlot: () => record.maxSlot,
      wild: (alS) => record.wild.has(alS),
      rideGear: (position) =>
        (record.rideId > 0 && record.rideGear.find((item) => item.slot === position)) || null,
      toggleRide: () => alO(),
      show: (selected) => alr(selected),
      view: (where, role, id) => alJ(where, role, id),
      rankFrame: (rideDetail) =>
        tip ? new TotalView(rideDetail, al1.ui, { tip: tip, items: () => game.items }) : null,
    };
    al1.onKey("KeyW", alO);
    al1.onKey("KeyX", alP);
    al1.onKey("KeyN", alB);
    art.addEventListener("click", alO);
    art2.addEventListener("click", alP);
    bus.on("self:attr", (payload) => {
      if (payload && payload.level > 0) {
        record.level = payload.level;
      }
    });
    let alQ = game.interact.bind(game);
    game.interact = (target) => {
      if (target.kind !== VALUE_374 || !record.wild.has(target.cfgId) || !game.canAct) {
        record.pending = null;
        alQ(target);
        return;
      }
      game.setTarget(target);
      record.pending = { id: target.id, route: game.route, tries: 0, nextTry: 0 };
      alR(performance.now());
    };
    if (typeof game.canAttack == "function") {
      let alS = game.canAttack.bind(game);
      game.canAttack = (alT) =>
        !(alT && alT.kind === VALUE_374 && record.wild.has(alT.cfgId)) && alS(alT);
    }
    function alR(now) {
      let pending = record.pending,
        main = scene.main,
        char = scene.chars.get(pending.id);
      if (!main || !char || char.dead || scene.target !== char || !game.canAct) {
        record.pending = null;
        return;
      }
      if (game.route !== null && game.route !== pending.route) {
        record.pending = null;
        return;
      }
      if (FX(main.tx, main.ty, char.tx, char.ty) <= VALUE_37) {
        if (main.moving) {
          return;
        }
        main.face(char.tx, char.ty);
        socket.send(VALUE_3542, (writer) => writer.u32(char.id));
        record.pending = null;
        return;
      }
      if (!(now < pending.nextTry || (main.moving && pending.tries > 0))) {
        if (pending.tries++ >= 6 || !game.approach(char, VALUE_37)) {
          record.pending = null;
          return;
        }
        pending.route = game.route;
        pending.nextTry = now + 400;
      }
    }
    scene.hooks.update.push((now) => {
      let cast = record.cast;
      if (cast.kind !== kind2 && performance.now() >= cast.endAt) {
        if (cast.sent) {
          if (performance.now() >= cast.endAt + VALUE_25002) {
            buildCastFill(kind2, 0);
          }
        } else {
          cast.sent = true;
          socket.send(VALUE_3572);
        }
      }
      if (record.pending !== null) {
        alR(now);
      }
      let route = game.route;
      if (route !== record.lastRoute) {
        record.lastRoute = route;
        if (
          route !== null &&
          route.length / 2 - 1 > VALUE_405 &&
          !game.keyWalking &&
          record.rideId === 0 &&
          record.mounts.length > 0 &&
          record.permit &&
          cast.kind === kind2 &&
          record.pending === null
        ) {
          socket.send(VALUE_3512, (writer) => writer.i32(-1));
        }
      }
    });
    (typeof fetch == "function"
      ? aiu(DATA_MOUNT_JSON).then((result) => (result.ok ? result.data : null))
      : Promise.resolve(null)
    )
      .then((result) => {
        afK(result || {});
        aln = true;
        buildWithFeed2();
      })
      .catch(() => {
        afK({});
        aln = true;
        buildWithFeed2();
      });
  },
});
