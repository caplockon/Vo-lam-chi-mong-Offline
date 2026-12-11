import { a as e, b as h, d as i } from "../ui-kit/dom-helpers.js";
import { a as LABELS4 } from "../ui-kit/text-format.js";
import { a as p } from "../ui-kit/art-button.js";
import { j as r, k } from "../ui-kit/art-loader.js";
import { B as t, t as getSrc } from "../ui-kit/art-cache.js";
var LABELS = Object.freeze({
    战魂: "Chiến hồn",
    武器: "Vũ khí",
    骑兵: "Kỵ",
    衣服: "Áo",
    护手: "Tay",
    护腰: "Đai",
    靴子: "Giày",
    头饰: "Nón",
    项链: "Liên",
    戒指: "Nhẫn",
    手镯: "Trạc",
    腰坠: "Bội",
    披风: "Bào",
    前往战魂: "Chiến Hồn",
    战魂属性加成: "Thuộc tính chiến hồn",
    战魂袋: "Túi chiến hồn",
    "放入要升级的【战魂】，点击【一键吞噬】将吞噬掉比该战魂等级低或同等级，且未【锁定】的战魂。":
      "Bỏ [Chiến hồn] cần thăng cấp vào, nhấn [Thôn tính hết] sẽ thôn tính các chiến hồn cấp thấp hơn hoặc bằng và chiến hồn [Chưa khóa].",
    一键吞噬: "Thôn tính hết",
    "攻击:": "Tấn công:",
    "防御:": "Phòng Thủ:",
    "生命:": "Sinh lực:",
    "内力:": "Nội lực:",
    体力: "TL",
    "暴击:": "Bạo kích: ",
    "闪避:": "Né: ",
    暴击伤害减免比例: "Tỷ lệ giảm sát thương bạo kích",
    暗器伤害减免比例: "Giảm ST Ám Khí",
    抵抗对方暗器几率: "Kháng Ám Khí",
    抵抗对方弓箭几率: "Kháng Cung Tiễn",
    抵抗对方丹田几率: "Tỷ lệ kháng Đan Điền đối phương",
    需要1阶装备才可以开启: "Cần trang bị cấp 1 mới có thể mở ",
    需要2阶装备才可以开启: "Cần trang bị cấp 2 mới có thể mở ",
    需要3阶装备才可以开启: "Cần trang bị cấp 3 mới có thể mở ",
    需要4阶装备才可以开启: "Cần trang bị cấp 4 mới có thể mở ",
    需要5阶装备才可以开启: "Cần trang bị cấp 5 mới có thể mở ",
    需要6阶装备才可以开启: "Cần trang bị cấp 6 mới có thể mở ",
    需要7阶装备才可以开启: "Cần trang bị cấp 7 mới có thể mở ",
    需要8阶装备才可以开启: "Cần trang bị cấp 8 mới có thể mở ",
    温馨提示: "Nhắc nhở",
    "装备的阶层数直接影响着装备可镶嵌的战魂数量，装备阶层数越高，可镶嵌的战魂越多。":
      "Cấp của trang bị tương ứng với số lượng [Chiến<br>Hồn] tối đa có thể khảm vào trang bị.",
    "镶嵌后的装备，将变为绑定，如果兑换、丢弃、卖出，随之镶嵌的战魂也将消失，请慎重操作。":
      "Trang bị sau khi khảm [Chiến Hồn] sẽ bị khóa.Nếu<br>đổi, hủy, hay bán trang bị, [Chiến Hồn] sẽ bị mất.",
    下次不弹出本提示: "Không hiển thị nhắc nhở này",
    "镶嵌战魂后，该装备将被绑定！确定要镶嵌吗？": "Sau khi khảm, trang bị sẽ bị khóa, tiếp tục?",
    确定: "Đồng ý",
    取消: "Hủy",
    将吞噬: "Mang thôn tính ",
    获得: "Nhận được ",
    经验: "Exp",
    锁定: "Khóa",
    解锁: "Mở khóa",
    攻击: "Công",
    防御: "Phòng",
    暴击: "Bạo",
    闪避: "Né",
    生命值上限: "Sinh lực",
    体力值上限: "Thể lực",
    内力上限: "Nội lực",
    爆击免伤比例: "Tỷ lệ miễn sát thương bạo kích",
    抵抗暗器几率比例: "Tỷ lệ kháng cung tên ám khí",
    暗器免伤比例: "Tỷ lệ miễn sát thương ám khí",
    抵抗弓箭比例: "Tỷ lệ kháng cung tên",
    抵抗丹田比例: "Tỷ lệ kháng Đan Điền",
    价格: "Giá",
    一键战魂: "Tự động",
    "只有VIP玩家才可以使用，自动战魂":
      "Chỉ có người chơi VIP mới có thể dùng, tự chiến hồn và tự  bán chiến hồn từ phẩm chất trắng trở xuống",
    乾坤一掷战魂: "Chiêu Hồn",
    "使用200元宝进行战魂抽取，可直接抽取紫色战魂，并有较大几率获稀有的橙色战魂":
      "Sử dụng 200 tpoint có thể rút được Chiến Hồn Tím và Chiến Hồn Cam quý hiếm",
    橙色战魂: "Chiến Hồn",
    只能使用橙魂卡获得战魂: "Sử dụng Thẻ Chiến Hồn Cam nhận được Chiến Hồn Cam",
    一键拾取: "Nhặt hết",
    将灰色以上的所有战魂回收到包裹中: "Thu hồi tất cả các chiến hồn xám trở lên về túi",
    一键卖出: "Bán hết",
    "卖出所有【厄运】": "Bán tất cả [Ách Vận]",
    战魂宝石: "Chiến Hồn Thạch",
    兑换: "Đổi",
    借力用力: "Mượn Lực",
    战魂规则: "Quy tắc",
    战魂兑换: "Cửa hàng",
    卖出: "Bán",
    拾取: "Nhận",
    "选中后单击头像时将扣除道具不额外扣除铜币。借力用力时，不支持一键战魂使用":
      "Sau khi chọn, khi nhấp vào NPC sẽ khấu trừ đạo cụ, không khấu trừ thêm Đồng.<br>Khi [Mượn Lực] không thể sử dụng [Chiến hồn hết].",
    所需费用: "Phí cần",
    当前积分: "Tích điểm",
    游戏铜钱: "Đồng",
    "战魂宝石:": "Chiến Hồn Thạch:",
    你获得了: "Nhận được ",
    并遇到了: " và gặp được ",
    获得了: "Nhận được ",
    铜币: " đồng",
    "使用乾坤一掷，需要消耗200元宝，是否继续？":
      "Cần 200 tpoint để dùng chức năng Vip chiêu mộ Chiến Hồn ? ",
    获取战魂: "Nhận chiến hồn",
    "点击战魂NPC后，会随机出现一个战魂在界面上方":
      "Nhấp NPC chiến hồn ngẫu nhiên xuất hiện 1 chiến hồn trên giao<br>diện, nhấn vào lần nữa chiến hồn lại ngẫu nhiên thêm 1 chiến hồn.<br>Tối đa 20 chiến hồn. Chiến hồn cần tốn đồng, khi xong sẽ nhận<br>được chiến hồn tương ứng, mỗi chiến hồn đều có thuộc tín",
    战魂分类: "Phân loại chiến hồn",
    "战魂分为灰、白、蓝、绿、紫、橙6种，灰色为厄运最差，只能卖出，橙色为最好。":
      "Chiến hồn phân thành 6 loại: Xám, trắng, lam, lục, tím, cam, màu<br>xám kém nhất, chỉ có thể bán màu cam là tốt nhất.",
    战魂吞噬: "Thôn tính chiến hồn",
    "战魂也可以通过升级来获得更高的属性加成，升级方式是通过战魂的吞噬累积经验来完成":
      "Chiến hồn nhận được thuộc tính cao hơn thông qua thăng cấp, cách<br>thăng cấp là thông qua chiếm tích lũy kinh nghiệm của chiến hồn,<br>quy tắc là chiến hồn phẩm chất cao sẽ thôn tính chiến hồn phẩm<br>chất thấp hoặc ngang nhưng cấp thấp hơn.",
    兑换宝石: "Đổi Bảo thạch",
    兑换战魂: "Đổi Chiến Hồn",
    "点击兑换按钮，则可将对应的战魂转换为战魂宝石":
      "Nhấp đổi, Chiến Cam tương ứng sẽ chuyển hóa thành Chiến Hồn Thạch",
    战魂宝石可以兑换各种稀有战魂: "Đá Chiến Hồn có thể đổi các loại Chiến Hồn Cam",
    每个战魂可以兑换战魂宝石2颗: "Chiến Hồn Cam có thể đổi 1 Chiến Hồn Thạch",
    战魂宝石数量: "Số lượng Chiến Hồn Thạch",
    "战魂宝石数量：": "Số lượng Chiến Hồn Thạch :",
    "点击兑换按钮，可以使用战魂宝石兑换对应的战魂。":
      "Nhấp nút đổi Chiến Hồn, có thể sử dụng Chiến Hồn Thạch đổi Chiến hồn tương ứng.",
    "兑换战魂，需要2颗战魂宝石。": "Đổi Chiến Hồn, cần 2 viên Chiến Hồn Thạch.",
  }),
  PACKET = Object.freeze({
    Bag: 2780,
    BagItem: 2781,
    BagRemove: 2782,
    InlayInfo: 2783,
    InlayResult: 2784,
    MoveResult: 2785,
    RemoveResult: 2786,
    Panel: 2800,
    Pick: 2801,
    Sell: 2802,
    NewGem: 2803,
    PointCopper: 2804,
    ShopList: 2805,
    GemToStone: 2806,
    StoneToGem: 2807,
  }),
  PACKET2 = Object.freeze({
    DevourAll: 2790,
    Lock: 2791,
    InlayOpen: 2792,
    Inlay: 2793,
    InlayMove: 2794,
    InlayRemove: 2795,
    PanelOpen: 2810,
    Pick: 2811,
    Sell: 2812,
    Click: 2813,
    Auto: 2814,
    ExchangePoint: 2815,
    ChieuHon: 2816,
    OrangeCard: 2817,
    ShopList: 2818,
    GemToStone: 2819,
    StoneToGem: 2820,
  }),
  VALUE_7 = 7,
  VALUE_600 = 600,
  VALUE_619 = 619,
  slot = 620,
  VALUE_20 = 20,
  VALUE_8 = 8;
function readRecord(reader) {
  return {
    name: reader.str(),
    level: reader.u8(),
    quality: reader.u8(),
    id: reader.i32(),
    cur: reader.i32(),
    max: reader.i32(),
    devour: reader.i32(),
    locked: reader.u8() === 1,
    bind: reader.u8() === 1,
    desc: reader.str(),
  };
}
function readRecord2(reader) {
  reader.i32();
  let slot = reader.i16();
  reader.i16();
  reader.i16();
  return { ...readRecord(reader), slot: slot };
}
function readRecord3(reader) {
  reader.u8();
  let record = {
    roleId: reader.i32(),
    equip: reader.u8(),
    holes: reader.u8(),
    gems: [],
    points: 0,
    stats: [],
  };
  if (record.holes === 0) {
    return record;
  }
  let a0 = reader.u8();
  if (a0 === 0) {
    return record;
  }
  for (let index = 0; index < a0 && !reader.bad; index++) {
    let record2 = readRecord(reader);
    record2.hole = reader.u8();
    record.gems.push(record2);
  }
  record.points = reader.i32();
  for (let index = 0; index < 12; index++) {
    record.stats.push(reader.i32());
  }
  return record;
}
function readRecord4(reader) {
  let tid = reader.i32(),
    id = reader.i32();
  reader.i32();
  return {
    tid: tid,
    id: id,
    name: reader.str(),
    level: reader.u8(),
    quality: reader.u8(),
    desc: reader.str(),
    price: reader.i32(),
    cur: -1,
    max: 0,
    devour: 0,
    locked: false,
    bind: false,
  };
}
function readRecord5(reader) {
  return {
    id: reader.i32(),
    name: reader.str(),
    level: reader.i32(),
    count: reader.i32(),
    quality: reader.u8(),
    desc: reader.str(),
    price: reader.i32(),
    cur: -1,
    max: 0,
    devour: 0,
    locked: false,
    bind: false,
  };
}
var PROGRAM526_SKIN_UI_TSE = "program526/skin/ui.tse",
  NUMBERS = [15, 350],
  VALUE_45 = 45,
  VALUE_40 = 40,
  NUMBERS2 = [133, 220, 282, 282, 220, 133, 71, 71],
  NUMBERS3 = [23, 23, 85, 172, 234, 234, 172, 85],
  VALUE_5 = 5,
  VALUE_60 = 60,
  VALUE_202 = 20,
  VALUE_10 = 10,
  set = new Set([25, 31, 32, 33, 34]),
  LABELS2 = [
    "武器",
    "骑兵",
    "衣服",
    "护手",
    "护腰",
    "靴子",
    "头饰",
    "项链",
    "戒指",
    "手镯",
    "腰坠",
    "披风",
  ],
  M = [null, "#74746f", "#ffffff", "#4083dd", "#2dc872", "#f333df", "#fdf524"],
  D = [
    null,
    LABELS4.HUISE,
    LABELS4.WHITE,
    LABELS4.BLUE,
    LABELS4.GREEN,
    LABELS4.PURPLE,
    LABELS4.YELLOW,
  ],
  LABELS3 = {
    1: "攻击",
    2: "防御",
    3: "暴击",
    4: "闪避",
    5: "生命值上限",
    6: "体力值上限",
    7: "内力上限",
    25: "爆击免伤比例",
    31: "抵抗暗器几率比例",
    32: "暗器免伤比例",
    33: "抵抗弓箭比例",
    34: "抵抗丹田比例",
  };
function S(gem, price = -1) {
  let lines = [[{ t: gem.name + " Lv." + gem.level, c: D[gem.quality] || LABELS4.WHITE }]];
  if (gem.cur !== -1) {
    lines.push([{ t: gem.cur + "/" + gem.max, c: LABELS4.WHITE }]);
  }
  if (gem.desc) {
    let [first, second] = gem.desc.split(","),
      a3 = set.has(Number(first)),
      second2 = a3 ? Number(second) / 100 : second;
    lines.push([
      { t: (LABELS[LABELS3[first]] || "") + "  +" + second2 + (a3 ? "%" : ""), c: LABELS4.GREEN },
    ]);
  }
  if (price !== -1) {
    lines.push([{ t: LABELS["价格"] + "\x20" + price, c: LABELS4.WHITE }]);
  }
  return { lines: lines, leading: 0 };
}
function buildFace(holeGem, Z = {}) {
  let a0 = e("div", Z.old ? "ch-face ch-face-old" : "ch-face");
  a0.style.backgroundImage =
    'url("' + getSrc(PROGRAM526_SKIN_UI_TSE, "ui.zhanhun.moren.mc") + "\x22)";
  let luck = e("div", "ch-mc");
  k(luck, "res/data/mc/zhanhun/" + holeGem.id + ".swf", 0).then((result) => {
    if (r(result)) {
      a0.style.backgroundImage = "none";
    }
  });
  a0.appendChild(luck);
  if (holeGem.locked) {
    a0.appendChild(e("div", "ch-lockmark"));
  }
  let nameElement = e("div", "ch-name");
  nameElement.style.color = M[holeGem.quality] || "#ffffff";
  nameElement.appendChild(e("div", "", holeGem.name));
  if (Z.lv !== false) {
    nameElement.appendChild(e("div", "", "Lv." + holeGem.level));
  }
  a0.appendChild(nameElement);
  return a0;
}
var PageView = class {
  constructor(hooks) {
    this.hooks = hooks;
    this.drag = null;
    this.equip = 1;
    this.holeGems = new Array(VALUE_8 + 1).fill(null);
    this.open = 0;
    this.bag = new Map();
    let root = e("div", "ch-page hidden" + (hooks.readOnly ? " is-readonly" : ""));
    this.root = root;
    root.appendChild(e("div", "ch-bg"));
    this.point = e("div", "ch-point");
    root.appendChild(this.point);
    this.equipButtons = LABELS2.map((item, index) => {
      let eqElement = h("ch-eq", LABELS[item], "", () => {
        this.setEquip(index + 1);
        hooks.onEquip(index + 1);
      });
      eqElement.style.left = NUMBERS[index < 6 ? 0 : 1] + "px";
      eqElement.style.top = VALUE_45 + (index % 6) * VALUE_40 + "px";
      root.appendChild(eqElement);
      return eqElement;
    });
    this.goButton = h(
      "chp-btn chp-second ch-go",
      LABELS["前往战魂"],
      "",
      () => hooks.onGo && hooks.onGo(),
    );
    t(this.goButton, "secondButton", { fit: false });
    this.goButton.disabled = !!hooks.readOnly;
    root.appendChild(this.goButton);
    this.desc = e("div", "ch-desc");
    root.appendChild(this.desc);
    this.holes = [];
    for (let index = 1; index <= VALUE_8; index++) {
      let upgrade = e("div", "ch-hole");
      upgrade.style.left = NUMBERS2[index - 1] + "px";
      upgrade.style.top = NUMBERS3[index - 1] + "px";
      root.appendChild(upgrade);
      this.holes.push(upgrade);
      if (!hooks.readOnly) {
        hooks.lockTip.attach(upgrade, "follow", () =>
          index > this.open && !this.holeGems[index]
            ? {
                lines: [[{ t: LABELS["需要" + index + "阶装备才可以开启"], c: LABELS4.WHITE }]],
                leading: 0,
              }
            : null,
        );
        this.dropTarget(upgrade, () => hooks.onHoleDrop && hooks.onHoleDrop(index, this.drag));
      }
    }
    this.cells = [];
    this.upgrade = null;
    if (hooks.bagBody) {
      this.buildBag(hooks.bagBody);
    }
    this.setEquip(1);
    this.setInfo(null);
  }
  buildBag(bagBody) {
    bagBody.append(e("div", "ch-bag-box"), e("div", "ch-swallow"));
    for (let index = 0; index < VALUE_20; index++) {
      let upgrade = e("div", "ch-cell");
      upgrade.style.left = VALUE_202 + (index % VALUE_5) * VALUE_60 + "px";
      upgrade.style.top = VALUE_10 + Math.floor(index / VALUE_5) * VALUE_60 + "px";
      bagBody.appendChild(upgrade);
      this.cells.push(upgrade);
      this.bagSlot(upgrade, VALUE_600 + index);
    }
    this.upgrade = e("div", "ch-cell ch-upgrade");
    bagBody.appendChild(this.upgrade);
    this.bagSlot(this.upgrade, slot);
    bagBody.appendChild(
      e(
        "div",
        "ch-swallow-tip",
        LABELS[
          "放入要升级的【战魂】，点击【一键吞噬】将吞噬掉比该战魂等级低或同等级，且未【锁定】的战魂。"
        ],
      ),
    );
    let goButton = h(
      "chp-btn chp-small ch-swallow-btn",
      LABELS["一键吞噬"],
      "",
      () => this.hooks.onDevourAll && this.hooks.onDevourAll(),
    );
    t(goButton, "smallButton", { fit: false });
    bagBody.appendChild(goButton);
  }
  dropTarget(upgrade, Z) {
    upgrade.addEventListener("dragover", (event) => {
      if (this.drag) {
        event.preventDefault();
      }
    });
    upgrade.addEventListener("drop", (event) => {
      event.preventDefault();
      if (this.drag) {
        Z();
      }
      this.drag = null;
    });
  }
  dragSource(node, drag) {
    node.draggable = true;
    node.addEventListener("dragstart", (event) => {
      this.drag = drag;
      this.hooks.gemTip.hide();
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "vlcm-chienhon:" + drag.kind + ":" + drag.at);
      }
    });
    node.addEventListener("dragend", () => {
      this.drag = null;
    });
  }
  bagSlot(upgrade, slot) {
    this.dropTarget(upgrade, () => this.hooks.onBagDrop && this.hooks.onBagDrop(slot, this.drag));
    upgrade.addEventListener("click", (event) => {
      if (this.bag.has(slot) && this.hooks.onBagMenu) {
        this.hooks.onBagMenu(slot, event);
      }
    });
    upgrade.addEventListener("dblclick", () => {
      if (this.bag.has(slot) && this.hooks.onBagDouble) {
        this.hooks.onBagDouble(slot);
      }
    });
    p(upgrade);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  setEquip(equip) {
    this.equip = equip;
    this.equipButtons.forEach((equipButton, index) =>
      equipButton.classList.toggle("is-down", index + 1 === equip),
    );
  }
  setInfo(info) {
    let gems = info ? info.gems : [];
    this.open = info ? info.holes : 0;
    if (info) {
      this.setEquip(info.equip);
    }
    this.holeGems.fill(null);
    this.holes.forEach((hole, index) => {
      hole.textContent = "";
      let index2 = index + 1,
        holeGem = gems.find((gem) => gem.hole === index2) || null;
      this.holeGems[index2] = holeGem;
      if (index2 > this.open) {
        hole.appendChild(e("div", "ch-lock"));
      }
      if (holeGem) {
        let node = buildFace(holeGem, { old: true });
        this.hooks.gemTip.attach(node, "follow", () => S(holeGem));
        if (!this.hooks.readOnly) {
          this.dragSource(node, { kind: "hole", at: index2 });
          node.addEventListener(
            "click",
            () => this.hooks.onHoleClick && this.hooks.onHoleClick(index2),
          );
          p(node);
        }
        hole.appendChild(node);
      }
    });
    let a0 = !!info && gems.length > 0 && info.stats.length === 12;
    this.point.textContent = a0 ? String(info.points) : "";
    this.desc.textContent = a0 ? U(info.stats) : "";
    i(this.point, !a0);
    i(this.desc, !a0);
  }
  setBag(bag) {
    this.bag = bag;
    let Z = (upgrade, slot) => {
      upgrade.textContent = "";
      let holeGem = bag.get(slot);
      if (!holeGem) {
        return;
      }
      let node = buildFace(holeGem, { old: true });
      this.hooks.gemTip.attach(node, "follow", () => S(holeGem));
      this.dragSource(node, { kind: "bag", at: slot });
      upgrade.appendChild(node);
    };
    this.cells.forEach((cell, index) => Z(cell, VALUE_600 + index));
    if (this.upgrade) {
      Z(this.upgrade, slot);
    }
  }
  clear() {
    this.setEquip(1);
    this.setInfo(null);
  }
};
function U(stats) {
  let list = [
      ["攻击:", ""],
      ["防御:", ""],
      ["生命:", ""],
      ["内力:", ""],
      ["体力", ":"],
      ["暴击:", ""],
      ["闪避:", ""],
      ["暴击伤害减免比例", ":"],
      ["暗器伤害减免比例", ":"],
      ["抵抗对方暗器几率", ":"],
      ["抵抗对方弓箭几率", ":"],
      ["抵抗对方丹田几率", ":"],
    ],
    a0 = LABELS["战魂属性加成"] + "：";
  list.forEach(([first, second], index) => {
    if (stats[index] !== 0) {
      a0 +=
        LABELS[first] + second + (index >= 7 ? stats[index] / 100 + "%" : stats[index]) + "\x20";
    }
  });
  return a0;
}
export {
  LABELS as a,
  PACKET as b,
  PACKET2 as c,
  VALUE_7 as d,
  VALUE_600 as e,
  VALUE_619 as f,
  slot as g,
  VALUE_20 as h,
  readRecord2 as i,
  readRecord3 as j,
  readRecord4 as k,
  readRecord5 as l,
  D as m,
  S as n,
  buildFace as o,
  PageView as p,
};
