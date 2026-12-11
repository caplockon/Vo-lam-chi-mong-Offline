import "./034-list-win-view.js";
import { a as LABELS114, c as afC, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { h as getVeil, i as ajL } from "../ui-kit/alert-dialog.js";
import { i as ajU, v as ak7 } from "../ui-kit/window-placement.js";
import { LABELS13 } from "./033-select-view.js";
import {
  At,
  Tip,
  VALUE_15,
  VALUE_27,
  VALUE_313,
  VALUE_46,
  VALUE_57,
  Z0,
  buildOff2,
  buildWin5,
  getTextContent25,
  ts,
} from "./034-list-win-view.js";
var ReviveView = class {
  constructor(al1, al2) {
    let { win, body } = buildWin5("second", "pb-revive", "Hồi sinh", null);
    this.win = win;
    this.timer = 0;
    let text = At("div", "pb-revive-text");
    this.text = text;
    this.tip = At("div", "pb-revive-tip");
    this.here = ts("pb-btn pb-revive-here", "Hồi sinh", () => {
      this.close();
      al2.flower();
    });
    this.town = ts("pb-btn pb-revive-town", "Về thành", () => {
      this.close();
      al2.town();
    });
    this.item = At("div", "pb-revive-item");
    body.append(this.item, text, At("div", "pb-revive-line"), this.tip, this.here, this.town);
    this.veil = getVeil(al1, win);
    this.veil.classList.add("rv-veil");
    ajL(() => this.visible);
    this.last = null;
  }
  show(al1, opt = {}) {
    this.stop();
    let max = al1;
    this.last = { endAt: performance.now() + al1 * 1000, opt: opt };
    let al4 = () => {
      this.tip.textContent = Math.max(max, 0) + " giây tự động về thành hồi sinh.";
    };
    al4();
    let roses = opt.roses === undefined ? 1 : opt.roses;
    this.text.replaceChildren(
      ...(opt.noFlower ? LABELS16 : LABELS15).map((textContent) => At("div", "", textContent)),
    );
    this.item.classList.toggle("hidden", !!opt.noFlower);
    this.here.classList.toggle("hidden", !!opt.noFlower);
    this.item.classList.toggle("is-off", !(roses > 0));
    buildOff2(this.here, roses > 0 || !!opt.free);
    buildOff2(this.town, true);
    this.timer = window.setInterval(() => {
      max--;
      al4();
      if (max <= 0) {
        this.close();
      }
    }, 1000);
    this.veil.classList.remove("hidden");
    this.win.classList.remove("hidden");
    ak7(this.win);
  }
  reopen() {
    let last = this.last,
      al2 = last ? Math.ceil((last.endAt - performance.now()) / 1000) : 0;
    if (last && al2 > 0 && !this.visible) {
      this.show(al2, last.opt);
    }
  }
  reviving() {
    this.last = null;
    this.close();
  }
  stop() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = 0;
    }
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  close() {
    this.stop();
    this.win.classList.add("hidden");
    this.veil.classList.add("hidden");
  }
};
var LABELS15 = [
  "Trước cấp 30 được hồi sinh miễn phí.",
  "Sau cấp 30 dùng hoa hồng để hồi sinh.",
  "Bạn muốn hồi sinh tại chỗ không?",
];
var LABELS16 = ["Bại trận không thể phục sinh", "trong Phó Bản!"];
var LABELS17 = {
  [VALUE_15]: "Đồng ý",
  [VALUE_27]: "Từ chối",
  [VALUE_313]: "Chưa trả lời",
  [VALUE_46]: "Đang trả lời",
  [VALUE_57]: "Đồng ý",
};
function MU(name) {
  return name.charAt(0) === "[" && name.indexOf("]") !== -1 ? name.split("]")[1] : name;
}
var AskView = class {
  constructor(al1, api) {
    this.api = api;
    this.ask = null;
    this.timer = 0;
    let { win, body } = buildWin5("second", "pb-ask", "Truyền tống phó bản", () => {
      this.answer(false);
      this.close();
    });
    this.win = win;
    body.append(At("div", "pb-ask-bg"));
    this.head = At("div", "pb-ask-head");
    this.leader = At("div", "pb-ask-text pb-ask-leader");
    this.level = At("div", "pb-ask-text pb-ask-level");
    this.guild = At("div", "pb-ask-text pb-ask-guild");
    this.party = At("div", "pb-ask-text pb-ask-party");
    this.invite = At("div", "pb-ask-text pb-ask-invite");
    let askTextElement = At("div", "pb-ask-text pb-ask-info-labels");
    for (let textContent of ["Cấp：", "Số lần mỗi ngày：", "Thưởng："]) {
      askTextElement.append(At("div", "", textContent));
    }
    this.info = At("div", "pb-ask-text pb-ask-info");
    this.count = At("div", "pb-ask-text pb-ask-count");
    this.tip = new Tip(al1);
    let askTextElement2 = At("div", "pb-ask-text pb-ask-mode-label", "Trạng thái: ");
    this.tip.attach(askTextElement2, () => Z0("portal"));
    this.modeMenu = At("div", "pb-mode-menu pb-ask-mode-menu hidden");
    this.modeMenu.append(ts("pb-mode-item", "Thường", () => this.modeMenu.classList.add("hidden")));
    this.modeBtn = ts("pb-ask-mode-btn", "", () => this.modeMenu.classList.toggle("hidden"));
    this.agree = ts("pb-btn pb-ask-agree", "Đồng ý", () => this.answer(true));
    this.refuse = ts("pb-btn pb-ask-refuse", "Từ chối", () => this.answer(false));
    body.append(
      this.head,
      At("div", "pb-ask-text pb-ask-l1", "ĐTrưởng："),
      this.leader,
      At("div", "pb-ask-text pb-ask-l2", "Cấp："),
      this.level,
      At("div", "pb-ask-text pb-ask-l3", "Bang："),
      this.guild,
      At("div", "pb-ask-text pb-ask-l4", "Phái："),
      this.party,
      this.invite,
      askTextElement,
      this.info,
      askTextElement2,
      At("div", "pb-ask-mode-box"),
      At("div", "pb-ask-text pb-ask-mode-value", "Thường"),
      this.modeBtn,
      this.modeMenu,
      At("div", "pb-ask-text pb-ask-question", "Đồng ý truyền tống?"),
      At("div", "pb-ask-text pb-ask-count-label", "Đếm ngược："),
      this.count,
      this.agree,
      this.refuse,
    );
    let win2 = buildWin5("plain", "pb-ask-side", "Danh sách đội", null, { drag: false });
    win2.win.classList.remove("hidden");
    this.list = At("div", "pb-ask-list");
    win2.body.append(
      At("div", "pb-ask-list-bg"),
      At("div", "pb-ask-text pb-ask-list-head", "Tên đội viên      Cấp      Phái     Trạng thái"),
      this.list,
    );
    win.append(win2.win);
    al1.append(win);
  }
  show(ask, al2) {
    this.close();
    this.ask = ask;
    let member = ask.members.find((member) => member.id === ask.leader) || ask.members[0];
    this.head.style.backgroundImage = ask.head
      ? 'url("' + this.api.headUrl(ask.head) + "\x22)"
      : "";
    this.leader.textContent = member ? MU(member.name) : "";
    this.level.textContent = member ? String(member.level) : "";
    this.guild.textContent = ask.guild;
    this.party.textContent = member ? this.api.partyName(member.party) : "";
    this.invite.textContent = "Mời bạn vào 【" + ask.name + "】";
    this.info.replaceChildren();
    for (let textContent of [
      String(ask.levelMin),
      String(ask.max),
      getTextContent25(ask.rewardGrade),
    ]) {
      this.info.append(At("div", "", textContent));
    }
    buildOff2(this.agree, al2 !== ask.leader);
    buildOff2(this.modeBtn, al2 !== ask.leader);
    this.modeMenu.classList.add("hidden");
    buildOff2(this.refuse, true);
    this.renderMembers();
    this.countdown(ask.seconds);
    this.win.classList.remove("hidden");
    ajU(this.win);
    ak7(this.win);
  }
  renderMembers() {
    this.list.replaceChildren();
    for (let member of this.ask.members) {
      let askRowElement = At("div", "pb-ask-row");
      askRowElement.append(
        At("span", "pb-ask-c1", MU(member.name)),
        At("span", "pb-ask-c2", member.level + "cấp"),
        At("span", "pb-ask-c3", this.api.partyName(member.party)),
        At("span", "pb-ask-c4 pb-ask-st" + member.status, LABELS17[member.status] || ""),
      );
      this.list.append(askRowElement);
    }
  }
  setStatus(al1, status) {
    let member = this.ask && this.ask.members.find((member) => member.id === al1);
    if (member) {
      member.status = status;
      this.renderMembers();
    }
  }
  countdown(seconds) {
    if (this.timer) {
      window.clearInterval(this.timer);
    }
    let al2 = seconds;
    this.count.textContent = String(al2);
    this.timer = window.setInterval(() => {
      al2 = Math.max(al2 - 1, 0);
      this.count.textContent = String(al2);
    }, 1000);
  }
  answer(al1) {
    if (this.ask) {
      if (al1) {
        buildOff2(this.agree, false);
      }
      this.api.reply(this.ask.id, al1);
    }
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  close() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = 0;
    }
    this.ask = null;
    this.win.classList.add("hidden");
    this.tip.hide();
  }
};
var LenhView = class {
  constructor(al1) {
    this.go = null;
    let { win, body } = buildWin5("panelbtn", "pb-lenh", LABELS13["副本令"], () => this.close());
    this.win = win;
    this.head = At("div", "pb-lenh-head");
    let lenhNoteElement = At("div", "pb-lenh-note");
    buildLine3(
      lenhNoteElement,
      afD(
        '<textformat leading="6"><font color="' +
          LABELS114.GREEN +
          "\x22>" +
          LABELS13["消耗数量将会在今日晚上24:00重新开始计数。"] +
          '<br></font><font color="' +
          LABELS114.GREEN +
          "\x22>" +
          LABELS13["我们并不推荐您在同一天内连续进入。"] +
          "</font></textformat>",
      ),
    );
    let lenhAskElement = At("div", "pb-lenh-ask");
    buildLine3(
      lenhAskElement,
      afD(
        '<textformat leading="6"><font color="' +
          LABELS114.ORANGE +
          "\x22>" +
          LABELS13["请问您是需要传入该副本吗？"] +
          "</font></textformat>",
      ),
    );
    this.okBtn = ts("pb-btn pb-lenh-ok", LABELS13["进入"], () => {
      let al6 = this.go;
      this.close();
      if (al6) {
        al6();
      }
    });
    body.append(
      this.head,
      lenhNoteElement,
      At("div", "pb-hline pb-lenh-line"),
      lenhAskElement,
      this.okBtn,
      ts("pb-btn pb-lenh-cancel", LABELS13["取消"], () => this.close()),
    );
    this.veil = getVeil(al1, win);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  show(al1, al2) {
    this.go = al2;
    let al3 = (name) =>
        String(name).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
      al4 = "#" + (al1.tagColor >>> 0).toString(16).padStart(6, "0"),
      al5 =
        al3(al1.name) +
        (al1.tag ? '|<font color="' + al4 + "\x22>" + al3(al1.tag) + "</font>" : "");
    buildLine3(
      this.head,
      afD(
        afC(LABELS13["FubenlingPanel#您今天是第次使用副本令进入"], [
          LABELS114.RED,
          al1.used,
          al5,
          LABELS114.RED,
          al1.cost,
        ]),
      ),
    );
    this.veil.classList.remove("hidden");
    this.win.classList.remove("hidden");
    ak7(this.win);
  }
  close() {
    this.go = null;
    this.win.classList.add("hidden");
    this.veil.classList.add("hidden");
  }
};
var LABELS18 = { 1: "Thiếu Lâm", 2: "Toàn Chân", 3: "Cổ Mộ", 4: "Đào Hoa" };
function pj(head) {
  return "ui.login.head.head_" + String(head).split("").join("_");
}
var mj = -1;
var VALUE_1201 = 1201;
var VALUE_1206 = 1206;
var VALUE_112 = 1;
var VALUE_58 = 5;
var NPC_ID_1738 = 1738;
var THOI_GIAN_DEM_NGUOC_VAO_PHO_BAN = "Thời gian đếm ngược vào phó bản";
export {
  AskView,
  LABELS18,
  LenhView,
  NPC_ID_1738,
  ReviveView,
  THOI_GIAN_DEM_NGUOC_VAO_PHO_BAN,
  VALUE_112,
  VALUE_1201,
  VALUE_1206,
  VALUE_58,
  mj,
  pj,
};
