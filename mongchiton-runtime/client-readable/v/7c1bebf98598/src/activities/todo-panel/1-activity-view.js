import "../double-exp-hours.js";
import { a as Win } from "../../rewards/daily-window-frame.js";
import "../../core/feature-registry.js";
import { a as Retry } from "../../character/achievement-requests.js";
import {
  a,
  b as m,
  c as buildAbs,
  d as buildBtn,
  e as p,
  f as r,
  g as getBoxBtn,
  h as buildItem,
  i as u,
  l as VALUE_1,
  m as VALUE_2,
} from "../../ui-kit/activity-item-slot.js";
import { b as a2, c as LABELS3, d as reward } from "../../rewards/welfare-art.js";
import { a as a5 } from "../../ui-kit/art-button.js";
import { a as a6 } from "../../ui-kit/title-tooltip.js";
import "../../hud/hud-frame.js";
import "../../core/hotkeys-and-open-events.js";
import { V as Scroll, q as aj } from "../../ui-kit/art-loader.js";
import "../../ui-kit/touch-mode.js";
var LABELS = Object.freeze({
  信息查询: "Xem tin",
  每日收益: "Lợi ích mỗi ngày",
  全服公告: "Thông báo",
  个人信息: "Thông tin",
  个人成就: "Thành tựu cá nhân",
  个人称号: "Cá nhân",
  变强推荐: "Nâng Cao Năng Lực:",
  全天收益: "Thu Hoạch Hôm Nay:",
  "todoPanel#今日收益": "Exp nhận được: <br>Số quái tiêu diệt:  <br>Phó bản hoàn tất: <br>",
  "todoPanel#今日收益2": "Chân khí: <br>Số BOSS tiêu diệt: <br>",
  "todoPanel#今日收益5": "NV Hoàn thành",
  "todoPanel#您的经脉尚未全通，建议尽快冲通": "Kinh mạch chưa thông, hãy đả thông kinh mạch",
  "todoPanel#冲穴增益":
    "Đả thông kinh mạch có thể giúp nhân vật tăng chỉ số thuộc tính cơ bản, là tiền đề để tăng sức mạnh của một số kỹ năng theo % (Như là: Chiến Ý Kích Ngang tăng 20 %)",
  "todoPanel#您还有装备不是满星，建议凑齐": "Trang bị chưa đủ sao, hãy tăng thêm",
  "todoPanel#满星增益":
    'Còn trang bị chưa đầy sao|Trang bị đầy sao sẽ tăng thuộc tính 1 cách đáng kể. Một bộ trang bị đầy sao sẽ có thể kích hoạt thêm "Thuộc tính trọn bộ sao", tấn công +5%, phòng thủ +5%. Bạn có thể thông qua cường hóa để có được trang bị đầy sao, trong quá trì',
  "todoPanel#您的坐骑不妨继续进阶": "Hãy tiếp tục thăng cấp thú cưỡi",
  "todoPanel#坐骑增益":
    "Thú cưỡi cấp cao sẽ làm tăng càng nhiều thuộc tính, thú cưỡi Sư Tử trở lên có thể giúp thi triển nhóm skill trong tuyệt học giang hồ, PK sẽ dễ dàng hơn, ngoài ra trang bị thú cưỡi cũng có thể chứng tỏ thực lực. Thú cưỡi giá càng cao chạy càng nhanh!",
  "todoPanel#您的暗器尚未到顶，建议提升": "Cấp ám khí còn thấp, hãy tăng thêm",
  "todoPanel#暗器增益":
    "Khi PK, người khác mỗi lần chỉ có thể xuất 1 chiêu, khi bạn có ám khí có thể xuất 2 chiêu 1 lần, sát thương hệ độc của ám khí bỏ qua phòng thủ và duy trì tác dụng trên người đối phương. Ngoài ra ám khí cũng có tác dụng trong quá trình luyện cấp, giúp tăng",
  "todoPanel#宝石增益":
    "Thu thập được ngọc thạch, hãy khảm ngay lên trang bị. Có thể thay thế khi có ngọc thạch cấp cao hơn. Khảm có thể thực hiện mọi lúc mọi nơi, không thu phí. Nên đầu tư nhiều bởi vì ngọc thạch là vật phẩm không bao giờ bị đào thải.",
  "todoPanel#您的护身符不妨进阶到顶且镶嵌舍利子": "Hãy thăng cấp Hộ Thân Phù và khảm vào Xá Lợi",
  "todoPanel#护身符增益":
    "Xá Lợi sẽ giúp tăng cấp võ công. Võ công cao sẽ chế ngự được võ công của đối phương, ví dụ: Nếu cấp võ công điểm huyệt của bạn cao bằng với cấp kháng điểm huyệt của đối thủ, tỷ lệ điểm trúng cũng sẽ cao hơn, kháng điểm huyệt cao hơn cấp điểm huyệt của ngư",
  "todoPanel#您的肉身境界未到圆满境界，建议提升": "Cảnh giới chưa đạt, hãy tăng thêm",
  "todoPanel#肉身增益":
    "Cảnh giới giúp tăng thuộc tính, sau khi dùng vật phẩm tương ứng có thể tăng thuộc tính nhân vật. Khi tất cả thuộc tính của cảnh giới nào đó đều tăng đến điểm tối đa, có thể nâng cấp cảnh giới đến cảnh giới tiếp theo. Những cảnh giới phía sau vừa tăng thuộ",
  "todoPanel#您的装备尚未刻满图腾战纹": "Trang bị chưa khắc đủ Đồ Chiến Văn",
  "todoPanel#战纹增益":
    "【Thanh Long Chiến】] Tăng lực chiến đấu。(Sau khi tăng tất cả tấn công, tăng thêm sát thương)\n[Chu Tước Chiến] Phản đòn sát thương 。（phản đòn，căn cứ vào giá trị tỉ lệ điểm chu tước chiến）\n【Bạch Hổ Chiến】Khi chiến đấu bỏ qua phòng thủ đối phương。（tỷ lệ bỏ ",
  "todoPanel#您的装备所刻图腾战纹类型不够一致":
    "Loại Đồ Chiến Văn khắc trên trang bị không đồng đều",
  "todoPanel#战纹增益2":
    "【Thanh Long Chiến】Tăng lực chiến đấu. (Sau khi tăng tất cả tấn công, tăng thêm sát thương)\n【Chu Tước Chiến】Phản đòn sát thương。（tỷ lệ phản đòn dựa vào điểm của Chu Tước Chiến)\n【Bạch Hổ Chiến】Khi chiến đấu bỏ qua phòng thủ đối phương。（tỷ lệ bỏ qua đòn dự",
  "todoPanel#您当前的人物等级是您继续变强的瓶颈所在":
    "Cấp nhân vật hiện tại có thể tiếp tục tăng giới hạn",
  "todoPanel#武功增益":
    "Khi cấp nhân vật tăng cao, có thể đổi trang bị cao cấp hơn. Đồng thời có thể tu luyện võ công đến cảnh giới cao hơn.",
  "AfficheCanvas#0": "Nội dung thông báo",
  "IndividualNewsCanvas#0": "Nội dung thông tin",
});
var $t = [
  { x: 106, keys: ["exp", "monsters", "pve"] },
  { x: 286, keys: ["chanKhi", "boss"] },
  { x: 466, keys: ["tasks"] },
];
var height = 340;
var y = 240;
var St = Object.freeze({
  0: ["todoPanel#您的经脉尚未全通，建议尽快冲通", "todoPanel#冲穴增益"],
  1: ["todoPanel#您还有装备不是满星，建议凑齐", "todoPanel#满星增益"],
  2: ["todoPanel#您的坐骑不妨继续进阶", "todoPanel#坐骑增益"],
  3: ["todoPanel#您的暗器尚未到顶，建议提升", "todoPanel#暗器增益"],
  4: ["", "todoPanel#宝石增益"],
  5: ["todoPanel#您的护身符不妨进阶到顶且镶嵌舍利子", "todoPanel#护身符增益"],
  6: ["todoPanel#您的肉身境界未到圆满境界，建议提升", "todoPanel#肉身增益"],
  7: ["todoPanel#您的装备尚未刻满图腾战纹", "todoPanel#战纹增益"],
  8: ["todoPanel#您的装备所刻图腾战纹类型不够一致", "todoPanel#战纹增益2"],
  [-1]: ["todoPanel#您当前的人物等级是您继续变强的瓶颈所在", "todoPanel#武功增益"],
});
var Kt = "Trang bị chưa khảm đủ đá quý loại 5";
var K = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, -1]);
function Vt(al) {
  let am = LABELS[al] || "",
    index = am.indexOf("|");
  return index >= 0 ? am.slice(index + 1) : am;
}
function Rt(advice, am = 0) {
  let an = St[advice];
  if (!an) {
    let ao = K[((am % K.length) + K.length) % K.length];
    return ["", Vt(St[ao][1])];
  }
  return [advice === 4 ? Kt : LABELS[an[0]] || "", LABELS[an[1]] || ""];
}
var w = 565;
var height2 = 315;
function jt(al) {
  return String(al)
    .split(/<br\s*\/?>/i)
    .map((item) => item.replace(/<[^>]*>/g, "").trim())
    .filter((item) => item !== "");
}
var BenefitView = class {
  constructor(root, actions, news, now = () => performance.now()) {
    this.news = news || null;
    this.afficheRetry = new Retry(now);
    this.actions = actions;
    this.tab = "todo";
    this.timer = 0;
    this.tipTurn = -1;
    this.win = new Win(root, {
      className: "dl-benefit",
      title: LABELS["信息查询"],
      width: 610,
      height: 442,
      canvasSkin: LABELS3.canvasBtn,
      onOpen: () => {
        this.tipTurn++;
        actions.request();
        if (this.tab !== "todo") {
          this.show("todo");
        }
        clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), 1000);
      },
      onClose: () => {
        clearInterval(this.timer);
        this.timer = 0;
      },
    });
    let canvas = this.win.canvas;
    this.tabBar = m(a("div", "dl-abs dl-tabs"), 10, 2);
    this.panes = {};
    this.tabButtons = {};
    let aq = (av) => (actions.bus ? actions.bus.emit(av) : undefined);
    for (let [first, btn, third] of [
      ["todo", LABELS["每日收益"], null],
      ["notice", LABELS["全服公告"], null],
      ["news", LABELS["个人信息"], null],
      ["achieve", LABELS["个人成就"], () => aq("achieve:open")],
      ["title", LABELS["个人称号"], () => aq("title:open")],
    ]) {
      let tabElement = buildBtn("dl-tab", btn, LABELS3.tab, () =>
        third ? third() : this.show(first),
      );
      this.tabButtons[first] = tabElement;
      this.tabBar.append(tabElement);
    }
    canvas.append(this.tabBar);
    let parent = this.pane("todo"),
      viewport = m(a("div", "dl-abs dl-info-view"), 0, 3, 566, height);
    this.inner = a("div", "dl-info-inner");
    viewport.append(this.inner);
    this.inner.append(
      m(a("div", "dl-abs dl-info-strip"), 3, 2, 566, 25),
      buildAbs("dl-white", LABELS["变强推荐"], 6, 8, 580),
      (this.tipLine = buildAbs("dl-red", "", 6, 27, 580)),
      (this.tipText = m(a("div", "dl-abs dl-green dl-info-tip"), 26, 44, 520, 112)),
      m(a("div", "dl-abs dl-info-strip"), 2, 158, 566, 25),
      buildAbs("dl-white", LABELS["全天收益"], 6, 164),
    );
    this.values = {};
    let list = [
      LABELS["todoPanel#今日收益"],
      LABELS["todoPanel#今日收益2"],
      LABELS["todoPanel#今日收益5"],
    ];
    $t.forEach((item, index) => {
      let absElement = m(a("div", "dl-abs dl-white dl-plain dl-info-stat"), item.x - 100, 187, 110);
      for (let textContent of jt(list[index])) {
        absElement.append(a("div", "", textContent));
      }
      let absElement2 = m(a("div", "dl-abs dl-white dl-plain dl-info-stat"), item.x, 187, 110);
      for (let key of item.keys) {
        this.values[key] = a("div", "", "0");
        absElement2.append(this.values[key]);
      }
      this.inner.append(absElement, absElement2);
    });
    this.todo = m(a("div", "dl-abs dl-todo dl-plain"), 0, y, 566);
    this.inner.append(this.todo);
    parent.append(viewport);
    this.scroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: this.inner,
      x: 571,
      y: 3,
      height: height,
    });
    this.newsBoxes = {};
    for (let [first, name] of [
      ["notice", LABELS["AfficheCanvas#0"]],
      ["news", LABELS["IndividualNewsCanvas#0"]],
    ]) {
      let parent = this.pane(first),
        absElement = m(a("div", "dl-abs dl-news-view"), 6, 28, w, height2),
        newsInnerElement = a("div", "dl-news-inner dl-white");
      absElement.append(newsInnerElement);
      parent.append(
        buildAbs("dl-blue20", name, 270, 6),
        m(a("div", "dl-abs dl-info-line"), 3, 24, 583, 2),
        absElement,
      );
      let scroll = new Scroll({
        parent: parent,
        viewport: absElement,
        content: newsInnerElement,
        x: 570,
        y: 28,
        height: height2,
      });
      this.newsBoxes[first] = { view: absElement, inner: newsInnerElement, scroll: scroll };
    }
    this.show("todo");
  }
  pane(first) {
    let absElement = m(a("div", "dl-abs dl-info-pane hidden"), 10, 20, 590, 348);
    absElement.append(r(m(a("div", "dl-abs dl-info-box"), 0, 2, 590, 346), LABELS3.box));
    this.panes[first] = absElement;
    this.win.canvas.append(absElement);
    return absElement;
  }
  show(tab) {
    this.tab = tab;
    for (let [key, pane] of Object.entries(this.panes)) {
      pane.classList.toggle("hidden", key !== tab);
    }
    for (let [key, tabButton] of Object.entries(this.tabButtons)) {
      tabButton.classList.toggle("is-down", key === tab);
    }
    if (tab === "todo") {
      this.refit();
    } else {
      if (this.newsBoxes[tab]) {
        this.renderNews(tab);
        if (tab === "notice" && this.win.visible && this.actions.requestAffiche) {
          this.afficheRetry.ask();
          this.actions.requestAffiche();
        }
      }
    }
  }
  renderNews(tab) {
    let newsBox = this.newsBoxes[tab];
    if (!(!newsBox || !this.news)) {
      newsBox.inner.replaceChildren(
        ...this.news.lines(tab).map((line) => {
          let span = a("div", "dl-news-line");
          aj(span, line);
          return span;
        }),
      );
      newsBox.scroll.update(newsBox.inner.offsetHeight || newsBox.inner.scrollHeight || 0);
      newsBox.scroll.setOffset(newsBox.scroll.range);
    }
  }
  newsChanged(kind) {
    if (kind === "notice") {
      this.afficheRetry.answered();
    }
    if (this.win.visible && this.tab === kind) {
      this.renderNews(kind);
    }
  }
  tick() {
    if (
      this.afficheRetry.due() &&
      this.win.visible &&
      this.tab === "notice" &&
      this.actions.requestAffiche
    ) {
      this.actions.requestAffiche();
    }
  }
  refit() {
    let al = y + (this.todo.offsetHeight || 0) + 4;
    this.scroll.update(al, true);
  }
  update(al) {
    for (let key of Object.keys(this.values)) {
      this.values[key].textContent = String(Math.round(al[key] || 0));
    }
    let [textContent, textContent2] = Rt(al.advice, Math.max(0, this.tipTurn));
    this.tipLine.textContent = textContent;
    this.tipText.textContent = textContent2;
  }
  setTodo(todo) {
    let list = [];
    for (let an of todo) {
      an.rows.forEach((row, index) => {
        let aq = a("div", "dl-todo-row" + (an.wide ? " is-wide" : ""));
        aq.append(a("span", "dl-todo-head dl-green", index === 0 ? an.title : ""));
        let ar = a("span", "dl-todo-text dl-red" + (row.run ? " is-link" : ""), row.text);
        if (row.run) {
          ar.addEventListener("click", row.run);
        }
        aq.append(ar);
        list.push(aq);
      });
    }
    this.todo.replaceChildren(...list);
    if (this.win.visible && this.tab === "todo") {
      this.refit();
    }
  }
};
var LABELS2 = ["Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "CN"];
var ACTIVE = "active";
var ONLINE = "online";
var order = 40;
var order2 = 60;
var Ot = [];
var M = null;
function mn(al) {
  Ot.push(al);
  if (M) {
    M.addTab(al);
  }
}
function yn() {
  if (M) {
    M.win.close();
  }
}
function buildAbs2(al, day) {
  let an = day > 0 && al >= day,
    absElement = m(p(a("div", "dl-abs"), "barBg"), 38, 16),
    absElement2 = m(a("div", "dl-abs dl-bar"), 53, 19, 95, 11),
    barFillElement = p(a("div", "dl-bar-fill"), an ? "barFull" : "barRun", { fit: false });
  barFillElement.style.width = Math.round(95 * (day > 0 ? Math.min(al / day, 1) : 0)) + "px";
  absElement2.append(barFillElement);
  a6(absElement2, Math.min(al, day) + "/" + day);
  return [absElement, absElement2];
}
var ActivityView = class {
  constructor(root, actions, store, now) {
    this.actions = actions;
    this.store = store;
    this.now = now;
    this.tab = ACTIVE;
    this.timer = 0;
    this.askTab = "";
    this.retry = new Retry(now);
    this.win = new Win(root, {
      className: "dl-activity",
      title: "Hoạt động",
      width: 610,
      height: 441,
      canvasSkin: LABELS3.canvasBtn,
      onOpen: () => {
        this.request();
        this.timer = setInterval(() => this.tick(), 1000);
      },
      onClose: () => {
        actions.closed?.();
        clearInterval(this.timer);
        let tab = this.tabs.find((tab) => tab.key === this.tab);
        if (tab && tab.def && tab.def.hide) {
          tab.def.hide();
        }
      },
    });
    this.dots = new Map();
    this.tabs = [];
    this.tabButtons = {};
    this.panes = {};
    this.tabBar = m(a("div", "dl-abs dl-tabs"), 10, 2);
    this.win.canvas.append(this.tabBar);
    this.buildActive(this.addPane(ACTIVE, "Năng động", order, "activeBg"));
    this.buildOnline(this.addPane(ONLINE, "Phần thưởng đăng nhập và online", order2, "onlineBg"));
    for (let ap of Ot) {
      this.addTab(ap);
    }
    M = this;
    this.show(ACTIVE, false);
  }
  addPane(key, label, order, ao, def) {
    let button = buildBtn("dl-tab", label, LABELS3.tab, () => this.show(key)),
      cell = a("span", "dl-tab-cell"),
      dot = a("span", "dl-tab-dot" + (this.dots.get(key) ? "" : " hidden"));
    cell.append(button, dot);
    let pane = m(a("div", "dl-abs dl-pane hidden"), 10, 22);
    pane.dataset.tab = key;
    if (ao) {
      p(pane, ao);
    }
    let index = this.tabs.findIndex((tab) => tab.order > order);
    this.tabs.splice(index < 0 ? this.tabs.length : index, 0, {
      key: key,
      order: order,
      button: button,
      cell: cell,
      dot: dot,
      pane: pane,
      def: def,
    });
    this.tabBar.append(...this.tabs.map((tab) => tab.cell));
    this.tabButtons[key] = button;
    this.panes[key] = pane;
    this.win.canvas.append(pane);
    return pane;
  }
  addTab(def) {
    if (!(!def || !def.key || this.panes[def.key])) {
      def.build(this.addPane(def.key, def.label, def.order, null, def));
    }
  }
  hasTab(panel) {
    return !!this.panes[panel];
  }
  setTabDot(first, second) {
    this.dots.set(first, !!second);
    let tab = this.tabs.find((tab) => tab.key === first);
    if (tab) {
      tab.dot.classList.toggle("hidden", !second);
    }
  }
  open(panel) {
    if (!this.win.visible) {
      for (let tab of this.tabs) {
        if (tab.def && tab.def.reset) {
          tab.def.reset();
        }
      }
    }
    this.show(this.hasTab(panel) ? panel : ACTIVE, false);
    if (this.win.visible) {
      this.request();
    }
    this.win.open();
  }
  show(tab, am = true) {
    let tab2 = this.tabs.find((tab) => tab.key === this.tab);
    if (tab2 && tab2.def && tab2.def.hide && tab !== this.tab) {
      tab2.def.hide();
    }
    this.tab = tab;
    for (let tab2 of this.tabs) {
      tab2.pane.classList.toggle("hidden", tab2.key !== tab);
      tab2.button.classList.toggle("is-down", tab2.key === tab);
    }
    if (am && this.win.visible) {
      this.request();
    }
  }
  request() {
    let tab = this.tabs.find((tab) => tab.key === this.tab);
    if (tab && tab.def) {
      if (tab.def.request) {
        tab.def.request();
      }
    } else {
      this.askTab = this.tab;
      this.retry.ask();
      this.sendOwn();
    }
  }
  sendOwn() {
    if (this.tab === ACTIVE) {
      this.actions.requestActive();
    } else {
      this.actions.requestOnline();
    }
  }
  answered(role) {
    if (this.askTab === role) {
      this.askTab = "";
      this.retry.answered();
    }
  }
  buildActive(parent) {
    this.scoreText = buildAbs("dl-green dl-big", "Năng động hôm nay: 0", 15, 10, 205);
    let absElement = m(a("div", "dl-abs dl-stars"), 220, 10, 164, 20);
    this.starClip = m(a("div", "dl-abs dl-star-clip"), 0, 0, 0, 20);
    for (let index = 0; index < 10; index++) {
      absElement.append(m(p(a("div", "dl-abs"), "starOff"), index * 16, 0));
      this.starClip.append(m(p(a("div", "dl-abs"), "starOn"), index * 16, 0));
    }
    absElement.append(this.starClip);
    this.checkBtn = m(
      buildBtn("dl-abs dl-second", "Nhận", LABELS3.second, () => this.actions.check()),
      475,
      10,
    );
    let viewport = m(a("div", "dl-abs dl-tasks"), 6, 100, 297, 215);
    this.taskList = a("div", "dl-tasks-inner");
    viewport.append(this.taskList);
    this.taskScroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: this.taskList,
      x: 305,
      y: 102,
      height: 215,
    });
    this.vipFace = m(buildItem(reward, { slot: false }), 44, 35);
    this.vipFace.classList.add("dl-abs", "is-gray");
    this.weekMarks = m(a("div", "dl-abs"), 338, 58);
    parent.append(
      this.scoreText,
      absElement,
      this.checkBtn,
      this.vipFace,
      buildAbs("dl-yellow", "Mỗi ngày báo danh, nhận được Tpoint khóa!", 90, 48, 200),
      buildAbs("dl-gold dl-head dl-center", "Tên", 55, 80, 112),
      buildAbs("dl-gold dl-head dl-center", "Tiến độ", 162, 80, 109),
      buildAbs("dl-gold dl-head dl-center dl-head-tight", "Năng động 1 lần", 242, 80, 94),
      viewport,
      buildAbs("dl-green", "Cập nhật 0h mỗi tối!", 100, 322, 180),
      this.weekMarks,
      buildAbs("dl-red dl-chest-note", "Phần thưởng báo danh mỗi ngày: ", 336, 90, 250),
      buildAbs(
        "dl-red dl-lines dl-chest-note",
        "Mỗi ngày báo danh, mỗi thứ Hai nhận phần thưởng\nBáo danh càng nhiều, phần thưởng càng lớn. \nĐảm bảo trong túi bạn có hơn 1 ô trống, nếu không \nsẽ không thể nhận thưởng được!",
        336,
        110,
        252,
      ),
    );
    for (let index = 0; index < 7; index++) {
      parent.append(buildAbs("dl-white dl-center", LABELS2[index], 329 + index * 36, 40, 36));
    }
    this.chests = [];
    for (let index = 0; index < 4; index++) {
      let ar = index % 2,
        as = Math.floor(index / 2),
        face = m(a("div", "dl-abs dl-chest"), 343 + ar * 122, 191 + as * 75),
        need = buildAbs("dl-white dl-center dl-chest", "", 386 + ar * 122, 212 + as * 74, 60),
        btn = m(
          buildBtn("dl-abs dl-small dl-chest", "Nhận", LABELS3.small, () =>
            this.actions.chest(index + 1),
          ),
          346 + ar * 122,
          235 + as * 74,
        );
      btn.disabled = true;
      parent.append(
        face,
        buildAbs("dl-white dl-center dl-chest", "Năng động", 386 + ar * 122, 197 + as * 74, 60),
        need,
        btn,
      );
      this.chests.push({ face: face, need: need, btn: btn });
    }
  }
  updateActive(active) {
    this.answered(ACTIVE);
    if (!this.win.visible) {
      return;
    }
    this.scoreText.textContent = "Năng động hôm nay: " + active.score;
    this.starClip.style.width =
      Math.round(160 * Math.min(active.max > 0 ? active.score / active.max : 0, 1)) + "px";
    this.checkBtn.textContent = active.checked ? "Đã nhận" : "Nhận";
    this.checkBtn.disabled = active.checked;
    this.vipFace.classList.toggle("is-gray", !active.vip);
    let cardNodes = [];
    for (let index = 0; index < 7; index++) {
      if (active.week & (1 << index)) {
        cardNodes.push(m(p(a("div", "dl-abs dl-week-mark"), "weekMark"), index * 36, 0));
      }
    }
    u(this.weekMarks, cardNodes);
    u(
      this.taskList,
      active.tasks.map((task) => {
        let ap = a("div", "dl-task" + (task.done >= task.max ? " is-done" : ""));
        a6(ap, task.tip);
        ap.append(
          a("span", "dl-task-name", task.name),
          a("span", "dl-task-grade", task.done + "/" + task.max),
          a("span", "dl-task-score", String(task.score)),
        );
        return ap;
      }),
    );
    this.taskScroll.update(active.tasks.length * 20);
    active.chests.forEach((chest, index) => {
      let chest2 = this.chests[index];
      if (chest2) {
        u(chest2.face, [buildItem(chest.reward, { slot: false })]);
        chest2.need.textContent = "cần " + chest.need;
        chest2.btn.textContent = chest.state === VALUE_2 ? "Đã nhận" : "Nhận";
        chest2.btn.disabled = chest.state !== VALUE_1;
      }
    });
  }
  buildOnline(al) {
    this.tierList = m(a("div", "dl-abs"), 12, 31, 380);
    this.loginList = m(a("div", "dl-abs"), 12, 220, 380);
    this.loginDays = buildAbs("dl-white", "0 ngày", 482, 218, 100);
    this.boxWrap = m(a("div", "dl-abs dl-boxwrap hidden"), 407, 96, 180, 96);
    this.boxBtn = getBoxBtn(a("button", "dl-giftbox", "Quà tặng"), a2.giftBox);
    this.boxBtn.type = "button";
    this.boxBtn.setAttribute("aria-label", "Hộp quà online");
    this.boxClaimAt = 0;
    this.boxBtn.addEventListener("click", () => {
      this.boxBtn.blur();
      if (!this.boxBtn.disabled) {
        this.boxClaimAt = this.now();
        this.boxBtn.disabled = true;
        this.actions.box();
      }
    });
    this.boxText = buildAbs("dl-yellow", "", 60, 8, 120);
    this.pendingWrap = m(a("div", "dl-abs dl-pending hidden"), 60, 28, 120);
    this.boxWrap.append(this.boxBtn, this.boxText, this.pendingWrap);
    al.append(
      buildAbs("dl-orange dl-lead6", "Nhận thưởng online ngày:", 407, 10, 180),
      buildAbs(
        "dl-green dl-wrap dl-lead6",
        "Khi online đủ thời gian quy định phần thưởng sẽ tự động đưa vào túi, hãy sắp xếp để túi còn chỗ trống.",
        407,
        30,
        180,
      ),
      this.tierList,
      this.loginList,
      this.boxWrap,
      buildAbs("dl-green", "Tuần này đã online:", 434, 197, 150),
      this.loginDays,
      buildAbs("dl-orange", "Nhận thưởng online tuần:", 407, 255, 200),
      buildAbs(
        "dl-white dl-lines",
        "0:00 thứ 2 mỗi tuần sẽ tính lại;\nNếu có 1 ngày bị gián đoạn,\ntích lũy cũng sẽ được tính lại!",
        407,
        269,
        200,
      ),
    );
  }
  updateOnline(online) {
    this.answered(ONLINE);
    if (!this.win.visible) {
      return;
    }
    let am = Math.floor(online.seconds / 60);
    this.tierTexts = [];
    u(
      this.tierList,
      online.tiers.map((tier) => {
        let rowElement = a("div", "dl-row"),
          status = buildAbs("", "", 244, 11, 146);
        this.tierTexts.push({ status: status, tier: tier });
        rowElement.append(
          buildAbs("dl-white", "Hôm nay lên mạng " + tier.minutes + " phút", 0, 0, 190),
          buildAbs("dl-blue50", "Tiến độ", 0, 17, 60),
          ...buildAbs2(Math.min(am, tier.minutes), tier.minutes),
        );
        if (tier.rewards.length > 0) {
          rowElement.append(m(buildItem({ ...tier.rewards[0], count: 0 }), 198, 0));
        }
        rowElement.append(status);
        return rowElement;
      }),
    );
    u(
      this.loginList,
      online.logins.map((login) => {
        let rowElement = a("div", "dl-row");
        rowElement.append(
          buildAbs("dl-white", "Tuần này đăng nhập " + login.day + " ngày", 0, 0, 190),
          buildAbs("dl-blue50", "Tiến độ", 0, 17, 60),
          ...buildAbs2(Math.min(online.loginDays, login.day), login.day),
        );
        login.rewards.forEach((reward, index) =>
          rowElement.append(m(buildItem(reward), 198 + index * 40, 0)),
        );
        let absElement = m(
          buildBtn(
            "dl-abs dl-small",
            login.state === VALUE_2 ? "Đã nhận" : "Nhận",
            LABELS3.small,
            () => this.actions.login(login.day),
          ),
          330,
          7,
        );
        absElement.disabled = login.state === VALUE_2 || online.loginDays < login.day;
        rowElement.append(absElement);
        return rowElement;
      }),
    );
    this.loginDays.textContent = online.loginDays + " ngày";
    this.tick();
  }
  updateBox() {
    let pending = this.store.pending,
      am = this.store.boxLeft(this.now()) >= 0;
    this.boxClaimAt = 0;
    this.boxWrap.classList.toggle("hidden", !am && pending.length === 0);
    this.boxBtn.classList.toggle("hidden", !am);
    this.boxText.classList.toggle("hidden", !am);
    this.pendingWrap.classList.toggle("hidden", pending.length === 0);
    let cardNodes = [a("div", "dl-orange", "Quà chưa nhận:")];
    for (let reward of pending.slice(0, 3)) {
      let node = buildItem(reward);
      node.classList.add("dl-clickable");
      node.addEventListener("click", () => this.actions.pending(reward.id));
      a5(node);
      cardNodes.push(node);
    }
    u(this.pendingWrap, cardNodes);
    this.tick();
  }
  tick() {
    if (!this.win.visible) {
      return;
    }
    let tab = this.tabs.find((tab) => tab.key === this.tab);
    if (tab && tab.def) {
      if (tab.def.tick) {
        tab.def.tick();
      }
      return;
    }
    if (this.retry.due()) {
      if (this.askTab === this.tab) {
        this.sendOwn();
      } else {
        this.answered(this.askTab);
      }
    }
    let now = this.now(),
      an = this.store.boxLeft(now);
    this.boxText.textContent = an > 0 ? Math.floor(an / 60) + " phút " + (an % 60) + " giây" : "";
    let ao = this.boxClaimAt > 0 && now - this.boxClaimAt < 3000;
    this.boxBtn.disabled = an !== 0 || ao;
    this.boxBtn.classList.toggle("is-ready", an === 0);
    this.boxBtn.classList.toggle("is-wait", an > 0);
    let online = this.store.online;
    if (!online || !this.tierTexts) {
      return;
    }
    let aq = Math.max(0, Math.floor((now - this.store.onlineAt) / 1000));
    for (let { status, tier } of this.tierTexts) {
      let au = tier.minutes * 60;
      if (online.seconds >= au) {
        status.className = "dl-abs dl-green";
        status.textContent = "【Đã tự động phát thưởng】";
      } else {
        status.className = "dl-abs dl-red";
        status.textContent =
          "【Thời gian còn: " + Math.max(0, au - online.seconds - aq) + " giây】";
      }
    }
  }
};
export { ActivityView, BenefitView, LABELS, Rt, mn, yn };
