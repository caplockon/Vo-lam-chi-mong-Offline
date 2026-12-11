import { d as e } from "../../ui-kit/item-tooltip-bindings.js";
import { a as g } from "../../ui-kit/title-tooltip.js";
import { g as buildAlertOk } from "../../ui-kit/login-buttons.js";
import { i as l } from "../../ui-kit/window-placement.js";
import { t as getSrc, u as n } from "../../ui-kit/art-cache.js";
import { x as getSrc2 } from "../../core/environment.js";
function h(p, className = "", textContent = "") {
  let element = document.createElement(p);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function buildAbs(root, r, s = "") {
  let u = h("div", "kf-abs " + r, s);
  root.appendChild(u);
  return u;
}
function y(pick, className, s, u) {
  let x = h("button", className, s);
  x.type = "button";
  x.addEventListener("click", () => {
    x.blur();
    if (!x.disabled) {
      u();
    }
  });
  pick.appendChild(x);
  return x;
}
function f(p, hidden) {
  p.classList.toggle("hidden", hidden);
}
function getSrc3(icon) {
  return getSrc2("/res/data/ico_jpg/icon_" + icon + ".jpg");
}
function getItem(root, r) {
  let node = h("div", "kf-slot " + r),
    u = h("img");
  u.alt = "";
  u.draggable = false;
  u.addEventListener("error", () => f(u, true));
  node.appendChild(u);
  root.appendChild(node);
  let icon = -1;
  return {
    node: node,
    noTitle: false,
    set(icon2, E, U) {
      g(node, this.noTitle ? "" : E);
      u.classList.toggle("kf-gray", !!U);
      if (icon2 !== icon) {
        icon = icon2;
        f(u, !(icon2 > 0));
        if (icon2 > 0) {
          u.src = getSrc3(icon2);
        }
      }
    },
  };
}
function getJiyuanBar(root, r) {
  let node = h("div", "kf-bar " + r),
    barTrackElement = h("div", "kf-bar-track"),
    barFillElement = h("div", "kf-bar-fill"),
    barNumElement = h("div", "kf-bar-num");
  barTrackElement.append(barFillElement, barNumElement);
  node.appendChild(barTrackElement);
  root.appendChild(node);
  return {
    node: node,
    set(U, a0) {
      let a1 = Math.max(0, Math.min(U, a0));
      barFillElement.style.width = (a0 > 0 ? Math.round((a1 / a0) * 132) : 0) + "px";
      barNumElement.textContent = a1 + "/" + a0;
    },
  };
}
var VALUE_30 = 30;
function Y(file, u, version, timing) {
  let urls = [];
  if (u && !u.error && u.live && u.live.ticks > 1) {
    for (let index = 0; index < u.live.ticks; index++) {
      urls.push(getSrc(file, 0, { tick: index, version: version }));
    }
    return { urls: urls, frameMs: Math.round(1000 / VALUE_30), live: u.live };
  }
  let frames = u && u.frames > 1 ? u.frames : 1;
  for (let frame = 1; frame <= frames; frame += timing.hold) {
    urls.push(getSrc(file, 0, { frame: frame, version: version }));
  }
  return { urls: urls, frameMs: Math.round((1000 * timing.hold) / timing.fps), live: null };
}
function J(img, r, live) {
  let x = live && r ? live.x - (r.x || 0) : 0,
    C = live && r ? live.y - (r.y || 0) : 0,
    flag = !!(live && r && (live.w !== r.w || live.h !== r.h));
  img.style.marginLeft = x ? x + "px" : "";
  img.style.marginTop = C ? C + "px" : "";
  img.style.width = flag ? live.w + "px" : "";
  img.style.height = flag ? live.h + "px" : "";
}
var Movie = class {
  constructor(root, className, timing) {
    this.img = h("img", className);
    this.img.alt = "";
    this.img.draggable = false;
    this.img.addEventListener("error", () => f(this.img, true));
    root.appendChild(this.img);
    this.timing = timing;
    this.file = "";
    this.urls = [];
    this.pre = [];
    this.index = 0;
    this.timer = 0;
    this.seq = 0;
  }
  play(file) {
    if (this.file === file && this.timer) {
      return;
    }
    this.stop();
    this.file = file;
    let r = ++this.seq;
    f(this.img, false);
    this.img.src = getSrc(file, 0);
    n(file)
      .then((result) => {
        if (r !== this.seq) {
          return;
        }
        let x = result.get(0),
          C = Y(file, x, result.version, this.timing);
        this.urls = C.urls;
        this.index = 0;
        J(this.img, x, C.live);
        if (C.live) {
          this.img.src = this.urls[0];
        }
        if (this.urls.length > 1) {
          this.pre =
            typeof Image > "u"
              ? []
              : this.urls.map((url) => {
                  let image = new Image();
                  image.src = url;
                  return image;
                });
          this.timer = setInterval(() => this.step(), C.frameMs);
        }
      })
      .catch(() => {});
  }
  step() {
    let index = (this.index + 1) % this.urls.length;
    if (!(this.pre[index] && !this.pre[index].complete)) {
      this.index = index;
      this.img.src = this.urls[index];
    }
  }
  stop() {
    this.seq++;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = 0;
    }
  }
};
var LABELS = Object.freeze({
  独孤九剑隐藏属性激活: "Kích hoạt thuộc tính ẩn Độc Cô Cửu Kiếm",
  "特殊加成属性全解答:": "Giải đáp hết thuộc tính đặc biệt kèm theo",
  可激活隐藏属性: "Kích hoạt thuộc tính ẩn",
  "独孤九剑领悟第九式方可在此激活隐藏属性。":
    "Lĩnh ngộ tầng 9 Cô Độc Cửu Kiếm có thể kích hoạt thuộc tính ẩn.",
  "激活后，将获得体内潜在属性点（点）属性点将随机进行分配（九剑+九阳）":
    "Kích hoạt xong sẽ nhận được điểm thuộc tính tiềm ẩn 999 điểm.",
  "JiHuoRouShenShuXingPanel#激活": "Kích hoạt",
});
var K = "*1000";
var T = {
  title: LABELS["独孤九剑隐藏属性激活"],
  answer: LABELS["特殊加成属性全解答:"],
  canActive: LABELS["可激活隐藏属性"],
  cond: LABELS["独孤九剑领悟第九式方可在此激活隐藏属性。"],
  gain: LABELS["激活后，将获得体内潜在属性点（点）属性点将随机进行分配（九剑+九阳）"],
  active: LABELS["JiHuoRouShenShuXingPanel#激活"],
};
var HiddenPanel = class {
  constructor(alertRoot, actions) {
    this.actions = actions;
    this.win = h("div", "kf-jh hidden");
    let pick = h("div", "kf-title kf-skin");
    pick.appendChild(h("span", "kf-title-text", T.title));
    y(pick, "kf-close", "Đóng", () => this.close());
    let root = h("div", "kf-jh-body kf-skin");
    this.win.append(pick, root);
    let abs = buildAbs(root, "kf-wrap kf-jh-ft1");
    abs.appendChild(h("span", "kf-orange", T.answer));
    abs.appendChild(h("br"));
    this.goodsText = h("span", "kf-green");
    abs.append(this.goodsText, document.createTextNode("，" + T.canActive));
    root.appendChild(h("div", "kf-jh-bg"));
    this.faces = [0, 1].map((item) => this.buildFace(root, item));
    buildAbs(root, "kf-wrap kf-jh-ft").append(
      h("span", "kf-orange", T.cond),
      h("span", "kf-green", T.gain),
    );
    this.activeBtn = y(root, "kf-btn kf-btn-second kf-jh-active", T.active, () => {
      this.actions.onActive();
      this.close();
    });
    alertRoot.appendChild(this.win);
  }
  buildFace(root, item) {
    let item2 = getItem(root, "kf-jh-slot kf-jh-slot" + (item + 1));
    item2.noTitle = true;
    let count = h("span", "kf-jh-count");
    item2.node.appendChild(count);
    let record = { face: item2, count: count, good: null, have: 0 };
    e(item2.node, () =>
      record.good ? { id: record.good.id, count: Math.max(record.have, 1) } : null,
    );
    return record;
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  open(p, r, ticketUp, ticketDown) {
    this.setGoods(p, r, ticketUp, ticketDown);
    f(this.win, false);
    l(this.win);
  }
  setGoods(p, r, ticketUp, ticketDown) {
    this.goodsText.textContent = "" + p.name + K + " + " + r.name + K;
    [
      [p, ticketUp],
      [r, ticketDown],
    ].forEach(([good, second], index) => {
      let face = this.faces[index];
      face.good = good;
      face.have = Math.max(0, Number(second) || 0);
      face.face.set(good.icon, good.name, face.have === 0);
      face.count.textContent = face.have > 0 ? String(face.have) : "";
    });
  }
  close() {
    f(this.win, true);
  }
};
var PACKET = Object.freeze({
  DckView: 760,
  DckLearn: 761,
  DuguView: 762,
  DuguLearn: 763,
  DuguHidden: 764,
  DuguAura: 765,
  Gl18View: 766,
  Gl18Learn: 767,
  Gl18Mix: 768,
  Look: 769,
  GM: 775,
});
var PACKET2 = Object.freeze({
  DckState: 770,
  DuguState: 771,
  Gl18State: 772,
  Result: 773,
  Look: 774,
});
var OP_1 = 1;
var STATUS_0 = 0;
var STATUS_1 = 1;
var STATUS_2 = 2;
var VALUE_1 = 1;
var VALUE_2 = 2;
var VALUE_12 = 1;
var VALUE_22 = 2;
var VALUE_4 = 4;
var VALUE_42 = 4;
function readRecord(reader) {
  let grade = reader.u8(),
    lucky = reader.i32(),
    jiyuan = reader.i32(),
    x = reader.u8();
  return {
    grade: grade,
    lucky: lucky,
    jiyuan: jiyuan,
    bless: (x & VALUE_1) !== 0,
    hoatHuyet: (x & VALUE_2) !== 0,
    hoatHuyetSeconds: reader.i32(),
    have: reader.i32(),
  };
}
function readRecord2(reader) {
  let grade = reader.u8(),
    lucky = reader.i32(),
    u = reader.u8();
  return {
    grade: grade,
    lucky: lucky,
    hidden: (u & VALUE_12) !== 0,
    aura: (u & VALUE_22) !== 0,
    canAura: (u & VALUE_4) !== 0,
    have: reader.i32(),
    zhenqi: reader.i32(),
    ticketUp: reader.i32(),
    ticketDown: reader.i32(),
  };
}
function readRecord3(reader) {
  let grade = reader.u8(),
    lucky = reader.i32(),
    unlock = reader.u8(),
    mainSkill = reader.i32(),
    mix = [];
  for (let index = 0; index < VALUE_42; index++) {
    mix.push(reader.i32());
  }
  return {
    grade: grade,
    lucky: lucky,
    unlock: unlock,
    mainSkill: mainSkill,
    mix: mix,
    ready: reader.u8() === 1,
    have: reader.i32(),
  };
}
function readRecord4(reader) {
  return {
    manual: reader.u8(),
    op: reader.u8(),
    status: reader.u8(),
    lucky: reader.i32(),
    jiyuan: reader.i32(),
  };
}
function readRecord5(reader) {
  let record = {
    manual: reader.u8(),
    roleId: reader.i32(),
    name: reader.str(),
    grade: reader.u8(),
    flags: reader.u8(),
    mainSkill: reader.i32(),
    mix: [],
  };
  for (let index = 0; index < VALUE_42; index++) {
    record.mix.push(reader.i32());
  }
  return record;
}
var k = {
  jiyuan: "Lĩnh ngộ điểm cơ duyên",
  lucky: "Chúc phúc lĩnh ngộ",
  desc: "Miêu tả chiêu thức",
  start: "Bắt đầu",
  auto: "Tự động",
  stop: "Ngừng",
  direct: "Lĩnh ngộ",
  luckyUp: "Chúc phúc +",
  jiyuanUp: "Điểm cơ duyên+",
  autoOn: "Đã bắt đầu tự lĩnh ngộ!",
  autoOff: "Đã ngừng tự lĩnh ngộ!",
  directTip:
    "Khi điểm cơ duyên đạt giới hạn, có thể Lĩnh ngộ chiêu thức hiện tại, đồng thời mất điểm cơ duyên và điểm chúc phúc",
  autoAsk: [
    "Muốn tự động dùng Đạo cụ lĩnh ngộ trong túi để nâng cấp chiêu thức không?",
    "",
    "Hệ thống sẽ tự động dừng khi:",
    "1.Đạo cụ nâng cấp trong túi đã dùng hết",
    "2. Lĩnh ngộ thành công chiêu thức này",
    "3. Nhấp nút Ngừng lĩnh ngộ hoặc đóng giao diện Lĩnh ngộ",
  ],
  directAsk: [
    "Muốn lĩnh ngộ trực tiếp chiêu thức không?",
    "1. Lĩnh ngộ trực tiếp sẽ không tiêu hao bất kỳ đạo cụ, và nhất định thành công.",
    "2. Sau khi thành công sẽ mất điểm cơ duyên và điểm chúc phúc hiện tại.",
  ],
};
var q = {
  dck: {
    jiyuan: [
      [
        "kf-blue20",
        "Lĩnh ngộ thành công hoặc thất bại, đều sẽ tăng điểm cơ duyên, sau khi tích lũy đến giới hạn, có thể lĩnh ngộ trực tiếp chiêu thức.",
      ],
      ["kf-red", "Sau khi sử dụng lĩnh ngộ trực tiếp chiêu thức, điểm cơ"],
    ],
    lucky: [
      [
        "kf-blue20",
        "Lĩnh ngộ thất bại sẽ tăng điểm chúc phúc nhất định. Điểm chúc phúc càng cao xác suất nâng cấp thành công càng lớn",
      ],
    ],
  },
  dugu: {
    lucky: [
      [
        "kf-blue20",
        "Lĩnh ngộ thất bại sẽ tăng điểm chúc phúc nhất định;\nđiểm chúc phúc càng cao xác suất nâng cấp thành công càng lớn",
      ],
    ],
  },
  gl18: {
    lucky: [
      [
        "kf-blue20",
        "Lĩnh ngộ thất bại sẽ tăng điểm Chúc phúc nhất định;\nđiểm Chúc phúc càng cao xác suất nâng cấp thành công ở lần sau càng cao",
      ],
    ],
  },
};
var Learn = class {
  constructor(root, kind, actions) {
    this.kind = kind;
    this.actions = actions;
    this.auto = false;
    this.waiting = false;
    this.timer = 0;
    this.delayMs = kind === "dck" ? 300 : 100;
    this.view = null;
    let root2 = h("div", "kf-learn kf-learn-" + kind + " hidden");
    this.root = root2;
    y(root2, "kf-close", "Đóng", () => this.close());
    if (kind === "dck") {
      buildAbs(root2, "kf-learn-h kf-h1 kf-orange", k.jiyuan);
      this.jiyuanBar = getJiyuanBar(root2, "kf-bar1");
      this.note(root2, "kf-note1", q.dck.jiyuan);
    } else {
      buildAbs(root2, "kf-learn-h kf-h1 kf-orange", k.desc);
      this.desc = buildAbs(root2, "kf-wrap kf-learn-desc kf-yellow");
    }
    buildAbs(root2, "kf-learn-h kf-h2 kf-orange", k.lucky);
    this.luckyBar = getJiyuanBar(root2, "kf-bar2");
    this.note(root2, "kf-note2", q[kind].lucky);
    this.itemName = buildAbs(root2, "kf-learn-item-name kf-orange");
    this.item = getItem(root2, "kf-learn-slot");
    this.item.noTitle = true;
    this.itemCount = h("span", "kf-jh-count");
    this.item.node.appendChild(this.itemCount);
    e(this.item.node, () =>
      this.view && this.view.itemId > 0
        ? { id: this.view.itemId, count: Math.max(this.view.itemHave || 0, 1) }
        : null,
    );
    this.info = buildAbs(root2, "kf-learn-info kf-blue20");
    this.startBtn = y(root2, "kf-btn kf-btn-second kf-start", k.start, () => {
      this.stopAuto(false);
      this.send(false);
    });
    this.autoBtn = y(root2, "kf-btn kf-btn-second kf-auto", k.auto, () => this.toggleAuto());
    if (kind === "dck") {
      this.directBtn = y(root2, "kf-btn kf-btn-second kf-direct", k.direct, () => this.askDirect());
      g(this.directBtn, k.directTip);
    }
    root.appendChild(root2);
  }
  note(root, u, jiyuan) {
    let abs = buildAbs(root, "kf-wrap kf-learn-note " + u);
    abs.style.whiteSpace = "pre-line";
    for (let [className, textContent] of jiyuan) {
      abs.appendChild(h("span", className, textContent));
    }
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  open() {
    f(this.root, false);
    let parentNode = this.root.parentNode,
      clientWidth = parentNode && parentNode.offsetParent ? parentNode.offsetParent.clientWidth : 0,
      s = parentNode ? parentNode.offsetLeft + this.root.offsetLeft + this.root.offsetWidth : 0;
    if (clientWidth > 0 && s > clientWidth) {
      parentNode.style.left = Math.max(0, parentNode.offsetLeft - (s - clientWidth)) + "px";
    }
  }
  close() {
    if (this.visible) {
      this.stopAuto(true);
      f(this.root, true);
      this.actions.onClose();
    }
  }
  show(view) {
    this.view = view;
    if (this.desc) {
      this.desc.textContent = view.desc || "";
    }
    if (this.jiyuanBar) {
      this.jiyuanBar.set(view.jiyuan || 0, view.jiyuanMax || 0);
      this.directBtn.disabled = !(view.jiyuanMax > 0 && view.jiyuan >= view.jiyuanMax);
    }
    this.luckyBar.set(view.lucky, view.luckyMax);
    this.itemName.textContent = view.itemName;
    this.item.set(view.itemIcon, view.itemName, !view.itemEnough);
    this.itemCount.textContent = view.itemHave > 0 ? String(view.itemHave) : "";
    this.info.textContent = "";
    view.lines.forEach((line, index) => {
      if (index > 0) {
        this.info.append("\x0a");
      }
      for (let x of line) {
        let className = x.tone === "ok" ? "kf-green" : x.tone === "bad" ? "kf-red" : "";
        this.info.appendChild(h("span", className, x.text));
      }
    });
  }
  float(main, text) {
    let abs = buildAbs(this.root, "kf-learn-float kf-yellow", main);
    abs.style.top = text + "px";
    requestAnimationFrame(() => abs.classList.add("is-up"));
    setTimeout(() => abs.remove(), 1000);
  }
  send(p) {
    if (!this.waiting) {
      this.waiting = true;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.waiting = false;
        this.stopAuto(false);
      }, 4000);
      this.actions.learn(p);
    }
  }
  onResult(p) {
    clearTimeout(this.timer);
    this.waiting = false;
    if (p.status === STATUS_0) {
      let text = this.kind === "dugu" ? 152 : 157;
      if (p.lucky > 0) {
        this.float(k.luckyUp + p.lucky, text);
      }
      if (p.jiyuan > 0 && this.jiyuanBar) {
        this.float(k.jiyuanUp + p.jiyuan, 35);
      }
      if (this.auto && this.visible) {
        this.timer = setTimeout(() => {
          if (this.auto && this.visible) {
            this.autoSend();
          }
        }, this.delayMs);
      }
      return;
    }
    this.stopAuto(this.kind === "dugu" && p.status === STATUS_2);
  }
  toggleAuto() {
    if (this.auto) {
      this.stopAuto(true);
      return;
    }
    this.ask(k.autoAsk, (p) => {
      if (p && this.visible) {
        this.auto = true;
        this.autoBtn.textContent = k.stop;
        this.startBtn.disabled = true;
        this.actions.notice(k.autoOn);
        this.autoSend();
      }
    });
  }
  ask(lines, onClose) {
    buildAlertOk(this.actions.alertRoot, { lines: lines, confirm: true, onClose: onClose });
  }
  autoSend() {
    this.send(false);
  }
  stopAuto(p) {
    if (this.auto) {
      this.auto = false;
      clearTimeout(this.timer);
      this.waiting = false;
      this.autoBtn.textContent = k.auto;
      this.startBtn.disabled = false;
      if (p) {
        this.actions.notice(k.autoOff);
      }
    }
  }
  askDirect() {
    this.stopAuto(false);
    this.ask(k.directAsk, (p) => {
      if (p && this.visible) {
        this.send(true);
      }
    });
  }
};
export {
  HiddenPanel,
  Learn,
  Movie,
  OP_1,
  PACKET,
  PACKET2,
  STATUS_1,
  T,
  VALUE_1,
  VALUE_12,
  VALUE_2,
  VALUE_22,
  buildAbs,
  f,
  getItem,
  getSrc3,
  h,
  readRecord,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  y,
};
