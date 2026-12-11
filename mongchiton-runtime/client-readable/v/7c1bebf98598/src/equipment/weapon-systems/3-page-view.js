import "./2-page-view.js";
import { d as i } from "../../ui-kit/item-tooltip-bindings.js";
import { k as l, l as n } from "../../ui-kit/art-loader.js";
import { s as LABELS10 } from "../../ui-kit/art-cache.js";
import {
  McNext,
  PACKET,
  Panel,
  St,
  buildBtn,
  buildBtn2,
  buildItem,
  buildT,
  g,
  getCharTab,
  getPrev,
  getSrc4,
  getUseCheck,
  gongjianPath,
  h,
  k,
  p,
} from "./1-data.js";
var VALUE_5002 = 500;
var VALUE_7 = 7;
var LABELS4 = Object.freeze({
  title: "Thăng cấp cung tiễn",
  current: "Cung hiện tại: ",
  next: "Thăng cấp thành: ",
  material: "Nâng cấp nguyên liệu",
  labels: "Điểm may mắn: \nTích lũy may mắn:\nĐồng: \nNguyên liệu: ",
  rateLabel: "\nTỷ lệ thành công: ",
  sure: "May mắn đạt 2500 sẽ thành công",
  noAdvanced: "Không được dùng N.liệu cao cấp khi tăng cấp",
  start: "Thăng cấp",
  auto: "Tự thăng cấp",
  stop: "Dừng",
  god: "Cần LTC Thần Kỳ",
  note0:
    "Mỗi lần thăng cấp có tỷ lệ tăng điểm may mắn\nMay mắn càng cao tỷ lệ thành công thăng cấp lần sau sẽ cao\n",
  note1: "Điểm chúc phúc được giữ qua ngày",
  autoAsk: "Muốn tự động dùng Long Thú Cân trong túi ghép thành cung cao cấp không?",
  autoRules:
    "\nHệ thống sẽ tự động dừng khi: \n1. Đạo cụ thăng cấp trong túi đã dùng hết\n2. Số đồng trong túi không đủ\n3. Cấp cung ghép thành công cao hơn",
  autoOk: "Bắt đầu tự động nâng cấp",
  autoOn: "Đã bắt đầu tự động",
  autoOff: "Đã đừng tự động",
  autoOffRight: "Đã ngừng tự động thăng cấp!",
  upOk: "Thăng cấp cung tiễn thành công!",
  godAsk:
    "Long Thú Cân Thần Kỳ: Có thể thay Long Thú Cân chế tạo Cung miễn phí 1 lần, có cơ hội chế tạo thành công.\nChỉ có Long Thú Cân không khóa không giới hạn thời gian mới đổi được Long Thú Cân Thần Kỳ, không giới hạn số lần đổi",
});
var b = LABELS4;
var UI_CHAR_ARCHERY_MOVIE = "ui.char.archery.movie";
var Upgrade2 = class {
  constructor(env) {
    this.env = env;
    this.auto = false;
    this.timer = 0;
    this.godAsked = false;
    this.panel = new Panel(env.ui, "wp-bow-up", b.title, 427, 436, false);
    this.panel.onClose = () => this.closed();
    let body = this.panel.body;
    body.append(p(h("div", "wp-art wp-bow-up-bg"), 10, 2));
    this.mcNow = new McNext("");
    this.mcNext = new McNext("");
    body.append(p(this.mcNow.root, 45, 21), p(this.mcNext.root, 252, 21));
    body.append(
      p(h("div", "wp-art wp-bow-slot"), 43, 14),
      p(h("div", "wp-art wp-bow-slot"), 250, 14),
    );
    buildT(body, 40, 194, "wp-c-sky", b.current);
    this.name = buildT(body, 118, 192, "");
    buildT(body, 226, 194, "wp-c-sky", b.next);
    this.nextName = buildT(body, 316, 192, "");
    buildT(body, 57, 212, "wp-c-yellow", b.material);
    this.itemHost = p(h("div", "wp-item-host"), 65, 239);
    body.append(this.itemHost);
    this.labels = buildT(body, 115, 228, "wp-c-yellow wp-lead-1", "");
    this.values = buildT(body, 223, 228, "wp-lead-1", "");
    this.luck = p(h("div", "wp-art wp-bow-luck"), 196, 224);
    body.append(this.luck);
    this.sure = buildT(body, 65, 295, "wp-c-yellow", b.sure);
    this.noAdvanced = buildT(body, 65, 311, "wp-c-yellow", b.noAdvanced);
    this.startBtn = buildBtn2(body, 318, 223, b.start, () => {
      this.stopAuto();
      this.send(0);
    });
    this.autoBtn = buildBtn2(body, 318, 253, b.auto, () => this.toggleAuto());
    this.godBtn = buildBtn2(body, 300, 301, b.god, () => this.useGod());
    body.append(p(h("div", "wp-art wp-exclamation"), 30, 342));
    k(buildT(body, 80, 327, ""), [
      ["wp-c-green", b.note0],
      ["wp-c-red", b.note1],
    ]);
    this.lastGain = 0;
  }
  show() {
    this.lastGain = 0;
    this.panel.setOpen(true);
    this.mcNow.play();
    this.mcNext.play();
    this.env.store.requestBow();
    this.render();
  }
  closed() {
    this.stopAuto();
    n(this.luck, { file: LABELS10.UI, name: UI_CHAR_ARCHERY_MOVIE, frame: 1 });
    this.mcNow.stop();
    this.mcNext.stop();
  }
  send(I) {
    l(this.luck, LABELS10.UI, UI_CHAR_ARCHERY_MOVIE);
    this.env.store.bowUpgrade(I);
  }
  render() {
    if (!this.panel.open) {
      return;
    }
    let { store, data } = this.env,
      bow = store.bow,
      bow2 = bow ? data.bowById.get(bow.id) : null,
      bow3 = bow2 ? data.bowById.get(bow2.id + 1) : null;
    if (!bow2 || !bow3) {
      this.panel.setOpen(false);
      return;
    }
    this.name.textContent = bow2.name;
    this.nextName.textContent = bow3.name;
    this.mcNow.show(gongjianPath(bow2.id));
    this.mcNext.show(gongjianPath(bow3.id));
    let Y = bow2.id >= VALUE_7,
      a0 = store.count(bow2.goodsId) + (Y ? 0 : store.count(PACKET.advanced)) >= bow2.goodsCount;
    this.itemHost.replaceChildren(
      buildItem(data.itemIcon(bow2.goodsId), {
        count: store.count(bow2.goodsId),
        gray: !a0,
        itemId: bow2.goodsId,
      }),
    );
    let buildCGreen = (a3) => (a3 ? "wp-c-green" : "wp-c-red");
    this.labels.textContent = b.labels + (Y ? "" : b.rateLabel);
    let list = [
      "\x0a",
      ["wp-c-yellow", String(bow.lucky)],
      "\x0a",
      [buildCGreen(store.attr.copper >= bow2.copper), String(bow2.copper)],
      "\x0a",
      [buildCGreen(a0), (data.itemName(bow2.goodsId) || bow2.goodsName) + "×" + bow2.goodsCount],
    ];
    if (!Y) {
      list.push("\x0a", ["wp-c-orange", Math.floor(bow2.rate / 100) + "%"]);
    }
    k(this.values, list);
    g(this.sure, !Y);
    g(this.noAdvanced, !Y);
    this.startBtn.disabled = this.auto;
  }
  toggleAuto() {
    if (this.auto) {
      this.stopAuto();
      return;
    }
    this.env.confirm.ask(
      [
        ["wp-c-red", b.autoAsk],
        ["wp-c-blue", b.autoRules],
      ],
      () => {
        if (this.panel.open) {
          this.auto = true;
          this.autoBtn.textContent = b.stop;
          this.startBtn.disabled = true;
          this.env.notice(b.autoOn);
          this.send(0);
        }
      },
      { okLabel: b.autoOk },
    );
  }
  stopAuto(I = false) {
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.auto) {
      this.auto = false;
      this.autoBtn.textContent = b.auto;
      this.startBtn.disabled = false;
      if (!I) {
        this.env.notice(b.autoOff, 22);
        this.env.notice(b.autoOffRight, 5);
      }
    }
  }
  useGod() {
    this.stopAuto();
    if (this.godAsked) {
      this.send(2);
      return;
    }
    this.env.confirm.ask([b.godAsk], () => {
      this.godAsked = true;
      this.send(2);
    });
  }
  floatGain(lastGain) {
    let cYellowElement = buildT(
      this.panel.body,
      196,
      234,
      "wp-c-yellow wp-bow-luck-gain",
      "+" + lastGain,
      80,
    );
    cYellowElement.addEventListener("animationend", () => cYellowElement.remove());
  }
  onResult(I) {
    if (I.op === 2) {
      this.lastGain = I.status === 0 ? I.value : 0;
      if (I.status === 1) {
        this.env.notice(b.upOk);
        this.stopAuto(true);
      }
      if (this.lastGain > 0) {
        n(this.luck, {
          file: LABELS10.UI,
          name: UI_CHAR_ARCHERY_MOVIE,
          frame: Math.min(10, this.lastGain),
        });
        this.floatGain(this.lastGain);
      } else {
        n(this.luck, { file: LABELS10.UI, name: UI_CHAR_ARCHERY_MOVIE, frame: 1 });
      }
      if (this.auto) {
        if (I.status === 0 && this.panel.open) {
          clearTimeout(this.timer);
          this.timer = setTimeout(() => {
            this.timer = 0;
            if (this.auto && this.panel.open) {
              this.send(0);
            }
          }, VALUE_5002);
        } else {
          this.stopAuto();
        }
      }
      this.render();
    }
  }
};
var LABELS5 = Object.freeze({
  name: "Tên",
  step: "Cấp: ",
  stepUnit: "Cấp",
  bonus: "Sử dụng tăng T.tính nhân vật",
  history: "Xuất xứ",
  arrows: "Tiễn",
  show: "Hiển thị  ngoài",
  use: "Sử dụng cung",
  upgrade: "Nâng cấp",
  skills: "Tiễn thuật ($0/$1)",
  prev: "Trước",
  next: "Sau",
  tip0: "Sau khi nhận cung, không những thuộc tính được cộng thêm, đồng thời tự động phát huy tiễn thuật; ",
  tip1: "Khi chưa có tên, tiễn thuật sẽ phát huy theo xác suất mặc định, đồng thời tiêu hao lượng NL nhất định; ",
  tip2: "Khi đã có tên, tiễn thuật tương ứng sẽ được tăng vô số, ",
  tip3: "Đồng thời không tiêu hao lượng NL bất kỳ",
  tip4: "Sau khi nhận được tên, mở túi kéo vào cung.",
  notArrow: "Vật phẩm này không phải cung tiễn",
  noBook: "Không thể học bí kíp tiễn thuật",
  noArrow: "Vật phẩm không tồn tại.",
  learn0:
    "Muốn kích hoạt Tiễn Thuật $3 trên cung hiện tại không?\nCung của bạn chưa đạt cấp cao nhất",
  learn1:
    "\nSau khi học Tiễn Thuật của Cung cấp thấp, không thể dùng khi nâng lên Cung cấp cao\nSau khi nâng cấp thành Cung cao cấp, Tiễn Thuật cần được kích hoạt lại",
  learn2:
    "\n\nHãy ghép lên cung cấp cao trước rồi mới sử dụng 《Bí kíp Tiễn Thuật》 để kích hoạt khả năng đặc biệt của cung\nNhư vậy sẽ giúp bạn tiết kiệm 《Bí kíp Tiễn Thuật》",
  learnOk: "Bắt đầu học",
  learnLater: "Khoan học",
  grant: "Thử nghiệm",
});
var w = LABELS5;
var PageView2 = class {
  constructor(env) {
    this.env = env;
    this.active = false;
    this.page = 0;
    this.lastId = -1;
    this.picking = 0;
    this.root = h("div", "wp-page wp-bow hidden");
    let root = this.root;
    this.mc = new McNext("");
    root.append(p(this.mc.root, 22, 12), p(h("div", "wp-art wp-bow-slot"), 21, 7));
    this.stamp = p(h("div", "wp-art wp-bow-stamp hidden"), 30, 30);
    root.append(this.stamp);
    this.showCheck = getUseCheck(root, 55, 155, 72, 157, w.show, (a0) =>
      env.store.show(a0 ? 1 : 0),
    );
    let cOrangeElement = buildT(root, 15, 180, "wp-c-orange", w.arrows);
    env.tip.attach(cOrangeElement, () => [
      ["wp-c-orange", w.tip0],
      "\x0a",
      ["wp-c-green", w.tip1],
      "\x0a",
      ["wp-c-purple", w.tip2],
      "\x0a",
      ["wp-c-purple", w.tip3],
      "\x0a",
      ["wp-c-sky", w.tip4],
    ]);
    this.quiver = document.createElement("img");
    this.quiver.alt = "";
    this.quiver.draggable = false;
    this.quiver.className = "wp-quiver";
    root.append(this.quiver);
    this.arrowBox = p(h("div", "wp-arrow-box"), 122, 193, 39, 78);
    this.arrowSlots = [1, 2].map((picking) => {
      let node = p(
        getCharTab("wp-arrow-slot", "", () => this.clickArrow(picking)),
        0,
        (picking - 1) * 40,
      );
      node.addEventListener("dragover", (event) => {
        if (this.draggedItem() !== 0) {
          event.preventDefault();
        }
      });
      node.addEventListener("drop", (event) => {
        event.preventDefault();
        this.dropArrow(picking);
      });
      this.bindArrowTip(node);
      this.arrowBox.append(node);
      return node;
    });
    root.append(this.arrowBox);
    this.picker = p(h("div", "wp-picker hidden"), 163, 193);
    root.append(this.picker);
    this.prev = getPrev(root, 19, 280, false, w.prev, () => this.turn(-1));
    this.pageText = p(h("div", "wp-page-num"), 40, 280, 34, 16);
    root.append(this.pageText);
    this.next = getPrev(root, 77, 280, true, w.next, () => this.turn(1));
    this.upBtn = buildBtn2(root, 100, 277, w.upgrade, () => {
      if (!this.env.readOnly) {
        this.upgrade.show();
      }
    });
    let bowListElement = p(h("div", "wp-bow-list"), 185, 25, 184),
      bowRowElement = h("div", "wp-bow-row");
    bowRowElement.append(h("span", "wp-c-orange wp-bow-key", w.name));
    this.nameText = h("span", "", "");
    bowRowElement.append(this.nameText);
    let bowRowElement2 = h("div", "wp-bow-row");
    bowRowElement2.append(h("span", "wp-c-orange wp-bow-key", w.step));
    this.stepText = h("span", "", "");
    bowRowElement2.append(this.stepText);
    this.attrText = h("div", "wp-c-orange wp-bow-attrs");
    this.historyText = h("div", "wp-bow-history");
    bowListElement.append(
      bowRowElement,
      bowRowElement2,
      h("div", "wp-c-blue50 wp-bow-row", w.bonus),
      this.attrText,
      h("div", "wp-c-orange wp-bow-row wp-bow-history-title", w.history),
      this.historyText,
    );
    root.append(bowListElement);
    this.useCheck = getUseCheck(root, 226, 284, 245, 285, w.use, (a0) => env.store.bowUse(a0));
    this.grantBtn = buildBtn(root, 320, 255, w.grant, () => env.store.bowGrant());
    g(this.grantBtn, true);
    this.skillLabel = buildT(root, 5, 305, "wp-c-orange", "");
    this.skills = p(h("div", "wp-slots"), 39, 324);
    root.append(this.skills);
    this.upgrade = new Upgrade2(env);
  }
  setActive(active) {
    if (this.active !== active) {
      this.active = active;
      g(this.root, !active);
      if (active) {
        this.page = 0;
        this.mc.play();
        this.env.store.requestBow();
        this.render();
      } else {
        this.mc.stop();
        this.closePicker();
        this.upgrade.panel.setOpen(false);
      }
    }
  }
  turn(I) {
    if (this.env.readOnly) {
      return;
    }
    let count = this.env.data.bow.length;
    this.page = Math.max(1, Math.min(count, this.page + I));
    this.closePicker();
    this.render();
  }
  onStore(I, N) {
    if (I === "reset") {
      this.lastId = -1;
    }
    if (I === "bowResult") {
      this.upgrade.onResult(N);
      return;
    }
    if (I === "bow" && N.id !== this.lastId) {
      this.lastId = N.id;
      this.page = 0;
    }
    if (I === "bow" || I === "bag" || I === "attr" || I === "reset") {
      this.render();
    }
    if (I === "reset") {
      this.lastId = -1;
      this.page = 0;
    }
  }
  render() {
    let { store, data } = this.env;
    if (!this.active || !data.ready) {
      return;
    }
    let bow = store.bow,
      id = bow ? bow.id : 0,
      count = data.bow.length;
    if (this.page < 1 || this.page > count) {
      this.page = id > 0 ? id : 1;
    }
    let page = this.page,
      bow2 = data.bowById.get(page),
      a2 = id > 0 && page === id;
    this.mc.show(gongjianPath(page));
    let a3 = id <= 0 ? (page > 1 ? 2 : 1) : page > id ? 2 : 0;
    g(this.stamp, a3 === 0);
    this.stamp.classList.toggle("wp-bow-stamp-2", a3 === 2);
    this.pageText.textContent = page + "/" + count;
    this.prev.disabled = page === 1 || !!this.env.readOnly;
    this.next.disabled = page === count || !!this.env.readOnly;
    this.upBtn.disabled = !(id > 0 && page < count && id !== count) || !!this.env.readOnly;
    this.nameText.textContent = bow2.name;
    this.stepText.textContent = bow2.step + w.stepUnit;
    this.attrText.textContent = St(bow2).join("\x0a");
    this.historyText.textContent = bow2.history || "";
    let flag = !!this.env.readOnly;
    g(this.upBtn, flag);
    this.showCheck.set(!!bow && bow.visible);
    this.showCheck.setEnabled(id > 0 && !flag);
    this.useCheck.set(!!bow && bow.use);
    this.useCheck.setEnabled(id > 0 && !flag);
    g(this.grantBtn, id > 0 || !this.env.gm || flag);
    let slots = bow ? bow.slots : [],
      a6 = slots.some((slot) => slot.item > 0);
    this.quiver.src = getSrc4(page, a6);
    p(this.quiver, 45, a6 ? 190 : 185);
    this.arrowSlots.forEach((arrowSlot, index) => {
      let slot = slots[index],
        ae = !!slot && slot.item > 0;
      arrowSlot.replaceChildren(
        ...(ae ? [buildItem(data.itemIcon(slot.item), { count: slot.count })] : []),
      );
      arrowSlot.disabled = !a2 || flag;
      arrowSlot.dataset.item = ae ? String(slot.item) : "";
      arrowSlot.dataset.count = ae ? String(slot.count) : "";
    });
    let bowSkills = data.bowSkillsOf(page),
      books = bow ? bow.books : [],
      count2 = bowSkills.filter((bowSkill) => books.includes(bowSkill.id)).length;
    this.skillLabel.textContent = w.skills
      .replace("$0", String(count2))
      .replace("$1", String(bowSkills.length));
    let aa = bowSkills.map((bowSkill, index) => {
      let ad = books.includes(bowSkill.id),
        root = buildItem(bowSkill.icon, { gray: !ad });
      root.classList.add("wp-skill");
      p(root, 51 * index - 7 + (index > 2 ? 1 : 0), -2);
      let af = this.env.skills ? this.env.skills() : null;
      if (af && af.bindTip) {
        af.bindTip(root, () => ({
          skill: { id: bowSkill.id, isLearn: ad ? 1 : 0, level: 1, isGongJian: 1 },
        }));
      } else {
        this.env.tip.attach(root, () => [["wp-c-orange", bowSkill.name], "\x0a", bowSkill.des]);
      }
      if (!ad && a2 && !flag) {
        root.classList.add("wp-click");
        root.addEventListener("click", () => this.learn(bowSkill));
      }
      return root;
    });
    this.skills.replaceChildren(...aa);
    if (this.picking) {
      this.renderPicker();
    }
    this.upgrade.render();
    this.env.tip.hideIfDetached();
  }
  clickArrow(picking) {
    let { store } = this.env,
      bow = store.bow;
    if (!bow || bow.id <= 0 || this.page !== bow.id) {
      return;
    }
    let slot = bow.slots[picking - 1];
    if (slot && slot.item > 0) {
      this.closePicker();
      store.bowUninstall(picking);
      return;
    }
    if (this.picking === picking) {
      this.closePicker();
      return;
    }
    this.picking = picking;
    if (!this.renderPicker()) {
      this.closePicker();
      this.env.notice(w.noArrow, 1);
    }
  }
  bindArrowTip(node) {
    i(
      node,
      () => {
        let id = Number(node.dataset.item || 0);
        return id > 0 ? { id: id, count: Number(node.dataset.count || 1) } : null;
      },
      () => (this.env.items ? this.env.items() : null),
    );
  }
  draggedItem() {
    let I = this.env.items ? this.env.items() : null,
      from = I && I.drag ? I.drag.from : 0,
      slot = from && I.store && I.store.slots ? I.store.slots.get(from) : null;
    return slot ? slot.id : 0;
  }
  dropArrow(picking) {
    let id = this.draggedItem(),
      P = this.env.items ? this.env.items() : null;
    if (P && P.drag) {
      P.drag.from = 0;
    }
    let bow = this.env.store.bow;
    if (!(id === 0 || !bow || bow.id <= 0 || this.page !== bow.id)) {
      if (!this.env.data.arrows.has(id)) {
        this.env.notice(w.notArrow, 1);
        return;
      }
      this.closePicker();
      this.env.store.bowInstall(picking, id);
    }
  }
  renderPicker() {
    let { store, data } = this.env,
      charTabs = [];
    for (let arrow of data.arrows.values()) {
      let T = store.count(arrow.id);
      if (T <= 0) {
        continue;
      }
      let charTab = getCharTab("wp-picker-row", "", () => {
        let picking = this.picking;
        this.closePicker();
        store.bowInstall(picking, arrow.id);
      });
      charTab.append(
        buildItem(arrow.icon, { itemId: arrow.id }),
        h("span", "", arrow.name + "\x20×" + T),
      );
      charTabs.push(charTab);
    }
    this.picker.replaceChildren(...charTabs);
    g(this.picker, charTabs.length === 0);
    return charTabs.length > 0;
  }
  closePicker() {
    this.picking = 0;
    g(this.picker, true);
  }
  useBook(id) {
    let { store, data } = this.env,
      bow = store.bow;
    return bow
      ? bow.id <= 0
        ? (this.env.notice(w.noBook), true)
        : (this.learn({ id: id, bookName: data.itemName(id) }), true)
      : false;
  }
  learn(I) {
    let { store, data } = this.env,
      bow = store.bow;
    if (!(!bow || bow.id <= 0)) {
      if (bow.id >= data.bow.length) {
        store.bowLearn(I.id);
        return;
      }
      this.env.confirm.ask(
        [
          ["wp-c-red", w.learn0.replace("$3", I.bookName || I.name)],
          ["wp-c-blue", w.learn1],
          ["wp-c-green", w.learn2],
        ],
        () => store.bowLearn(I.id),
        { okLabel: w.learnOk, cancelLabel: w.learnLater },
      );
    }
  }
};
export { LABELS4, LABELS5, PageView2 };
