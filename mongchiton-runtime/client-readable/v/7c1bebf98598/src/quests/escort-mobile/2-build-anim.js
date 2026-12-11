import "./1-build-gia-tri.js";
import { a as getCuon, b as e } from "../quest-list-mobile-kit.js";
import { a as f, b as buildChe } from "../quest-window-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  K as getInput,
  p,
  q as s,
  r as buildChu,
} from "../../ui-kit/mobile-window.js";
import {
  J as y,
  K as buildCartAnim,
  M as NUMBERS2,
  b as VALUE_3,
  c as D,
  h as npcId,
  i as npcId2,
} from "../escort-window.js";
import {
  $ as TOC_DO_CHAY_CUA_TIEU_XA,
  A as TIEU_XA_BI_CUOP_PHAT,
  B as I,
  C as DIEM,
  D as K,
  E as L,
  F as M,
  G as CAP_NHAN_VAT,
  Ga as O,
  H as DONG_TRONG_TUI_CA_NHAN,
  I as CONG_HIEN_CA_NHAN,
  J as EXP,
  K as CHAN_KHI,
  M as textContent,
  N as CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2,
  O as VO_LAM_LENH_X2,
  P as PHAN_THUONG,
  Q as a0,
  R as DONG_Y,
  S as HUY,
  T as TEN_TIEU_XA,
  U as DONG_Y_SUA,
  V as CAP_TIEU_XA,
  W as THUOC_TINH_TIEU_XA,
  X as NANG_CAP_TIEU_HAO,
  Y as text,
  Z as NHAP_TEN_TIEU_XA,
  _ as SL_TIEU_XA,
  aa as TOC_DO_HOI_SL_CUA_TIEU_XA,
  ba as KHONG_DE_TRONG_TEN_TIEU_XA,
  ca as TEN_TIEU_XA_IT_NHAT_2_CHU,
  da as DONG,
  ea as MOI_NHIEM_VU_VAN_TIEU_BANG_HOI,
  fa as NHAN_NHIEM_VU,
  ha as BANG_CHU,
  ia as DA_NHAN_NV_VAN_TIEU_BH,
  ja as ak,
  k as NHIEM_VU,
  l as VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN,
  la as EXP2,
  m as ap,
  n as NANG_TIEU_XA,
  na as CHAN_KHI2,
  o as as,
  oa as CHON_1_DAO_CU,
  p as MOI_CHON_TIEU_XA,
  pa as aw,
  q as CHON_DIEM_VAN_TIEU,
  qa as GIAY,
  r as XEM_LO_TRINH_TIEU,
  ra as QUA,
  s as NHAN_DIEU_KIEN_NHIEM_VU,
  t as textContent2,
  u as DEN_TIEU_CUC,
  v as NHAN_NHIEM_VU_VAN_TIEU,
  va as PHAN_THUONG_VAN_TIEU,
  w as GIOI_THIEU_VAN_TIEU,
  x as THUOC_TINH_TIEU_XA2,
  xa as THUONG_EXP,
  y as MOI_PHUT_HOI_PHUC,
  ya as CONG_HIEN,
  z as TOC_DO_CHAY,
  za as HOAN_THANH_NHIEM_VU,
} from "../escort-labels.js";
import { L as VALUE_22 } from "../../ui-kit/art-loader.js";
import { x as getSrc } from "../../core/environment.js";
import {
  LABELS,
  NUMBERS,
  Nt,
  _,
  ae,
  buildChe2,
  buildGiaTri,
  buildI,
  buildO,
  getDem,
  getVll,
  q,
  se,
} from "./1-build-gia-tri.js";
async function buildAnim(aT) {
  let partytaskM = aT.game && aT.game.partytaskM;
  if (!partytaskM) {
    return;
  }
  await Promise.all([ae(), f()]);
  let { store, env } = partytaskM,
    aX = "self",
    win = getWin({
      tieuDe: NHIEM_VU,
      x: 153,
      y: 35,
      w: 969,
      h: 664,
      tieuDeW: 385,
      ten: "vtm vtm-win",
      onDong: () => ba(),
    });
  buildBang({ x: 163, y: 115, w: 949, h: 499, vao: win.el });
  let the = getThe({
    ds: [VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN, ap, NANG_TIEU_XA],
    x: 215,
    y: 67,
    buoc: 331,
    vao: win.el,
    onChon: (br) => b9(LABELS[br]),
  });
  the.nodes.forEach((node, index) => {
    node.style.width = NUMBERS[index] + "px";
  });
  let list = [];
  function buildAnim(br, bs, bu) {
    let cartAnim = buildCartAnim(br);
    cartAnim.img.classList.add("vtm-anim");
    s(cartAnim.img, { x: bs - 143, y: bu - 88 });
    return cartAnim;
  }
  function buildPane(npcId) {
    let paneElement = p("div", "vtm-pane hidden");
    win.el.append(paneElement);
    buildI(paneElement, "nen-ca", 172.5, 124, 930, 481);
    let anim = buildAnim("yunbiao", 417.5, 243.5);
    paneElement.append(anim.img);
    getVll(paneElement, CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2, "vtm-xanh", 418, 322, 430);
    getVll(paneElement, _(THUOC_TINH_TIEU_XA2), "vtm-muc", 418, 379, 200);
    let bv = buildO(paneElement, 183, 416, 140, 39, _("SL:"), "", "vtm-o--cam"),
      bw = buildO(paneElement, 328, 416, 179, 39, _(MOI_PHUT_HOI_PHUC), "", "vtm-o--cam"),
      bx = buildO(paneElement, 512, 416, 140, 39, _(TOC_DO_CHAY), "", "vtm-o--cam");
    getVll(paneElement, TIEU_XA_BI_CUOP_PHAT, "vtm-muc", 418, 465, 200);
    let cuon = getCuon({ x: 183, y: 499, w: 439, h: 100, thanh: true });
    cuon.el.classList.add("vtm-phat");
    paneElement.append(cuon.el);
    buildI(paneElement, "o-chon", 672, 125, 300, 65);
    buildI(paneElement, "mui-vang", 942.5, 133.5, 23, 12);
    buildI(paneElement, "mui-ngoc", 942, 167, 24, 13);
    getDem(paneElement, "", "vtm-nhan", 672, 126, 130, 27).append(
      buildChu(_(MOI_CHON_TIEU_XA), "vt-nhan"),
    );
    getDem(paneElement, "", "vtm-nhan", 672, 160, 130, 27).append(
      buildChu(_(CHON_DIEM_VAN_TIEU), "vt-nhan"),
    );
    let bz = 0,
      bA = 0,
      giaTri = buildGiaTri(paneElement, {
        hit: { x: 802, y: 125, w: 170, h: 31 },
        val: { x: 812, y: 126, w: 122 },
        ds: { x: 802, y: 158, w: 170 },
        onChon: (bJ) => {
          bz = bJ;
          bA = 0;
          buildPhatDong();
        },
      }),
      giaTri2 = buildGiaTri(paneElement, {
        hit: { x: 802, y: 159, w: 170, h: 31 },
        val: { x: 812, y: 160, w: 122 },
        ds: { x: 802, y: 192, w: 170 },
        onChon: (bJ) => {
          bA = bJ;
          buildPhatDong();
        },
      });
    buildNut({
      chu: XEM_LO_TRINH_TIEU,
      kieu: "to",
      x: 977,
      y: 125,
      w: 125,
      h: 63,
      vao: paneElement,
      onBam: () => {
        let bJ = bH();
        if (bJ && bJ.line[bA]) {
          che2.xem(bJ.line[bA].scene);
        }
      },
    }).classList.add("vtm-nut-2");
    getVll(paneElement, _(NHAN_DIEU_KIEN_NHIEM_VU), "vtm-ngoc", 887, 193, 300);
    let list = [
        buildO(paneElement, 672, 225, 430, 32, CAP_NHAN_VAT, "", "vtm-o--dk"),
        buildO(paneElement, 672, 257, 430, 32, _(DONG_TRONG_TUI_CA_NHAN), "", "vtm-o--dk"),
        buildO(paneElement, 672, 289, 430, 32, _(CONG_HIEN_CA_NHAN), "", "vtm-o--dk"),
      ],
      vll = getVll(paneElement, _(textContent2), "vtm-ngoc", 887, 326, 360),
      list2 = [
        buildO(paneElement, 672, 358, 212, 32, _(EXP), "", "vtm-o--th"),
        buildO(paneElement, 889, 358, 212, 32, CONG_HIEN, "", "vtm-o--th"),
        buildO(paneElement, 672, 395, 213, 32, DONG, "", "vtm-o--th"),
        buildO(paneElement, 890, 395, 212, 32, _(CHAN_KHI), "", "vtm-o--th"),
      ];
    buildI(paneElement, "o-thuong", 682, 437, 413, 158.5);
    getVll(paneElement, textContent, "vtm-vang", 887, 437, 410);
    let mon = p("div", "vtm-mon");
    paneElement.append(mon);
    paneElement.append(giaTri2.ds, giaTri.ds);
    function bH() {
      let cart = store.carts[npcId];
      return cart ? cart.carts[bz] : null;
    }
    function buildPhatDong() {
      let cart = store.carts[npcId];
      giaTri.dong();
      giaTri2.dong();
      if (!cart || cart.carts.length === 0) {
        return;
      }
      bz = Math.min(bz, cart.carts.length - 1);
      let cart2 = cart.carts[bz];
      giaTri.dat(
        cart.carts.map((cart) => ({ label: cart.name, dim: !cart.enable })),
        bz,
      );
      bA = Math.min(bA, Math.max(0, cart2.line.length - 1));
      giaTri2.dat(
        cart2.line.map((item) => ({ label: item.name, dim: item.level > env.level() })),
        bA,
      );
      anim.set(cart2.id);
      bv.dat(cart2.hp);
      bw.dat(cart2.recover);
      bx.dat(cart2.speed);
      cuon.noi.textContent = "";
      let buildPhatDong = (bM, bN) => {
        let bO = p("div", "vtm-phat-dong" + (bN ? " vtm-do" : ""), bM);
        cuon.noi.append(bO);
      };
      buildPhatDong("" + I + cart2.punish + DIEM);
      buildPhatDong(K);
      buildPhatDong(L);
      buildPhatDong(M, true);
      cuon.capNhat();
      list[0].dat("Cấp " + cart2.needLevel + " trở lên");
      list[1].dat(q(cart2.deposit));
      list[2].dat(cart2.needGong);
      vll.textContent = "";
      vll.append(
        ...(cart.vll ? [PHAN_THUONG, p("span", "vtm-xanh", VO_LAM_LENH_X2)] : [_(textContent2)]),
      );
      list2[0].dat(q(cart2.rewardExp));
      list2[1].dat(cart2.rewardGong);
      list2[2].dat(q(cart2.rewardCopper));
      list2[3].dat(cart2.rewardQi);
      mon.textContent = "";
      cart2.goods.forEach((good, index) =>
        Nt(mon, good, 683 + (index % 6) * 70, 469 + Math.floor(index / 6) * 65.5),
      );
      if (aX === b3(npcId)) {
        nut.datTat(!cart2.enable);
      }
      for (let element of paneElement.querySelectorAll(".vtm-gia-tri, .vtm-o-nhan")) {
        e(element, 18, 13);
      }
    }
    return {
      P: paneElement,
      ve: buildPhatDong,
      anim: anim,
      nhan() {
        let bJ = bH();
        if (bJ && bJ.line[bA]) {
          store.accept(npcId, bJ.id, bJ.line[bA].scene);
        }
      },
      khoa() {
        let bJ = bH();
        return !bJ || !bJ.enable;
      },
      hien(bJ) {
        paneElement.classList.toggle("hidden", !bJ);
        anim.play(bJ);
        if (bJ) {
          store.needCarts(npcId);
          buildPhatDong();
        }
      },
    };
  }
  let b3 = (npcId2) => (npcId2 === npcId ? "self" : "guild");
  function buildPane2() {
    let paneElement = p("div", "vtm-pane hidden");
    win.el.append(paneElement);
    buildI(paneElement, "nen-nc", 172.5, 219, 930, 386);
    let anim = buildAnim("shengji", 417.5, 365.5);
    paneElement.append(anim.img);
    let dem = getDem(paneElement, "", "vtm-giua", 268, 211, 300, 36);
    dem.append(buildChu("", "vt-xe"));
    let bv = 0;
    getDem(paneElement, "", "vtm-nhan", 672, 131.5, 100, 27).append(
      buildChu(TEN_TIEU_XA, "vt-nhan"),
    );
    let input = getInput({
      x: 777,
      y: 130,
      w: 190,
      h: 30,
      goiY: NHAP_TEN_TIEU_XA,
      toiDa: 12,
      vao: paneElement,
    });
    input.input.addEventListener("keydown", (event) => event.stopPropagation());
    input.input.setAttribute("aria-label", TEN_TIEU_XA);
    buildNut({
      chu: DONG_Y_SUA,
      kieu: "nho",
      x: 972,
      y: 125,
      vao: paneElement,
      khe: { y: 5 },
      onBam: () => {
        let rows = store.upgrade ? store.upgrade.rows : [],
          trim = input.input.value.trim().normalize("NFC");
        if (rows[bv]) {
          if (trim === "") {
            env.alert([{ text: KHONG_DE_TRONG_TEN_TIEU_XA }]);
          } else {
            if ([...trim].length < 2) {
              env.alert([{ text: TEN_TIEU_XA_IT_NHAT_2_CHU }]);
            } else {
              store.rename(rows[bv].id, trim);
            }
          }
        }
      },
    });
    getDem(paneElement, "", "vtm-nhan", 672, 176.5, 100, 27).append(
      buildChu(CAP_TIEU_XA, "vt-nhan"),
    );
    buildI(paneElement, "o-nc", 777, 175, 190, 31);
    let giaTri = buildGiaTri(paneElement, {
      hit: { x: 777, y: 175, w: 190, h: 31 },
      val: { x: 787, y: 176.5, w: 150 },
      ds: { x: 787, y: 208, w: 170 },
      onChon: (bE) => {
        bv = bE;
        input.input.value = "";
        bD();
      },
    });
    buildNut({
      chu: NANG_TIEU_XA,
      kieu: "nho",
      x: 972,
      y: 170,
      vao: paneElement,
      khe: { y: 5 },
      onBam: () => store.upgradeCart(),
    });
    getVll(paneElement, THUOC_TINH_TIEU_XA, "vtm-muc", 888, 230, 200);
    let by = buildO(paneElement, 682, 267, 202, 39, SL_TIEU_XA, "", "vtm-o--cam"),
      bz = buildO(paneElement, 889, 267, 202, 39, TOC_DO_CHAY_CUA_TIEU_XA, "", "vtm-o--cam"),
      bA = buildO(paneElement, 682, 311, 410, 39, TOC_DO_HOI_SL_CUA_TIEU_XA, "", "vtm-o--cam");
    getVll(paneElement, NANG_CAP_TIEU_HAO, "vtm-muc", 888, 360, 200);
    let bB = [0, 1, 2, 3, 4].map((item) =>
        buildO(paneElement, 682, 397 + 40.4 * item, 410, 35.4, "", "", "vtm-o--gia"),
      ),
      dem2 = getDem(paneElement, text, "vtm-giua vtm-do-vien", 248, 489, 339, 27);
    paneElement.append(giaTri.ds);
    function bD() {
      let rows = store.upgrade ? store.upgrade.rows : [];
      giaTri.dong();
      if (rows.length === 0) {
        return;
      }
      bv = Math.min(bv, rows.length - 1);
      let row = rows[bv];
      giaTri.dat(
        rows.map((row) => ({ label: row.name, dim: !row.enable })),
        bv,
      );
      anim.set(row.id);
      dem.firstChild.textContent = row.name;
      dem.firstChild.dataset.t = row.name;
      if (document.activeElement !== input.input && input.input.value === "") {
        input.input.placeholder = row.nick || NHAP_TEN_TIEU_XA;
      }
      by.dat(row.hp);
      bz.dat(row.speed);
      bA.dat(row.recover);
      bB.forEach((item, index) => {
        let item2 = row.items[index];
        item.l.textContent = index < 4 ? (item2 ? item2.name : "") : row.copper > 0 ? DONG : "";
        item.dat(index < 4 ? (item2 ? item2.count : "") : row.copper > 0 ? q(row.copper) : "");
      });
      for (let element of paneElement.querySelectorAll(".vtm-gia-tri, .vtm-o-nhan")) {
        e(element, 18, 13);
      }
    }
    return {
      P: paneElement,
      ve: bD,
      anim: anim,
      ghi: dem2,
      focusNext() {
        let rows = store.upgrade ? store.upgrade.rows : [],
          index = rows.findIndex((row) => !row.enable);
        bv = index > 0 ? index - 1 : rows.length - 1;
      },
      hien(bE) {
        paneElement.classList.toggle("hidden", !bE);
        anim.play(bE);
        if (bE) {
          store.needUpgrade();
          bD();
        }
      },
    };
  }
  let pane = buildPane(npcId),
    pane2 = buildPane(npcId2),
    pane3 = buildPane2();
  list.push(pane, pane2, pane3);
  buildNut({
    chu: DEN_TIEU_CUC,
    kieu: "to",
    x: 270,
    y: 624,
    vao: win.el,
    khe: { x: 43 },
    onBam: () => {
      ba();
      win.an();
      env.goNpc();
    },
  });
  let nut = buildNut({
    chu: NHAN_NHIEM_VU_VAN_TIEU,
    kieu: "vang",
    x: 513,
    y: 624,
    w: 255,
    vao: win.el,
    khe: { x: 43 },
    onBam: () => {
      if (aX === "self") {
        pane.nhan();
      } else {
        if (aX === "guild") {
          pane2.nhan();
        }
      }
    },
  });
  buildNut({
    chu: GIOI_THIEU_VAN_TIEU,
    kieu: "to",
    x: 810,
    y: 624,
    vao: win.el,
    khe: { x: 43 },
    onBam: () => che.hien(),
  });
  function b9(br) {
    if (!env.leader() && br !== "self") {
      env.notice(as, VALUE_22);
      br = aX;
    }
    aX = br;
    the.datChon(LABELS.indexOf(br));
    pane.hien(br === "self");
    pane2.hien(br === "guild");
    pane3.hien(br === "upgrade");
    nut.classList.toggle("hidden", br === "upgrade");
    if (br !== "upgrade") {
      nut.datTat((br === "self" ? pane : pane2).khoa());
    }
  }
  function ba() {
    pane.anim.play(false);
    pane2.anim.play(false);
    pane3.anim.play(false);
    che2.an();
    che.an();
  }
  let che = buildChe2("vtm-gt", 882, 181);
  {
    let br = a0;
    buildI(che.el, "hop-nho", 314.25, 211, 602.5, 316);
    let buildNho = (y, text) => {
      buildI(che.el, "tieu-nho", 380.5, y - 1, 469, 29);
      getVll(che.el, _(text), "vtm-muc", 615.5, y, 400);
    };
    buildNho(237, br[0].text);
    getDem(
      che.el,
      br
        .slice(1, 4)
        .map((item) => item.text)
        .join("")
        .trim(),
      "vtm-slab",
      338,
      284,
      555,
      75,
    );
    buildNho(379, br[4].text);
    let dem = getDem(che.el, "", "vtm-slab", 338, 426, 555, 75);
    for (let bv of br.slice(5)) {
      dem.append(p("div", "", bv.text));
    }
    che.gan();
  }
  let che2 = buildChe2("vtm-lo", 899, 96);
  {
    getXem({ kieu: "toi", x: 301, y: 136, w: 638, h: 471, vao: che2.el });
    let banElement = s(p("div", "vtm-ban"), { x: 311, y: 146, w: 618, h: 451 }),
      bx = 451 / 403,
      x = -(569 * bx - 618) / 2,
      bz = 10,
      bA = 3,
      banNenElement = s(p("div", "vtm-ban-nen"), { x: x, y: 0, w: 569 * bx, h: 451 });
    banElement.append(banNenElement);
    for (let bD of D.slice(0, 14)) {
      let banDiemElement = s(p("div", "vtm-ban-diem"), {
        x: x + (bD.x + VALUE_3 - bz) * bx,
        y: (bD.y + VALUE_3 - bA) * bx,
        w: bD.w * bx,
        h: bD.h * bx,
      });
      banDiemElement.style.backgroundImage =
        'url("' +
        getSrc("/art/program526/skin/ui.tse/ui.mpa.world.button." + bD.art + ".up.png") +
        "\x22)";
      banElement.append(banDiemElement);
    }
    let bC = y.map((item) => {
      let banTuyenElement = s(p("img", "vtm-ban-tuyen"), {
        x: x + (item.x - bz) * bx,
        y: (item.y - bA) * bx,
      });
      banTuyenElement.alt = "";
      banTuyenElement.draggable = false;
      banTuyenElement.style.transform = "scale(" + bx + ")";
      banTuyenElement.src = getSrc("/art/program526/skin/ui.tse/" + item.art + ".png");
      banElement.append(banTuyenElement);
      return banTuyenElement;
    });
    banElement.append(p("div", "vtm-ban-bong"));
    che2.el.append(banElement);
    che2.gan();
    che2.xem = (bF) => {
      let index = y.findIndex((item) => item.scene === bF);
      if (!(index < 0)) {
        bC.forEach((item, index2) => item.classList.toggle("is-gray", index2 !== index));
        che2.hien();
      }
    };
  }
  let win2 = getWin({
      tieuDe: MOI_NHIEM_VU_VAN_TIEU_BANG_HOI,
      x: 233,
      y: 109,
      w: 814,
      h: 501,
      tieuDeW: 385,
      ten: "vtm vtm-moi",
      onDong: () => bi(false),
    }),
    timer = 0,
    seconds = 0,
    bg = true,
    record = {};
  {
    buildI(win2.el, "nen-moi", 251, 147.25, 778, 358.5);
    let anh = s(p("img", "vtm-moi-anh"), { x: 269.4, y: 164.4, w: 393.6, h: 287.2 });
    anh.alt = "";
    anh.draggable = false;
    win2.them(anh, s(p("div", "vtm-moi-bong"), { x: 269.4, y: 164.4, w: 393.6, h: 287.2 }));
    record.dong = [
      getDem(win2.el, "", "vtm-giua vtm-vang", 678, 158, 339, 27),
      getDem(win2.el, "", "vtm-giua vtm-vang", 678, 185, 339, 27),
    ];
    getVll(win2.el, "Phần thưởng", "vtm-ngoc", 847, 216, 140);
    record.exp = buildO(win2.el, 679, 249.5, 167, 35, EXP2, "", "vtm-o--moi");
    record.dong2 = buildO(win2.el, 851, 249.5, 167, 35, DONG, "", "vtm-o--moi");
    record.qi = buildO(win2.el, 679, 284.5, 167, 35, CHAN_KHI2, "", "vtm-o--moi");
    buildO(win2.el, 851, 284.5, 167, 35, CHON_1_DAO_CU, "", "vtm-o--moi vtm-o--chi");
    record.cuon = getCuon({ x: 682, y: 329.5, w: 338, h: 129 });
    record.cuon.noi.classList.add("vtm-moi-mon");
    win2.them(record.cuon.el);
    record.dem = getDem(win2.el, "", "vtm-giua vtm-vang vtm-dem", 447, 478, 387, 27);
    buildNut({
      chu: NHAN_NHIEM_VU,
      kieu: "vang",
      x: 405,
      y: 525,
      vao: win2.el,
      khe: { x: 70 },
      onBam: () => bj(true),
    });
    buildNut({
      chu: HUY,
      kieu: "to",
      x: 675,
      y: 525,
      vao: win2.el,
      khe: { x: 70 },
      onBam: () => bj(false),
    });
    record.anh = anh;
  }
  function bi(bG) {
    clearInterval(timer);
    timer = 0;
    if (bG && !bg) {
      bg = true;
      store.answerInvite(false);
    }
  }
  function bj(guildId) {
    if (!bg) {
      bg = true;
      store.answerInvite(guildId);
    }
    clearInterval(timer);
    timer = 0;
    win2.an();
  }
  function buildXanh() {
    let dem = record.dem;
    dem.textContent = "";
    if (seconds <= 0) {
      dem.textContent = QUA;
      clearInterval(timer);
      timer = 0;
      return;
    }
    let xanhElement = p("span", "vtm-xanh", String(seconds));
    dem.append(aw + ":", xanhElement, GIAY);
    seconds -= 1;
  }
  let win3 = getWin({
      tieuDe: PHAN_THUONG_VAN_TIEU,
      x: 395,
      y: 157,
      w: 490,
      h: 405,
      tieuDeW: 385,
      ten: "vtm vtm-thuong",
    }),
    record2 = {};
  buildI(win3.el, "nen-thuong", 413, 195, 454, 264);
  record2.mon = p("div", "vtm-mon");
  win3.them(record2.mon);
  record2.exp = buildO(win3.el, 425, 376.5, 212, 34.5, THUONG_EXP, "", "vtm-o--moi vtm-o--thuong");
  record2.gong = buildO(win3.el, 642, 376.5, 213, 34.5, CONG_HIEN, "", "vtm-o--moi vtm-o--thuong");
  record2.dong = buildO(win3.el, 425, 411, 212, 35, DONG, "", "vtm-o--moi vtm-o--thuong");
  record2.qi = buildO(win3.el, 642, 411, 213, 35, _(CHAN_KHI2), "", "vtm-o--moi vtm-o--thuong");
  record2.vll = getVll(win3.el, VO_LAM_LENH_X2, "vtm-xanh hidden", 640, 352, 300);
  record2.xong = buildNut({
    chu: HOAN_THANH_NHIEM_VU,
    kieu: "vang",
    x: 412,
    y: 477,
    w: 220,
    vao: win3.el,
    khe: { x: 20 },
    onBam: () => {
      if (record2.chon > 0) {
        store.deliver(record2.chon);
      }
    },
  });
  buildNut({
    chu: HUY,
    kieu: "to",
    x: 652,
    y: 477,
    w: 220,
    vao: win3.el,
    khe: { x: 20 },
    onBam: () => win3.an(),
  });
  record2.chon = 0;
  let che3 = null,
    close = () => {
      if (che3) {
        let bG = che3;
        che3 = null;
        bG.an();
        bG.huy();
      }
    };
  Object.defineProperties(
    partytaskM.win,
    Object.getOwnPropertyDescriptors({
      get visible() {
        return win.mo;
      },
      open(bG = "self") {
        win.hien();
        b9(bG);
      },
      close() {
        if (win.mo) {
          win.an();
        }
        ba();
      },
      refresh() {
        if (win.mo) {
          b9(env.leader() ? aX : "self");
        }
      },
    }),
  );
  Object.defineProperties(
    partytaskM.invite,
    Object.getOwnPropertyDescriptors({
      get visible() {
        return win2.mo;
      },
      show(bG) {
        record.dong[0].textContent =
          BANG_CHU + "\x20" + String(bG.leader).trim() + DA_NHAN_NV_VAN_TIEU_BH + "，";
        record.dong[1].textContent = ak + "。";
        record.exp.dat(q(bG.exp));
        record.dong2.dat(q(bG.copper));
        record.qi.dat(bG.qi);
        let index = y.findIndex((item) => item.scene === bG.dest);
        record.anh.classList.toggle("hidden", index < 0);
        if (index >= 0) {
          record.anh.src = getSrc(
            "/art/program526/skin/ui.tse/ui.party.task.yaoqing." + NUMBERS2[index] + ".png",
          );
        }
        record.cuon.noi.textContent = "";
        record.cuon.noi.style.height = Math.ceil(bG.goods.length / 5) * 64.5 + "px";
        bG.goods.forEach((good, index) =>
          Nt(record.cuon.noi, good, (index % 5) * 67.5, Math.floor(index / 5) * 64.5),
        );
        record.cuon.capNhat();
        bg = false;
        seconds = bG.seconds;
        clearInterval(timer);
        buildXanh();
        timer = setInterval(buildXanh, 1000);
        win2.hien();
        se(win2);
        for (let element of record.dong) {
          element.classList.remove("vtm-2");
          e(element, 18, 13);
        }
      },
      dismiss() {
        bg = true;
        clearInterval(timer);
        timer = 0;
        win2.an();
      },
      close() {
        win2.an();
      },
    }),
  );
  Object.defineProperties(
    partytaskM.prize,
    Object.getOwnPropertyDescriptors({
      get visible() {
        return win3.mo;
      },
      show(bG) {
        record2.chon = 0;
        record2.xong.datTat(true);
        record2.mon.textContent = "";
        let list = [];
        bG.goods.forEach((good, index) => {
          let bK = Nt(
            record2.mon,
            good,
            435 + (index % 6) * 70,
            217 + Math.floor(index / 6) * 70,
            () => {
              list.forEach((item) => item.datChon(false));
              bK.datChon(true);
              record2.chon = good.id;
              record2.xong.datTat(false);
            },
          );
          list.push(bK);
        });
        record2.vll.classList.toggle("hidden", !bG.vll);
        record2.exp.dat(q(bG.exp));
        record2.gong.dat(bG.gong);
        record2.dong.dat(q(bG.copper));
        record2.qi.dat(bG.qi);
        win3.hien();
      },
      close() {
        win3.an();
      },
    }),
  );
  let bq = (bG, bH, bI, tieu) => {
    close();
    che3 = buildChe({
      tieu: tieu,
      lines: bG.map((item) => ({ text: item.text })),
      nuts: [
        {
          chu: DONG_Y,
          onBam: () => {
            che3 = null;
            if (bH) {
              bH();
            }
          },
        },
      ],
      onDong: () => {
        che3 = null;
        if (bI) {
          bI();
        }
      },
    });
  };
  Object.defineProperties(
    partytaskM.alert,
    Object.getOwnPropertyDescriptors({
      get visible() {
        return !!(che3 && che3.mo);
      },
      show(bG) {
        bq(bG, null, null, "Thông báo");
      },
      ask(bG, bH, bI) {
        bq(bG, bH, bI, bG[0] && bG[0].text === O ? "Hủy nhiệm vụ" : "Thông báo");
      },
      close: close,
    }),
  );
  store.on("carts", (npcId2) => {
    if (win.mo) {
      (npcId2 === npcId ? pane : pane2).ve();
      if (aX === b3(npcId2)) {
        nut.datTat((npcId2 === npcId ? pane : pane2).khoa());
      }
    }
  });
  store.on("upgrade", () => {
    if (win.mo) {
      pane3.focusNext();
      pane3.ve();
    }
  });
}
export { buildAnim };
