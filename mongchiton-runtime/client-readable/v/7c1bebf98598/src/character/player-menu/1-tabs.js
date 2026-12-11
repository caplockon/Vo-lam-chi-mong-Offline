import { b as c } from "../other-player-pages.js";
import "../../ui-kit/hover-tip.js";
import "../other-attributes.js";
import "../../core/feature-registry.js";
import "../formula-details.js";
import "../../social/team-window-frame.js";
import "../../ui-kit/stat-bar.js";
import "../titles.js";
import "../../items/worn-equipment.js";
import "../../rendering/avatar-figure.js";
import "../attribute-details.js";
import { a as a6, b as a7, d as a8 } from "../../ui-kit/dom-helpers.js";
import "../../ui-kit/text-format.js";
import "../../items/item-descriptions.js";
import "../../social/friend-state.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/window-placement.js";
var LABELS = Object.freeze({
  加为好友: "Thêm bạn",
  发送私聊信息: "Gửi tin chat mật",
  展开更多操作: "Mở nhiều thao tác",
  帮邀: "Mời",
  赠花: "Tặng hoa",
  求婚: "Cầu hôn",
  看摊: "Xem hàng",
  双修: "Song tu",
  疗伤: "Trị liệu",
  成就对比: "Thành tựu",
  "MainUI_MainUIMediator#同性之间暂时不能求婚": "Cùng giới không thể cầu hôn",
});
var LABELS2 = Object.freeze({
  人物属性: "Thuộc tính",
  基础: "Cơ bản",
  查看: "Xem tin",
  查看信息: "Xem tin",
  "攻\u3000\u3000击": "Tấn công",
  "防\u3000\u3000御": "Phòng thủ",
  "暴\u3000\u3000击": "Bạo kích",
  "闪\u3000\u3000避": "Né tránh",
  攻击速度: "Tốc độ đánh",
  移动速度: "Tốc độ chạy",
  生命上限: "Sinh lực",
  内力上限: "Nội lực",
  体力上限: "Thể lực",
  等级在60级以上的玩家将拥有更多战斗属性:
    "Người chơi trên cấp 60 sẽ có thêm nhiều thuộc tính chiến đấu",
  无: "(không)",
  少林派: "Thiếu Lâm",
  全真教: "Toàn Chân",
  古墓派: "Cổ Mộ",
  桃花岛: "Đào Hoa",
  白驼山: "Bạch Đà",
  明教: "Minh Giáo",
  "很抱歉，不能查看自己": "Không thể xem chính mình",
  角色: "Nhân vật",
  功法: "Công pháp",
  兵器: "Binh khí",
  "很抱歉，未开启功能": "Tính năng hiện chưa mở",
  "很抱歉，只有14级以上玩家才可以获得暗器": "Người chơi cấp 14 trở lên mới có thể nhận được Ám Khí",
  坐骑: "Thú cưỡi",
  "OtherPlayerAttributeCanvas#其他玩家基本属性标题":
    "<textformat leading='0'>Tên:                                          Cấp:                                    Phái:<br>Bang:                               Phối ngẫu:                          Thành tựu:<br>Kinh nghiệm:                                    Chân khí:",
  "OtherPlayerAttributeCanvas#生命内力体力": "<textformat leading='2'>SL<br>NL<br>TL</textformat>",
  "OtherPlayerAttributeCanvas#武功境界经脉进度":
    "<textformat leading='10'>Võ học<br>Kinh mạch<br><u><a href='event:'>Thành tựu</a></u></textformat>",
  "OtherPlayerAttributeCanvas#密聊": "Tán     gẫu",
  "OtherPlayerAttributeCanvas#交易": "Giao  dịch ",
  "OtherPlayerAttributeCanvas#加友": "Thêm  bạn ",
  "OtherPlayerAttributeCanvas#组队": "Tổ      Đội",
  "OtherPlayerAttributeCanvas#崇拜一下": "Ấn    thích ",
  "OtherPlayerAttributeCanvas#鄙视一下": "Ấn   Ghét",
});
var VALUE_30000 = 30000;
var LABELS3 = ["char", "kungfu", "weapon"];
var LABELS4 = { char: "角色", kungfu: "功法", weapon: "兵器" };
var Tabs = class {
  constructor(body, opt) {
    this.body = body;
    this.opt = opt;
    this.now = opt.now || (() => Date.now());
    this.info = null;
    this.tab = "char";
    this.active = null;
    this.items = new Map();
    this.got = new Map();
    let tabsElement = a6("div", "lk-tabs");
    this.tabButtons = {};
    for (let page of LABELS3) {
      let tabElement = a7("lk-tab", LABELS2[LABELS4[page]], "", () => this.selectTab(page));
      this.tabButtons[page] = tabElement;
      tabsElement.appendChild(tabElement);
    }
    body.appendChild(tabsElement);
    this.menus = { char: opt.charMenu };
    for (let ar of ["kungfu", "weapon"]) {
      let menuElement = a6("div", "cp-menu lk-menu hidden");
      this.menus[ar] = menuElement;
      body.appendChild(menuElement);
    }
    this.sync();
  }
  visible(am) {
    let info = this.info;
    return !!info && ((info.pages >>> am.page) & 1) === 1 && info.level >= am.level;
  }
  permitted(item) {
    let info = this.info;
    return !!info && ((info.pages >>> item.page) & 1) === 1;
  }
  item(am) {
    let item = this.items.get(am.key);
    if (!item) {
      item = {
        button: a7("cp-menu-btn lk-page-btn", am.label, "", () => this.select(am)),
        view: null,
        wrap: null,
      };
      this.items.set(am.key, item);
    }
    return item;
  }
  view(am) {
    let an = this.item(am);
    if (!an.view) {
      an.view = am.create({ ask: (ap) => this.ask(am, ap, true) });
      let wrap = am.host ? a6("div", am.host + " lk-host") : an.view.root;
      if (wrap !== an.view.root) {
        wrap.appendChild(an.view.root);
      }
      an.wrap = wrap;
      a8(an.view.root, true);
      an.view.root.classList.add("lk-wait");
      this.body.appendChild(wrap);
    }
    return an.view;
  }
  sync() {
    let am = c(),
      record = { char: 0, kungfu: 0, weapon: 0 },
      ao = false;
    for (let item of am) {
      let aq = this.item(item),
        ar = this.menus[item.tab];
      if (!ar) {
        continue;
      }
      if (item.tab === "char") {
        ar.insertBefore(aq.button, this.opt.tail);
      } else {
        ar.appendChild(aq.button);
      }
      let as = this.visible(item);
      a8(aq.button, !as);
      if (as) {
        record[item.tab]++;
      }
      if (item.tab === "kungfu" && this.permitted(item)) {
        ao = true;
      }
    }
    a8(this.tabButtons.kungfu, !ao);
    if (this.active && !this.visible(this.active)) {
      this.select(null);
    }
    if (this.tab === "kungfu" && !ao) {
      this.selectTab("char");
    }
    this.paintTabs();
  }
  paintTabs() {
    for (let am of LABELS3) {
      this.tabButtons[am].classList.toggle("is-down", am === this.tab);
      a8(this.menus[am], am !== this.tab);
    }
  }
  selectTab(tab) {
    if (tab === "char") {
      this.tab = "char";
      this.paintTabs();
      this.select(null);
      return;
    }
    let an = c().find((item) => item.tab === tab && this.visible(item));
    if (!an) {
      this.belowLevel(tab);
      return;
    }
    this.tab = tab;
    this.paintTabs();
    this.select(an);
  }
  belowLevel(tab) {
    let an = c().find((item) => item.tab === tab && this.permitted(item));
    if (an) {
      if (an.low) {
        this.opt.notice(an.low);
      } else {
        if (this.info) {
          this.opt.ask(an, an.arg ? an.arg() : 0);
        }
      }
    } else {
      this.opt.notice(LABELS2["很抱歉，未开启功能"]);
    }
  }
  select(active) {
    if (active && !this.visible(active)) {
      return;
    }
    let active2 = this.active;
    if (active2 && active2 !== active) {
      let item = this.items.get(active2.key);
      if (item && item.view) {
        a8(item.view.root, true);
        if (item.view.setActive) {
          item.view.setActive(false);
        }
      }
    }
    this.active = active;
    a8(this.opt.basePage, !!active);
    this.opt.baseBtn.classList.toggle("is-down", !active);
    for (let [first, second] of this.items) {
      second.button.classList.toggle("is-down", !!active && first === active.key);
    }
    if (!active) {
      if (this.tab !== "char") {
        this.tab = "char";
        this.paintTabs();
      }
      return;
    }
    if (active.tab !== this.tab) {
      this.tab = active.tab;
      this.paintTabs();
    }
    let ao = this.view(active);
    a8(ao.root, false);
    if (ao.setActive) {
      ao.setActive(true);
    }
    let ap = this.got.get(active.key);
    if (!ap || !this.info || ap.id !== this.info.id || this.now() - ap.at > VALUE_30000) {
      this.ask(active, active.arg ? active.arg() : 0, false);
    }
  }
  ask(am, an, ao) {
    if (this.info) {
      if (!ao) {
        this.got.set(am.key, { id: this.info.id, at: this.now() });
      }
      this.opt.ask(am, an);
    }
  }
  deliver(am, id, ao) {
    let ap = c().find((item) => item.key === am);
    if (!ap || !this.info || id !== this.info.id) {
      return false;
    }
    this.got.set(am, { id: id, at: this.now() });
    let aq = this.view(ap);
    aq.show(ao, this.info);
    aq.root.classList.remove("lk-wait");
    return true;
  }
  refused(text) {
    let active = this.active,
      item = active && this.items.get(active.key);
    if (
      active &&
      active.denied === text &&
      item &&
      item.view &&
      item.view.root.classList.contains("lk-wait")
    ) {
      this.select(null);
    }
  }
  setInfo(info) {
    if (!this.info || this.info.id !== info.id) {
      this.reset();
    }
    this.info = info;
    this.sync();
  }
  reset() {
    this.got.clear();
    for (let item of this.items.values()) {
      if (item.view) {
        item.view.clear();
        item.view.root.classList.add("lk-wait");
      }
    }
  }
  close() {
    this.select(null);
    this.tab = "char";
    this.paintTabs();
    this.reset();
    this.info = null;
  }
};
var LEVEL_120 = 120;
var LABELS5 = ["无", "少林派", "全真教", "古墓派", "桃花岛", "白驼山", "明教"];
var z = (am) => LABELS2["OtherPlayerAttributeCanvas#" + am];
function Ft(item) {
  return item > 99999999 ? Math.trunc(item / 100000000) + "TT" : String(item);
}
export { Ft, LABELS, LABELS2, LABELS5, LEVEL_120, Tabs, z };
