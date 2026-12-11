import "./105-depot-view.js";
import { h as nx } from "../character/combat-power-window.js";
import { a as PACKET43 } from "../character/potential-points.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as getSrc4 } from "../character/avatar-picker.js";
import { a as afw } from "../ui-kit/dom-helpers.js";
import {
  a as LABELS116,
  b as LABELS117,
  c as LABELS118,
  k as buildSlot2,
  l as buildFilled,
  m as buildLv,
} from "../items/item-descriptions.js";
import { i as aiD } from "../core/hotkeys-and-open-events.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { B as aka, C as akb } from "../ui-kit/art-cache.js";
var VALUE_143 = 14;
var LABELS49 = [
  "Tấn công",
  "Phòng thủ",
  "Bạo kích",
  "Né tránh",
  "Tốc độ đánh",
  "Tốc độ chạy",
  "Sinh lực",
  "Nội lực",
  "Thể lực",
];
var VALUE_518 = 5;
var VALUE_880 = 880;
var VALUE_5203 = 520;
var Plt = (top) =>
  String(top)
    .replace(/\s*[:：]\s*$/, "")
    .trim();
var Ll = (tong) => String(Math.round(Number(tong) || 0));
var h$ = (al1) => (al1 > 0 ? "+" : al1 < 0 ? "-" : "") + Math.abs(Math.round(al1));
var buildWin = (al1) => (al1 > 0 ? "cmp-win" : al1 < 0 ? "cmp-lose" : "cmp-eq");
function buildD(al1, al2 = "") {
  let al3 = afw("span", ("cmp-d " + buildWin(al1) + "\x20" + al2).trim());
  al3.append(
    afw("i", "", al1 > 0 ? "▲" : al1 < 0 ? "▼" : "="),
    document.createTextNode(al1 === 0 ? "Bằng" : h$(al1)),
  );
  return al3;
}
function buildBar2(tong, tong2) {
  let tong3 = Math.max(tong, tong2, 1),
    barElement = afw("div", "cmp-bar cmp-bar-l"),
    al5 = afw("i", tong < tong2 ? "cmp-lo" : "");
  al5.style.width = ((Math.max(tong, 0) / tong3) * 100).toFixed(1) + "%";
  barElement.append(al5);
  let barElement2 = afw("div", "cmp-bar cmp-bar-r"),
    al7 = afw("i");
  al7.style.width = ((Math.max(tong2, 0) / tong3) * 100).toFixed(1) + "%";
  barElement2.append(al7);
  return [barElement, barElement2];
}
function c$(power) {
  return nx(power, () => "")
    .slice(0, VALUE_518)
    .map((item) => ({
      ten: Plt(item.top),
      tong: Number(item.value) || 0,
      dong: [...item.left, ...item.right].map((item) => {
        let match = /^(.*?)[:：]\s*(-?[\d.]+)\s*$/.exec(item);
        return match ? [match[1].trim(), Number(match[2])] : [item, 0];
      }),
    }));
}
function bp(al1, index) {
  return (al1.items.has(index) && Number(al1.power.slots && al1.power.slots[index - 1])) || 0;
}
var View3 = class {
  constructor(env) {
    this.env = env;
    this.model = null;
    this.tab = "power";
    this.open = new Set();
    this.root = afw("div", "cmp");
    this.powerPane = afw("div", "cmp-pane cmp-pane-power");
    this.equipPane = afw("div", "cmp-pane cmp-pane-equip hidden");
    this.root.append(this.powerPane, this.equipPane);
  }
  setTab(tab) {
    this.tab = tab === "equip" ? "equip" : "power";
    this.powerPane.classList.toggle("hidden", this.tab !== "power");
    this.equipPane.classList.toggle("hidden", this.tab !== "equip");
    this.hideTip();
  }
  set(model) {
    this.model = model;
    this.open.clear();
    this.render();
  }
  render() {
    this.hideTip();
    this.powerPane.textContent = "";
    this.equipPane.textContent = "";
    if (this.model) {
      this.renderPower();
      this.renderEquip();
    }
  }
  hideTip() {
    let items = this.env.items;
    if (
      items &&
      items.tooltip &&
      items.tooltip.anchor &&
      this.root.contains(items.tooltip.anchor)
    ) {
      items.tooltip.hide();
    }
  }
  side(al1, al2, al3) {
    let al4 = afw("div", "cmp-side " + al2),
      hdElement = afw("div", "cmp-hd");
    if (al1.head > 0) {
      hdElement.style.backgroundImage = 'url("' + getSrc4(al1.head) + "\x22)";
    }
    let whoElement = afw("div", "cmp-who");
    whoElement.append(
      afw("div", "cmp-nm", al1.name),
      afw("div", "cmp-mt", "Cấp " + al1.level + " · " + (LABELS118[al1.party] || "")),
    );
    if (al3) {
      whoElement.append(
        afw("div", "cmp-tpl", "Lực chiến"),
        afw("div", "cmp-tp", Ll(al1.power.total)),
      );
    }
    al4.append(hdElement, whoElement);
    return al4;
  }
  head(al1, al2, textContent, al4, al5) {
    let headElement = afw("div", "cmp-head"),
      midElement = afw("div", "cmp-mid");
    midElement.append(afw("div", "cmp-vs", textContent));
    let al8 = afw("div", "cmp-bigd " + buildWin(al4), al4 === 0 ? "Bằng" : h$(al4));
    midElement.append(al8);
    if (al5) {
      midElement.append(
        afw(
          "div",
          "cmp-who2 " + buildWin(al4),
          al4 > 0 ? "Mình hơn" : al4 < 0 ? "Mình kém" : "Ngang nhau",
        ),
      );
    }
    headElement.append(al1, midElement, al2);
    return headElement;
  }
  renderPower() {
    let { me: al1, ot: al2 } = this.model,
      powerPane = this.powerPane,
      al4 = Math.round(al1.power.total) - Math.round(al2.power.total);
    powerPane.append(
      this.head(
        this.side(al1, "cmp-me", true),
        this.side(al2, "cmp-ot", true),
        "Chênh lệch",
        al4,
        true,
      ),
    );
    let rowElement = afw("div", "cmp-row cmp-hdr");
    rowElement.append(
      afw("div", "cmp-v", "Mình"),
      afw("div"),
      afw("div", "cmp-lb", "Hệ (bấm để mở chi tiết)"),
      afw("div"),
      afw("div", "cmp-v cmp-r", "Người kia"),
      afw("div", "cmp-dc", "Chênh"),
    );
    powerPane.append(rowElement);
    let al6 = c$(al1.power),
      al7 = c$(al2.power);
    al6.forEach((item, index) => {
      let alb = al7[index],
        alc = item.tong - alb.tong,
        ald = afw("div", "cmp-row cmp-sys " + (alc > 0 ? "is-w" : alc < 0 ? "is-l" : ""));
      ald.classList.toggle("is-open", this.open.has(index));
      ald.dataset.vlTap = "1";
      let [first, second] = buildBar2(item.tong, alb.tong);
      ald.append(
        afw("div", "cmp-v", Ll(item.tong)),
        first,
        afw("div", "cmp-lb", item.ten),
        second,
        afw("div", "cmp-v cmp-r", Ll(alb.tong)),
        buildD(alc, "cmp-dc"),
      );
      let subsElement = afw("div", "cmp-subs");
      subsElement.classList.toggle("hidden", !this.open.has(index));
      item.dong.forEach(([textContent, tong], index) => {
        let tong2 = alb.dong[index] ? alb.dong[index][1] : 0,
          rowElement = afw("div", "cmp-row cmp-sub"),
          [first, second] = buildBar2(tong, tong2);
        rowElement.append(
          afw("div", "cmp-v", Ll(tong)),
          first,
          afw("div", "cmp-lb", textContent),
          second,
          afw("div", "cmp-v cmp-r", Ll(tong2)),
          buildD(tong - tong2, "cmp-dc"),
        );
        subsElement.append(rowElement);
      });
      ald.addEventListener("click", () => {
        if (this.open.has(index)) {
          this.open.delete(index);
        } else {
          this.open.add(index);
        }
        ald.classList.toggle("is-open", this.open.has(index));
        subsElement.classList.toggle("hidden", !this.open.has(index));
      });
      powerPane.append(ald, subsElement);
    });
    powerPane.append(afw("div", "cmp-ttl", "Chỉ số chính (như bảng nhân vật)"));
    let statsElement = afw("div", "cmp-stats");
    LABELS49.forEach((textContent, index) => {
      let tong = Number(al1.stats[index]) || 0,
        tong2 = Number(al2.stats[index]) || 0,
        ald = afw("div", "cmp-cell " + (tong > tong2 ? "is-w" : tong < tong2 ? "is-l" : "")),
        srElement = afw("div", "cmp-sr");
      srElement.append(afw("b", "", Ll(tong)), buildD(tong - tong2), afw("b", "", Ll(tong2)));
      ald.append(afw("div", "cmp-sl", textContent), srElement);
      statsElement.append(ald);
    });
    powerPane.append(statsElement);
  }
  renderEquip() {
    let { me: al1, ot: al2 } = this.model,
      equipPane = this.equipPane,
      al4 = 0,
      al5 = 0;
    for (let index = 1; index <= VALUE_143; index++) {
      al4 += bp(al1, index);
      al5 += bp(al2, index);
    }
    equipPane.append(
      this.head(
        this.side(al1, "cmp-me", false),
        this.side(al2, "cmp-ot", false),
        "Chênh trang bị",
        al4 - al5,
        false,
      ),
    );
    let eqgridElement = afw("div", "cmp-eqgrid"),
      set = [];
    for (let [first, second] of [
      [1, 7],
      [8, VALUE_143],
    ]) {
      let eqcolElement = afw("div", "cmp-eqcol");
      for (let index = first; index <= second; index++) {
        let ale = bp(al1, index),
          alf = bp(al2, index),
          alg = al1.items.has(index) || al2.items.has(index),
          alh = ale - alf,
          ali = afw("div", "cmp-eqrow " + (alg && alh > 0 ? "is-w" : alg && alh < 0 ? "is-l" : ""));
        ali.dataset.slot = String(index);
        let slotElement = afw("div", "cmp-slot");
        slotElement.append(afw("div", "cmp-sn", LABELS117[index] || ""));
        if (alg) {
          slotElement.append(buildD(alh));
        }
        ali.append(
          this.pic(al1, index, alg ? alh : 0, set),
          this.inf(al1, index, false),
          slotElement,
          this.inf(al2, index, true),
          this.pic(al2, index, 0, set),
        );
        eqcolElement.append(ali);
      }
      eqgridElement.append(eqcolElement);
    }
    equipPane.append(eqgridElement);
    let items = this.env.items;
    if (set.length > 0 && items && typeof items.askDefs == "function") {
      items.askDefs(set);
    }
  }
  pic(al1, index, al3, set) {
    let item = al1.items.get(index) || null,
      items = this.env.items,
      def = item && items ? items.def(item.id) : undefined;
    if (item && items && !def) {
      set.push(item.id);
    }
    let view = buildSlot2("it-eslot cmp-pic");
    buildFilled(view, def, item, { mark: false });
    buildLv(view, item);
    view.root.draggable = false;
    if (!item) {
      view.root.classList.add("cmp-emp");
      return view.root;
    }
    if (al3 !== 0) {
      view.root.append(
        afw("span", "cmp-badge " + (al3 < 0 ? "cmp-badge-l" : "cmp-badge-w"), al3 < 0 ? "▼" : "▲"),
      );
    }
    if (items && items.tooltip) {
      let root = view.root;
      root.dataset.vlTap = "1";
      let ala = (event) =>
        items.tooltip.show(
          item.id,
          () => items.describe(item, al1.where, al1.where === "other" ? al1.name : undefined),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      root.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") {
          ala(event);
        }
      });
      root.addEventListener("click", ala);
      root.addEventListener("pointermove", (event) =>
        items.tooltip.move(event.clientX, event.clientY),
      );
      root.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "touch" && items.tooltip.anchor === root) {
          items.tooltip.hide();
        }
      });
      root.addEventListener("dragstart", (event) => event.preventDefault());
    }
    return view.root;
  }
  inf(al1, index, al3) {
    let al4 = afw("div", "cmp-inf" + (al3 ? " cmp-r" : "")),
      item = al1.items.get(index);
    if (!item) {
      al4.append(afw("div", "cmp-n cmp-em", "Chưa mặc"));
      return al4;
    }
    let items = this.env.items,
      al7 = items ? items.def(item.id) : undefined,
      nElement = afw("div", "cmp-n", al7 && al7.name ? al7.name : "");
    nElement.style.color = LABELS116[item.quality] || LABELS116[1];
    let al9 =
        (Array.isArray(item.stars) ? item.stars.filter((star) => star > 0).length : 0) +
        (item.star11 ? 1 : 0),
      gemCount = Array.isArray(item.gems) ? item.gems.length : 0,
      alb = al7 && al7.limitGrade > 0 ? "Lv" + al7.limitGrade + " · " : "",
      pElement = afw("div", "cmp-p", "Lực chiến ");
    pElement.append(afw("b", "", Ll(bp(al1, index))));
    al4.append(nElement, afw("div", "cmp-s", alb + "Sao " + al9 + " · Đá " + gemCount), pElement);
    return al4;
  }
};
var WindowView3 = class {
  constructor(al1, env) {
    this.env = env;
    this.view = new View3({ items: env.items });
    let al3 = (this.root = afw("div", "cmp-window hidden"));
    al3.style.width = VALUE_880 + "px";
    al3.style.height = VALUE_5203 + "px";
    let tip = afw("div", "cmp-title");
    akb(tip, "title", { mode: "slice" }).then((result) => tip.classList.toggle("has-art", result));
    tip.append(afw("span", "t-title cmp-title-text", "So sánh"));
    let goButton = afw("button", "cmp-close", "Đóng");
    goButton.type = "button";
    goButton.addEventListener("click", () => {
      goButton.blur();
      this.close();
    });
    aka(goButton, "closeButton").then((result) => goButton.classList.toggle("has-art", result));
    tip.append(goButton);
    let tip2 = afw("div", "cmp-canvas");
    akb(tip2, "canvas", { mode: "slice" }).then((result) =>
      tip2.classList.toggle("has-art", result),
    );
    let tabsElement = afw("div", "cmp-tabs");
    this.tabBtns = ["power", "equip"].map((tab) => {
      let tabElement = afw("button", "cmp-tab", tab === "power" ? "Lực chiến" : "Trang bị");
      tabElement.type = "button";
      tabElement.dataset.tab = tab;
      tabElement.addEventListener("click", () => this.setTab(tab));
      tabsElement.append(tabElement);
      return tabElement;
    });
    this.body = afw("div", "cmp-in");
    this.body.append(tabsElement, this.view.root);
    tip2.append(this.body);
    al3.append(tip2, tip);
    al1.append(al3);
    al3.addEventListener("pointerdown", () => ajU(al3));
    this.setTab("power");
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  get otherId() {
    return this.model ? this.model.id : 0;
  }
  setTab(tab) {
    this.view.setTab(tab);
    for (let tabBtn of this.tabBtns) {
      tabBtn.classList.toggle("is-on", tabBtn.dataset.tab === this.view.tab);
    }
  }
  setModel(model) {
    this.model = model;
    this.view.set(model);
  }
  open() {
    if (!this.visible) {
      this.setTab("power");
    }
    this.root.classList.remove("hidden");
    ajU(this.root);
  }
  close() {
    if (this.visible) {
      this.view.hideTip();
      this.root.classList.add("hidden");
      if (this.env.onClose) {
        this.env.onClose();
      }
    }
  }
};
a97({
  name: "compare",
  init(al1) {
    let { bus, socket } = al1;
    al1.addStyle("css/compare.css");
    let al4 = () => (al1.game.self ? al1.game.self.id : 0),
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      windowView = new WindowView3(al1.ui, { items: al1.game.items || null }),
      al7 = 0,
      payload = null,
      list = [];
    bus.on("attr:sheet", (payload2) => {
      payload = payload2;
      for (let alf of list.splice(0)) {
        alf(payload2);
      }
    });
    function ala() {
      let map = new Map(),
        store = al1.game.items && al1.game.items.store;
      for (let index = 1; index <= VALUE_143; index++) {
        let slot = store && store.slots.get(index);
        if (slot) {
          map.set(index, slot);
        }
      }
      return map;
    }
    function open(id) {
      let slot = Math.trunc(Number(id)),
        power = al1.game.power,
        look = al1.game.look;
      if (!(slot > 0) || !al1.game.self || !power || !power.fetch || !look) {
        return;
      }
      if (slot === al4()) {
        emitNotice("Không thể so sánh với chính mình");
        return;
      }
      if (aiD()) {
        return;
      }
      let ali = ++al7,
        record = { me: null, ot: null, look: null, sheet: null },
        alk = (alm) => (aln) => {
          if (ali === al7) {
            record[alm] = aln;
            if (record.me && record.ot && record.look && record.sheet) {
              alc(slot, record);
            }
          }
        },
        all = look.window;
      if (all && all.visible && all.info && all.info.id === slot) {
        alk("look")(all.info);
      } else {
        look.fetch(slot, alk("look"));
      }
      power.fetch(slot, alk("ot"));
      power.fetch(al4(), alk("me"));
      list.push(alk("sheet"));
      socket.send(PACKET43.Sheet);
    }
    function alc(id, record) {
      let sheet = record.sheet,
        look = record.look,
        map = new Map();
      for (let item of look.items) {
        if (item.slot >= 1 && item.slot <= VALUE_143) {
          map.set(item.slot, item);
        }
      }
      let alj = al1.game.self;
      windowView.setModel({
        id: id,
        me: {
          name: record.me.name || alj.name,
          level: record.me.level,
          party: record.me.party,
          head: record.me.head,
          power: record.me,
          stats: [
            sheet.atk,
            sheet.def,
            sheet.crit,
            sheet.dodge,
            sheet.attackSpeed,
            sheet.moveSpeed,
            sheet.maxHp,
            sheet.maxMp,
            sheet.maxPp,
          ],
          items: ala(),
          where: "body",
        },
        ot: {
          name: record.ot.name || look.name,
          level: record.ot.level,
          party: record.ot.party,
          head: record.ot.head,
          power: record.ot,
          stats: [
            look.atk,
            look.def,
            look.crit,
            look.dodge,
            look.attackSpeed,
            look.moveSpeed,
            look.maxHp,
            look.mpMax,
            look.ppMax,
          ],
          items: map,
          where: "other",
        },
      });
      if (!windowView.visible || buildMwBack(windowView.root)) {
        windowView.open();
      }
    }
    bus.on("social:name-menu", ({ id, items }) => {
      if (!(id > 0) || id === al4() || !Array.isArray(items)) {
        return;
      }
      let index = items.findIndex((item) => item && item.label === "Xem tin");
      items.splice(index >= 0 ? index + 1 : items.length, 0, {
        label: "So sánh",
        order: 2,
        run: () => open(id),
      });
    });
    bus.on("compare:open", (payload) => open(payload && payload.id));
    if (al1.game.items && al1.game.items.onChange) {
      al1.game.items.onChange((ale) => {
        if (ale === "defs" && windowView.visible) {
          windowView.view.render();
        }
      });
    }
    let ald = () => {
      al7++;
      list.length = 0;
      payload = null;
      windowView.close();
    };
    bus.on("self:info", ald);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        ald();
      }
    });
    al1.game.compare = { open: open, window: windowView, sheet: () => payload };
  },
});
