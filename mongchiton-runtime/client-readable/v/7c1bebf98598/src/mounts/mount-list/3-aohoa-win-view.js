import "./2-alert-rich-view.js";
import {
  Da as VALUE_1,
  Ea as VALUE_2,
  Fa as VALUE_3,
  Ga as VALUE_4,
  Ra as s,
  Sa as buildRepeat,
} from "../mount-window.js";
import { a as WindowView } from "../../items/bag-window.js";
import {
  a as LABELS5,
  b as LABELS6,
  e as getTextContent,
  f as a6,
  h as buildU,
  i as buildT,
  n as buildArt,
  q as FaceView,
  u as af,
} from "../../ui-kit/progress-bar.js";
import { b as buildFit } from "../../ui-kit/text-fit.js";
import { a as ak, b as al } from "../../ui-kit/item-icon.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import {
  Gt,
  LABELS2,
  LABELS3,
  Qt,
  VALUE_100,
  VALUE_8888,
  getSrc2,
  height,
  line,
} from "./2-alert-rich-view.js";
function Vt(info) {
  let need = info && info.items[0] ? info.items[0].need : VALUE_8888,
    dream = info ? info.dream : VALUE_100;
  return getTextContent("RideJiaohuanShenshouPanel#选择坐骑框内的，该坐骑的总梦幻度达到%，", [
    getTextContent("#龙鳞圣兽（传说）"),
    dream,
    need,
    getTextContent("#圣兽"),
  ]);
}
var MountList2 = class {
  constructor(deps) {
    this.deps = deps;
    this.mounts = [];
    this.selected = 0;
    this.info = null;
    this.view = 1;
  }
  countOf(av) {
    let aw = this.deps.items();
    return aw && aw.store ? aw.store.countOf(av) : 0;
  }
  slots() {
    return Qt(this.info && this.info.id === this.selected ? this.info : null, (av) =>
      this.countOf(av),
    );
  }
  setList(av, aw) {
    this.mounts = av || [];
    if (aw) {
      if (this.mounts.some((mount) => mount.id === this.selected)) {
        this.drawList();
      } else {
        this.select(this.mounts.length ? this.mounts[0].id : 0);
      }
    }
  }
  select(selected) {
    this.selected = selected;
    this.info = null;
    this.drawList();
    this.drawInfo();
    if (selected > 0) {
      this.deps.info(selected);
    }
  }
  setInfo(info) {
    if (info && info.id === this.selected) {
      this.info = info;
      this.drawInfo();
    }
  }
  done(av, aw) {
    if (aw && this.mounts.some((mount) => mount.id === av)) {
      this.select(av);
    }
  }
  show(view) {
    if (view !== this.view) {
      this.view = view;
      this.drawAvatar();
    }
  }
  change(selected) {
    let slot = this.slots()[selected - 1];
    if (this.selected > 0 && slot && slot.ok) {
      this.deps.change(this.selected, selected);
    }
  }
  reset() {
    this.selected = 0;
    this.info = null;
  }
  drawList() {}
  drawInfo() {}
  drawAvatar() {}
};
var SuperWinView = class extends WindowView {
  constructor(av, deps) {
    super(av, {
      className: "zq-super-win",
      title: getTextContent("#坐骑驯养"),
      skin: "panel",
      onClose: () => this.closed(),
    });
    this.deps = deps;
    let core = new MountList2(deps);
    core.drawList = () => this.drawList();
    core.drawInfo = () => this.drawInfo();
    core.drawAvatar = () => this.drawAvatar();
    this.core = core;
    let parent = ak("div", "zq-super");
    parent.appendChild(buildArt("super-ui", 10, 2));
    this.pic = a6(ak("img", "zq-super-pic"), 160, 0, 206, 130);
    this.pic.alt = "";
    this.pic.draggable = false;
    this.name = buildT("zq-orange zq-13 zq-super-name", 148, 5);
    this.list = a6(ak("div", "zq-list zq-super-list"), 11, 4, 105, height);
    this.listBody = ak("div", "zq-list-body zq-super-body");
    this.list.appendChild(this.listBody);
    this.guide = buildT("zq-orange zq-super-guide", 14, 120, "", 118);
    parent.append(this.pic, this.name, this.list, this.guide);
    this.scroll = new Scroll({
      parent: parent,
      viewport: this.list,
      content: this.listBody,
      x: 117,
      y: 3,
      height: 110,
    });
    let superC1Element = a6(ak("div", "zq-super-c1"), 142, 129),
      list = [10, 72, 130, 193],
      list2 = [0, 61, 121, 182],
      list3 = [12, 74, 135, 196];
    this.faces = [];
    this.changes = [];
    for (let index = 1; index <= 4; index++) {
      let root = al("it-btn2 zq-abs zq-super-namebtn", getTextContent(LABELS2[index - 1]), "", () =>
        core.show(index),
      );
      root.dataset.n = String(index);
      superC1Element.appendChild(a6(root, list[index - 1], 6));
      superC1Element.appendChild(buildArt("slot", 15 + list2[index - 1], 33));
      let faceView = new FaceView("zq-super-face", deps.items);
      a6(faceView.root, 15 + list2[index - 1] + 2, 35);
      superC1Element.appendChild(faceView.root);
      this.faces.push(faceView);
      let root2 = al("it-btn zq-abs zq-super-change", getTextContent(LABELS3[index - 1]), "", () =>
        core.change(index),
      );
      root2.dataset.n = String(index);
      af(root2, false);
      superC1Element.appendChild(a6(root2, list3[index - 1], 75));
      this.changes.push(root2);
    }
    parent.appendChild(superC1Element);
    this.body.appendChild(parent);
    this.drawAvatar();
    this.drawInfo();
  }
  toggle(av) {
    if (this.visible) {
      this.close();
      return;
    }
    this.open();
    if (this.deps.sound) {
      this.deps.sound(true);
    }
    this.core.setList(av, true);
  }
  setList(list) {
    this.core.setList(list, this.visible);
  }
  closed() {
    this.core.reset();
    if (this.deps.sound) {
      this.deps.sound(false);
    }
  }
  drawList() {
    let core = this.core;
    this.listBody.textContent = "";
    for (let mount of core.mounts) {
      let ax = ak("div", "zq-row zq-super-row" + (mount.id === core.selected ? " is-on" : ""));
      ax.dataset.id = String(mount.id);
      let color = LABELS6[mount.quality] || LABELS5.WHITE,
        superRnameElement = buildFit(ak("span", "zq-super-rname"), mount.name, {
          w: 82,
          h: line - 4,
          line: line,
        }),
        superRlvElement = ak("span", "zq-super-rlv", String(mount.grade));
      superRnameElement.style.color = color;
      superRlvElement.style.color = color;
      ax.append(superRnameElement, superRlvElement);
      ax.addEventListener("click", () => core.select(mount.id));
      this.listBody.appendChild(ax);
    }
    this.scroll.update(core.mounts.length * line, true);
  }
  drawInfo() {
    this.core.slots().forEach((slot, index) => {
      this.faces[index].set(slot.item, slot.have, false);
      af(this.changes[index], slot.ok);
    });
    buildU(this.guide, Vt(this.core.info));
  }
  drawAvatar() {
    let view = this.core.view;
    buildU(this.name, Gt(view));
    this.pic.src = getSrc2(view);
  }
  refresh() {
    if (this.visible) {
      this.drawInfo();
    }
  }
};
var height2 = 92;
var height3 = height2 * 3;
var y = 40;
var avatarBox = { cx: 62, cy: 46, boxW: 124, boxH: 84 };
var VALUE_120 = 120;
var VALUE_60000 = 60000;
var textContent = "Chưa có thú ảo hoá. Dùng vật phẩm Ảo Hoá Vạn Thánh Lộc để mở.";
function getTextContent2(end, now = Date.now()) {
  if (!(end > 0)) {
    return "Vĩnh viễn";
  }
  let ax = end - now;
  if (ax <= 0) {
    return "Đã hết hạn";
  }
  let ay = Math.floor(ax / 60000),
    az = Math.floor(ay / 60);
  return az >= 24
    ? "Còn " + Math.floor(az / 24) + " ngày " + (az % 24) + " giờ"
    : "Còn " + az + " giờ " + (ay % 60) + " phút";
}
function getColor(end) {
  return end > 0 ? LABELS5.RED : LABELS5.GREEN;
}
function Jt(state) {
  let aw = (fight) => {
    let ay = state && fight ? state.list.find((item) => item.id === fight) : null;
    return ay ? ay.name : "Hình thật";
  };
  return { ride: aw(state && state.ride), fight: aw(state && state.fight) };
}
function te(x) {
  return [
    "Tấn công +" + x.atk + ", Phòng thủ +" + x.def,
    "Né tránh +" + x.dodge + ", Bạo kích +" + x.crit,
  ];
}
var AohoaWinView = class extends WindowView {
  constructor(av, deps) {
    super(av, {
      className: "zq-aohoa-win",
      title: "Ảo hoá thú",
      skin: "panel",
      onClose: () => this.stop(),
    });
    this.deps = deps;
    this.state = null;
    this.anims = [];
    this.frameTimer = 0;
    this.tickTimer = 0;
    let aohoaElement = ak("div", "zq-aohoa");
    this.box = aohoaElement;
    this.sum = buildT("zq-aohoa-sum", 4, 2);
    this.hint = buildT("zq-blue20", 4, 20, "Cưỡi thú hoặc cho thú xuất chiến rồi chọn ảo hoá.");
    this.list = a6(ak("div", "zq-aohoa-list"), 0, y, 362, height3);
    this.listBody = ak("div", "zq-aohoa-body");
    this.list.appendChild(this.listBody);
    this.empty = buildT("zq-white zq-aohoa-empty hidden", 10, 60, textContent, 340);
    aohoaElement.append(this.sum, this.hint, this.list, this.empty);
    this.scroll = new Scroll({
      parent: aohoaElement,
      viewport: this.list,
      content: this.listBody,
      x: 364,
      y: y,
      height: height3,
    });
    this.body.appendChild(aohoaElement);
  }
  setState(state) {
    this.state = state;
    if (this.visible) {
      this.render(true);
    }
  }
  open() {
    let visible = this.visible;
    super.open();
    if (!visible) {
      this.render(false);
      this.tickTimer = setInterval(() => this.render(true), VALUE_60000);
    }
  }
  stop() {
    clearInterval(this.frameTimer);
    clearInterval(this.tickTimer);
    this.frameTimer = 0;
    this.tickTimer = 0;
    if (this.deps.onClose) {
      this.deps.onClose();
    }
  }
  render(av) {
    let state = this.state,
      list = state ? state.list : [];
    this.listBody.textContent = "";
    this.anims = [];
    this.empty.classList.toggle("hidden", list.length > 0);
    let ay = Jt(state);
    this.sum.textContent = "";
    for (let [textContent, className] of [
      ["Thú cưỡi: ", "zq-blue20"],
      [ay.ride, "zq-orange"],
      ["  ·  Thú chiến: ", "zq-blue20"],
      [ay.fight, "zq-orange"],
    ]) {
      this.sum.appendChild(ak("span", className, textContent));
    }
    let now = Date.now();
    list.forEach((x, index) => this.listBody.appendChild(this.cell(x, index, state, now)));
    this.listBody.style.height = list.length * height2 + "px";
    this.scroll.update(list.length * height2, av);
    clearInterval(this.frameTimer);
    this.frameTimer = list.length ? setInterval(() => this.step(), VALUE_120) : 0;
  }
  cell(x, index, ax, now) {
    let aohoaCellElement = a6(ak("div", "zq-aohoa-cell"), 0, index * height2, 362, height2);
    aohoaCellElement.dataset.id = String(x.id);
    let aohoaFrameElement = a6(ak("div", "zq-aohoa-frame"), 4, 4, 124, 84),
      node = ak("div", "zq-aohoa-pic");
    aohoaFrameElement.appendChild(node);
    let record = { node: node, frames: null, k: 0 };
    this.anims.push(record);
    s(x.avatar).then((result) => {
      record.frames = result;
      buildRepeat(node, result ? result[0] : null, avatarBox);
    });
    let aohoaNameElement = buildT("zq-aohoa-name", 134, 4, "", 224);
    aohoaNameElement.textContent = x.name;
    aohoaNameElement.style.color = LABELS6[x.quality] || LABELS5.WHITE;
    let [first, second] = te(x),
      greenElement = buildT("zq-green zq-aohoa-stats", 134, 20, "", 224);
    greenElement.textContent = first + "\x0a" + second;
    let aohoaLeftElement = buildT("zq-aohoa-left", 134, 50, "", 106);
    aohoaLeftElement.textContent = getTextContent2(x.end, now);
    aohoaLeftElement.style.color = getColor(x.end);
    let aI = ax.ride === x.id,
      aJ = ax.fight === x.id,
      yellowElement = buildT("zq-yellow zq-aohoa-mark", 244, 50, "", 116);
    yellowElement.textContent = aI ? "Đang khoác: thú cưỡi" : aJ ? "Đang khoác: thú chiến" : "";
    let send = this.deps.send,
      root = al("it-btn zq-abs zq-aohoa-btn", aI ? "Bỏ ảo hoá" : "Ảo hoá cho thú cưỡi", "", () =>
        send(aI ? VALUE_3 : VALUE_1, x.id),
      ),
      root2 = al("it-btn zq-abs zq-aohoa-btn", aJ ? "Bỏ ảo hoá" : "Ảo hoá cho thú chiến", "", () =>
        send(aJ ? VALUE_4 : VALUE_2, x.id),
      );
    root.dataset.op = aI ? "off-ride" : "ride";
    root2.dataset.op = aJ ? "off-fight" : "fight";
    this.deps.tip.attach(
      root,
      () =>
        "<font color='" +
        LABELS5.WHITE +
        "\x27>" +
        (aI
          ? "Trả thú cưỡi về hình thật"
          : "Thú đang cưỡi mang hình này, cộng chỉ số khi đang cưỡi") +
        "</font>",
    );
    this.deps.tip.attach(
      root2,
      () =>
        "<font color='" +
        LABELS5.WHITE +
        "\x27>" +
        (aJ
          ? "Trả thú chiến về hình thật"
          : "Thú đang xuất chiến mang hình này, cộng chỉ số khi đang xuất chiến") +
        "</font>",
    );
    aohoaCellElement.append(
      aohoaFrameElement,
      aohoaNameElement,
      greenElement,
      aohoaLeftElement,
      yellowElement,
      a6(root, 134, 68),
      a6(root2, 244, 68),
    );
    return aohoaCellElement;
  }
  step() {
    for (let anim of this.anims) {
      if (anim.frames && anim.frames.length > 1) {
        anim.k = (anim.k + 1) % anim.frames.length;
        buildRepeat(anim.node, anim.frames[anim.k], avatarBox);
      }
    }
  }
};
export { AohoaWinView, Jt, MountList2, SuperWinView, Vt, getColor, getTextContent2, textContent };
