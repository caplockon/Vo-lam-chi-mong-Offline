import "./031-part.js";
import {
  c as LABELS69,
  d as UJ,
  e as Vf,
  l as buildTeamWin,
} from "../character/other-player-window.js";
import { a as LABELS71 } from "../social/team-formations.js";
import { a as readRecord103, g as WindowView7 } from "../activities/power-race.js";
import { a as Tip2 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as getImage,
  b as getNode,
  d as buildIconBtn2,
  g as buildAlert6,
} from "../social/team-window-frame.js";
import { a as LABELS100, c as a9l, d as buildArt2, f as a9n } from "../social/team-art.js";
import { a as CENTER, c as buildTipsM } from "../guild/guild-window.js";
import { a as aft } from "../social/friend-panels.js";
import { a as LABELS114, c as afC, e as afD } from "../ui-kit/text-format.js";
import { g as ahP } from "../ui-kit/rich-text.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { t as kind5 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { s as buildMwBack } from "../ui-kit/window-placement.js";
import { buildPage } from "./033-select-view.js";
a97({
  name: "duatop",
  init(al1) {
    let { socket, bus } = al1,
      touch = buildTouch3();
    if (!touch) {
      al1.addStyle("css/duatop.css");
    }
    let win = touch
      ? null
      : new WindowView7(al1.ui, {
          request: (al6, page) => socket.send(2700, (writer) => writer.u8(al6).u16(page)),
        });
    bus.on("hud:button", (payload) => {
      if (win && payload && payload.name === "yn-rank" && !payload.handled) {
        payload.handled = true;
        if (win.visible && buildMwBack(win.win)) {
          win.window.raise();
        } else {
          if (win.visible) {
            win.close();
          } else {
            win.open();
          }
        }
      }
    });
    socket.on(2705, (reader) => {
      let record = readRecord103(reader);
      if (!reader.bad) {
        if (win) {
          if (win.visible) {
            win.paint(record);
          }
        } else {
          bus.emit("duatop:page", record);
        }
      }
    });
    if (win) {
      bus.on("self:info", () => win.close());
    }
    al1.game.duatop = { win: win };
  },
});
var Y0 = class {
  constructor() {
    this.reset();
  }
  reset() {
    this.rev = -1;
    this.teamId = -1;
    this.autoInvite = true;
    this.autoJoin = true;
    this.showPanel = true;
    this.maxSlot = 7;
    this.declare = "";
    this.leader = 0;
    this.members = [];
    this.mp = new Map();
    this.dots = [];
  }
  readMinimap(reader, al2) {
    let list = [];
    for (let al4 = reader.u8(); al4 > 0 && !reader.bad; al4--) {
      list.push({ id: reader.i32(), x: reader.i16(), y: reader.i16() });
    }
    return reader.bad ? false : ((this.dots = list.filter((item) => item.id !== al2)), true);
  }
  mapDots() {
    let list = [];
    for (let dot of this.dots) {
      let al3 = this.member(dot.id);
      if (al3) {
        list.push({ id: dot.id, name: al3.name, tx: dot.x, ty: dot.y });
      }
    }
    return list;
  }
  setMp(mp) {
    let ids = [];
    for (let al3 of mp) {
      if (this.member(al3.id)) {
        this.mp.set(al3.id, { mp: al3.mp, maxMp: al3.maxMp });
        ids.push(al3.id);
      }
    }
    for (let key of this.mp.keys()) {
      if (!this.member(key)) {
        this.mp.delete(key);
      }
    }
    return ids;
  }
  get inTeam() {
    return this.teamId >= 0;
  }
  get full() {
    return this.members.length >= this.maxSlot;
  }
  member(id) {
    return this.members.find((member) => member.id === id);
  }
  isLeader(al1) {
    return this.inTeam && this.leader === al1;
  }
  readInfo(reader) {
    let rev = reader.u32(),
      record = {
        teamId: reader.i32(),
        autoInvite: reader.u8() === 1,
        autoJoin: reader.u8() === 1,
        showPanel: reader.u8() === 1,
        maxSlot: reader.u8(),
        declare: reader.str(),
        leader: reader.i32(),
        members: [],
      };
    for (let al4 = reader.u8(); al4 > 0 && !reader.bad; al4--) {
      let record2 = {
          id: reader.i32(),
          name: reader.str(),
          party: reader.u8(),
          head: reader.u8(),
          level: reader.u16(),
          hp: reader.i32(),
          maxHp: reader.i32(),
          guild: reader.str(),
          sceneId: reader.i32(),
          sceneName: reader.str(),
          x: reader.i16(),
          y: reader.i16(),
        },
        al6 = reader.u8();
      record2.sameMap = (al6 & 1) !== 0;
      record2.online = (al6 & 2) !== 0;
      record.members.push(record2);
    }
    return reader.bad || rev < this.rev
      ? false
      : ((this.rev = rev), Object.assign(this, record), true);
  }
  readMember(reader) {
    let id = reader.i32(),
      level = reader.u16(),
      hp = reader.i32(),
      maxHp = reader.i32(),
      al6 = this.member(id);
    return reader.bad || !al6
      ? null
      : ((al6.level = level), (al6.hp = hp), (al6.maxHp = maxHp), al6);
  }
};
function V6(state, id) {
  let al3 = state.mp.get(id);
  return al3 && al3.maxMp > 0 ? Math.max(0, Math.min(100, (al3.mp / al3.maxMp) * 100)) : 0;
}
function j6(member) {
  return member.maxHp > 0 ? Math.max(0, Math.min(100, (member.hp / member.maxHp) * 100)) : 0;
}
var VALUE_68 = 6;
var VALUE_1005 = 100;
var VALUE_3102 = 310;
var VALUE_265 = 265;
function buildHud(al1, state, al3) {
  let image = getImage("div", "tm-hud hidden"),
    image2 = getImage("div", "tm-hud-title");
  image2.append(a9l("tm-hud-title-img", LABELS100.hudTitle, "Tổ Đội"));
  let flag = false,
    node = buildIconBtn2("tm-hud-fold", "subButton", "Thu gọn", () => {
      flag = !flag;
      a9n(node, flag ? "sumButton" : "subButton");
      aif(node, flag ? "Mở rộng" : "Thu gọn");
      image3.classList.toggle("hidden", flag);
    });
  image2.append(node);
  let image3 = getImage("div", "tm-hud-list");
  image.append(image2, image3);
  al1.ui.append(image);
  let record = null,
    buildTouch = () => document.documentElement.classList.contains("vl-touch");
  image2.addEventListener("pointerdown", (event) => {
    let target = event.target;
    if (
      event.button !== 0 ||
      event.pointerType === "touch" ||
      buildTouch() ||
      (target && target.closest && target.closest("button"))
    ) {
      return;
    }
    let rect = image.getBoundingClientRect(),
      alw = image.offsetWidth > 0 ? rect.width / image.offsetWidth : 1;
    record = {
      id: event.pointerId,
      dx: (event.clientX - rect.left) / (alw || 1),
      dy: (event.clientY - rect.top) / (alw || 1),
      k: alw || 1,
    };
    event.preventDefault();
  });
  window.addEventListener("pointermove", (event) => {
    if (!record || event.pointerId !== record.id) {
      return;
    }
    let rect = al1.ui.getBoundingClientRect(),
      alv = Math.max(
        0,
        Math.min(
          (event.clientX - rect.left) / record.k - record.dx,
          (al1.ui.clientWidth || 0) - 166,
        ),
      ),
      alw = Math.max(
        0,
        Math.min(
          (event.clientY - rect.top) / record.k - record.dy,
          (al1.ui.clientHeight || 0) - 180,
        ),
      );
    image.style.left = Math.round(alv) + "px";
    image.style.top = Math.round(alw) + "px";
    alc();
  });
  let alb = (event) => {
    if (record && event.pointerId === record.id) {
      record = null;
    }
  };
  window.addEventListener("pointerup", alb);
  window.addEventListener("pointercancel", alb);
  window.addEventListener("resize", () => {
    image.style.left = "";
    image.style.top = "";
    alc();
  });
  function alc() {
    let als = !buildTouch() && image.offsetParent !== null && image.offsetHeight > 0,
      offsetTop = image.offsetTop,
      alv = offsetTop + image.offsetHeight;
    if (
      als &&
      image.offsetLeft < VALUE_3102 &&
      offsetTop < VALUE_1005 + VALUE_265 &&
      alv > VALUE_1005
    ) {
      al1.ui.style.setProperty("--vl-team-below", alv + "px");
    } else {
      al1.ui.style.removeProperty("--vl-team-below");
    }
  }
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(() => alc()).observe(image);
  }
  let index = 0,
    image4 = getImage("div", "tm-hud-zhenfa");
  new Tip2(al1.ui).attach(image4, "follow", () => {
    if (index === 0) {
      return afD(
        afC(LABELS71["TeamMemberList#您的队伍当前没有开启任何阵法"], [
          LABELS114.ORANGE,
          LABELS114.GREEN,
          LABELS114.ORANGE,
        ]),
      );
    }
    let als = Vf(index);
    return afD(
      "<textformat leading=''><font color='" +
        LABELS114.ORANGE +
        "\x27>" +
        UJ(index) +
        "<br></font><font color='" +
        LABELS114.GREEN +
        "\x27>" +
        LABELS71["【当前生效】"] +
        "<br></font><font color='" +
        LABELS114.ORANGE +
        "\x27>" +
        LABELS71["TeamMemberList#" + als + "开启条件"] +
        "<br></font><font color='" +
        LABELS114.ORANGE +
        "\x27>" +
        LABELS71["TeamMemberList#" + als + "阵法效果"] +
        "<br></font></textformat>",
    );
  });
  image4.addEventListener("pointerup", () => al1.bus.emit("formation:open"));
  function buildZhenfa() {
    image4.dataset.zhenfa = LABELS69[index] || "";
    image3.classList.toggle("has-zhenfa", index !== 0);
  }
  buildZhenfa();
  al1.bus.on("formation:state", ({ index: index2 }) => {
    index = index2;
    buildZhenfa();
  });
  let map = new Map();
  function alh(member) {
    let list = [
      member.name,
      "Cấp: " + member.level + "  Bang: " + member.guild,
      "SL: " + member.hp + "/" + member.maxHp,
      "Khu vực: [" + member.sceneName + "]\x20" + member.x + "," + member.y,
    ];
    if (member.online) {
      if (!member.sameMap) {
        list.push(
          "[Cách xa]: Không ở cùng khu vực với bạn",
          "Exp tổ đội cộng thêm không bị tính vào số người",
          "Khi mở trận pháp không tính là thành viên hữu hiệu",
        );
      }
    } else {
      list.push("Rời mạng");
    }
    return list.join("\x0a");
  }
  function buildHudMember(member) {
    let image = getImage("div", "tm-hud-member"),
      image2 = getImage("span", "tm-hud-name"),
      image3 = getImage("span", "tm-hud-level"),
      image4 = getImage("div", "tm-hud-bar"),
      image5 = getImage("div", "tm-hud-bar-fill");
    image4.append(image5);
    let image6 = getImage("div", "tm-hud-bar tm-hud-mp"),
      image7 = getImage("div", "tm-hud-bar-fill");
    image6.append(image7);
    let leader = a9l("tm-hud-leader", LABELS100.leader, "ĐTrưởng"),
      aloof = a9l("tm-hud-aloof", LABELS100.aloof, "Ở xa");
    image.append(
      buildArt2("tm-hud-head", member.head),
      image2,
      image3,
      image4,
      image6,
      leader,
      aloof,
    );
    image.addEventListener("click", (event) => al3.menu(record.m, event));
    image.addEventListener("mouseenter", () => al3.refresh());
    let record = {
      m: member,
      head: member.head,
      row: image,
      name: image2,
      level: image3,
      fill: image5,
      mpFill: image7,
      leader: leader,
      aloof: aloof,
    };
    return record;
  }
  function buildFar(hudMember, member) {
    hudMember.m = member;
    hudMember.name.textContent = member.name;
    hudMember.level.textContent = String(member.level);
    hudMember.fill.style.width = j6(member) + "%";
    hudMember.mpFill.style.width = V6(state, member.id) + "%";
    hudMember.leader.classList.toggle("hidden", member.id !== state.leader);
    hudMember.aloof.classList.toggle("hidden", member.sameMap && member.online);
    hudMember.row.classList.toggle("is-far", !member.sameMap || !member.online);
    aif(hudMember.row, alh(member));
  }
  function render() {
    let als = al3.selfId(),
      members = state.members.filter((member) => member.id !== als).slice(0, VALUE_68),
      map2 = new Map(map);
    map.clear();
    let rows = [];
    for (let member of members) {
      let alz = map2.get(member.id),
        hudMember = alz && alz.head === member.head ? alz : buildHudMember(member);
      buildFar(hudMember, member);
      map.set(member.id, hudMember);
      rows.push(hudMember.row);
    }
    let list = [image4, ...rows];
    if (
      image3.children.length !== list.length ||
      list.some((item, index) => image3.children[index] !== item)
    ) {
      image3.replaceChildren(...list);
    }
    image.classList.toggle("hidden", !alr || members.length === 0 || !state.showPanel);
    selfLeaderElement.classList.toggle("hidden", !state.isLeader(als));
  }
  function updateMember(member) {
    let hudMember = map.get(member.id);
    if (hudMember) {
      buildFar(hudMember, member);
    }
  }
  let selfLeaderElement = a9l("tm-self-leader hidden", LABELS100.leader, "ĐTrưởng"),
    element = al1.ui.querySelector(".hud-self");
  if (element) {
    element.append(selfLeaderElement);
  }
  let alo = (target) => target.kind === kind5 && !target.isSelf,
    iconBtn = buildIconBtn2("tm-target-btn hidden", "target-team", "Mời tổ đội", () => {
      let target = al1.scene.target;
      if (target && alo(target)) {
        al3.invite(target.id);
      }
    }),
    element2 = al1.ui.querySelector(".hud-target");
  if (element2) {
    element2.append(iconBtn);
  }
  al1.bus.on("target", () => {
    let target = al1.scene.target;
    iconBtn.classList.toggle("hidden", !(target && alo(target)));
  });
  let alr = false;
  al1.bus.on("scene:enter", () => {
    alr = true;
    render();
  });
  return { render: render, updateMember: updateMember };
}
var VALUE_207 = 20;
function FV(kind, ten, al3) {
  switch (kind) {
    case 1:
      return ["Tên: " + ten, "Cấp: " + al3, "mời bạn vào nhóm", "Đồng ý chứ?"];
    case 2:
      return ["Tên: " + ten, "Cấp: " + al3, "xin gia nhập nhóm", "Đồng ý chứ?"];
    case 3:
      return ["Tên: " + ten, "muốn chuyển đội trưởng cho bạn", "Đồng ý không?"];
    default:
      return null;
  }
}
function buildTip5(al1, al2) {
  let list = [],
    alert = null;
  function al5(record) {
    let index = list.indexOf(record);
    if (index >= 0) {
      list.splice(index, 1);
    }
    record.node.remove();
  }
  function add(kind, id, ten, alb) {
    let text = FV(kind, ten, alb);
    if (!text) {
      return;
    }
    let record = list.find((item) => item.kind === kind && item.id === id);
    if (record) {
      al5(record);
    }
    if (list.length >= VALUE_207) {
      let record = list[0];
      al5(record);
      al2(record.kind, record.id, false);
    }
    let record2 = { kind: kind, id: id, node: null };
    record2.node = getNode("tm-tip", "", () => {
      if (alert) {
        alert.close();
      }
      al5(record2);
      let alg = (alh) => () => {
        alert = null;
        al2(kind, id, alh);
      };
      if (!(
        aft.mo &&
        aft.mo({
          loai: "to-doi",
          tieuDe: kind === 1 ? "Mời tổ đội" : "Tổ đội",
          ten: ten,
          dong:
            kind === 3
              ? [["Tên", ten]]
              : [
                  ["Tên", ten],
                  ["Cấp", String(alb)],
                ],
          loi: text.slice(kind === 3 ? 1 : 2).join("\x0a"),
          dongY: "Đồng ý",
          huy: "Từ chối",
          onDongY: alg(true),
          onHuy: alg(false),
          ...(kind === 1
            ? { xem: "Thông tin", onXem: () => al1.bus.emit("look:open", { id: id }) }
            : {}),
        })
      )) {
        alert = buildAlert6(al1.ui, text, [
          { label: "Đồng ý", run: alg(true) },
          { label: "Từ chối", run: alg(false) },
        ]);
      }
    });
    aif(record2.node, ten + ":\x20" + text[text.length - 2]);
    record2.node.append(a9l("tm-tip-img", LABELS100.tip, "Tổ đội"));
    list.push(record2);
    buildTipsM(CENTER, record2.node, al1.ui);
  }
  function clear() {
    for (let record of list.slice()) {
      al5(record);
    }
    if (alert) {
      alert.close();
      alert = null;
    }
  }
  return { add: add, clear: clear, count: () => list.length };
}
var VALUE_30006 = 3000;
var nameStyle2 = ahP;
a97({
  name: "team",
  init(al1) {
    al1.addStyle("css/team.css");
    let state = new Y0(),
      selfId = () => (al1.game.self ? al1.game.self.id : 0),
      al4 = (alh, ali) => al1.socket.send(alh, ali),
      invite = (id) => al4(421, (writer) => writer.u8(0).i32(id)),
      inviteName = (name) => al4(421, (writer) => writer.u8(1).str(name)),
      actions = {
        selfId: selfId,
        invite: invite,
        inviteName: inviteName,
        notice: (text) => al1.bus.emit("notice", { type: 1, text: text }),
      },
      page = buildTouch3() ? buildPage(al1, state, actions) : buildTeamWin(al1, state, actions);
    al1.game.teamPanel = {
      addTab: (alh) => page.addTab(alh),
      open: (alh) => page.open(0, alh),
      close: () => page.close(),
      isOpen: () => page.isOpen(),
      currentTab: () => page.currentTab(),
    };
    let now = 0,
      hud = buildHud(al1, state, {
        selfId: selfId,
        invite: invite,
        menu: (fourth, event) => page.memberMenu(fourth, event),
        refresh() {
          let now2 = Date.now();
          if (state.inTeam && now2 - now >= VALUE_30006) {
            now = now2;
            al4(430);
          }
        },
      }),
      tip = buildTip5(al1, (alh, ali, alj) => {
        al4(alh === 3 ? 427 : 422, (writer) => writer.u8(alj ? 1 : 0).i32(ali));
      }),
      ids = [];
    function ald() {
      let alh = selfId();
      for (let id of ids) {
        let char = al1.scene.chars.get(id);
        if (char && char.nameStyle === nameStyle2 && !state.member(id)) {
          char.nameStyle = null;
        }
      }
      ids.length = 0;
      for (let member of state.members) {
        if (member.id !== alh) {
          ids.push(member.id);
        }
      }
    }
    al1.scene.hooks.update.push(() => {
      for (let index = 0; index < ids.length; index++) {
        let char = al1.scene.chars.get(ids[index]);
        if (char && char.nameStyle === null) {
          char.nameStyle = nameStyle2;
        }
      }
    });
    let emitTeamDots = () => al1.bus.emit("team:dots", { dots: state.mapDots() });
    function emitTeamState() {
      ald();
      emitTeamDots();
      hud.render();
      page.render();
      al1.bus.emit("team:state", {
        teamId: state.teamId,
        leader: state.leader,
        members: state.members.map((member) => member.id),
      });
    }
    al1.bus.on("self:info", () => {
      state.reset();
      tip.clear();
      emitTeamState();
    });
    al1.socket.on(435, (reader) => {
      if (state.readInfo(reader)) {
        emitTeamState();
      }
    });
    al1.socket.on(441, (reader) => {
      if (state.readMinimap(reader, selfId())) {
        emitTeamDots();
      }
    });
    al1.bus.on("scene:enter", () => {
      if (state.dots.length > 0) {
        state.dots = [];
        emitTeamDots();
      }
    });
    al1.socket.on(436, (reader) => {
      let member = state.readMember(reader);
      if (member) {
        hud.updateMember(member);
        page.render();
      }
    });
    al1.bus.on("team:mp", ({ members }) => {
      for (let id of state.setMp(members)) {
        let alj = state.member(id);
        if (alj) {
          hud.updateMember(alj);
        }
      }
    });
    al1.socket.on(437, (reader) => {
      let ali = reader.u8(),
        alj = reader.i32(),
        alk = reader.str(),
        all = reader.u16();
      if (!reader.bad) {
        tip.add(ali, alj, alk, all);
      }
    });
    al1.socket.on(438, (reader) => {
      let record = { page: reader.u16(), pages: reader.u16(), maxSlot: reader.u8(), teams: [] };
      for (let alj = reader.u8(); alj > 0 && !reader.bad; alj--) {
        record.teams.push({
          id: reader.i32(),
          leader: reader.i32(),
          leaderName: reader.str(),
          level: reader.u16(),
          count: reader.u8(),
          declare: reader.str(),
        });
      }
      if (!reader.bad) {
        page.setNearTeams(record);
      }
    });
    al1.socket.on(439, (reader) => {
      let record = { page: reader.u16(), pages: reader.u16(), players: [] };
      for (let alj = reader.u8(); alj > 0 && !reader.bad; alj--) {
        record.players.push({
          id: reader.i32(),
          name: reader.str(),
          level: reader.u16(),
          party: reader.u8(),
          guild: reader.str(),
          mateId: reader.i32(),
          mate: reader.str(),
          mateOnline: reader.u8() === 1,
        });
      }
      if (!reader.bad) {
        page.setNearPlayers(record);
      }
    });
    al1.socket.on(440, (reader) => {
      let record = { teamId: reader.i32(), members: [] };
      for (let alj = reader.u8(); alj > 0 && !reader.bad; alj--) {
        record.members.push({
          id: reader.i32(),
          name: reader.str(),
          level: reader.u16(),
          party: reader.u8(),
        });
      }
      if (!reader.bad) {
        page.setTeamView(record);
      }
    });
    al1.onKey("KeyT", () => page.toggle());
    al1.onKey("Escape", () => page.close());
    al1.bus.on("social:name-menu", ({ id, name, items }) => {
      if (!(id === selfId() || state.member(id))) {
        items.push({
          label: "Tổ đội",
          order: 5,
          run: () => (id > 0 ? invite(id) : inviteName(name)),
        });
      }
    });
    let element = al1.ui.querySelector(".key-hints");
    if (element) {
      element.textContent += " · T tổ đội";
    }
  },
});
