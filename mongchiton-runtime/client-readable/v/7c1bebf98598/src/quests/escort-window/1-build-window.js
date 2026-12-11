import {
  $ as TOC_DO_CHAY_CUA_TIEU_XA,
  A as TIEU_XA_BI_CUOP_PHAT,
  B as f,
  C as DIEM,
  D as k,
  E as m,
  F as n,
  G as CAP_NHAN_VAT,
  H as DONG_TRONG_TUI_CA_NHAN,
  I as CONG_HIEN_CA_NHAN,
  J as EXP,
  K as CHAN_KHI,
  L as DONG,
  M as textContent,
  N as CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2,
  O as VO_LAM_LENH_X2,
  Q as H,
  T as TEN_TIEU_XA,
  U as DONG_Y_SUA,
  V as CAP_TIEU_XA,
  W as THUOC_TINH_TIEU_XA,
  X as NANG_CAP_TIEU_HAO,
  Y as text,
  Z as NHAP_TEN_TIEU_XA,
  _ as SL_TIEU_XA,
  a as a2,
  aa as TOC_DO_HOI_SL_CUA_TIEU_XA,
  b as a4,
  ba as KHONG_DE_TRONG_TEN_TIEU_XA,
  c as a6,
  ca as TEN_TIEU_XA_IT_NHAT_2_CHU,
  d as a8,
  da as DONG2,
  e as aa,
  g as buildLine,
  h as buildSlot,
  i as buildPanel,
  j as buildLabel,
  k as NHIEM_VU,
  l as VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN,
  m as ar,
  n as NANG_TIEU_XA,
  o as aw,
  p as MOI_CHON_TIEU_XA,
  q as CHON_DIEM_VAN_TIEU,
  qb as aC,
  r as XEM_LO_TRINH_TIEU,
  s as NHAN_DIEU_KIEN_NHIEM_VU,
  t as textContent2,
  u as DEN_TIEU_CUC,
  v as NHAN_NHIEM_VU_VAN_TIEU,
  w as GIOI_THIEU_VAN_TIEU,
  x as THUOC_TINH_TIEU_XA2,
  y as MOI_PHUT_HOI_PHUC,
  z as TOC_DO_CHAY,
} from "../escort-labels.js";
import { L as VALUE_22 } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import { u as aX } from "../../ui-kit/art-cache.js";
import { x as getSrc } from "../../core/environment.js";
import { buildPath } from "./2-build-invite.js";
var src = getSrc("/res/ui/world.jpg");
var VALUE_3 = 3;
function x(id, skin, art, b2, b3, w, h, b6, b7) {
  return {
    id: id,
    skin: skin,
    art: art,
    x: b2 - VALUE_3,
    y: b3 - VALUE_3,
    w: w,
    h: h,
    markX: b6 - VALUE_3,
    markY: b7 - VALUE_3,
  };
}
var Pt = [
  x(20015, "huashan", "huashan", 224, 50, 87, 56, 258, 57),
  x(20014, "gumu", "gumu", 105, 58, 87, 56, 156, 87),
  x(20011, "shendiaogu", "shendiaogu", 196, 102, 87, 56, 212, 102),
  x(20013, "zhongnanhoushan", "zhongnanhoushan", 30, 115, 87, 56, 93, 124),
  x(20012, "zhongnanshan", "zhongnanshan", 140, 135, 87, 56, 134, 166),
  x(20010, "xiangyangzhanchang", "xiangyangzhanchang", 211, 138, 87, 56, 260, 167),
  x(20006, "yuchun", "yuchun", 342, 133, 87, 56, 356, 180),
  x(20009, "taohuadao", "taohuadao", 426, 121, 87, 60, 474, 147),
  x(20002, "xiangyangcheng", "xiangyangcheng", 265, 194, 87, 56, 298, 219),
  x(20001, "zhongnanshanxia", "zhongnanshanxia", 165, 226, 87, 56, 206, 238),
  x(20003, "dashengguan", "dashengguan", 378, 245, 87, 56, 378, 268),
  x(20004, "niujiachun", "nuijiachun", 331, 306, 87, 56, 330, 324),
  x(20007, "jueqingshenjian", "queqingshenjian", 95, 297, 87, 69, 177, 334),
  x(20005, "jueqinggu", "queqinggu", 222, 348, 87, 56, 251, 339),
  x(20212, "yuanyueshanzhuang", "yuanyueshanzhuang", 355, 50, 87, 56, 393, 100),
  x(20250, "diwangbaoku", "diwangbaoku", 433, 194, 76, 53, 439, 220),
  x(20280, "baituoshanxia", "baituoshanxia", 30, 200, 87, 56, 113, 215),
];
var Vt = [
  { to: 20212, sceneId: 20002, npcId: 1656 },
  { to: 20002, sceneId: 20212, npcId: 1775 },
];
var PACKET = Object.freeze({
  Carts: 1040,
  Accept: 1041,
  InviteAnswer: 1042,
  Switch: 1043,
  Reward: 1044,
  Deliver: 1045,
  Cancel: 1046,
  UpgradeInfo: 1047,
  Rename: 1048,
  Upgrade: 1049,
  FlagList: 1050,
  FlagPut: 1051,
  FlagRename: 1052,
  FlagImage: 1053,
});
var PACKET2 = Object.freeze({
  Carts: 1060,
  Invite: 1061,
  Confirm: 1062,
  State: 1063,
  Teleport: 1064,
  Reward: 1065,
  Bar: 1066,
  UpgradeInfo: 1067,
  Cart: 1068,
  Result: 1069,
  FlagList: 1070,
  FlagInfo: 1071,
  FlagTags: 1072,
  FlagFight: 1073,
  FlagHour: 1074,
});
var VALUE_0 = 0;
var npcId = 1;
var npcId2 = 2;
var VALUE_02 = 0;
var VALUE_10 = 10;
var VALUE_13 = 13;
var STATE_0 = 0;
var STATE_1 = 1;
var STATE_2 = 2;
var VALUE_1 = 1;
var VALUE_12 = 1;
var VALUE_2 = 2;
var VALUE_32 = 3;
var VALUE_4 = 4;
var VALUE_5 = 5;
var VALUE_6 = 6;
var VALUE_7 = 7;
var VALUE_8 = 8;
var VALUE_1643 = 1643;
var VALUE_20002 = 20002;
function getGoods(reader) {
  let b0 = reader.u8(),
    list = [];
  for (let index = 0; index < b0; index++) {
    list.push({ id: reader.i32(), count: reader.i32(), name: reader.str(), icon: reader.i32() });
  }
  return list;
}
var readRecord = (reader) => !reader.bad && reader.left > 0 && reader.u8() === 1;
function readRecord2(reader) {
  let kind = reader.u8(),
    b1 = reader.u8(),
    carts = [];
  for (let index = 0; index < b1; index++) {
    let record = {
        enable: reader.u8() === 1,
        id: reader.i32(),
        name: reader.str(),
        hp: reader.i32(),
        recover: reader.i32(),
        speed: reader.i32(),
        punish: reader.i32(),
        line: [],
      },
      b5 = reader.u8();
    for (let index = 0; index < b5; index++) {
      record.line.push({ scene: reader.i32(), level: reader.u16(), name: reader.str() });
    }
    record.needLevel = reader.u16();
    record.deposit = reader.f64();
    record.needGong = reader.i32();
    record.rewardGong = reader.i32();
    record.rewardExp = reader.f64();
    record.rewardQi = reader.i32();
    record.rewardCopper = reader.f64();
    record.goods = getGoods(reader);
    carts.push(record);
  }
  return { kind: kind, carts: carts, times: reader.u8(), vll: readRecord(reader) };
}
function readRecord3(reader) {
  return {
    leader: reader.str(),
    dest: reader.i32(),
    exp: reader.f64(),
    qi: reader.i32(),
    copper: reader.f64(),
    goods: getGoods(reader),
    seconds: reader.u16(),
  };
}
function getAcceptRef(reader) {
  return {
    id: reader.i32(),
    name: reader.str(),
    sceneId: reader.i32(),
    sceneName: reader.str(),
    x: reader.i16(),
    y: reader.i16(),
  };
}
var At = Object.freeze({ id: 0, name: "", sceneId: 0, sceneName: "", x: 0, y: 0 });
function readRecord4(reader) {
  let record = {
    type: reader.u8(),
    status: reader.u8(),
    endNpc: reader.i32(),
    dest: reader.i32(),
    left: reader.i32(),
    canSelf: reader.u8() === 1,
    canGuild: reader.u8() === 1,
    cartId: reader.i32(),
    canReceive: reader.u8() === 1,
    owner: reader.u8() === 1,
    endRef: At,
    acceptRef: At,
  };
  if (!reader.bad && reader.left > 0) {
    record.endRef = getAcceptRef(reader);
    record.acceptRef = getAcceptRef(reader);
  }
  return record;
}
function getReward(reader) {
  return {
    gong: reader.i32(),
    exp: reader.f64(),
    qi: reader.i32(),
    copper: reader.f64(),
    goods: getGoods(reader),
    vll: readRecord(reader),
  };
}
function getBar(reader) {
  let state = reader.u8();
  return state !== STATE_0
    ? { state: state, minutes: 0, range: 0, x: 0, y: 0, scene: 0, seconds: 0 }
    : {
        state: state,
        minutes: reader.u16(),
        range: reader.u16(),
        x: reader.i16(),
        y: reader.i16(),
        scene: reader.i32(),
        seconds: reader.i32(),
      };
}
function readRecord5(reader) {
  let b0 = reader.u8(),
    list = [];
  for (let index = 0; index < b0; index++) {
    list.push({
      enable: reader.u8() === 1,
      id: reader.i32(),
      nick: reader.str(),
      name: reader.str(),
      hp: reader.i32(),
      recover: reader.i32(),
      speed: reader.i32(),
      copper: reader.f64(),
      items: getGoods(reader),
    });
  }
  return list;
}
function getCart(reader) {
  return reader.u8() !== 1
    ? null
    : {
        entity: reader.u32(),
        scene: reader.i32(),
        name: reader.str(),
        owner: reader.str(),
        x: reader.i16(),
        y: reader.i16(),
      };
}
function readRecord6(reader) {
  return { op: reader.u8(), ok: reader.u8() === 1 };
}
function readRecord7(reader) {
  let record = { open: reader.u8() === 1, seconds: reader.i32(), points: [], mine: 0, top: [] },
    b1 = reader.u16();
  for (let index = 0; index < b1; index++) {
    let record2 = {
      id: reader.i32(),
      scene: reader.i32(),
      sceneName: reader.str(),
      x: reader.i16(),
      y: reader.i16(),
      taken: reader.u8() === 1,
    };
    if (record2.taken) {
      record2.level = reader.u8();
      record2.flagName = reader.str();
      record2.img = reader.u8();
      record2.guildName = reader.str();
      record2.hp = reader.i32();
      record2.maxHp = reader.i32();
      record2.own = reader.u8() === 1;
    }
    record.points.push(record2);
  }
  record.mine = reader.i32();
  for (let index = 0; index < 2; index++) {
    record.top.push({ name: reader.str(), count: reader.i32() });
  }
  return record;
}
function getFlagInfo(reader) {
  return {
    level: reader.u8(),
    name: reader.str(),
    img: reader.u8(),
    putCost: reader.f64(),
    renameCost: reader.f64(),
    imageCost: reader.f64(),
    leader: reader.u8() === 1,
  };
}
function readRecord8(reader) {
  let b0 = reader.u16(),
    list = [];
  for (let index = 0; index < b0; index++) {
    list.push({ entity: reader.u32(), guild: reader.str(), level: reader.u8() });
  }
  return list;
}
var Z = Object.freeze([
  { scene: 20005, art: "ui.party.task.jueqinggu.1", x: 233, y: 226 },
  { scene: 20013, art: "ui.party.task.zhongnanshan.1", x: 57, y: 79 },
  { scene: 20015, art: "ui.party.task.huashan.1", x: 216, y: 41 },
]);
var VALUE_30 = 30;
var VALUE_83 = 83;
var Q = { 10: { dir: "longlan", frames: 25 } };
function buildCartAnim(aZ) {
  let img = a2("img", "pt-cart-anim");
  img.alt = "";
  img.draggable = false;
  let b1 = 0,
    b2 = 1,
    value30 = VALUE_30,
    timer = 0,
    biaochePath = () => "res/data/mc/biaoche/" + aZ + "/" + b1 + ".swf",
    getSrc2 = () =>
      Q[b1]
        ? getSrc("/res/data/h5/biaoche/" + Q[b1].dir + "/" + b2 + ".webp")
        : getSrc("/art/" + biaochePath() + "/0.png?frame=" + b2);
  return {
    img: img,
    set(b7) {
      if (b7 !== b1) {
        b1 = b7;
        b2 = 1;
        value30 = VALUE_30;
        img.src = getSrc2();
        if (Q[b1]) {
          value30 = Q[b1].frames;
          return;
        }
        let b8 = b1;
        aX(biaochePath()).then(
          (result) => {
            let frames = result.get(0) && result.get(0).frames;
            if (b8 === b1 && frames > 0) {
              value30 = frames;
            }
          },
          () => {},
        );
      }
    },
    play(b7) {
      clearInterval(timer);
      timer = 0;
      if (b7 && b1 > 0) {
        timer = setInterval(() => {
          b2 = (b2 % value30) + 1;
          img.src = getSrc2();
        }, VALUE_83);
      }
    },
  };
}
function buildWindow(aZ, store, env) {
  let panel = buildPanel(aZ, {
      cls: "pt-window",
      width: 680,
      height: 378,
      title: NHIEM_VU,
      onClose: () => bf(),
    }),
    body = panel.body,
    key = "self",
    tabsElement = a2("div", "pt-tabs"),
    list = [
      { key: "self", label: VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN },
      { key: "guild", label: ar, leader: true },
      { key: "upgrade", label: NANG_TIEU_XA, leader: true },
    ],
    b7 = list.map((item) => {
      let tabElement = a6("pt-tab", item.label, () => buildDown(item.key));
      tabsElement.append(tabElement);
      return tabElement;
    });
  body.append(tabsElement);
  let pane = buildPane(npcId),
    pane2 = buildPane(npcId2),
    pane3 = buildPane2();
  body.append(pane.root, pane2.root, pane3.root);
  let path = buildPath(aZ);
  function buildPane(npcId) {
    let root = a2("div", "pt-pane pt-pane-escort hidden"),
      anim = buildCartAnim("yunbiao");
    root.append(a4(anim.img, 3, 0));
    root.append(a4(a2("span", "pt-label c-green", CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2), 10, 144));
    let list = a4(a2("div", "pt-text pt-cart-attr"), 3, 163, 350, 135);
    root.append(list);
    let bl = 0,
      bm = 0;
    root.append(a4(a2("span", "pt-label c-orange", MOI_CHON_TIEU_XA + "："), 289, 7));
    let label = buildLabel((by) => {
      bl = by;
      bm = 0;
      render();
    });
    root.append(a4(label.text, 422, 6), a4(label.btn, 526, 6));
    root.append(a4(a2("span", "pt-label c-orange", CHON_DIEM_VAN_TIEU + "："), 289, 31));
    let label2 = buildLabel((by) => {
      bm = by;
      render();
    });
    root.append(a4(label2.text, 422, 30), a4(label2.btn, 526, 30));
    root.append(
      a4(
        a6("pt-btn2", XEM_LO_TRINH_TIEU, () => {
          let by = bw();
          if (by && by.line[bm]) {
            path.show(by.line[bm].scene);
          }
        }),
        551,
        29,
      ),
    );
    root.append(a4(a2("span", "pt-label c-orange", NHAN_DIEU_KIEN_NHIEM_VU), 319, 58));
    let list2 = a4(a2("div", "pt-text c-blue20"), 348, 73, 300, 65);
    root.append(list2);
    root.append(a4(a2("span", "pt-label c-orange", textContent2), 319, 122));
    let list3 = a4(a2("span", "pt-label c-green hidden", VO_LAM_LENH_X2), 505, 122);
    root.append(list3);
    let list4 = a4(a2("div", "pt-text c-blue20"), 348, 131, 300, 60);
    root.append(list4);
    let list5 = a4(a2("div", "pt-goods"), 340, 188);
    root.append(list5);
    root.append(
      a4(
        a6("pt-btn2", DEN_TIEU_CUC, () => {
          panel.close();
          env.goNpc();
        }),
        160,
        288,
      ),
    );
    let btn2Element = a4(
      a6("pt-btn2", NHAN_NHIEM_VU_VAN_TIEU, () => {
        let by = bw();
        if (by && by.line[bm]) {
          store.accept(npcId, by.id, by.line[bm].scene);
        }
      }),
      296,
      288,
    );
    root.append(btn2Element);
    root.append(
      a4(
        a6("pt-btn2", GIOI_THIEU_VAN_TIEU, () => env.alert(H)),
        450,
        288,
      ),
    );
    root.append(a4(label.list, 420, 23), a4(label2.list, 420, 47));
    function bw() {
      let cart = store.carts[npcId];
      return cart ? cart.carts[bl] : null;
    }
    function render() {
      let cart = store.carts[npcId];
      label.close();
      label2.close();
      if (!cart || cart.carts.length === 0) {
        return;
      }
      bl = Math.min(bl, cart.carts.length - 1);
      let cart2 = cart.carts[bl];
      label.set(
        cart.carts.map((cart) => ({ label: cart.name, dim: !cart.enable })),
        bl,
      );
      bm = Math.min(bm, Math.max(0, cart2.line.length - 1));
      label2.set(
        cart2.line.map((item) => ({ label: item.name, dim: item.level > env.level() })),
        bm,
      );
      anim.set(cart2.id);
      aa(list);
      list.append(
        buildLine([[THUOC_TINH_TIEU_XA2, "c-yellow"]]),
        buildLine([
          [
            "SL:" +
              cart2.hp +
              "\x20\x20" +
              MOI_PHUT_HOI_PHUC +
              cart2.recover +
              "\x20\x20" +
              TOC_DO_CHAY +
              cart2.speed +
              "\x20",
            "c-orange",
          ],
        ]),
        buildLine([[TIEU_XA_BI_CUOP_PHAT, "c-yellow"]]),
        buildLine([["" + f + cart2.punish + DIEM, "c-orange"]]),
        buildLine([[k, "c-orange"]]),
        buildLine([[m, "c-orange"]]),
        buildLine([[n, "c-red"]]),
      );
      aa(list2);
      list2.append(
        a2("div", "", "" + CAP_NHAN_VAT + cart2.needLevel),
        a2("div", "", "" + DONG_TRONG_TUI_CA_NHAN + aC(cart2.deposit)),
        a2("div", "", "" + CONG_HIEN_CA_NHAN + cart2.needGong),
      );
      a8(list3, !cart.vll);
      aa(list4);
      list4.append(
        a2("div", "", "" + CONG_HIEN_CA_NHAN + cart2.rewardGong),
        a2(
          "div",
          "",
          "" +
            EXP +
            aC(cart2.rewardExp) +
            "\x20\x20" +
            CHAN_KHI +
            cart2.rewardQi +
            "\x20\x20" +
            DONG +
            aC(cart2.rewardCopper),
        ),
        a2("div", "", textContent),
      );
      aa(list5);
      cart2.goods.forEach((good, index) =>
        list5.append(a4(buildSlot(good), (index % 6) * 47 + 2, Math.floor(index / 6) * 45 + 2)),
      );
      btn2Element.disabled = !cart2.enable;
    }
    return {
      root: root,
      render: render,
      anim: anim,
      show(by) {
        a8(root, !by);
        anim.play(by);
        if (by) {
          store.needCarts(npcId);
          render();
        }
      },
    };
  }
  function buildPane2() {
    let root = a2("div", "pt-pane pt-pane-upgrade hidden"),
      anim = buildCartAnim("shengji");
    root.append(a4(anim.img, 25, 60));
    let bj = 0;
    root.append(a4(a2("span", "pt-label c-orange", TEN_TIEU_XA + "："), 338, 20));
    root.append(a4(a2("div", "pt-input-bg"), 408, 19, 126, 20));
    let inputElement = a4(a2("input", "pt-input"), 410, 19, 122, 20);
    inputElement.type = "text";
    inputElement.maxLength = 12;
    inputElement.placeholder = NHAP_TEN_TIEU_XA;
    inputElement.setAttribute("aria-label", TEN_TIEU_XA);
    root.append(inputElement);
    root.append(
      a4(
        a6("pt-btn2", DONG_Y_SUA, () => {
          let rows = store.upgrade ? store.upgrade.rows : [],
            trim = inputElement.value.trim().normalize("NFC");
          if (rows[bj]) {
            if (trim === "") {
              env.alert([{ text: KHONG_DE_TRONG_TEN_TIEU_XA }]);
            } else {
              if ([...trim].length < 2) {
                env.alert([{ text: TEN_TIEU_XA_IT_NHAT_2_CHU }]);
              } else {
                store.rename(rows[bj].id, trim);
              }
            }
          }
        }),
        540,
        20,
      ),
    );
    root.append(a4(a2("span", "pt-label c-orange", CAP_TIEU_XA + "："), 338, 48));
    let label = buildLabel((bq) => {
      bj = bq;
      inputElement.value = "";
      render();
    });
    root.append(a4(label.text, 412, 47), a4(label.btn, 512, 48));
    root.append(
      a4(
        a6("pt-btn2", NANG_TIEU_XA, () => store.upgradeCart()),
        540,
        46,
      ),
    );
    root.append(a4(a2("span", "pt-label c-orange", THUOC_TINH_TIEU_XA + "："), 338, 70));
    let list = a4(a2("div", "pt-text"), 360, 105, 250);
    root.append(list);
    root.append(a4(a2("span", "pt-label c-orange", NANG_CAP_TIEU_HAO + "："), 338, 155));
    let list2 = a4(a2("div", "pt-text"), 360, 181, 250);
    root.append(list2);
    root.append(a4(a2("span", "pt-label c-orangered", text), 215, 245));
    root.append(a4(label.list, 408, 65));
    function render() {
      let rows = store.upgrade ? store.upgrade.rows : [];
      label.close();
      if (rows.length === 0) {
        return;
      }
      bj = Math.min(bj, rows.length - 1);
      let row = rows[bj];
      label.set(
        rows.map((row) => ({ label: row.name, dim: !row.enable })),
        bj,
      );
      anim.set(row.id);
      if (document.activeElement !== inputElement && inputElement.value === "") {
        inputElement.placeholder = row.nick || NHAP_TEN_TIEU_XA;
      }
      aa(list);
      list.append(
        a2(
          "div",
          "",
          SL_TIEU_XA + "\x20" + row.hp + "\x20\x20" + TOC_DO_CHAY_CUA_TIEU_XA + "\x20" + row.speed,
        ),
        a2("div", "", TOC_DO_HOI_SL_CUA_TIEU_XA + "\x20" + row.recover),
      );
      aa(list2);
      if (row.copper > 0 || row.items.length > 0) {
        list2.append(a2("div", "", DONG2 + ":\x20" + aC(row.copper)));
        list2.append(
          a2("div", "", row.items.map((item) => item.name + "\x20x" + item.count).join("\x20\x20")),
        );
      }
    }
    return {
      root: root,
      render: render,
      anim: anim,
      focusNext() {
        let rows = store.upgrade ? store.upgrade.rows : [],
          index = rows.findIndex((row) => !row.enable);
        bj = index > 0 ? index - 1 : rows.length - 1;
      },
      show(bq) {
        a8(root, !bq);
        anim.play(bq);
        if (bq) {
          store.needUpgrade();
          render();
        }
      },
    };
  }
  function bf() {
    pane.anim.play(false);
    pane2.anim.play(false);
    pane3.anim.play(false);
    path.close();
  }
  function buildDown(key2) {
    let bi = env.leader();
    if (!bi && key2 !== "self") {
      env.notice(aw, VALUE_22);
      key2 = key === "self" || bi ? key : "self";
    }
    key = key2;
    list.forEach((item, index) => {
      b7[index].classList.toggle("is-down", item.key === key2);
    });
    pane.show(key2 === "self");
    pane2.show(key2 === "guild");
    pane3.show(key2 === "upgrade");
  }
  store.on("carts", (payload) => {
    if (panel.visible) {
      (payload === npcId ? pane : pane2).render();
    }
  });
  store.on("upgrade", () => {
    if (panel.visible) {
      pane3.focusNext();
      pane3.render();
    }
  });
  return {
    get visible() {
      return panel.visible;
    },
    open(key = "self") {
      panel.open();
      buildDown(key);
    },
    close() {
      panel.close();
    },
    refresh() {
      if (panel.visible) {
        buildDown(env.leader() ? key : "self");
      }
    },
  };
}
export {
  PACKET,
  PACKET2,
  Pt,
  STATE_0,
  STATE_1,
  STATE_2,
  VALUE_0,
  VALUE_02,
  VALUE_1,
  VALUE_10,
  VALUE_12,
  VALUE_13,
  VALUE_1643,
  VALUE_2,
  VALUE_20002,
  VALUE_3,
  VALUE_32,
  VALUE_4,
  VALUE_5,
  VALUE_6,
  VALUE_7,
  VALUE_8,
  Vt,
  Z,
  buildCartAnim,
  buildWindow,
  getBar,
  getCart,
  getFlagInfo,
  getReward,
  npcId,
  npcId2,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  readRecord7,
  readRecord8,
  src,
};
