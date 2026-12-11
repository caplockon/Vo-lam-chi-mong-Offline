import "./1-build-che.js";
import {
  A as getWin,
  D as getXem,
  F as buildNut,
  ba as getHead,
  da as VALUE_25,
  ea as getArea,
  p as v,
  q as x,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import {
  D as NUMBERS,
  F as a6,
  W as getPlaceholder,
  X as a8,
  Z as a9,
  _ as aa,
  t as ab,
  ua as ac,
} from "../guild-window.js";
import { b as src, d as iconPath, e as ai } from "../guild-art.js";
import { d as aj } from "../../ui-kit/item-tooltip-bindings.js";
import {
  buildAbs,
  buildChe,
  buildI,
  buildO,
  buildT,
  buildTha,
  getPager,
  w,
} from "./1-build-che.js";
var Create = class {
  constructor(env) {
    this.env = env;
    this.flagId = 1;
    let win = getWin({
      tieuDe: getPlaceholder("帮会创建"),
      x: 161,
      y: 25,
      w: 939,
      h: 680,
      tieuDeW: 385,
      ten: "mbh-tao",
    });
    this.p = w(win);
    let vao = win.el;
    buildI(vao, "nen-tao", 181, 65, 899, 620);
    let buildOGo = (as, x2, y, w, h, maxLength, placeholder, aA) => {
      let input = v(aA ? "textarea" : "input", "mbh-o-go " + as);
      input.maxLength = maxLength;
      input.placeholder = placeholder;
      if (!aA) {
        input.type = "text";
        input.addEventListener("keydown", (event) => event.key === "Enter" && this.submit());
      }
      input.autocomplete = "off";
      input.spellcheck = false;
      return aA
        ? (x(input, { x: x2, y: y, w: w, h: h }), vao.append(input), input)
        : buildAbs(vao, input, x2, y, w, h);
    };
    buildT(vao, getPlaceholder("输入帮会名称"), "mbh-reu", 204, 93, 140, 27);
    this.name = buildOGo("mbh-giua", 351, 91.5, 525, 30, 12, getPlaceholder("帮会名称2-6个字"));
    buildNut({
      kieu: "nho",
      chu: "Kiểm tra",
      x: 932,
      y: 86,
      w: 126,
      h: 40,
      vao: vao,
      onBam: () => {
        let name = this.name.value;
        if (name.length < 2) {
          env.alert.tell(getPlaceholder("帮会名字最少两个字"));
        } else {
          env.actions.checkName(name);
        }
      },
    });
    buildT(vao, getPlaceholder("输入帮会公告"), "mbh-vang", 211, 161, 585, 27);
    this.notice = buildOGo("mbh-tb", 213, 200, 839, 118, 400, getPlaceholder("在此输入公告"), true);
    buildT(vao, "Mô tả", "mbh-reu mbh-giua", 284, 352, 100, 27);
    buildT(vao, "Chọn hình", "mbh-reu mbh-giua", 580, 352, 100, 27);
    buildT(vao, "Chọn màu", "mbh-reu mbh-giua", 860.5, 352, 127, 27);
    buildT(vao, getPlaceholder("输入帮旗名称"), "mbh-nhan mbh-giua", 202, 399, 264, 27);
    this.flagName = buildOGo(
      "mbh-giua mbh-co-ten",
      202,
      446,
      264,
      32,
      12,
      getPlaceholder("帮旗名字2-6字"),
    );
    let coLoiElement = x(v("div", "mbh-co-loi"), { x: 200, y: 498, w: 268, h: 79 });
    coLoiElement.append(
      v("span", "", getPlaceholder("初始帮旗为一级") + "\x20"),
      v("span", "mbh-xanh", "【" + getPlaceholder("可不断升级") + "】"),
      v("span", "", "\x20" + getPlaceholder("Party_createPanel#帮旗加成").replace(/\n/g, "\x20")),
    );
    vao.append(coLoiElement);
    buildI(vao, "co-khung", 530, 399, 200, 200);
    this.flag = v("img", "mbh-co");
    x(this.flag, { x: 540, y: 409, w: 180, h: 140 });
    this.flag.alt = "";
    this.flag.draggable = false;
    vao.append(this.flag);
    buildI(vao, "o-trang", 599, 557, 64, 30);
    this.pageText = buildT(vao, "1/4", "mbh-so mbh-ngoc mbh-giua", 599, 561, 64, 22);
    this.prev = v("button", "mbh-mui mbh-i mbh-i-mui-trai");
    this.next = v("button", "mbh-mui mbh-i mbh-i-mui-phai");
    for (let [neo, x2, third] of [
      [this.prev, 505.75, -1],
      [this.next, 733.25, 1],
    ]) {
      neo.type = "button";
      x(neo, { x: x2, y: 477.25, w: 21, h: 43.5 });
      getBuff(neo, 21, 43.5);
      neo.addEventListener("click", () => !neo.disabled && this.pickFlag(this.flagId + third));
      vao.append(neo);
    }
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("颜色还原"),
      x: 859,
      y: 470,
      w: 130,
      h: 40,
      tat: true,
      vao: vao,
    });
    buildT(vao, getPlaceholder("Party_createPanel#建立帮会条件"), "mbh-phi", 191, 642.5, 740, 25);
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("创建"),
      x: 946,
      y: 635,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => this.submit(),
    });
    this.pickFlag(1);
    env.store.on("nameok", (payload) => {
      if (this.p.visible && payload.ok) {
        env.say(
          getPlaceholder("Banghui_BanghuiCreatPanelMediator#帮会名可以使用", payload.name),
          0,
        );
      }
    });
  }
  pickFlag(an) {
    this.flagId = Math.min(4, Math.max(1, an));
    ai(this.flag, 10 + this.flagId);
    this.prev.disabled = this.flagId === 1;
    this.next.disabled = this.flagId === 4;
    this.pageText.textContent = this.flagId + "/4";
  }
  submit() {
    let env = this.env,
      ao = this.name.value,
      ap = this.notice.value,
      aq = this.flagName.value;
    if (ao.length > 6 || ao.length < 2) {
      env.alert.tell(getPlaceholder("帮会名字不符合"));
      return;
    }
    if (ap.length === 0) {
      env.alert.tell(getPlaceholder("请输入公告"));
      return;
    }
    if (aq.length > 6 || aq.length < 2) {
      env.alert.tell(getPlaceholder("帮旗名字不符合"));
      return;
    }
    env.actions.create(ao, ap, aq, this.flagId);
  }
  done() {
    this.name.value = "";
    this.notice.value = "";
    this.flagName.value = "";
    this.pickFlag(1);
    this.p.close();
  }
};
var _t = {
  "pop-dong": [457.5, 437.5],
  "pop-lenh": [451.5, 350.5],
  "pop-sl": [451.5, 289.5],
  "pop-ten": [445, 365],
  "nen-tc": [928.5, 491],
  "nen-doi": [787, 701],
  "nen-tg": [955.5, 712.5],
};
function V(an, ao, ap, aq, ar) {
  let [w, h] = _t[an];
  return { x: ao - (w - aq) / 2, y: ap + ar - h, w: w, h: h };
}
function buildI2(vao, item, x2, y, w, h) {
  let au = x(v("div", "mcb-i mcb-i-" + item), { x: x2, y: y, w: w, h: h });
  vao.append(au);
  return au;
}
function It(an) {
  return [].concat(an).map((item) => (typeof item == "string" ? item : item.text));
}
function buildT2(vao, ao, ap, x2, y, w, h) {
  let av = x(v("div", "mbh-t mcb-nhieu " + (ap || "")), { x: x2, y: y, w: w, h: h });
  for (let aw of It(ao)) {
    av.append(v("div", "", aw === "" ? "\u00a0" : aw));
  }
  vao.append(av);
  return av;
}
function Z(an) {
  let che = buildChe(an),
    element = che.cs.querySelector(".mk-cs-tieu-de");
  if (element) {
    element.style.top = "-12.5px";
  }
  return che;
}
function getAmount(vao, x, y, w, h, as, au) {
  let input = v("input", "mbh-o-go mbh-giua mcb-so-go");
  input.type = "text";
  input.inputMode = "numeric";
  input.maxLength = 15;
  input.autocomplete = "off";
  input.addEventListener("input", () => {
    let aw = input.value.replace(/\D/g, "");
    input.value = aw !== "" && Number(aw) > as() ? String(Math.floor(as())) : aw;
    if (au) {
      au();
    }
  });
  return buildAbs(vao, input, x, y, w, h);
}
var LABELS = ["Bang Chủ Lệnh", "Thanh Long Lệnh", "Bạch Hổ Lệnh", "Chu Tước Lệnh", "Huyền Vũ Lệnh"];
var cols2 = [
  ["玩家名字", 109, 127, "name", false, 119, 107],
  ["等级", 236, 50, "level", true, 249, 25],
  ["帮中职务", 286, 120, "rank", false, 321.5, 51],
  [LABELS[0], 406, 100, "t0", true, 417.5, 49, 476.5],
  [LABELS[1], 506, 100, "t1", true, 517, 55, 577],
  [LABELS[2], 606, 100, "t2", true, 613.5, 57, 680.5],
  [LABELS[3], 706, 100, "t3", true, 708.5, 72, 785.5],
  [LABELS[4], 806, 100, "t4", true, 818, 48, 876],
  ["铜钱", 906, 130, "copper", true, 915, 84, 1009],
  ["本帮贡献", 1036, 130, "contrib", true, 1052.5, 72, 1134.5],
];
var y = 275;
var h = 79;
var VALUE_6 = 6;
function buildLop(info) {
  let ao = aa(info)[0],
    ap = [...ao.matchAll(/(\d+) ([^,\d]+?Lệnh)/g)].map((item) => [item[2], item[1]]),
    match = ao.match(/([\d.]+) đồng/);
  if (match) {
    ap.push(["Tiền", match[1]]);
  }
  let vao = buildFrame({ ten: "mcb-lop", z: 58 });
  vao.dataset.stack = "none";
  let cheElement = v("div", "mk-che");
  cheElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    vao.remove();
  });
  vao.append(cheElement);
  getXem({ x: 861, y: 225, w: 278, h: 215, kieu: "toi", vao: vao });
  buildT(vao, ao.split(/\s\d/)[0], "mcb-bua-tieu", 881, 245, 238, 25);
  ap.forEach(([text, text2], index) => {
    let y = 270 + index * 25;
    vao.append(x(v("div", "mcb-bua-dong"), { x: 881, y: y, w: 238, h: 25 }));
    buildT(vao, text, "mcb-bua-ten", 881, y, 170, 25);
    buildT(vao, text2, "mbh-so mbh-trang mcb-bua-so", 1051, y + 1.5, text === "Tiền" ? 57 : 55, 22);
  });
  return vao;
}
var Contribute = class {
  constructor(env) {
    this.env = env;
    this.sortKey = "";
    this.per = 10;
    this.pageNo = 1;
    this.selected = -1;
    let win = getWin({
      tieuDe: getPlaceholder("帮会贡献"),
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mcb-ch",
      onDong: () => env.watch(),
    });
    this.p = w(win, {
      onOpen: () => {
        this.pageNo = 1;
        this.sortKey = "";
        env.bus.emit("audio:play", { id: "ui.open" });
        env.watch();
        this.render();
      },
      onClose: () => {
        env.bus.emit("audio:play", { id: "ui.close" });
        env.watch();
      },
    });
    let vao = win.el;
    buildI2(vao, "nen-ch", 94, 87, 1088, 579);
    buildT(vao, "Quỹ cống hiến", "mbh-ngoc mbh-giua", 560, 98, 156, 27);
    buildT(vao, "Chi tiết cống hiến", "mbh-ngoc mbh-giua", 553, 243, 170, 27);
    this.tokens = [131, 236, 306, 376, 446].map((x) => {
      let head = getHead({ x: x, y: 152, co: 60 });
      vao.append(head.el);
      return head;
    });
    buildT(vao, getPlaceholder("帮贡铜钱存量"), "mbh-nhan mbh-giua", 520, 146, 170, 27);
    this.coin = x(v("div", "mcb-coin"), { x: 669, y: 152.5, w: 20, h: 14 });
    vao.append(this.coin);
    this.copper = buildT(vao, "", "mbh-ngoc", 694, 146, 110, 27);
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("贡献铜钱"),
      x: 554,
      y: 182,
      w: 130,
      h: 40,
      khe: { x: 32 },
      vao: vao,
      onBam: () => env.panels.copper.show(),
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("贡献令牌"),
      x: 716,
      y: 182,
      w: 130,
      h: 40,
      khe: { x: 32 },
      vao: vao,
      onBam: () => env.panels.token.show(),
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("兑换帮派扩展符"),
      x: 937,
      y: 182.5,
      w: 200,
      h: 39,
      vao: vao,
      onBam: () => env.alert.ask(aa(env.store.info, true), () => env.actions.charm()),
    }).addEventListener("contextmenu", (event) => {
      event.preventDefault();
      buildLop(env.store.info);
    });
    this.sorts = [];
    for (let [nav, x2, w, fourth, fifth, sixth, w2, eighth] of cols2) {
      let dauElement = x(v(fifth ? "button" : "div", "mcb-dau"), { x: x2, y: y, w: w, h: h }),
        dauChuElement = x(
          v("span", "mcb-dau-chu", nav.length > 8 || /Lệnh$/.test(nav) ? nav : getPlaceholder(nav)),
          { x: sixth - x2, y: 0, w: w2, h: h },
        );
      dauElement.append(dauChuElement);
      if (
        fifth &&
        ((dauElement.type = "button"),
        dauElement.addEventListener("click", () => {
          this.sortKey = fourth;
          this.render();
        }),
        eighth != null)
      ) {
        let mui = x(v("i", "mbh-i mbh-i-xuong mcb-dau-mui"), {
          x: eighth - x2,
          y: 35,
          w: 20,
          h: 10,
        });
        dauElement.append(mui);
        this.sorts.push({ field: fourth, mui: mui });
      }
      vao.append(dauElement);
    }
    this.area = getArea({
      x: 109,
      y: 360,
      w: 1057 + VALUE_25 + 4,
      h: 200,
      dongCao: 36,
      khe: 5,
      vao: vao,
      veDong: (aD, aE, aF) => this.veDong(aD, aE, aF),
    });
    this.area.el.classList.add("mbh-vuot");
    buildT(vao, getPlaceholder("每页"), "mbh-nhan", 1035, 573, 40, 27);
    buildTha({
      vao: vao,
      x: 1077,
      y: 573,
      w: 90,
      ds: ac().map((item) => ({ id: item.id, text: String(item.id) })),
      chon: 10,
      onChon: (per) => {
        this.per = per;
        this.pageNo = 1;
        this.sortKey = "";
        this.render();
      },
    });
    this.pager = getPager(
      vao,
      568,
      574.5,
      () => this.turn(-1),
      () => this.turn(1),
      157.5,
    );
    buildT(vao, getPlaceholder("个人当前剩余帮贡值") + ":", "mbh-ngoc", 119, 618, 175, 27);
    this.gong = buildT(vao, "", "mbh-so mbh-cam mbh-giua", 301, 620.5, 168, 22);
    buildT(
      vao,
      "【" + getPlaceholder("个人帮贡可用于学习帮会武学") + "】",
      "mbh-xanh mbh-giua",
      633,
      618,
      400,
      27,
    ).style.fontWeight = "400";
    let store = env.store;
    store.on("info", () => this.p.visible && this.render());
    store.on("members", () => {
      this.sortKey = "";
      if (this.p.visible) {
        this.render();
      }
    });
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["info", "members"];
  }
  all() {
    let members = this.env.store.members;
    if (!members) {
      return [];
    }
    let ao = NUMBERS.map((item) => members.tokens.indexOf(item));
    return members.list.map((item) => {
      let record = {
        id: item.id,
        name: item.name,
        level: item.level,
        rank: item.rank,
        copper: item.copper,
        contrib: item.contrib,
      };
      ao.forEach((item2, index) => {
        record["t" + index] = item2 >= 0 ? item.tokens[item2] : 0;
      });
      return record;
    });
  }
  pages() {
    return Math.max(1, Math.ceil(this.all().length / this.per));
  }
  turn(an) {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo + an));
    this.sortKey = "";
    this.render();
  }
  veDong(an, ao, ap) {
    ap.classList.add("mbh-dong");
    ap.classList.toggle("mbh-chon", an.id === this.selected);
    buildO(ap, cols2, 109, [
      [a9(an.name), "mbh-vang"],
      [String(an.level), "mbh-so mbh-ngoc"],
      [ab(an.rank), "mbh-vang"],
      ...[0, 1, 2, 3, 4].map((item) => [String(an["t" + item]), "mbh-so mbh-vang"]),
      [String(an.copper), "mbh-so mbh-vang-to"],
      [String(an.contrib), "mbh-so mbh-vang-to"],
    ]);
    ap.dataset.vlTap = "1";
    ap.onclick = () => {
      this.selected = an.id;
      this.area.rows.forEach((row) => row.classList.toggle("mbh-chon", row === ap));
    };
  }
  render() {
    let store = this.env.store,
      info = store.info,
      map = new Map((info && info.stock ? info.stock : []).map((item) => [item.item, item])),
      aq = map.get(a6);
    this.coin.style.backgroundImage = 'url("' + src + "\x22)";
    this.copper.textContent = String(aq ? aq.count : 0);
    NUMBERS.forEach((id, index) => {
      let av = map.get(id),
        max = av ? av.count : 0,
        token = this.tokens[index];
      token.datDo({
        hinh: iconPath(this.env.actions.itemIconOf(id)),
        so: max === 0 ? "" : max,
        tat: max === 0,
      });
      aj(token.el, () => ({ id: id, count: Math.max(max, 1) }));
    });
    this.gong.textContent = String(store.self.gong);
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo));
    let all = this.all().slice((this.pageNo - 1) * this.per, this.pageNo * this.per);
    if (this.sortKey) {
      let sortKey = this.sortKey;
      all.sort((left, right) => (Number(right[sortKey]) || 0) - (Number(left[sortKey]) || 0));
    }
    this.sorts.forEach((sort) =>
      sort.mui.classList.toggle("mbh-i-len", sort.field === this.sortKey),
    );
    this.area.datDs(all, true);
    this.pager.dat(this.pageNo, this.pages());
  }
};
var Copper = class {
  constructor(env) {
    this.env = env;
    this.have = 0;
    let dongElement = V("pop-dong", 440, 165, 450, 426),
      win = Z({
        x: dongElement.x,
        y: dongElement.y,
        w: dongElement.w,
        h: dongElement.h,
        nen: "pop-dong",
        tieuDe: getPlaceholder("帮贡"),
        tieuDeW: 268,
        dong: { x: 850, y: 129 },
        modal: true,
      });
    this.p = w(win);
    let vao = win.el;
    buildI2(vao, "nen-dong", 460, 212, 410, 195);
    buildT(
      vao,
      getPlaceholder("Party_contribute_copperPanel#您的背包中拥有铜币").trim(),
      "mbh-vang mbh-giua",
      565,
      217,
      199,
      27,
    );
    let tienElement = x(v("div", "mcb-tien"), { x: 629, y: 253, w: 185, h: 30 });
    this.coin = v("div", "mcb-coin");
    this.copper = v("span", "mbh-so mbh-trang", "0");
    tienElement.append(this.coin, this.copper);
    vao.append(tienElement);
    buildT(
      vao,
      getPlaceholder("Party_contribute_copperPanel#您希望贡献多少到帮贡仓库"),
      "mbh-vang mbh-giua",
      535,
      293,
      259,
      27,
    );
    this.sub = buildNut({
      kieu: "tru",
      x: 474,
      y: 348,
      w: 45,
      h: 39,
      khe: { x: 24 },
      vao: vao,
      onBam: () => this.stepDown(),
    });
    this.amount = getAmount(vao, 529, 348, 132, 39, () => this.have);
    this.amount.addEventListener("keydown", (event) => event.key === "Enter" && this.submit());
    this.sum = buildNut({
      kieu: "cong",
      x: 671,
      y: 348,
      w: 45,
      h: 39,
      khe: { x: 24 },
      vao: vao,
      onBam: () => this.stepUp(),
    });
    this.max = buildNut({
      kieu: "nho",
      chu: "MAX",
      x: 726,
      y: 348,
      w: 130,
      h: 40,
      khe: { x: 10 },
      vao: vao,
      onBam: () => {
        this.amount.value = String(Math.floor(this.have));
      },
    });
    buildT2(
      vao,
      a8("Party_contribute_copperPanel#每捐献30万铜币增加贡献值1"),
      "mcb-goi-y",
      486,
      418,
      380,
      77,
    );
    this.ok = buildNut({
      kieu: "to",
      chu: getPlaceholder("确定"),
      x: 460,
      y: 506,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => this.submit(),
    });
    buildNut({
      kieu: "to",
      chu: getPlaceholder("取消"),
      x: 670,
      y: 506,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => this.p.close(),
    });
  }
  value() {
    let an = Number(this.amount.value);
    return Number.isFinite(an) ? an : 0;
  }
  stepDown() {
    let an = this.value();
    if (an > 10000) {
      this.amount.value = String(an - 10000);
    }
  }
  stepUp() {
    let an = this.value();
    if (an + 10000 < this.have) {
      this.amount.value = String(an + 10000);
    }
  }
  setHave(have) {
    this.have = Math.max(0, Number(have) || 0);
    this.copper.textContent = String(Math.floor(this.have));
    this.coin.style.backgroundImage = 'url("' + src + "\x22)";
    let disabled = this.have < 10000;
    this.sub.datTat(disabled);
    this.max.datTat(disabled);
    this.ok.datTat(disabled);
    this.sum.datTat(this.have < 20000);
  }
  show() {
    let attr = this.env.game.attr;
    this.setHave(attr ? attr.copper : 0);
    this.amount.value = "10000";
    this.p.open();
  }
  submit() {
    if (this.ok.disabled) {
      return;
    }
    let an = this.value();
    this.p.close();
    this.env.actions.donate(an);
  }
};
export { Contribute, Copper, Create, V, VALUE_6, Z, buildI2, buildT2, getAmount };
