import "./063-get-lift.js";
import {
  a as LABELS89,
  b as a59,
  c as a5a,
  d as a5b,
  e as a5c,
  f as a5d,
  g as a5e,
  h as getCount,
  i as buildBtn3,
  j as getRoot,
  k as a5i,
  l as buildAbs3,
  m as Win2,
  o as Buffer,
} from "../equipment/amulet-window.js";
import { i as buildCUp } from "../equipment/upgrade-progress.js";
import { a as a97 } from "../core/feature-registry.js";
import { f as ah6 } from "../chat/chat-box.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
function readRecord193(reader) {
  let al2 = reader.u8(),
    seals = [];
  for (let index = 0; index < 2; index++) {
    let left = reader.u32(),
      icon = reader.i32();
    seals.push({ left: left, icon: icon });
  }
  return reader.bad ? null : { learned: (al2 & 1) !== 0, seals: seals };
}
var l_ = [-40001, -40002];
var group = 3;
var $nt = [
  {
    name: "Ấn Lăng Ba",
    desc: "Nhảy Lăng Ba Vi Bộ có quầng sáng, vệt sáng, gợn nước và bụi (khi không cưỡi thú).",
  },
  {
    name: "Ấn Lăng Ba – Thú cưỡi",
    desc: "Nhảy Lăng Ba Vi Bộ khi đang cưỡi thú có quầng sáng, vệt sáng, gợn nước, bụi, thú cưỡi cũng để lại bóng.",
  },
];
function Wnt(index, seal, now) {
  let al4 = seal.left * 1000;
  return {
    id: l_[index],
    icon: seal.icon,
    effect: 0,
    flags: 4,
    status: 0,
    group: group,
    at: now,
    span: al4,
    endAt: now + al4,
    total: al4,
    value: 0,
  };
}
a97({
  name: "anlangba",
  init(al1) {
    let { game, socket } = al1,
      anlangba = {
        learned: false,
        seals: [
          { left: 0, icon: 0 },
          { left: 0, icon: 0 },
        ],
      };
    game.anlangba = anlangba;
    socket.on(2760, (reader) => {
      let record = readRecord193(reader);
      if (record === null) {
        return;
      }
      anlangba.learned = record.learned;
      anlangba.seals = record.seals;
      let store = game.buffBar ? game.buffBar.store : null;
      if (!store || typeof store.setExtra != "function") {
        return;
      }
      let now = performance.now();
      record.seals.forEach((seal, index) => {
        if (seal.left > 0) {
          store.setExtra(l_[index], Wnt(index, seal, now), { icon: seal.icon, ...$nt[index] });
        } else {
          store.setExtra(l_[index], null);
        }
      });
    });
  },
});
var LABELS30 = [
  "Kim Hoàng",
  "Hồng Liên",
  "Thanh Lam",
  "Lục Bích",
  "Tử Điện",
  "Chu Sa",
  "Băng Tuyết",
  "Cầu Vồng",
];
function readRecord194(reader) {
  let record = {
    open: reader.u8() === 1,
    color: reader.u8(),
    left: reader.u32(),
    icon: reader.i32(),
    cards: reader.u32(),
  };
  return reader.bad ? null : record;
}
function kG(al1) {
  let al2 = Math.floor(al1 / 86400),
    al3 = Math.floor((al1 % 86400) / 3600),
    al4 = Math.floor((al1 % 3600) / 60);
  return al2 > 0
    ? al2 + " ngày " + al3 + " giờ"
    : al3 > 0
      ? al3 + " giờ " + al4 + " phút"
      : al4 > 0
        ? al4 + " phút"
        : "dưới 1 phút";
}
var c_ = "\x0a";
var id3 = -40010;
var group2 = 3;
function Bd(className, textContent) {
  let element = document.createElement("div");
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
a97({
  name: "tenmau",
  init(al1) {
    let { game, socket, bus } = al1,
      tenmau = { color: 0, left: 0, icon: 0, cards: 0, at: 0 };
    game.tenmau = tenmau;
    function al6(color, al9) {
      socket.send(2771, (writer) => {
        writer.u8(color);
        writer.u8(al9 ? 1 : 0);
      });
    }
    function buildPanel() {
      let al8 = Math.max(0, tenmau.left - Math.floor((performance.now() - tenmau.at) / 1000)),
        color = tenmau.color || 1,
        text = Bd("tsd-panel");
      text.append(
        Bd("tsd-info", al8 > 0 ? "Còn hạn: " + kG(al8) : "Chưa có hạn"),
        document.createTextNode(c_),
        Bd("tsd-info", "Thẻ trong túi: " + tenmau.cards),
        document.createTextNode(c_),
      );
      let gridElement = Bd("tsd-grid"),
        alc = LABELS30.map((text, index) => {
          let button = document.createElement("button");
          button.type = "button";
          button.className = "tsd-cell" + (index + 1 === color ? " is-sel" : "");
          let name = Bd("tsd-n tsd-n" + (index + 1), text);
          name.dataset.text = text;
          ah6(name);
          button.append(name);
          button.addEventListener("click", () => {
            color = index + 1;
            alc.forEach((item, index2) => item.classList.toggle("is-sel", index2 === index));
          });
          gridElement.append(button, document.createTextNode(c_));
          return button;
        });
      text.append(
        gridElement,
        Bd("tsd-note", "Dùng thẻ: trừ 1 thẻ, thêm 7 ngày. Còn hạn thì đổi màu không tốn thẻ."),
      );
      let buttons = [];
      if (tenmau.cards > 0) {
        buttons.push({ label: "Dùng thẻ (+7 ngày)", run: () => al6(color, true) });
      }
      if (al8 > 0) {
        buttons.push({ label: "Đổi màu", run: () => al6(color, false) });
      }
      buttons.push({ label: "Đóng", cancel: true });
      getBox({ title: "Thẻ Sắc Danh", text: text, buttons: buttons, cls: "tsd" });
    }
    socket.on(2770, (reader) => {
      let record = readRecord194(reader);
      if (record === null) {
        return;
      }
      Object.assign(tenmau, {
        color: record.color,
        left: record.left,
        icon: record.icon,
        cards: record.cards,
        at: performance.now(),
      });
      game.tenmauTint = record.left > 0 ? record.color : 0;
      let store = game.buffBar ? game.buffBar.store : null;
      if (store && typeof store.setExtra == "function") {
        if (record.left > 0) {
          let alb = record.left * 1000,
            now = performance.now();
          store.setExtra(
            id3,
            {
              id: id3,
              icon: record.icon,
              effect: 0,
              flags: 4,
              status: 0,
              group: group2,
              at: now,
              span: alb,
              endAt: now + alb,
              total: alb,
              value: 0,
            },
            {
              icon: record.icon,
              name: "Thẻ Sắc Danh",
              desc: "Tên trong khung chat đổi màu, có hiệu ứng chuyển màu và lấp lánh.",
            },
          );
        } else {
          store.setExtra(id3, null);
        }
      }
      if (record.open) {
        buildPanel();
      }
    });
    bus.on("tenmau:open", () => tenmau.left > 0 && buildPanel());
  },
});
var FF9912 = "#ff9912";
var FFFFFF = "#ffffff";
var d_ = "#00ff00";
var zf = "#1e90ff";
var FF0000 = "#ff0000";
var UNDEFINED = "undefined";
function yG(cost, point) {
  return "<font color='" + (point ? d_ : FF0000) + "\x27>" + cost + "</font>";
}
var AbsView = class {
  constructor(spec, al2) {
    this.spec = spec;
    this.root = getRoot(a5a(a59("div", "am-abs am-pane hidden"), 10, 22), spec.bg);
    this.placed = false;
    this.putBtn = a5a(
      buildBtn3("am-abs am-small", spec.putLabel, LABELS89.small, () =>
        this.placed ? al2.take() : al2.put(),
      ),
      spec.putAt[0],
      spec.putAt[1],
    );
    this.cost = a5a(a59("div", "am-abs am-text " + spec.costClass), spec.costAt[0], spec.costAt[1]);
    this.startBtn = a5a(
      buildBtn3("am-abs am-second am-center-x", spec.startLabel, LABELS89.second, () =>
        al2.start(),
      ),
      153,
      310,
    );
    this.faces = a59("div", "am-abs am-faces");
    this.root.append(this.putBtn, this.cost, this.startBtn, this.faces);
  }
  setPlaced(placed) {
    this.placed = placed;
    this.putBtn.textContent = placed ? this.spec.takeLabel : this.spec.putLabel;
  }
};
var RefineView = class {
  constructor(al1, getBarText, hooks) {
    this.t = getBarText;
    this.hooks = hooks;
    this.kind = 0;
    this.win = new Win2(al1, {
      className: "am-refine",
      kind: "panel_btn",
      title: getBarText("#舍利子炼制"),
      width: 327,
      height: 398,
      onClose: () => hooks.close(),
    });
    let canvas = this.win.canvas;
    this.tabs = a5a(a59("div", "am-abs am-tabs"), 10, 2);
    this.tabButtons = new Map();
    for (let [first, second] of [
      [1, "#护身符进阶合成"],
      [2, "#舍利子进阶合成"],
      [3, "#重置武功类型"],
    ]) {
      let btn = buildBtn3("am-tab", getBarText(second), LABELS89.tab, () => hooks.tab(first));
      this.tabButtons.set(first, btn);
      this.tabs.append(btn);
    }
    canvas.append(this.tabs);
    this.combine = this.buildCombine();
    this.upgrade = this.buildUpgrade();
    this.reset = this.buildReset();
    canvas.append(this.combine.root, this.upgrade.root, this.reset.root);
    this.buffer = new Buffer(canvas);
  }
  canvasOf(kind) {
    return kind === 1 ? this.combine : kind === 2 ? this.upgrade : this.reset;
  }
  buildCombine() {
    let al1 = this.t,
      absView = new AbsView(
        {
          bg: "refineBg",
          putAt: [3, 10],
          putLabel: al1("#放入护符"),
          takeLabel: al1("AmuletMakeCanvas#取出护符"),
          startLabel: al1("AmuletMakeCanvas#开始进阶"),
          costAt: [71, 230],
          costClass: "am-lead8",
        },
        this.kindHooks(1),
      );
    absView.root.append(
      getCount(
        "am-text",
        a5d(al1("AmuletMakeCanvas#护身符进阶合成"), [FF9912, UNDEFINED, UNDEFINED, UNDEFINED]),
        71,
        6,
      ),
      getCount(
        "am-text",
        a5d(al1("AmuletMakeCanvas#进阶合成步骤说明"), [FF9912, UNDEFINED, UNDEFINED, UNDEFINED]),
        71,
        76,
      ),
      getCount(
        "am-text",
        a5d(al1("AmuletMakeCanvas#若进阶失败只回收聚灵珠和铜币"), [FFFFFF, zf, zf]),
        71,
        146,
      ),
      getRoot(a5a(a59("div", "am-abs"), 15, 225), "textPearl"),
    );
    return absView;
  }
  buildUpgrade() {
    let al1 = this.t,
      absView = new AbsView(
        {
          bg: "refineBg",
          putAt: [7, 10],
          putLabel: al1("#放入舍利"),
          takeLabel: al1("#取出舍利"),
          startLabel: al1("#开始进阶"),
          costAt: [71, 238],
          costClass: "am-lead8",
        },
        this.kindHooks(2),
      ),
      text =
        "<font color='" +
        FF9912 +
        "\x27>" +
        al1("SheliziMakeCanvas#舍利子进阶合成：") +
        "</font><br><font color='" +
        FFFFFF +
        "\x27>" +
        al1("SheliziMakeCanvas#合成成功后您将获得更高级别舍利子") +
        "</font>";
    absView.root.append(
      getCount("am-text", text, 71, 6),
      getCount(
        "am-text",
        a5d(al1("SheliziMakeCanvas#进阶合成步骤说明"), [FF9912, FFFFFF, d_]),
        71,
        76,
      ),
      getCount(
        "am-text",
        a5d(al1("SheliziMakeCanvas#若进阶失败只回收聚灵珠和铜币不会"), [FFFFFF, zf]),
        71,
        146,
      ),
      getRoot(a5a(a59("div", "am-abs"), 15, 225), "textPearl"),
    );
    return absView;
  }
  buildReset() {
    let al1 = this.t,
      absView = new AbsView(
        {
          bg: "resetBg",
          putAt: [7, 10],
          putLabel: al1("ResetGestCanvas#放入舍利"),
          takeLabel: al1("#取出舍利"),
          startLabel: al1("#开始重置"),
          costAt: [114, 220],
          costClass: "",
        },
        this.kindHooks(3),
      );
    absView.root.append(
      getCount(
        "am-text",
        a5d(al1("ResetGestCanvas#武功类型重置步骤说明"), [FF9912, FFFFFF, FFFFFF, d_, FFFFFF]),
        71,
        12,
      ),
      getCount(
        "am-text",
        a5d(al1("ResetGestCanvas#重置成功后舍利子加成的武功层数不变"), [
          FF9912,
          FFFFFF,
          FFFFFF,
          FFFFFF,
          FFFFFF,
        ]),
        71,
        97,
      ),
      getCount(
        "am-text am-orange",
        al1("ResetGestCanvas#武功层数加成不变，重新生成武功类型"),
        34,
        194,
      ),
      getRoot(a5a(a59("div", "am-abs"), 7, 220), "textRefine"),
      getRoot(a5a(a59("div", "am-abs"), 66, 220), "textLuck"),
      getCount("am-text am-pre", al1("ResetGestCanvas#本次操作使用个幸运晶"), 128, 272),
    );
    this.luckOn = false;
    this.luckHave = 0;
    this.luckCheck = a5a(a59("button", "am-abs am-check"), 107, 271);
    this.luckCheck.type = "button";
    getRoot(this.luckCheck, "checkOff");
    this.luckCheck.addEventListener("click", () => this.onLuckCheck());
    this.luckCount = a5a(a59("div", "am-abs am-plain", "1"), 212, 273);
    this.luckDrop = a5a(
      buildBtn3("am-abs am-drop", "", LABELS89.drop, () => buildCUp(this.luckList, this.luckDrop)),
      227,
      271,
    );
    this.luckDrop.disabled = true;
    this.luckList = a5i(a5a(a59("div", "am-abs am-list hidden"), 207, 290), LABELS89.list, {
      mode: "slice",
    });
    this.setLuckRows(9);
    absView.root.append(this.luckCheck, this.luckCount, this.luckDrop, this.luckList);
    return absView;
  }
  kindHooks(al1) {
    return {
      put: () => this.hooks.put(al1),
      take: () => this.hooks.take(al1),
      start: () => this.hooks.start(al1),
    };
  }
  setLuckRows(luckRows) {
    let list = [];
    for (let index = 1; index <= Math.min(9, luckRows); index++) {
      let listRowElement = a59("button", "am-list-row", String(index));
      listRowElement.type = "button";
      listRowElement.addEventListener("click", () => this.onLuckPick(index));
      list.push(listRowElement);
    }
    a5b(this.luckList, list);
  }
  setLuckChecked(luckChecked) {
    this.luckOn = luckChecked;
    getRoot(this.luckCheck, luckChecked ? "checkOn" : "checkOff");
    this.luckDrop.disabled = !luckChecked;
  }
  onLuckCheck() {
    let al1 = this.t;
    if (!this.reset.placed) {
      this.hooks.alert("<font color='" + FFFFFF + "\x27>" + al1("#请先放入材料") + "</font>");
      this.setLuckChecked(false);
      this.luckCount.textContent = "1";
      return;
    }
    this.setLuckChecked(!this.luckOn);
    if (this.luckOn) {
      if (this.luckHave > 0) {
        this.hooks.luck(1, true);
      } else {
        this.hooks.alert(
          "<font color='" +
            FFFFFF +
            "\x27>" +
            al1("#很抱歉，您的背包中没有幸运晶，无法提升成功几率") +
            "</font>",
        );
        this.setLuckChecked(false);
      }
    } else {
      this.hooks.luck(0, false);
      this.luckCount.textContent = "1";
      a5c(this.luckList, true);
    }
  }
  onLuckPick(index) {
    let al2 = this.t;
    a5c(this.luckList, true);
    if (this.luckHave < index) {
      this.hooks.alert(
        "<font color='" +
          FFFFFF +
          "\x27>" +
          al2("#很抱歉，您的背包中只有") +
          this.luckHave +
          al2("#个幸运晶") +
          "</font>",
      );
      this.luckCount.textContent = String(this.luckHave);
      this.hooks.luck(this.luckHave, false);
    } else {
      this.luckCount.textContent = String(index);
      this.hooks.luck(index, true);
    }
  }
  luckValue() {
    return Number(this.luckCount.textContent) || 0;
  }
  showTab(kind) {
    let al2 = this.t;
    this.kind = kind;
    for (let [kind2, second] of this.tabButtons) {
      second.classList.toggle("is-down", kind2 === kind);
      a5c(this.canvasOf(kind2).root, kind2 !== kind);
    }
    this.win.setTitle(al2(kind === 1 ? "#舍利子炼制" : "#舍利子镶嵌与取出"));
    this.resetTab(kind);
  }
  resetTab(kind) {
    let canvas = this.canvasOf(kind);
    canvas.setPlaced(false);
    a5b(canvas.faces, []);
    this.setData(kind, 0, false, 0, false, 0);
    if (kind === 3) {
      this.luckHave = 0;
      this.luckCount.textContent = "1";
      this.setLuckChecked(false);
      a5c(this.luckList, true);
    }
  }
  setFaces(kind, placed, list) {
    let canvas = this.canvasOf(kind);
    canvas.setPlaced(placed);
    a5b(
      canvas.faces,
      list.map((item) => {
        let al6 = a5a(buildAbs3(item.def, { count: item.count, gray: item.gray }), item.x, item.y);
        if (item.tip) {
          this.hooks.tip(al6, item.tip);
        }
        return al6;
      }),
    );
  }
  setData(kind, cost, point, need, point2, rate) {
    let al7 = this.t,
      al8 =
        kind === 1
          ? "AmuletMakeCanvas#本次操作消耗聚灵珠"
          : kind === 2
            ? "SheliziMakeCanvas#本次操作消耗铜币聚灵珠"
            : "ResetGestCanvas#本次操作消耗铜币";
    a5e(this.canvasOf(kind).cost, a5d(al7(al8), [yG(cost, point), yG(need, point2), rate]));
  }
  setLuckHave(luckHave) {
    this.luckHave = luckHave;
    if (luckHave > 0) {
      this.setLuckRows(luckHave);
      if (this.luckValue() > luckHave) {
        this.luckCount.textContent = String(luckHave);
      }
      this.hooks.luck(this.luckOn ? this.luckValue() : 0, true);
    } else {
      this.setLuckChecked(false);
      this.luckCount.textContent = "1";
      a5c(this.luckList, true);
      this.hooks.luck(0, false);
    }
  }
  setBusy(busy) {
    if (busy) {
      this.buffer.show();
    } else {
      this.buffer.hide();
    }
  }
};
export { FF9912, FFFFFF, RefineView, zf };
