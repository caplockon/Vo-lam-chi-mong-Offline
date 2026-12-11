import "../../social/wedding-kit.js";
import { a as LABELS6 } from "../../social/team-formations.js";
import "../../ui-kit/hover-tip.js";
import "../other-attributes.js";
import {
  a as getImage,
  b as getNode,
  c as getOkBtn,
  d as buildIconBtn,
  e as buildOff,
  f as buildWin,
  g as buildAlert,
} from "../../social/team-window-frame.js";
import {
  a as LABELS7,
  b as getTextContent,
  c as H,
  d as buildArt,
  e as buildArt2,
  g as L,
} from "../../social/team-art.js";
import "../../ui-kit/stat-bar.js";
import "../../items/worn-equipment.js";
import "../../rendering/avatar-figure.js";
import "../attribute-details.js";
import "../../ui-kit/shared-labels.js";
import { e as a0 } from "../../ui-kit/text-format.js";
import { a as MenuView } from "../../items/item-menu.js";
import "../../items/item-descriptions.js";
import { I as a6 } from "../../core/core-packets.js";
import "../../ui-kit/art-loader.js";
import { i as a8, s as buildMwBack } from "../../ui-kit/window-placement.js";
var PACKET = Object.freeze({ List: 2280, Use: 2281 });
var PACKET2 = Object.freeze({ List: 2290, State: 2291, Teams: 2292, TeamMp: 2293 });
for (let [key, entry] of Object.entries(PACKET)) {
  a6[entry] = "C.Formation" + key;
}
for (let [key, entry] of Object.entries(PACKET2)) {
  a6[entry] = "S.Formation" + key;
}
var VALUE_8 = 8;
var LABELS = [
  "无阵法",
  "两仪阵",
  "三才阵",
  "虎翼阵",
  "太乙阵",
  "锋矢阵",
  "流云阵",
  "天罡北斗阵",
  "伏羲八卦阵",
];
var LABELS2 = Object.freeze([
  "",
  "liangyi",
  "sancai",
  "huyi",
  "taiyi",
  "fengshi",
  "liuyun",
  "tiangang",
  "bagua",
]);
function yt(index) {
  let ab = LABELS[index] || LABELS[0];
  return LABELS6[ab];
}
function wn(index) {
  return LABELS[index] || LABELS[0];
}
function Ve(aa) {
  let list = [];
  for (let ac of String(aa).matchAll(/<node\b([\s\S]*?)\/>/g)) {
    let record = {};
    for (let ag of ac[1].matchAll(/([A-Za-z]+)\s*=\s*'([^']*)'/g)) {
      record[ag[1]] = ag[2];
    }
    let id = Number(record.id);
    if (!(!Number.isInteger(id) || id < 1 || id > VALUE_8)) {
      list.push({
        id: id,
        label: record.label || yt(id),
        study: record.study || "",
        open: record.open || "",
        effect: record.effect || "",
        other: record.other || "",
      });
    }
  }
  return list;
}
var kn = Object.freeze(Ve(LABELS6["CombinationSelect#xml赋值阵法"]));
var OtherPlayerWindow = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.learned = new Set();
    this.index = 0;
  }
  readList(reader) {
    let set = new Set();
    for (let ac = reader.u8(); ac > 0 && !reader.bad; ac--) {
      let ad = reader.u8();
      if (reader.u8() === 1 && ad > 0 && ad <= VALUE_8) {
        set.add(ad);
      }
    }
    return reader.bad ? false : ((this.learned = set), true);
  }
  readState(reader) {
    let ab = reader.u8();
    return reader.bad ? false : ((this.index = ab > 0 && ab <= VALUE_8 ? ab : 0), true);
  }
};
function readRecord(reader) {
  let map = new Map();
  for (let ac = reader.u8(); ac > 0 && !reader.bad; ac--) {
    let ad = reader.i32(),
      af = reader.u8();
    map.set(ad, af <= VALUE_8 ? af : 0);
  }
  return reader.bad ? null : map;
}
function readRecord2(reader) {
  let list = [];
  for (let ac = reader.u8(); ac > 0 && !reader.bad; ac--) {
    list.push({ id: reader.i32(), mp: reader.i32(), maxMp: reader.i32() });
  }
  return reader.bad ? null : list;
}
var LABELS3 = Object.freeze({
  密聊: "Mật",
  查看: "Xem tin",
  交友: "Kết bạn",
  交易: "Giao dịch",
  帮邀: "Mời",
  看摊: "Xem hàng",
  赠花: "Tặng hoa",
  "OtherPlayer#xml数据":
    '<list>     <node label="Chat mật" id="1"/>     <node label="Xem" id="2"/>     <node label="Kết bạn" id="3"/>     <node label="Giao dịch" id="4"/>     <node label="Tổ đội" id="5"/>     <node label="Mời bang" id="6"/>     <node label="Xem hàng" id="7"/>     <node label="Tặng hoa" id="8"/>     <node label="Cầu hôn" id="9"/>     <node label="Song tu" id="10"/>    </list>',
  "OtherPlayer#未婚": "<font color='$0'>[Chưa cưới]</font>",
});
var maxLength = 18;
var maxLength2 = 14;
var Qe = [
  [1, "密聊"],
  [2, "查看"],
  [3, "交友"],
  [4, "交易"],
  [6, "帮邀"],
  [7, "看摊"],
  [8, "赠花"],
];
var Ze = [
  { key: "my", label: "Nhóm" },
  { key: "teams", label: "Nhóm gần" },
  { key: "players", label: "Người chơi gần" },
];
function buildSmall(aa, ab) {
  let ac = 1,
    max = 1,
    af = (am) => () => ab(Math.max(1, Math.min(am(), Math.max(max, 1)))),
    okBtn = getOkBtn(
      "tm-small",
      "smallButton",
      "Trang đầu",
      af(() => 1),
    ),
    okBtn2 = buildIconBtn(
      "tm-page-btn",
      "previousButton",
      "Trang trước",
      af(() => ac - 1),
    ),
    image = getImage("span", "tm-page-count", "0/0"),
    okBtn3 = buildIconBtn(
      "tm-page-btn",
      "nextButton",
      "Trang sau",
      af(() => ac + 1),
    ),
    okBtn4 = getOkBtn(
      "tm-small",
      "smallButton",
      "Trang cuối",
      af(() => max),
    ),
    node = getImage("div", "tm-pager " + aa);
  node.append(okBtn, okBtn2, image, okBtn3, okBtn4);
  return {
    node: node,
    get page() {
      return ac;
    },
    set(am, an) {
      ac = am;
      max = an;
      image.textContent = (an > 0 ? am : 0) + "/" + an;
      buildOff(okBtn, am > 1);
      buildOff(okBtn2, am > 1);
      buildOff(okBtn3, am < an);
      buildOff(okBtn4, am < an);
    },
  };
}
function buildTeamWin(aa, state, actions) {
  let ad = (bq, br) => aa.socket.send(bq, br),
    { win, body } = buildWin("tm-team-win", "Đồng đội và Phu thê", () => close());
  aa.ui.append(win);
  let record = {},
    record2 = {};
  function aj(bq, br) {
    let bs = (record[bq] || 0) + 600 - Date.now();
    clearTimeout(record2[bq]);
    if (bs <= 0) {
      record[bq] = Date.now();
      br();
    } else {
      record2[bq] = setTimeout(() => {
        record[bq] = Date.now();
        br();
      }, bs);
    }
  }
  let image = getImage("div", "tm-tabs"),
    record3 = {},
    record4 = {},
    key = "my";
  for (let bq of Ze) {
    record4[bq.key] = getOkBtn("tm-tab", "tabBarButton", bq.label, () => buildActive(bq.key));
    image.append(record4[bq.key]);
    record3[bq.key] = getImage("div", "tm-page tm-page-" + bq.key + " hidden");
  }
  body.append(image, record3.my, record3.teams, record3.players);
  let list = [];
  function buildActive(key2) {
    if (!record3[key2]) {
      key2 = "my";
    }
    key = key2;
    for (let key of Object.keys(record3)) {
      record4[key].classList.toggle("is-active", key === key2);
      record4[key].classList.toggle("is-down", key === key2);
      record3[key].classList.toggle("hidden", key !== key2);
    }
    if (key2 === "my") {
      buildOn();
      aN();
    } else {
      if (key2 === "teams") {
        aY(small.page);
      } else {
        if (key2 === "players") {
          bi(small2.page);
        } else {
          let bu = list.find((item) => item.key === key2);
          if (bu && bu.onShow) {
            bu.onShow();
          }
        }
      }
    }
  }
  function addTab(br) {
    if (!record3[br.key]) {
      list.push(br);
      record4[br.key] = getOkBtn("tm-tab", "tabBarButton", br.label, () => buildActive(br.key));
      image.append(record4[br.key]);
      record3[br.key] = getImage("div", "tm-page tm-page-" + br.key + " hidden");
      body.append(record3[br.key]);
    }
    return record3[br.key];
  }
  let buildScroll = (players) => {
      let image = getImage("div", "tm-scroll");
      players.append(image);
      return image;
    },
    scroll = buildScroll(record3.my);
  scroll.append(getImage("div", "tm-my-note", "[Thêm 1 thành viên, đánh quái +5% EXP]"));
  scroll.append(getImage("span", "tm-order-label", LABELS6["MyTteam#当前队伍阵法"]));
  let image2 = getImage("span", "tm-order-name", yt(0));
  scroll.append(image2);
  scroll.append(
    getOkBtn("tm-btn tm-order-btn", "secondButton", LABELS6["MyTteam#阵法"], () =>
      aa.bus.emit("formation:open"),
    ),
  );
  aa.bus.on("formation:state", ({ name }) => {
    image2.textContent = name;
  });
  let image3 = getImage("div", "tm-cells");
  scroll.append(image3);
  let id = 0,
    list2 = [
      { kind: 1, key: "autoInvite", label: "Khi không có nhóm, tự động chấp nhận lời mời nhóm" },
      { kind: 2, key: "autoJoin", label: "Khi là đội trưởng, tự động cho phép gia nhập nhóm" },
      { kind: 3, key: "showPanel", label: "Hiện danh sách thành viên trong giao diện chính" },
    ],
    image4 = getImage("div", "tm-checks");
  for (let br of list2) {
    br.node = getNode("tm-check", "", () => {
      ad(428, (writer) => writer.u8(br.kind).u8(state[br.key] ? 0 : 1));
    });
    br.node.append(getImage("span", "tm-check-box"), getImage("span", "tm-check-label", br.label));
    image4.append(br.node);
  }
  scroll.append(image4);
  scroll.append(getImage("span", "tm-declare-label", "Lời nhắn"));
  let image5 = getImage("div", "tm-declare-field"),
    image6 = getImage("input", "tm-input tm-declare-input");
  image6.type = "text";
  image6.maxLength = maxLength;
  image6.autocomplete = "off";
  image5.append(image6);
  let okBtn = getOkBtn("tm-small tm-modify", "smallButton", "Chỉnh sửa", () => {
    ad(429, (writer) => writer.str(image6.value.trim().slice(0, maxLength)));
    image6.blur();
  });
  image6.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      okBtn.click();
    } else {
      if (event.key === "Escape") {
        image6.blur();
      }
    }
  });
  scroll.append(image5, okBtn);
  let okBtn2 = getOkBtn("tm-btn", "secondButton", "Tạo nhóm", () => ad(420)),
    okBtn3 = getOkBtn("tm-btn", "secondButton", "Tự rời nhóm", () => ad(424)),
    okBtn4 = getOkBtn("tm-btn", "secondButton", "Thêm", () => {
      if (state.full) {
        actions.notice("Nhóm của bạn đã đầy");
        return;
      }
      buildField();
    }),
    okBtn5 = getOkBtn("tm-btn", "secondButton", "Nhường đội trưởng", () => {
      if (id && id !== actions.selfId()) {
        ad(426, (writer) => writer.i32(id));
      }
    }),
    okBtn6 = getOkBtn("tm-btn", "secondButton", "Xin rời nhóm", () => {
      if (id) {
        if (id === state.leader) {
          actions.notice("Không thể khai trừ bản thân");
          return;
        }
        ad(425, (writer) => writer.i32(id));
      }
    }),
    okBtn7 = getOkBtn("tm-btn", "secondButton", LABELS6["MyTteam#查看资料"], () => {
      if (id) {
        aa.bus.emit("look:open", { id: id });
      }
    }),
    image7 = getImage("div", "tm-my-buttons");
  image7.append(okBtn2, okBtn3, okBtn4, okBtn5, okBtn6, okBtn7);
  record3.my.append(image7);
  let alert = null;
  function buildField() {
    if (alert) {
      alert.close();
    }
    let extra = L(getImage("div", "tm-field tm-alert-field"), "inputBg"),
      image = getImage("input", "tm-input");
    image.type = "text";
    image.maxLength = maxLength2;
    image.placeholder = "Nhập tên người chơi";
    image.autocomplete = "off";
    extra.append(image);
    let run = () => {
      let text = image.value.trim();
      if (text) {
        actions.inviteName(text);
      }
    };
    alert = buildAlert(
      aa.ui,
      ["Nhập tên người chơi muốn mời"],
      [
        { label: "Mời", run: run },
        { label: "Hủy", run: () => {} },
      ],
      extra,
    );
    image.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        alert.close();
        run();
      } else {
        if (event.key === "Escape") {
          alert.close();
        }
      }
    });
    image.focus();
  }
  function buildCell(bs, bu) {
    let image = getImage("div", "tm-cell");
    image.style.left = (bu % 2) * 276 + "px";
    image.style.top = Math.floor(bu / 2) * 65 + "px";
    image.append(
      buildArt("tm-cell-head", bs.head, true),
      buildArt2("tm-cell-party", bs.party),
      getImage("span", "tm-cell-name", bs.name),
      getImage("span", "tm-cell-level", "Cấp: " + bs.level),
    );
    if (bs.id === state.leader) {
      image.append(getImage("span", "tm-cell-leader", "ĐTrưởng"));
    }
    let image2 = getImage(
        "span",
        "tm-cell-map",
        "【" + bs.sceneName + "】\x20" + bs.x + "," + bs.y,
      ),
      bx = !bs.sameMap || !bs.online;
    image2.classList.toggle("is-far", bx);
    image.append(image2);
    if (bx && bs.id !== actions.selfId()) {
      image.append(H("tm-cell-aloof", LABELS7.aloof, bs.online ? "Ở xa" : "Rời mạng"));
    }
    image.classList.toggle("is-selected", bs.id === id);
    image.addEventListener("click", () => {
      id = bs.id;
      buildOn();
    });
    return image;
  }
  function buildOn() {
    let bs = actions.selfId(),
      bu = state.isLeader(bs);
    if (!state.member(id)) {
      id = 0;
    }
    image3.replaceChildren(...state.members.map(buildCell));
    for (let bv of list2) {
      bv.node.classList.toggle("is-on", !!state[bv.key]);
    }
    if (document.activeElement !== image6) {
      image6.value = state.declare;
    }
    okBtn2.classList.toggle("hidden", state.inTeam);
    for (let bw of [okBtn3, okBtn4, okBtn5, okBtn6, okBtn7]) {
      bw.classList.toggle("hidden", !state.inTeam);
    }
    buildOff(okBtn7, id !== 0 && id !== bs);
    buildOff(okBtn, bu);
    buildOff(okBtn4, bu);
    buildOff(okBtn5, bu && id !== 0 && id !== bs);
    buildOff(okBtn6, bu && id !== 0);
  }
  function aN() {
    aj("info", () => ad(430));
  }
  let scroll2 = buildScroll(record3.teams);
  for (let [first, textContent] of [
    ["tm-h-declare", "Tuyên ngôn"],
    ["tm-h-leader", "Đội trưởng"],
    ["tm-h-level", "Cấp TB"],
    ["tm-h-count", "SL"],
    ["tm-h-order", "Trận pháp"],
    ["tm-h-member", "Thành viên"],
    ["tm-h-mlevel", "Cấp"],
    ["tm-h-mparty", "Phái"],
  ]) {
    scroll2.append(getImage("span", "tm-head " + first, textContent));
  }
  let image8 = getImage("div", "tm-list tm-team-list"),
    image9 = getImage("div", "tm-list tm-view-list"),
    small = buildSmall("tm-team-pager", (page) => aY(page)),
    okBtn8 = getOkBtn("tm-btn tm-teams-refresh", "secondButton", "Cập nhật", () => aY(small.page)),
    okBtn9 = getOkBtn("tm-btn tm-teams-apply", "secondButton", "Xin vào", () => {
      if (id2) {
        ad(423, (writer) => writer.i32(id2));
      }
    });
  scroll2.append(image8, image9);
  record3.teams.append(small.node, okBtn8, okBtn9);
  let id2 = 0,
    teams = [],
    maxSlot = state.maxSlot,
    map = new Map();
  aa.bus.on("formation:teams", ({ teams }) => {
    map = teams;
    buildRow();
  });
  function aY(page) {
    aj("teams", () => ad(431, (writer) => writer.u16(page)));
  }
  function aZ(id) {
    id2 = id;
    image9.replaceChildren();
    buildRow();
    if (id) {
      aj("view", () => ad(433, (writer) => writer.i32(id)));
    }
  }
  function buildRow() {
    image8.replaceChildren(
      ...teams.map((team) => {
        let image = getImage("div", "tm-row");
        image.append(
          getImage("span", "tm-col tm-c-declare", team.declare),
          getImage("span", "tm-col tm-c-leader", team.leaderName),
          getImage("span", "tm-col tm-c-level", String(team.level)),
          getImage("span", "tm-col tm-c-count", team.count + "/" + maxSlot),
          getImage("span", "tm-col tm-c-order", yt(map.get(team.id) || 0)),
        );
        image.classList.toggle("is-selected", team.id === id2);
        image.addEventListener("click", () => aZ(team.id));
        return image;
      }),
    );
    buildOff(okBtn9, id2 !== 0);
  }
  function setNearTeams(bv) {
    teams = bv.teams;
    maxSlot = bv.maxSlot;
    map = new Map();
    small.set(bv.page, bv.pages);
    aZ(teams.length > 0 ? teams[0].id : 0);
  }
  function setTeamView(bv) {
    if (bv.teamId === id2) {
      image9.replaceChildren(
        ...bv.members.map((member) => {
          let image = getImage("div", "tm-row tm-row-plain");
          image.append(
            getImage("span", "tm-col tm-c-mname", member.name),
            getImage("span", "tm-col tm-c-mlevel", String(member.level)),
            getImage("span", "tm-col tm-c-mparty", getTextContent(member.party)),
          );
          return image;
        }),
      );
    }
  }
  let scroll3 = buildScroll(record3.players);
  scroll3.append(getImage("span", "tm-search-label", "Tìm người chơi chưa có nhóm cùng bản đồ: "));
  let image10 = getImage("div", "tm-search-field"),
    image11 = getImage("input", "tm-input");
  image11.type = "text";
  image11.maxLength = maxLength2;
  image11.autocomplete = "off";
  image10.append(image11);
  let searchBtnElement = buildIconBtn("tm-search-btn", "searchButton", "Tìm", () => bi(1));
  image11.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      bi(1);
    } else {
      if (event.key === "Escape") {
        image11.blur();
      }
    }
  });
  for (let [first, textContent] of [
    ["tm-h-pname", "Tên người chơi"],
    ["tm-h-plevel", "Đẳng cấp"],
    ["tm-h-pparty", "Môn phái"],
    ["tm-h-pguild", "Bang hội"],
    ["tm-h-pmate", "Phối ngẫu"],
  ]) {
    scroll3.append(getImage("span", "tm-head " + first, textContent));
  }
  let image12 = getImage("div", "tm-list tm-player-list"),
    small2 = buildSmall("tm-player-pager", (page) => bi(page)),
    okBtn10 = getOkBtn("tm-btn tm-players-refresh", "secondButton", "Cập nhật", () =>
      bi(small2.page),
    ),
    okBtn11 = getOkBtn("tm-btn tm-players-invite", "secondButton", "Mời nhóm", () => {
      if (name) {
        actions.invite(name);
      }
    });
  scroll3.append(image10, searchBtnElement, image12);
  record3.players.append(small2.node, okBtn10, okBtn11);
  let name = 0,
    players = [],
    bd = null;
  function emitSocialWhisper(id, name) {
    return {
      1: () => aa.bus.emit("social:whisper", { name: name }),
      2: () => aa.bus.emit("look:open", { id: id }),
      3: () => aa.bus.emit("social:add-friend", { id: id, name: name }),
      4: () => aa.bus.emit("trade:request", { id: id }),
      5: () => actions.invite(id),
      6: () => aa.bus.emit("guild:invite-player", { id: id, name: name }),
      7: () => aa.bus.emit("stall:view", { id: id }),
      8: () => aa.bus.emit("social:send-flower", { id: id, name: name }),
      9: () => aa.bus.emit("wedding:propose", { id: id }),
    };
  }
  function bg(player, event) {
    let bz = emitSocialWhisper(player.id, player.name),
      bA = [...LABELS3["OtherPlayer#xml数据"].matchAll(/label="([^"]*)" id="(\d+)"/g)].map(
        ([, label, third]) => ({ label: label, action: bz[third] || (() => {}) }),
      );
    bd = bd || new MenuView(aa.ui);
    bd.show(event.clientX || 0, event.clientY || 0, bA);
  }
  function memberMenu(bx, event) {
    let bz = emitSocialWhisper(bx.id, bx.name),
      bA = Qe.map(([first, second]) => ({ label: LABELS3[second], action: bz[first] }));
    bd = bd || new MenuView(aa.ui);
    bd.show(event.clientX || 0, event.clientY || 0, bA);
  }
  function bi(page) {
    aj("players", () =>
      ad(432, (writer) => writer.u16(page).str(image11.value.trim().slice(0, maxLength2))),
    );
  }
  function buildRow2() {
    image12.replaceChildren(
      ...players.map((player) => {
        let image = getImage("div", "tm-row"),
          image2 = getImage("span", "tm-col tm-c-pmate", player.mate);
        if (!player.mate) {
          let [first] = a0(LABELS3["OtherPlayer#未婚"]).lines[0];
          image2.textContent = first.t;
          image2.style.color = first.c;
        }
        image2.classList.toggle("is-offline", player.mate !== "" && !player.mateOnline);
        image.append(
          getImage("span", "tm-col tm-c-pname", player.name),
          getImage("span", "tm-col tm-c-plevel", String(player.level)),
          getImage("span", "tm-col tm-c-pparty", getTextContent(player.party)),
          getImage("span", "tm-col tm-c-pguild", player.guild),
          image2,
        );
        image.classList.toggle("is-selected", player.id === name);
        image.addEventListener("click", (event) => {
          name = player.id;
          buildRow2();
          if (event.target !== image2 || !player.mate) {
            bg(player, event);
          } else {
            if (player.mateOnline) {
              bg({ id: player.mateId, name: player.mate }, event);
            }
          }
        });
        return image;
      }),
    );
    buildOff(okBtn11, name !== 0);
  }
  function setNearPlayers(bx) {
    players = bx.players;
    if (!players.some((player) => player.id === name)) {
      name = 0;
    }
    small2.set(bx.page, bx.pages);
    buildRow2();
  }
  function isOpen() {
    return !win.classList.contains("hidden");
  }
  function open(bx, by) {
    if (bx) {
      id = bx;
    }
    let flag = !isOpen();
    win.classList.remove("hidden");
    a8(win);
    buildActive(bx ? "my" : by || (flag ? "my" : key));
  }
  function close() {
    win.classList.add("hidden");
    if (alert) {
      alert.close();
    }
    for (let key of Object.keys(record2)) {
      clearTimeout(record2[key]);
    }
  }
  function toggle() {
    if (isOpen() && buildMwBack(win)) {
      a8(win);
    } else {
      if (isOpen()) {
        close();
      } else {
        open();
      }
    }
  }
  function render() {
    if (isOpen() && key === "my") {
      buildOn();
    }
  }
  small.set(1, 0);
  small2.set(1, 0);
  buildRow();
  buildRow2();
  return {
    open: open,
    close: close,
    toggle: toggle,
    isOpen: isOpen,
    render: render,
    setNearTeams: setNearTeams,
    setTeamView: setTeamView,
    setNearPlayers: setNearPlayers,
    addTab: addTab,
    memberMenu: memberMenu,
    currentTab: () => key,
  };
}
export {
  LABELS2,
  LABELS3,
  OtherPlayerWindow,
  PACKET,
  PACKET2,
  Qe,
  buildTeamWin,
  kn,
  readRecord,
  readRecord2,
  wn,
  yt,
};
