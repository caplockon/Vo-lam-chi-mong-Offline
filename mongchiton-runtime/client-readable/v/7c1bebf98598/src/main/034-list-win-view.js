import "./033-select-view.js";
import { a as LABELS114, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { a as buildTipX } from "../ui-kit/tooltip-close-button.js";
import { a as agO } from "../ui-kit/art-button.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { a as ajM, b as getTransform, i as ajU, u as ak6 } from "../ui-kit/window-placement.js";
import { LABELS13 } from "./033-select-view.js";
function At(al1, className = "", textContent = "") {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function ts(className, name, al3) {
  let al4 = At("button", className, name);
  al4.type = "button";
  al4.addEventListener("mousedown", (event) => event.preventDefault());
  al4.addEventListener("click", al3);
  return al4;
}
function buildOff2(al1, al2) {
  al1.disabled = !al2;
  al1.classList.toggle("is-off", !al2);
}
function ij(win, titlebarElement) {
  let record = null;
  titlebarElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.tagName === "BUTTON") {
      return;
    }
    let rect = win.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      win.style.transform = getTransform(ajM(win));
      win.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      win.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
}
function buildWin5(al1, al2, textContent, al4, al5 = {}) {
  let win = At("div", "pb-win pb-win-" + al1 + " hidden " + al2),
    titlebarElement = At("div", "pb-titlebar");
  titlebarElement.append(At("span", "pb-title", textContent));
  if (al4) {
    let closeElement = ts("pb-close", "", al4);
    titlebarElement.append(closeElement);
  }
  let body = At("div", "pb-body");
  win.append(titlebarElement, body);
  if (al5.drag !== false) {
    ij(win, titlebarElement);
  }
  return { win: win, body: body };
}
function buildAlert7(root, text, buttons) {
  return { close: getBox({ root: root, cls: "pb-alert", text: text, buttons: buttons }).close };
}
function getTextContent25(rewardGrade) {
  return "★".repeat(Math.floor(rewardGrade / 2)) + (rewardGrade % 2 === 1 ? "☆" : "");
}
function sU(elapsedMs) {
  let al2 = Math.max(0, Math.floor(elapsedMs / 1000));
  return [Math.floor(al2 / 3600), Math.floor((al2 % 3600) / 60), al2 % 60];
}
var oj = {
  convection: Object.keys(LABELS13).find((key) => key.startsWith("InstanceConvectionPanel#")),
  portal: Object.keys(LABELS13).find((key) => key.startsWith("InstancePortalPanel#")),
};
function Z0(al1) {
  return (
    "<textformat leading=''><font color='" +
    LABELS114.ORANGE +
    "\x27>" +
    LABELS13["进入模式说明："] +
    "<br></font><font color='" +
    LABELS114.GREEN +
    "\x27>" +
    LABELS13[oj[al1]] +
    "</font></textformat>"
  );
}
var Tip = class {
  constructor(al1) {
    this.root = At("div", "pb-tip hidden");
    this.body = At("div", "pb-tip-text");
    this.root.append(this.body);
    al1.append(this.root);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  show(joined, event) {
    buildLine3(this.body, afD(joined));
    this.root.classList.remove("hidden");
    buildTipX(this.root, () => this.hide());
    this.root.style.left = Math.max(0, Math.round(event.clientX + 10)) + "px";
    this.root.style.top = Math.max(0, Math.round(event.clientY)) + "px";
    ak6(this.root, null);
  }
  hide() {
    this.root.classList.add("hidden");
  }
  attach(al1, al2) {
    let al3 = (al4) => this.show(al2(), al4);
    al1.addEventListener("mouseenter", al3);
    al1.addEventListener("mousemove", al3);
    al1.addEventListener("mouseleave", () => this.hide());
  }
};
var FUNC_37 = 37;
var ComoWinView = class {
  constructor(al1, api) {
    this.api = api;
    this.rooms = [];
    this.selected = 0;
    this.go = null;
    let { win, body } = buildWin5("panel", "pb-como-win", LABELS13["古墓密室传送"], () =>
      this.close(),
    );
    this.win = win;
    body.append(At("div", "pb-box pb-box-left"), At("div", "pb-box pb-box-right"));
    let vlineElement = At("div", "pb-vline");
    vlineElement.style.left = "162px";
    body.append(
      vlineElement,
      At("div", "pb-hline pb-hline-top"),
      At("div", "pb-hline pb-como-hline-bottom"),
      At("div", "pb-hline pb-hline-right"),
    );
    body.append(At("div", "pb-list-head", LABELS13["场景名称推荐等级"]));
    this.listNode = At("div", "pb-list pb-como-list");
    body.append(this.listNode);
    this.enterBtn = ts("pb-btn pb-como-enter", LABELS13["进入练级"], () => this.submit());
    body.append(this.enterBtn);
    body.append(At("div", "pb-grade-label pb-como-rule-label", LABELS13["地图规则"]));
    this.info = At("div", "pb-info pb-como-info");
    body.append(this.info);
    al1.append(win);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  open(al1, al2) {
    this.go = al2;
    this.rooms = al1.filter((item) => item.open);
    if (this.rooms.length === 0) {
      this.api.notice("Thứ lỗi, tính năng đang phát triển", 1);
    }
    this.selected = 0;
    this.render();
    this.win.classList.remove("hidden");
    ajU(this.win);
  }
  close() {
    this.win.classList.add("hidden");
  }
  render() {
    this.listNode.replaceChildren();
    for (let room of this.rooms) {
      let al3 = ts("pb-row" + (room.sceneId === this.selected ? " is-selected" : ""), "", () => {
        this.selected = room.sceneId;
        this.render();
      });
      al3.dataset.scene = String(room.sceneId);
      al3.append(
        At("span", "pb-col pb-como-name", room.name),
        At("span", "pb-col pb-como-grade", aj(room)),
      );
      this.listNode.append(al3);
    }
    let room = this.rooms.find((room) => room.sceneId === this.selected);
    this.info.replaceChildren(room ? At("div", "pb-info-des", room.des) : "");
  }
  submit() {
    let room = this.rooms.find((room) => room.sceneId === this.selected);
    if (!room || !this.go) {
      return;
    }
    let al2 = this.go,
      al3 = () => {
        al2(room.sceneId);
        this.close();
      };
    if (room.cost > 0) {
      this.api.confirm(
        LABELS13["Team_GumuMishi_Mediator#该地图死亡不会增加和平保护状态"]
          .replace("$0", String(room.cost))
          .split("<br>"),
        al3,
      );
      return;
    }
    al3();
  }
};
function aj(room) {
  return "" + room.levelMin + LABELS13["级"] + "-" + room.levelMax + LABELS13["级"];
}
var PACKET3 = Object.freeze({
  List: 650,
  Enter: 651,
  Reply: 652,
  Reward: 653,
  Portal: 654,
  Confirm: 655,
  Leave: 656,
  Revive: 657,
  MazeExp: 658,
});
var PACKET4 = Object.freeze({
  List: 670,
  Ask: 671,
  Status: 672,
  Countdown: 673,
  Fail: 674,
  State: 675,
  Done: 676,
  Rewarded: 677,
  Ports: 678,
  Confirm: 679,
  Death: 680,
  Reviving: 681,
  Race: 695,
});
var mode = 1;
var MODE_3 = 3;
var VALUE_15 = 1;
var VALUE_27 = 2;
var VALUE_313 = 3;
var VALUE_46 = 4;
var VALUE_57 = 5;
var LENH_0 = 0;
var LENH_1 = 1;
var LENH_2 = 2;
var VALUE_18 = 1;
var VALUE_29 = 2;
var ID_13 = 13;
var VALUE_19 = 1;
var VALUE_47 = 4;
var VALUE_110 = 1;
var VALUE_210 = 2;
var VALUE_111 = 1;
var VALUE_211 = 2;
var FUNC_16 = 16;
var FUNC_24 = 24;
var NPC_ID_1740 = 1740;
function readRecord185(reader) {
  let list = [];
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    list.push({ id: reader.i32(), count: reader.i32(), name: reader.str() });
  }
  return list;
}
var Af = Object.freeze({ level: 0, name: "Sơ", minLevel: 0, reward: 100 });
function _U(count, reward) {
  return reward === 100 || count <= 0 ? count : Math.floor((count * reward) / 100 + 0.5);
}
function readRecord186(reader) {
  let record = { npcId: reader.i32(), list: [] };
  for (let al4 = reader.u8(); al4 > 0 && !reader.bad; al4--) {
    record.list.push({
      id: reader.i32(),
      mapId: reader.i32(),
      name: reader.str(),
      tag: reader.str(),
      tagColor: reader.u32(),
      levelMin: reader.u16(),
      levelMax: reader.u16(),
      team: reader.u8(),
      rewardGrade: reader.u8(),
      entered: reader.u16(),
      max: reader.u16(),
      lenh: reader.u8(),
      flags: reader.u8(),
      openTime: reader.str(),
      des: reader.str(),
      rewards: readRecord185(reader),
      mucs: [],
    });
  }
  let al3 = reader.left > 0 ? reader.u8() : 0;
  for (let al5 of record.list) {
    for (let index = 0; index < al3 && !reader.bad; index++) {
      al5.mucs.push({
        level: index,
        name: reader.str(),
        minLevel: reader.u16(),
        reward: reader.u16(),
      });
    }
    if (!al5.mucs.length) {
      al5.mucs.push({ ...Af, minLevel: al5.levelMin });
    }
  }
  return record;
}
function readRecord187(reader) {
  let record = {
    id: reader.i32(),
    name: reader.str(),
    levelMin: reader.u16(),
    rewardGrade: reader.u8(),
    seconds: reader.u8(),
    leader: reader.i32(),
    head: reader.u8(),
    guild: reader.str(),
    max: reader.u16(),
    members: [],
  };
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    record.members.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      party: reader.u8(),
      status: reader.u8(),
    });
  }
  return record;
}
function readRecord188(reader) {
  let id = reader.i32();
  return id === 0
    ? null
    : {
        id: id,
        name: reader.str(),
        elapsedMs: reader.i32(),
        lifeMs: reader.i32(),
        flags: reader.u8(),
        round: reader.u16(),
        rounds: reader.u16(),
        killed: reader.i32(),
        total: reader.i32(),
        goal: reader.str(),
        hint: reader.str(),
      };
}
function readRecord189(reader) {
  let id = reader.i32();
  return id === 0
    ? null
    : {
        id: id,
        best: reader.i32(),
        rank: reader.u16(),
        holder: reader.str(),
        record: reader.i32(),
      };
}
function readRecord190(reader) {
  let record = { sceneId: reader.i32(), ports: [] };
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    record.ports.push({
      id: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      name: reader.str(),
      flags: reader.u8(),
    });
  }
  return record;
}
var cost = 1;
var used = 1;
var LABELS14 = ["Hỗn hợp", "Đơn", "Tổ đội"];
var ListWinView = class {
  constructor(al1, api) {
    this.api = api;
    this.tip = new Tip(al1);
    this.npcId = 0;
    this.items = [];
    this.selected = 0;
    this.onlyMine = false;
    this.mode = mode;
    this.muc = 0;
    let { win, body } = buildWin5("panel", "pb-list-win", "Truyền tống phó bản", () =>
      this.close(),
    );
    this.win = win;
    body.append(At("div", "pb-box pb-box-left"), At("div", "pb-box pb-box-right"));
    body.append(At("div", "pb-strip pb-strip-top"), At("div", "pb-strip pb-strip-bottom"));
    for (let al9 of [126, 184, 235]) {
      let vlineElement = At("div", "pb-vline");
      vlineElement.style.left = al9 + "px";
      body.append(vlineElement);
    }
    body.append(
      At("div", "pb-hline pb-hline-top"),
      At("div", "pb-hline pb-hline-bottom"),
      At("div", "pb-hline pb-hline-right"),
    );
    body.append(
      At("div", "pb-list-head", "  Tên                        Cấp      Nhóm         Số lần"),
    );
    this.listNode = At("div", "pb-list");
    body.append(this.listNode);
    this.check = ts("pb-check", "", () => {
      this.onlyMine = !this.onlyMine;
      this.check.classList.toggle("is-on", this.onlyMine);
      this.selected = 0;
      this.renderList();
      this.renderInfo(null);
    });
    body.append(this.check, At("div", "pb-check-label", "Hiển thị phó bản có thể vào"));
    let btnElement = ts("pb-btn pb-rank-btn", "Xem đua tốc", () => {
      if (!(this.api.rank && this.api.rank(this.muc))) {
        buildOff2(btnElement, false);
      }
    });
    this.enterBtn = ts("pb-btn pb-enter-btn", "Vào", () => this.submit());
    body.append(btnElement, this.enterBtn);
    let modeLabelElement = At("div", "pb-mode-label", "Trạng thái: ");
    this.tip.attach(modeLabelElement, () => Z0("convection"));
    body.append(modeLabelElement);
    this.modeText = At("div", "pb-mode-value", "Thường");
    let modeBtnElement = ts("pb-mode-btn", "", () => this.modeMenu.classList.toggle("hidden"));
    this.modeMenu = At("div", "pb-mode-menu hidden");
    for (let [mode2, textContent] of [
      [mode, "Thường"],
      [MODE_3, "PBản Lệnh"],
    ]) {
      this.modeMenu.append(
        ts("pb-mode-item", textContent, () => {
          this.mode = mode2;
          this.modeText.textContent = textContent;
          this.modeMenu.classList.add("hidden");
        }),
      );
    }
    body.append(At("div", "pb-mode-box"), this.modeText, modeBtnElement, this.modeMenu);
    body.append(At("div", "pb-grade-label", "Phần thưởng phó bản："));
    this.stars = At("div", "pb-stars");
    this.info = At("div", "pb-info");
    body.append(this.stars, this.info);
    body.append(At("div", "pb-muc-label", "Độ Khó Phó Bản"));
    this.mucText = At("div", "pb-mode-value pb-muc-value", Af.name);
    let modeBtnElement2 = ts("pb-mode-btn pb-muc-btn", "", () => this.toggleMucMenu());
    this.mucMenu = At("div", "pb-mode-menu pb-muc-menu hidden");
    body.append(At("div", "pb-mode-box pb-muc-box"), this.mucText, modeBtnElement2, this.mucMenu);
    al1.append(win);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  open(npcId) {
    this.npcId = npcId;
    this.items = [];
    this.selected = 0;
    this.onlyMine = false;
    this.check.classList.remove("is-on");
    this.mode = mode;
    this.modeText.textContent = "Thường";
    this.modeMenu.classList.add("hidden");
    this.mucMenu.classList.add("hidden");
    this.renderList();
    this.renderInfo(null);
    this.win.classList.remove("hidden");
    ajU(this.win);
  }
  close() {
    this.win.classList.add("hidden");
    this.tip.hide();
    this.api.hideItemTip();
  }
  setList(list) {
    if (list.npcId === this.npcId) {
      this.items = list.list;
      this.renderList();
      this.renderInfo(this.items.find((item) => item.id === this.selected) || null);
    }
  }
  canEnter(item) {
    let al2 = this.api.level();
    return (
      al2 >= item.levelMin &&
      (item.levelMax === 0 || al2 <= item.levelMax) &&
      item.entered < item.max &&
      (item.flags & VALUE_18) !== 0
    );
  }
  renderList() {
    this.listNode.replaceChildren();
    for (let item of this.items) {
      if (this.onlyMine && !this.canEnter(item)) {
        continue;
      }
      let al2 = ts("pb-row" + (item.id === this.selected ? " is-selected" : ""), "", () => {
          this.selected = item.id;
          this.renderList();
          this.renderInfo(item);
        }),
        colElement = At("span", "pb-col pb-col-name", item.name);
      if (item.tag) {
        colElement.append("|");
        let al4 = At("span", "", item.tag);
        al4.style.color = "#" + item.tagColor.toString(16).padStart(6, "0");
        colElement.append(al4);
      }
      al2.append(
        colElement,
        At("span", "pb-col pb-col-level", item.levelMin + "cấp"),
        At("span", "pb-col pb-col-team", LABELS14[item.team] || ""),
        At("span", "pb-col pb-col-count", item.entered + "/" + item.max + "lần"),
      );
      this.listNode.append(al2);
    }
  }
  mucList() {
    let item = this.items.find((item) => item.id === this.selected) || this.items[0];
    return item && item.mucs && item.mucs.length ? item.mucs : [Af];
  }
  mucOf(item) {
    let mucs = item && item.mucs && item.mucs.length ? item.mucs : [Af];
    return mucs.find((muc) => muc.level === this.muc) || mucs[0];
  }
  toggleMucMenu() {
    if (!this.mucMenu.classList.contains("hidden")) {
      this.mucMenu.classList.add("hidden");
      return;
    }
    let al1 = this.api.level();
    this.mucMenu.replaceChildren();
    for (let muc of this.mucList()) {
      let al3 = al1 < muc.minLevel,
        al4 = ts("pb-mode-item pb-muc-item" + (al3 ? " is-locked" : ""), muc.name, () => {
          if (al3) {
            this.api.notice(
              "Chưa đạt cấp " + muc.minLevel + ", không thể vào phó bản mức " + muc.name + ".",
              1,
            );
            return;
          }
          this.setMuc(muc.level);
          this.mucMenu.classList.add("hidden");
        });
      al4.dataset.muc = String(muc.level);
      al4.dataset.minLevel = String(muc.minLevel);
      this.tip.attach(
        al4,
        () =>
          (al3
            ? "<font color='#ff0000'>Cần đạt cấp " + muc.minLevel + "</font>"
            : "Cấp " + muc.minLevel + " trở lên") +
          ("<br>Thưởng vượt ải ×" + muc.reward / 100),
      );
      this.mucMenu.append(al4);
    }
    this.mucMenu.classList.remove("hidden");
  }
  setMuc(muc) {
    this.muc = muc;
    let item = this.items.find((item) => item.id === this.selected) || null;
    this.mucText.textContent = this.mucOf(item).name;
    this.renderInfo(item);
  }
  renderInfo(item) {
    this.info.replaceChildren();
    this.stars.textContent = "";
    this.mucText.textContent = this.mucOf(item || this.items[0]).name;
    this.api.hideItemTip();
    if (!!item) {
      this.stars.textContent = getTextContent25(item.rewardGrade);
      this.info.append(At("div", "pb-info-head", "Thưởng qua ải："));
      for (let reward of item.rewards) {
        let infoRewardElement = At("div", "pb-info-reward"),
          node = ts("pb-link", reward.name, (event) =>
            this.api.itemTip(reward.id, event.clientX, event.clientY),
          );
        agO(node);
        infoRewardElement.append(node, "×" + _U(reward.count, this.mucOf(item).reward));
        this.info.append(infoRewardElement);
      }
      this.info.append(
        At("div", "pb-info-head", "Hướng dẫn："),
        At("div", "pb-info-des", item.des),
      );
    }
  }
  submit() {
    let item = this.items.find((item) => item.id === this.selected);
    if (item) {
      if ((item.flags & VALUE_29) === 0) {
        this.api.notice("Thứ lỗi, tính năng đang phát triển", 1);
        return;
      }
      if (this.mode === MODE_3) {
        if (item.lenh === LENH_0) {
          this.api.alert(LABELS13["Team_Instance_Mediator#该副本不能使用副本令进入"]);
          return;
        }
        if (item.lenh === LENH_1) {
          this.api.alert(
            LABELS13["Team_Instance_Mediator#今天使用副本令最多进入"].replace("$0", String(used)),
          );
          return;
        }
        if (item.lenh === LENH_2) {
          this.api.alert(
            LABELS13["Team_Instance_Mediator#您必须在免费进入完毕后才能使用副本令进入1"],
          );
          return;
        }
        this.api.lenhPanel(
          { used: used, name: item.name, tag: item.tag, tagColor: item.tagColor, cost: cost },
          () => this.api.enter(this.npcId, item.mapId, MODE_3, this.mucOf(item).level),
        );
        return;
      }
      this.api.enter(this.npcId, item.mapId, this.mode, this.mucOf(item).level);
    }
  }
};
export {
  At,
  ComoWinView,
  FUNC_16,
  FUNC_24,
  FUNC_37,
  ID_13,
  ListWinView,
  MODE_3,
  NPC_ID_1740,
  PACKET3,
  PACKET4,
  Tip,
  VALUE_110,
  VALUE_111,
  VALUE_15,
  VALUE_19,
  VALUE_210,
  VALUE_211,
  VALUE_27,
  VALUE_313,
  VALUE_46,
  VALUE_47,
  VALUE_57,
  Z0,
  buildAlert7,
  buildOff2,
  buildWin5,
  getTextContent25,
  readRecord186,
  readRecord187,
  readRecord188,
  readRecord189,
  readRecord190,
  sU,
  ts,
};
