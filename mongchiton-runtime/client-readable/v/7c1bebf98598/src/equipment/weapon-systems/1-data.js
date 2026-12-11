import { a as buildTipX } from "../../ui-kit/tooltip-close-button.js";
import { d as i } from "../../ui-kit/item-tooltip-bindings.js";
import { x as o } from "../../ui-kit/art-loader.js";
import { f as getBox } from "../../ui-kit/alert-dialog.js";
import { i as r, u as t } from "../../ui-kit/window-placement.js";
import { t as getSrc, u as E } from "../../ui-kit/art-cache.js";
import { x as getSrc2 } from "../../core/environment.js";
var VALUE_24 = 24;
var VALUE_30 = 30;
function anqiPath(grade) {
  return "res/data/mc/anqi/" + grade + ".swf";
}
function gongjianPath(id) {
  return "res/data/mc/gongjian/gongjian" + id + ".swf";
}
function dongxiaoPath(grade) {
  return "res/data/mc/dongxiao/" + grade + ".swf";
}
function getSrc3(icon) {
  return icon > 0 ? getSrc2("/res/data/ico_jpg/icon_" + icon + ".jpg") : "";
}
function getSrc4(page, N) {
  return getSrc2("/res/ui/jianhu/" + (N ? "youjian" : "wujian") + page + ".png");
}
function Dt(file, result) {
  let P = result.get(0);
  if (!P || P.error) {
    return null;
  }
  let record = { version: result.version },
    live = P.live;
  if (live && live.ticks > 1) {
    let urls = [];
    for (let index = 0; index < live.ticks; index++) {
      urls.push(getSrc(file, 0, { tick: index, version: result.version }));
    }
    return {
      urls: urls,
      frameMs: Math.round(1000 / VALUE_30),
      x: live.x,
      y: live.y,
      w: live.w,
      h: live.h,
    };
  }
  let images = result.images.filter((image) => image.kind === "bitmap" && !image.error),
    frames = P.frames || 1;
  return frames > 1 && !P.partial && images.length > 1 && frames % images.length === 0
    ? {
        urls: images.map((image) => getSrc(file, image.id, record)),
        frameMs: Math.round(((1000 / VALUE_24) * frames) / images.length),
        x: P.x || 0,
        y: P.y || 0,
        w: P.w,
        h: P.h,
      }
    : { urls: [getSrc(file, 0, record)], frameMs: 0, x: P.x || 0, y: P.y || 0, w: P.w, h: P.h };
}
var McNext = class {
  constructor(I) {
    this.root = document.createElement("div");
    this.root.className = "wp-mc " + I;
    this.img = document.createElement("img");
    this.img.alt = "";
    this.img.draggable = false;
    this.img.className = "hidden";
    this.root.append(this.img);
    this.file = "";
    this.plan = null;
    this.index = 0;
    this.timer = 0;
    this.playing = false;
  }
  show(file) {
    if (file !== this.file) {
      this.file = file;
      this.plan = null;
      this.index = 0;
      this.img.classList.add("hidden");
      this.sync();
      if (file) {
        E(file)
          .then((result) => {
            if (this.file !== file) {
              return;
            }
            let plan = Dt(file, result);
            if (plan) {
              this.plan = plan;
              this.img.style.left = plan.x + "px";
              this.img.style.top = plan.y + "px";
              this.img.src = plan.urls[0];
              for (let url of plan.urls.slice(1)) {
                new Image().src = url;
              }
              this.img.classList.remove("hidden");
              this.sync();
            }
          })
          .catch(() => {});
      }
    }
  }
  play() {
    this.playing = true;
    this.sync();
  }
  stop() {
    this.playing = false;
    this.sync();
  }
  sync() {
    let I = this.playing && !!this.plan && this.plan.urls.length > 1;
    if (I && !this.timer) {
      this.timer = setInterval(() => this.step(), this.plan.frameMs);
    } else {
      if (!I && this.timer) {
        clearInterval(this.timer);
        this.timer = 0;
      }
    }
  }
  step() {
    let plan = this.plan;
    if (plan) {
      this.index = (this.index + 1) % plan.urls.length;
      this.img.src = plan.urls[this.index];
    }
  }
};
var PACKET = Object.freeze({ hiddenStone: 9105, advanced: 9298, godTendon: 9393, xiaoStone: 9141 });
function M(I) {
  let map = new Map();
  for (let P of I || []) {
    map.set(P.id, P);
  }
  return map;
}
var Data = class {
  constructor(result) {
    let N = result || {};
    this.props = N.props || {};
    this.hidden = N.hidden || [];
    this.hiddenById = M(this.hidden);
    this.hiddenGrades = [];
    for (let P of this.hidden) {
      let hiddenGrade = this.hiddenGrades[this.hiddenGrades.length - 1];
      if (!hiddenGrade || hiddenGrade.name !== P.name) {
        this.hiddenGrades.push(P);
      }
    }
    this.bow = N.bow || [];
    this.bowById = M(this.bow);
    this.arrows = M(N.arrows);
    this.bowSkills = (N.bowSkills || []).slice().sort((left, right) => left.id - right.id);
    this.bowSkillById = M(this.bowSkills);
    this.dongxiao = N.dongxiao || [];
    this.xiaoById = M(this.dongxiao);
    this.xiaoSkillById = M(N.xiaoSkills);
    this.buffById = M(N.buffs);
    this.itemById = M(N.items);
  }
  get ready() {
    return this.hidden.length > 0 && this.bow.length > 0 && this.dongxiao.length > 0;
  }
  itemName(goodsId) {
    let item = this.itemById.get(goodsId) || this.arrows.get(goodsId);
    if (item) {
      return item.name;
    }
    let bowSkill = this.bowSkillById.get(goodsId);
    return bowSkill ? bowSkill.bookName : "";
  }
  itemIcon(I) {
    let item = this.itemById.get(I) || this.arrows.get(I);
    if (item) {
      return item.icon;
    }
    let bowSkill = this.bowSkillById.get(I);
    return bowSkill ? bowSkill.bookIcon : 0;
  }
  hiddenNext(id) {
    let hidden = this.hiddenById.get(id);
    return (
      (hidden && this.hiddenGrades.find((hiddenGrade) => hiddenGrade.grade === hidden.grade + 1)) ||
      null
    );
  }
  bowSkillsOf(page) {
    let bow = this.bowById.get(page);
    return bow ? this.bowSkills.slice(0, bow.maxSkill) : [];
  }
};
function getTextContent(atk, coef) {
  return Math.round((atk * coef) / 10000) + "(" + coef / 100 + "% lực tấn công của nhân vật)";
}
function St(bow) {
  let list = [],
    P = (R, T, Y = "") => {
      if (R > 0) {
        list.push(T + R + Y);
      }
    };
  P(bow.atk, "Tăng tấn công  ");
  P(bow.def, "Tăng phòng thủ  ");
  P(bow.crit, "Tăng bạo kích    ");
  P(bow.hp, "Tăng sinh lực  ");
  P(bow.atkSpeed, "Tăng tốc độ tấn công  ");
  P(bow.atkScale, "Tăng tấn công tổng thể  ", "%");
  P(bow.defScale, "Tỷ lệ bỏ qua phòng thủ  ", "%");
  return list;
}
function It(xiao) {
  let list = [],
    P = (R, T) => {
      if (R) {
        list.push(T + R);
      }
    };
  P(xiao.atk, "Tăng tấn công                ");
  P(xiao.def, "Tăng phòng thủ             ");
  P(xiao.hp, "Tăng sinh lực                 ");
  P(xiao.mp, "Tăng nội lực                   ");
  P(xiao.sp, "Tăng thể lực                   ");
  return list;
}
function dt(id) {
  let N = id % 4;
  return N !== 0 ? N : 4;
}
function h(I, className = "", textContent = "") {
  let element = document.createElement(I);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function g(I, flag) {
  I.classList.toggle("hidden", flag);
}
function p(root, N, P, R, T) {
  root.style.left = N + "px";
  root.style.top = P + "px";
  if (R !== undefined) {
    root.style.width = R + "px";
  }
  if (T !== undefined) {
    root.style.height = T + "px";
  }
  return root;
}
var VALUE_2 = 2;
function buildT(body, N, P, R, T = "", Y) {
  let root = h("div", "wp-t " + R, T);
  if (Y !== undefined) {
    p(root, N + VALUE_2, P + VALUE_2, Y - 2 * VALUE_2);
  } else {
    p(root, N + VALUE_2, P + VALUE_2);
    root.classList.add("wp-nowrap");
  }
  body.append(root);
  return root;
}
function k(I, list) {
  let list2 = [];
  for (let R of list) {
    let className = Array.isArray(R) ? R[0] : "",
      Y = Array.isArray(R) ? R[1] : R;
    String(Y)
      .split("\x0a")
      .forEach((textContent, index) => {
        if (index > 0) {
          list2.push(document.createElement("br"));
        }
        if (textContent !== "") {
          list2.push(h("span", className, textContent));
        }
      });
  }
  I.replaceChildren(...list2);
}
function getCharTab(className, N, P) {
  let root = h("button", className, N);
  root.type = "button";
  root.addEventListener("click", () => {
    o(root);
    if (!root.disabled) {
      P();
    }
  });
  return root;
}
function buildBtn(root, N, P, R, T) {
  let btnElement = p(getCharTab("wp-btn wp-btn-s", R, T), N, P);
  root.append(btnElement);
  return btnElement;
}
function buildBtn2(body, N, P, R, T) {
  let btnElement = p(getCharTab("wp-btn wp-btn2", R, T), N, P);
  body.append(btnElement);
  return btnElement;
}
function getPrev(root, N, P, R, prev, Y) {
  let a0 = p(getCharTab("wp-page-btn " + (R ? "wp-next" : "wp-prev"), prev, Y), N, P);
  root.append(a0);
  return a0;
}
function getUseCheck(root, N, P, R, T, use, a0) {
  let record = {
      on: false,
      box: null,
      label: null,
      set(a3) {
        record.on = !!a3;
        record.box.classList.toggle("is-on", record.on);
      },
      setEnabled(enabled) {
        record.box.disabled = !enabled;
      },
    },
    a2 = () => {
      record.set(!record.on);
      a0(record.on);
    };
  record.box = p(getCharTab("wp-check", use, a2), N, P);
  record.label = buildT(root, R, T, "wp-c-green wp-click", use);
  record.label.addEventListener("click", () => {
    if (!record.box.disabled) {
      a2();
    }
  });
  root.append(record.box);
  return record;
}
function buildBar(body, N, P, R, T, Y = {}) {
  let root = p(h("div", "wp-bar"), N, P, R, T),
    a1 = h("div", "wp-bar-fill wp-fill-" + (Y.color || "red")),
    barNumElement = h("span", "wp-bar-num", "0/0");
  barNumElement.style.lineHeight = T + "px";
  g(barNumElement, Y.number === false);
  root.append(a1, barNumElement);
  body.append(root);
  return {
    root: root,
    set(a3, a4) {
      let a5 = a4 > 0 ? Math.max(0, Math.min(1, a3 / a4)) : 1;
      a1.style.width = (a5 * 100).toFixed(2) + "%";
      barNumElement.textContent = Y.percent
        ? (a4 > 0 ? Math.floor((a3 / a4) * 100) : 0) + "%"
        : a3 + "/" + a4;
    },
    setColor(color) {
      a1.className = "wp-bar-fill wp-fill-" + color;
    },
    showNumber(a3) {
      g(barNumElement, !a3);
    },
  };
}
function buildItem(icon, N = {}) {
  let node = h("div", "wp-item"),
    image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  if (icon > 0) {
    image.src = getSrc3(icon);
  }
  node.append(image);
  if (N.count !== undefined) {
    node.append(h("span", "wp-item-count", String(N.count)));
  }
  node.classList.toggle("is-gray", !!N.gray);
  if (N.itemId > 0) {
    let itemId = N.itemId;
    i(node, () => ({ id: itemId, count: N.count > 0 ? N.count : 1 }));
  }
  return node;
}
var TipView = class {
  constructor(I) {
    this.root = h("div", "wp-tip hidden");
    this.owner = null;
    I.append(this.root);
  }
  attach(owner, N) {
    owner.addEventListener("pointerenter", (event) => {
      let list = N();
      if (!list) {
        return;
      }
      k(this.root, list);
      this.owner = owner;
      buildTipX(this.root, () => this.hide());
      g(this.root, false);
      let offsetWidth = this.root.offsetWidth,
        offsetHeight = this.root.offsetHeight,
        a0 = event.clientX + 15,
        a1 = event.clientY + 25;
      if (offsetWidth > 0 && a0 + offsetWidth > window.innerWidth) {
        a0 = Math.max(0, event.clientX - offsetWidth);
      }
      if (offsetHeight > 0 && a1 + offsetHeight > window.innerHeight) {
        a1 = Math.max(0, event.clientY - offsetHeight);
      }
      p(this.root, a0, a1);
      t(this.root, owner.getBoundingClientRect());
    });
    owner.addEventListener("pointerleave", () => this.hide(owner));
  }
  hide(I) {
    if (!I || this.owner === I) {
      this.owner = null;
      g(this.root, true);
    }
  }
  hideIfDetached() {
    if (this.owner && this.owner.isConnected === false) {
      this.hide();
    }
  }
};
var Panel = class {
  constructor(I, N, P, R, T, Y = false) {
    this.open = false;
    this.onClose = null;
    this.win = h("div", "wp-win " + N + " hidden");
    this.win.style.width = R + "px";
    this.win.style.height = T + "px";
    this.head = h("div", "wp-head wp-skin");
    this.head.append(h("span", "wp-head-text", P));
    this.head.append(getCharTab("wp-close", "Đóng", () => this.setOpen(false)));
    this.body = h("div", "wp-body wp-skin" + (Y ? " wp-body-btn" : ""));
    this.win.append(this.head, this.body);
    this.enableDrag();
    I.append(this.win);
  }
  enableDrag() {
    let record = null,
      head = this.head;
    head.addEventListener("pointerdown", (event) => {
      if (!(event.button !== 0 || (event.target && event.target.tagName === "BUTTON"))) {
        record = { x: event.clientX - this.win.offsetLeft, y: event.clientY - this.win.offsetTop };
        head.setPointerCapture(event.pointerId);
      }
    });
    head.addEventListener("pointermove", (event) => {
      if (record) {
        p(this.win, Math.max(0, event.clientX - record.x), Math.max(0, event.clientY - record.y));
      }
    });
    let P = () => {
      record = null;
    };
    head.addEventListener("pointerup", P);
    head.addEventListener("pointercancel", P);
  }
  setOpen(open) {
    if (this.open === open) {
      if (open) {
        r(this.win);
      }
      return;
    }
    this.open = open;
    g(this.win, !open);
    if (open) {
      r(this.win);
    }
    if (!open && this.onClose) {
      this.onClose();
    }
  }
};
var AlertRichView = class {
  constructor(root) {
    this.root = root;
    this.box = null;
  }
  get visible() {
    return this.box !== null && this.box.isOpen;
  }
  get message() {
    return this.visible ? this.box.node.querySelector(".wp-alert-text") : null;
  }
  get okButton() {
    return this.visible ? this.box.node.querySelectorAll(".wp-alert-btn")[0] : null;
  }
  get cancelButton() {
    return this.visible ? this.box.node.querySelectorAll(".wp-alert-btn")[1] : null;
  }
  ask(list, run, P = {}) {
    this.answer(false);
    let text = h("div", "wp-alert-rich");
    k(text, list);
    this.box = getBox({
      root: this.root,
      cls: "wp-alert",
      title: P.title || "",
      text: text,
      buttons: [{ label: P.okLabel || "Đồng ý", run: run }, { label: P.cancelLabel || "Hủy" }],
    });
  }
  answer(I) {
    let box = this.box;
    this.box = null;
    if (box) {
      box.answer(I ? 0 : 1);
    }
  }
};
var LABELS = {
  780: "C.HiddenWeapon",
  781: "S.HiddenWeaponInfo",
  782: "S.HiddenWeaponResult",
  783: "S.HiddenWeaponView",
  784: "C.Bow",
  785: "S.BowInfo",
  786: "S.BowResult",
  787: "S.BowView",
  788: "C.DongXiao",
  789: "S.DongXiaoInfo",
  790: "S.DongXiaoResult",
  791: "S.DongXiaoView",
  794: "S.WeaponBag",
  795: "S.WeaponFeatures",
  792: "S.HiddenWeaponFire",
  793: "S.BowFire",
};
function readRecord(reader) {
  return {
    have: reader.u8() === 1,
    id: reader.i32(),
    progress: reader.i32(),
    level: reader.i32(),
    levelMax: reader.i32(),
    luck: reader.i32(),
    use: reader.u8() === 1,
    attr: reader.u8() === 1,
    unsealed: reader.u8() === 1,
    nowKf: reader.u8() === 1,
    skill: reader.i32(),
    needUpgrade: reader.u8() === 1,
  };
}
function readRecord2(reader) {
  return { op: reader.u8(), status: reader.u8(), next: reader.u8(), value: reader.i32() };
}
function readRecord3(reader) {
  return {
    roleId: reader.u32(),
    name: reader.str(),
    id: reader.i32(),
    progress: reader.i32(),
    level: reader.i32(),
    levelMax: reader.i32(),
    use: reader.u8() === 1,
    attr: reader.u8() === 1,
    unsealed: reader.u8() === 1,
    atk: reader.i32(),
  };
}
export {
  AlertRichView,
  Data,
  It,
  LABELS,
  McNext,
  PACKET,
  Panel,
  St,
  TipView,
  anqiPath,
  buildBar,
  buildBtn,
  buildBtn2,
  buildItem,
  buildT,
  dongxiaoPath,
  dt,
  g,
  getCharTab,
  getPrev,
  getSrc3,
  getSrc4,
  getTextContent,
  getUseCheck,
  gongjianPath,
  h,
  k,
  p,
  readRecord,
  readRecord2,
  readRecord3,
};
