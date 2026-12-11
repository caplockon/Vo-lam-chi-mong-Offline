import "./2-contribute.js";
import { F as buildNut, ba as getHead } from "../../ui-kit/mobile-window.js";
import { D as NUMBERS, W as getPlaceholder, X as a8 } from "../guild-window.js";
import { d as iconPath } from "../guild-art.js";
import { d as aj } from "../../ui-kit/item-tooltip-bindings.js";
import { buildT, w } from "./1-build-che.js";
import { V, VALUE_6, Z, buildI2, buildT2, getAmount } from "./2-contribute.js";
var record = null;
function buildSl(count) {
  if (!record) {
    let slElement = V("pop-sl", 398, 215, 444, 278),
      record2 = { max: 1, xong: null, kq: null },
      win = Z({
        x: slElement.x,
        y: slElement.y,
        w: slElement.w,
        h: slElement.h,
        nen: "pop-sl",
        tieuDe: "Số lượng",
        tieuDeW: 268,
        dong: { x: 801, y: 185 },
        modal: true,
        onDong: () => {
          let xong = record2.xong;
          record2.xong = null;
          if (xong) {
            xong(record2.kq);
          }
        },
      }),
      vao = win.el;
    buildI2(vao, "nen-sl", 414, 269, 410, 119);
    buildT(vao, "Nhập số lượng vật phẩm muốn đặt", "mcb-goi-y mcb-giua", 424, 293, 390, 25);
    let amount = getAmount(vao, 483, 338, 132, 39, () => record2.max),
      au = (max) => {
        amount.value = String(Math.min(record2.max, Math.max(1, max)));
      },
      av = () => Number(amount.value) || 1;
    buildNut({
      kieu: "tru",
      x: 428,
      y: 338,
      w: 45,
      h: 39,
      khe: { x: 24 },
      vao: vao,
      onBam: () => au(av() - 1),
    });
    buildNut({
      kieu: "cong",
      x: 625,
      y: 338,
      w: 45,
      h: 39,
      khe: { x: 24 },
      vao: vao,
      onBam: () => au(av() + 1),
    });
    buildNut({
      kieu: "nho",
      chu: "MAX",
      x: 680,
      y: 338,
      w: 130,
      h: 40,
      khe: { x: 10 },
      vao: vao,
      onBam: () => au(record2.max),
    });
    buildNut({
      kieu: "to",
      chu: getPlaceholder("确定贡献"),
      x: 414,
      y: 408,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => {
        let aw = av();
        if (aw >= 1 && aw <= record2.max) {
          record2.kq = aw;
          win.dong();
        }
      },
    });
    buildNut({
      kieu: "to",
      chu: getPlaceholder("取消"),
      x: 624,
      y: 408,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => win.dong(),
    });
    record = { st: record2, win: win, o: amount };
  }
  return new Promise((resolve) => {
    let { st: ax, win, o: az } = record;
    ax.max = Math.max(1, count);
    ax.kq = null;
    ax.xong = resolve;
    az.value = String(ax.max);
    win.hien();
  });
}
var Token = class {
  constructor(env) {
    this.env = env;
    this.stacks = [];
    this.picking = false;
    let lenhElement = V("pop-lenh", 399, 149, 444, 339),
      win = Z({
        x: lenhElement.x,
        y: lenhElement.y,
        w: lenhElement.w,
        h: lenhElement.h,
        nen: "pop-lenh",
        tieuDe: getPlaceholder("帮贡"),
        tieuDeW: 250,
        dong: { x: 800, y: 113 },
        onDong: () => this.onClose(),
      });
    this.win = win;
    this.p = w(win, { onClose: () => this.onClose() });
    let vao = win.el;
    buildT2(
      vao,
      a8("Party_contribute_tokenPanel#请放入您希望贡献到帮贡仓库中的令牌"),
      "mcb-goi-y mcb-giua",
      418,
      193,
      405,
      77,
    );
    buildI2(vao, "dai-lenh", 418.5, 290, 404, 83);
    this.slots = [0, 1, 2, 3, 4, 5].map((item) => {
      let head = getHead({
        x: 428.8 + 65.1 * item,
        y: 302.7,
        co: 60,
        onBam: () => this.remove(item),
      });
      vao.append(head.el);
      return head;
    });
    buildNut({
      kieu: "to",
      chu: getPlaceholder("放入令牌"),
      x: 415.5,
      y: 403,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => this.startPick(),
    });
    this.ok = buildNut({
      kieu: "to",
      chu: getPlaceholder("确定贡献"),
      x: 625.5,
      y: 403,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => this.submit(),
    });
    this.pickOwner = "guild-token";
    this.pickBag = (ar) => (this.picking && this.p.visible ? this.put(ar) : false);
    this.render();
  }
  onClose() {
    this.stopPick();
    this.stacks = [];
    this.render();
  }
  show() {
    this.openBag();
    this.p.open();
  }
  openBag() {
    let items = this.env.game.items;
    if (items && items.bag && typeof items.bag.open == "function") {
      items.bag.open();
    }
  }
  startPick() {
    let items = this.env.game.items;
    if (!(!items || !items.picker)) {
      this.openBag();
      if (!this.picking) {
        this.picking = true;
        items.picker.acquire(this.pickOwner, this.pickBag, () => this.losePick());
        this.env.ui.classList.add("gd-pick-token");
      }
    }
  }
  losePick() {
    this.picking = false;
    this.env.ui.classList.remove("gd-pick-token");
  }
  stopPick() {
    let items = this.env.game.items;
    if (items && items.picker) {
      items.picker.release(this.pickOwner);
    }
    this.picking = false;
    this.env.ui.classList.remove("gd-pick-token");
  }
  put(slot) {
    let env = this.env,
      slot2 = env.game.items.store.slots.get(slot);
    if (slot2) {
      if (this.stacks.length >= VALUE_6) {
        env.say(getPlaceholder("Banghui_BangqiBanggongPanelMediator#同时最多贡献6组令牌"));
      } else {
        if (NUMBERS.includes(slot2.id)) {
          if (!this.stacks.some((stack) => stack.slot === slot)) {
            buildSl(slot2.count).then((result) => {
              if (
                result &&
                this.p.visible &&
                this.stacks.length < VALUE_6 &&
                !this.stacks.some((stack) => stack.slot === slot)
              ) {
                this.stacks.push({ slot: slot, id: slot2.id, count: result });
                this.render();
              }
              if (this.p.visible) {
                this.p.open();
              }
            });
          }
        } else {
          env.say("Không phải lệnh bài, không thể cống hiến");
        }
      }
    }
    return true;
  }
  remove(an) {
    if (this.stacks[an]) {
      this.stacks.splice(an, 1);
      this.render();
    }
  }
  render() {
    this.slots.forEach((slot, index) => {
      let stack = this.stacks[index];
      slot.datDo(
        stack ? { hinh: iconPath(this.env.actions.itemIconOf(stack.id)), so: stack.count } : {},
      );
      if (stack) {
        aj(slot.el, () => ({ id: stack.id, count: stack.count }));
      }
    });
    this.ok.datTat(this.stacks.length === 0);
  }
  submit() {
    if (this.stacks.length === 0) {
      return;
    }
    let map = new Map();
    for (let stack of this.stacks) {
      map.set(stack.id, (map.get(stack.id) || 0) + stack.count);
    }
    this.env.actions.donateTokens(
      [...map.entries()].map(([item, count]) => ({ item: item, count: count })),
    );
    this.p.close();
  }
};
export { Token };
