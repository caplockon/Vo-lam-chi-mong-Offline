import "./032-build-hud.js";
import {
  a as PACKET33,
  b as PACKET34,
  d as UJ,
  f as VV,
  g as OtherPlayerWindow,
  h as readRecord55,
  i as readRecord56,
} from "../character/other-player-window.js";
import { a as LABELS71 } from "../social/team-formations.js";
import { a as a6I, b as a6J } from "../activities/todo-panel.js";
import { a as Tip2 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as getImage, c as getOkBtn, e as buildOff } from "../social/team-window-frame.js";
import { g as a9o } from "../social/team-art.js";
import { a as WindowView9 } from "../items/bag-window.js";
import {
  b as w11,
  c as h7,
  f as ynHuodongPath,
  g as id6,
  j as emitLookOpen,
  k as AbsView5,
  l as AbsView6,
  m as abG,
} from "../activities/boss-list.js";
import {
  a as readRecord162,
  b as readRecord163,
  d as readRecord164,
} from "../activities/activity-readers.js";
import {
  a as PACKET74,
  b as PACKET75,
  c as VALUE_1101,
  d as VALUE_2105,
  e as VALUE_430,
  f as VALUE_830,
  g as VALUE_1102,
  h as VALUE_2106,
  i as VALUE_370,
  l as VALUE_626,
  m as VALUE_21105,
  n as VALUE_1_54,
} from "../activities/activity-packets.js";
import { a as LABELS114, c as afC, e as afD } from "../ui-kit/text-format.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { t as getSrc7, w as buildBox2 } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
function buildPage(al1, state, actions) {
  let tabs = [],
    al5 = null;
  al1.game.teamM = { state: state, actions: actions, tabs: tabs, gan: (al7) => (al5 = al7) };
  let al6 =
    (al7, al8) =>
    (...al9) =>
      al5 ? al5[al7](...al9) : al8;
  return {
    open: al6("open"),
    close: al6("close"),
    toggle: al6("toggle"),
    isOpen: al6("isOpen", false),
    render: al6("render"),
    setNearTeams: al6("setNearTeams"),
    setTeamView: al6("setTeamView"),
    setNearPlayers: al6("setNearPlayers"),
    currentTab: al6("currentTab", "my"),
    memberMenu: al6("memberMenu"),
    addTab(tab) {
      let tab2 = tabs.find((tab2) => tab2.tab.key === tab.key);
      if (tab2) {
        return tab2.page;
      }
      let element = document.createElement("div");
      element.className = "tm-page tm-page-" + tab.key;
      tabs.push({ tab: tab, page: element });
      if (al5) {
        al5.addTab(tab, element);
      }
      return element;
    },
  };
}
var SelectView = class extends WindowView9 {
  constructor(al1, ops) {
    super(al1, { className: "fm-select", title: LABELS71["阵法选择"], skin: "panel-btn" });
    this.ops = ops;
    this.learned = new Set();
    this.selected = VV.length > 0 ? VV[0].id : 0;
    this.tip = new Tip2(al1);
    let body = this.body;
    body.append(getImage("span", "fm-art fm-title-img"));
    for (let [first, second] of [
      ["fm-fc1", "box"],
      ["fm-fc2", "box_transparence"],
      ["fm-fc3", "box_transparence"],
      ["fm-fc4", "box"],
      ["fm-fc5", "box_transparence"],
    ]) {
      body.append(a9o(getImage("div", "fm-frame " + first), second));
    }
    this.list = getImage("div", "fm-list");
    this.rows = new Map();
    for (let al6 of VV) {
      let image = getImage("div", "fm-row");
      image.dataset.id = String(al6.id);
      image.addEventListener("click", () => this.select(al6.id));
      this.rows.set(al6.id, image);
      this.list.append(image);
    }
    body.append(this.list);
    this.okBtn = getOkBtn(
      "tm-small fm-ok",
      "smallButton",
      LABELS71["CombinationSelect#开启此阵"],
      () => {
        if (this.learned.has(this.selected)) {
          this.ops.use(this.selected);
        }
      },
    );
    this.tip.attach(this.okBtn, "button", () =>
      afD(afC(LABELS71["CombinationSelect#开启此阵1"], [LABELS114.GREEN])),
    );
    body.append(this.okBtn);
    body.append(getImage("span", "fm-tf fm-l-name", LABELS71["CombinationSelect#阵法名称"]));
    this.name = body.appendChild(getImage("span", "fm-tf fm-v-name"));
    body.append(getImage("span", "fm-tf fm-l-study", LABELS71["CombinationSelect#阵法学习条件"]));
    this.study = body.appendChild(getImage("span", "fm-tf fm-v-study"));
    body.append(getImage("span", "fm-tf fm-l-open", LABELS71["CombinationSelect#阵法开启限制"]));
    this.open_ = body.appendChild(getImage("span", "fm-tf fm-v-open"));
    body.append(
      getImage("span", "fm-tf fm-l-effect", LABELS71["CombinationSelect#阵法开启后效果"]),
    );
    this.effect = body.appendChild(getImage("span", "fm-tf fm-v-effect"));
    body.append(getImage("span", "fm-tf fm-l-other", LABELS71["CombinationSelect#其他说明"]));
    this.other = body.appendChild(getImage("div", "fm-tf fm-v-other"));
    this.image = getImage("img", "fm-image");
    this.image.alt = "";
    this.image.draggable = false;
    body.append(this.image);
    this.render();
  }
  show(learned) {
    this.learned = learned;
    this.selected = VV.length > 0 ? VV[0].id : 0;
    this.render();
    this.open();
  }
  update(learned) {
    this.learned = learned;
    this.render();
  }
  select(selected) {
    this.selected = selected;
    this.render();
  }
  render() {
    for (let al4 of VV) {
      let row = this.rows.get(al4.id),
        al6 = this.learned.has(al4.id);
      row.textContent =
        al4.label +
        "(" +
        (al6 ? LABELS71["OrderListRender#已学"] : LABELS71["OrderListRender#未学"]) +
        ")";
      row.classList.toggle("is-learned", al6);
      row.classList.toggle("is-selected", al4.id === this.selected);
    }
    let al1 = VV.find((item) => item.id === this.selected);
    if (!al1) {
      return;
    }
    let al2 = this.learned.has(al1.id);
    this.name.textContent = al1.label;
    this.study.textContent = al1.study;
    this.study.classList.toggle("is-off", !al2);
    this.open_.textContent = al1.open;
    this.effect.textContent = al1.effect;
    this.other.textContent = al1.other;
    buildOff(this.okBtn, al2);
    let src = getSrc8("/res/ui/" + al1.id + ".jpg");
    if (this.image.getAttribute("src") !== src) {
      this.image.src = src;
    }
  }
  close() {
    this.tip.hide();
    super.close();
  }
};
var VALUE_6003 = 600;
a97({
  name: "formation",
  init(al1) {
    al1.addStyle("css/formation.css");
    let { socket, bus } = al1,
      state = new OtherPlayerWindow(),
      use = (ala) => socket.send(PACKET33.Use, (writer) => writer.u8(ala)),
      select = buildTouch3()
        ? {
            visible: false,
            show: (learned) =>
              bus.emit("formation:m-show", { learned: learned, use: use, fresh: true }),
            update: (learned) =>
              bus.emit("formation:m-show", { learned: learned, use: use, fresh: false }),
            close: () => bus.emit("formation:m-close"),
          }
        : new SelectView(al1.ui, { use: use }),
      al7 = false,
      now = 0;
    bus.on("formation:open", () => {
      al7 = true;
      let now2 = Date.now();
      if (now2 - now >= VALUE_6003) {
        now = now2;
        socket.send(PACKET33.List);
      }
    });
    let emitFormationState = () =>
      bus.emit("formation:state", { index: state.index, name: UJ(state.index) });
    bus.on("self:info", () => {
      state.reset();
      al7 = false;
      select.close();
      emitFormationState();
    });
    socket.on(PACKET34.List, (reader) => {
      if (state.readList(reader)) {
        if (al7) {
          al7 = false;
          select.show(state.learned);
        } else {
          if (select.visible) {
            select.update(state.learned);
          }
        }
      }
    });
    socket.on(PACKET34.State, (reader) => {
      if (state.readState(reader)) {
        emitFormationState();
      }
    });
    socket.on(PACKET34.Teams, (reader) => {
      let teams = readRecord55(reader);
      if (teams) {
        bus.emit("formation:teams", { teams: teams });
      }
    });
    socket.on(PACKET34.TeamMp, (reader) => {
      let members = readRecord56(reader);
      if (members) {
        bus.emit("team:mp", { members: members });
      }
    });
    al1.onKey("Escape", () => select.close());
    al1.game.formation = { state: state, select: select };
  },
});
var tj = "program526/skin/JingGaoJieMie";
var LABELS12 = Object.freeze({
  bg: "Group16",
  up: "chengfachangtai",
  over: "chengfahuaguo",
  down: "chengfadianji",
});
function Q0(down) {
  return getSrc7(tj + "/" + down + ".tse", "JingGaoJieMie." + down);
}
function buildPanel3(ownerDocument, al2) {
  let element = ownerDocument.createElement("div");
  element.className = "jg-panel";
  element.style.setProperty("--jg-bg", 'url("' + Q0(LABELS12.bg) + "\x22)");
  element.style.setProperty("--jg-up", 'url("' + Q0(LABELS12.up) + "\x22)");
  element.style.setProperty("--jg-over", 'url("' + Q0(LABELS12.over) + "\x22)");
  element.style.setProperty("--jg-down", 'url("' + Q0(LABELS12.down) + "\x22)");
  for (let className of ["jg-nodrag-l", "jg-nodrag-r"]) {
    let element2 = ownerDocument.createElement("div");
    element2.className = className;
    element2.setAttribute("data-nodrag", "");
    element.appendChild(element2);
  }
  let button = ownerDocument.createElement("button");
  button.type = "button";
  button.className = "jg-btn";
  button.addEventListener("click", al2);
  element.appendChild(button);
  return element;
}
a97({
  name: "jinggao",
  init(al1) {
    al1.addStyle("css/jinggao.css");
    let ownerDocument = al1.ui.ownerDocument,
      al3 = false;
    al1.bus.on("scene:enter", () => {
      if (al3 || ((al3 = true), buildTouch3())) {
        return;
      }
      let panel = buildPanel3(ownerDocument, () => panel.remove());
      al1.ui.appendChild(panel);
    });
  },
});
var HOAT_DONG_DA_MO = "Hoạt động đã mở!";
var VALUE_503 = 50;
var map = new Map();
function buildBanner2(al1, kind, name, al4) {
  let al5 = map.get(kind);
  if (al5) {
    al5.remove();
  }
  let element = document.createElement("div");
  element.className = "ac-banner";
  let element2 = document.createElement("div");
  element2.className = "ac-banner-face";
  buildBox2(element2, ynHuodongPath(kind), { id: id6, w: w11, h: h7 });
  let element3 = document.createElement("div");
  element3.className = "ac-banner-text";
  let element4 = document.createElement("div");
  element4.textContent = String(name || "").trim();
  let element5 = document.createElement("div");
  element5.textContent = HOAT_DONG_DA_MO;
  element3.append(element4, element5);
  element.append(element2, element3);
  element.style.left = VALUE_503 + "px";
  element.addEventListener("click", () => {
    element.remove();
    map.delete(kind);
    al4(kind);
  });
  al1.append(element);
  map.set(kind, element);
  let alb = () => {
    element.style.left = "calc(50% - " + Math.round(181 / 2) + "px)";
  };
  if (typeof requestAnimationFrame == "function") {
    requestAnimationFrame(() => requestAnimationFrame(alb));
  } else {
    alb();
  }
  return element;
}
function Z1() {
  for (let al1 of map.values()) {
    al1.remove();
  }
  map.clear();
}
var nU = [
  { key: "daily", label: "Hoạt động (ngày)", order: 10, tab: VALUE_1102, dot: VALUE_1101 },
  { key: "instance", label: "Phó bản", order: 20, tab: VALUE_2106, dot: VALUE_2105 },
  { key: "pk", label: "PK nhiệt huyết", order: 30, tab: VALUE_370, dot: VALUE_430 },
];
var tx = { key: "boss", label: "Thông tin BOSS", order: 50, dot: VALUE_830 };
a97({
  name: "activity",
  init(ctx) {
    ctx.addStyle("css/activity.css");
    let { socket, bus } = ctx,
      now = () => performance.now();
    ctx.scene.scaleIds?.set(VALUE_21105, VALUE_1_54);
    let absView = new AbsView5(
      {
        request: () => socket.send(PACKET74.BossInfo),
        travel: (sceneId, x, y) => bus.emit("travel:to", { sceneId: sceneId, tx: x, ty: y }),
        killerMenu: (row, event) => emitLookOpen(ctx, row, event),
      },
      now,
    );
    a6I({
      ...tx,
      build: (al7) => absView.build(al7),
      request: () => absView.request(),
      tick: () => absView.tick(),
    });
    let map = new Map();
    for (let al7 of nU) {
      let absView = new AbsView6(
        al7.tab,
        {
          request: (al9, page) => socket.send(PACKET74.List, (writer) => writer.u8(al9).u16(page)),
          go: (row) => {
            let ala = abG(row);
            if (ala) {
              if (ala.kind === "npc") {
                bus.emit("travel:to", {
                  sceneId: ala.sceneId,
                  tx: ala.tx,
                  ty: ala.ty,
                  npcId: ala.npcId,
                });
              } else {
                bus.emit("activity:panel", { panel: ala.panel, handled: false });
              }
              a6J();
            }
          },
        },
        now,
      );
      map.set(al7.tab, absView);
      a6I({
        key: al7.key,
        label: al7.label,
        order: al7.order,
        build: (al9) => absView.build(al9),
        request: () => absView.request(),
        tick: () => absView.tick(),
        reset: () => absView.reset(),
      });
    }
    socket.on(PACKET75.Boss, (reader) => {
      let data = readRecord162(reader);
      if (!reader.bad) {
        absView.update(data);
        bus.emit("activity:data", { kind: "boss", data: data });
      }
    });
    socket.on(PACKET75.List, (reader) => {
      let data = readRecord163(reader),
        alb = map.get(data.tab);
      if (!reader.bad && alb) {
        alb.update(data);
        bus.emit("activity:data", { kind: "list", data: data });
      }
    });
    socket.on(PACKET75.Dots, (reader) => {
      let ala = reader.u8();
      if (reader.bad) {
        return;
      }
      let dots = {};
      for (let alc of [...nU, tx]) {
        dots[alc.key] = (ala & alc.dot) !== 0;
      }
      bus.emit("activity:dot", { dots: dots });
    });
    socket.on(PACKET75.Open, (reader) => {
      let record = readRecord164(reader);
      if (!reader.bad) {
        buildBanner2(ctx.ui, record.kind, record.name, (kind) => {
          if (kind === VALUE_626) {
            bus.emit("daily:open", { panel: tx.key });
          } else {
            bus.emit("activity:banner", { kind: kind, handled: false });
          }
        });
      }
    });
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        Z1();
      }
    });
    bus.on("kick", Z1);
  },
});
var LABELS13 = Object.freeze({
  "进入模式说明：": "Vào trạng thái hướng dẫn: ",
  副本令: "PBản Lệnh",
  "消耗数量将会在今日晚上24:00重新开始计数。": "Số lượng tiêu hao sẽ bắt đầu tính lại vào 24:00.",
  "我们并不推荐您在同一天内连续进入。":
    "Chúng tôi không khuyến khích bạn vào liên tục trong 1 ngày.",
  "请问您是需要传入该副本吗？": "Muốn vào phó bản này không?",
  进入: "Vào",
  取消: "Hủy",
  队伍当前处于跨服战场报名状态: "Đội ngũ hiện tại ở trạng thái ghi danh đấu trường liên server",
  "以下操作将会导致整支队伍取消跨服战场的报名：":
    "Thao tác dưới đây sẽ chỉnh đội ngũ huy bỏ báo danh tham gia đấu trường liên server：",
  "1：新增队伍成员": "1: Thêm thành viên",
  "2：请离队伍成员": "2: Mời thành viên rời nhóm",
  "3：队员退出队伍": "3: Thành viên rời nhóm",
  "4：变更队长": "4: Đổi đội trưởng",
  "5：队员换线": "5: Thành viên đổi kênh",
  "6：队员进入副本": "6: Thành viên vào phó bản",
  "要进行以上操作需要先取消跨服战场报名，您确认要继续吗？":
    "Để tiến hành thao tác trên trước tiên phải hủy báo danh đấu trường liên server, bạn xác nhận muốn tiếp tục？",
  "取消报名,继续操作": "Hủy báo danh, tiếp tục thao tác",
  保留报名: "Giữ báo danh",
  "InstanceConvectionPanel#普通奖励模式：进入时消耗一次副本进入次数，最后通关时获得正常通关奖励。双倍奖励模式：进入时消耗两次副本进入次数，最后通关时获得二倍通关奖励。如果在双倍奖励模式下通关失败，不会返还额外消耗的进入次数。副本令：使用副本令进入副本，仅限连斩副本":
    "[Trạng thái thường thường]: Vào sẽ mất 1 lần số lần vào phó bản, khi vượt ải cuối cùng sẽ được thưởng.<br>[Trạng thái thường x2]: Vào sẽ mất 2 lần số lần vào phó bản, khi vượt ải cuối cùng sẽ được thưởng gấp đôi.<br>Nếu vượt ải thất bại trong trạng thái t",
  "InstancePortalPanel#普通奖励模式：进入时消耗一次副本进入次数，最后通关时获得正常通关奖励。双倍奖励模式：进入时消耗两次副本进入次数，最后通关时获得二倍通关奖励。如果在双倍奖励模式下通关失败，不会返还额外消耗的进入次数。":
    "[Trạng thái thường thường]: Vào sẽ mất 1 lần số lần vào phó bản, khi vượt ải cuối cùng sẽ được thưởng.<br>[Trạng thái thường x2]: Vào sẽ mất 2 lần số lần vào phó bản, khi vượt ải cuối cùng sẽ được thưởng gấp đôi.<br>Nếu vượt ải thất bại trong trạng thái t",
  "FubenlingPanel#您今天是第次使用副本令进入":
    "<textformat leading='6'><font color='$0'>Hôm nay đã dùng $1 Phó Bản Lệnh để vào [$2]<br></font><font color='$3'>Lần này cần tiêu hao $4 Phó Bản Lệnh.</font></textformat>",
  "Team_Instance_Mediator#该副本不能使用副本令进入":
    "Phó bản này không thể dùng Phó Bản Lệnh để vào",
  "Team_Instance_Mediator#今天使用副本令最多进入":
    "Hôm nay dùng Phó Bản Lệnh tối đa vào được $0 lần",
  "Team_Instance_Mediator#您必须在免费进入完毕后才能使用副本令进入1":
    "Dùng hết số lần vào miễn phí mới được dùng Phó Bản Lệnh",
  "Team_Instance_Mediator#您当前不是队长，不可以操作副本传送":
    "Ngươi không phải đội trưởng, không thể truyền tống phó bản",
  古墓密室传送: "Truyền tống Cổ Mộ Mật Thất",
  场景名称推荐等级: "Tên cảnh                Cấp đề cử",
  进入练级: "Cấp độ yêu cầu",
  地图规则: "Quy tắc bản đồ",
  级: "cấp",
  "Team_GumuMishi_Mediator#该地图死亡不会增加和平保护状态":
    "Vào bản đồ này sẽ tốn $0 tiền đồng.<br>Bạn muốn vào bản đồ này?",
});
export { LABELS13, buildPage };
