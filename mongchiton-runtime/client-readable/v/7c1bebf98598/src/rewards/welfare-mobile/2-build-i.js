import "./1-build-hop-toi.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  ba as getHead,
  ca as buildLuoi,
  p as k,
  q as l,
  r as buildChu,
} from "../../ui-kit/mobile-window.js";
import { b as S } from "../daily-window-frame.js";
import { j as PACKET, l as VALUE_1, m as VALUE_2 } from "../../ui-kit/activity-item-slot.js";
import { e as src4 } from "../welfare-art.js";
import { d as ah } from "../../ui-kit/item-tooltip-bindings.js";
import { x as getSrc } from "../../core/environment.js";
import { emitGiftM } from "./1-build-hop-toi.js";
var LABELS2 = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
var NUMBERS = [88, 196, 304, 413, 523, 632, 740];
var NUMBERS2 = [104, 104, 105, 106, 105, 104, 104];
var NUMBERS3 = [220, 291, 362, 433, 504, 575];
function L(className, item, record, ngay) {
  let ar = k("div", className, item);
  if (record) {
    l(ar, record);
  }
  if (ngay) {
    ngay.append(ar);
  }
  return ar;
}
function buildI(am) {
  let { socket, bus } = am,
    aq = (aB, aC) => socket.send(aB, aC),
    win = null,
    record = null,
    data = null,
    day = 0;
  function buildI() {
    win = getWin({
      tieuDe: "Mỗi ngày tích lũy",
      x: 48,
      y: 47,
      w: 1184,
      h: 635,
      tieuDeW: 327,
      onDong: () => bus.emit("daily:sign-closed"),
    });
    let ngay = win.el;
    win.cs.insertBefore(
      L("mpl-i mpl-i-dd-nen", "", { x: 0, y: -25, w: 1220, h: 660 }),
      win.nutDong,
    );
    L("mpl-i mpl-i-dd-dau", "", { x: 90, y: 114, w: 754, h: 53 }, ngay);
    L("mpl-i mpl-i-dd-thu", "", { x: 88, y: 177, w: 756, h: 36 }, ngay);
    L("mpl-i mpl-i-dd-qua", "", { x: 878, y: 187, w: 190, h: 320 }, ngay);
    LABELS2.forEach((item, index) =>
      L(
        "mpl-t mpl-giua mpl-ngoc",
        item,
        { x: NUMBERS[index], y: 181.5, w: NUMBERS2[index], h: 27 },
        ngay,
      ),
    );
    let thang = L("mpl-dau", "", { x: 380, y: 123.5, w: 174, h: 33 }, ngay);
    L("mpl-t mpl-nhan-vang", "Số lần tích lũy", { x: 605, y: 127, h: 27 }, ngay);
    let lan = L("mpl-t mpl-so mpl-vang", "", { x: 718, y: 129.5, w: 110, h: 22 }, ngay);
    L("mpl-t mpl-giua", "Phần quà nhận được", { x: 878, y: 127.5, w: 190, h: 27 }, ngay);
    let ngay2 = L("", "", { x: 0, y: 0, w: 0, h: 0 }, ngay),
      qua = L("", "", { x: 0, y: 0, w: 0, h: 0 }, ngay),
      nhan = buildNut({
        chu: "Nhận quà",
        kieu: "nho-vang",
        x: 864,
        y: 593,
        w: 124.5,
        h: 40,
        tat: true,
        vao: ngay,
        onBam: () => {
          if (data) {
            aq(PACKET.SignClaim, (writer) => writer.i32(ax()));
          }
        },
      }),
      tichLuy = buildNut({
        chu: "Tích lũy",
        kieu: "nho",
        x: 1079.5,
        y: 593,
        w: 124.5,
        h: 40,
        vao: ngay,
        onBam: () => aq(PACKET.SignCheck),
      });
    record = {
      el: ngay,
      thang: thang,
      lan: lan,
      ngay: ngay2,
      qua: qua,
      nhan: nhan,
      tichLuy: tichLuy,
      the: null,
    };
  }
  function ax() {
    return day || (data ? data.focus : 1);
  }
  function buildI2(data) {
    record.ngay.textContent = "";
    let aC = data.firstWeekday - 1;
    for (let index = 0; index < 42; index++) {
      let aE = index % 7,
        y = NUMBERS3[Math.floor(index / 7)],
        aG = index - aC + 1;
      if (aG < 1 || aG > data.days) {
        continue;
      }
      let record2 = { x: NUMBERS[aE], y: y, w: NUMBERS2[aE], h: 64 },
        aI = aG === data.today;
      if (aI) {
        L(
          "mpl-i mpl-i-dd-nay",
          "",
          { x: record2.x - 13.5, y: y, w: NUMBERS2[aE] + 27, h: 64 },
          record.ngay,
        );
        L(
          "mpl-i mpl-i-dd-nay-dai",
          "",
          { x: record2.x - 2, y: y - 2, w: NUMBERS2[aE] + 4, h: 23 },
          record.ngay,
        );
        L(
          "mpl-t mpl-giua mpl-vang mpl-nhe",
          "Hôm nay",
          { x: record2.x, y: y - 6, w: NUMBERS2[aE], h: 27 },
          record.ngay,
        );
      } else {
        L("mpl-ngay", "", record2, record.ngay);
      }
      L(
        "mpl-t mpl-giua mpl-ngay-so",
        String(aG),
        { x: record2.x, y: y + (aI ? 9.5 : 15.5), w: NUMBERS2[aE], h: 33 },
        record.ngay,
      );
      if ((data.mask & (1 << aG)) !== 0) {
        L(
          "mpl-i mpl-i-tick",
          "",
          { x: record2.x + record2.w - (aI ? 28 : 38), y: y + (aI ? 26 : 2), w: 36, h: 36 },
          record.ngay,
        );
      }
    }
  }
  function buildTheDd(data2) {
    let aC = ax(),
      index = Math.max(
        0,
        data2.tiers.findIndex((tier) => tier.day === aC),
      );
    if (!record.the || record.the.nodes.length !== data2.tiers.length) {
      if (record.the) {
        record.the.nodes.forEach((node) => node.remove());
      }
      record.the = getThe({
        ds: data2.tiers.map((tier) => tier.day + " ngày"),
        x: 1088,
        y: 176,
        kieu: "trang",
        buoc: 74,
        vao: record.el,
        onChon: (aG) => {
          day = data.tiers[aG].day;
          buildTheDd(data);
        },
      });
      record.the.nodes.forEach((node) => node.classList.add("mpl-the-dd"));
    } else {
      data2.tiers.forEach((tier, index) => record.the.datChu(index, tier.day + " ngày"));
    }
    record.the.datChon(index);
    let tier = data2.tiers[index];
    record.qua.textContent = "";
    (tier ? tier.rewards : []).slice(0, 15).forEach((item, index) => {
      let head = getHead({
        x: 878 + 65 * (index % 3),
        y: 187 + 65 * Math.floor(index / 3),
        co: 60,
        hinh: item.icon > 0 ? "" + src4 + item.icon + ".jpg" : "",
        so: item.count > 0 ? item.count : "",
        khoa: !!item.bind,
        nhan: item.name,
      });
      ah(head.el, () => item);
      record.qua.append(head.el);
    });
    let state = tier ? tier.state : 0;
    record.nhan.datChu(state === VALUE_2 ? "Đã nhận" : "Nhận quà");
    record.nhan.datTat(state !== VALUE_1);
  }
  function buildChon() {
    if (!(!win || !win.mo || !data)) {
      record.thang.textContent = "";
      record.thang.append(buildChu("T. " + data.month, "the-chon"));
      record.lan.textContent = S(data) + " lần";
      buildI2(data);
      buildTheDd(data);
      record.tichLuy.datTat((data.mask & (1 << data.today)) !== 0);
    }
  }
  bus.on("daily:open", (payload) => {
    if (!(!payload || payload.panel !== "sign")) {
      if (!win) {
        buildI();
      }
      day = 0;
      win.hien();
      aq(PACKET.SignInfo);
    }
  });
  bus.on("daily:data", (payload) => {
    if (!(!payload || payload.what !== "sign")) {
      data = payload.store.sign;
      if (data && !data.open) {
        if (win) {
          win.an();
          bus.emit("daily:sign-closed");
        }
        return;
      }
      buildChon();
    }
  });
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed" && win) {
      win.an();
    }
  });
}
var src = getSrc("/res/data/ico_jpg/icon_");
var src2 = getSrc("/art/program526/skin/ui.tse/ui.ico.money.copper.png");
var src3 = getSrc("/art/program526/skin/ui.tse/ui.ico.money.silver.png");
function B(className, ao, numbers, vao) {
  let ar = k("div", className, ao);
  l(ar, numbers);
  vao.append(ar);
  return ar;
}
function buildI2(am) {
  let { bus } = am,
    win = null,
    record = null,
    record2 = null,
    as = () => am.game && am.game.items;
  function buildI(ay) {
    win = getWin({
      tieuDe: ay("XingShouLiBaoPanel#傲剑有礼"),
      x: 351,
      y: 145,
      w: 296,
      h: 454,
      tieuDeW: 185,
    });
    let vao = win.el;
    win.cs.insertBefore(
      B("mpl-i mpl-i-qt-nen", "", { x: 0, y: 0, w: 296, h: 454 }, win.cs),
      win.nutDong,
    );
    B(
      "mpl-t mpl-nhan-vang",
      ay("XingShouLiBaoPanel#打开等级"),
      { x: 371, y: 185, w: 105, h: 27 },
      vao,
    );
    let cap = B("mpl-t mpl-so mpl-giua", "", { x: 481.5, y: 187.5, w: 100, h: 22 }, vao);
    B(
      "mpl-t mpl-nhan-vang",
      ay("XingShouLiBaoPanel#铜钱"),
      { x: 371, y: 427.8, w: 75, h: 27 },
      vao,
    );
    B(
      "mpl-t mpl-nhan-vang mpl-nhan-gon",
      ay("XingShouLiBaoPanel#礼金"),
      { x: 371, y: 466.5, w: 84, h: 27 },
      vao,
    );
    B("mpl-tien", "", { x: 456, y: 427.3, w: 20, h: 27 }, vao).style.backgroundImage =
      'url("' + src2 + "\x22)";
    B("mpl-tien", "", { x: 456, y: 466, w: 20, h: 27 }, vao).style.backgroundImage =
      'url("' + src3 + "\x22)";
    let dong = B("mpl-t mpl-so mpl-vang", "", { x: 481, y: 430.3, w: 140, h: 22 }, vao),
      khoa = B("mpl-t mpl-so mpl-vang", "", { x: 481, y: 469, w: 140, h: 22 }, vao),
      luoi = buildLuoi({
        x: 376,
        y: 228,
        cot: 4,
        hang: 3,
        co: 60,
        buocX: 62,
        buocY: 62,
        tong: 0,
        vao: vao,
        layDo: (aF) => (record2 && record2.items[aF] ? av(record2.items[aF]) : {}),
        onGiu: (aF, event) => aw(aF, event),
      });
    vao.append(luoi.el);
    let nut = buildNut({
      chu: ay("XingShouLiBaoPanel#打开礼包"),
      kieu: "vang",
      x: 399,
      y: 514,
      w: 200,
      h: 65,
      vao: vao,
      onBam: () => {
        if (record2) {
          let { box, slot } = record2.pack;
          win.an();
          record2.take(box, slot);
        }
      },
    });
    record = { cap: cap, dong: dong, khoa: khoa, luoi: luoi, nut: nut };
  }
  function av(item) {
    let az = as() ? as().def(item.id) : undefined;
    return {
      hinh: az && az.icon > 0 ? "" + src + az.icon + ".jpg" : "",
      so: item.count > 1 ? item.count : "",
      pc: item.quality >= 2 ? item.quality : 0,
      khoa: !!item.bind,
      nhan: az ? az.name : "",
    };
  }
  function aw(ay, event) {
    let item = record2 && record2.pack.items[ay],
      aB = as();
    if (!item || !aB || !aB.def(item.id)) {
      return;
    }
    let aC = () =>
      aB.describe({
        slot: 0,
        id: item.id,
        count: item.count,
        quality: item.quality,
        bind: item.bind,
        dur: 0,
        innate: 0,
        stars: [],
        opts: [],
        typeTip: 1,
      });
    if (aB.tooltip) {
      aB.tooltip.show(item.id, aC, event ? event.clientX : 0, event ? event.clientY : 0, {
        anchor: event && event.currentTarget,
      });
    }
  }
  bus.on("twitchgift:pack", (payload) => {
    if (!win) {
      buildI(payload.t);
    }
    record2 = { pack: payload.pack, take: payload.take, items: payload.pack.items };
    let az = payload.level >= payload.pack.level;
    record.cap.textContent = String(payload.pack.level);
    record.cap.classList.toggle("mpl-xanh", az);
    record.cap.classList.toggle("mpl-do", !az);
    record.dong.textContent = String(payload.pack.copper);
    record.khoa.textContent = String(payload.pack.locked);
    record.luoi.datTong(payload.pack.items.length);
    record.luoi.sangTrang(0);
    record.luoi.ve();
    record.nut.datTat(!az);
    win.hien();
  });
  let ax = () => win && win.an();
  bus.on("item:bag-closed", ax);
  bus.on("self:info", ax);
  bus.on("net:state", (payload) => payload && payload.state === "closed" && ax());
}
function oo(am) {
  am.addStyle("css/m/phuc-loi.css");
  emitGiftM(am);
  buildI(am);
  buildI2(am);
}
export { oo };
