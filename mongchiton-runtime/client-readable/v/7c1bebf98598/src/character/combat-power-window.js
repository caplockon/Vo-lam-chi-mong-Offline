import { a as Figure } from "../rendering/avatar-figure.js";
import { a as LABELS3, d as Star } from "./attribute-details.js";
import { a as getSrc } from "./avatar-picker.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { i as n, u as p } from "../ui-kit/window-placement.js";
import { B as s, C as t, s as LABELS4, x } from "../ui-kit/art-cache.js";
var z = Object.freeze({ Info: 1980 }),
  F = Object.freeze({ Info: 1990 }),
  kind1 = 0,
  KIND_1 = 1;
function readRecord(reader) {
  let record = {
    kind: reader.u8(),
    id: reader.i32(),
    head: reader.u8(),
    name: reader.str(),
    level: reader.u16(),
    party: reader.u8(),
    spouse: reader.str(),
    total: reader.f64(),
    rank: reader.u16(),
    pact_LvNum: reader.i32(),
    pact_SpouseNum: reader.i32(),
    pact_PointNum: reader.f64(),
    skillActNum: reader.i32(),
    nact_RouShen: reader.i32(),
    nact_DanTian: reader.i32(),
    nact_JingMai: reader.i32(),
    nact_AnQi: reader.i32(),
    nact_GongJian: reader.i32(),
    nact_DongXiao: reader.i32(),
    nact_CangJingGe: reader.i32(),
    equip_LvNum: reader.i32(),
    equip_StarNum: reader.i32(),
    equip_ShuXingNum: reader.i32(),
    equip_HuShenFuNum: reader.i32(),
    equip_EquipColorNum: reader.i32(),
    equip_StongNum: reader.f64(),
    equip_ZhanWenNum: reader.i32(),
    equip_YuPei: reader.i32(),
    mount_LvNum: reader.i32(),
    mount_PinJiNum: reader.i32(),
    mount_WuXingNum: reader.i32(),
    mount_JieDuanNum: reader.i32(),
    mount_SkillNum: reader.i32(),
    mount_MengHuanDuNum: reader.i32(),
    mount_PointNum: reader.i32(),
    nact_XiangLongShiBaZhang: reader.i32(),
    nact_DuGuJiuJian: reader.i32(),
    nact_YiJinJing: reader.i32(),
    shenbingArr: [],
    shenbingNum: 0,
    playerActNum: 0,
    basicsActNum: 0,
    equipActNum: 0,
    mountActNum: 0,
    WuxueActNum: 0,
    body: 0,
    look: [],
  };
  for (let a0 = reader.u8(); a0 > 0 && !reader.bad; a0--) {
    let record2 = { id: reader.i32(), value: reader.i32() };
    if (record2.id !== 0 && !reader.bad) {
      record.shenbingArr.push(record2);
      record.shenbingNum += record2.value;
    }
  }
  record.body = reader.i32();
  for (let a2 = reader.u8(); a2 > 0 && !reader.bad; a2--) {
    record.look.push({ kind: reader.u8(), avatar: reader.i32() });
  }
  record.sets = [];
  for (let a3 = reader.u8(); a3 > 0 && !reader.bad; a3--) {
    record.sets.push(reader.u8());
  }
  record.slots = [];
  if (reader.left > 0) {
    for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
      record.slots.push(reader.i32());
    }
  }
  record.guild = reader.left > 0 ? reader.str() : "";
  record.mountActNum =
    record.mount_LvNum +
    record.mount_JieDuanNum +
    record.mount_MengHuanDuNum +
    record.mount_PinJiNum +
    record.mount_PointNum +
    record.mount_SkillNum +
    record.mount_WuXingNum;
  record.equipActNum =
    record.equip_EquipColorNum +
    record.equip_HuShenFuNum +
    record.equip_LvNum +
    record.equip_ShuXingNum +
    record.equip_StarNum +
    record.equip_StongNum +
    record.equip_YuPei +
    record.equip_ZhanWenNum;
  record.playerActNum =
    record.pact_LvNum + record.pact_PointNum + record.pact_SpouseNum + record.skillActNum;
  record.basicsActNum =
    record.nact_RouShen +
    record.nact_DanTian +
    record.nact_JingMai +
    record.nact_DongXiao +
    record.nact_AnQi +
    record.nact_GongJian +
    record.nact_CangJingGe;
  record.WuxueActNum =
    record.nact_XiangLongShiBaZhang + record.nact_DuGuJiuJian + record.nact_YiJinJing;
  return record;
}
var A = Object.freeze({
    bg: [LABELS4.UI, "ui.zhandouli.ui"],
    line: [LABELS4.UI, "ui.zhandouli.line"],
    star: [LABELS4.UI, "ui.char.attribute.star.0"],
  }),
  LABELS = Object.freeze({
    title: "title",
    canvas: "canvas_btn",
    close: "closeButton",
    open: "bottomButton",
    fold: "upButton",
    tip: "backGroud",
  }),
  VALUE_577 = 577,
  VALUE_439 = 439,
  VALUE_34 = 34,
  VALUE_32 = 32,
  y = 35,
  VALUE_20 = 20,
  VALUE_173 = 173,
  y2 = 50,
  VALUE_388 = 388,
  height = 312;
function H(item, Q) {
  if (!Q) {
    return VALUE_32;
  }
  let count = Math.max(item.left.length, item.right.length, 1);
  return y + 5 + count * VALUE_20 + 10;
}
var LABELS2 = ["", "少林", "全真", "古墓", "桃花"],
  PHAI = "Phái: ",
  CHUA_VAO_BANG = "Chưa vào bang";
function o(K, className = "", textContent = "") {
  let element = document.createElement(K);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function getHead(node, value173, y, value388, height) {
  node.style.left = value173 + "px";
  node.style.top = y + "px";
  if (value388 !== undefined) {
    node.style.width = value388 + "px";
  }
  if (height !== undefined) {
    node.style.height = height + "px";
  }
  return node;
}
function getBar(head, Q) {
  Q.then((result) => head.classList.toggle("has-art", result));
  return head;
}
function R(head, Q, a0) {
  let [file, name] = A[Q];
  return getBar(head, x(head, file, name, a0));
}
function j(info, itemName) {
  let a0 = (a1) => LABELS3[a1];
  return [
    {
      top: a0("人物战斗力："),
      value: info.playerActNum,
      left: [a0("等级加成：") + info.pact_LvNum, a0("配偶加成：") + info.pact_SpouseNum],
      right: [a0("潜能点加成：") + info.pact_PointNum, a0("武学层数：") + info.skillActNum],
    },
    {
      top: a0("基础战斗力："),
      value: info.basicsActNum,
      left: [
        a0("肉身加成：") + info.nact_RouShen,
        a0("丹田加成：") + info.nact_DanTian,
        a0("经脉加成：") + info.nact_JingMai,
      ],
      right: [
        a0("暗器加成：") + info.nact_AnQi,
        a0("弓箭加成：") + info.nact_GongJian,
        a0("洞箫加成：") + info.nact_DongXiao,
      ],
    },
    {
      top: a0("装备战斗力："),
      value: info.equipActNum,
      left: [
        a0("装备等级：") + info.equip_LvNum,
        a0("装备星级：") + info.equip_StarNum,
        a0("附加属性：") + info.equip_ShuXingNum,
        a0("护身符加成：") + info.equip_HuShenFuNum,
      ],
      right: [
        a0("装备颜色：") + info.equip_EquipColorNum,
        a0("宝石加成：") + info.equip_StongNum,
        a0("战纹加成：") + info.equip_ZhanWenNum,
        a0("玉佩加成：") + info.equip_YuPei,
      ],
    },
    {
      top: a0("坐骑战斗力："),
      value: info.mountActNum,
      left: [
        a0("坐骑等级：") + info.mount_LvNum,
        a0("坐骑品级：") + info.mount_PinJiNum,
        a0("坐骑悟性：") + info.mount_WuXingNum,
        a0("坐骑阶段：") + info.mount_JieDuanNum,
      ],
      right: [
        a0("坐骑技能：") + info.mount_SkillNum,
        a0("梦幻度：") + info.mount_MengHuanDuNum,
        a0("潜能点：") + info.mount_PointNum,
      ],
    },
    {
      top: a0("武学战斗力："),
      value: info.WuxueActNum,
      left: [
        a0("降龙十八掌加成：") + info.nact_XiangLongShiBaZhang,
        a0("独孤九剑加成：") + info.nact_DuGuJiuJian,
        a0("易筋经：") + info.nact_YiJinJing,
      ],
      right: [],
    },
    {
      top: a0("神兵战斗力") + "：",
      value: info.shenbingNum,
      left: info.shenbingArr.map((item) => itemName(item.id) + "：     " + item.value),
      right: [],
    },
  ];
}
var WindowView = class {
  constructor(K, env) {
    this.env = env;
    this.info = null;
    this.opened = 0;
    this.build(K);
  }
  build(host) {
    let Q = (this.root = o("div", "pw-window hidden"));
    Q.style.width = VALUE_577 + "px";
    Q.style.height = VALUE_439 + "px";
    this.bar = getBar(o("div", "pw-title"), Promise.resolve(false));
    t(this.bar, LABELS.title, { mode: "slice" }).then((result) =>
      this.bar.classList.toggle("has-art", result),
    );
    this.bar.append(o("span", "t-title pw-title-text", LABELS3["战斗力评定"]));
    let goButton = o("button", "pw-close", "Đóng");
    goButton.type = "button";
    goButton.addEventListener("click", () => {
      goButton.blur();
      this.close();
    });
    getBar(goButton, s(goButton, LABELS.close));
    this.bar.append(goButton);
    let parent = (this.canvas = o("div", "pw-canvas"));
    t(parent, LABELS.canvas, { mode: "slice" }).then((result) =>
      parent.classList.toggle("has-art", result),
    );
    getHead(parent, 0, VALUE_34 - 1, VALUE_577, VALUE_439 - VALUE_34 + 1);
    parent.append(getHead(R(o("div", "pw-abs pw-bg"), "bg", { mode: "background" }), 10, 0));
    this.figure = new Figure();
    let absElement = o("div", "pw-abs pw-figure");
    absElement.append(this.figure.node);
    parent.append(absElement);
    this.star = new Star(host);
    parent.append(getHead(this.star.node, 120, 175));
    this.head = getHead(o("div", "pw-abs pw-head"), 60, 20, 60, 60);
    parent.append(this.head);
    let buildAbs = (a6, value173, y) =>
        parent.append(getHead(o("div", "pw-abs pw-text pw-info", LABELS3[a6]), value173, y)),
      buildAbs2 = (value173, y, value388) => {
        let head = getHead(o("div", "pw-abs pw-text pw-info"), value173, y, value388);
        parent.append(head);
        return head;
      };
    buildAbs("姓名：", 25, 90);
    this.nameText = buildAbs2(60, 90, 150);
    buildAbs("等级：", 25, 105);
    this.levelText = buildAbs2(60, 105, 100);
    parent.append(getHead(o("div", "pw-abs pw-text pw-info", PHAI), 25, 120));
    this.partyText = buildAbs2(60, 120, 150);
    buildAbs("帮派：", 25, 135);
    this.guildText = buildAbs2(60, 135, 150);
    buildAbs("配偶：", 25, 150);
    this.spouseText = buildAbs2(75, 150, 150);
    let head = getHead(o("div", "pw-abs pw-sum"), 190, 20, 375);
    this.totalText = o("div", "pw-text pw-total");
    this.rankLabel = o("div", "pw-text pw-rank pw-rank-label", LABELS3["战力排名："]);
    this.rankText = o("div", "pw-text pw-rank");
    head.append(
      o("div", "pw-text pw-total-label", LABELS3["综合战力评定："]),
      this.totalText,
      this.rankLabel,
      this.rankText,
    );
    parent.append(head);
    this.sectionsView = getHead(
      o("div", "pw-abs pw-sections-view"),
      VALUE_173,
      y2,
      VALUE_388,
      height,
    );
    this.sections = o("div", "pw-sections");
    this.sectionsView.append(this.sections);
    parent.append(this.sectionsView);
    this.scroll = new Scroll({
      parent: parent,
      viewport: this.sectionsView,
      content: this.sections,
      x: VALUE_173 + VALUE_388,
      y: y2,
      height: height,
    });
    this.tip = o("div", "pw-tip t-tip hidden", LABELS3["点击展开，战斗力加成项"]);
    t(this.tip, LABELS.tip, { mode: "slice" }).then((result) =>
      this.tip.classList.toggle("has-art", result),
    );
    Q.append(parent, this.bar);
    host.append(Q, this.tip);
    Q.addEventListener("pointerdown", () => n(Q));
    this.enableDrag();
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  open() {
    this.root.classList.remove("hidden");
    n(this.root);
  }
  close() {
    if (this.visible) {
      this.root.classList.add("hidden");
      this.hideTip();
      this.star.hide();
      if (this.env.onClose) {
        this.env.onClose();
      }
    }
  }
  enableDrag() {
    let record = null;
    this.bar.addEventListener("pointerdown", (event) => {
      if (!(event.button !== 0 || (event.target && event.target.tagName === "BUTTON"))) {
        record = {
          x: event.clientX - this.root.offsetLeft,
          y: event.clientY - this.root.offsetTop,
        };
        this.bar.setPointerCapture(event.pointerId);
      }
    });
    this.bar.addEventListener("pointermove", (event) => {
      if (record) {
        this.root.style.left = Math.max(0, event.clientX - record.x) + "px";
        this.root.style.top = Math.max(0, event.clientY - record.y) + "px";
      }
    });
    let Q = () => {
      record = null;
    };
    this.bar.addEventListener("pointerup", Q);
    this.bar.addEventListener("pointercancel", Q);
  }
  setInfo(info) {
    this.info = info;
    this.opened = 0;
    this.nameText.textContent = info.name;
    this.levelText.textContent = String(info.level);
    this.partyText.textContent = LABELS3[LABELS2[info.party] || ""] || "";
    this.guildText.textContent = info.guild || CHUA_VAO_BANG;
    this.spouseText.textContent = info.spouse;
    this.totalText.textContent = String(info.total);
    this.rankText.textContent = String(info.rank);
    let Q = info.kind === KIND_1;
    this.rankLabel.classList.toggle("hidden", Q);
    this.rankText.classList.toggle("hidden", Q);
    this.head.style.backgroundImage = info.head > 0 ? 'url("' + getSrc(info.head) + "\x22)" : "";
    this.star.set(info.sets || []);
    this.figure.set("mid" + info.body, info.look);
    this.render();
  }
  refreshNames() {
    if (this.visible && this.info) {
      this.render(true);
    }
  }
  toggle(K) {
    this.hideTip();
    this.opened = this.opened === K ? -1 : K;
    this.render(true);
  }
  render(K = false) {
    let Q = j(this.info, this.env.itemName);
    this.sections.textContent = "";
    let y2 = 0;
    Q.forEach((item, index) => {
      let a3 = index === this.opened,
        head = getHead(o("div", "pw-abs pw-section"), 0, y2);
      head.style.height = H(item, a3) + "px";
      y2 += H(item, a3);
      head.append(getHead(o("div", "pw-abs pw-text pw-sec-name", item.top), 20, 5, 226));
      head.append(
        getHead(
          o("div", "pw-abs pw-text pw-sec-value", String(Math.trunc(item.value))),
          250,
          5,
          80,
        ),
      );
      let head2 = getHead(R(o("button", "pw-abs pw-line"), "line", { mode: "background" }), 0, 2);
      head2.type = "button";
      let head3 = getHead(o("button", "pw-abs pw-arrow", a3 ? "Gập" : "Mở"), 365, 7, 19, 18);
      head3.type = "button";
      getBar(head3, s(head3, a3 ? LABELS.fold : LABELS.open));
      for (let a7 of [head2, head3]) {
        a7.addEventListener("click", () => {
          a7.blur();
          this.toggle(index);
        });
        a7.addEventListener("pointerenter", (event) => this.showTip(event));
        a7.addEventListener("pointerleave", () => this.hideTip());
      }
      head2.addEventListener("pointermove", (event) => this.moveTip(event));
      head.append(head2, head3);
      if (a3) {
        let height = Math.max(item.left.length, item.right.length, 1) * VALUE_20,
          head2 = getHead(o("div", "pw-abs pw-detail"), 0, y);
        head2.append(
          getHead(o("div", "pw-abs pw-text pw-lines", item.left.join("\x0a")), 30, 5, 200, height),
        );
        head2.append(
          getHead(
            o("div", "pw-abs pw-text pw-lines", item.right.join("\x0a")),
            230,
            5,
            158,
            height,
          ),
        );
        head.append(head2);
      }
      this.sections.append(head);
    });
    this.sections.style.height = y2 + "px";
    this.scroll.update(y2, K);
  }
  showTip(K) {
    if (K.pointerType !== "touch") {
      this.tip.classList.remove("hidden");
      this.moveTip(K);
    }
  }
  moveTip(event) {
    if (!this.tip.classList.contains("hidden")) {
      this.tip.style.left = event.clientX + 15 + "px";
      this.tip.style.top = event.clientY + 12 + "px";
      p(this.tip);
    }
  }
  hideTip() {
    this.tip.classList.add("hidden");
  }
};
export {
  z as a,
  F as b,
  kind1 as c,
  KIND_1 as d,
  readRecord as e,
  PHAI as f,
  CHUA_VAO_BANG as g,
  j as h,
  WindowView as i,
};
