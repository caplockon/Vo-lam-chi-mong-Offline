import "./1-ride-frame-m.js";
import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  D as getXem,
  F as buildNut,
  K as getInput,
  R as buildHopHoi,
  ea as getArea,
  p as a0,
  q as a1,
  r as buildChu,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import {
  b as a6,
  c as LABELS,
  d as a7,
  g as types,
  h as types2,
  i as ab,
  j as WindowView,
} from "../ranking-window.js";
import {
  d as scope,
  e as scope2,
  f as LABELS2,
  k as VALUE_0,
  l as VALUE_1,
  m as VALUE_10,
} from "../../character/titles.js";
import { j as ay } from "../../ui-kit/window-placement.js";
import {
  B,
  Frame,
  RideFrameM,
  VALUE_163,
  VALUE_41_8,
  b,
  buildI,
  buildNhom,
  buildNut2,
  buildT,
  h,
  map,
} from "./1-ride-frame-m.js";
var CuaSoView = class d extends WindowView {
  constructor(ctx, store, env, aC = {}) {
    let record = {
        ...env,
        alert: (chu) => buildHopHoi({ chu: chu, huy: null, dongY: "Xác nhận" }),
        notice: (aF) => {
          if (aE) {
            aE.loiTrong = { entry: aE.pageEntry, text: aF };
            aE.note.textContent = aF;
          }
        },
      },
      aE = null;
    d.ctx = ctx;
    super(ctx.ui, store, record, aC);
    aE = this;
  }
  build(az) {
    this.ctxM = d.ctx;
    this.ui = az;
    let vao = (this.mk = getWin({
      tieuDe: LABELS["排行榜"],
      x: 80,
      y: 34,
      w: 1120,
      h: 674,
      tieuDeW: 385,
      ten: "mxh-cua-so" + (this.instance ? " mxh-dua-toc" : ""),
      onDong: () => this.closed(),
    })).el;
    this.bgNguoi = buildNhom(vao);
    buildI(this.bgNguoi, "trai", 103, 81, 256, 412);
    this.bgQuyTac = buildI(this.bgNguoi, "quy-tac", 100, 506, 262, 132);
    buildI(this.bgNguoi, "bang", 372, 115, 808, 573);
    this.bgDs = buildI(this.bgNguoi, "ds", 382, 125, 380, 553);
    this.bgPhai = buildI(this.bgNguoi, "phai", 772, 122, 398, 556);
    this.bgTc = buildNhom(vao);
    buildI(this.bgTc, "nen-tc", 100, 67, 1080, 621);
    let list = [
      this.instance ? LABELS["江湖榜"] : LABELS["RankingListPanel#江湖榜"],
      this.sameLabel(null),
    ];
    if (!this.instance) {
      list.push(LABELS["RankingListPanel#统计"]);
    }
    this.tabBar = getThe({
      ds: list,
      x: 372,
      y: 67,
      kieu: "ngang",
      vao: vao,
      onChon: (aE) => {
        if (aE === 2) {
          this.toggleTotal();
          return;
        }
        if (this.totalOpen) {
          this.slideTotal(false);
        }
        this.setScope(aE === 1 ? scope2 : scope);
        this.syncTabs();
      },
    });
    this.tabAll = this.tabBar.nodes[0];
    this.tabSame = this.tabBar.nodes[1];
    if (this.instance) {
      this.mucBtns = LABELS2.map((chu, index) => {
        let nut = buildNut({
          chu: chu,
          kieu: "nho",
          x: 100 + index * 68,
          y: 89,
          w: 58,
          h: 34,
          khe: { x: 10 },
          vao: vao,
          onBam: () => this.setMuc(index),
        });
        nut.classList.add("mxh-muc-nut");
        return nut;
      });
      this.syncMuc();
    }
    this.dsBang = getArea({
      x: 116,
      y: this.instance ? 131 : 89,
      w: 238,
      h: this.instance ? 353 : 395,
      dongCao: 30,
      khe: 10,
      kieu: "tron",
      vao: vao,
      veDong: (aE, aF, aG) => {
        aG.classList.add("mxh-bang-dong");
        aG.append(a0("div", "mxh-i mxh-i-ink mxh-ink"), a0("span", "mxh-bang-chu", aE.name));
        aG.classList.toggle("is-selected", aE.chon);
        aG.dataset.vlTap = "1";
        aG.addEventListener("click", () => aE.onBam());
      },
    });
    this.boardList = this.dsBang.el.querySelector(".mk-ds-noi");
    this.boardScroll = { update() {} };
    this.trai = buildNhom(vao);
    let tElement = a1(a0("div", "mxh-t mxh-ngoc mxh-giua"), { x: 176.5, y: 516, w: 109, h: 27 });
    tElement.textContent = "Quy tắc";
    this.trai.append(tElement);
    this.ruleBox = getCuon({ x: 110, y: 553, w: 238, h: 78, vao: this.trai, khongThanh: true });
    this.ruleBox.el.classList.add("mxh-khong-thanh");
    this.rule = a0("div", "mxh-quy-tac");
    this.ruleBox.noi.append(this.rule);
    let input = getInput({
      x: 100,
      y: 648,
      w: 157,
      h: 40,
      toiDa: 14,
      khe: { x: 5, y: 30 },
      goiY: this.instance ? LABELS["支持模糊搜索"] : LABELS["RankingListPanel#支持模糊搜索"],
    });
    this.searchInput = input.input;
    this.searchInput.addEventListener("keydown", (event) => event.stopPropagation());
    this.trai.append(
      input.el,
      buildNut({
        chu: LABELS["搜"],
        kieu: "nho",
        x: 262,
        y: 648,
        w: 100,
        h: 40,
        khe: { x: 5, y: 30 },
        onBam: () => this.submitSearch(),
      }),
    );
    this.note = buildT(vao, "", "mxh-nhac mxh-giua", 783, 123, 387, 25);
    this.gmBtn = buildNut({
      chu: "Xếp lại",
      kieu: "nho",
      x: 860,
      y: 24,
      w: 110,
      h: 40,
      onBam: () => this.store.refreshNow(),
    });
    this.gmBtn.classList.add("hidden");
    vao.append(this.gmBtn);
    this.buildList(vao);
    this.buildPlayer(vao, az);
    this.buildRide(vao);
    this.buildTotal(vao);
    this.buffer = a1(a0("div", "mxh-cho hidden"), { x: 80, y: 90, w: 1120, h: 618 });
    this.bufferIcon = a0("div", "rk-buffer-icon");
    this.buffer.append(this.bufferIcon);
    vao.append(this.buffer);
    this.nameTip = a0("div", "hidden");
    this.ve();
  }
  buildList(vao) {
    let rideDetail = (this.gList = buildNhom(vao));
    buildT(rideDetail, LABELS["排名"], "mxh-ngoc mxh-giua", 382, 129.5, 80, 27);
    this.colName = buildT(rideDetail, b("姓名"), "mxh-ngoc mxh-giua", 462, 129.5, 135, 27);
    this.colValue = buildT(rideDetail, "", "mxh-ngoc mxh-giua", 597, 129.5, 165, 27);
    this.colRank = this.colName;
    this.rows = [];
    for (let index = 0; index < VALUE_10; index++) {
      let record = { node: null, cells: [], row: null },
        node = a1(a0("div", "mxh-dong hidden"), {
          x: 382,
          y: VALUE_163 + index * VALUE_41_8,
          w: 380,
          h: h,
        });
      node.dataset.vlTap = "1";
      node.addEventListener("click", (event) => this.rowClick(record.row, event));
      for (let [x, w, third] of [
        [0, 80, "mxh-so"],
        [80, 135, ""],
        [215, 165, "mxh-so"],
      ]) {
        let aJ = a1(a0("span", "mxh-o " + third), { x: x, y: 0, w: w, h: h });
        record.cells.push(aJ);
        node.append(aJ);
      }
      record.node = node;
      this.rows.push(record);
      rideDetail.append(node);
    }
    let mineBox = a1(a0("div", "mxh-t mxh-giua"), { x: 382, y: 593.5, w: 380, h: 27 });
    this.titleNote = a1(a0("div", "mxh-t mxh-cam mxh-giua mxh-ghi-danh-hieu hidden"), {
      x: 382,
      y: 607,
      w: 380,
      h: 18,
    });
    this.titleNote.style.cssText += "font-size:14px;line-height:18px;";
    this.mineBox = mineBox;
    rideDetail.append(this.titleNote);
    this.mineLabel = a0("span", "mxh-ngoc", b("您的当前排名") + "：");
    this.mineValue = a0("span", "mxh-vang", LABELS["未上榜"]);
    mineBox.append(this.mineLabel, this.mineValue);
    rideDetail.append(mineBox);
    let aC = "calc(var(--mk-hit, 40px) * .9)";
    this.firstBtn = buildNut2(
      rideDetail,
      "vuong",
      b("首页"),
      444,
      639,
      45,
      39,
      () => this.setPage(1),
      ["calc(48px - " + aC + ")", "-3px"],
    );
    this.prevBtn = buildNut2(
      rideDetail,
      "lui",
      "",
      499,
      641,
      17.5,
      35,
      () => this.setPage(this.page - 1),
      ["-7px", "calc(24.5px - " + aC + ")"],
    );
    rideDetail.append(a1(a0("div", "mxh-trang-o"), { x: 531.5, y: 643.5, w: 80, h: 30 }));
    this.pageText = buildT(rideDetail, "1/1", "mxh-so mxh-vang mxh-giua", 531.5, 647.5, 80, 22);
    this.nextBtn = buildNut2(
      rideDetail,
      "toi",
      "",
      626.5,
      641,
      17.5,
      35,
      () => this.setPage(this.page + 1),
      ["calc(23.5px - " + aC + ")", "-6px"],
    );
    this.lastBtn = buildNut2(
      rideDetail,
      "vuong",
      b("尾页"),
      655,
      639,
      45,
      39,
      () => this.setPage(this.pages),
      ["-5px", "calc(50px - " + aC + ")"],
    );
  }
  buildPlayer(vao, aA) {
    let bgNguoi = (this.gNguoi = buildNhom(vao));
    buildI(bgNguoi, "nv-nen", 816, 161, 321, 321).classList.add("mxh-mo3");
    buildI(bgNguoi, "buc", 849.5, 443.7, 253.4, 99.2);
    this.frame = new Frame(
      () => (this.env.items ? this.env.items() : null),
      aA,
      bgNguoi,
      (aD, aE) => aD.hien(aE),
    );
    this.titleImg = a1(a0("div", "mxh-danh-hieu hidden"), { x: 920, y: 186, w: 112, h: 20 });
    bgNguoi.append(this.titleImg);
    this.detailState = a0("div", "hidden");
    let detailState = a1(a0("div", "mxh-off"), { x: 864, y: 314, w: 220, h: 37 });
    detailState.append(
      a1(a0("div", "mxh-t mxh-vang mxh-giua", LABELS["PlayerRankingListCanvas#玩家不在线"]), {
        x: 0,
        y: 5,
        w: 220,
        h: 27,
      }),
    );
    this.detailState = detailState;
    detailState.classList.add("hidden");
    bgNguoi.append(detailState);
    this.strip = this.dongNguoi(bgNguoi, 793, 592.5, 1160);
    this.likeBtn = buildNut2(bgNguoi, "thich", "", 783, 639, 45, 39, () => this.vote(VALUE_1));
    this.likeBtn.setAttribute("aria-label", b("崇拜一下"));
    this.likeText = buildT(bgNguoi, "0", "mxh-so mxh-cam mxh-giua", 828, 647.5, 81, 22);
    this.dislikeBtn = buildNut2(bgNguoi, "ghet", "", 918.5, 639, 45, 39, () => this.vote(VALUE_0));
    this.dislikeBtn.setAttribute("aria-label", b("鄙视一下"));
    this.dislikeText = buildT(bgNguoi, "0", "mxh-so mxh-cam mxh-giua", 963.5, 647.5, 81, 22);
  }
  dongNguoi(bgNguoi, x, y, aC) {
    let tElement = a1(a0("div", "mxh-t"), { x: x, y: y, h: 27 }),
      xanhElement = a0("span", "mxh-xanh mxh-nho"),
      soElement = a0("span", "mxh-so mxh-vang");
    tElement.append(xanhElement, soElement);
    let tElement2 = a1(a0("div", "mxh-t mxh-phai"), { x: aC - 200, y: y, w: 200, h: 27 }),
      xanhElement2 = a0("span", "mxh-xanh mxh-nho"),
      soElement2 = a0("span", "mxh-so mxh-vang");
    tElement2.append(xanhElement2, soElement2);
    bgNguoi.append(tElement, tElement2);
    return {
      dat: (aJ, aK, aL) => {
        xanhElement.textContent = aJ ? aJ + ":\x20" : "";
        soElement.textContent = aJ ? String(aK) : "";
        xanhElement2.textContent = aL ? LABELS["排名"] + ":\x20" : "";
        soElement2.textContent = aL ? String(aL) : "";
      },
    };
  }
  buildRide(vao) {
    let rideDetail = (this.gTc = buildNhom(vao));
    this.rideDetail = rideDetail;
    this.rideFrameM = new RideFrameM(() => (this.env.items ? this.env.items() : null), rideDetail);
    let rideOff = buildI(rideDetail, "tc-off", 863, 224, 220, 37);
    rideOff.append(
      a1(a0("div", "mxh-t mxh-vang mxh-giua", LABELS["PlayerRankingListCanvas#玩家不在线"]), {
        x: 0,
        y: 5,
        w: 220,
        h: 27,
      }),
    );
    this.rideOff = rideOff;
    buildT(rideDetail, map[0] || "", "mxh-ngoc", 792, 352.5, 80, 27);
    this.rideName = buildT(
      rideDetail,
      "",
      "mxh-vang mxh-nho mxh-giua mxh-cat",
      877,
      352.5,
      109,
      27,
    );
    buildT(rideDetail, map[1] || "", "mxh-ngoc", 986, 352.5, 91, 27);
    this.rideSavvy = buildT(rideDetail, "", "mxh-so mxh-vang mxh-giua", 1082, 355, 78, 22);
    [
      [B("攻击潜力"), 792, 399],
      [B("防御潜力"), 986, 399],
      [B("轻身潜力"), 792, 445.5],
      [B("健体潜力"), 986, 445.5],
    ].forEach(([text, x, y]) => buildT(rideDetail, text, "mxh-ngoc", x, y, 80, 27));
    this.rideColLabel = buildT(rideDetail, "", "mxh-ngoc mxh-cat", 792, 491.5, 85, 27);
    this.rideValue = buildT(rideDetail, "", "mxh-so mxh-vang mxh-giua", 877, 494, 89, 22);
    buildT(rideDetail, LABELS["排名"], "mxh-ngoc", 986, 491.5, 80, 27);
    this.rideRank = buildT(rideDetail, "", "mxh-so mxh-vang mxh-giua", 1071, 494, 89, 22);
  }
  buildTotal(vao) {
    let total = (this.gTong = buildNhom(vao));
    buildI(total, "tong", 382, 125, 788, 553);
    let giuaElement = a1(a0("div", "mxh-giua mk-abs"), { x: 564, y: 144, w: 433, h: 33 });
    giuaElement.append(buildChu(LABELS["RankingListPanel#统计"], "the-chon"));
    total.append(giuaElement);
    let parts = (
        LABELS["RankingListTotalCanvas#全部排行榜名称"] +
        "\x0a" +
        LABELS["神圣战斗力"]
      ).split("\x0a"),
      parts2 = LABELS["RankingListTotalCanvas#全部排行榜名称2"].split("\x0a");
    this.totalSides = [];
    for (let [x, second, third] of [
      [382, types, parts],
      [786, types2, parts2],
    ]) {
      buildT(total, "Hạng mục", "mxh-ngoc mxh-giua", x + 10, 217.5, 108, 27);
      buildT(
        total,
        LABELS["RankingListTotalCanvas#江湖榜"],
        "mxh-ngoc mxh-giua",
        x + 138,
        217.5,
        108,
        27,
      );
      buildT(
        total,
        LABELS["RankingListTotalCanvas#同级榜"],
        "mxh-ngoc mxh-giua",
        x + 266,
        217.5,
        108,
        27,
      );
      let record = { types: [], cells: [] },
        aI = 0;
      second.forEach((item, index) => {
        if (item === 0) {
          return;
        }
        let y = 274.4 + 45.9 * aI++;
        buildT(total, (third[index] || "").trim(), "mxh-cam mxh-giua", x, y, 124.7, 27);
        record.types.push(item);
        record.cells.push([
          buildT(total, "", "mxh-so mxh-trang mxh-giua", x + 138, y + 2.5, 108, 22),
          buildT(total, "", "mxh-so mxh-trang mxh-giua", x + 266, y + 2.5, 108, 22),
        ]);
      });
      this.totalSides.push(record);
    }
    this.total = total;
  }
  setOpen(open) {
    if (open) {
      let open = this.open;
      this.mk.hien();
      this.open = true;
      if (!open && this.env.sound) {
        this.env.sound(true);
      }
      this.store.requestCatalog();
      this.renderCatalog();
    } else {
      if (this.open) {
        this.mk.an();
        this.closed();
      }
    }
  }
  toggle() {
    if (this.open && ay(this.mk.el)) {
      this.mk.hien();
      return;
    }
    this.setOpen(!this.open);
  }
  ve() {
    let flag = !!this.totalOpen,
      flag2 = !flag && this.isRide(this.store.board(this.type)),
      aB = (aC, flag) => aC.classList.toggle("hidden", !flag);
    aB(this.bgNguoi, !flag2);
    aB(this.bgPhai, !flag);
    aB(this.bgDs, !flag);
    this.dsBang.el.classList.toggle("mxh-khong-chon", flag);
    aB(this.bgTc, flag2);
    aB(this.trai, true);
    aB(this.note, !flag);
    aB(this.gList, !flag);
    aB(this.gNguoi, !flag && !flag2);
    aB(this.gTc, flag2);
    aB(this.gTong, flag);
    this.syncTabs();
  }
  syncMuc() {
    for (let [key, mucBtn] of (this.mucBtns || []).entries()) {
      mucBtn.classList.toggle("mk-nut--nho-vang", key === this.muc);
      mucBtn.classList.toggle("mk-nut--nho", key !== this.muc);
    }
  }
  syncTabs() {
    this.tabBar.datChon(this.totalOpen ? 2 : this.scope === scope2 ? 1 : 0);
  }
  veDsBang() {
    this.dsBang.datDs(
      this.boards().map((board) => ({
        name: this.boardName(board),
        chon: board.id === this.type,
        onBam: () => this.setBoard(board.id),
      })),
      true,
    );
    this.boardList = this.dsBang.el.querySelector(".mk-ds-noi");
  }
  renderCatalog() {
    let az = this.boards();
    if (!az.some((item) => item.id === this.type)) {
      this.type = az.length > 0 ? az[0].id : 0;
      this.scope = scope;
      this.page = 1;
    }
    this.veDsBang();
    this.nhacGio();
    this.gmBtn.classList.toggle("hidden", !this.store.gm);
    this.renderBoard();
  }
  nhacGio() {
    let hour = this.store.hour;
    this.note.textContent = this.instance
      ? LABELS["每日凌晨6点更新排行数据"].replace("6h", hour + "h")
      : LABELS["RankingListPanel#0"].replace("06:00", String(hour).padStart(2, "0") + ":00");
  }
  renderBoard() {
    let az = this.store.board(this.type),
      aA = this.isRide(az);
    this.tabBar.hien(1, !!az && az.sameLevel);
    this.tabBar.datChu(1, this.sameLabel(az));
    this.rule.textContent = az ? (this.scope === scope2 ? az.ruleSame : az.rule) : "";
    this.ruleBox.capNhat();
    let textContent = !this.instance && this.scope === scope ? a6(this.type) : "";
    this.titleNote.textContent = textContent;
    this.titleNote.classList.toggle("hidden", !textContent);
    this.mineBox.style.top = (textContent ? 588 : 593.5) + "px";
    this.mineBox.style.lineHeight = textContent ? "20px" : "";
    this.colValue.textContent = az ? az.column : "";
    this.colName.textContent = aA ? LABELS["Rank_RankMediator#坐骑主人"] : b("姓名");
    this.rideColLabel.textContent = az ? az.column : "";
    this.mineLabel.textContent = aA ? LABELS["您的当前排名："] : b("您的当前排名") + "：";
    this.picked = 0;
    this.pickedRow = null;
    this.clearDetail();
    this.ve();
    this.showPage(true);
  }
  renderPage(pageEntry) {
    this.pageEntry = pageEntry;
    super.renderPage(pageEntry);
    if (!!pageEntry && this.rows.every((row) => row.node.classList.contains("hidden"))) {
      if (this.loiTrong && this.loiTrong.entry === pageEntry) {
        this.note.textContent = this.loiTrong.text;
      }
    } else {
      this.nhacGio();
    }
    for (let row of this.rows) {
      row.node.className = row.node.className.replace(/\brk-row\b/, "mxh-dong");
    }
  }
  pick(pickedRow) {
    super.pick(pickedRow);
    if (pickedRow) {
      this.pickedRow = pickedRow;
      this.veNguoi();
    }
  }
  clearDetail() {
    super.clearDetail();
    this.rideOff.classList.add("hidden");
    this.rideFrameM.set(null);
    this.veNguoi();
  }
  veNguoi() {
    let pickedRow = this.picked !== 0 ? this.pickedRow : null,
      aA = this.store.board(this.type),
      row = pickedRow ? this.rows.find((row) => row.row === pickedRow) : null,
      textContent = row ? row.cells[2].textContent : "";
    this.strip.dat(pickedRow && aA ? aA.column : "", textContent, pickedRow ? pickedRow.rank : 0);
    this.rideValue.textContent = textContent;
    this.rideRank.textContent = pickedRow ? String(pickedRow.rank) : "";
  }
  ensureRideFrame() {
    this.rideFrame = this.rideFrameM;
    return this.rideFrame;
  }
  onRideView(payload) {
    if (!this.open || payload.role !== this.picked || !this.isRide(this.store.board(this.type))) {
      return;
    }
    let mount = payload.mount;
    this.rideName.textContent = mount ? mount.name : "";
    this.rideSavvy.textContent = mount ? String(mount.savvy) : "";
    this.ensureRideFrame().set(mount);
    this.rideOff.classList.toggle("hidden", !!mount);
    this.showTitle(true);
    this.answered(payload.role, payload.online !== false);
  }
  showRowMenu(menuWait, pickedOnline) {
    if (!this.open) {
      return;
    }
    let bus = this.ctxM.bus,
      aC = a7(
        menuWait.row,
        menuWait.type,
        this.env.self().id,
        (aL, aM) => bus.emit(aL, aM),
        menuWait.instance,
        pickedOnline,
      );
    if (aC.length === 0) {
      return;
    }
    let vao = buildFrame({ ten: "mxh-thuc-don", z: 58 });
    vao.dataset.stack = "none";
    let cheElement = a1(a0("div", "mxh-che"), { x: -400, y: -400, w: 2080, h: 1520 });
    cheElement.addEventListener("click", () => vao.remove());
    vao.append(cheElement);
    let index = this.rows.findIndex((row) => row.row === menuWait.row),
      h = 45 + 50 * Math.min(aC.length, 4),
      y = Math.min(Math.max(VALUE_163 + Math.max(index, 0) * VALUE_41_8 + 1, 100), 720 - h - 12),
      menuElement = a1(a0("div", "mxh-menu"), { x: 768, y: y, w: 150, h: h }),
      menuDauElement = a1(a0("div", "mxh-menu-dau"), { x: 0, y: 0, w: 150, h: 35 });
    menuDauElement.append(a1(a0("div", "mxh-t mxh-ngoc mxh-dam", "Khác"), { x: 56, y: 1, h: 33 }));
    if (aC.length > 4) {
      menuDauElement.append(
        a1(a0("div", "mxh-i mxh-i-menu-mui"), { x: 131, y: 7, w: 10.8, h: 21.5 }),
      );
    }
    menuElement.append(menuDauElement);
    vao.append(menuElement);
    let aK = (item, x, y) =>
      buildNut({
        chu: item.label,
        kieu: "nho",
        x: x,
        y: y,
        w: 130,
        h: 40,
        khe: { y: 10 },
        vao: vao,
        onBam: () => {
          vao.remove();
          item.run();
        },
      });
    aC.slice(0, 4).forEach((item, index) => aK(item, 778, y + 45 + 50 * index));
    if (aC.length > 4) {
      getXem({ x: 923, y: y + 34, w: 150, h: 50 * (aC.length - 4) + 10, kieu: "toi", vao: vao });
      aC.slice(4).forEach((item, index) => aK(item, 933, y + 44 + 50 * index));
    }
  }
  slideTotal(totalOpen, aA = false) {
    super.slideTotal(totalOpen, aA);
    if (this.mk) {
      this.ve();
    }
  }
  slideAward() {}
  onAward() {}
  toggleAward() {}
  renderTotal(stats) {
    for (let totalSide of this.totalSides) {
      let [first, second] = ab(totalSide.types, stats).map((item) => item.split("\x0a"));
      totalSide.cells.forEach(([first2, second2], index) => {
        first2.textContent = first[index] || "";
        second2.textContent = second[index] || "";
      });
    }
  }
  hideAwardTip() {
    if (this.frame) {
      this.frame.hideTip();
    }
  }
};
export { CuaSoView };
