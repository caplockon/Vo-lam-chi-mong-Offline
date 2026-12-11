import "./1-build-panel.js";
import {
  a as f,
  b as h,
  d,
  e as getTextContent,
  f as buildWin,
  h as n,
  i as LABELS2,
} from "../arena-window-frame.js";
import { e as aa } from "../../character/avatar-head-url.js";
import { i as ac, t as getTouch, v as ae } from "../../ui-kit/window-placement.js";
import { s as LABELS3, t as getSrc } from "../../ui-kit/art-cache.js";
import { MINE_0, MINE_1, STATE_1, STATE_2, TEAM_1 } from "./1-build-panel.js";
var LABELS = { 1: "Thiếu Lâm", 2: "Toàn Chân", 3: "Cổ Mộ", 4: "Đào Hoa" };
function Ni(head) {
  return "ui.login.head.head_" + String(head).split("").join("_");
}
function buildDigit(blue, an, blue2) {
  blue.replaceChildren();
  for (let alt of String(Math.max(0, Math.floor(blue2)))) {
    let digitElement = f("img", "ar-digit");
    digitElement.alt = alt;
    digitElement.draggable = false;
    digitElement.src = getSrc(LABELS3.UI, "ui.jingjichang." + an + "." + alt);
    blue.append(digitElement);
  }
}
var BtnView = class {
  constructor(am, an, reply) {
    this.t = an;
    this.reply = reply;
    this.timer = 0;
    this.left = 0;
    let { win, body } = buildWin("second-btn", "ar-confirm", an("#竞技场报名"), () => {
      this.reply(false);
      this.close();
    });
    this.win = win;
    this.head = d(f("div", "ar-cf-head"), 23, 13);
    this.leader = d(f("div", "ar-label ar-green"), 124, 16);
    this.level = d(f("div", "ar-label"), 243, 16);
    this.guild = d(f("div", "ar-label ar-blue"), 124, 43);
    this.party = d(f("div", "ar-label"), 243, 43);
    this.count = d(f("div", "ar-label ar-yellow", "15"), 265, 180);
    let labelElement = d(f("div", "ar-label ar-cf-tips"), 15, 101);
    n(
      labelElement,
      "<font color='" +
        LABELS2.ORANGE +
        "\x27>" +
        an("#报名后您将会随机遇到来自于其他区服玩家的战斗") +
        "</font><br><font color='" +
        LABELS2.BLUE50 +
        "\x27>" +
        an("#在竞技场中您将获得声望与人物经验。声望可用于兑换声望商店中的装备与商城道具.") +
        "</font><br><font color='" +
        LABELS2.RED +
        "\x27>" +
        an(
          "#建议您打开“征服”面板，将需要进入竞技场的药品拖入跨服背包中，否则进入跨服后将无药可用.",
        ) +
        "</font>",
    );
    this.agree = d(
      h("ar-btn", an("#同意"), () => this.reply(true)),
      70,
      209,
    );
    this.refuse = d(
      h("ar-btn", an("#拒绝"), () => this.reply(false)),
      190,
      209,
    );
    body.append(
      d(f("div", "ar-cf-bg"), 10, 2),
      this.head,
      d(f("div", "ar-label", an("#队长") + "："), 70, 16),
      this.leader,
      d(f("div", "ar-label", an("#等级") + "："), 206, 16),
      this.level,
      d(f("div", "ar-label", an("#帮派") + "："), 70, 43),
      this.guild,
      d(f("div", "ar-label", an("#门派") + "："), 206, 43),
      this.party,
      d(f("div", "ar-label ar-red", an("#邀请您与他一起参与跨服竞技场")), 12, 81),
      labelElement,
      d(f("div", "ar-label ar-green", an("#请问您是否同意传送")), 20, 180),
      d(f("div", "ar-label ar-yellow", an("#倒计时") + "："), 200, 180),
      this.count,
      this.agree,
      this.refuse,
    );
    let win2 = buildWin("second", "ar-cf-side", an("#队员列表"), null, { drag: false });
    win2.win.classList.remove("hidden");
    this.list = f("div", "ar-cf-list");
    win2.body.append(
      d(f("div", "ar-cf-list-bg"), 6, 2),
      d(
        f("div", "ar-label ar-blue50 ar-cf-list-head", an("InstancePortalProcessionListPanel#0")),
        14,
        10,
      ),
      this.list,
    );
    win.append(win2.win);
    am.append(win);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  show(am) {
    if (!this.visible) {
      this.win.classList.remove("hidden");
    }
    ac(this.win);
    if (!this.timer) {
      this.startTimer();
    }
    this.head.style.backgroundImage = am.head
      ? 'url("' + (aa(am.head) || getSrc(LABELS3.LOGIN, Ni(am.head))) + "\x22)"
      : "";
    this.leader.textContent = getTextContent(am.leader);
    this.level.textContent = String(am.level);
    this.guild.textContent = am.guild;
    this.party.textContent = LABELS[am.party] || "";
    this.list.replaceChildren();
    for (let member of am.members) {
      let cfRowElement = f("div", "ar-cf-row"),
        ap =
          member.state === STATE_1
            ? ["ar-green", this.t("#同意")]
            : member.state === STATE_2
              ? ["ar-red", this.t("#拒绝")]
              : ["", this.t("ProcessionListRender#1")];
      cfRowElement.append(
        f("span", "ar-cf-c1", getTextContent(member.name)),
        f("span", "ar-cf-c2", member.level + this.t("#级")),
        f("span", "ar-cf-c3", LABELS[member.party] || ""),
        f("span", "ar-cf-c4 " + ap[0], ap[1]),
      );
      this.list.append(cfRowElement);
    }
    this.fit();
  }
  fit() {
    if (!getTouch()) {
      return;
    }
    ae(this.win);
    let float = Number.parseFloat(this.win.style.scale) || 1,
      element = this.win.querySelector(".ar-cf-side"),
      ao = element ? (element.offsetWidth * float) / 2 : 0,
      float2 = Number.parseFloat(this.win.style.left) || 0;
    this.win.style.left = Math.round(Math.max(4, float2 - ao)) + "px";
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
var BtnView2 = class {
  constructor(am, an, ao) {
    this.t = an;
    let { win, body } = buildWin("second-btn", "ar-result", an("#竞技结果"), null);
    this.win = win;
    this.col4 = d(f("div", "ar-label", an("#曾占领旗帜数")), 204, 5);
    this.list = f("div", "ar-rs-list");
    this.yellowLabel = d(f("div", "ar-label ar-orange", an("#黄队最终占旗数")), 17, 129);
    this.blueLabel = d(f("div", "ar-label ar-orange", an("#蓝队最终占旗数")), 17, 172);
    this.yellowNum = d(f("div", "ar-digits"), 44, 150);
    this.blueNum = d(f("div", "ar-digits"), 44, 194);
    this.text = d(f("div", "ar-label ar-rs-text"), 122, 128);
    body.append(
      d(f("div", "ar-rs-bg"), 7.5, 2),
      d(f("div", "ar-label", an("#排名")), 16, 5),
      d(f("div", "ar-label", an("#角色名")), 72, 5),
      d(f("div", "ar-label", an("#所属队伍")), 139, 5),
      this.col4,
      d(f("div", "ar-label", an("#胜率")), 292, 5),
      d(f("div", "ar-label", an("#击败玩家数")), 340, 5),
      d(f("div", "ar-label", an("#被击败次数")), 418, 5),
      this.list,
      this.yellowLabel,
      this.blueLabel,
      this.yellowNum,
      this.blueNum,
      this.text,
      h("ar-btn ar-rs-exit", an("#退出竞技"), () => {
        ao();
        this.close();
      }),
    );
    am.append(win);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  show(am) {
    let an = this.t;
    this.col4.textContent = an(am.flagMap ? "#曾占领旗帜数" : "#胜负状态");
    this.yellowLabel.textContent = an(am.flagMap ? "#黄队最终占旗数" : "#黄队击败对手数");
    this.blueLabel.textContent = an(am.flagMap ? "#蓝队最终占旗数" : "#蓝队击败对手数");
    this.list.replaceChildren();
    am.rows.forEach((row, index) => {
      let av = 2;
      if (am.flagMap) {
        if (am.yellow !== am.blue) {
          av = (row.team === TEAM_1) == am.yellow > am.blue ? 1 : 0;
        }
      } else {
        if (am.winner > 0) {
          av = row.team === am.winner ? 1 : 0;
        }
      }
      let textContent = am.flagMap
          ? String(row.flags)
          : an(av === 1 ? "#战胜" : av === 0 ? "#战败" : "#战平"),
        ax = f("div", "ar-rs-row " + (row.team === TEAM_1 ? "ar-yellow" : "ar-blue"));
      ax.append(
        f("span", "ar-rs-c1", String(index + 1)),
        f("span", "ar-rs-c2", getTextContent(row.name)),
        f("span", "ar-rs-c3", an(row.team === TEAM_1 ? "#黄队" : "#蓝队")),
        f("span", "ar-rs-c4", textContent),
        f("span", "ar-rs-c5", Math.floor(row.rate / 100) + "%"),
        f("span", "ar-rs-c6", String(row.kills)),
        f("span", "ar-rs-c7", String(row.deaths)),
      );
      this.list.append(ax);
    });
    this.tween("huang", this.yellowNum, am.yellow);
    this.tween("lan", this.blueNum, am.blue);
    let reward = am.reward,
      ap = (as, exp, av, aw) =>
        "" +
        an(as) +
        exp +
        "(" +
        an("#本场") +
        ")/" +
        av +
        "(" +
        an("#今日") +
        ")/" +
        aw +
        "(" +
        an("#今日上限") +
        ")<br>",
      aq =
        ap("#经验：", reward.exp, reward.expDay, reward.expMax) +
        ap("#真气：", reward.zq, reward.zqDay, reward.zqMax) +
        ap("#论剑声望：", reward.sw, reward.swDay, reward.swMax) +
        an("#竞技收益已全部进入跨服包裹，返回原服后可领"),
      item;
    if (am.mine === MINE_1) {
      item =
        "<font color='" +
        LABELS2.GREEN +
        "\x27>" +
        an("JingjiResultPanel#恭喜，您所在队伍本次竞技胜利") +
        "<br>" +
        aq +
        "</font>";
    } else {
      if (am.mine === MINE_0) {
        item =
          "<font color='" +
          LABELS2.ORANGE +
          "\x27>" +
          an("JingjiResultPanel#很遗憾，您所在队伍本次竞技失败") +
          an("#您额外获得安慰奖：") +
          "<br>" +
          aq +
          "</font>";
      } else {
        item =
          "<font color='" +
          LABELS2.WHITE +
          "\x27>" +
          an("JingjiResultPanel#您所在队伍本次竞技战平") +
          "<br>" +
          aq +
          "</font>";
      }
    }
    n(this.text, item);
    this.win.classList.remove("hidden");
    ac(this.win);
    ae(this.win);
  }
  tween(am, blueNum, blue) {
    let ap = am === "huang" ? "yellowRun" : "blueRun";
    if (this[ap]) {
      window.cancelAnimationFrame(this[ap]);
      this[ap] = 0;
    }
    if (!(blue > 0)) {
      buildDigit(blueNum, am, 0);
      return;
    }
    let aq = (blue / VALUE_4) * 1000,
      now = performance.now(),
      blue2 = -1,
      au = (now2) => {
        let aw = Math.min(Math.max((now2 - now) / aq, 0), 1),
          blue3 = aw >= 1 ? blue : Math.floor(blue * Math.sqrt(1 - (aw - 1) * (aw - 1)));
        if (blue3 !== blue2) {
          blue2 = blue3;
          buildDigit(blueNum, am, blue3);
        }
        this[ap] = aw < 1 ? window.requestAnimationFrame(au) : 0;
      };
    au(now);
  }
  close() {
    for (let am of ["yellowRun", "blueRun"]) {
      if (this[am]) {
        window.cancelAnimationFrame(this[am]);
        this[am] = 0;
      }
    }
    this.win.classList.add("hidden");
  }
};
var VALUE_4 = 4;
var HudView = class {
  constructor(am, an, ao) {
    this.t = an;
    this.node = f("div", "ar-hud hidden");
    this.box = f("div", "ar-hud-box");
    this.text = f("div", "ar-hud-text");
    this.box.append(this.text, h("ar-btn ar-hud-bag", an("#打开跨服包裹"), ao));
    this.toggle = h("ar-hud-toggle", "", () => {
      let foldedElement = this.node.classList.toggle("is-folded");
      this.toggle.setAttribute("aria-label", foldedElement ? "Mở" : "Thu gọn");
    });
    this.toggle.setAttribute("aria-label", "Thu gọn");
    this.node.append(this.box, this.toggle);
    am.append(this.node);
  }
  get visible() {
    return !this.node.classList.contains("hidden");
  }
  hide() {
    this.node.classList.add("hidden");
  }
  set(am) {
    let an = this.t,
      flagMap = am.flagMap;
    this.text.replaceChildren();
    let ap = (className, textContent) => this.text.append(f("div", className, textContent)),
      buildGray = (className, av, blue) => {
        let ax = f("div", className);
        n(ax, an(av), [blue.score, blue.objective]);
        this.text.append(ax);
        for (let member of blue.members) {
          let textContent =
            "\x20\x20" +
            member.name +
            "\x20\x20" +
            an("#胜：") +
            member.kills +
            "\x20\x20" +
            an("#败：") +
            member.deaths;
          if (flagMap) {
            textContent += "\x20\x20" + an("#占：") + member.flags;
          }
          ap(member.online ? className : "ar-gray", textContent);
        }
      };
    buildGray(
      "ar-yellow",
      flagMap ? "KuaFuLunJian3v3GuiZheCanvas#黄队占旗" : "KuaFuLunJian3v3GuiZheCanvas#黄队杀人",
      am.yellow,
    );
    buildGray(
      "ar-blue",
      flagMap ? "KuaFuLunJian3v3GuiZheCanvas#蓝队占旗" : "KuaFuLunJian3v3GuiZheCanvas#蓝队杀人",
      am.blue,
    );
    let redElement = f("div", "ar-red");
    n(redElement, an("KuaFuLunJian3v3GuiZheCanvas#竞技场剩余时间倒计时"), [
      Math.floor(am.remain / 60),
      am.remain % 60,
    ]);
    this.text.append(redElement);
    ap(
      "ar-green",
      an(
        flagMap
          ? "#剩余时间结束时占旗数高的一方胜出获得胜利奖"
          : "#剩余时间结束时击败对手数高的一方胜出获得胜利奖",
      ),
    );
    ap(
      "ar-green",
      an(
        flagMap
          ? "#占旗数低的一方获得安慰奖；战平则双方均获安慰奖"
          : "#击败对手数低的一方获得安慰奖；战平则双方均获安慰奖",
      ),
    );
    ap("ar-purple", an("#分出胜负前强制退出者未来1小时内将无法再次进场"));
    let purpleElement = f("div", "ar-purple");
    n(purpleElement, an("KuaFuLunJian3v3GuiZheCanvas#在竞技场中您将每分钟获得经验"), [
      am.expPerMin,
      am.zqPerMin,
    ]);
    this.text.append(purpleElement);
    this.node.classList.remove("hidden");
  }
};
var VsView = class {
  constructor(am) {
    this.node = f("div", "ar-vs hidden");
    this.yellow = d(f("div", "ar-digits"), 15, 33);
    this.blue = d(f("div", "ar-digits"), 125, 33);
    this.node.append(this.yellow, this.blue);
    am.append(this.node);
  }
  get visible() {
    return !this.node.classList.contains("hidden");
  }
  set(blue, blue2) {
    buildDigit(this.yellow, "huang", blue);
    buildDigit(this.blue, "lan", blue2);
    this.node.classList.remove("hidden");
  }
  hide() {
    this.node.classList.add("hidden");
  }
};
var src7 = getSrc(LABELS3.UI, 2113);
var src8 = getSrc(LABELS3.UI, 2117);
var CastView = class {
  constructor(am) {
    this.node = f("div", "ar-cast hidden");
    this.label = f("div", "ar-cast-text");
    let castBarElement = f("div", "ar-cast-bar"),
      castBgElement = f("img", "ar-cast-bg");
    castBgElement.alt = "";
    castBgElement.src = src7;
    this.clip = f("div", "ar-cast-clip");
    let castFillElement = f("img", "ar-cast-fill");
    castFillElement.alt = "";
    castFillElement.src = src8;
    this.clip.append(castFillElement);
    castBarElement.append(castBgElement, this.clip);
    this.node.append(this.label, castBarElement);
    am.append(this.node);
    this.timer = 0;
  }
  get visible() {
    return !this.node.classList.contains("hidden");
  }
  show(textContent, an) {
    this.hide();
    this.label.textContent = textContent;
    this.clip.style.animationDuration = an + "ms";
    this.node.classList.remove("hidden");
    this.timer = window.setTimeout(() => this.hide(), an);
  }
  hide() {
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = 0;
    }
    this.node.classList.add("hidden");
  }
};
var JingView = class {
  constructor(am, an, ao) {
    this.t = an;
    this.seconds = 0;
    this.timer = 0;
    this.btn = h("ar-jing hidden", "", ao);
    this.btn.setAttribute("aria-label", "Liên Đấu 3vs3");
    this.tip = f("div", "ar-tip ar-jing-tip hidden");
    this.btn.addEventListener("pointerenter", () => {
      this.drawTip();
      this.tip.classList.remove("hidden");
    });
    this.btn.addEventListener("pointerleave", () => this.tip.classList.add("hidden"));
    am.append(this.btn, this.tip);
  }
  get visible() {
    return !this.btn.classList.contains("hidden");
  }
  drawTip() {
    n(
      this.tip,
      this.t(
        "SmallMap#本队伍参与跨服擂台的竞技中您是参战人员请注意若您退出队伍将会清除整支队伍的参战报名",
      ),
      [
        LABELS2.PURPLE50,
        LABELS2.RED,
        this.seconds,
        LABELS2.YELLOW,
        LABELS2.GREEN,
        LABELS2.SKY_BLUE,
      ],
    );
  }
  show(am) {
    this.hide();
    this.seconds = Math.max(0, am);
    this.btn.classList.remove("hidden");
    this.timer = window.setInterval(() => {
      if (this.seconds <= 0) {
        window.clearInterval(this.timer);
        this.timer = 0;
        return;
      }
      this.seconds--;
      if (!this.tip.classList.contains("hidden")) {
        this.drawTip();
      }
    }, 1000);
  }
  hide() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = 0;
    }
    this.btn.classList.add("hidden");
    this.tip.classList.add("hidden");
  }
};
export { BtnView, BtnView2, CastView, HudView, JingView, VsView };
