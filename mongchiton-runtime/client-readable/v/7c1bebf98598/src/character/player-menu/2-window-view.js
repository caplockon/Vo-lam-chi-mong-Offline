import "./1-tabs.js";
import { f as VALUE_16, g as NUMBERS } from "../../ui-kit/hover-tip.js";
import { a as Flag, b as VALUE_60, c as Other } from "../other-attributes.js";
import { e as Detail } from "../formula-details.js";
import {
  a as type,
  b as type2,
  c as type3,
  d as type4,
  e as type5,
  f as CbarView,
} from "../../ui-kit/stat-bar.js";
import { a as a2 } from "../../items/worn-equipment.js";
import { a as Figure } from "../../rendering/avatar-figure.js";
import { a as LABELS6, d as Star } from "../attribute-details.js";
import { a as a6, b as a7, d as a8 } from "../../ui-kit/dom-helpers.js";
import { a as LABELS7, e as aa, f as buildLine } from "../../ui-kit/text-format.js";
import { k as buildSlot, l as buildFilled, m as buildLv } from "../../items/item-descriptions.js";
import { i as al } from "../../ui-kit/window-placement.js";
import { Ft, LABELS2, LABELS5, LEVEL_120, Tabs, z } from "./1-tabs.js";
var WindowView = class {
  constructor(host, items, tip, act) {
    this.items = items;
    this.tip = tip;
    this.act = act;
    this.info = null;
    this.root = a6("div", "cp-window lk-win hidden");
    let titleElement = a6("div", "cp-title cp-skin lk-title");
    titleElement.appendChild(a6("span", "cp-title-text", LABELS2["人物属性"]));
    titleElement.appendChild(a7("cp-close", "", "", () => this.close()));
    this.root.appendChild(titleElement);
    this.enableDrag(titleElement);
    let body = a6("div", "cp-body cp-skin");
    body.appendChild(a6("div", "cp-menu-bar"));
    let charMenu = a6("div", "cp-menu"),
      baseBtn = a7("cp-menu-btn is-down", LABELS2["基础"], "", () => this.tabs.select(null)),
      tail = a7(
        "cp-menu-btn lk-power-btn",
        LABELS6["查看战斗力"],
        "",
        () => this.act.onPower && this.act.onPower(),
      ),
      menuBtnElement = a7(
        "cp-menu-btn lk-compare-btn",
        "So sánh",
        "",
        () => this.act.onCompare && this.act.onCompare(),
      );
    charMenu.append(baseBtn, tail, menuBtnElement);
    body.appendChild(charMenu);
    this.awayNote = a6("div", "lk-away hidden");
    body.appendChild(this.awayNote);
    let page = a6("div", "cp-page lk-page");
    this.page = page;
    this.flag = new Flag(page);
    this.buildBars(page);
    this.buildHeader(page);
    this.figure = new Figure();
    page.appendChild(this.figure.node);
    this.buildEquip(page);
    this.buildCombat(page);
    this.buildProgress(page);
    this.buildButtons(page);
    this.star = new Star(host);
    this.star.node.classList.add("cp-star");
    page.appendChild(this.star.node);
    this.detail = new Detail(host);
    this.other = new Other(page, tip, { onShop: () => {}, onDetail: () => this.detail.toggle() });
    this.otherButton = this.other.makeButton(
      "lk-other-btn",
      () => VALUE_60,
      (ay) => this.act.onNotice && this.act.onNotice(ay),
    );
    page.appendChild(this.otherButton);
    let element = this.other.root.querySelector(".cp-other-shop");
    if (element) {
      element.disabled = true;
    }
    body.appendChild(page);
    this.tabs = new Tabs(body, {
      basePage: page,
      baseBtn: baseBtn,
      charMenu: charMenu,
      tail: tail,
      ask: (def, az) => this.act.onAsk && this.act.onAsk(def, az),
      notice: (ay) => this.act.onNotice && this.act.onNotice(ay),
    });
    this.root.appendChild(body);
    this.root.addEventListener("pointerdown", () => al(this.root));
    host.appendChild(this.root);
  }
  field(page, an, ao, ap) {
    let aq = a6("div", "cp-tf " + an);
    aq.style.left = ao + "px";
    aq.style.top = ap + "px";
    page.appendChild(aq);
    return aq;
  }
  enableDrag(am) {
    let an = false,
      ao = 0,
      ap = 0;
    am.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
        return;
      }
      let rect = this.root.getBoundingClientRect();
      an = true;
      ao = event.clientX - rect.left;
      ap = event.clientY - rect.top;
      am.setPointerCapture(event.pointerId);
    });
    am.addEventListener("pointermove", (event) => {
      if (!an) {
        return;
      }
      let rect = this.root.getBoundingClientRect(),
        at = Math.min(Math.max(event.clientX - ao, 0), Math.max(0, window.innerWidth - rect.width)),
        au = Math.min(Math.max(event.clientY - ap, 0), Math.max(0, window.innerHeight - 40));
      this.root.style.left = at + "px";
      this.root.style.top = au + "px";
    });
    let aq = (event) => {
      if (an) {
        an = false;
        am.releasePointerCapture(event.pointerId);
      }
    };
    am.addEventListener("pointerup", aq);
    am.addEventListener("pointercancel", aq);
  }
  buildHeader(page) {
    let an = aa(z("其他玩家基本属性标题"), LABELS7.BLUE20).lines.map((line) =>
        line
          .map((item) => item.t)
          .join("")
          .split(/\s{2,}/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
      tfElement = a6("div", "cp-tf lk-head");
    tfElement.style.left = "20px";
    tfElement.style.top = "4px";
    let buildHl = (aB, aC) => a6("span", "lk-hl " + aC, aB || ""),
      buildHv = (aB) => a6("span", "lk-hv " + aB),
      buildHrow = (first) => {
        let hrowElement = a6("div", "lk-hrow"),
          habElement = a6("div", "lk-hab"),
          hcElement = a6("div", "lk-hc lk-hc-a"),
          hcElement2 = a6("div", "lk-hc lk-hc-b"),
          list = [buildHv("lk-hv1"), buildHv("lk-hv2"), buildHv("lk-hv3")];
        hcElement.append(buildHl(first[0], "lk-hl1"), list[0], buildHl(first[1], "lk-hl2"));
        hcElement2.append(list[1], buildHl(first[2], "lk-hl3"));
        habElement.append(hcElement, hcElement2);
        hrowElement.append(habElement, list[2]);
        tfElement.appendChild(hrowElement);
        return list;
      },
      [first, second, third] = [an[0] || [], an[1] || [], an[2] || []];
    [this.nameValue, this.levelValue, this.partyValue] = buildHrow(first);
    [this.guildValue, this.spouseValue, this.achieveValue] = buildHrow(second);
    this.nameValue.classList.add("cp-name");
    let hrowElement = a6("div", "lk-hrow lk-hrow-bar"),
      buildHbar = () => {
        let hbarElement = a6("div", "lk-hbar");
        hbarElement.appendChild(a6("div", "cp-bar-bg"));
        let cbarView = new CbarView(type5, 99, 5, { percent: true });
        hbarElement.appendChild(cbarView.root);
        return [hbarElement, cbarView];
      },
      [first2, expBar] = buildHbar(),
      [first3, qiBar] = buildHbar();
    this.expBar = expBar;
    this.qiBar = qiBar;
    hrowElement.append(
      buildHl(third[0], "lk-hl1 lk-hc-exp"),
      first2,
      buildHl(third[1], "lk-hl3 lk-hc-qi"),
      first3,
    );
    tfElement.appendChild(hrowElement);
    page.appendChild(tfElement);
  }
  buildBars(page) {
    let page2 = a6("div", "cp-bars");
    for (let index = 0; index < 3; index++) {
      page2.appendChild(a6("div", "cp-bar-bg cp-bar-bg-wide cp-bar-bg" + index));
    }
    this.hpBar = new CbarView(type, 156, 7);
    this.mpBar = new CbarView(type2, 156, 7);
    this.ppBar = new CbarView(type4, 156, 7);
    [this.hpBar, this.mpBar, this.ppBar].forEach((item, index) => {
      item.root.style.left = "6px";
      item.root.style.top = 3 + 15 * index + "px";
      page2.appendChild(item.root);
    });
    buildLine(this.field(page2, "cp-hp-title", -30, -5), aa(z("生命内力体力"), LABELS7.BLUE20));
    page.appendChild(page2);
  }
  buildEquip(pane) {
    let equipElement = a6("div", "lk-equip");
    this.slotViews = new Map();
    this.worn = new Map();
    for (let key of Object.keys(a2)) {
      let slot = Number(key),
        slot2 = buildSlot("it-eslot lk-eslot");
      slot2.slot = slot;
      slot2.root.style.left = a2[slot][0] + "px";
      slot2.root.style.top = a2[slot][1] + "px";
      this.bindTip(slot2);
      equipElement.appendChild(slot2.root);
      this.slotViews.set(slot, slot2);
    }
    pane.appendChild(equipElement);
    let slot = buildSlot("it-eslot lk-jade");
    slot.slot = VALUE_16;
    this.bindTip(slot);
    pane.appendChild(slot.root);
    this.slotViews.set(VALUE_16, slot);
  }
  bindTip(am) {
    let items = this.items;
    if (!items) {
      return;
    }
    let root = am.root;
    root.addEventListener("pointerenter", (event) => {
      let aq = this.worn.get(am.slot);
      if (aq) {
        items.tooltip.show(
          aq.id,
          () =>
            items.describe(this.worn.get(am.slot) || aq, "other", this.info ? this.info.name : ""),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      }
    });
    root.addEventListener("pointermove", (event) =>
      items.tooltip.move(event.clientX, event.clientY),
    );
    root.addEventListener("pointerleave", () => {
      if (items.tooltip.anchor === root) {
        items.tooltip.hide();
      }
    });
    root.addEventListener("dragstart", (event) => event.preventDefault());
  }
  buildCombat(page) {
    page.appendChild(a6("div", "cp-fight-title"));
    let joined =
      "<textformat leading='5'>" +
      ["攻　　击", "防　　御", "暴　　击", "闪　　避"].map((item) => LABELS2[item]).join("<br>") +
      "<br><font color='" +
      LABELS7.GREEN +
      "\x27>" +
      LABELS2["攻击速度"] +
      "<br>" +
      LABELS2["移动速度"] +
      "</font></textformat>";
    buildLine(this.field(page, "lk-skill-title", 253, 82), aa(joined, LABELS7.ORANGE));
    this.skillValue = this.field(page, "cp-skill-value", 323, 82);
    this.tip.attach(this.skillValue, "follow", () => this.skillTip());
  }
  buildProgress(pane) {
    let progressTitleElement = this.field(pane, "lk-progress-title", 230, 207);
    buildLine(progressTitleElement, aa(z("武功境界经脉进度"), LABELS7.ORANGE));
    for (let ao of Array.from(progressTitleElement.children)) {
      for (let ap of Array.from(ao.children)) {
        if (ap.style.textDecoration === "underline") {
          ap.classList.add("lk-link");
          ap.addEventListener("click", () => this.act.onAchieve());
        }
      }
    }
    this.kungfuBar = new CbarView(type5, 100, 5);
    this.meridianBar = new CbarView(type5, 100, 5);
    this.achieveBar = new CbarView(type5, 100, 5);
    [
      [this.kungfuBar, 215],
      [this.meridianBar, 240],
      [this.achieveBar, 266],
    ].forEach(([first, second]) => {
      first.root.style.left = "290px";
      first.root.style.top = second + "px";
      pane.appendChild(first.root);
    });
  }
  buildButtons(page) {
    let act = this.act,
      buildBtn2 = (ap, aq, ar) => page.appendChild(a7("cp-btn2 " + ap, z(aq), "", ar));
    buildBtn2("lk-btn-chat", "密聊", () => act.onChat());
    buildBtn2("lk-btn-trade", "交易", () => act.onTrade());
    buildBtn2("lk-btn-friend", "加友", () => act.onFriend());
    buildBtn2("lk-btn-team", "组队", () => act.onTeam());
    buildBtn2("lk-btn-like", "崇拜一下", () => act.onLike());
    buildBtn2("lk-btn-dislike", "鄙视一下", () => act.onDislike());
  }
  skillTip() {
    let info = this.info;
    if (!info) {
      return null;
    }
    let list = [
      ["生命上限", info.maxHp],
      ["内力上限", info.mpMax],
      ["体力上限", info.ppMax],
      ["攻　　击", info.atk],
      ["防　　御", info.def],
      ["暴　　击", info.crit],
      ["闪　　避", info.dodge],
      ["攻击速度", info.attackSpeed],
      ["移动速度", info.moveSpeed],
    ];
    return aa(list.map(([first, second]) => LABELS2[first] + "：" + second).join("<br>"));
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  open() {
    this.tabs.close();
    this.clear();
    a8(this.root, false);
    al(this.root);
  }
  close() {
    if (this.visible) {
      this.other.hideNow();
      this.detail.close();
      this.tip.hide();
      if (this.items) {
        this.items.tooltip.hide();
      }
      a8(this.root, true);
      this.tabs.close();
      this.act.onClose();
    }
  }
  clear() {
    this.info = null;
    this.worn.clear();
    for (let am of [
      this.nameValue,
      this.guildValue,
      this.levelValue,
      this.spouseValue,
      this.partyValue,
      this.achieveValue,
      this.skillValue,
    ]) {
      am.textContent = "";
    }
    for (let an of [
      this.expBar,
      this.qiBar,
      this.hpBar,
      this.mpBar,
      this.ppBar,
      this.kungfuBar,
      this.meridianBar,
      this.achieveBar,
    ]) {
      an.setValue(0, 0);
    }
    this.figure.clear();
    this.flag.set(0);
    this.awayNote.textContent = "";
    a8(this.awayNote, true);
    this.renderEquip();
    this.other.hideNow();
    this.other.setValues(0);
    this.other.setFight([0, 0, 0, 0, 0, 0, 0, 0]);
    this.setDetail([]);
  }
  setDetail(detail) {
    this.other.setDetail(detail);
    this.detail.set(detail);
  }
  setInfo(info) {
    this.info = info;
    this.worn.clear();
    for (let item of info.items) {
      this.worn.set(item.slot, item);
    }
    this.star.set(info.sets || []);
    this.render();
    this.tabs.setInfo(info);
  }
  renderEquip() {
    let set = [];
    for (let [first, view] of this.slotViews) {
      let item = this.worn.get(first) || null,
        def = item && this.items ? this.items.def(item.id) : undefined;
      if (item && this.items && !def) {
        set.push(item.id);
      }
      buildFilled(view, def, item, { mark: false });
      buildLv(view, item);
      view.root.draggable = false;
      if (first === VALUE_16) {
        a8(view.root, !item);
      }
    }
    if (set.length > 0 && typeof this.items.askDefs == "function") {
      this.items.askDefs(set);
    }
  }
  render() {
    let info = this.info;
    if (!info) {
      return;
    }
    this.nameValue.textContent = info.name;
    this.guildValue.textContent = info.guild;
    this.levelValue.textContent = String(info.level);
    this.spouseValue.textContent = info.spouse;
    this.partyValue.textContent = LABELS2[LABELS5[info.party]] || "";
    this.achieveValue.textContent = String(info.achieve);
    this.flag.set(info.flag);
    if (info.level === LEVEL_120) {
      this.expBar.setType(type3);
      this.expBar.setValue(0, 0);
    } else {
      this.expBar.setType(type5);
      this.expBar.setValue(info.exp, info.expNeed);
    }
    this.qiBar.setValue(info.qi, info.qiMax);
    this.hpBar.setValue(Math.floor(info.hp), Math.floor(info.maxHp));
    this.mpBar.setValue(Math.floor(info.mp), Math.floor(info.mpMax));
    this.ppBar.setValue(Math.floor(info.pp), Math.floor(info.ppMax));
    let list = [info.atk, info.def, info.crit, info.dodge, info.attackSpeed, info.moveSpeed];
    buildLine(this.skillValue, {
      lines: list.map((item, index) => [
        { t: Ft(item), c: index >= 4 ? LABELS7.GREEN : LABELS7.WHITE },
      ]),
      leading: 5,
    });
    this.kungfuBar.setValue(info.kungfu, info.kungfuMax);
    this.meridianBar.setValue(info.meridian, info.meridianMax);
    this.achieveBar.setValue(info.achieve, info.achieveMax);
    this.other.setValues(info.prestige);
    this.renderEquip();
    this.figure.set("mid" + info.body, info.look);
    this.renderAway(info);
  }
  renderAway(info) {
    let an = Yt(info.away, info.seen),
      ao = info.seen > 0 && an.length > 2 ? 2 : 0;
    this.awayNote.replaceChildren(
      ...an.map((textContent, index) =>
        a6("div", index >= an.length - ao ? "lk-away-time" : "lk-away-head", textContent),
      ),
    );
    a8(this.awayNote, an.length === 0);
  }
};
function Yt(away, seen) {
  if (away !== NUMBERS.Offline && away !== NUMBERS.Xserver) {
    return [];
  }
  let ao = away === NUMBERS.Xserver ? ["Đang ở", "Liên Server"] : ["Đang offline"],
    date = new Date(seen);
  if (seen > 0 && !Number.isNaN(date.getTime())) {
    let aq = (ar) => String(ar).padStart(2, "0");
    ao.push(
      "lần cuối lúc",
      aq(date.getHours()) + ":" + aq(date.getMinutes()),
      aq(date.getDate()) + "/" + aq(date.getMonth() + 1) + "/" + date.getFullYear(),
    );
  }
  return ao;
}
export { WindowView };
