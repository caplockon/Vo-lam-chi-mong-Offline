import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  E as buildMuc,
  F as buildNut,
  ea as getArea,
  p as r,
  q as s,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { i as TEAM_1, j as STATE_1, k as STATE_2, l as MINE_0, m as MINE_1 } from "../arena-hud.js";
import "../../rendering/texture-atlas.js";
import "../../rendering/webgl-renderer.js";
import {
  a as getWatchTab,
  b as UI_PAIHANG_PH11,
  c as item,
  f as BtnView2,
} from "../arena-window.js";
import { e as getTextContent, h as a7 } from "../arena-window-frame.js";
import "../match-viewer-labels.js";
import { a as Frame } from "../ranking-equipment.js";
import "../../character/titles.js";
import "../../items/worn-equipment.js";
import "../../rendering/avatar-figure.js";
import "../../rendering/avatar-parts.js";
import "../../character/attribute-details.js";
import "../../rendering/canvas-image.js";
import "../../rendering/walk-grid.js";
import "../../activities/activity-readers.js";
import "../../activities/activity-packets.js";
import "../../rewards/welfare-art.js";
import "../../ui-kit/dom-helpers.js";
import "../../items/item-actions.js";
import "../../items/item-store.js";
import "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../chat/gm-badge.js";
import "../../ui-kit/rich-text.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../hud/hud-frame.js";
import "../../core/data-fetch.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../login/character-creation.js";
import { e as a9 } from "../../character/avatar-head-url.js";
import "../../ui-kit/touch-mode.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import { s as LABELS3, t as getSrc } from "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
var LABELS = {
  vang: "#f4ed8a",
  cam: "#ffba2f",
  ngoc: "#73eebb",
  xanh: "#38ff26",
  lam: "#5ca8ff",
  do: "#ff3a3a",
  trang: "#ffffff",
};
function buildI(list, ad, x, y, w, h) {
  let ai = s(r("div", "mld-i mld-i-" + ad), { x: x, y: y, w: w, h: h });
  list.append(ai);
  return ai;
}
function buildT(list, textContent, ae, x, y, w, h) {
  let aj = s(r("div", "mld-t " + (ae || ""), textContent), { x: x, y: y, w: w, h: h });
  list.append(aj);
  return aj;
}
var D = (first) =>
  String(first || "")
    .replace(/[\s　]+/g, "\x20")
    .trim();
function buildClose(vao, x, y, af) {
  let closeElement = buildAn(getBuff(r("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  s(closeElement, { x: x, y: y, w: 80, h: 80 });
  closeElement.addEventListener("click", af);
  vao.append(closeElement);
  return closeElement;
}
function getW(ac, ad) {
  let win = getWin({
    ...ac,
    onDong: () => {
      win.el.classList.remove("hidden");
      ad.close();
    },
  });
  return win;
}
var gt = (() => {
  let record = {};
  for (let index = 0; index < 6; index++) {
    record[1 + index] = [115, 154 + 72 * index];
    record[7 + index] = [440, 154 + 72 * index];
  }
  record[13] = [278, 514];
  record[14] = [206, 514];
  record[16] = [350, 514];
  return record;
})();
var conquerWindow = class extends BtnView2 {
  constructor(ac, ad, ae) {
    super(ac, ad, ae);
    this.pcWin = this.win;
    let vao = (this.w = getW(
      { tieuDe: ad("#征服"), x: 86, y: 51, w: 1108, h: 625, tieuDeW: 385, ten: "mld-cq" },
      this,
    )).el;
    this.the = getThe({
      ds: [ad("#跨服论剑天下第一"), ad("#3V3跨服竞技场")],
      x: 459,
      y: 84,
      chon: 1,
      vao: vao,
      onChon: (as) => {
        if (as === 0) {
          this.the.datChon(1);
          this.showTab(0);
        }
      },
    });
    buildBang({ x: 96, y: 132, w: 1088, h: 500, vao: vao });
    this.watchTabM = getWatchTab({
      bus: ae.bus,
      kind: () => 1,
      onBam: () => ae.watch && ae.watch(1),
      mobile: "ld",
    });
    vao.append(this.watchTabM.el);
    buildT(vao, ad("#LienDauGio"), "mld-cam mld-cq-gio", 832, 84, 310);
    buildI(vao, "cq-nen", 104, 142, 1068, 514);
    let frame = new Frame(() => ae.items()),
      [first, second, third] = frame.nodes;
    first.classList.add("mld-cq-hinh");
    second.classList.add("mld-cq-tb");
    for (let [first, second] of frame.views) {
      let av = gt[first];
      if (av) {
        second.root.classList.add("mld-o");
        second.root.style.left = av[0] + "px";
        second.root.style.top = av[1] + "px";
      }
    }
    third.classList.add("mld-o");
    second.append(third);
    this.frame = frame;
    let ak = (this.titleImg = s(r("img", "mld-cq-danh-hieu hidden"), {
      x: 207,
      y: 170,
      w: 200,
      h: 35,
    }));
    ak.alt = "";
    ak.draggable = false;
    ak.src = getSrc(LABELS3.SCENE, UI_PAIHANG_PH11);
    this.offline = buildT(vao, ad("#玩家不在线"), "mld-giua hidden", 182, 300, 250, 27);
    let [first2, second2] = String(ad("#被崇拜次数:　　　被鄙视次数:")).split(/　+/),
      camElement = buildT(vao, "", "mld-cam mld-giua", 166, 579, 141, 27),
      camElement2 = buildT(vao, "", "mld-cam mld-giua", 312, 579, 130, 27);
    this.likeText = r("span", "mld-vang", "0");
    this.dislikeText = r("span", "mld-vang", "0");
    camElement.append(D(first2) + "\x20", this.likeText);
    camElement2.append(D(second2) + "\x20", this.dislikeText);
    vao.append(first, second, ak);
    buildNut({
      chu: D(ad("#崇拜一下")),
      kieu: "nho",
      x: 172,
      y: 611,
      w: 130,
      h: 40,
      khe: { x: 10 },
      onBam: () => this.vote(1),
      vao: vao,
    });
    buildNut({
      chu: D(ad("#鄙视一下")),
      kieu: "nho",
      x: 312,
      y: 611,
      w: 130,
      h: 40,
      khe: { x: 10 },
      onBam: () => this.vote(0),
      vao: vao,
    });
    buildT(vao, ad("#排名"), "mld-ngoc mld-giua", 547, 156.5, 96, 27);
    buildT(vao, ad("#姓名"), "mld-ngoc mld-giua", 663, 156.5, 270, 27);
    buildT(vao, ad("#本周曾获论剑声望本周曾获论剑声望"), "mld-ngoc mld-giua", 943, 156.5, 211, 27);
    this.rows = [];
    this.ds = getArea({
      x: 537,
      y: 190,
      w: 650,
      h: 235,
      dongCao: 43,
      khe: 5,
      kieu: "tron",
      vao: vao,
      veDong: (aw, ax, list) => {
        list.classList.add("mld-cq-dong");
        buildT(list, String(aw.rank), "mld-so mld-giua", 16, 10.5, 100, 22);
        buildT(list, getTextContent(aw.name), "mld-giua mld-cat", 116, 8, 290, 27);
        buildT(list, String(aw.score), "mld-giua", 406, 8, 200, 27);
      },
      onChon: (aw) => this.pick(aw.id),
    });
    let buildI2 = (aw, x, ay, az) => {
      let buff = getBuff(buildAn(r("button", "mld-i mld-i-" + aw + " mld-nut-trang")), 17.5, 35, {
        x: 15,
      });
      buff.type = "button";
      buff.setAttribute("aria-label", ay);
      s(buff, { x: x, y: 445, w: 17.5, h: 35 });
      buff.addEventListener("click", () => this.go(this.page + az));
      vao.append(buff);
    };
    buildI2("trang-truoc", 775, "Trang trước", -1);
    vao.append(s(r("div", "mld-o-trang"), { x: 807.5, y: 447.5, w: 80, h: 30 }));
    this.pageLabel = buildT(vao, "1/1", "mld-so mld-ngoc mld-giua", 807.5, 451.5, 80, 22);
    buildI2("trang-sau", 902.5, "Trang sau", 1);
    let cqLoiElement = s(r("div", "mld-cq-loi"), { x: 553, y: 488, w: 589, h: 112 }),
      ar = r("div", "");
    a7(ar, ad("JingjiChangPanel#论剑声望可用于声望商城购物，每周一7:00清空，请勿囤积"));
    this.rule2 = r("div", "");
    cqLoiElement.append(ar, this.rule2, r("div", "mld-do", ad("#Reset6h")));
    vao.append(cqLoiElement);
    this.setMyRank(false, 0);
    buildNut({
      chu: ad("#声望商店购物"),
      kieu: "nho",
      x: 537,
      y: 611,
      w: 209,
      h: 40,
      khe: { x: 16 },
      onBam: () => ae.shop(),
      vao: vao,
    });
    buildNut({
      chu: ad("#跨服包裹与收益取回"),
      kieu: "nho",
      x: 762,
      y: 611,
      w: 222,
      h: 40,
      khe: { x: 16 },
      onBam: () => ae.bag(),
      vao: vao,
    });
    buildNut({
      chu: ad("#开始竞技"),
      kieu: "nho-vang",
      x: 1000,
      y: 611,
      w: 149,
      h: 40,
      khe: { x: 16 },
      onBam: () => ae.start(),
      vao: vao,
    });
  }
  get visible() {
    return !!(this.w && this.w.mo) || !this.win.classList.contains("hidden");
  }
  open() {
    this.pcWin.classList.add("hidden");
    this.w.hien();
    this.the.datChon(1);
    super.showTab(1, true);
  }
  showTab(ac, ad = false) {
    if (ac === 1 && this.w && !this.pcWin.classList.contains("hidden")) {
      this.open();
      return;
    }
    super.showTab(ac, ad);
  }
  close() {
    super.close();
    if (this.w) {
      this.frame.hideTip();
      this.w.an();
    }
  }
  toggle() {
    if (this.visible) {
      this.close();
    } else {
      this.open();
    }
  }
  setRank(rank) {
    this.pages = Math.max(1, rank.pages);
    this.rows = rank.rows;
    this.ds.datDs(rank.rows);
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
    let index = this.rows.findIndex((row) => row.id === picked);
    this.ds.datChon(index);
    this.clearDetail(false);
    this.api.player(picked);
  }
  setMyRank(onRank, count) {
    if (!this.w) {
      super.setMyRank(onRank, count);
      return;
    }
    let ae = this.t(onRank ? "#【已上榜】" : "#【未上榜】");
    a7(this.rule2, item, [LABELS.vang, LABELS.cam, ae, LABELS.cam, count]);
  }
};
var LABELS2 = { 1: "Thiếu Lâm", 2: "Toàn Chân", 3: "Cổ Mộ", 4: "Đào Hoa" };
var confirmPanel = class {
  constructor(ac, ad, reply) {
    this.t = ad;
    this.reply = reply;
    this.timer = 0;
    this.left = 0;
    let vao = (this.win = buildFrame({ ten: "mld-bd", an: true }));
    buildI(vao, "bd-nen", 396, 143, 450, 379);
    let tieuDeElement = s(r("div", "mld-tieu-de"), { x: 513, y: 141, w: 220, h: 41 });
    tieuDeElement.append(buildChu(ad("#竞技场报名"), "tieu-de"));
    vao.append(tieuDeElement);
    buildClose(vao, 803, 128, () => {
      this.reply(false);
      this.close();
    });
    buildI(vao, "bd-khung", 419, 190, 406, 78);
    buildI(vao, "bd-o", 429, 198, 60, 60);
    this.head = s(r("div", "mld-bd-mat"), { x: 431, y: 200, w: 56, h: 56 });
    vao.append(this.head);
    let buildCam = (ak, x, y, w) => {
      let camElement = buildT(vao, "", "mld-cam mld-cat", x, y, w, 27),
        vangElement = r("span", "mld-vang");
      camElement.append(ak + ":\x20", vangElement);
      return vangElement;
    };
    this.leader = buildCam(ad("#队长"), 500.5, 196, 190);
    this.level = buildCam(ad("#等级"), 697, 196, 137);
    this.guild = buildCam(ad("#帮派"), 500.5, 233, 190);
    this.party = buildCam(ad("#门派"), 697, 233, 137);
    let cuon = getCuon({ x: 427, y: 279, w: 400, h: 112, vao: vao });
    cuon.noi.classList.add("mld-bd-loi");
    cuon.noi.append(
      r("div", "mld-cam", ad("#邀请您与他一起参与跨服竞技场")),
      r("div", "", ad("#报名后您将会随机遇到来自于其他区服玩家的战斗")),
      r(
        "div",
        "",
        ad("#在竞技场中您将获得声望与人物经验。声望可用于兑换声望商店中的装备与商城道具."),
      ),
      r(
        "div",
        "mld-do",
        ad(
          "#建议您打开“征服”面板，将需要进入竞技场的药品拖入跨服背包中，否则进入跨服后将无药可用.",
        ),
      ),
    );
    this.cuon = cuon;
    buildT(vao, ad("#请问您是否同意传送"), "mld-cam mld-giua", 434.5, 397, 196, 27);
    let camElement = buildT(vao, ad("#倒计时") + ":\x20", "mld-cam mld-giua", 640.5, 397, 167, 27);
    this.count = r("span", "mld-do mld-bd-dem", "15");
    camElement.append(this.count);
    buildNut({
      chu: ad("#同意"),
      kieu: "vang",
      x: 416,
      y: 434,
      w: 200,
      h: 65,
      khe: { x: 10 },
      onBam: () => this.reply(true),
      vao: vao,
    });
    buildNut({
      chu: ad("#拒绝"),
      kieu: "to",
      x: 626,
      y: 434,
      w: 200,
      h: 65,
      khe: { x: 10 },
      onBam: () => this.reply(false),
      vao: vao,
    });
    getXem({ x: 862, y: 190, w: 330, h: 230, kieu: "toi", vao: vao });
    buildMuc({ chu: ad("#队员列表"), x: 872, y: 198, w: 310, vao: vao });
    this.list = s(r("div", "mld-bd-ds"), { x: 874, y: 232, w: 306, h: 180 });
    vao.append(this.list);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  show(ac) {
    this.win.classList.remove("hidden");
    if (!this.timer) {
      this.startTimer();
    }
    this.head.style.backgroundImage = ac.head
      ? 'url("' +
        (a9(ac.head) ||
          getSrc(LABELS3.LOGIN, "ui.login.head.head_" + String(ac.head).split("").join("_"))) +
        "\x22)"
      : "";
    this.leader.textContent = getTextContent(ac.leader);
    this.level.textContent = String(ac.level);
    this.guild.textContent = ac.guild;
    this.party.textContent = LABELS2[ac.party] || "";
    this.list.replaceChildren();
    for (let member of ac.members) {
      let ae =
          member.state === STATE_1
            ? ["mld-xanh", this.t("#同意")]
            : member.state === STATE_2
              ? ["mld-do", this.t("#拒绝")]
              : ["", this.t("ProcessionListRender#1")],
        bdDongElement = r("div", "mld-bd-dong");
      bdDongElement.append(
        r("span", "mld-cat", getTextContent(member.name)),
        r("span", "", member.level + "\x20" + this.t("#级")),
        r("span", "", LABELS2[member.party] || ""),
        r("span", ae[0], ae[1]),
      );
      this.list.append(bdDongElement);
    }
    this.cuon.capNhat(true);
  }
  startTimer() {
    this.left = 15;
    this.count.textContent = String(this.left);
    this.timer = window.setInterval(() => {
      this.left--;
      this.count.textContent = String(this.left);
      if (this.left <= 0) {
        this.stopTimer();
      }
    }, 1000);
  }
  stopTimer() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = 0;
    }
  }
  close() {
    this.stopTimer();
    this.win.classList.add("hidden");
  }
};
var dt = [
  [111, 96],
  [207, 172],
  [379, 173],
  [552, 173],
  [725, 174],
  [899, 140],
  [1039, 127],
];
var VALUE_4 = 4;
var resultPanel = class {
  constructor(ac, ad, ae) {
    this.t = ad;
    this.runs = [0, 0];
    let win = getWin({
      tieuDe: ad("#竞技结果"),
      x: 86,
      y: 51,
      w: 1107,
      h: 659,
      tieuDeW: 385,
      dong: false,
      ten: "mld-kq",
    });
    this.w = win;
    this.win = win.el;
    let vao = win.el;
    buildI(vao, "kq-nen", 104, 96, 1068, 598);
    this.heads = dt.map(([x, w]) => buildT(vao, "", "mld-ngoc mld-giua", x, 108.5, w, 27));
    this.list = s(r("div", "mk-abs"), { x: 0, y: 0, w: 0, h: 0 });
    vao.append(this.list);
    this.yellow = buildT(vao, "", "mld-kq-doi mld-cam mld-giua", 110, 400, 342, 33);
    this.blue = buildT(vao, "", "mld-kq-doi mld-lam mld-giua", 827, 400, 342, 33);
    this.text = s(r("div", "mld-kq-loi"), { x: 124, y: 461, w: 1029, h: 150 });
    vao.append(this.text);
    buildNut({
      chu: ad("#退出竞技"),
      kieu: "nho",
      x: 575,
      y: 645,
      w: 130,
      h: 40,
      vao: vao,
      onBam: () => {
        ae();
        this.close();
      },
    });
  }
  get visible() {
    return this.w.mo;
  }
  show(ac) {
    let ad = this.t;
    [
      "#排名",
      "#角色名",
      "#所属队伍",
      ac.flagMap ? "#曾占领旗帜数" : "#胜负状态",
      "#胜率",
      "#击败玩家数",
      "#被击败次数",
    ].forEach((item, index) => {
      this.heads[index].textContent = ad(item);
    });
    this.list.replaceChildren();
    ac.rows.forEach((row, index) => {
      let am = 2;
      if (ac.flagMap) {
        if (ac.yellow !== ac.blue) {
          am = (row.team === TEAM_1) == ac.yellow > ac.blue ? 1 : 0;
        }
      } else {
        if (ac.winner > 0) {
          am = row.team === ac.winner ? 1 : 0;
        }
      }
      let an = ac.flagMap
          ? String(row.flags)
          : ad(am === 1 ? "#战胜" : am === 0 ? "#战败" : "#战平"),
        y = 145 + 41 * index;
      buildI(this.list, "kq-dong", 110, y, 1056, 36);
      [
        String(index + 1),
        getTextContent(row.name),
        ad(row.team === TEAM_1 ? "#黄队" : "#蓝队"),
        an,
        Math.floor(row.rate / 100) + "%",
        String(row.kills),
        String(row.deaths),
      ].forEach((textContent, index) => {
        let [x, w] = dt[index];
        buildT(
          this.list,
          textContent,
          "mld-giua mld-cat" +
            (index === 4 ? " mld-xanh" : "") +
            (index === 0 || index === 2 ? " mld-so" : ""),
          x,
          y + 4.5,
          w,
          27,
        );
      });
    });
    this.dem(0, this.yellow, ad(ac.flagMap ? "#黄队最终占旗数" : "#黄队击败对手数"), ac.yellow);
    this.dem(1, this.blue, ad(ac.flagMap ? "#蓝队最终占旗数" : "#蓝队击败对手数"), ac.blue);
    let reward = ac.reward,
      af,
      ag;
    if (ac.mine === MINE_1) {
      [af, ag] = [ad("JingjiResultPanel#恭喜，您所在队伍本次竞技胜利"), "mld-xanh"];
    } else {
      if (ac.mine === MINE_0) {
        [af, ag] = [
          ad("JingjiResultPanel#很遗憾，您所在队伍本次竞技失败") + ad("#您额外获得安慰奖："),
          "mld-do",
        ];
      } else {
        [af, ag] = [ad("JingjiResultPanel#您所在队伍本次竞技战平"), "mld-trang"];
      }
    }
    let [first, ...ai] = String(af).split(/<br\s*\/?>/i);
    this.text.replaceChildren();
    this.text.append(r("div", "mld-kq-tieu " + ag, first));
    if (ai.length > 0) {
      this.text.append(r("div", "", ai.join("\x20")));
    }
    let buildXanh = (ak, exp, am, an) => {
      let ao = r("div", "");
      ao.append(
        ad(ak),
        r("span", "mld-xanh", String(exp)),
        "(" + ad("#本场") + ")/ ",
        r("span", "mld-ngoc", String(am)),
        "(" + ad("#今日") + ")/ ",
        r("span", "mld-ngoc", String(an)),
        "(" + ad("#今日上限") + ")",
      );
      this.text.append(ao);
    };
    buildXanh("#经验：", reward.exp, reward.expDay, reward.expMax);
    buildXanh("#真气：", reward.zq, reward.zqDay, reward.zqMax);
    buildXanh("#论剑声望：", reward.sw, reward.swDay, reward.swMax);
    this.text.append(r("div", "", ad("#竞技收益已全部进入跨服包裹，返回原服后可领")));
    this.w.hien();
  }
  dem(ac, blue, ae, blue2) {
    if (this.runs[ac]) {
      window.cancelAnimationFrame(this.runs[ac]);
      this.runs[ac] = 0;
    }
    let ag = (ak) => {
      blue.textContent = ae + "\x20" + ak;
    };
    if (!(blue2 > 0)) {
      ag(0);
      return;
    }
    let ah = (blue2 / VALUE_4) * 1000,
      now = performance.now(),
      aj = (now2) => {
        let al = Math.min(Math.max((now2 - now) / ah, 0), 1);
        ag(al >= 1 ? blue2 : Math.floor(blue2 * Math.sqrt(1 - (al - 1) * (al - 1))));
        this.runs[ac] = al < 1 ? window.requestAnimationFrame(aj) : 0;
      };
    aj(now);
  }
  close() {
    for (let index = 0; index < 2; index++) {
      if (this.runs[index]) {
        window.cancelAnimationFrame(this.runs[index]);
        this.runs[index] = 0;
      }
    }
    this.w.an();
  }
};
export { buildI, confirmPanel, conquerWindow, getW, resultPanel };
