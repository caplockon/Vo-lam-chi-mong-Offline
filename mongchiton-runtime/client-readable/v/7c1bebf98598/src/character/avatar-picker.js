import { a as LABELS } from "../ui-kit/shared-labels.js";
import { a as j, b as k, d as o } from "../ui-kit/dom-helpers.js";
import { a as LABELS2, e as s } from "../ui-kit/text-format.js";
import { a as NUMBERS, b as VALUE_100, c as VALUE_20, d as z, e as A } from "./avatar-head-url.js";
import { x as getSrc } from "../core/environment.js";
var src = getSrc("/art/program526/skin/loginui.tse/");
function getSrc2(head) {
  let F = A(head);
  if (F) {
    return F;
  }
  let joined = String(head).split("").join("_");
  return src + "ui.login.head.head_" + joined + ".png";
}
function y(D, head) {
  let G = NUMBERS[D === 1 ? 1 : 0];
  return (
    Number.isInteger(head) &&
    ((head >= G && head < G + 10) || (head >= G + VALUE_100 && head < G + VALUE_100 + 10))
  );
}
var HeadPickerView = class {
  constructor(element, onPick) {
    this.onPick = onPick;
    this.sex = -1;
    this.root = j("div", "cp-head-picker hidden");
    this.root.appendChild(j("div", "cp-head-title", LABELS["请选择头像"]));
    this.root.appendChild(k("cp-head-close", "", "", () => this.close()));
    this.root.appendChild(j("div", "cp-head-bg"));
    for (let index = 0; index < VALUE_20; index++) {
      let headSlotElement = j("div", "cp-head-slot");
      headSlotElement.style.left = 16 + (index % 5) * 70 + "px";
      headSlotElement.style.top = 26 + Math.floor(index / 5) * 70 + "px";
      this.root.appendChild(headSlotElement);
    }
    this.heads = [];
    for (let index = 0; index < VALUE_20; index++) {
      let headImgElement = k("cp-head-img", "", "", () => this.pick(index));
      headImgElement.style.left = 20 + (index % 5) * 70 + "px";
      headImgElement.style.top = 30 + Math.floor(index / 5) * 70 + "px";
      headImgElement.addEventListener("mouseenter", () => {
        for (let head of this.heads) {
          head.classList.toggle("is-over", head === headImgElement);
        }
      });
      this.heads.push(headImgElement);
      this.root.appendChild(headImgElement);
    }
    element.appendChild(this.root);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  open(D) {
    let sex = D === 1 ? 1 : 0;
    if (sex !== this.sex) {
      this.sex = sex;
      this.heads.forEach((head, index) => {
        head.style.backgroundImage = 'url("' + getSrc2(z(sex, index)) + "\x22)";
      });
    }
    o(this.root, false);
  }
  close() {
    o(this.root, true);
  }
  pick(anhChon) {
    if (!(this.sex < 0)) {
      this.close();
      this.onPick(z(this.sex, anhChon));
    }
  }
};
function $() {
  return s(
    "<textformat leading='6'><font color='" +
      LABELS2.GREEN +
      "\x27>" +
      LABELS["点击头像可更换头像"] +
      "<br></font></textformat>",
  );
}
export { getSrc2 as a, y as b, HeadPickerView as c, $ as d };
