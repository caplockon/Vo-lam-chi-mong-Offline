import "./1-build-entry.js";
import { k as MUA } from "../../shops/mall-labels.js";
import { a as Win } from "../daily-window-frame.js";
import {
  b as buildLine,
  c as l,
  d as getColor,
  e as LABELS,
} from "../../martial-arts/kungfu-pill.js";
import {
  a as o,
  b as r,
  d as buildBtn,
  f as t,
  h as buildItem,
  i as a1,
} from "../../ui-kit/activity-item-slot.js";
import { c as LABELS2 } from "../welfare-art.js";
import { e as LABELS4, k as ad } from "../reward-text.js";
import { a as ah } from "../../ui-kit/title-tooltip.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import {
  DUA_TOP,
  Ht,
  ID_9100000,
  Nt,
  O,
  STATE_1,
  STATE_2,
  VALUE_1,
  VALUE_2,
  VALUE_3,
  VALUE_4,
  VIEW_10,
  VIEW_3,
  VIEW_60,
  VIEW_61,
  VIEW_62,
  VIEW_64,
  VIEW_9,
  buildBiAn,
  buildEntry,
  buildIcon,
  buildShopBuy,
  entryGap,
  ft,
  h,
  h2,
  height,
  openTab,
  src,
  titleStep,
  w,
  width,
  xt,
} from "./1-build-entry.js";
var EventsView = class {
  constructor(root, actions) {
    this.actions = actions;
    this.eventId = 0;
    this.pendingId = 0;
    this.events = [];
    this.titles = new Map();
    this.claimable = new Set();
    this.tickers = [];
    this.focusFunc = 0;
    this.tickTimer = 0;
    this.codeField = null;
    this.codeMode = false;
    this.raceMode = false;
    this.openTab = openTab;
    this.allEvents = [];
    this.codePick = 0;
    this.codeEvents = [];
    this.claimedBefore = null;
    this.win = new Win(root, {
      className: "gf-events",
      title: LABELS["限时大奖兑换"],
      width: width,
      height: height,
      canvasSkin: LABELS2.canvasBtn,
      onOpen: () => this.showTab(this.openTab),
      onClose: () => {
        this.eventId = 0;
        this.pendingId = 0;
        this.stopTick();
      },
    });
    let canvas = this.win.canvas;
    this.tabBar = r(o("div", "dl-abs dl-tabs"), 10, 2);
    this.tab = buildBtn("dl-tab", LABELS["限时大奖兑换"], LABELS2.tab, () => this.showTab(openTab));
    this.codeTab = buildBtn("dl-tab", "Giftcode", LABELS2.tab, () => this.showTab(VALUE_1));
    this.raceTab = buildBtn("dl-tab", DUA_TOP, LABELS2.tab, () => this.showTab(VALUE_2));
    let getRaceCell = (raceTab) => {
      let tabCellElement = o("span", "dl-tab-cell");
      tabCellElement.append(raceTab, o("span", "dl-tab-dot hidden"));
      return tabCellElement;
    };
    this.tabCell = getRaceCell(this.tab);
    this.raceCell = getRaceCell(this.raceTab);
    this.raceCell.classList.add("hidden");
    this.tabBar.append(this.tabCell, this.codeTab, this.raceCell);
    let parent = (this.pane = t(
        r(o("div", "dl-abs gf-pane"), 10, 22, 735, 420),
        "box_transparence",
      )),
      absElement = r(o("div", "dl-abs gf-list-head"), 0, 5);
    this.titleView = r(o("div", "dl-abs gf-view gf-title-view"), 3, 35, 131, h);
    this.titleList = o("div", "gf-inner");
    this.titleView.append(this.titleList);
    let absElement2 = t(r(o("div", "dl-abs gf-box"), 143, 2, 570, 416), LABELS2.box);
    this.bodyView = r(o("div", "dl-abs gf-view gf-body-view"), 146, 5, 600, h2);
    this.body = o("div", "gf-inner gf-body");
    this.bodyView.append(this.body);
    this.desc = r(o("div", "dl-abs gf-desc"), 35, 435, 700);
    parent.append(absElement, this.titleView, absElement2, this.bodyView, this.desc);
    this.titleScroll = new Scroll({
      parent: parent,
      viewport: this.titleView,
      content: this.titleList,
      x: 126,
      y: 35,
      height: h,
    });
    this.bodyScroll = new Scroll({
      parent: parent,
      viewport: this.bodyView,
      content: this.body,
      x: 715,
      y: 5,
      height: h2,
    });
    canvas.append(this.tabBar, parent);
  }
  get visible() {
    return this.win.visible;
  }
  open(id = 0) {
    let openTab2 = id === ID_9100000 ? VALUE_1 : w(id) ? VALUE_2 : openTab;
    this.pendingId = id > 0 && openTab2 !== VALUE_1 ? id : 0;
    if (this.win.visible) {
      if (
        openTab2 !== VALUE_1 &&
        this.pendingId > 0 &&
        this.events.some((event) => event.id === this.pendingId)
      ) {
        let pendingId = this.pendingId;
        this.pendingId = 0;
        this.select(pendingId);
      } else {
        this.showTab(openTab2);
      }
      this.win.raise();
      return;
    }
    this.openTab = openTab2;
    this.win.open();
  }
  showTab(al) {
    let codeMode = al === VALUE_1;
    this.codeMode = codeMode;
    this.raceMode = al === VALUE_2;
    this.tab.classList.toggle("is-down", al === openTab);
    this.codeTab.classList.toggle("is-down", codeMode);
    this.raceTab.classList.toggle("is-down", this.raceMode);
    if (!codeMode) {
      this.actions.list(1);
      return;
    }
    this.pendingId = 0;
    this.events = [];
    this.codeEvents = [];
    this.titles.clear();
    a1(this.titleList, []);
    this.titleScroll.update(0);
    this.desc.textContent = "";
    this.showContents(0, []);
    this.select(ID_9100000);
  }
  close() {
    this.win.close();
  }
  setList(list) {
    if (!this.win.visible || this.codeMode) {
      return;
    }
    this.allEvents = list.events;
    let events = list.events.filter((event) => w(event.id));
    this.raceCell.classList.toggle("hidden", events.length === 0);
    if (this.raceMode && events.length === 0) {
      this.raceMode = false;
      this.tab.classList.add("is-down");
      this.raceTab.classList.remove("is-down");
    }
    this.events = this.raceMode ? events : list.events.filter((event) => !w(event.id));
    this.paintTabDots();
    this.setTitles(this.events, (ao, ap) => {
      ap.fresh = false;
      ao.isNew = false;
      this.paintDot(ao.id);
      this.paintTabDots();
      this.select(ao.id);
    });
    this.desc.textContent = list.tab === 1 ? l(list.desc) : "";
    this.showContents(0, []);
    if (this.events.length === 0) {
      this.pendingId = 0;
      this.eventId = 0;
      return;
    }
    let id = this.events[0].id;
    if (this.pendingId > 0 && this.events.some((event) => event.id === this.pendingId)) {
      id = this.pendingId;
    }
    this.pendingId = 0;
    this.select(id);
  }
  setTitles(events, am) {
    this.titles.clear();
    let cardNodes = events.map((event, index) => {
      let btn = o("button", "gf-title");
      btn.type = "button";
      btn.style.top = index * titleStep + "px";
      let text = o("span", "gf-title-text", l(event.name));
      text.style.color = getColor(event.name);
      ah(btn, text.textContent);
      let dot = o("span", "gf-title-dot");
      btn.append(text, dot);
      let record = { btn: btn, dot: dot, text: text, fresh: !!event.isNew };
      btn.addEventListener("click", () => {
        btn.blur();
        am(event, record);
      });
      this.titles.set(event.id, record);
      this.paintDot(event.id);
      return btn;
    });
    a1(this.titleList, cardNodes);
    this.titleScroll.update(events.length * titleStep);
    this.titleView.style.left = (this.titleScroll.visible ? 3 : 15) + "px";
  }
  setCodeEvents(codeEvents) {
    this.codeEvents = codeEvents.filter(
      (codeEvent) => codeEvent.view === VIEW_64 && codeEvent.code,
    );
    let events = this.codeEvents.map((codeEvent) => ({
        id: codeEvent.code.id,
        name: codeEvent.text,
      })),
      codeEvent =
        this.claimedBefore &&
        this.codeEvents.find(
          (codeEvent) =>
            codeEvent.code && codeEvent.code.claimed && !this.claimedBefore.has(codeEvent.code.id),
        );
    this.claimedBefore = null;
    if (codeEvent) {
      this.codePick = codeEvent.code.id;
    }
    this.setTitles(events, (ao) => {
      this.showCode(ao.id);
      this.actions.info(ID_9100000);
    });
    for (let codeEvent of this.codeEvents) {
      let code = codeEvent.code,
        title = this.titles.get(code.id);
      if (code.claimed && title) {
        title.btn.append(o("span", "gf-title-tick", LABELS4.tick));
      }
    }
    if (events.length === 0) {
      this.codePick = 0;
      this.showContents(ID_9100000, []);
      a1(this.body, [o("div", "gf-entry gf-text", "Hiện chưa có sự kiện nhận quà bằng mã.")]);
      return;
    }
    this.showCode(
      events.some((event) => event.id === this.codePick) ? this.codePick : events[0].id,
    );
  }
  showCode(codePick) {
    this.codePick = codePick;
    for (let [first, second] of this.titles) {
      second.btn.classList.toggle("is-sel", first === codePick);
    }
    let codeEvent = this.codeEvents.find(
        (codeEvent) => codeEvent.code && codeEvent.code.id === codePick,
      ),
      code = codeEvent && codeEvent.code,
      span = code && ad(code) ? { start: code.start, end: code.end, now: code.now } : undefined;
    this.showContents(ID_9100000, codeEvent ? [codeEvent] : [], span);
  }
  setClaimable(claimable) {
    this.claimable = new Set(claimable);
    for (let key of this.titles.keys()) {
      this.paintDot(key);
    }
    this.paintTabDots();
  }
  paintTabDots() {
    let al = (am) =>
      this.allEvents.some((allEvent) => w(allEvent.id) === am && allEvent.isNew) ||
      [...this.claimable].some((id) => w(id) === am);
    this.tabCell.lastChild.classList.toggle("hidden", !al(false));
    this.raceCell.lastChild.classList.toggle("hidden", !al(true));
  }
  paintDot(id) {
    let title = this.titles.get(id);
    if (title && this.codeMode) {
      title.dot.classList.add("hidden");
    } else {
      if (title) {
        title.dot.classList.toggle("hidden", !(title.fresh || this.claimable.has(id)));
      }
    }
  }
  select(eventId) {
    let element = eventId !== this.eventId && this.body.querySelector(".gf-countdown");
    if (element) {
      element.remove();
      this.tickers = this.tickers.filter((ticker) => ticker !== this.cdTick);
      if (this.tickers.length === 0) {
        this.stopTick();
      }
    }
    this.eventId = eventId;
    this.actions.info(eventId);
    for (let [first, second] of this.titles) {
      second.btn.classList.toggle("is-sel", first === eventId);
    }
  }
  setInfo(info) {
    if (!(!this.win.visible || info.id !== this.eventId)) {
      if (this.codeMode && info.id === ID_9100000) {
        this.setCodeEvents(info.contents);
        return;
      }
      this.showContents(info.id, info.contents, info.span);
    }
  }
  showContents(id, contents, span) {
    this.stopTick();
    this.codeField = null;
    let cardNodes = contents.map((content) => this.entry(id, content, span));
    if (span) {
      cardNodes.unshift(
        ft(span, (cdTick) => {
          this.cdTick = cdTick;
          this.tickers.push(cdTick);
        }),
      );
    }
    if (this.tickers.length > 0 && this.win.visible) {
      this.tickTimer = setInterval(() => this.tickers.forEach((ticker) => ticker()), 1000);
    }
    a1(this.body, cardNodes);
    let ap = 0,
      offset = -1,
      index = this.focusFunc
        ? contents.findIndex((content) => content.npc && content.npc.func === this.focusFunc)
        : -1,
      cardNode = index >= 0 ? cardNodes[index + (span ? 1 : 0)] : null;
    for (let cardNode2 of cardNodes) {
      if (cardNode2 === cardNode) {
        offset = ap;
      }
      ap += (cardNode2.offsetHeight || 0) + entryGap;
    }
    this.bodyScroll.update(ap);
    if (id > 0) {
      this.focusFunc = 0;
      if (offset >= 0) {
        this.bodyScroll.setOffset(offset);
      }
    }
  }
  focusNpc(focusFunc) {
    this.focusFunc = focusFunc;
  }
  codeDone() {
    if (this.win.visible && this.codeField) {
      this.codeField.value = "";
      this.claimedBefore = new Set(
        this.codeEvents
          .filter((codeEvent) => codeEvent.code && codeEvent.code.claimed)
          .map((codeEvent) => codeEvent.code.id),
      );
      this.actions.info(this.eventId);
    }
  }
  stopTick() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = 0;
    }
    this.tickers = [];
  }
  raceHead(race) {
    let entryElement = o("div", "gf-entry gf-race-head"),
      raceStatusElement = o("div", "gf-race-status"),
      textContent =
        race.rank > 0 ? "Hạng của đại hiệp: " + race.rank : "Đại hiệp chưa có tên trên bảng";
    if (race.has) {
      textContent += "  ·  " + race.column + ":\x20" + O(race.value);
    }
    let raceMineElement = o("div", "gf-race-mine", textContent),
      raceNoteElement = o("div", "gf-race-note", race.note),
      now = Date.now(),
      as = () => {
        let au = race.now + Math.floor((Date.now() - now) / 1000);
        switch (race.state) {
          case STATE_1:
            raceStatusElement.textContent =
              race.start > au
                ? "Bắt đầu sau: " + xt(race.start - au)
                : "Cuộc đua đã bắt đầu: mở lại thẻ để xem bảng.";
            break;
          case STATE_2:
            raceStatusElement.textContent =
              race.end > au
                ? "Thời gian còn lại: " + xt(race.end - au)
                : "Đã tới giờ chốt: mở lại thẻ để xem bảng đã chốt.";
            break;
          case VALUE_3:
            raceStatusElement.textContent = "Đang chốt bảng, gửi thư quà...";
            break;
          case VALUE_4:
            raceStatusElement.textContent = "Đã chốt bảng";
            break;
          default:
            raceStatusElement.textContent = "";
        }
      };
    as();
    if (race.state === STATE_1 || race.state === STATE_2) {
      this.tickers.push(as);
    }
    entryElement.append(raceStatusElement, raceMineElement, raceNoteElement);
    return entryElement;
  }
  raceTable(table) {
    let entryElement = o("div", "gf-entry gf-race-table"),
      raceRowElement = o("div", "gf-race-row gf-race-headrow");
    raceRowElement.append(
      o("span", "gf-race-cell gf-rc-rank", "Hạng"),
      o("span", "gf-race-cell gf-rc-name", "Nhân vật"),
      o("span", "gf-race-cell gf-rc-value", table.column),
    );
    entryElement.append(raceRowElement);
    table.rows.forEach((row, index) => {
      let aq = o(
        "div",
        "gf-race-row" +
          (index % 2 === 1 ? " is-even" : "") +
          (row.rank === 1 ? " is-top1" : row.rank <= 3 ? " is-top3" : ""),
      );
      aq.append(
        o("span", "gf-race-cell gf-rc-rank", String(row.rank)),
        o("span", "gf-race-cell gf-rc-name", Ht(row.name)),
        o("span", "gf-race-cell gf-rc-value", O(row.value)),
      );
      entryElement.append(aq);
    });
    if (table.footer) {
      entryElement.append(o("div", "gf-race-foot", table.footer));
    }
    return entryElement;
  }
  awardStrip(awards, am) {
    let an = Math.max(1, Math.ceil(awards.length / 12)),
      stripElement = o("div", "gf-strip");
    stripElement.style.height = Math.max(31, (an - 1) * 45 + 37) + "px";
    awards.forEach((award, index) => {
      let ar = r(
        buildBiAn(award),
        am ? 450 - (index % 12) * 40 - 2 : 10 + (index % 12) * 40,
        Math.floor(index / 12) * 45 - 2,
      );
      ar.classList.add("dl-abs");
      this.actions.tip(ar, award);
      stripElement.append(ar);
    });
    return stripElement;
  }
  entry(itemId, content, span) {
    if (content.view === VIEW_60 && content.race) {
      return this.raceHead(content.race);
    }
    if (content.view === VIEW_61 && content.table) {
      return this.raceTable(content.table);
    }
    if (content.view === VIEW_64 && content.code) {
      let { node, input } = buildEntry(content, {
        redeem: this.actions.redeem,
        strip: (awards) => this.awardStrip(awards, true),
      });
      this.codeField = input;
      return node;
    }
    let ao = o("div", "gf-entry gf-view-" + content.view),
      textElement = buildLine(o("div", "gf-text"), content.text);
    ao.append(textElement);
    let aq = (id) => this.actions.claim(itemId, id, content.order);
    if (content.view === VIEW_3) {
      let au = Nt(content);
      if (au.note) {
        ao.append(o("div", "gf-npc-note", au.note));
      }
      let av = this.awardStrip(content.awards, true);
      if (content.awards.length > 0) {
        let absElement = r(
          buildBtn("dl-abs dl-second gf-btn", au.btn, LABELS2.second, () => aq(content.view)),
          490,
          10,
        );
        absElement.disabled = au.off;
        av.append(absElement);
      }
      ao.append(av);
    } else {
      if (content.view === VIEW_9) {
        let absElement = r(o("div", "dl-abs gf-choose"), 480, 0);
        content.awards.forEach((award, index) => {
          let x = (index % 2) * 45,
            y = Math.floor(index / 2) * 70,
            aC = r(buildItem({ ...award, count: 0 }), x, y);
          aC.classList.add("dl-abs");
          this.actions.tip(aC, award);
          absElement.append(
            aC,
            r(
              buildBtn("dl-abs dl-second gf-btn", content.btn, LABELS2.second, () => aq(award.id)),
              x - 3,
              y + 39 + 2,
            ),
          );
        });
        if (content.awards.length > 0) {
          ao.style.minHeight =
            Math.floor((content.awards.length - 1) / 2) * 70 + 39 + 2 + 21 + "px";
          ao.append(absElement);
        }
      } else {
        if (content.view === VIEW_62) {
          ao.append(this.awardStrip(content.awards, false));
        } else {
          if (content.view === VIEW_10) {
            let award = content.awards[0],
              absElement = r(o("div", "dl-abs gf-slot-big"), 490, 0),
              iconBigElement = o("div", "gf-icon-big", award ? award.name : "");
            absElement.append(iconBigElement);
            if (content.iconBig > 0) {
              buildIcon(iconBigElement, "" + src + content.iconBig + ".png");
            }
            if (award) {
              this.actions.tip(absElement, award);
            }
            let absElement2 = r(
              buildBtn(
                "dl-abs dl-second gf-btn",
                content.btn,
                LABELS2.second,
                () => award && this.actions.quote(itemId, award.id),
              ),
              490,
              71,
            );
            ao.style.minHeight = "92px";
            ao.append(absElement, absElement2);
          }
        }
      }
    }
    if (content.shop > 0 && content.view !== VIEW_10) {
      let element = ao.querySelector(".gf-strip") || ao,
        npcNoteElement = o("div", "gf-npc-note");
      npcNoteElement.hidden = true;
      ao.insertBefore(npcNoteElement, element === ao ? null : element);
      element.append(
        buildShopBuy(
          this.actions,
          content,
          span,
          (aE) => r(buildBtn("dl-abs dl-second gf-btn", MUA, LABELS2.second, aE), 490, 10),
          npcNoteElement,
        ),
      );
    }
    return ao;
  }
};
export { EventsView };
