import { x as getSrc } from "../core/environment.js";
function readRecord(reader, now) {
  let id = reader.i32(),
    icon = reader.i32(),
    effect = reader.i32(),
    flags = reader.u8(),
    status = reader.u8(),
    group = reader.u8(),
    a6 = reader.f64(),
    total = reader.f64(),
    a8 = reader.f64(),
    a9 = (flags & 8) !== 0,
    aa = a9 ? 0 : a8,
    stacks = a9 ? a8 : 0,
    span = a6 > 0 ? a6 : 0;
  return {
    id: id,
    icon: icon,
    effect: effect,
    flags: flags,
    status: status,
    group: group,
    at: now,
    span: span,
    endAt: span > 0 ? now + span : 0,
    total: total,
    value: aa,
    stacks: stacks,
  };
}
var LABELS = Object.freeze({
    天: "ngày",
    时: " giờ",
    分: "Phút",
    秒: " giây",
    "佩戴部位\x20\x20\x20武器": "Vị trí   Vũ khí",
    "装备阶数\x20\x20\x20唯一": "Cấp trang bị   Duy nhất",
    "使用等级\x20\x20\x20不限": "Cấp sử dụng   không ",
    "门派限制\x20\x20\x20不限": "Giới hạn phái   Không",
    游龙之刃描述:
      "Người đời chỉ biết Du Long Đao có từ thượng cổ, được luyện từ huyền thiết và nội đơn của thần thú, không ai biết rõ lai lịch thực sự của nó. Truyền thuyết đồn rằng: Du long xuất thế, thiên địa vạn biến, tranh đoạt vương giả.",
    "耐久度\x20\x20\x20\x20\x20永不磨损": "Độ bền     Vĩnh viễn",
    "强化等级\x20\x20\x20无法锻造": "Cấp cường hóa   Không thể rèn",
    基本属性: "Thuộc tính cơ bản",
    攻击: "Công",
    防御: "Phòng",
    暴击: "Bạo",
    闪避: "Né",
    特殊属性: "Thuộc tính đặc biệt",
    "【王威】：战斗时有额外5%的几率打出3倍暴击伤害":
      "[Vương Uy]: Tăng 5% sát thương bạo kích x3 khi chiến đấu",
    "【臣服】：战斗时有额外5%的几率将对手从坐骑上击落":
      "[Thần Phục]: Khi chiến đấu có xác suất 5% khiến đối thủ rơi khỏi thú cưỡi",
    游龙之刃冷却: "[Hồi chiêu]:   30 giây",
    "ItemTipData#剩余时间": "Thời gian chờ: ",
    "ItemTipData#剩余加成时间": "Thời gian thêm còn",
    "ItemTipData#剩余储量": "Còn lại: ",
    "ItemTipData#失效时间": "Có hiệu lực đến: ",
  }),
  HIEN_BUFF = "Hiện BUFF",
  MO_DONG_BUFF = "Mở dòng BUFF",
  AN_BUFF = "Ẩn BUFF",
  DA_NHAN_TRANG_THAI_TANG_THEM = "Đã nhận trạng thái tăng thêm",
  TRANG_THAI_CHUA_NHAN = "Trạng thái chưa nhận",
  k = LABELS["ItemTipData#剩余时间"],
  P = LABELS["ItemTipData#剩余储量"],
  H = LABELS["ItemTipData#失效时间"],
  W = LABELS["天"],
  X = LABELS["时"],
  G = LABELS["分"],
  K = LABELS["秒"],
  FFE21D = "#ffe21d",
  FFFFFF = "#ffffff",
  FF0000 = "#ff0000",
  color = "#9933fa",
  FF9912 = "#ff9912",
  GROUP_3 = 3,
  VALUE_4200 = 4200;
function z(i) {
  let l = Math.max(0, Math.floor(i)),
    p = Math.floor(l / 86400),
    r = Math.floor((l % 86400) / 3600),
    u = Math.floor(((l % 86400) % 3600) / 60),
    w = Math.floor(((l % 86400) % 3600) % 60),
    text = "";
  if (p > 0) {
    text += p + W;
  }
  if (r > 0) {
    text += r + X;
  }
  if (u > 0) {
    text += u + G;
  }
  if (w > 0) {
    text += w + K;
  }
  return text;
}
function q(date) {
  let minutes = date.getMinutes();
  return (
    date.getDate() +
    "-" +
    (date.getMonth() + 1) +
    "-" +
    date.getFullYear() +
    "\x20\x20" +
    date.getHours() +
    ":" +
    (minutes < 10 ? "0" + minutes : minutes)
  );
}
function m(entry, text, now, now2) {
  let lines = [];
  if (text) {
    lines.push({ text: text.desc || "", color: FFFFFF });
  }
  if (entry) {
    if (entry.note) {
      lines.push({ text: entry.note, color: FF0000 });
    }
    let w = entry.endAt > 0 ? entry.endAt - now : 0,
      F = entry.group === GROUP_3;
    if (!F && (entry.flags & 1) !== 0 && w >= 1000) {
      lines.push({ text: k + z(w / 1000), color: FFFFFF });
    }
    if (entry.value > 0) {
      lines.push({ text: P + entry.value, color: FFFFFF });
    }
    if (F && w > 0) {
      lines.push({ text: H + q(new Date(now2 + w)), color: FF0000 });
    }
  }
  return { name: text ? text.name : "", lines: lines };
}
function N(id, i) {
  return id === VALUE_4200 && i.name ? Z(i.name) : [{ text: i.name, color: FFE21D }, ...i.lines];
}
function Z(text) {
  let color2 = FFFFFF;
  return [
    { text: text, color: color, kind: "title" },
    { text: "", color: color2, kind: "gap" },
    { text: LABELS["佩戴部位   武器"], color: color2 },
    { text: LABELS["装备阶数   唯一"], color: color2 },
    { text: LABELS["使用等级   不限"], color: color2 },
    { text: LABELS["门派限制   不限"], color: color2 },
    { text: LABELS["游龙之刃描述"], color: color2, kind: "desc" },
    { text: LABELS["耐久度     永不磨损"], color: color2 },
    { text: LABELS["强化等级   无法锻造"], color: color2 },
    { text: LABELS["基本属性"], color: FF9912 },
    { text: "\x20\x20" + LABELS["攻击"] + "+500", color: color2 },
    { text: "\x20\x20" + LABELS["防御"] + "+250", color: color2 },
    { text: "\x20\x20" + LABELS["暴击"] + "+100", color: color2 },
    { text: "\x20\x20" + LABELS["闪避"] + "+100", color: color2 },
    { text: LABELS["特殊属性"], color: FF9912 },
    { text: "\x20\x20" + LABELS["【王威】：战斗时有额外5%的几率打出3倍暴击伤害"], color: color2 },
    {
      text: "\x20\x20" + LABELS["【臣服】：战斗时有额外5%的几率将对手从坐骑上击落"],
      color: color2,
    },
    { text: "\x20\x20" + LABELS["游龙之刃冷却"], color: color2 },
  ];
}
var VALUE_5 = 5,
  VALUE_37 = 37,
  VALUE_40 = 40,
  GROUP_32 = 3,
  VALUE_35 = 35,
  VALUE_52 = 5,
  VALUE_120 = 120,
  VALUE_103 = 103,
  NUMBERS = [6001, 6003, 4100, 3001, 4200],
  NUMBERS2 = [3001, 3002, 3003, 3101, 3102, 3103],
  ICONS = "icons",
  LIST = "list",
  NONE = "none";
function d(h, className, textContent) {
  let element = document.createElement(h);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function getSrc2(icon) {
  return getSrc("/res/data/ico_jpg/icon_" + icon + ".jpg");
}
function nt(h, i, cdText) {
  if (typeof h.style.setProperty == "function") {
    h.style.setProperty(i, cdText);
  } else {
    h.style[i] = cdText;
  }
}
var RootView = class {
  constructor(h, store) {
    this.store = store;
    this.mode = ICONS;
    this.rev = -1;
    this.textRev = -1;
    this.faces = [];
    this.hover = null;
    this.root = d("div", "buff-root");
    let maskElement = d("div", "buff-mask");
    this.icons = d("div", "buff-icons");
    this.list = d("div", "buff-list");
    this.listBody = d("div", "buff-list-body");
    this.list.append(this.listBody);
    maskElement.append(this.icons, this.list);
    this.toggle = d("button", "buff-toggle");
    this.toggle.type = "button";
    this.toggle.setAttribute("aria-label", "BUFF");
    this.menu = d("div", "buff-menu hidden");
    let buildBtn2 = (u, w) => {
      let btn2Element = d("button", "buff-btn2", u);
      btn2Element.type = "button";
      btn2Element.addEventListener("click", () => {
        btn2Element.blur();
        this.menu.classList.add("hidden");
        this.setMode(w);
      });
      this.menu.append(btn2Element);
    };
    buildBtn2(HIEN_BUFF, ICONS);
    buildBtn2(MO_DONG_BUFF, LIST);
    buildBtn2(AN_BUFF, NONE);
    this.toggle.addEventListener("click", () => {
      this.toggle.blur();
      this.menu.classList.toggle("hidden");
    });
    this.tip = d("div", "buff-tip hidden");
    this.root.append(maskElement, this.toggle, this.menu);
    let element = h.querySelector(".minimap-panel");
    if (element) {
      element.appendChild(this.root);
    } else {
      this.root.classList.add("buff-root-float");
      h.appendChild(this.root);
    }
    h.appendChild(this.tip);
    this.setMode(ICONS);
  }
  setMode(mode) {
    this.mode = mode;
    this.root.classList.toggle("is-list", mode === LIST);
    this.root.classList.toggle("is-none", mode === NONE);
    if (mode === LIST) {
      for (let i of NUMBERS) {
        this.store.ask(i);
      }
    }
    this.hideTip();
  }
  sync() {
    let store = this.store;
    if (this.rev === store.selfRev && this.textRev === store.textRev) {
      return;
    }
    this.rev = store.selfRev;
    this.textRev = store.textRev;
    let id = this.hover ? this.hover.id : 0,
      w = this.hover ? this.hover.entry !== null : false;
    this.faces.length = 0;
    this.hover = null;
    this.icons.textContent = "";
    this.listBody.textContent = "";
    let bar = store.bar.filter((item) => (item.flags & 4) !== 0);
    bar.forEach((item, index) => {
      let a4 = this.face(item, item.id, item.icon, false);
      a4.node.style.left = (index % VALUE_5) * VALUE_37 + "px";
      a4.node.style.top = Math.floor(index / VALUE_5) * VALUE_37 + "px";
      this.icons.append(a4.node);
    });
    let I = Math.ceil(bar.length / VALUE_5);
    this.listBody.append(this.title(DA_NHAN_TRANG_THAI_TANG_THEM, 5));
    for (let index = 0; index < I * VALUE_5; index++) {
      this.listBody.append(
        this.slot((index % VALUE_5) * VALUE_40 + 5, Math.floor(index / VALUE_5) * VALUE_40 + 25),
      );
    }
    bar.forEach((item, index) => {
      let a5 = this.face(item, item.id, item.icon, false);
      a5.node.style.left = (index % VALUE_5) * VALUE_40 + 7 + "px";
      a5.node.style.top = Math.floor(index / VALUE_5) * VALUE_40 + 27 + "px";
      this.listBody.append(a5.node);
    });
    let small = 25 + (I > 0 ? (I - 1) * VALUE_40 + 39 : 0);
    this.listBody.append(this.title(TRANG_THAI_CHUA_NHAN, small));
    let a0 = store.own.some((item) => NUMBERS2.includes(item.id)),
      numbers = NUMBERS.filter((item) =>
        item === 3001 ? !a0 : !store.own.some((item2) => item2.id === item),
      );
    for (let index = 0; index < VALUE_5; index++) {
      this.listBody.append(this.slot(index * VALUE_40 + 5, small + 25));
    }
    numbers.forEach((number, index) => {
      let text = store.texts.get(number),
        a7 = this.face(null, number, text ? text.icon : 0, true);
      a7.node.style.left = index * VALUE_40 + 7 + "px";
      a7.node.style.top = small + 27 + "px";
      this.listBody.append(a7.node);
    });
    this.list.style.height = small + 75 + "px";
    if (id !== 0) {
      let face = this.faces.find(
        (face) => face.id === id && (face.entry !== null) === w && this.shown(face),
      );
      if (face) {
        this.hover = face;
        this.fillTip(performance.now());
      } else {
        this.hideTip();
      }
    }
  }
  shown(face) {
    let i = face.node.parentNode === this.listBody;
    return this.mode === LIST ? i : this.mode === ICONS && !i;
  }
  title(h, small) {
    let titleElement = d("div", "buff-title", h);
    titleElement.style.top = small + "px";
    return titleElement;
  }
  slot(h, i) {
    let slotElement = d("div", "buff-slot");
    slotElement.style.left = h + "px";
    slotElement.style.top = i + "px";
    return slotElement;
  }
  face(entry, id, icon, w) {
    let node = d("div", w ? "buff-face is-gray" : "buff-face");
    if (icon > 0) {
      let faceImgElement = d("img", "buff-face-img");
      faceImgElement.alt = "";
      faceImgElement.draggable = false;
      faceImgElement.src = getSrc2(icon);
      node.append(faceImgElement);
    }
    let cdElement = d("div", "buff-cd");
    node.append(cdElement);
    if (entry && entry.stacks > 0) {
      node.append(d("div", "buff-stack", String(entry.stacks)));
    }
    let record = { node: node, cd: cdElement, entry: entry, id: id };
    this.faces.push(record);
    node.addEventListener("mouseenter", () => this.showTip(record));
    node.addEventListener("mouseleave", () => {
      if (this.hover === record) {
        this.hideTip();
      }
    });
    return record;
  }
  tick(h) {
    this.sync();
    for (let face of this.faces) {
      let entry = face.entry,
        p = 0;
      if (
        entry &&
        entry.span > 0 &&
        entry.endAt > h &&
        (entry.flags & 1) !== 0 &&
        entry.group !== GROUP_32
      ) {
        p = Math.min(1, (entry.endAt - h) / entry.span);
      }
      let cdText = p > 0 ? p.toFixed(3) : "0";
      if (face.cdText !== cdText) {
        face.cdText = cdText;
        nt(face.cd, "--cd", cdText);
      }
    }
  }
  describe(h, now) {
    return m(h.entry, this.store.texts.get(h.id), now, Date.now());
  }
  showTip(hover) {
    this.hover = hover;
    this.fillTip(performance.now());
  }
  hideTip() {
    this.hover = null;
    this.tipKey = "";
    this.tip.classList.add("hidden");
  }
  fillTip(now) {
    let hover = this.hover,
      text = this.store.texts.get(hover.id),
      u = m(hover.entry, text, now, Date.now());
    if (!u.name) {
      this.tip.classList.add("hidden");
      return;
    }
    let w = N(hover.id, u),
      tipKey = hover.id + "\x0a" + w.map((item) => item.text).join("\x0a");
    if (tipKey !== this.tipKey) {
      this.tipKey = tipKey;
      this.tip.textContent = "";
      let tip = this.tip;
      if (w.findIndex((item) => item.kind === "desc") > 0) {
        tip = d("div", "buff-tip-top");
        tip.style.minHeight = VALUE_103 + "px";
        this.tip.append(tip);
      }
      w.forEach((item, index) => {
        let a1 = index === 0 ? "buff-tip-row buff-tip-name" : "buff-tip-row buff-tip-line",
          a2 = d("div", item.kind === "title" ? a1 + " buff-tip-title" : a1, item.text);
        a2.style.color = item.color;
        if (item.kind === "desc") {
          tip = this.tip;
          tip.append(a2, d("div", "buff-tip-rule"));
          return;
        }
        tip.append(a2);
      });
    }
    this.tip.classList.remove("hidden");
    this.placeTip(hover.node);
  }
  placeTip(node) {
    let offsetWidth = this.tip.offsetWidth || 0,
      offsetHeight = this.tip.offsetHeight || 0,
      innerWidth = typeof window < "u" ? window.innerWidth : 0,
      innerHeight = typeof window < "u" ? window.innerHeight : 0,
      rect =
        typeof node.getBoundingClientRect == "function"
          ? node.getBoundingClientRect()
          : { left: 0, top: 0 },
      left = Math.round(rect.left),
      top = Math.round(rect.top),
      a3 =
        innerWidth > 0 && offsetWidth > innerWidth - left - VALUE_35
          ? left - offsetWidth
          : left + VALUE_35,
      value120 =
        innerHeight > 0 && offsetHeight > innerHeight - top - VALUE_35
          ? top - offsetHeight
          : top + VALUE_52;
    if (value120 < 0) {
      value120 = VALUE_120;
    }
    if (innerHeight > 0 && value120 + offsetHeight > innerHeight) {
      value120 = Math.max(0, innerHeight - offsetHeight);
    }
    this.tip.style.left = a3 + "px";
    this.tip.style.top = value120 + "px";
  }
};
export {
  readRecord as a,
  LABELS as b,
  DA_NHAN_TRANG_THAI_TANG_THEM as c,
  m as d,
  N as e,
  getSrc2 as f,
  RootView as g,
};
