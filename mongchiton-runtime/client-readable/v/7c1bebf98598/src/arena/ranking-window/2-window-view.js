import "./1-ranking-window.js";
import { a as WindowView2 } from "../../items/bag-window.js";
import { a as Frame } from "../ranking-equipment.js";
import {
  d as scope,
  e as scope2,
  f as LABELS5,
  g as o,
  h as s,
  i as t,
  k as VALUE_0,
  l as VALUE_1,
  m as VALUE_10,
} from "../../character/titles.js";
import { b as buildFit } from "../../ui-kit/text-fit.js";
import { k as buildSlot, l as buildFilled } from "../../items/item-descriptions.js";
import { a, b as ae } from "../../ui-kit/item-icon.js";
import { a as af } from "../../ui-kit/title-tooltip.js";
import { V as Scroll, i as ah, l as ai } from "../../ui-kit/art-loader.js";
import { i as aj, s as buildMwBack } from "../../ui-kit/window-placement.js";
import {
  At,
  Bt,
  Ct,
  Et,
  LABELS4,
  Mt,
  Nt,
  Pt,
  Tt,
  VALUE_5000,
  _t,
  getTextContent,
  h,
  ht,
  ot,
  p,
  pt,
  textContent,
  textContent2,
  textContent3,
  types,
  types2,
  v,
  viewH,
  y,
} from "./1-ranking-window.js";
function u(className, textContent, second) {
  return ae(className, textContent, "", second);
}
var WindowView = class {
  constructor(ao, store, env, ar = {}) {
    this.store = store;
    this.env = env;
    this.instance = ar.panel === "instance";
    this.muc = 0;
    this.warned = null;
    this.open = false;
    this.type = 0;
    this.scope = scope;
    this.page = 1;
    this.pages = 1;
    this.search = "";
    this.picked = 0;
    this.pickedName = "";
    this.pickedOnline = null;
    this.menuWait = null;
    this.awardType = 0;
    this.totalOpen = false;
    this.awardOpen = false;
    this.build(ao);
  }
  build(host) {
    let windowView = (this.window = new WindowView2(host, {
      className: "rk-window" + (this.instance ? " rk-instance" : ""),
      title: LABELS4["排行榜"],
      onClose: () => this.closed(),
    }));
    this.win = windowView.root;
    let body = (this.body = windowView.body);
    this.tabs = h(a("div", "it-tabs rk-tabs"), 135, 2);
    this.tabAll = u(
      "it-tab rk-tab",
      this.instance ? LABELS4["江湖榜"] : LABELS4["RankingListPanel#江湖榜"],
      () => this.setScope(scope),
    );
    this.tabSame = u("it-tab rk-tab", this.sameLabel(null), () => this.setScope(scope2));
    this.tabs.append(this.tabAll, this.tabSame);
    let leftElement = h(a("div", "rk-left"), 10, 0);
    this.note = h(a("div", "rk-note"), 356, 4);
    let viewport = h(a("div", "rk-boards-view"), 13, 23, 100, 146);
    this.boardList = a("div", "rk-boards");
    viewport.append(this.boardList);
    this.rule = h(a("div", "rk-rule"), 22, 210, 100, 94);
    let searchBgElement = h(a("div", "rk-search-bg"), 12, 306, 88, 20);
    this.searchInput = h(a("input", "rk-search"), 16, 306);
    this.searchInput.type = "text";
    this.searchInput.maxLength = 14;
    this.searchInput.placeholder = this.instance
      ? LABELS4["支持模糊搜索"]
      : LABELS4["RankingListPanel#支持模糊搜索"];
    this.searchInput.addEventListener("keydown", (event) => event.stopPropagation());
    let btnElement = h(
        u("it-btn rk-search-btn", LABELS4["搜"], () => this.submitSearch()),
        104,
        306,
      ),
      main = this.buildMain(host),
      slide = this.buildSlide(),
      ay = h(
        u(
          "it-btn rk-total-btn" + (this.instance ? " hidden" : ""),
          LABELS4["RankingListPanel#统计"],
          () => this.toggleTotal(),
        ),
        136,
        306,
      );
    this.gmBtn = h(
      u("it-btn rk-gm-btn hidden", "Xếp lại", () => this.store.refreshNow()),
      470,
      -27,
    );
    af(this.gmBtn, "Lệnh thử nghiệm: xếp lại bảng ngay, không chờ tới giờ chốt");
    body.append(this.tabs, leftElement, this.note, viewport);
    if (this.instance) {
      this.mucBtns = LABELS5.map((textContent, index) => {
        let btnElement = h(
          u("it-btn rk-muc-btn", textContent, () => this.setMuc(index)),
          13 + (index % 2) * 51,
          172 + Math.floor(index / 2) * 19,
          50,
          18,
        );
        body.append(btnElement);
        return btnElement;
      });
      this.syncMuc();
    }
    this.boardScroll = new Scroll({
      parent: body,
      viewport: viewport,
      content: this.boardList,
      x: 113,
      y: 23,
      height: 146,
    });
    body.append(
      this.rule,
      searchBgElement,
      this.searchInput,
      btnElement,
      main,
      slide,
      ay,
      this.gmBtn,
    );
    this.buffer = a("div", "rk-buffer hidden");
    this.bufferIcon = a("div", "rk-buffer-icon");
    this.buffer.append(this.bufferIcon);
    body.append(this.buffer);
  }
  showBuffer() {
    this.buffer.classList.remove("hidden");
    ah(this.bufferIcon);
  }
  hideBuffer() {
    this.buffer.classList.add("hidden");
    ai(this.bufferIcon);
  }
  buildMain(host) {
    let ap = (this.main = h(a("div", "rk-main"), 135, 22)),
      detailElement = a("div", "rk-detail");
    this.frame = new Frame(() => (this.env.items ? this.env.items() : null), host);
    detailElement.append(...this.frame.nodes);
    this.colRank = h(a("span", "rk-col-head rk-col-rank", LABELS4["排名"]), 15, 6);
    this.colName = h(a("span", "rk-col-head rk-col-name", v("姓名")), 54, 6, 80, 20);
    this.colValue = h(a("span", "rk-col-head rk-col-value"), 136, 6, 84, 20);
    this.rowsBox = h(a("div", "rk-rows"), 3, 29, 218);
    this.rows = [];
    for (let index = 0; index < VALUE_10; index++) {
      let record = { node: null, cells: [], row: null };
      record.node = u("rk-row hidden", "", () => {});
      record.node.addEventListener("click", (event) => this.rowClick(record.row, event));
      record.node.addEventListener("contextmenu", (event) => event.preventDefault());
      record.node.addEventListener("pointerenter", (event) => {
        if (record.row && event.pointerType !== "touch") {
          this.nameTip.textContent = record.row.name;
          this.nameTip.style.top = 29 + index * 22 + "px";
          this.nameTip.classList.remove("hidden");
        }
      });
      record.node.addEventListener("pointerleave", () => this.nameTip.classList.add("hidden"));
      for (let aw of ["rk-cell-rank", "rk-cell-name", "rk-cell-value"]) {
        let ax = a("span", "rk-cell " + aw);
        record.cells.push(ax);
        record.node.append(ax);
      }
      this.rows.push(record);
      this.rowsBox.append(record.node);
    }
    this.nameTip = a("div", "rk-name-tip hidden");
    this.mineLabel = a("span", "rk-mine-label", v("您的当前排名") + "：");
    this.mineValue = a("span", "rk-mine-value", textContent2);
    this.firstBtn = h(
      u("it-btn rk-first", v("首页"), () => this.setPage(1)),
      38,
      284,
    );
    this.prevBtn = h(
      u("rk-page-btn rk-prev", "Trước", () => this.setPage(this.page - 1)),
      80,
      284,
    );
    this.pageText = h(a("span", "rk-page", "1/1"), 100, 284);
    this.nextBtn = h(
      u("rk-page-btn rk-next", "Sau", () => this.setPage(this.page + 1)),
      129,
      284,
    );
    this.lastBtn = u("it-btn rk-last", v("尾页"), () => this.setPage(this.pages));
    this.awardBtn = u("it-btn rk-award-btn hidden", "Thưởng", () => this.toggleAward());
    this.detailTitle = h(a("div", "rk-detail-title"), 278, 14, 96, 40);
    this.detailState = h(a("div", "rk-detail-state hidden", textContent3), 278, 100, 96, 40);
    this.likeText = h(a("div", "rk-detail-count rk-detail-like"), 260, 255);
    this.dislikeText = h(a("div", "rk-detail-count rk-detail-dislike"), 383, 255);
    this.likeBtn = h(
      u("it-btn2 rk-like-btn", v("崇拜一下"), () => this.vote(VALUE_1)),
      264,
      278,
    );
    this.dislikeBtn = h(
      u("it-btn2 rk-dislike-btn", v("鄙视一下"), () => this.vote(VALUE_0)),
      342,
      278,
    );
    detailElement.append(
      this.detailTitle,
      this.detailState,
      h(a("div", "rk-detail-label", v("崇拜鄙视次数")), 222, 255),
      this.likeText,
      this.dislikeText,
      this.likeBtn,
      this.dislikeBtn,
      this.frame.star,
    );
    let ar = (this.rideDetail = a("div", "rk-ride"));
    this.rideName = h(a("div", "rk-ride-name"), 254, 121);
    this.rideSavvy = h(a("div", "rk-ride-savvy"), 380, 121);
    ar.append(
      h(a("div", "rk-ride-title"), 225, 6, 204, 20),
      h(a("div", "rk-ride-dream"), 290, 104),
      h(a("div", "rk-ride-label", y("名称悟性")), 227, 121),
      this.rideName,
      this.rideSavvy,
      h(a("div", "rk-ride-value-title"), 227, 145),
      h(a("div", "rk-ride-label", y("攻击潜力")), 227, 167),
      h(a("div", "rk-ride-label", y("防御潜力")), 227, 180),
      h(a("div", "rk-ride-label", y("轻身潜力")), 227, 193),
      h(a("div", "rk-ride-label", y("健体潜力")), 227, 206),
    );
    let pagerElement = a("div", "rk-pager");
    pagerElement.append(
      this.firstBtn,
      this.prevBtn,
      this.pageText,
      this.nextBtn,
      this.lastBtn,
      this.awardBtn,
    );
    this.titleImg = h(a("div", "rk-title-img hidden"), 266, 16, 120, 21);
    this.titleNote = h(a("div", "rk-title-note hidden"), 3, 274, 218, 10);
    ap.append(
      detailElement,
      ar,
      this.titleImg,
      this.titleNote,
      this.colRank,
      this.colName,
      this.colValue,
      this.rowsBox,
      this.mineLabel,
      this.mineValue,
      pagerElement,
      this.nameTip,
    );
    return ap;
  }
  buildSlide() {
    let slideElement = h(a("div", "rk-slide"), 135, 17, 434, 278),
      ap = (this.total = a("div", "rk-overlay rk-total")),
      textContent =
        LABELS4["RankingListTotalCanvas#全部排行榜名称"] + "\x0a" + LABELS4["神圣战斗力"],
      joined = LABELS4["RankingListTotalCanvas#全部排行榜名称2"]
        .split("\x0a")
        .slice(0, types2.length)
        .join("\x0a"),
      buildTotalHead = (item, ay) =>
        h(a("div", "rk-total-head", LABELS4["RankingListTotalCanvas#" + ay]), item, 26);
    this.totalCols = [86, 160, 298, 370].map((item) => h(a("div", "rk-total-col"), item, 54));
    ap.append(
      h(a("div", "rk-total-names", textContent), 10, 54),
      buildTotalHead(86, "江湖榜"),
      this.totalCols[0],
      buildTotalHead(160, "同级榜"),
      this.totalCols[1],
      h(a("div", "rk-total-names", joined), 222, 54),
      buildTotalHead(298, "江湖榜"),
      this.totalCols[2],
      buildTotalHead(370, "同级榜"),
      this.totalCols[3],
    );
    let parent = (this.award = a("div", "rk-overlay rk-award")),
      viewport = h(a("div", "rk-award-view"), 10, p.top, p.leftColW, p.viewH);
    this.awardBoards = a("div", "rk-award-boards");
    this.awardBoards.style.width = p.leftColW - 15 + "px";
    viewport.append(this.awardBoards);
    let viewport2 = h(
      a("div", "rk-award-view"),
      10 + p.rightColX,
      p.top,
      p.rightColInnerW,
      p.viewH,
    );
    this.awardBody = a("div", "rk-award-body");
    this.awardBody.style.width = p.rightColInnerW + "px";
    viewport2.append(this.awardBody);
    parent.append(viewport, viewport2);
    this.awardLeftScroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: this.awardBoards,
      x: 10 + p.leftColW - 8,
      y: p.top,
      height: p.viewH,
    });
    this.awardRightScroll = new Scroll({
      parent: parent,
      viewport: viewport2,
      content: this.awardBody,
      x: 10 + p.rightColX + p.rightColInnerW - 8,
      y: p.top,
      height: p.viewH,
    });
    this.awardSlots = [];
    slideElement.append(ap, parent);
    return slideElement;
  }
  setOpen(open) {
    if (open) {
      let open = this.open;
      this.window.open();
      this.open = true;
      if (!open && this.env.sound) {
        this.env.sound(true);
      }
      this.store.requestCatalog();
      this.store.requestAward();
      this.renderCatalog();
    } else {
      this.window.close();
    }
  }
  closed() {
    if (this.open && this.env.sound) {
      this.env.sound(false);
    }
    this.open = false;
    this.hideBuffer();
    if (this.rideFrame) {
      this.rideFrame.hide();
    }
    this.slideTotal(false, true);
    this.slideAward(false, true);
    this.nameTip.classList.add("hidden");
    this.frame.hideTip();
    this.hideAwardTip();
    this.search = "";
    this.searchInput.value = "";
    if (!this.instance) {
      this.type = 0;
      this.scope = scope;
      this.page = 1;
      this.pages = 1;
      this.picked = 0;
    }
  }
  toggle() {
    if (this.open && buildMwBack(this.win)) {
      aj(this.win);
      return;
    }
    this.setOpen(!this.open);
  }
  boards() {
    return this.store.boards.filter((board) =>
      this.instance ? board.instance && o(board.id) === this.muc : !board.hidden,
    );
  }
  boardName(board) {
    return (
      (this.instance && At.get(s(board.id))) ||
      (this.instance && o(board.id) ? board.name.replace(/ \([^)]*\)$/, "") : board.name)
    );
  }
  setMuc(muc) {
    if (!this.instance || muc === this.muc) {
      return;
    }
    let ap = t(s(this.type), muc);
    this.muc = muc;
    this.syncMuc();
    let aq = this.boards();
    this.type = aq.some((item) => item.id === ap) ? ap : aq.length > 0 ? aq[0].id : 0;
    this.page = 1;
    this.pages = 1;
    this.search = "";
    this.renderCatalog();
  }
  syncMuc() {
    for (let [key, mucBtn] of (this.mucBtns || []).entries()) {
      mucBtn.classList.toggle("is-selected", key === this.muc);
    }
  }
  sameLabel(ao) {
    return ao && ao.sameKind
      ? LABELS4["RankingListPanel#同类榜"]
      : this.instance
        ? LABELS4["同级榜"]
        : LABELS4["RankingListPanel#同级榜"];
  }
  renderCatalog() {
    let ao = this.boards();
    if (!ao.some((item) => item.id === this.type)) {
      this.type = ao.length > 0 ? ao[0].id : 0;
      this.scope = scope;
      this.page = 1;
    }
    this.boardList.replaceChildren();
    for (let board of ao) {
      let ar = u("rk-board" + (board.id === this.type ? " is-selected" : ""), "", () =>
        this.setBoard(board.id),
      );
      ar.append(a("span", "rk-board-text", this.boardName(board)));
      this.boardList.append(ar);
    }
    this.boardScroll.update(ao.length * 20, true);
    let hour = this.store.hour;
    this.note.textContent = this.instance
      ? LABELS4["每日凌晨6点更新排行数据"].replace("6h", hour + "h")
      : LABELS4["RankingListPanel#0"].replace("06:00", String(hour).padStart(2, "0") + ":00");
    this.gmBtn.classList.toggle("hidden", !this.store.gm);
    this.renderBoard();
  }
  setBoard(board) {
    if (board === this.type) {
      return;
    }
    this.type = board;
    let ap = this.store.board(board);
    if (!ap || !ap.sameLevel || ap.sameKind) {
      this.scope = scope;
    }
    this.page = 1;
    this.pages = 1;
    this.search = "";
    this.slideTotal(false);
    this.slideAward(false);
    for (let [key, board2] of this.boards().entries()) {
      this.boardList.children[key].classList.toggle("is-selected", board2.id === board);
    }
    this.renderBoard();
  }
  setScope(scope) {
    let ap = this.store.board(this.type);
    if (!(!ap || scope === this.scope || (scope === scope2 && !ap.sameLevel))) {
      this.scope = scope;
      this.page = 1;
      this.pages = 1;
      this.slideTotal(false);
      this.slideAward(false);
      this.renderBoard();
    }
  }
  setPage(page) {
    page = Math.max(1, Math.min(this.pages, page));
    if (page !== this.page) {
      this.page = page;
      this.showPage(true);
    }
  }
  submitSearch() {
    let text = this.searchInput.value.trim();
    this.searchInput.blur();
    if (text === "") {
      (this.env.alert || this.env.notice)(Nt);
      return;
    }
    if (text !== this.search) {
      this.search = text;
      this.page = 1;
      this.pages = 1;
      this.showPage();
    }
  }
  isRide(ao) {
    return !!(ao && ao.sameKind);
  }
  renderBoard() {
    let ao = this.store.board(this.type),
      ap = this.isRide(ao);
    this.tabSame.classList.toggle("hidden", !ao || !ao.sameLevel);
    this.tabAll.classList.toggle("is-down", this.scope === scope);
    this.tabSame.classList.toggle("is-down", this.scope === scope2);
    this.tabSame.textContent = this.sameLabel(ao);
    this.rule.textContent = ao ? (this.scope === scope2 ? ao.ruleSame : ao.rule) : "";
    let textContent = !this.instance && this.scope === scope ? ot(this.type) : "";
    this.titleNote.textContent = textContent;
    this.titleNote.classList.toggle("hidden", !textContent);
    this.colValue.textContent = ao ? ao.column : "";
    this.colName.textContent = ap ? LABELS4["Rank_RankMediator#坐骑主人"] : v("姓名");
    this.main.classList.toggle("is-ride", ap);
    this.mineLabel.textContent = ap ? LABELS4["您的当前排名："] : v("您的当前排名") + "：";
    h(this.lastBtn, ap ? 154 : 156, 284);
    h(this.titleImg, 266, ap ? 4 : 16);
    h(this.awardBtn, ap ? 187 : 189, 284);
    this.picked = 0;
    this.clearDetail();
    this.showPage(true);
  }
  showPage(ao = false) {
    if (!this.open || this.type === 0) {
      return;
    }
    let ap = this.env.self(),
      aq = this.store.board(this.type),
      pageEntry = this.store.want(
        this.type,
        this.scope,
        aq && aq.sameKind ? null : ap.level,
        this.page,
        this.search,
      );
    this.renderPage(pageEntry);
    if (ao && (!pageEntry || this.store.now() - pageEntry.at >= VALUE_5000)) {
      this.showBuffer();
    }
  }
  onPage(page) {
    let page2 = page.page;
    if (
      this.open &&
      page2.type === this.type &&
      page2.scope === this.scope &&
      page2.page === this.page &&
      page.search === this.search
    ) {
      this.renderPage(page);
    }
  }
  renderPage(warned) {
    let ap = this.store.board(this.type),
      rows = warned ? warned.page.rows : [];
    if (warned) {
      this.hideBuffer();
    }
    if (warned) {
      this.pages = Math.max(1, warned.page.pages);
    }
    for (let [key, row] of this.rows.entries()) {
      let row2 = rows[key] || null;
      row.row = row2;
      row.node.classList.toggle("hidden", !row2);
      if (row2) {
        row.cells[0].textContent = String(row2.rank);
        row.cells[1].textContent = getTextContent(row2.name);
        row.cells[2].textContent = ap && ap.time ? Tt(row2.value) : String(row2.value);
        row.node.className =
          "rk-row" +
          (row2.rank === 1 ? " is-top1" : row2.rank <= 3 ? " is-top3" : "") +
          (row2.id === this.picked ? " is-picked" : "");
      }
    }
    this.mineValue.textContent =
      warned && warned.page.mine > 0 ? String(warned.page.mine) : textContent2;
    this.pageText.textContent = this.page + "/" + this.pages;
    this.firstBtn.disabled = this.prevBtn.disabled = this.page <= 1;
    this.lastBtn.disabled = this.nextBtn.disabled = this.page >= this.pages;
    if (warned && rows.length === 0) {
      this.picked = 0;
      this.clearDetail();
      if (this.warned !== warned) {
        this.warned = warned;
        if (ap && ap.sameKind && this.scope === scope2 && this.search === "") {
          (this.env.alert || this.env.notice)(Bt);
        } else {
          this.env.notice(this.search !== "" ? (this.instance ? Et : Pt) : this.instance ? _t : Mt);
        }
      }
      return;
    }
    if (rows.length > 0 && !rows.some((row) => row.id === this.picked)) {
      this.pick(rows[0]);
    }
  }
  clearDetail() {
    this.frame.clear();
    this.titleImg.classList.add("hidden");
    if (this.rideFrame) {
      this.rideFrame.set(null);
    }
    this.likeText.textContent = "0";
    this.dislikeText.textContent = "0";
    this.detailState.classList.add("hidden");
    this.rideName.textContent = "";
    this.rideSavvy.textContent = "";
  }
  rowClick(row, event) {
    if (!row) {
      return;
    }
    let menuWait = {
      id: row.id,
      row: row,
      type: this.type,
      instance: this.instance,
      clientX: event.clientX || 0,
      clientY: event.clientY || 0,
    };
    if (row.id === this.picked && this.pickedOnline !== null) {
      this.menuWait = null;
      this.showRowMenu(menuWait, this.pickedOnline);
      return;
    }
    this.pick(row);
    this.menuWait = menuWait;
  }
  showRowMenu(menuWait, online) {
    if (this.open && this.env.rowMenu) {
      this.env.rowMenu(menuWait.row, { ...menuWait, online: online });
    }
  }
  answered(role, pickedOnline) {
    this.pickedOnline = pickedOnline;
    let menuWait = this.menuWait;
    if (menuWait && menuWait.id === role) {
      this.menuWait = null;
      this.showRowMenu(menuWait, pickedOnline);
    }
  }
  pick(ao) {
    if (ao) {
      if (ao.id !== this.picked) {
        this.pickedOnline = null;
      }
      this.menuWait = null;
      this.picked = ao.id;
      this.pickedName = ao.name;
      for (let row of this.rows) {
        row.node.classList.toggle("is-picked", !!row.row && row.row.id === ao.id);
      }
      if (this.isRide(this.store.board(this.type))) {
        if (this.env.viewMount) {
          this.ensureRideFrame();
          this.env.viewMount(ao.id);
        }
      } else {
        this.store.requestPlayer(ao.id);
      }
    }
  }
  ensureRideFrame() {
    if (!this.rideFrame && this.env.rideFrame) {
      this.rideFrame = this.env.rideFrame(this.rideDetail);
    }
    return this.rideFrame;
  }
  onRideView(payload) {
    if (!this.open || payload.role !== this.picked || !this.isRide(this.store.board(this.type))) {
      return;
    }
    let mount = payload.mount;
    buildFit(this.rideName, mount ? mount.name : "", { w: 79, h: 20 });
    this.rideSavvy.textContent = mount ? String(mount.savvy) : "";
    let aq = this.ensureRideFrame();
    if (aq) {
      aq.set(mount);
    }
    this.showTitle(true);
    this.answered(payload.role, payload.online !== false);
  }
  onPlayer(payload) {
    if (!(payload.id !== this.picked || !this.open)) {
      this.frame.clear();
      this.titleImg.classList.add("hidden");
      this.detailState.classList.toggle("hidden", !!payload.online);
      this.likeText.textContent = String(payload.like);
      this.dislikeText.textContent = String(payload.dislike);
      this.answered(payload.id, !!payload.online);
    }
  }
  onEquip(ao) {
    if (ao.id === this.picked && this.open) {
      let id = ao.id;
      this.frame.ownerName = this.pickedName;
      Promise.resolve(this.frame.set(ao)).then(() => {
        if (id === this.picked && this.open) {
          this.showTitle(this.frame.figure.node.childElementCount > 0);
        }
      });
    }
  }
  showTitle(ao) {
    let ap = !this.instance && this.scope === scope && this.page === 1 ? ht(this.type) : "";
    if (ap) {
      this.titleImg.style.backgroundImage = 'url("' + ap + "\x22)";
    }
    this.titleImg.classList.toggle("hidden", !ap || !ao);
  }
  onVote(payload) {
    if (payload.id === this.picked) {
      this.likeText.textContent = String(payload.like);
      this.dislikeText.textContent = String(payload.dislike);
    }
  }
  vote(ao) {
    if (this.picked !== 0) {
      this.store.vote(this.picked, ao);
    }
  }
  slideTotal(totalOpen, ap = false) {
    this.totalOpen = totalOpen;
    this.total.classList.toggle("no-slide", ap);
    this.total.classList.toggle("is-open", totalOpen);
  }
  slideAward(awardOpen, ap = false) {
    this.awardOpen = awardOpen;
    this.award.classList.toggle("no-slide", ap);
    this.award.classList.toggle("is-open", awardOpen);
    if (!awardOpen) {
      this.hideAwardTip();
    }
  }
  toggleTotal() {
    this.slideAward(false);
    this.slideTotal(!this.totalOpen);
    if (this.totalOpen) {
      this.renderTotal(this.store.stats || []);
      this.store.requestStats();
    }
  }
  renderTotal(stats) {
    let [first, second] = pt(types, stats),
      [first2, second2] = pt(types2, stats);
    [first, second, first2, second2].forEach((textContent, index) => {
      this.totalCols[index].textContent = textContent;
    });
  }
  onStats(stats) {
    if (this.totalOpen) {
      this.renderTotal(stats);
    }
  }
  onAward() {
    this.awardBtn.classList.toggle("hidden", this.store.awardRows.length === 0);
    if (this.awardOpen) {
      this.renderAward();
    }
  }
  toggleAward() {
    this.slideTotal(false);
    this.slideAward(!this.awardOpen);
    if (this.awardOpen) {
      this.renderAward();
      this.store.requestAward();
    }
  }
  awardBoardList() {
    let set = new Set(this.store.awardRows.map((awardRow) => awardRow.type));
    return Ct.filter(([first]) => set.has(first));
  }
  renderAward() {
    let ao = this.awardBoardList();
    if (!ao.some(([first]) => first === this.awardType)) {
      this.awardType = ao.length > 0 ? ao[0][0] : 0;
    }
    this.awardBoards.replaceChildren();
    for (let [awardType, textContent] of ao) {
      let ar = u(
        "rk-board rk-award-board" + (awardType === this.awardType ? " is-selected" : ""),
        "",
        () => {
          this.awardType = awardType;
          this.renderAward();
        },
      );
      ar.append(a("span", "rk-board-text", textContent));
      this.awardBoards.append(ar);
    }
    this.awardLeftScroll.update(Math.max(1, ao.length * p.rowH), true);
    this.renderAwardDetail();
  }
  renderAwardDetail() {
    this.hideAwardTip();
    this.awardBody.replaceChildren();
    this.awardSlots = [];
    let ao = this.env.items ? this.env.items() : null;
    this.awardBody.append(h(a("div", "rk-award-note", textContent), 0, 0, p.fullW, viewH));
    let top = viewH + 6,
      aq = true;
    for (let index = 1; index <= 10; index++) {
      let awardRows = this.store.awardRows.filter(
        (awardRow) => awardRow.type === this.awardType && awardRow.top === index,
      );
      if (awardRows.length === 0) {
        continue;
      }
      if (!aq) {
        top += 10;
      }
      aq = false;
      this.awardBody.append(
        h(a("div", "rk-award-title", "Hạng " + index), 0, top, p.rightColInnerW - 4),
      );
      top += 23;
      let au = Math.ceil(awardRows.length / 6);
      for (let index = 0; index < au; index++) {
        let awardRows2 = awardRows.slice(index * 6, index * 6 + 6),
          ax = p.fullW - awardRows2.length * p.cellW;
        for (let [key, awardRow] of awardRows2.entries()) {
          let view = buildSlot("rk-award-slot");
          view.root.style.left = 1 + ax + key * p.cellW + "px";
          view.root.style.top = top + index * p.cellW + "px";
          view.root.style.transform = "scale(" + p.cellW / 39 + ")";
          let def = ao && ao.def ? ao.def(awardRow.item) : undefined;
          buildFilled(view, def, def ? { count: awardRow.count, quality: 1, bind: true } : null);
          view.root.draggable = false;
          this.bindAwardTip(view, awardRow);
          this.awardSlots.push({ view: view, item: awardRow.item, count: awardRow.count });
          this.awardBody.append(view.root);
        }
      }
      top += au * p.cellW + 6;
    }
    this.awardBody.style.height = Math.max(1, top) + "px";
    this.awardRightScroll.update(Math.max(1, top));
  }
  bindAwardTip(view, awardRow) {
    let aq = () => (this.env.items ? this.env.items() : null);
    view.root.addEventListener("pointerenter", (event) => {
      let as = aq();
      if (!as || !as.tooltip || !as.def || !as.def(awardRow.item)) {
        return;
      }
      let item = {
        slot: 0,
        id: awardRow.item,
        count: Math.max(awardRow.count, 1),
        quality: 1,
        bind: true,
        dur: 0,
        innate: 0,
        stars: [],
        opts: [],
      };
      as.tooltip.show(awardRow.item, () => as.describe(item, "bag"), event.clientX, event.clientY, {
        anchor: view.root,
        compare: as.compareFor ? as.compareFor(item) : null,
      });
    });
    view.root.addEventListener("pointermove", (event) => {
      let as = aq();
      if (as && as.tooltip) {
        as.tooltip.move(event.clientX, event.clientY);
      }
    });
    view.root.addEventListener("pointerleave", () => this.hideAwardTip());
  }
  hideAwardTip() {
    if (this.awardSlots && this.awardSlots.length > 0) {
      this.frame.hideTip();
    }
  }
};
export { WindowView };
