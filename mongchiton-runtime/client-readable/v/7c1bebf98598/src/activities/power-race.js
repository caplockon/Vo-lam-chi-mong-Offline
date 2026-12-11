import { a as WindowView2 } from "../items/bag-window.js";
import { a as g, b as h, c as j } from "../ui-kit/item-icon.js";
function readRecord(reader) {
  let record = {
    board: reader.u8(),
    state: reader.u8(),
    days: reader.u16(),
    start: reader.u32(),
    end: reader.u32(),
    page: reader.u16(),
    pages: reader.u16(),
    rows: [],
    self: 0,
  };
  for (let m = reader.u8(); m > 0 && !reader.bad; m--) {
    record.rows.push({
      rank: reader.u16(),
      id: reader.u32(),
      name: reader.str(),
      value: reader.f64(),
    });
  }
  record.self = reader.u16();
  return record;
}
var LABELS = Object.freeze({
    排行榜: "Xếp hạng",
    新服排行榜: "Bảng Xêp Hạng",
    战斗力: "Lực chiến",
    等级: "Cấp",
    成就: "Thành Tựu:",
    境界: "Cảnh Giới",
    首页: "Đầu",
    尾页: "Cuối",
    领取奖励: "Nhận",
    未上榜: "Chưa có",
    "当前排名：": "Bảng Xếp Hạng hiện tại:",
    "开服天数：": "Ngày mở Máy Chủ:",
    天: "ngày",
    "排名\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20玩家名称\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20战斗力值":
      "Hạng                Nhân vật                                Lực chiến  ",
    "排名\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20玩家名称\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20等级":
      "Hạng                Nhân vật                                Đẳng cấp  ",
    "排名\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20玩家名称\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20成就":
      "Hạng                Nhân vật                                Thành Tưu  ",
    "排名\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20玩家名称\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20境界":
      "Hạng                Nhân vật                                Cảnh Giới    ",
  }),
  T = Object.freeze([
    [1, LABELS["战斗力"]],
    [2, LABELS["等级"]],
    [3, LABELS["成就"].replace(/[:：]\s*$/, "")],
    [4, LABELS["境界"]],
  ]),
  _ = Object.freeze({
    1: LABELS["排名                      玩家名称                                 战斗力值"],
    2: LABELS["排名                      玩家名称                                 等级"],
    3: LABELS["排名                      玩家名称                                 成就"],
    4: LABELS["排名                      玩家名称                                 境界"],
  }),
  textContent = "Phần thưởng sẽ được gửi qua thư khi chốt bảng cuối mùa.";
function getTextContent(name) {
  let l = String(name);
  return l.charAt(0) === "[" && l.indexOf("]") !== -1 ? l.split("]")[1] : l;
}
function getTextContent2(k) {
  let l = Math.round(Number(k) || 0),
    m = String(Math.abs(l)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return l < 0 ? "-" + m : m;
}
function i(k, l, m, p, q) {
  k.style.left = l + "px";
  k.style.top = m + "px";
  if (p !== undefined) {
    k.style.width = p + "px";
  }
  if (q !== undefined) {
    k.style.height = q + "px";
  }
  return k;
}
var WindowView = class {
  constructor(host, env) {
    this.env = env;
    this.board = 1;
    this.page = 1;
    this.pages = 1;
    let windowView = (this.window = new WindowView2(host, {
      className: "dt-window",
      title: LABELS["排行榜"],
    }));
    this.win = windowView.root;
    let body = windowView.body,
      boxElement = i(g("div", "dt-box"), 10, 25, 380, 247),
      stripElement = i(g("div", "dt-strip"), 12, 25, 378, 24),
      lineElement = i(g("div", "dt-line"), 4, 24, 370, 2),
      vbarElement = i(g("div", "dt-vbar"), 78, 27, 1, 24),
      vbarElement2 = i(g("div", "dt-vbar"), 220, 27, 1, 24);
    this.head = i(g("div", "dt-head"), 30, 25);
    this.tabs = i(g("div", "it-tabs dt-tabs"), 10, 2);
    this.tabBtns = new Map();
    for (let [first, textContent] of T) {
      let tabElement = h("it-tab dt-tab", textContent, "", () => this.show(first, 1));
      this.tabBtns.set(first, tabElement);
      this.tabs.append(tabElement);
    }
    this.list = i(g("div", "dt-list"), 12, 48, 380, 220);
    this.rows = [];
    for (let index = 0; index < 10; index++) {
      let node = g("div", "dt-row hidden" + (index % 2 === 1 ? " is-even" : "")),
        cells = ["dt-c-rank", "dt-c-name", "dt-c-value"].map((item) =>
          g("span", "dt-cell " + item),
        );
      node.append(...cells);
      this.rows.push({ node: node, cells: cells });
      this.list.append(node);
    }
    this.firstBtn = i(
      h("it-btn dt-first", LABELS["首页"], "", () => this.show(this.board, 1)),
      30,
      275,
    );
    this.prevBtn = i(
      h("dt-page-btn dt-prev", "Trước", "", () => this.show(this.board, this.page - 1)),
      72,
      277,
    );
    this.pageText = i(g("span", "dt-page", "1/1"), 92, 275);
    this.nextBtn = i(
      h("dt-page-btn dt-next", "Sau", "", () => this.show(this.board, this.page + 1)),
      121,
      277,
    );
    this.lastBtn = i(
      h("it-btn dt-last", LABELS["尾页"], "", () => this.show(this.board, this.pages)),
      146,
      275,
    );
    this.mine = i(g("div", "dt-mine"), 190, 275, 145);
    this.mailNote = i(g("div", "dt-mailnote", textContent), 30, 299, 340);
    this.days = i(g("div", "dt-days"), 250, 5, 160);
    body.append(
      boxElement,
      stripElement,
      lineElement,
      vbarElement,
      vbarElement2,
      this.head,
      this.tabs,
      this.list,
      this.firstBtn,
      this.prevBtn,
      this.pageText,
      this.nextBtn,
      this.lastBtn,
      this.mine,
      this.mailNote,
      this.days,
    );
    this.paint({
      board: 1,
      state: 0,
      days: 0,
      start: 0,
      end: 0,
      page: 1,
      pages: 1,
      rows: [],
      self: 0,
    });
  }
  get visible() {
    return this.window.visible;
  }
  open() {
    this.window.open();
    this.show(1, 1);
  }
  close() {
    this.window.close();
  }
  show(k, l) {
    this.env.request(k, Math.max(1, l | 0));
  }
  paint(k) {
    this.board = k.board;
    this.page = Math.max(1, k.page);
    this.pages = Math.max(1, k.pages);
    for (let [first, second] of this.tabBtns) {
      second.classList.toggle("is-down", first === k.board);
    }
    this.head.textContent = _[k.board] || "";
    this.pageText.textContent = this.page + "/" + this.pages;
    this.mine.textContent = LABELS["当前排名："] + (k.self > 0 ? String(k.self) : LABELS["未上榜"]);
    this.days.textContent = LABELS["开服天数："] + k.days + LABELS["天"];
    let disabled = this.page <= 1,
      disabled2 = this.page >= this.pages;
    this.firstBtn.disabled = disabled;
    this.prevBtn.disabled = disabled;
    this.nextBtn.disabled = disabled2;
    this.lastBtn.disabled = disabled2;
    for (let index = 0; index < this.rows.length; index++) {
      let row = k.rows[index],
        row2 = this.rows[index];
      j(row2.node, !row);
      if (row) {
        row2.node.classList.toggle("is-top1", row.rank === 1);
        row2.node.classList.toggle("is-top3", row.rank === 2 || row.rank === 3);
        row2.cells[0].textContent = String(row.rank);
        row2.cells[1].textContent = getTextContent(row.name);
        row2.cells[2].textContent = getTextContent2(row.value);
      }
    }
  }
};
export {
  readRecord as a,
  LABELS as b,
  T as c,
  textContent as d,
  getTextContent as e,
  getTextContent2 as f,
  WindowView as g,
};
