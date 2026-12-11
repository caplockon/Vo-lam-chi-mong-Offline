import "./1-build-kd-cuon.js";
import { b as buildKdCuon } from "../wedding-feast-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  K as getInput,
  M as buildLopChuGiai,
  W as buildKd,
  X as buildDs,
  Y as n,
  Z as buildKdRong,
  e as t,
  g as u,
  n as v,
  p,
  q as w,
  t as buildAn,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { d as A, f as B, j as LABELS2, k as E } from "../../character/other-player-window.js";
import { a as LABELS3 } from "../team-formations.js";
import {
  a as LABELS4,
  b as getTextContent,
  c as S,
  d as buildArt,
  e as buildArt2,
} from "../team-art.js";
import { e as Z } from "../../ui-kit/text-format.js";
import { x as getSrc } from "../../core/environment.js";
import {
  Cn,
  NUMBERS,
  NUMBERS2,
  NUMBERS3,
  VALUE_11,
  VALUE_7,
  buildKdCuon2,
  toiDa,
  toiDa2,
} from "./1-build-kd-cuon.js";
function buildWin(a1) {
  let teamM = a1.game && a1.game.teamM;
  if (!teamM) {
    return;
  }
  a1.addStyle("css/m/to-doi.css");
  let { state, actions } = teamM,
    { bus } = a1,
    a6 = (bC, bD) => a1.socket.send(bC, bD),
    record = {},
    record2 = {};
  function a9(bC, bD) {
    let bE = (record[bC] || 0) + 600 - Date.now();
    clearTimeout(record2[bC]);
    if (bE <= 0) {
      record[bC] = Date.now();
      bD();
    } else {
      record2[bC] = setTimeout(() => {
        record[bC] = Date.now();
        bD();
      }, bE);
    }
  }
  let list = ["my", "teams", "players"],
    ab = buildKd({
      tieuDe: "Đồng đội và Phu thê",
      ten: "mtd-win mtd-kd",
      the: ["Nhóm", "Nhóm gần", "Người chơi gần"],
      phai: true,
      chamLai: true,
      onChon: (bC) => bz(bC < list.length ? list[bC] : (tabs[bC - list.length] || {}).key),
      onDong: () => bB(),
    }),
    buildKdCot = (bC) => {
      let bD = n("mk-kd-cot mk-kd-gian mtd-pane hidden " + (bC || ""), "", ab.than),
        nutPhai = n("mk-kd-cot mk-kd-gian mtd-nut-phai hidden", "", ab.phai);
      bD.nutPhai = nutPhai;
      return bD;
    };
  function dongKd(noi, numbers, bE, bF, bG) {
    let noi2 = n("mtd-dong-kd" + (bF ? " is-chon" : "") + (bG ? "\x20" + bG : ""), "");
    noi2.style.gridTemplateColumns = numbers
      .map((item) => "minmax(0, " + item + "fr)")
      .join("\x20");
    bE.forEach((textContent, index) => {
      let bK = n("mtd-o-kd mk-kd-mot" + (index < numbers.length - 1 ? " mtd-o-ke" : ""), "", noi2);
      if (textContent instanceof Node) {
        bK.append(textContent);
      } else {
        bK.textContent = textContent;
      }
    });
    noi.append(noi2);
    return noi2;
  }
  let noi = buildKdCot("mtd-kd-nhom"),
    vao = n("mk-kd-hang mtd-kd-dau", "", noi);
  n("mk-kd-xanh mk-kd-mot mk-kd-gian", "[Thêm 1 thành viên, đánh quái +5% EXP]", vao);
  let kdNhanElement = n("mk-kd-nhan mk-kd-mot", "", vao);
  kdNhanElement.append(p("span", "mk-kd-cam", Cn(LABELS3["MyTteam#当前队伍阵法"]) + "\x20"));
  let kdTrangElement = p("span", "mk-kd-trang", A(0));
  kdNhanElement.append(kdTrangElement);
  bus.on("formation:state", ({ name }) => {
    kdTrangElement.textContent = name;
  });
  buildKdRong({
    chu: LABELS3["MyTteam#阵法"],
    kieu: "vang",
    vao: vao,
    onBam: () => bus.emit("formation:open"),
  });
  let ai = buildDs({ vao: noi, ten: "mtd-kd-cuon" }),
    paneKdElement = n("mtd-pane-kd mtd-kd-luoi", "", ai.noi),
    id = 0,
    vao2 = n("mk-kd-bang mk-kd-cot mtd-kd-tick", "", ai.noi),
    list2 = [
      { kind: 3, key: "showPanel", label: "Hiện danh sách thành viên trong giao diện chính" },
      { kind: 2, key: "autoJoin", label: "Khi là đội trưởng, tự động cho phép gia nhập nhóm" },
      { kind: 1, key: "autoInvite", label: "Khi không có nhóm, tự động chấp nhận lời mời nhóm" },
    ];
  list2.forEach((item) => {
    item.tick = getTick({
      chu: item.label,
      x: null,
      y: null,
      vao: vao2,
      onDoi: () => {
        item.tick.datBat(!!state[item.key]);
        a6(428, (writer) => writer.u8(item.kind).u8(state[item.key] ? 0 : 1));
      },
    });
    item.tick.el.classList.add("mtd-tick");
    item.tick.el.querySelector(".mk-tick-chu").classList.add("mtd-bam");
  });
  let vao3 = n("mk-kd-hang mtd-kd-loi-nhan", "", noi);
  n("mk-kd-nhan", "Lời nhắn", vao3);
  let input = getInput({
    x: null,
    y: null,
    w: null,
    h: null,
    toiDa: toiDa,
    vao: vao3,
    onXong: () => aq(),
  });
  input.el.classList.add("mk-kd-gian");
  input.el.style.removeProperty("width");
  input.el.style.removeProperty("height");
  input.input.addEventListener("keydown", (event) => event.stopPropagation());
  function aq() {
    if (!kdRong.disabled) {
      a6(429, (writer) => writer.str(input.input.value.trim().slice(0, toiDa)));
      input.input.blur();
    }
  }
  let kdRong = buildKdRong({ chu: "Chỉnh sửa", vao: vao3, onBam: () => aq() }),
    nutPhai = noi.nutPhai,
    kdRong2 = buildKdRong({
      chu: "Tạo nhóm",
      kieu: "vang",
      rong: true,
      vao: nutPhai,
      onBam: () => a6(420),
    }),
    kdRong3 = buildKdRong({
      chu: "Thêm",
      kieu: "vang",
      rong: true,
      vao: nutPhai,
      onBam: () => {
        if (state.full) {
          actions.notice("Nhóm của bạn đã đầy");
          return;
        }
        buildHopHoi();
      },
    }),
    kdRong4 = buildKdRong({
      chu: "Nhường đội trưởng",
      rong: true,
      vao: nutPhai,
      onBam: () => {
        if (id && id !== actions.selfId()) {
          a6(426, (writer) => writer.i32(id));
        }
      },
    });
  kdRong4.classList.add("mtd-kd-nut-dai");
  let kdRong5 = buildKdRong({
      chu: "Xin rời nhóm",
      rong: true,
      vao: nutPhai,
      onBam: () => {
        if (id) {
          if (id === state.leader) {
            actions.notice("Không thể khai trừ bản thân");
            return;
          }
          a6(425, (writer) => writer.i32(id));
        }
      },
    }),
    kdRong6 = buildKdRong({
      chu: LABELS3["MyTteam#查看资料"],
      rong: true,
      vao: nutPhai,
      onBam: () => {
        if (id) {
          bus.emit("look:open", { id: id });
        }
      },
    });
  n("mk-kd-gian", "", nutPhai);
  let kdRong7 = buildKdRong({ chu: "Tự rời nhóm", rong: true, vao: nutPhai, onBam: () => a6(424) });
  function buildThe(member, index) {
    let bE = member && member.id === id,
      noi = n("mtd-the mk-kd-hang" + (bE ? " is-chon" : "") + (member ? "" : " is-trong"), "");
    noi.dataset.slot = String(index);
    if (!member) {
      return noi;
    }
    noi.dataset.vlTap = "1";
    n("mk-o mtd-kd-o", "", noi).append(buildArt("mtd-dau", member.head, false));
    let noi2 = n("mk-kd-cot mk-kd-gian mtd-kd-tv", "", noi);
    n("mk-kd-ten mk-kd-mot mtd-ten" + (bE ? " mtd-vang" : " mtd-ngoc"), member.name, noi2);
    let noi3 = n("mk-kd-hang", "", noi2);
    n("mk-kd-cam mk-kd-mot", "Cấp: ", noi3).append(p("span", "mk-kd-trang", String(member.level)));
    if (member.id === state.leader) {
      n("mk-kd-xanh mtd-kd-nhan-dt", "ĐTrưởng", noi3);
    }
    let bI = !member.sameMap || !member.online;
    if (bI && member.id !== actions.selfId()) {
      noi3.append(S("mtd-xa", LABELS4.aloof, member.online ? "Ở xa" : "Rời mạng"));
    }
    n(
      "mk-kd-cam mk-kd-mot mtd-ten" + (bI ? " is-xa" : ""),
      "【" + member.sceneName + "】",
      noi2,
    ).append(p("span", bI ? "" : "mk-kd-trang", "\x20" + member.x + "," + member.y));
    n("mtd-kd-phai-o", "", noi).append(buildArt2("mtd-phai", member.party));
    noi.addEventListener("click", () => {
      id = member.id;
      aB();
    });
    return noi;
  }
  function aB() {
    let bC = actions.selfId(),
      bD = state.isLeader(bC);
    if (!state.member(id)) {
      id = 0;
    }
    let thes = [];
    for (let index = 0; index < VALUE_7; index++) {
      thes.push(buildThe(state.members[index], index));
    }
    paneKdElement.replaceChildren(...thes);
    ai.capNhat(true);
    for (let bG of list2) {
      bG.tick.datBat(!!state[bG.key]);
    }
    if (document.activeElement !== input.input) {
      input.datGiaTri(state.declare);
    }
    kdRong2.classList.toggle("hidden", state.inTeam);
    for (let bH of [kdRong7, kdRong3, kdRong4, kdRong5, kdRong6]) {
      bH.classList.toggle("hidden", !state.inTeam);
    }
    kdRong6.datTat(!(id !== 0 && id !== bC));
    kdRong.datTat(!bD);
    kdRong3.datTat(!bD);
    kdRong4.datTat(!(bD && id !== 0 && id !== bC));
    kdRong5.datTat(!(bD && id !== 0));
  }
  let win = null;
  function buildHopHoi() {
    if (win) {
      win.huy();
    }
    let w2 = 385,
      win2 = getWin({
        tieuDe: "Thông báo",
        w: w2,
        h: 283,
        tieuDeW: 202,
        hoaVan: false,
        ten: "mk-hop-hoi",
        onDong: () => bI(false),
      });
    win = win2;
    win2.el.dataset.stack = "modal";
    win2.el.style.zIndex = "54";
    win2.el.insertBefore(p("div", "mk-che"), win2.el.firstChild);
    let vao = w(p("div", "mk-bang"), { x: win2.x + 20, y: win2.y + 39, w: w2 - 40, h: 149 });
    vao.append(
      w(p("div", "mtd-t mtd-vang mtd-giua", "Nhập tên người chơi muốn mời"), {
        x: 0,
        y: 25,
        w: w2 - 40,
        h: 27,
      }),
    );
    let input = getInput({
      x: 20,
      y: 70,
      w: w2 - 80,
      h: 46,
      toiDa: toiDa2,
      goiY: "Nhập tên người chơi",
      vao: vao,
      onXong: () => bI(true),
    });
    input.input.addEventListener("keydown", (event) => event.stopPropagation());
    win2.them(vao);
    let y = win2.y + 198;
    win2.them(
      buildNut({ kieu: "to", chu: "Mời", x: win2.x + 20.5, y: y, w: 150, onBam: () => bI(true) }),
    );
    win2.them(
      buildNut({
        kieu: "to",
        chu: "Hủy",
        x: win2.x + w2 - 20.5 - 150,
        y: y,
        w: 150,
        onBam: () => bI(false),
      }),
    );
    let bH = false;
    function bI(bJ) {
      if (bH) {
        return;
      }
      bH = true;
      win2.huy();
      win = null;
      let text = input.input.value.trim();
      if (bJ && text) {
        actions.inviteName(text);
      }
    }
    win2.hien();
    input.input.focus();
  }
  function buildKdHang(noi, bD) {
    let bE = 1,
      max = 1,
      vao = n("mk-kd-hang mtd-kd-trang", "", noi),
      bH = (bO) => () => bD(Math.max(1, Math.min(bO(), Math.max(max, 1)))),
      buildKdMui = (bO, bP, bQ) => {
        let bR = buildAn(p("button", "mk-kd-mui " + bO));
        bR.type = "button";
        bR.setAttribute("aria-label", bQ);
        bR.addEventListener("click", bP);
        vao.append(bR);
        return bR;
      },
      kdRong = buildKdRong({ chu: "Đầu", vao: vao, onBam: bH(() => 1) }),
      kdMui = buildKdMui(
        "is-trai",
        bH(() => bE - 1),
        "Trang trước",
      ),
      kdSoElement = n("mk-kd-so mtd-kd-so-trang", "0/0", vao),
      kdMui2 = buildKdMui(
        "is-phai",
        bH(() => bE + 1),
        "Trang sau",
      ),
      kdRong2 = buildKdRong({ chu: "Cuối", vao: vao, onBam: bH(() => max) });
    return {
      get page() {
        return bE;
      },
      set(bO, bP) {
        bE = bO;
        max = bP;
        kdSoElement.textContent = (bP > 0 ? bO : 0) + "/" + bP;
        kdRong.datTat(!(bO > 1));
        kdMui.disabled = !(bO > 1);
        kdMui2.disabled = !(bO < bP);
        kdRong2.datTat(!(bO < bP));
      },
    };
  }
  let noi2 = buildKdCot("mtd-kd-gan"),
    aG = buildDs({ vao: noi2, ten: "mtd-kd-cuon" });
  n("mk-kd-tieu mtd-kd-tieu", "Danh sách nhóm cùng bản đồ", aG.noi);
  dongKd(
    aG.noi,
    NUMBERS,
    ["Tuyên ngôn", "Đội trưởng", "Cấp TB", "SL", "Trận pháp"],
    false,
    "mtd-dong-dau",
  );
  let noi3 = n("mk-kd-cot mtd-kd-ds", "", aG.noi);
  n("mk-kd-tieu mtd-kd-tieu", "Danh sách thành viên", aG.noi);
  dongKd(aG.noi, NUMBERS2, ["Thành viên", "Cấp", "Phái"], false, "mtd-dong-dau");
  let noi4 = n("mk-kd-cot mtd-kd-ds", "", aG.noi),
    kdHang = buildKdHang(noi2, (page) => aP(page));
  buildKdRong({ chu: "Cập nhật", rong: true, vao: noi2.nutPhai, onBam: () => aP(kdHang.page) });
  let kdRong8 = buildKdRong({
      chu: "Xin vào",
      kieu: "vang",
      rong: true,
      to: true,
      vao: noi2.nutPhai,
      onBam: () => {
        if (id2) {
          a6(423, (writer) => writer.i32(id2));
        }
      },
    }),
    id2 = 0,
    teams = [],
    maxSlot = state.maxSlot,
    map = new Map();
  bus.on("formation:teams", ({ teams }) => {
    map = teams;
    buildDongNhom();
  });
  function aP(page) {
    a9("teams", () => a6(431, (writer) => writer.u16(page)));
  }
  function aQ(id) {
    id2 = id;
    noi4.replaceChildren();
    buildDongNhom();
    if (id) {
      a9("view", () => a6(433, (writer) => writer.i32(id)));
    }
  }
  function buildDongNhom() {
    noi3.replaceChildren();
    teams.slice(0, VALUE_11).forEach((team) => {
      let dongNhomElement = dongKd(
        noi3,
        NUMBERS,
        [
          team.declare,
          team.leaderName,
          String(team.level),
          team.count + "/" + maxSlot,
          A(map.get(team.id) || 0),
        ],
        team.id === id2,
        "mtd-dong-nhom",
      );
      dongNhomElement.dataset.vlTap = "1";
      dongNhomElement.addEventListener("click", () => aQ(team.id));
    });
    kdRong8.datTat(id2 === 0);
    aG.capNhat(true);
  }
  function setNearTeams(bC) {
    teams = bC.teams;
    maxSlot = bC.maxSlot;
    map = new Map();
    kdHang.set(bC.page, bC.pages);
    aQ(teams.length > 0 ? teams[0].id : 0);
  }
  function setTeamView(bC) {
    if (bC.teamId === id2) {
      noi4.replaceChildren();
      bC.members.slice(0, VALUE_7).forEach((member) => {
        dongKd(
          noi4,
          NUMBERS2,
          [member.name, String(member.level), getTextContent(member.party)],
          false,
          "mtd-dong-tv",
        );
      });
      aG.capNhat(true);
    }
  }
  let noi5 = buildKdCot("mtd-kd-nguoi"),
    vao4 = n("mk-kd-hang", "", noi5);
  n("mk-kd-nhan mk-kd-mot", "Tìm người chơi chưa có nhóm cùng bản đồ:", vao4);
  let input2 = getInput({
    x: null,
    y: null,
    w: null,
    h: null,
    toiDa: toiDa2,
    vao: vao4,
    onXong: () => b7(1),
  });
  input2.el.classList.add("mk-kd-gian", "mtd-kd-tim");
  input2.el.style.removeProperty("width");
  input2.el.style.removeProperty("height");
  input2.input.addEventListener("keydown", (event) => event.stopPropagation());
  let aX = buildDs({ vao: noi5, ten: "mtd-kd-cuon" });
  dongKd(
    aX.noi,
    NUMBERS3,
    ["Tên người chơi", "Đẳng cấp", "Môn phái", "Bang hội", "Phối ngẫu"],
    false,
    "mtd-dong-dau mtd-dong-ng",
  );
  let noi6 = n("mk-kd-cot mtd-kd-ds", "", aX.noi),
    kdHang2 = buildKdHang(noi5, (page) => b7(page));
  buildKdRong({ chu: "Tìm", rong: true, vao: noi5.nutPhai, onBam: () => b7(1) });
  buildKdRong({ chu: "Cập nhật", rong: true, vao: noi5.nutPhai, onBam: () => b7(kdHang2.page) });
  let kdRong9 = buildKdRong({
      chu: "Mời nhóm",
      kieu: "vang",
      rong: true,
      to: true,
      vao: noi5.nutPhai,
      onBam: () => {
        if (name) {
          actions.invite(name);
        }
      },
    }),
    name = 0,
    players = [];
  function emitSocialWhisper(id, name) {
    return {
      1: () => bus.emit("social:whisper", { name: name }),
      2: () => bus.emit("look:open", { id: id }),
      3: () => bus.emit("social:add-friend", { id: id, name: name }),
      4: () => bus.emit("trade:request", { id: id }),
      5: () => actions.invite(id),
      6: () => bus.emit("guild:invite-player", { id: id, name: name }),
      7: () => bus.emit("stall:view", { id: id }),
      8: () => bus.emit("social:send-flower", { id: id, name: name }),
      9: () => bus.emit("wedding:propose", { id: id }),
    };
  }
  function b4(player, bD) {
    let bE = emitSocialWhisper(player.id, player.name),
      bF = Object.fromEntries(
        [...LABELS2["OtherPlayer#xml数据"].matchAll(/label="([^"]*)" id="(\d+)"/g)].map(
          ([, second, third]) => [third, second],
        ),
      ),
      bG = [
        [2, 4, 3, 5, 1],
        [6, 8, 9, 7, 10],
      ].map((item) =>
        item
          .filter((item) => bF[item])
          .map((item) => ({ chu: bF[item], onBam: bE[item] || (() => {}) })),
      );
    buildLopThucDon(bD, bG);
  }
  function memberMenu(bC, event) {
    let bE = emitSocialWhisper(bC.id, bC.name),
      bF = Object.fromEntries(E),
      bG = [
        [1, 2, 3, 4],
        [6, 7, 8],
      ].map((item) => item.map((item) => ({ chu: LABELS2[bF[item]], onBam: bE[item] })));
    buildLopThucDon({ x: event.clientX, y: event.clientY }, bG);
  }
  function buildLopThucDon(bC, bD) {
    let bE = v().hit / 40,
      w2 = 112 * bE,
      bG = 8 * bE,
      h = 40 * bE,
      x = 6 * bE,
      bJ = 3.4,
      frame = buildFrame({ ten: "mk-lop-thuc-don", z: 58 });
    frame.dataset.stack = "none";
    let bL = () => frame.remove(),
      cheElement = p("div", "mk-che");
    cheElement.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      bL();
    });
    frame.append(cheElement);
    let bN = (count) => 2 * x + count * h,
      bO = Math.max(...bD.map((item) => bN(item.length))),
      bP = v(),
      neo = bC && bC.x ? { ...t(bP, bC.x, bC.y), w: 0, h: 0 } : { x: 640, y: 360, w: 0, h: 0 },
      bR = u(neo, { w: 2 * w2 + bG + 2 * bJ, h: bO + 2 * bJ }, { ex: bP.ex, ey: bP.ey }),
      bS = t(bP, 0, 0),
      bT = t(bP, window.innerWidth, window.innerHeight),
      bU = (bW, max, bY) => Math.max(max, Math.min(bY, bW)),
      record = {
        x: bU(bR.x + bJ, bS.x + bJ, bT.x - bJ - (2 * w2 + bG)),
        y: bU(bR.y + bJ, bS.y + bJ, bT.y - bJ - bO),
      };
    bD.forEach((item, index) => {
      let hopSangElement = w(p("div", "mk-hop-sang mtd-tdon"), {
        x: record.x + index * (w2 + bG),
        y: record.y,
        w: w2,
        h: bN(item.length),
      });
      item.forEach((item, index) => {
        let buff = p("button", "mtd-tdon-muc");
        buff.type = "button";
        buff.append(p("span", "", item.chu));
        w(buff, { x: x, y: x + index * h, w: w2 - 2 * x, h: h });
        buildAn(buff);
        buff.addEventListener("click", () => {
          bL();
          item.onBam();
        });
        hopSangElement.append(buff);
      });
      frame.append(hopSangElement);
    });
  }
  function b7(page) {
    a9("players", () =>
      a6(432, (writer) => writer.u16(page).str(input2.input.value.trim().slice(0, toiDa2))),
    );
  }
  function buildRoiMang() {
    noi6.replaceChildren();
    players.slice(0, VALUE_11).forEach((player) => {
      let bD = p(
        "span",
        player.mate !== "" && !player.mateOnline ? "mtd-roi-mang" : "",
        player.mate,
      );
      if (!player.mate) {
        let [first] = Z(LABELS2["OtherPlayer#未婚"]).lines[0];
        bD.textContent = first.t;
      }
      let dongNgElement = dongKd(
        noi6,
        NUMBERS3,
        [player.name, String(player.level), getTextContent(player.party), player.guild, bD],
        player.id === name,
        "mtd-dong-ng",
      );
      dongNgElement.dataset.vlTap = "1";
      dongNgElement.addEventListener("click", (event) => {
        name = player.id;
        buildRoiMang();
        if (
          !(
            bD.contains(event.target) ||
            (event.target instanceof Element && event.target === bD.parentElement)
          ) ||
          !player.mate
        ) {
          b4(player, { x: event.clientX, y: event.clientY });
        } else {
          if (player.mateOnline) {
            b4({ id: player.mateId, name: player.mate }, { x: event.clientX, y: event.clientY });
          }
        }
      });
    });
    kdRong9.datTat(name === 0);
    aX.capNhat(true);
  }
  function setNearPlayers(bC) {
    players = bC.players;
    if (!players.some((player) => player.id === name)) {
      name = 0;
    }
    kdHang2.set(bC.page, bC.pages);
    buildRoiMang();
  }
  let noi7 = buildKdCot("mtd-kd-tp"),
    vao5 = n("mk-kd-hang mk-kd-gian mtd-kd-tp-hang", "", noi7),
    bc = buildDs({ vao: vao5, ten: "mtd-kd-tp-ds" }),
    set = new Set(),
    id3 = B.length > 0 ? B[0].id : 0,
    use = null,
    bg = B.map((item) => {
      let tpElement = buildAn(p("button", "mtd-tp"));
      tpElement.type = "button";
      tpElement.addEventListener("click", () => {
        id3 = item.id;
        buildChon();
      });
      bc.noi.append(tpElement);
      return tpElement;
    }),
    bh = buildDs({ vao: vao5, ten: "mtd-kd-tp-phai" }),
    vao6 = n("mk-kd-hang", "", bh.noi);
  n("mk-kd-nhan", Cn(LABELS3["CombinationSelect#阵法名称"]), vao6);
  let kdTieuElement = n("mk-kd-tieu mk-kd-mot mk-kd-gian", "", vao6),
    neo = buildKdRong({
      chu: LABELS3["CombinationSelect#开启此阵"],
      kieu: "vang",
      vao: vao6,
      onBam: () => {
        if (set.has(id3) && use) {
          use(id3);
        }
      },
    });
  neo.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    let [first] = Z(LABELS3["CombinationSelect#开启此阵1"].replace("$0", "#38ff26")).lines;
    buildLopChuGiai({
      neo: neo,
      w: 320,
      dong: [{ chu: first.map((item) => item.t).join("\x20"), mau: "rgb(56, 255, 38)" }],
    });
  });
  let buildKdTpDong = (bC, className) => {
      let noi = n("mtd-kd-tp-dong", "", bh.noi);
      n("mk-kd-cam", Cn(bC), noi);
      return n(className, "", noi);
    },
    kdTpDong = buildKdTpDong(LABELS3["CombinationSelect#阵法学习条件"], "mk-kd-nhan"),
    kdTpDong2 = buildKdTpDong(LABELS3["CombinationSelect#阵法开启限制"], "mtd-vang-to"),
    kdTpDong3 = buildKdTpDong(LABELS3["CombinationSelect#阵法开启后效果"], "mk-kd-xanh"),
    kdTpDong4 = buildKdTpDong(LABELS3["CombinationSelect#其他说明"], "mk-kd-trang"),
    anhTpElement = p("img", "mtd-anh-tp mtd-kd-anh");
  anhTpElement.alt = "";
  anhTpElement.draggable = false;
  bh.noi.append(anhTpElement);
  anhTpElement.addEventListener("load", () => bh.capNhat(true));
  function buildChon() {
    B.forEach((item, index) => {
      let bG = set.has(item.id);
      bg[index].textContent =
        item.label +
        "(" +
        (bG ? LABELS3["OrderListRender#已学"] : LABELS3["OrderListRender#未学"]) +
        ")";
      bg[index].classList.toggle("is-chon", item.id === id3);
    });
    bc.capNhat(true);
    let bC = B.find((item) => item.id === id3);
    if (!bC) {
      return;
    }
    kdTieuElement.textContent = bC.label;
    kdTpDong.textContent = bC.study;
    kdTpDong2.textContent = bC.open;
    kdTpDong3.textContent = bC.effect;
    kdTpDong4.textContent = bC.other;
    neo.datTat(!set.has(bC.id));
    let src = getSrc("/res/ui/" + bC.id + ".jpg");
    if (anhTpElement.getAttribute("src") !== src) {
      anhTpElement.src = src;
    }
    bh.capNhat();
  }
  let bs = () => a1.game.formation && a1.game.formation.select;
  bus.on("formation:m-show", ({ learned, use: use2, fresh }) => {
    set = learned;
    use = use2;
    if (fresh) {
      id3 = B.length > 0 ? B[0].id : 0;
      if (!ab.mo) {
        ab.hien();
      }
      bz("fm");
    } else {
      buildChon();
    }
  });
  bus.on("formation:m-close", () => {
    if (by === "fm" && ab.mo) {
      bz("my");
    }
  });
  let record3 = {},
    tabs = [];
  function addTab(tab, page) {
    if (record3[tab.key]) {
      return;
    }
    let vao = buildKdCot("mtd-kd-ngoai");
    if (tab.key === "consort" && a1.game.weddingM) {
      buildKdCuon2(a1, vao, page);
    } else {
      if (tab.key === "feast" && a1.game.feastM) {
        buildKdCuon(a1, vao, { dongKd: dongKd });
      } else {
        let noi = n("mtd-kd-ngoai-vung", "", vao),
          paneElement = n("mtd-pane mtd-kd-ngoai-goc", "", noi);
        paneElement.append(w(p("div", "mtd-i mtd-i-nen-nhom"), { x: 286, y: 107, w: 890, h: 583 }));
        let trangPcElement = w(p("div", "mtd-trang-pc"), { x: 304, y: 125, w: 556, h: 370 });
        trangPcElement.append(page);
        paneElement.append(trangPcElement);
        page.classList.remove("hidden");
        let bI = () => {
          let bJ = Math.min(noi.clientWidth / 890, noi.clientHeight / 583);
          if (bJ > 0) {
            paneElement.style.transform = "scale(" + bJ + ") translate(-286px, -107px)";
          }
        };
        if (typeof ResizeObserver == "function") {
          new ResizeObserver(bI).observe(noi);
        }
      }
    }
    record3[tab.key] = vao;
    tabs.push(tab);
    ab.the.them(tab.label);
  }
  let record4 = { my: noi, teams: noi2, players: noi5, fm: noi7 },
    by = "my";
  function bz(bC) {
    if (!record4[bC] && !record3[bC]) {
      bC = "my";
    }
    by = bC;
    for (let [key, entry] of Object.entries({ ...record4, ...record3 })) {
      entry.classList.toggle("hidden", key !== bC);
      entry.nutPhai.classList.toggle("hidden", key !== bC);
    }
    let bD = bC === "fm" ? "my" : bC,
      index = list.indexOf(bD);
    ab.the.datChon(index >= 0 ? index : list.length + tabs.findIndex((tab) => tab.key === bD));
    ab.phai.classList.toggle("hidden", !["my", "teams", "players"].includes(bC));
    let bF = bs();
    if (bF) {
      bF.visible = bC === "fm";
    }
    if (bC === "my") {
      aB();
      a9("info", () => a6(430));
    } else {
      if (bC === "teams") {
        aP(kdHang.page);
      } else {
        if (bC === "players") {
          b7(kdHang2.page);
        } else {
          if (bC === "fm") {
            buildChon();
          } else {
            let tab = tabs.find((tab) => tab.key === bC);
            if (record3[bC] && record3[bC].capNhat) {
              record3[bC].capNhat();
            }
            if (tab && tab.onShow) {
              tab.onShow();
            }
          }
        }
      }
    }
  }
  function open(bC, bD) {
    if (bC) {
      id = bC;
    }
    let flag = !ab.mo;
    ab.hien();
    bz(bC ? "my" : bD || (flag ? "my" : by));
  }
  function bB() {
    ab.an();
    if (win) {
      win.huy();
      win = null;
    }
    for (let key of Object.keys(record2)) {
      clearTimeout(record2[key]);
    }
    let bC = bs();
    if (bC) {
      bC.visible = false;
    }
  }
  kdHang.set(1, 0);
  kdHang2.set(1, 0);
  buildDongNhom();
  buildRoiMang();
  teamM.gan({
    open: open,
    close: () => ab.mo && bB(),
    toggle: () => (ab.mo ? bB() : open()),
    isOpen: () => ab.mo,
    render: () => {
      if (ab.mo && by === "my") {
        aB();
      }
    },
    setNearTeams: setNearTeams,
    setTeamView: setTeamView,
    setNearPlayers: setNearPlayers,
    addTab: addTab,
    memberMenu: memberMenu,
    currentTab: () => (by === "fm" ? "my" : by),
  });
  for (let tab of teamM.tabs) {
    addTab(tab.tab, tab.page);
  }
}
export { buildWin };
