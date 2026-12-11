import "./3-page-view.js";
import { i as r, s as buildMwBack } from "../../ui-kit/window-placement.js";
import {
  It,
  McNext,
  PACKET,
  Panel,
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
  getUseCheck,
  h,
  k,
  p,
} from "./1-data.js";
import { PageView } from "./2-page-view.js";
import { PageView2 } from "./3-page-view.js";
var VALUE_300 = 300;
var LABELS6 = Object.freeze({
  trainTitle: "Tăng tốc tu luyện",
  trainLabels: "Tiêu: \nCấp Ống Tiêu:\nĐộ tu luyện: ",
  stone: "Đá TT",
  trainHint: "50 độ luyện cần 1 Đá tăng tốc Tiêu",
  train: "Tăng tốc",
  useAll: "Dùng tất cả",
  cancel: "Hủy",
  duan: " đoạn",
  upTitle: "Nâng cấp",
  name: "Tiêu: ",
  grade: "Cấp Tiêu:",
  level: "Tu luyện: ",
  full: "Đã nâng cấp",
  failHint:
    "Khi nâng cấp thất bại, sẽ tăng xác suất chúc phúc thành công cho lần nâng cấp tiếp theo",
  costTitle: "Lần này tiêu hao:",
  copper: "Đồng: ",
  rateTitle: "Tỷ lệ thành công lần này: ",
  luckTitle: "Chúc phúc: ",
  after: "Sau khi nâng cấp nhận được:",
  start: "Nâng cấp",
  auto: "Tự động",
  stop: "Dừng",
  autoOn: "Đã bắt đầu tự động nâng cấp",
  autoOff: "Đã ngưng Tự động",
  autoAsk: "Ngài muốn tự động sử dụng đạo cụ trong Túi để tăng cảnh giới Ống Tiêu không?",
  autoRules:
    "\nKhi gặp tình huống sau, hệ thống sẽ ngưng quá trình tự động: \n1 Đạo cụ để tăng còn lại trong Túi đã sử dụng hết\n2 Cảnh giới đã tăng lê",
});
var f = LABELS6;
function Wt(env) {
  let xiao = env.store.xiao;
  return (xiao && xiao.id > 0 && env.data.xiaoById.get(xiao.id)) || null;
}
var Train2 = class {
  constructor(env) {
    this.env = env;
    this.panel = new Panel(env.ui, "wp-xiao-train", f.trainTitle, 320, 170, true);
    let body = this.panel.body;
    body.append(p(h("div", "wp-art wp-xiao-tisu-bg"), 10, 2));
    buildT(body, 20, 12, "wp-c-orange", f.stone);
    buildT(body, 70, 9, "wp-c-blue20 wp-lead-7", f.trainLabels);
    this.values = buildT(body, 155, 9, "wp-lead-7");
    this.itemHost = p(h("div", "wp-item-host"), 32, 32);
    body.append(this.itemHost);
    buildT(body, 82, 76, "wp-c-green", f.trainHint);
    buildBtn2(body, 32, 105, f.train, () => this.send(1));
    buildBtn2(body, 140, 105, f.useAll, () =>
      this.send(Math.max(1, env.store.count(PACKET.xiaoStone))),
    );
    buildBtn2(body, 245, 105, f.cancel, () => this.panel.setOpen(false));
  }
  send(I) {
    this.panel.setOpen(false);
    this.env.store.xiaoTrain(I);
  }
  show() {
    this.panel.setOpen(true);
    this.render();
  }
  render() {
    if (!this.panel.open) {
      return;
    }
    let I = Wt(this.env);
    if (!I) {
      this.panel.setOpen(false);
      return;
    }
    let { store, data } = this.env;
    k(this.values, [
      I.name,
      "\x0a",
      I.grade + f.duan,
      "\x0a",
      store.xiao.progress + "/" + I.mastery,
    ]);
    let count = store.count(PACKET.xiaoStone);
    this.itemHost.replaceChildren(
      buildItem(data.itemIcon(PACKET.xiaoStone), {
        count: count,
        gray: count <= 0,
        itemId: PACKET.xiaoStone,
      }),
    );
  }
};
var Upgrade3 = class {
  constructor(env) {
    this.env = env;
    this.auto = false;
    this.timer = 0;
    this.panel = new Panel(env.ui, "wp-xiao-up", f.upTitle, 450, 365, true);
    this.panel.onClose = () => this.closed();
    let body = this.panel.body;
    body.append(p(h("div", "wp-art wp-xiao-tupo-bg"), 10, 2));
    this.mcNow = new McNext("");
    this.mcNext = new McNext("");
    body.append(p(this.mcNow.root, 12, 7), p(this.mcNext.root, 12, 150));
    body.append(
      p(h("div", "wp-art wp-xiao-kuang"), 11, 3),
      p(h("div", "wp-art wp-xiao-kuang"), 11, 144),
    );
    body.append(p(h("div", "wp-art wp-anqi-arrow"), 65, 127));
    buildT(body, 153, 13, "wp-c-blue20", f.name);
    this.name = buildT(body, 214, 13, "");
    buildT(body, 293, 13, "wp-c-blue20", f.grade);
    this.grade = buildT(body, 362, 13, "wp-center", "", 65);
    buildT(body, 153, 35, "wp-c-blue20", f.level);
    this.levelBar = buildBar(body, 230, 40, 95, 12, { number: false });
    buildT(body, 227, 36, "wp-center", f.full, 95);
    buildT(body, 153, 63, "wp-c-blue", f.failHint, 280);
    buildT(body, 153, 172, "wp-c-orange", f.costTitle);
    this.costs = buildT(body, 153, 194, "wp-lead-4");
    buildT(body, 305, 150, "wp-c-orange", f.rateTitle);
    this.rateBar = buildBar(body, 311, 174, 113, 5, { percent: true });
    buildT(body, 341, 198, "wp-c-orange", f.luckTitle);
    this.luckBar = buildBar(body, 311, 222, 113, 5);
    buildT(body, 153, 242, "wp-c-green", f.after);
    buildT(body, 153, 262, "wp-c-green", f.name);
    this.nextName = buildT(body, 217, 262, "");
    buildT(body, 288, 262, "wp-c-green", f.grade);
    this.nextGrade = buildT(body, 365, 262, "wp-center", "", 61);
    this.startBtn = buildBtn2(body, 216, 298, f.start, () => {
      this.stopAuto();
      env.store.xiaoUpgrade();
    });
    this.autoBtn = buildBtn2(body, 307, 298, f.auto, () => this.toggleAuto());
  }
  show() {
    this.panel.setOpen(true);
    this.mcNow.play();
    this.mcNext.play();
    this.render();
  }
  closed() {
    this.stopAuto();
    this.mcNow.stop();
    this.mcNext.stop();
  }
  render() {
    if (!this.panel.open) {
      return;
    }
    let { store, data } = this.env,
      xiao = store.xiao,
      R = Wt(this.env),
      xiao2 = R ? data.xiaoById.get(R.id + 1) : null;
    if (!R || !xiao2 || xiao.state !== 2) {
      this.panel.setOpen(false);
      return;
    }
    this.name.textContent = R.name;
    this.grade.textContent = String(R.grade);
    this.levelBar.set(xiao.progress, R.mastery);
    let Y = store.count(R.goodsId) + store.count(PACKET.advanced) >= R.goodsCount;
    k(this.costs, [
      [
        Y ? "wp-c-green" : "wp-c-red",
        f.copper +
          "\x20" +
          R.copper +
          "\x0a" +
          (data.itemName(R.goodsId) || R.goodsName) +
          "×" +
          R.goodsCount,
      ],
    ]);
    this.rateBar.set(R.successRate * 100, 10000);
    this.luckBar.set(Math.min(xiao.luck, R.maxLucky), R.maxLucky);
    this.nextName.textContent = xiao2.name;
    this.nextGrade.textContent = String(R.grade + 1);
    this.mcNow.show(dongxiaoPath(R.grade));
    this.mcNext.show(dongxiaoPath(xiao2.grade));
  }
  toggleAuto() {
    if (this.auto) {
      this.stopAuto();
      return;
    }
    this.env.confirm.ask(
      [
        ["wp-c-red", f.autoAsk],
        ["wp-c-yellow", f.autoRules],
      ],
      () => {
        if (this.panel.open) {
          this.auto = true;
          this.autoBtn.textContent = f.stop;
          this.env.notice(f.autoOn, 22);
          this.env.store.xiaoUpgrade();
        }
      },
    );
  }
  stopAuto() {
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.auto) {
      this.auto = false;
      this.autoBtn.textContent = f.auto;
      this.env.notice(f.autoOff, 22);
    }
  }
  onInfo(I) {
    if (this.auto) {
      if (I.state === 2 && I.next === 2 && this.panel.open) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          this.timer = 0;
          if (this.auto && this.panel.open) {
            this.env.store.xiaoUpgrade();
          }
        }, VALUE_300);
      } else {
        this.stopAuto();
      }
    }
  }
};
var LABELS7 = Object.freeze({
  introTitle: "Tiếng Sáo Phiêu Bồng ",
  intro:
    "Tiêu là loại vũ khí mang đầy tính lãng mạn\nthần bí. Loại vũ khí này chia thành bảy đẳng,\nmỗi đẳng đều có vũ khí tương ứng. Mỗi đẳng\nlại chia thành 4 đẳng cấp. Theo sự tăng trưởng\ncủa đẳng cấp, sức công thủ cũng tăng tương\nứng. Sau khi luyện thành công có thể tự do\nphiêu bạt giang hồ. Tu luyện vũ khí này cần\nphải có nhẫn nại và nghị lực hơn người.",
  use: "Sử dụng Tiêu",
  show: "Hiển thị  ngoài",
  prev: "Trước",
  next: "Sau",
  name: "Tiêu: ",
  grade: "Cấp bậc: ",
  level: "Cấp: ",
  duan: " đoạn",
  levelUnit: "cấp",
  bonus: "Sử dụng tăng T.tính nhân vật",
  progress: "Tiến độ",
  train: "Tăng tốc",
  upgrade: "Nâng cấp",
  done: "Đạt",
  notYet: "Chưa đạt",
  skills: "Kỹ năng Ống Tiêu",
});
var v = LABELS7;
var VALUE_4 = 4;
var PageView3 = class {
  constructor(env) {
    this.env = env;
    this.active = false;
    this.shown = 0;
    this.lastId = -1;
    this.root = h("div", "wp-page wp-xiao hidden");
    let root = this.root;
    this.mc = new McNext("");
    root.append(p(this.mc.root, 8, 12), p(h("div", "wp-art wp-xiao-kuang"), 8, 8));
    this.showCheck = getUseCheck(root, 48, 127, 65, 129, v.show, (R) => env.store.show(R ? 2 : 0));
    this.info = buildT(root, 10, 156, "wp-c-orange wp-lead-1");
    let P = buildT(root, 170, 15, "", "", 230);
    k(P, [["wp-c-orange wp-xiao-title", v.introTitle], "\x0a", ["wp-c-sky", v.intro]]);
    this.useCheck = getUseCheck(root, 170, 168, 195, 170, v.use, (R) => env.store.xiaoUse(R));
    this.prev = getPrev(root, 273, 169, false, v.prev, () => this.turn(-1));
    this.pageText = p(h("div", "wp-page-num"), 294, 169, 64, 16);
    root.append(this.pageText);
    this.next = getPrev(root, 361, 169, true, v.next, () => this.turn(1));
    buildT(root, 170, 192, "wp-c-green", v.progress);
    root.append(p(h("div", "wp-xiao-bar-bg"), 225, 191, 105, 17));
    this.bar = buildBar(root, 238, 194, 80, 11);
    this.actBtn = buildBtn(root, 331, 191, v.train, () => this.act());
    this.desc = buildT(root, 170, 210, "wp-c-orange", "", 230);
    buildT(root, 10, 305, "wp-c-orange", v.skills);
    this.skills = p(h("div", "wp-slots"), 23, 323);
    root.append(this.skills);
    this.train = new Train2(env);
    this.upgrade = new Upgrade3(env);
  }
  setActive(active) {
    if (this.active !== active) {
      this.active = active;
      g(this.root, !active);
      if (active) {
        this.shown = 0;
        this.mc.play();
        this.env.store.requestXiao();
        this.render();
      } else {
        this.mc.stop();
        this.train.panel.setOpen(false);
        this.upgrade.panel.setOpen(false);
      }
    }
  }
  turn(I) {
    let count = this.env.data.dongxiao.length;
    this.shown = Math.max(1, Math.min(count, this.shown + I));
    this.render();
  }
  act() {
    let xiao = this.env.store.xiao;
    if (!(!xiao || xiao.id <= 0)) {
      if (xiao.state === 2) {
        this.upgrade.show();
      } else {
        if (xiao.state === 1) {
          this.train.show();
        }
      }
    }
  }
  onStore(I, N) {
    if (I === "reset") {
      this.lastId = -1;
    }
    if (I === "xiao") {
      if (N.id !== this.lastId) {
        this.lastId = N.id;
        this.shown = 0;
      }
      this.upgrade.onInfo(N);
    }
    if (I === "xiao" || I === "bag" || I === "attr" || I === "reset") {
      this.render();
    }
    if (I === "reset") {
      this.lastId = -1;
      this.shown = 0;
    }
  }
  render() {
    let { store, data } = this.env;
    if (!this.active || !data.ready) {
      return;
    }
    let xiao = store.xiao,
      id = xiao && xiao.id > 0 ? xiao.id : 0,
      count = data.dongxiao.length;
    if (this.shown < 1 || this.shown > count) {
      this.shown = id > 0 ? id : 1;
    }
    let xiao2 = data.xiaoById.get(this.shown),
      a1 = id > 0 && this.shown === id;
    this.mc.show(dongxiaoPath(xiao2.grade));
    let list = [
      v.name,
      ["wp-c-green", xiao2.name],
      "\x0a",
      v.grade,
      ["wp-c-green", xiao2.grade + v.duan],
      "\x0a",
      v.level,
      ["wp-c-green", dt(xiao2.id) + v.levelUnit],
      "\x0a",
      v.bonus,
    ];
    for (let a8 of It(xiao2)) {
      list.push("\x0a", a8);
    }
    k(this.info, list);
    this.pageText.textContent =
      "" + xiao2.grade + v.duan + "(" + dt(xiao2.id) + "/" + VALUE_4 + ")";
    this.prev.disabled = id <= 0 || this.shown <= 1;
    this.next.disabled = id <= 0 || this.shown >= count;
    this.desc.textContent = String(xiao2.des || "").replace(/<br\s*\/?>/gi, "\x0a");
    let flag = !!this.env.readOnly;
    this.showCheck.set(!!xiao && xiao.visible);
    this.showCheck.setEnabled(id > 0 && !flag);
    this.useCheck.set(!!xiao && xiao.use);
    this.useCheck.setEnabled(id > 0 && !flag);
    g(this.actBtn, flag && !id);
    let progress = 0,
      a5 = false;
    if (a1) {
      progress = xiao.progress;
      a5 = progress === xiao2.mastery ? xiao.state === 2 : xiao.state === 1;
    } else {
      if (id > this.shown) {
        progress = xiao2.mastery;
      }
    }
    this.bar.set(progress, xiao2.mastery);
    let a6 = progress === xiao2.mastery;
    this.actBtn.textContent = a6 ? (a5 ? v.upgrade : v.done) : v.train;
    this.actBtn.disabled = !a5;
    if (flag && id > 0) {
      this.actBtn.textContent = id < this.shown ? v.notYet : a6 ? v.done : v.train;
      this.actBtn.classList.toggle("wp-c-red", id < this.shown);
    }
    let a7 = xiao2.skills.map((skill, index) => {
      let xiaoSkill = data.xiaoSkillById.get(skill),
        root = buildItem(xiaoSkill ? xiaoSkill.icon : 0, { gray: id < this.shown });
      root.classList.add("wp-skill");
      p(root, 51 * index, 0);
      let ad = this.env.skills ? this.env.skills() : null,
        ae = id >= this.shown;
      if (ad && ad.bindTip) {
        ad.bindTip(root, () => ({ skill: { id: skill, isLearn: ae ? 1 : 0 } }));
      } else {
        if (xiaoSkill) {
          this.env.tip.attach(root, () => [["wp-c-orange", xiaoSkill.name], "\x0a", xiaoSkill.des]);
        }
      }
      return root;
    });
    this.skills.replaceChildren(...a7);
    this.train.render();
    this.upgrade.render();
    this.env.tip.hideIfDetached();
  }
};
var LABELS8 = Object.freeze({
  char: "Nhân vật",
  weapon: "Binh khí",
  anqi: "Ám Khí",
  bow: "Cung tiễn",
  xiao: "Ống Tiêu",
  anqiTip: "Hoàn thành nhiệm vụ phụ tuyến cấp 14 có thể nhận được Ám khí",
  bowTip: "Hoàn thành nhiệm vụ phụ tuyến cấp 60 có thể nhận được Cung tên",
  xiaoTip: "Nhân vật đạt cấp 68, được tu luyện chức năng này",
  closed: "Ám Khí tạm chưa mở.",
  notOpen: "Tính năng hiện chưa mở",
  xiaoLow: "Cấp ngài chưa đủ 68, không thể dùng chức năng này",
  viewNone: "Đối phương chưa hoàn thành nhiệm vụ phụ tuyến cấp 14, không thể xem",
  close: "Đóng",
});
var C = LABELS8;
var LABELS9 = Object.freeze(["anqi", "bow", "xiao"]);
var NUMBERS = Object.freeze({ anqi: 14, bow: 60 });
var HostView = class {
  constructor(env, hooks = {}) {
    this.env = env;
    this.hooks = hooks;
    this.tab = false;
    this.lit = false;
    this.current = LABELS9[0];
    this.pages = { anqi: new PageView(env), bow: new PageView2(env), xiao: new PageView3(env) };
    this.host = h("div", "wp-host hidden");
    this.host.append(h("div", "wp-menu-bar"));
    let menuElement = h("div", "wp-menu");
    this.menuButtons = {};
    for (let R of LABELS9) {
      let charTab = getCharTab("wp-menu-btn", C[R], () => this.select(R));
      env.tip.attach(charTab, () => [C[R + "Tip"]]);
      this.menuButtons[R] = charTab;
      menuElement.append(charTab);
    }
    this.host.append(menuElement);
    for (let Y of LABELS9) {
      this.host.append(this.pages[Y].root);
    }
    this.mount();
    this.select(this.current, true);
    this.syncMenu();
  }
  mount() {
    let I = this.env.ui,
      element = I.querySelector(".cp-char"),
      element2 = element ? element.querySelector(".cp-body") : null;
    this.shared = !!element2;
    if (element2) {
      this.frame = element;
      let tabsElement = h("div", "wp-tabs");
      this.charTab = getCharTab("wp-tab is-down", C.char, () => this.setTab(false));
      this.weaponTab = getCharTab("wp-tab", C.weapon, () => this.enter());
      tabsElement.append(this.charTab, this.weaponTab);
      element2.append(tabsElement, this.host);
      if (typeof MutationObserver == "function") {
        new MutationObserver(() => this.sync()).observe(element, {
          attributes: true,
          attributeFilter: ["class"],
        });
      }
      return;
    }
    this.frame = h("div", "wp-window hidden");
    let headElement = h("div", "wp-head wp-skin");
    headElement.append(
      h("span", "wp-head-text", C.weapon),
      getCharTab("wp-close", C.close, () => this.close()),
    );
    let bodyElement = h("div", "wp-body wp-skin");
    bodyElement.append(this.host);
    this.frame.append(headElement, bodyElement);
    I.append(this.frame);
    this.tab = true;
    g(this.host, false);
  }
  get visible() {
    return this.tab && !this.frame.classList.contains("hidden");
  }
  isOpen(I) {
    return this.env.store.features[I] !== false;
  }
  levelOf(face) {
    return face === "xiao" ? this.env.data.props.xiaoLevel || 68 : NUMBERS[face];
  }
  shown(face) {
    return this.isOpen(face) && this.env.store.attr.level >= this.levelOf(face);
  }
  syncMenu() {
    for (let face of LABELS9) {
      g(this.menuButtons[face], !this.shown(face));
    }
  }
  applyFeatures() {
    this.syncMenu();
    let I = LABELS9.find((item) => this.isOpen(item));
    if (I) {
      if (!this.isOpen(this.current)) {
        this.select(I, true);
      }
    } else {
      this.setTab(false);
    }
  }
  setTab(tab) {
    if (this.shared) {
      this.lit = false;
      this.tab = tab;
      this.frame.classList.toggle("wp-on", tab);
      g(this.host, !tab);
      this.charTab.classList.toggle("is-down", !tab);
      this.weaponTab.classList.toggle("is-down", tab);
      this.sync();
    }
  }
  enter(I) {
    let labels = LABELS9.filter((item) => this.isOpen(item));
    if (labels.length === 0) {
      this.env.notice(C.notOpen, 0);
      this.light();
      return false;
    }
    let target = I && labels.includes(I) ? I : labels[0],
      R = this.block(target);
    return R ? (this.refuse(R), false) : (this.select(target, true), this.setTab(true), true);
  }
  block(target) {
    let store = this.env.store;
    return target === "anqi"
      ? store.hidden && store.hidden.have
        ? this.shown("anqi")
          ? null
          : { text: C.closed, recover: true }
        : { text: C.anqiTip }
      : target === "bow"
        ? store.bow && store.bow.id > 0
          ? null
          : { text: C.bowTip }
        : store.attr.level >= this.levelOf("xiao")
          ? null
          : { text: C.xiaoLow };
  }
  refuse(I) {
    this.env.notice(I.text, 0);
    if (!I.recover && !this.tab) {
      this.light();
    }
  }
  light() {
    if (this.shared) {
      this.lit = true;
      for (let I of this.weaponTab.parentNode.children) {
        I.classList.toggle("is-down", I === this.weaponTab);
      }
      r(this.frame);
    }
  }
  unlight() {
    this.lit = false;
    this.weaponTab.classList.remove("is-down");
    if (
      ![...this.weaponTab.parentNode.children].some((item) => item.classList.contains("is-down"))
    ) {
      (this.tab ? this.weaponTab : this.charTab).classList.add("is-down");
    }
  }
  select(target, N = false) {
    if (!(!LABELS9.includes(target) || !this.isOpen(target))) {
      if (!N) {
        let P = this.block(target);
        if (P) {
          this.refuse(P);
          return;
        }
      }
      this.current = target;
      for (let R of LABELS9) {
        this.menuButtons[R].classList.toggle("is-down", R === target);
      }
      this.sync();
    }
  }
  sync() {
    if (this.lit && this.frame.classList.contains("hidden")) {
      this.unlight();
    }
    let visible = this.visible;
    for (let N of LABELS9) {
      this.pages[N].setActive(visible && N === this.current);
    }
    if (!visible) {
      this.env.tip.hide();
      if (this.env.confirm.visible) {
        this.env.confirm.answer(false);
      }
    }
  }
  open(I) {
    if (this.shared) {
      if (this.frame.classList.contains("hidden") && this.hooks.openChar) {
        this.hooks.openChar();
      }
      this.enter(I);
    } else {
      let labels = LABELS9.filter((item) => this.isOpen(item)),
        target = I && labels.includes(I) ? I : labels[0],
        R = target ? this.block(target) : { text: C.notOpen };
      if (R) {
        this.env.notice(R.text, 0);
        return;
      }
      this.select(target, true);
      g(this.frame, false);
    }
    if (buildMwBack(this.frame)) {
      r(this.frame);
    }
    this.sync();
  }
  close() {
    if (!this.shared) {
      g(this.frame, true);
    }
    this.sync();
  }
  escape() {
    if (this.env.confirm.visible) {
      this.env.confirm.answer(false);
      return;
    }
    if (!this.shared && this.visible) {
      this.close();
    }
  }
  onStore(I, N) {
    if (I === "features") {
      this.applyFeatures();
      return;
    }
    if (I.startsWith("hidden") || I === "reset" || I === "bag" || I === "attr") {
      this.pages.anqi.onStore(I, N);
    }
    if (I.startsWith("bow") || I === "reset" || I === "bag" || I === "attr") {
      this.pages.bow.onStore(I, N);
    }
    if (I.startsWith("xiao") || I === "reset" || I === "bag" || I === "attr") {
      this.pages.xiao.onStore(I, N);
    }
    if (I === "attr" || I === "reset") {
      this.syncMenu();
    }
  }
  render() {
    if (this.visible) {
      this.pages[this.current].render();
    }
  }
};
export { HostView, LABELS6, LABELS7, LABELS8, LABELS9, PageView3 };
