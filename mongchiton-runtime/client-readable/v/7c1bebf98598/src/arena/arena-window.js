import {
  a as f,
  b as g,
  d as h,
  e as getTextContent,
  f as buildWin,
  h as k,
  i as LABELS,
} from "./arena-window-frame.js";
import { a as m } from "./match-viewer-labels.js";
import { a as Frame } from "./ranking-equipment.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { i as p, s as buildMwBack, v as s } from "../ui-kit/window-placement.js";
import { s as LABELS2, t as getSrc } from "../ui-kit/art-cache.js";
import { x as getSrc2 } from "../core/environment.js";
var VALUE_15000 = 15000,
  VALUE_38 = 38,
  VALUE_46 = 46,
  VALUE_56 = 56,
  NUMBERS = { 1: 0, 2: 0 },
  set = new Set(),
  now = 0,
  G = false,
  VALUE_0_4 = 0.4,
  VALUE_0_75 = 0.75,
  VALUE_3 = 3;
function buildTiny(x) {
  let S = x.el,
    parentElement = S.parentElement,
    a1 =
      parentElement && parentElement.offsetWidth
        ? parentElement.getBoundingClientRect().width / parentElement.offsetWidth
        : 0;
  if (!a1) {
    return;
  }
  let clientHeight = document.documentElement.clientHeight,
    a3 = () => {
      S.style.transform = "";
      S.style.left = "";
      S.style.top = "";
      return S.getBoundingClientRect();
    },
    a4 = (af) => {
      let max = -1 / 0;
      for (let ah of parentElement.querySelectorAll("button, .mk-nut, .mk-the")) {
        let rect = ah.getBoundingClientRect();
        if (
          rect.width > 4 &&
          !S.contains(ah) &&
          ah !== S &&
          rect.left < af.right &&
          rect.right > af.left &&
          rect.bottom <= af.bottom - 4
        ) {
          max = Math.max(max, rect.bottom);
        }
      }
      return max;
    },
    a5 = a3();
  S.classList.remove("is-tiny");
  a5 = a3();
  let a6 = (clientHeight - VALUE_3 - a5.top) / a5.height;
  if (a6 < VALUE_0_75) {
    S.classList.add("is-tiny");
    a5 = a3();
    a6 = (clientHeight - VALUE_3 - a5.top) / a5.height;
  }
  let max = -1 / 0,
    left = 1 / 0,
    rects = [];
  for (let af of document.querySelectorAll(".mkh-nut")) {
    let rect = af.getBoundingClientRect();
    if (rect.width && !parentElement.contains(af) && rect.top < a5.bottom && rect.bottom > a5.top) {
      rects.push(rect);
      if (rect.right <= a5.left + 1) {
        max = Math.max(max, rect.right);
      }
    }
  }
  for (let rect of rects) {
    if (rect.left >= max && rect.left < left && rect.right > a5.left) {
      left = rect.left;
    }
  }
  let max2 = Math.min(1, a6),
    ab = 0;
  if (left < 1 / 0 && a5.right > left - VALUE_3) {
    let ai = (left - VALUE_3 - Math.max(max, 0) - VALUE_3) / a5.width;
    if (ai >= 0.7) {
      max2 = Math.min(max2, ai);
      ab = (left - VALUE_3 - a5.width * max2 - a5.left) / a1;
    }
  }
  max2 = Math.max(max2, VALUE_0_4);
  let float = parseFloat(getComputedStyle(S).transform.split("(")[1]) || 1,
    top = a5.top;
  S.style.transform = "scale(" + float * max2 + ")";
  if (ab) {
    S.style.left = "calc(" + getComputedStyle(S).left + " + " + ab + "px)";
  }
  let ae = top + a5.height * max2 - (clientHeight - VALUE_3);
  if (ae > 0) {
    let aj = Math.min(ae, Math.max(0, top - (a4(a5) + 1)));
    S.style.top = "calc(" + getComputedStyle(S).top + " - " + aj / a1 + "px)";
  }
}
function buildTop(x) {
  if (!x.el.isConnected) {
    return;
  }
  if (!x.win) {
    buildTiny(x);
    return;
  }
  let rect = x.win.getBoundingClientRect(),
    S = x.win.offsetHeight ? rect.height / x.win.offsetHeight : 1,
    clientHeight = document.documentElement.clientHeight,
    a1 = rect.bottom + VALUE_38 * S <= clientHeight - VALUE_56 * S,
    a2 = rect.top - VALUE_46 * S >= 0;
  x.el.classList.toggle("is-top", !a1 && a2);
  x.el.style.top =
    !a1 && !a2
      ? Math.max(
          0,
          x.win.offsetHeight - VALUE_38 - 8 - (rect.bottom + VALUE_38 * S - clientHeight) / S,
        ) + "px"
      : "";
}
function emitWatchAskCounts(x, isIntersecting) {
  window.clearInterval(x.timer);
  x.timer = 0;
  if (!isIntersecting) {
    return;
  }
  let emitWatchAskCounts = () => {
    buildTop(x);
    x.draw();
    let now2 = Date.now();
    if (now2 - now >= VALUE_15000 / 3) {
      now = now2;
      x.bus.emit("watch:ask-counts");
    }
  };
  emitWatchAskCounts();
  if (!x.win) {
    window.setTimeout(() => buildTop(x), 700);
  }
  x.timer = window.setInterval(emitWatchAskCounts, VALUE_15000);
}
var intersectionObserver =
    typeof IntersectionObserver == "function"
      ? new IntersectionObserver((x) => {
          for (let y of x) {
            let S = map.get(y.target);
            if (S) {
              emitWatchAskCounts(S, y.isIntersecting);
            }
          }
        })
      : null,
  map = new Map();
function getWatchTab(x) {
  let y = (a7, className, textContent) => {
      let element = document.createElement(a7);
      element.className = className;
      if (textContent) {
        element.textContent = textContent;
      }
      return element;
    },
    S = y("button", "wt-tab " + (x.mobile ? "is-m is-m-" + x.mobile : "is-pc"));
  S.type = "button";
  let a0 = y("u", "", "0"),
    onElement = y("span", "wt-on");
  onElement.append(y("em", "wt-dot"), a0, "\x20" + m.countLabel);
  let a2 = y("i", "");
  a2.append(onElement, y("span", "wt-offt", m.tabNone));
  let txElement = y("span", "wt-tx");
  txElement.append(y("b", "", m.open), a2);
  let inElement = y("span", "wt-in");
  inElement.append(y("span", "wt-ic"), txElement, y("span", "wt-ch", "»"));
  let ringElement = y("span", "wt-ring");
  ringElement.append(inElement);
  S.append(ringElement);
  S.addEventListener("click", () => x.onBam());
  let record = {
    el: S,
    win: x.win,
    bus: x.bus,
    timer: 0,
    draw() {
      let a7 = NUMBERS[x.kind()] || 0;
      S.classList.toggle("is-off", a7 <= 0);
      a0.textContent = String(a7);
      S.setAttribute(
        "aria-label",
        a7 > 0 ? m.open + ":\x20" + m.count(a7) : m.open + ":\x20" + m.tabNone,
      );
    },
  };
  record.draw();
  if (
    x.bus &&
    (set.add(record),
    x.bus.on("watch:counts", (payload) => {
      Object.assign(NUMBERS, payload);
      record.draw();
    }),
    intersectionObserver && (map.set(S, record), intersectionObserver.observe(S)),
    !G)
  ) {
    G = true;
    let a7 = () => window.requestAnimationFrame(() => set.forEach(buildTop));
    document.addEventListener("pointerup", a7, true);
    window.addEventListener("resize", a7);
  }
  return record;
}
var VALUE_0 = 0,
  VALUE_1 = 1,
  RES_UI_KUA_FU_HELP_BG_JPG = "/res/ui/kuaFuHelpBg.jpg",
  UI_PAIHANG_PH11 = "ui.paihang.ph11",
  item =
    "<font color='$0'>Top 10 nhận 2 Thông Tím mỗi ngày, gửi qua thư khi chốt bảng.<br>Hạng hiện tại: <font color = '$1'>$2 </font>Thông Tím mỗi ngày:<font color = '$3'>[$4 quả]</font>",
  item2 =
    "Khi hoạt động kết thúc, ai đang giữ Hiên Viên Thần Kiếm sẽ thành Thiên Hạ Đệ Nhất của chiến trường, nhận ngay danh hiệu Đệ Nhất tới hết phiên sau. Bảng xếp hạng chốt ngay khi phiên kết thúc; người có hạng nhận Lệnh Bài Vinh Dự theo hạng, gửi qua thư lúc 00:00 mỗi ngày.",
  textContent = "Lệnh Bài Vinh Dự mỗi ngày (gửi qua thư):",
  BtnView = class {
    constructor(x, S, api) {
      this.t = S;
      this.api = api;
      this.page = 1;
      this.pages = 1;
      this.picked = 0;
      this.tab = 1;
      let { win, body } = buildWin("panel-btn", "ar-conquer", S("#征服"), () => this.close());
      this.win = win;
      let tabsElement = f("div", "ar-tabs");
      this.tabHoaSon = g("ar-tab", S("#跨服论剑天下第一"), () => this.showTab(0));
      this.tab3v3 = g("ar-tab is-active", S("#3V3跨服竞技场"), () => this.showTab(1, true));
      tabsElement.append(this.tabHoaSon, this.tab3v3);
      let a4 = (this.jj = f("div", "ar-jj"));
      this.list = f("div", "ar-jj-list");
      this.pageLabel = h(f("div", "ar-label ar-plain", "1/1"), 392, 241);
      this.rule2 = h(f("div", "ar-label ar-jj-rule2"), 227, 305);
      let labelElement = h(f("div", "ar-label ar-jj-rule1"), 227, 269);
      k(labelElement, S("JingjiChangPanel#论剑声望可用于声望商城购物，每周一7:00清空，请勿囤积"));
      this.frame = new Frame(() => api.items());
      this.titleImg = h(f("img", "ar-jj-title hidden"), 55, 22);
      this.titleImg.alt = "";
      this.titleImg.draggable = false;
      this.titleImg.src = getSrc(LABELS2.SCENE, UI_PAIHANG_PH11);
      this.offline = h(f("div", "ar-label ar-jj-off hidden", S("#玩家不在线")), 68, 55);
      this.likeText = h(f("div", "ar-label ar-plain ar-jj-count", "0"), 99, 275);
      this.dislikeText = h(f("div", "ar-label ar-plain ar-jj-count", "0"), 181, 275);
      a4.append(
        ...this.frame.nodes,
        this.titleImg,
        this.offline,
        h(f("div", "ar-label ar-orange ar-jj-likes", S("#被崇拜次数:　　　被鄙视次数:")), 19, 275),
        this.likeText,
        this.dislikeText,
        h(
          g("ar-btn", S("#崇拜一下"), () => this.vote(VALUE_1)),
          23,
          306,
        ),
        h(
          g("ar-btn", S("#鄙视一下"), () => this.vote(VALUE_0)),
          126,
          306,
        ),
        h(f("div", "ar-label", S("#排名")), 250, 6),
        h(f("div", "ar-label ar-jj-h2", S("#姓名")), 326, 6),
        h(f("div", "ar-label", S("#本周曾获论剑声望本周曾获论剑声望")), 466, 6),
        this.list,
        h(
          g("ar-small", S("#首页"), () => this.go(1)),
          328,
          241,
        ),
        h(
          g("ar-page-prev", "", () => this.go(this.page - 1)),
          370,
          241,
        ),
        this.pageLabel,
        h(
          g("ar-page-next", "", () => this.go(this.page + 1)),
          429,
          241,
        ),
        h(
          g("ar-small", S("#尾页"), () => this.go(this.pages)),
          456,
          241,
        ),
        labelElement,
        this.rule2,
      );
      let parent = (this.hs = f("div", "ar-hs hidden")),
        a7 = (this.hsInfo = h(f("div", "ar-label ar-hs-info"), 5, 223));
      k(a7, S("KuafuLunjianCanvas#所属区服角色名"));
      let labelElement2 = h(f("div", "ar-label ar-green ar-hs-award"), 150, 269);
      k(labelElement2, item2);
      let hsFirstElement = h(f("img", "ar-hs-first"), 15, 17);
      hsFirstElement.alt = "";
      hsFirstElement.draggable = false;
      hsFirstElement.src = getSrc(LABELS2.SCENE, "ui.paihang.ph13");
      this.hsFrame = new Frame(() => api.items());
      this.hsFigure = this.hsFrame.nodes[0];
      this.hsFigure.classList.add("ar-hs-figure");
      this.hsOffline = h(f("div", "ar-label ar-hs-off hidden", S("#玩家不在线")), 27, 55);
      this.hsPicked = 0;
      let viewport = h(f("div", "ar-hs-list"), 150, 27),
        hsRowsElement = f("div", "ar-hs-rows");
      viewport.append(hsRowsElement);
      this.hsRows = hsRowsElement;
      this.hsStatus = h(f("div", "ar-label ar-purple50 ar-hs-status"), 150, 319);
      parent.append(
        this.hsFigure,
        this.hsOffline,
        hsFirstElement,
        h(f("div", "ar-label ar-blue50 ar-hs-head", S("KuafuLunjianCanvas#战场")), 153, 5),
        viewport,
        a7,
        h(f("div", "ar-label ar-green", S("#胜率每周一0:00准时清空")), 5, 317),
        labelElement2,
        this.hsStatus,
      );
      this.hsScroll = new Scroll({
        parent: parent,
        viewport: viewport,
        content: hsRowsElement,
        x: 565,
        y: 27,
        height: 240,
      });
      let buildCqFoot = (mark, af, ag) => {
          mark.classList.add("ar-cq-foot");
          return h(mark, af + 10, ag + 22);
        },
        labelElement3 = h(
          f(
            "div",
            "ar-label ar-orange ar-hs-top hidden",
            S("#等级级以上，每周一：分可参与跨服论剑活动"),
          ),
          283,
          -1,
        );
      this.footHs = [
        labelElement3,
        buildCqFoot(
          g("ar-btn hidden", S("#跨服论剑规则查询"), () => this.rules.open()),
          10,
          353,
        ),
        buildCqFoot(
          g("ar-btn hidden", S("#传入跨服论剑台"), () => api.lunjian()),
          206,
          353,
        ),
        buildCqFoot(
          g("ar-btn hidden", S("#跨服包裹与收益取回"), () => api.bag()),
          331,
          353,
        ),
        buildCqFoot(
          g("ar-btn hidden", S("#声望商店购物"), () => api.shop()),
          466,
          353,
        ),
      ];
      this.foot3v3 = [
        h(f("div", "ar-label ar-orange ar-jj-gio", S("#LienDauGio")), 283, -1),
        buildCqFoot(f("div", "ar-label ar-red", S("#Reset6h")), 0, 356),
        buildCqFoot(
          g("ar-btn", S("#开始竞技"), () => api.start()),
          253,
          353,
        ),
        buildCqFoot(
          g("ar-btn", S("#跨服包裹与收益取回"), () => api.bag()),
          325,
          353,
        ),
        buildCqFoot(
          g("ar-btn", S("#声望商店购物"), () => api.shop()),
          467,
          353,
        ),
      ];
      body.append(tabsElement, a4, parent, ...this.footHs, ...this.foot3v3);
      x.append(win);
      this.watchTab = getWatchTab({
        bus: api.bus,
        kind: () => (this.tab === 0 ? 2 : 1),
        onBam: () => api.watch && api.watch(this.tab === 0 ? 2 : 1),
        win: win,
      });
      win.append(this.watchTab.el);
      this.rules = new Rules(x);
      this.setMyRank(false, 0);
    }
    get visible() {
      return !this.win.classList.contains("hidden");
    }
    open() {
      this.win.classList.remove("hidden");
      p(this.win);
      this.showTab(1, true);
    }
    showTab(tab, y = false) {
      this.tab = tab;
      if (this.watchTab) {
        this.watchTab.draw();
      }
      let S = tab === 0;
      this.tabHoaSon.classList.toggle("is-active", S);
      this.tab3v3.classList.toggle("is-active", !S);
      this.jj.classList.toggle("hidden", S);
      this.hs.classList.toggle("hidden", !S);
      for (let footH of this.footHs) {
        footH.classList.toggle("hidden", !S);
      }
      for (let a1 of this.foot3v3) {
        a1.classList.toggle("hidden", S);
      }
      if (S) {
        this.frame.hideTip();
        if (this.api.hsShow) {
          this.api.hsShow();
        }
      } else {
        if (y) {
          this.refresh();
        }
      }
    }
    refresh() {
      this.page = 1;
      this.picked = 0;
      this.api.page(1);
      this.api.open();
    }
    close() {
      this.win.classList.add("hidden");
      this.frame.hideTip();
      this.rules.close();
    }
    toggle() {
      if (this.visible && !buildMwBack(this.win)) {
        this.close();
      } else {
        this.open();
      }
    }
    go(x) {
      this.page = Math.max(1, Math.min(x, this.pages));
      this.api.page(this.page);
    }
    setRank(rank) {
      this.pages = Math.max(1, rank.pages);
      this.list.replaceChildren();
      this.rows = [];
      for (let row of rank.rows) {
        let S = row.rank === 1 ? " ar-green" : row.rank === 2 || row.rank === 3 ? " ar-blue" : "",
          a0 = f("div", "ar-jj-row" + S);
        a0.append(
          f("span", "ar-jj-c1", String(row.rank)),
          f("span", "ar-jj-c2", getTextContent(row.name)),
          f("span", "ar-jj-c3", String(row.score)),
        );
        a0.addEventListener("click", () => this.pick(row.id));
        a0.dataset.id = String(row.id);
        this.list.append(a0);
      }
      this.pageLabel.textContent = this.page + "/" + this.pages;
      if (rank.rows.length === 0) {
        this.api.notice(this.t("#暂无数据"));
        this.clearDetail(false);
        this.picked = 0;
        return;
      }
      this.pick(rank.rows[0].id);
    }
    pick(picked) {
      this.picked = picked;
      for (let y of this.list.children) {
        y.classList.toggle("is-picked", y.dataset.id === String(picked));
      }
      this.clearDetail(false);
      this.api.player(picked);
    }
    clearDetail(x) {
      this.frame.clear();
      this.titleImg.classList.add("hidden");
      this.likeText.textContent = "0";
      this.dislikeText.textContent = "0";
      this.offline.classList.toggle("hidden", !x);
    }
    onPlayer(payload) {
      if (this.tab === 0 && this.visible && payload.id === this.hsPicked) {
        this.hsFrame.clear();
        this.hsOffline.classList.toggle("hidden", !!payload.online);
        return;
      }
      if (!(payload.id !== this.picked || !this.visible)) {
        this.frame.clear();
        this.titleImg.classList.add("hidden");
        this.offline.classList.toggle("hidden", !!payload.online);
        this.likeText.textContent = String(payload.like);
        this.dislikeText.textContent = String(payload.dislike);
      }
    }
    onEquip(x) {
      if (this.tab === 0 && this.visible && x.id === this.hsPicked) {
        this.hsFrame.set(x);
        return;
      }
      if (x.id === this.picked && this.visible) {
        this.frame.set(x);
        this.titleImg.classList.toggle("hidden", this.page !== 1);
      }
    }
    onVote(payload) {
      if (payload.id === this.picked) {
        this.likeText.textContent = String(payload.like);
        this.dislikeText.textContent = String(payload.dislike);
      }
    }
    vote(x) {
      if (this.picked !== 0) {
        this.api.vote(this.picked, x);
      }
    }
    setHsRank(hsRank) {
      let y = this.t;
      this.hsRows.replaceChildren();
      this.hsPicked = 0;
      this.hsFrame.clear();
      this.hsOffline.classList.add("hidden");
      for (let row of hsRank.rows) {
        let hsRowElement = f("div", "ar-hs-row");
        hsRowElement.append(
          f("span", "ar-hs-c1", String(row.line)),
          f("span", "ar-hs-c2", getTextContent(row.name)),
          f("span", "ar-hs-c3", row.server),
          f("span", "ar-hs-c4", String(row.level)),
          f("span", "ar-hs-c5", row.rate),
          f("span", "ar-hs-c6", String(row.score)),
        );
        hsRowElement.addEventListener("click", () => {
          for (let a2 of this.hsRows.children) {
            a2.classList.toggle("is-picked", a2 === hsRowElement);
          }
          this.hsPicked = row.id;
          this.hsFrame.clear();
          this.hsOffline.classList.add("hidden");
          this.api.player(row.id);
          this.hsInfo.replaceChildren();
          let buildBlue50 = (a3, rate) => {
            this.hsInfo.append(f("span", "", y(a3)), f("span", "ar-blue50", rate));
          };
          buildBlue50("#所属区服：", row.server);
          this.hsInfo.append(
            f("br"),
            f("span", "", y("#角色名：")),
            f("br"),
            f("span", "ar-blue50", getTextContent(row.name)),
            f("br"),
          );
          buildBlue50("#角色等级：", String(row.level));
          this.hsInfo.append(f("br"));
          buildBlue50("#胜率：", row.rate);
        });
        this.hsRows.append(hsRowElement);
      }
      k(this.hsInfo, y("KuafuLunjianCanvas#所属区服角色名"));
      this.hsScroll.update(hsRank.rows.length * 20, false);
    }
    setHsStatus(hsStatus) {
      let y = this.t;
      this.hsStatus.replaceChildren(
        f("span", "", y("#您的上榜状态：")),
        f(
          "span",
          hsStatus.onRank ? "ar-green" : "ar-red",
          y(hsStatus.onRank ? "#【已上榜】" : "#【未上榜】"),
        ),
        f("span", "", textContent),
        f("span", hsStatus.count > 0 ? "ar-green" : "ar-red", "[" + hsStatus.count + "]"),
      );
    }
    openHoaSon() {
      this.win.classList.remove("hidden");
      p(this.win);
      this.showTab(0);
    }
    setMyRank(onRank, count) {
      let S = this.t(onRank ? "#【已上榜】" : "#【未上榜】");
      k(this.rule2, item, [LABELS.GREEN, LABELS.PURPLE50, S, LABELS.PURPLE50, count]);
    }
  },
  Rules = class {
    constructor(x) {
      this.win = f("div", "ar-hs-rules hidden");
      let img = h(f("img", "ar-hs-rules-img"), 9, 12);
      img.alt = "";
      img.draggable = false;
      this.img = img;
      let closeElement = g("ar-close ar-hs-rules-close", "", () => this.close());
      closeElement.setAttribute("aria-label", "Đóng");
      this.win.append(img, closeElement);
      x.append(this.win);
    }
    get visible() {
      return !this.win.classList.contains("hidden");
    }
    open() {
      if (!this.img.getAttribute("src")) {
        this.img.src = getSrc2(RES_UI_KUA_FU_HELP_BG_JPG);
      }
      this.win.classList.remove("hidden");
      p(this.win);
      s(this.win);
    }
    close() {
      this.win.classList.add("hidden");
    }
  };
export {
  getWatchTab as a,
  UI_PAIHANG_PH11 as b,
  item as c,
  item2 as d,
  textContent as e,
  BtnView as f,
};
