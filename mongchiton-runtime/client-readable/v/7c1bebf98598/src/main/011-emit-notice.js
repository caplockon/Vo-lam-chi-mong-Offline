import "./010-tip-view.js";
import { d as ShopView2 } from "../shops/npc-shop.js";
import { a as a97 } from "../core/feature-registry.js";
import { b as EslotView } from "../items/worn-equipment.js";
import { d as PromptView4 } from "../items/expand-bag-prompt.js";
import { a as MenuView2, c as DestroyTipView, d as PromptView5 } from "../items/item-menu.js";
import { f as ItemActions } from "../items/item-actions.js";
import {
  e as THAO_XA_LOI_TRUOC_KHI_BAN,
  h as ag9,
  k as aga,
  l as agb,
  m as ItemStore,
} from "../items/item-store.js";
import {
  a as LABELS116,
  d as agg,
  e as agh,
  h as agk,
  j as agm,
} from "../items/item-descriptions.js";
import {
  M as VALUE_1106,
  N as VALUE_2111,
  b as PACKET79,
  o as VALUE_10014,
  t as VALUE_2113,
} from "../equipment/equipment-attributes.js";
import { a as iconPath2 } from "../ui-kit/item-icon-url.js";
import { a as agL } from "../ui-kit/item-tooltip-bindings.js";
import { f as aiA, i as aiD } from "../core/hotkeys-and-open-events.js";
import { a as XAC_NHAN2, b as HUY_BO2, f as getBox } from "../ui-kit/alert-dialog.js";
import { l as ajX } from "../ui-kit/window-placement.js";
import { BagView, Ground, buildChatLink } from "./008-ground.js";
import { Xg, buildFly, buildModePicker, i5 } from "./009-build-fly.js";
import { TipView } from "./010-tip-view.js";
var EID2271 = "eid2271";
var NHAN_DUOC_BAO_VAT = "Nhận được bảo vật!";
var VALUE_30003 = 3000;
function emitNotice3(ctx) {
  let { scene, game, socket, bus } = ctx,
    al6 = ctx.avatars ? ctx.avatars.acquire("effect", EID2271, 30) : null,
    nowMs = 0;
  socket.on(PACKET79.Treasure, () => {
    let main = scene.main;
    if (main) {
      nowMs = al6 ? game.nowMs || 1 : 0;
      scene.float(main, NHAN_DUOC_BAO_VAT + "!", "treasure", game.nowMs);
      bus.emit("notice", { type: 0, text: NHAN_DUOC_BAO_VAT });
    }
  });
  if (!(!al6 || !scene.hooks)) {
    scene.hooks.drawOver.push(function (al8, al9) {
      if (nowMs === 0) {
        return;
      }
      let main = scene.main,
        alb = al6.status("stand"),
        alc = alb ? Math.floor((al9 - nowMs) / Math.max(alb.time, 16)) : 0;
      if (!main || (alb ? alc >= alb.frames : al9 - nowMs > VALUE_30003)) {
        nowMs = 0;
        return;
      }
      if (!alb || scene.fxLevel === 0) {
        return;
      }
      let ald = al6.frame("stand", 0, alc);
      if (ald && ald.tex) {
        al8.draw(
          ald.tex,
          ald.sx,
          ald.sy,
          ald.w,
          ald.h,
          Math.round(main.px) - ald.tx,
          Math.round(main.py - (main.lift || 0)) - ald.ty,
          ald.w,
          ald.h,
          1,
          false,
          0,
          16777215,
        );
      }
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        nowMs = 0;
      }
    });
  }
}
var VALUE_87 = 8;
a97({
  name: "items",
  init(ctx) {
    ctx.addStyle("css/items.css");
    let store = new ItemStore(ctx.socket, ctx.bus);
    agh.nameOf = (alB) => {
      let alC = store.def(alB);
      if (!alC) {
        store.askDefs([alB]);
      }
      return alC ? alC.name : "";
    };
    agh.iconOf = (alB) => store.iconOf(alB);
    let tooltip = new TipView(ctx.ui),
      menu = new MenuView2(ctx.ui),
      prompt = new PromptView5(ctx.ui),
      destroyTip = new DestroyTipView(ctx.ui),
      expand = new PromptView4(ctx.ui, store, {
        quote: (itemId) => ctx.bus.emit("mall:quote", { itemId: itemId }),
      }),
      fly = buildFly(ctx, store);
    emitNotice3(ctx);
    let drag = { from: 0 },
      text = "",
      alb = null,
      picker = new Xg();
    buildModePicker(picker, ctx.ui);
    let ald = () => {
        let jump = ctx.game.jump;
        if (jump && jump.state && jump.state.mode) {
          jump.setMode(false);
        }
      },
      onChange = picker.onChange;
    picker.onChange = () => {
      onChange();
      if (picker.cursorMode) {
        ald();
      }
    };
    ajX(() =>
      i5(picker, ctx.ui, {
        active: () => alg !== 0 || alb !== null || text !== "",
        hold: () => !!(ctx.game.jump && ctx.game.jump.state && ctx.game.jump.state.mode),
        reset: () => {
          buildModeMove(0);
          buildModePick(null);
          setMode("");
        },
      }),
    );
    let notice = (text, type = 1) => ctx.bus.emit("notice", { type: type, text: text }),
      alg = 0;
    function buildModeMove(alB) {
      alg = alB;
      if (alB !== 0) {
        ald();
      }
      let slot = alg !== 0 ? store.slots.get(alg) : null,
        alD = slot ? store.def(slot.id) : undefined,
        alE = alD ? iconPath2(alD.icon) : "";
      ctx.ui.classList.toggle("it-mode-move", alg !== 0);
      if (typeof ctx.ui.style.setProperty == "function") {
        ctx.ui.style.setProperty("--it-move-cursor", alE ? 'url("' + alE + '") 17 17' : "auto");
      }
    }
    function setMode(alB) {
      text = alB;
      if (alB !== "") {
        ald();
      }
      ctx.ui.classList.toggle("it-mode-buy", text === "buy");
      ctx.ui.classList.toggle("it-mode-sell", text === "sell");
    }
    function alj(npcId) {
      let info = ctx.scene.info;
      return (
        (info && Array.isArray(info.npcs) ? info.npcs : []).find((item) => item.id === npcId) ||
        null
      );
    }
    function sell(slot) {
      let slot2 = store.slots.get(slot),
        def = slot2 ? store.def(slot2.id) : undefined;
      if (!slot2 || !def || !store.shop || agb(slot)) {
        return;
      }
      if (!(def.flags & VALUE_1106)) {
        notice("Vật phẩm này không thể bán");
        return;
      }
      if (ag9(slot2)) {
        destroyTip.show(aga(slot2, THAO_XA_LOI_TRUOC_KHI_BAN));
        return;
      }
      let color = LABELS116[slot2.quality] || LABELS116[1];
      if (def.flags & VALUE_2111) {
        prompt.trade({
          title: "Bán hàng",
          name: def.name,
          color: color,
          def: def,
          price: def.salePrice * (slot2.bind ? 0.5 : 1),
          total: (giaTri) => agk(def, slot2.bind, giaTri),
          max: slot2.count,
          value: slot2.count,
          onOk: (count) => store.sell(slot, count),
        });
      } else {
        prompt.confirm({
          title: "Bán hàng",
          text: "Món này bán không được đồng nào. Bán cho chủ tiệm?",
          item: {
            name: slot2.count > 1 ? def.name + "\x20x" + slot2.count : def.name,
            color: color,
            def: def,
          },
          onOk: () => store.sell(slot, slot2.count),
        });
      }
    }
    function wornFor(item) {
      let alC = item ? store.def(item.id) : undefined;
      if (!alC || alC.kind !== VALUE_2113 || item.slot === alC.position) {
        return null;
      }
      if (agb(alC.position) && store.slots.has(alC.position)) {
        return store.slots.get(alC.position);
      }
      let mounts = ctx.game.mounts;
      return mounts && mounts.rideGear ? mounts.rideGear(alC.position) : null;
    }
    let items = {
      def: (alB) => store.def(alB),
      copper: () => store.copper,
      freeSlots: () => store.freeSlots(),
      describe: (item, where = "bag", owner = where === "other" ? "" : selfName()) => {
        let def = store.def(item.id);
        return def
          ? agm(def, item, {
              level: store.level,
              sex: store.sex,
              party: store.party,
              desc: store.desc(item.id),
              where: where,
              shopOpen: !!store.shop,
              owner: owner,
              nameOf: (alF) => store.nameOf(alF),
              iconOf: (alF) => store.iconOf(alF),
            })
          : null;
      },
      compareFor: (item) =>
        wornFor(item)
          ? () => {
              let alC = wornFor(item);
              return alC ? items.describe(alC, "body") : null;
            }
          : null,
      onChange: (alB) => store.onChange(alB),
      askDefs: (set) => store.askDefs(set),
      get pick() {
        return picker.fn;
      },
      picker: picker,
      tipHooks: agg,
    };
    ctx.game.items = items;
    agL(items);
    function buildModePick(alB) {
      alb = alB || null;
      if (alb !== null) {
        ald();
      }
      ctx.ui.classList.toggle("it-mode-pick", alb !== null);
    }
    let chatLink = buildChatLink(ctx, {
        store: store,
        tooltip: tooltip,
        notice: notice,
        compareFor: items.compareFor,
      }),
      selfName = () => (ctx.game.self && ctx.game.self.name) || "",
      actions = new ItemActions(store, {
        tooltip: tooltip,
        menu: menu,
        prompt: prompt,
        drag: drag,
        sell: sell,
        notice: notice,
        destroyTip: destroyTip,
        wornFor: wornFor,
        selfName: selfName,
        alert: (text, run) =>
          getBox({
            root: ctx.ui,
            cls: "it-alert",
            text: text,
            buttons: [{ label: XAC_NHAN2, run: run }, { label: HUY_BO2 }],
          }),
        toChat: (slot) => chatLink.toChat(slot),
        move: { from: () => alg, start: (alB) => buildModeMove(alB), end: () => buildModeMove(0) },
        shopOpen: () => store.shop !== null,
        sellMode: () => text === "sell" && store.shop !== null,
        pick: (alB) => picker.dispatch(alB),
        pickOnce: () =>
          alb
            ? (alB) => {
                let alC = alb;
                buildModePick(null);
                alC(alB);
              }
            : null,
        selectWeapon: () => eslotView && eslotView.showWeaponSelect(),
        extendMenu: (slot, entries) => {
          let slot2 = store.slots.get(slot);
          ctx.bus.emit("item:menu", {
            slot: slot,
            inst: slot2,
            def: slot2 ? store.def(slot2.id) : undefined,
            entries: entries,
          });
        },
      }),
      bag = new BagView(ctx.ui, store, actions, {
        tooltip: tooltip,
        menu: menu,
        prompt: prompt,
        drag: drag,
        expand: expand,
      }),
      als = bag.open.bind(bag);
    bag.open = () => {
      if (!(!bag.visible && aiD())) {
        als();
      }
    };
    aiA((alB) => {
      if (alB) {
        bag.close();
      }
    });
    let shop = new ShopView2(ctx.ui, store, actions, {
      tooltip: tooltip,
      prompt: prompt,
      drag: drag,
      sell: sell,
      notice: notice,
      setMode: setMode,
      compareFor: items.compareFor,
      repair: () => store.shop && ctx.bus.emit("equip:repair-open", { npcId: store.shop.npcId }),
    });
    Object.assign(items, {
      store: store,
      tooltip: tooltip,
      menu: menu,
      prompt: prompt,
      bag: bag,
      drag: drag,
      actions: actions,
      shop: shop,
      describeSlot: (slot) => actions.describe(slot),
      moving: () => alg,
      endMove: () => buildModeMove(0),
      toChat: (slot) => chatLink.toChat(slot),
      pickOnce: (alB) => {
        buildModePick(alB);
        if (alB && aly()) {
          bag.open();
        }
      },
      picking: () => alb !== null,
    });
    let eslotView = null,
      jade = null;
    function alx(element) {
      if (element && !eslotView) {
        eslotView = new EslotView(element, store, actions);
        eslotView.setJade(jade);
      }
    }
    ctx.bus.on("wedding:self", (payload) => {
      jade =
        payload && payload.spouseId !== 0 && payload.showJade > 0
          ? {
              id: payload.showJade,
              couple: {
                husband: payload.husbandName || "",
                wife: payload.wifeName || "",
                at: payload.marriedAt || 0,
              },
            }
          : null;
      if (eslotView) {
        eslotView.setJade(jade);
      }
    });
    ctx.bus.on("self:info", () => {
      jade = null;
      if (eslotView) {
        eslotView.setJade(null);
      }
    });
    alx(ctx.ui.querySelector(".cp-equip"));
    ctx.bus.on("attr:equip-host", (payload) => alx(payload && payload.host));
    items.ground = new Ground(ctx);
    function aly() {
      return ctx.game.self !== null;
    }
    function alz() {
      if (aly()) {
        bag.toggle();
      }
    }
    let element = ctx.ui.querySelector(".key-hints");
    if (element) {
      element.textContent += " · B hành trang · Cách nhặt đồ";
    }
    store.onChange((alB, alC) => {
      if (alB === "desc") {
        TipView.descArrived(alC);
      } else {
        if (alB === "defs") {
          TipView.descArrived(0);
        } else {
          if (alB === "body") {
            tooltip.refresh();
          } else {
            if (alB === "bag" && alg !== 0 && !store.slots.has(alg)) {
              buildModeMove(0);
            } else {
              if (alB === "shop" && store.shop) {
                bag.open();
              } else {
                if (alB === "shop") {
                  prompt.hide();
                  setMode("");
                }
              }
            }
          }
        }
      }
    });
    ctx.bus.on("shop:open", (payload) => {
      if (payload && Number.isFinite(payload.npcId) && aly()) {
        store.openShop(payload.npcId);
      }
    });
    ctx.bus.on("item:bag-open", () => {
      if (aly()) {
        bag.open();
      }
    });
    ctx.bus.on("scene:enter", () => {
      store.closeShop();
    });
    ctx.bus.on("self:pos", ({ tx: alB, ty: alC }) => {
      if (!store.shop) {
        return;
      }
      let alD = alj(store.shop.npcId);
      if (alD && Math.max(Math.abs(alD.x - alB), Math.abs(alD.y - alC)) > VALUE_87) {
        store.closeShop();
      }
    });
    ctx.bus.on("self:info", () => {
      menu.hide();
      prompt.hide();
      destroyTip.hide();
      expand.hide();
      tooltip.hide();
      fly.clear();
      bag.close();
      buildModePick(null);
      buildModeMove(0);
      chatLink.leave();
      store.resetSession();
    });
    ctx.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        menu.hide();
        prompt.hide();
        destroyTip.hide();
        buildModeMove(0);
        expand.hide();
        tooltip.hide();
        fly.clear();
        bag.close();
      }
    });
    if (typeof document < "u" && typeof document.addEventListener == "function") {
      let alB = (event) => !!event.target && event.target.tagName === "CANVAS",
        alC = () => drag.from >= VALUE_10014 && store.slots.has(drag.from);
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (alg !== 0 && alB(event)) {
            buildModeMove(0);
          }
        },
        true,
      );
      document.addEventListener("dragover", (event) => {
        if (alB(event) && alC()) {
          event.preventDefault();
        }
      });
      document.addEventListener("drop", (event) => {
        if (alB(event) && alC()) {
          event.preventDefault();
          let from = drag.from;
          drag.from = 0;
          actions.askDestroy(from);
        }
      });
    }
    ctx.onKey("KeyB", alz);
    ctx.onKey("Escape", () => {
      if (menu.visible) {
        menu.hide();
      } else {
        if (prompt.visible) {
          prompt.hide();
        } else {
          if (destroyTip.visible) {
            destroyTip.hide();
          } else {
            if (expand.visible) {
              expand.hide();
            } else {
              if (alg !== 0) {
                buildModeMove(0);
              } else {
                if (alb) {
                  buildModePick(null);
                } else {
                  if (text !== "") {
                    setMode("");
                  } else {
                    if (shop.visible) {
                      shop.close();
                    } else {
                      if (bag.visible) {
                        bag.close();
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
  },
});
var DATA_SOUND = "data/sound/";
var SOUND_TSE = "sound.tse";
var SOUND = "sound_";
var Jg = Object.freeze(
  new Set([9901, 9902, 9903, 9904, 9908, 9911, 9915, 9921, 9922, 9923, 9924, 9925]),
);
var AUDIO = "audio/";
var VALUE_0_52 = 0.5;
var PACKET = Object.freeze({
  9901: 4810909,
  9902: 4233600,
  9903: 4032000,
  9904: 4347000,
  9908: 2822400,
  9911: 2646000,
  9915: 3867231,
  9921: 3367636,
  9922: 3234000,
  9923: 3402000,
  9924: 3360000,
  9925: 3704400,
});
function k5(id) {
  let al2 = PACKET[id];
  return al2 ? [VALUE_0_52, VALUE_0_52 + al2 / 44100] : null;
}
var VALUE_5002 = 500;
var VALUE_0_25 = 0.25;
var VALUE_282 = 28;
var VALUE_0_53 = 0.5;
var VALUE_13 = 1;
var VALUE_03 = 0;
var PACKET2 = Object.freeze({
  MAINCHAR_WALK: 2447,
  MAINCHAR_WALK_ONMOUNT: 3325,
  MAINCHAR_HEART: 3218,
  PICKUP_MONEY: 3350,
  MAINCHAR_ATTACK_STRONG_1: 3339,
  MAINCHAR_ATTACK_STRONG_0: 3336,
  MAINCHAR_INJURED_1: 3337,
  MAINCHAR_INJURED_0: 3334,
  MAINCHAR_DEATH_1: 3338,
  MAINCHAR_DEATH_0: 3335,
  UI_OPEN: 3345,
  UI_CLOSE: 3344,
  UI_MONEY_COME: 3350,
  UI_MONEY_GO: 3347,
  UI_DRUG_USE: 3343,
  UI_EQUIP_REPAIR: 3348,
  UI_EQUIP_STRONG_SU: 3352,
  UI_EQUIP_STRONG_FA: 3351,
  UI_HECHENG_SU: 3346,
  UI_PEIDAI_WUQI_SU: 2460,
  UI_PEIDAI_HUJU_SU: 2461,
  UI_PEIDAI_SHIPIN_SU: 2462,
  UI_TUOXIA_ZHUANBEI_SU: 2467,
});
var g5 = Object.freeze({
  "ui.open": PACKET2.UI_OPEN,
  "ui.close": PACKET2.UI_CLOSE,
  "money.in": PACKET2.UI_MONEY_COME,
  "money.out": PACKET2.UI_MONEY_GO,
  "pickup.money": PACKET2.PICKUP_MONEY,
  "item.drug": PACKET2.UI_DRUG_USE,
  "equip.repair": PACKET2.UI_EQUIP_REPAIR,
  "equip.strong.ok": PACKET2.UI_EQUIP_STRONG_SU,
  "equip.strong.fail": PACKET2.UI_EQUIP_STRONG_FA,
  "compose.ok": PACKET2.UI_HECHENG_SU,
  "equip.weapon": PACKET2.UI_PEIDAI_WUQI_SU,
  "equip.armor": PACKET2.UI_PEIDAI_HUJU_SU,
  "equip.jewel": PACKET2.UI_PEIDAI_SHIPIN_SU,
  "equip.off": PACKET2.UI_TUOXIA_ZHUANBEI_SU,
});
function getSceneMusic(al1) {
  let int = typeof al1 == "number" ? al1 : Number.parseInt(String(al1 ?? ""), 10);
  return Number.isFinite(int) && int > 0 ? Math.floor(int) : 0;
}
function T5(al1) {
  return typeof al1 == "string" && Object.hasOwn(g5, al1) ? g5[al1] : getSceneMusic(al1);
}
function x5(maincharHeart) {
  return SOUND + maincharHeart;
}
function _5(name) {
  let match = /^sound_(\d+)$/.exec(name);
  return match ? Number(match[1]) : 0;
}
export {
  AUDIO,
  DATA_SOUND,
  Jg,
  PACKET2,
  SOUND_TSE,
  T5,
  VALUE_03,
  VALUE_0_25,
  VALUE_0_53,
  VALUE_13,
  VALUE_282,
  VALUE_5002,
  _5,
  getSceneMusic,
  k5,
  x5,
};
