import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { a as j, b as k, c as l, e as buildNoicon } from "../ui-kit/item-icon.js";
import { d as q } from "../ui-kit/item-tooltip-bindings.js";
import { v as t } from "../ui-kit/window-placement.js";
var LABELS = Object.freeze({
  仓库: "Rương đồ",
  坐骑仓库: "Kho thú",
  存钱: "Gửi tiền",
  取钱: "Rút tiền",
  确定: "Đồng ý",
  取消: "Hủy",
  购买: "Mua",
  格数扩展: "Số ô mở rộng",
  扩展符: "Bùa Mở Rương",
  获得途径: "Cách nhận",
  "1.参与线上活动获得": "1. Tham gia hoạt động nhận được ",
  "2.通过商城付费购买": "2. Mua trong cửa hàng",
  "3.击杀野外BOSS获得": "3. Đánh bại BOSS nhận được ",
  "1.击杀野外BOSS获得": "1. Đánh BOSS nhận được",
  "2.参与线上活动获得": "2. Tham gia hoạt động",
  "3.通过商城付费购买": "3. Mua trong cửa hàng",
  激活后您将获得额外30个物品存储格: "Mở rộng xong nhận được 30 ô chứa đồ",
  随身坐骑: "Thú cưỡi",
  查看: "Xem tin",
  取出: "Lấy",
  级: "cấp",
  使用: "Sử dụng",
  佩戴: "Sử dụng",
  移动: "Di chuyển",
  拆分: "Tách",
  销毁: "Hủy bỏ",
  "DepotPanel#整理仓库": "Sắp xếp",
  "DepotPanel#批量存取": "Chọn nhanh",
  "DepotPanel#坐骑仓库": "Thú cưỡi",
  "DepotPanel#存钱": "Gửi tiền",
  "DepotPanel#取钱": "Rút tiền",
  "DepotPanel#仓库中铜钱": "Tiền Đồng",
  "DepotPanel#批量存取按钮可让存取更加简便": "Chọn nhanh giúp thao tác thuận tiện hơn.",
  "AnqiActivation#激活开启": "Mở",
  "SavePanel#0": "Số tiền bạn có: ",
  "SavePanel#1": "Bạn muốn gửi bao nhiêu: ",
  "GetPanel#0": "Số đồng trong rương: ",
  "GetPanel#1": "Bạn muốn lấy bao nhiêu trong túi: ",
  "DepotExpandPanel#激活仓库X需要在背包中有X个“扩展符”": 'Mở rộng kho $0 cần $1 "Bùa Mở Rương"',
  "DepotExpandPanel#请问您是要激活仓库X吗": "Bạn muốn mở rộng kho $0?",
  "RideDepotPanel#坐骑数量": "Số thú cưỡi",
  "RideDepotPanel#物品仓库": "Thủ Khố",
  "RideDepotPanel#随身坐骑列表": "Danh sách thú cưỡi",
  "RideDepotListRender#0": "Vị trí trống",
  "RideDepotListRender#1": "Vị trí mới",
  "RideListPanel#存入": "Bỏ vào",
  "RideDepotExpandPanel#激活槽位X需要X个扩展符": "Mở rộng vị trí $0 cần $1 Bùa Mở Rương",
  "RideDepotExpandPanel#请问您是要激活槽位X吗": "Bạn muốn mở rộng vị trí $0?",
  "RideDepotExpandPanel#激活后您最大可存储X匹坐骑": "Mở rộng xong có thể đặt $0 Thú cưỡi vào",
  "RideSlotExtendPanel#激活槽位X需要X个扩展符": "Mở rộng vị trí $0 cần $1 Bùa Mở Rương",
  "RideSlotExtendPanel#请问您是要激活槽位X吗": "Ngài muốn mở rộng vị trí $0?",
  "RideSlotExtendPanel#激活后您最大可拥有X匹坐骑": "Mở rộng xong có thể có tối đa $0 Thú cưỡi",
});
function a(v, w) {
  return String(v).replace(/\$(\d)/g, (z, A) =>
    w[Number(A)] !== undefined ? String(w[Number(A)]) : z,
  );
}
var PromptView = class {
    constructor(v, w) {
      this.root = j("div", "it-prompt dp-pop " + w + " hidden");
      let promptHeadElement = j("div", "it-prompt-head it-skin");
      this.title = j("span", "it-prompt-title");
      promptHeadElement.appendChild(this.title);
      promptHeadElement.appendChild(k("it-close", "Đóng", "", () => this.hide()));
      this.root.appendChild(promptHeadElement);
      this.body = j("div", "it-prompt-body it-skin");
      this.root.appendChild(this.body);
      v.appendChild(this.root);
      this.visible = false;
    }
    label(v, textContent = "") {
      return this.body.appendChild(j("div", "dp-tf " + v, textContent));
    }
    show() {
      this.visible = true;
      l(this.root, false);
      t(this.root);
    }
    hide() {
      if (this.visible) {
        this.visible = false;
        l(this.root, true);
      }
    }
  },
  CopperView = class extends PromptView {
    constructor(v) {
      super(v, "dp-copper");
      this.total = 0;
      this.onOk = null;
      this.haveLabel = this.label("dp-glow dp-copper-have");
      this.askLabel = this.label("dp-glow dp-copper-ask");
      this.body.appendChild(j("div", "dp-copper-total-bg it-skin"));
      this.body.appendChild(j("div", "dp-copper-icon"));
      this.totalText = this.label("dp-copper-total");
      this.body.appendChild(j("div", "dp-copper-input-bg it-skin"));
      this.input = j("input", "dp-copper-input");
      this.input.type = "text";
      this.input.inputMode = "numeric";
      this.input.maxLength = 12;
      this.body.appendChild(this.input);
      this.body.appendChild(k("it-step it-step-sub dp-copper-sub", "Bớt", "", () => this.step(-1)));
      this.body.appendChild(k("it-step it-step-sum dp-copper-sum", "Thêm", "", () => this.step(1)));
      this.body.appendChild(k("it-btn dp-copper-max", "MAX", "", () => this.set(this.total)));
      this.body.appendChild(k("it-btn2 dp-copper-ok", LABELS["确定"], "", () => this.submit()));
      this.body.appendChild(k("it-btn2 dp-copper-cancel", LABELS["取消"], "", () => this.hide()));
      this.input.addEventListener("input", () => {
        let w = String(this.input.value).replace(/\D/g, "");
        this.set(w === "" ? 0 : Number(w), w === "");
      });
      this.input.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          this.submit();
        } else {
          if (event.key === "Escape") {
            this.hide();
          }
        }
      });
    }
    value() {
      let v = Math.floor(Number(this.input.value));
      return Number.isFinite(v) && v > 0 ? Math.min(v, this.total) : 0;
    }
    set(v, w = false) {
      let total = Math.min(Math.max(0, Math.floor(v)), this.total);
      this.input.value = w ? "" : String(total);
    }
    step(v) {
      this.set(this.value() + v);
    }
    open(v) {
      this.total = Math.max(0, Math.floor(v.total));
      this.onOk = v.onOk;
      this.title.textContent = v.take ? LABELS["取钱"] : LABELS["存钱"];
      this.haveLabel.textContent = v.take ? LABELS["GetPanel#0"] : LABELS["SavePanel#0"];
      this.askLabel.textContent = v.take ? LABELS["GetPanel#1"] : LABELS["SavePanel#1"];
      this.totalText.textContent = String(this.total);
      this.input.value = "0";
      this.show();
      if (typeof this.input.focus == "function") {
        this.input.focus();
        if (typeof this.input.select == "function") {
          this.input.select();
        }
      }
    }
    submit() {
      if (!this.visible) {
        return;
      }
      let v = this.value(),
        onOk = this.onOk;
      this.hide();
      if (onOk) {
        onOk(v);
      }
    }
    hide() {
      this.onOk = null;
      super.hide();
      if (typeof this.input.blur == "function") {
        this.input.blur();
      }
    }
  },
  ITEM_ID_1013 = 1013;
function y(v) {
  let itemName = v.def ? v.def.name : LABELS["扩展符"],
    ride = v.ride || v.itemId === ITEM_ID_1013;
  if (v.ride) {
    let A = v.slot ? "RideSlotExtendPanel" : "RideDepotExpandPanel";
    return {
      need: a(LABELS[A + "#激活槽位X需要X个扩展符"], [v.index, v.need]),
      ask: a(LABELS[A + "#请问您是要激活槽位X吗"], [v.index]),
      note: a(
        LABELS[
          v.slot
            ? "RideSlotExtendPanel#激活后您最大可拥有X匹坐骑"
            : "RideDepotExpandPanel#激活后您最大可存储X匹坐骑"
        ],
        [v.index],
      ),
      itemName: LABELS["扩展符"],
      ways: [
        LABELS["1.击杀野外BOSS获得"],
        LABELS["2.参与线上活动获得"],
        LABELS["3.通过商城付费购买"],
      ],
      plain: ride,
    };
  }
  return {
    need: a(LABELS["DepotExpandPanel#激活仓库X需要在背包中有X个“扩展符”"], [
      v.index,
      v.need,
      itemName,
    ]),
    ask: a(LABELS["DepotExpandPanel#请问您是要激活仓库X吗"], [v.index]),
    note: LABELS["激活后您将获得额外30个物品存储格"],
    itemName: itemName,
    ways: [
      LABELS["1.参与线上活动获得"],
      LABELS["2.通过商城付费购买"],
      LABELS["3.击杀野外BOSS获得"],
    ],
    plain: ride,
  };
}
var PromptWideView = class extends PromptView {
  constructor(v, w) {
    super(v, "it-prompt-wide dp-expand");
    this.itemId = 0;
    this.onOk = null;
    this.title.textContent = LABELS["格数扩展"];
    this.need = this.label("dp-glow dp-expand-need");
    this.itemName = this.label("dp-glow dp-expand-item");
    this.label("dp-glow dp-expand-ways", LABELS["获得途径"]);
    this.body.appendChild(j("div", "dp-expand-slot"));
    this.icon = j("div", "dp-expand-icon");
    this.count = j("span", "it-count");
    this.icon.appendChild(this.count);
    this.body.appendChild(this.icon);
    q(this.icon, () => (this.itemId > 0 ? { id: this.itemId } : null));
    this.way1 = this.label("dp-glow dp-expand-way dp-expand-way1");
    this.way2 = this.label("dp-glow dp-expand-way dp-expand-way2");
    this.way3 = this.label("dp-glow dp-expand-way dp-expand-way3");
    this.body.appendChild(
      k("it-btn dp-expand-buy", LABELS["购买"], "", () => w.onBuy(this.itemId)),
    );
    this.ask = this.label("dp-glow dp-expand-ask");
    this.note = this.label("dp-glow dp-expand-note");
    this.okBtn = k("it-btn2 dp-expand-ok", LABELS["确定"], "", () => this.submit());
    this.body.appendChild(this.okBtn);
    this.body.appendChild(k("it-btn2 dp-expand-cancel", LABELS["取消"], "", () => this.hide()));
  }
  open(v) {
    let w = v.have >= v.need,
      z = y(v);
    this.itemId = v.itemId;
    this.onOk = v.onOk;
    this.root.classList.toggle("dp-expand-ride", v.ride);
    let plain = z.plain;
    this.root.classList.toggle("dp-expand-super", !plain);
    this.need.textContent = z.need;
    this.ask.textContent = z.ask;
    this.note.textContent = z.note;
    this.itemName.textContent = z.itemName;
    this.way1.textContent = z.ways[0];
    this.way2.textContent = z.ways[1];
    this.way3.textContent = z.ways[2];
    l(this.way3, !plain);
    this.need.classList.toggle("dp-bad", !w);
    this.icon.classList.toggle("dp-gray", !w);
    this.okBtn.disabled = !w;
    buildNoicon(this.icon, v.def ? iconPath(v.def.icon) : "");
    this.count.textContent = v.have > 1 ? String(v.have) : "";
    this.show();
  }
  submit() {
    if (!this.visible || this.okBtn.disabled) {
      return;
    }
    let onOk = this.onOk;
    this.hide();
    if (onOk) {
      onOk();
    }
  }
  hide() {
    this.onOk = null;
    super.hide();
  }
};
export { LABELS as a, CopperView as b, y as c, PromptWideView as d };
