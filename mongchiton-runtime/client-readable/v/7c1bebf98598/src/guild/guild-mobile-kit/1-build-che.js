import {
  A as getWin,
  F as buildNut,
  G as getTick,
  da as VALUE_25,
  e as r,
  ea as getArea,
  g as t,
  n as u,
  p as v,
  q as x,
  r as buildChu,
  s as Q,
  t as buildAn,
  u as getBuff,
  w as a2,
  x as a3,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import {
  W as getPlaceholder,
  Z as a9,
  ua as ac,
  v as VALUE_0,
  w as VALUE_1,
  x as VALUE_2,
} from "../guild-window.js";
import "../guild-art.js";
import "../../ui-kit/item-tooltip-bindings.js";
import { U as ak, V as Scroll } from "../../ui-kit/art-loader.js";
import { i as am } from "../../ui-kit/window-placement.js";
function buildI(vao, nen, x2, y, w, h) {
  let au = x(v("div", "mbh-i mbh-i-" + nen), { x: x2, y: y, w: w, h: h });
  vao.append(au);
  return au;
}
function buildT(vao, text, ap, x2, y, w, h) {
  let av = x(v("div", "mbh-t " + (ap || ""), text), { x: x2, y: y, w: w, h: h });
  vao.append(av);
  return av;
}
function getAuto(an) {
  let tick = getTick(an);
  tick.el.classList.add("mbh-tick");
  if (an.phai) {
    tick.el.classList.add("mbh-tick--phai");
  }
  tick.el.lastChild.classList.add("mbh-nhan");
  return tick;
}
function w(win, ao = {}) {
  let record = {
    root: win.el,
    get visible() {
      return win.mo;
    },
    open() {
      let aq = win.mo;
      win.hien();
      if (!aq && ao.onOpen) {
        ao.onOpen();
      }
    },
    close() {
      if (win.mo) {
        win.an();
        if (ao.onClose) {
          ao.onClose();
        }
      }
    },
    toggle() {
      if (win.mo) {
        record.close();
      } else {
        record.open();
      }
    },
  };
  return record;
}
function buildChe(an) {
  let frame = buildFrame({ an: true });
  if (an.modal) {
    frame.dataset.stack = "modal";
    frame.style.zIndex = "54";
  }
  if (an.modal || an.den) {
    frame.append(v("div", an.den ? "mk-che mbh-den" : "mk-che"));
  }
  let vao = x(v("div", "mk-cs"), { x: an.x, y: an.y, w: an.w, h: an.h });
  buildI(vao, an.nen, 0, 0, an.w, an.h);
  let firstChild = null;
  if (an.tieuDe != null) {
    let csTieuDeElement = v("div", "mk-cs-tieu-de");
    firstChild = buildChu(an.tieuDe, "tieu-de");
    csTieuDeElement.append(firstChild);
    if (an.tieuDeW) {
      csTieuDeElement.style.width = an.tieuDeW + "px";
      csTieuDeElement.style.padding = "0";
    }
    vao.append(csTieuDeElement);
  } else {
    vao.append(v("div", "mk-cs-keo"));
  }
  let record = {
      el: frame,
      cs: vao,
      get mo() {
        return !frame.classList.contains("hidden");
      },
      hien() {
        if (!record.mo) {
          a2(frame);
        }
        frame.classList.remove("hidden");
        am(frame);
      },
      an() {
        frame.classList.add("hidden");
      },
      dong() {
        if (record.mo) {
          record.an();
          if (an.onDong) {
            an.onDong();
          }
        }
      },
      tieuDe(av) {
        if (firstChild) {
          Q(firstChild, av);
        }
      },
    },
    closeElement = buildAn(getBuff(v("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  closeElement.addEventListener("click", () => record.dong());
  if (an.dong) {
    closeElement.style.right = "auto";
    x(closeElement, { x: an.dong.x - an.x, y: an.dong.y - an.y });
  }
  vao.append(closeElement);
  frame.append(vao);
  a3(frame, vao);
  return record;
}
function St(neo) {
  let rect = neo.getBoundingClientRect(),
    ap = u(),
    aq = r(ap, rect.left, rect.top);
  return { x: aq.x, y: aq.y, w: rect.width / ap.k, h: rect.height / ap.k };
}
function buildLopMenu(an) {
  let frame = buildFrame({ ten: "mbh-lop-menu", z: 58 });
  frame.dataset.stack = "none";
  let w = an.w || 128,
    menuElement = v("div", "mbh-menu"),
    ar = () => frame.remove();
  an.ds.forEach((item, index) => {
    let az = v("button", "mbh-menu-muc" + (index === an.chon ? " is-chon" : ""), item.chu);
    az.type = "button";
    az.addEventListener("click", () => {
      ar();
      item.onBam();
    });
    menuElement.append(az);
  });
  let cheElement = v("div", "mk-che");
  cheElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    ar();
  });
  frame.append(cheElement, menuElement);
  let neo = typeof an.neo.getBoundingClientRect == "function" ? St(an.neo) : an.neo,
    h = an.ds.length * 37,
    aw = u();
  if (an.duoi) {
    let y = neo.y + neo.h + h > 720 + aw.ey ? neo.y - h : neo.y + neo.h;
    x(menuElement, { x: neo.x, y: y, w: w });
  } else {
    x(menuElement, t(neo, { w: w, h: h }, { ex: aw.ex, ey: aw.ey }));
    menuElement.style.width = w + "px";
  }
  menuElement.style.height = "";
  return { el: frame, an: ar };
}
function getAlert() {
  let an = null,
    ao = null,
    che = buildChe({
      x: 395,
      y: 243,
      w: 450,
      h: 264,
      nen: "pop-hoi",
      modal: true,
      dong: { x: 805, y: 213 },
      onDong: () => au(false),
    }),
    hoiLoiElement = v("div", "mbh-hoi-loi");
  x(hoiLoiElement, { x: 425, y: 273, w: 390, h: 140 });
  let nut = buildNut({
      kieu: "to",
      chu: "",
      x: 415,
      y: 422,
      w: 200,
      h: 65,
      khe: { x: 10 },
      onBam: () => au(true),
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: "",
      x: 625,
      y: 422,
      w: 200,
      h: 65,
      khe: { x: 10 },
      onBam: () => au(false),
    });
  che.el.append(hoiLoiElement, nut, nut2);
  function au(aw) {
    let ax = aw ? an : ao;
    an = ao = null;
    che.an();
    if (ax) {
      ax();
    }
  }
  function buildRed(placeholder) {
    hoiLoiElement.textContent = "";
    for (let ax of Array.isArray(placeholder) ? placeholder : String(placeholder).split("\x0a")) {
      let ay = v(
        "div",
        typeof ax == "string" ? "" : ax.cls === "c-red" ? "mbh-do" : "",
        typeof ax == "string" ? ax : ax.text,
      );
      hoiLoiElement.append(ay);
    }
  }
  return {
    get visible() {
      return che.mo;
    },
    ask(placeholder, ax, ay = "Đồng ý", az = "Hủy", aA = undefined) {
      buildRed(placeholder);
      an = ax || null;
      ao = aA || null;
      nut.datChu(ay);
      nut2.datChu(az);
      nut.style.left = "415px";
      nut2.classList.remove("hidden");
      che.hien();
    },
    tell(placeholder, ax = "Đồng ý") {
      buildRed(placeholder);
      an = ao = null;
      nut.datChu(ax);
      nut.style.left = "520px";
      nut2.classList.add("hidden");
      che.hien();
    },
    close() {
      an = ao = null;
      che.an();
    },
  };
}
function getArea2(an) {
  let ao = x(v("div", an.thanh ? "mk-ds" : "mk-ds mbh-vuot"), {
      x: an.x,
      y: an.y,
      w: an.w,
      h: an.h,
    }),
    viewport = x(v("div", "mk-abs"), { x: 0, y: 0, w: an.w, h: an.h });
  viewport.style.overflow = "hidden";
  let cuonNoiElement = v("div", "mbh-cuon-noi");
  viewport.append(cuonNoiElement);
  ao.append(viewport);
  let scroll = new Scroll({
      parent: ao,
      viewport: viewport,
      content: cuonNoiElement,
      x: an.w - 25,
      y: an.thanhY || 0,
      height: an.thanhH || an.h,
    }),
    as = scroll.update.bind(scroll);
  scroll.update = (au, av) => {
    as(au, av);
    let thanhH = an.thanhH || scroll.height;
    scroll.node.style.height = thanhH + "px";
    ak(scroll, thanhH);
  };
  if (an.vao) {
    an.vao.append(ao);
  }
  return {
    el: ao,
    noi: cuonNoiElement,
    capNhat(au = false) {
      scroll.update(cuonNoiElement.offsetHeight || cuonNoiElement.scrollHeight || 0, au);
    },
  };
}
function buildAbs(vao, input, x2, y, w, h) {
  let buff = getBuff(x(v("label", "mk-abs mbh-bao"), { x: x2, y: y, w: w, h: h }), w, h);
  buff.append(input);
  vao.append(buff);
  return input;
}
function buildTha(an) {
  let chon = an.chon,
    neo = v("button", "mbh-tha");
  neo.type = "button";
  x(neo, { x: an.x, y: an.y, w: an.w, h: 30 });
  let thaChuElement = v("span", "mbh-tha-chu");
  neo.append(thaChuElement, v("i", "mbh-i mbh-i-xuong mbh-tha-mui"));
  getBuff(neo, an.w, 30);
  neo.classList.toggle("mbh-tha-loc", !!an.loc);
  neo.dataset.vlTap = "1";
  let ar = () => {
    let as = an.ds.find((item) => item.id === chon);
    thaChuElement.textContent = as ? as.text : "";
  };
  neo.addEventListener("click", () =>
    buildLopMenu({
      neo: neo,
      duoi: true,
      w: an.w,
      chon: an.ds.findIndex((item) => item.id === chon),
      ds: an.ds.map((item) => ({
        chu: item.text,
        onBam: () => {
          chon = item.id;
          ar();
          an.onChon(item.id);
        },
      })),
    }),
  );
  ar();
  an.vao.append(neo);
  return { el: neo };
}
function getPager(vao, ao, ap, aq, ar, as = 127.5, au = false) {
  let muiElement = v("button", "mbh-mui mbh-i mbh-i-mui-trai"),
    muiElement2 = v("button", "mbh-mui mbh-i mbh-i-mui-phai");
  for (let [neo, second, third] of [
    [muiElement, ao, aq],
    [muiElement2, ao + as, ar],
  ]) {
    neo.type = "button";
    x(neo, { x: second - 1.75, y: ap - 4, w: 21, h: 43.5 });
    getBuff(neo, 21, 43.5);
    neo.classList.toggle("mbh-mui-thap", au);
    neo.addEventListener("click", () => !neo.disabled && third());
    vao.append(neo);
  }
  let soElement = buildT(
    vao,
    "1/1",
    "mbh-so mbh-ngoc mbh-giua",
    ao + (as + 17.5) / 2 - 40,
    ap + 6.5,
    80,
    22,
  );
  return {
    so: soElement,
    dat(aB, aC) {
      soElement.textContent = aB + "/" + aC;
      muiElement.disabled = aB <= 1;
      muiElement2.disabled = aB >= aC;
    },
  };
}
var TAO_BANG_NHANH = "Tạo bang nhanh";
var THEM_10_BOT = "Thêm 10 bot";
var cols = [
  ["帮会名称", 109, 140, "name", false],
  ["现任帮主", 249, 140, "leader", false],
  ["门派", 389, 140, "leaderPartyId", true],
  ["帮中人数", 529, 140, "members", true],
  ["等级总和", 669, 140, "totalLevel", true],
  ["帮旗等级", 809, 140, "level", true],
  ["本周击杀BOSS数", 949, 217, "bossWeek", true],
];
function getBang(an) {
  let { vao, cols } = an,
    list = [];
  for (let [nav, x2, w, field, fifth] of cols) {
    let dauCotElement = x(v(fifth ? "button" : "div", "mbh-dau-cot"), {
        x: x2,
        y: 102,
        w: w,
        h: 36,
      }),
      dauChuElement = v("span", "mbh-dau-chu", getPlaceholder(nav));
    dauCotElement.append(dauChuElement);
    if (fifth) {
      dauCotElement.type = "button";
      let mui = v("i", "mbh-i mbh-i-xuong mbh-dau-mui");
      dauCotElement.append(mui);
      list.push({ field: field, mui: mui });
      dauCotElement.addEventListener("click", () => an.onSort(field));
    }
    vao.append(dauCotElement);
  }
  return {
    w: cols[cols.length - 1][1] + cols[cols.length - 1][2] - an.x0 + VALUE_25 + 4,
    datSort(sortKey) {
      list.forEach((item) => item.mui.classList.toggle("mbh-i-len", item.field === sortKey));
    },
  };
}
function buildO(an, cols, ap, list) {
  an.textContent = "";
  cols.forEach((col, index) =>
    an.append(
      x(v("div", "mbh-o mbh-cat " + list[index][1], list[index][0]), {
        x: col[1] - ap,
        y: 0,
        w: col[2],
        h: 36,
      }),
    ),
  );
}
function Mt(event) {
  let ao = r(u(), event.clientX, event.clientY);
  return { x: ao.x, y: ao.y, w: 1, h: 1 };
}
var List = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.sortKey = "";
    this.per = 10;
    this.filter = VALUE_0;
    let win = getWin({
      tieuDe: getPlaceholder("帮会"),
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mbh-ds",
      onDong: () => env.watch(),
    });
    this.p = w(win, {
      onOpen: () => {
        this.query(1);
        env.watch();
        this.render();
      },
      onClose: () => env.watch(),
    });
    let vao = win.el;
    buildI(vao, "nen-ds", 94, 87, 1088, 579);
    this.bang = getBang({
      vao: vao,
      cols: cols,
      x0: 109,
      onSort: (sortKey) => {
        this.sortKey = sortKey;
        this.selected = 0;
        this.render();
      },
    });
    this.area = getArea({
      x: 109,
      y: 143,
      w: this.bang.w,
      h: 405,
      dongCao: 36,
      khe: 5,
      vao: vao,
      veDong: (ar, as, au) => this.veDong(ar, au),
    });
    this.area.el.classList.add("mbh-vuot");
    buildT(vao, getPlaceholder("每页"), "mbh-nhan", 113, 571.5, 40, 27);
    buildTha({
      vao: vao,
      x: 155,
      y: 570,
      w: 90,
      ds: ac().map((item) => ({ id: item.id, text: String(item.id) })),
      chon: 10,
      onChon: (per) => {
        this.per = per;
        this.query(1);
      },
    });
    buildT(vao, getPlaceholder("显示"), "mbh-nhan", 306, 571.5, 40, 27);
    buildTha({
      vao: vao,
      x: 348,
      y: 570,
      w: 128,
      chon: VALUE_0,
      loc: true,
      ds: [
        { id: VALUE_0, text: getPlaceholder("所有帮会") },
        { id: VALUE_1, text: getPlaceholder("自动招人帮会") },
        { id: VALUE_2, text: getPlaceholder("招人验证帮会") },
      ],
      onChon: (filter) => {
        this.filter = filter;
        this.query(1);
      },
    });
    this.auto = getAuto({
      chu: getPlaceholder("自动同意任意帮主向本人发出的入帮邀请"),
      x: 957,
      y: 569,
      vao: vao,
      onDoi: (autoInvite) => env.actions.setAutoInvite(autoInvite),
    });
    buildNut({
      kieu: "nho-vang",
      chu: getPlaceholder("创建帮会"),
      x: 113,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () =>
        store.self.id
          ? env.say(getPlaceholder("Banghui_BanghuiListPanelMediator#您已经在帮会内"))
          : env.toggle("create"),
    });
    this.pager = getPager(
      vao,
      294,
      613.5,
      () => this.query(Math.max(1, this.page() - 1)),
      () => this.query(Math.min(this.pages(), this.page() + 1)),
      127.5,
      true,
    );
    this.gmBtn = buildNut({
      kieu: "nho",
      chu: TAO_BANG_NHANH,
      x: 498,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => env.actions.gm(store.self.id ? "guild bot 10" : "guild tao"),
    });
    this.apply = buildNut({
      kieu: "nho",
      chu: getPlaceholder("申请入帮"),
      x: 860,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => {
        let ar = this.row();
        if (ar) {
          this.applyTo(ar.id);
        }
      },
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("襄阳归属"),
      x: 1041,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => env.actions.openPanel("xiangyang"),
    });
    store.on("list", () => this.p.visible && this.render());
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["list"];
  }
  page() {
    return this.env.store.list ? this.env.store.list.page : 1;
  }
  pages() {
    return this.env.store.list ? Math.max(1, this.env.store.list.pages) : 1;
  }
  query(an) {
    this.selected = 0;
    this.env.store.queryList(this.filter, this.per, an);
  }
  rows() {
    let list = this.env.store.list,
      rows = list ? list.rows.slice() : [];
    if (this.sortKey) {
      let sortKey = this.sortKey;
      rows.sort((left, right) => (Number(right[sortKey]) || 0) - (Number(left[sortKey]) || 0));
    }
    return rows;
  }
  row() {
    let an = this.rows();
    return an.find((item) => item.id === this.selected) || an[0] || null;
  }
  applyTo(id) {
    if (this.env.store.self.id) {
      this.env.say(getPlaceholder("Banghui_BanghuiListPanelMediator#不能申请入帮"));
    } else {
      this.env.actions.apply(id);
    }
  }
  openMenu(an, event) {
    let env = this.env,
      aq = "Banghui_BanghuiListPanelMediator#";
    buildLopMenu({
      neo: Mt(event),
      w: 128,
      ds: [
        { chu: getPlaceholder(aq + "查看帮主"), onBam: () => env.actions.lookPlayer(an.leaderId) },
        { chu: getPlaceholder(aq + "查看帮会"), onBam: () => env.actions.lookGuild(an.id) },
        { chu: getPlaceholder(aq + "加为好友"), onBam: () => env.actions.addFriend(an.leader) },
        { chu: getPlaceholder(aq + "申请入帮"), onBam: () => this.applyTo(an.id) },
      ],
    });
  }
  veDong(an, ao) {
    ao.classList.add("mbh-dong");
    ao.classList.toggle("mbh-chon", an.id === this.selected);
    let list = [
      [a9(an.name), "mbh-vang"],
      [a9(an.leader), an.leaderOnline ? "mbh-vang" : "mbh-xam"],
      [an.leaderParty || "", "mbh-vang"],
      [an.members + "/" + an.max, "mbh-so mbh-vang-to"],
      [String(an.totalLevel), "mbh-so mbh-vang-to"],
      [
        ("" + an.level + getPlaceholder("级") + "\x20" + (an.flagName || "")).trim(),
        "mbh-so mbh-ngoc",
      ],
      [String(an.bossWeek || 0), "mbh-so mbh-vang-to"],
    ];
    buildO(ao, cols, 109, list);
    ao.dataset.vlTap = "1";
    ao.onclick = (aq) => {
      this.selected = an.id;
      this.render();
      this.openMenu(an, aq);
    };
  }
  render() {
    let store = this.env.store;
    this.auto.datBat(!!store.self.autoInvite);
    this.gmBtn.classList.toggle("hidden", !this.env.gm);
    this.gmBtn.datChu(store.self.id ? THEM_10_BOT : TAO_BANG_NHANH);
    let ao = this.rows();
    if (ao.length > 0 && !ao.some((item) => item.id === this.selected)) {
      this.selected = ao[0].id;
    }
    this.bang.datSort(this.sortKey);
    this.area.datDs(ao, true);
    this.apply.datTat(ao.length === 0);
    this.pager.dat(this.page(), this.pages());
  }
};
export {
  List,
  Mt,
  buildAbs,
  buildChe,
  buildI,
  buildLopMenu,
  buildO,
  buildT,
  buildTha,
  getAlert,
  getArea2,
  getAuto,
  getBang,
  getPager,
  w,
};
