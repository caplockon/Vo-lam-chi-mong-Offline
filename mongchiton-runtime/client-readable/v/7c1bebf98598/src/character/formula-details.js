import { a as LABELS4 } from "../ui-kit/shared-labels.js";
import { a as j, b as l, d as o } from "../ui-kit/dom-helpers.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
var LABELS = Object.freeze([
    "攻击增强比例",
    "伤害反弹比例",
    "忽视防御比例",
    "伤害减免比例",
    "爆击伤害减免比例",
    "暗器伤害减免比例",
    "抵抗对方暗器几率",
    "抵抗对方弓箭几率",
    "抵抗丹田武学几率",
  ]),
  ROW_4 = 4,
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_3 = 3,
  SRC_4 = 4,
  VALUE_5 = 5,
  DOC_CO = "Độc Cô",
  LABELS2 = [
    "",
    "Tổng Quyết Thức",
    "Phá Kiếm Thức",
    "Phá Đao Thức",
    "Phá Thương Thức",
    "Phá Tiên Thức",
    "Phá Sách Thức",
    "Phá Chưởng Thức",
    "Phá Tiễn Thức",
    "Phá Khí Thức",
  ],
  LABELS3 = ["", "少林派", "全真教", "古墓派", "桃花岛", "白驼山", "明教"],
  COND_1 = 1,
  COND_2 = 2,
  VALUE_10 = 10;
function readRecord(reader) {
  let list = [];
  for (let z = reader.u8(); z > 0 && !reader.bad; z--) {
    list.push({
      row: reader.u8(),
      src: reader.u8(),
      tier: reader.u8(),
      cond: reader.u8(),
      val: reader.i32(),
    });
  }
  return list;
}
function getTextContent(val) {
  let y = Math.round(val) / 100;
  return (
    (Number.isInteger(y) ? String(y) : y.toFixed(2).replace(/0+$/, "")).replace(".", ",") + "%"
  );
}
function S(line) {
  switch (line.src) {
    case VALUE_1:
      return LABELS4["装备"] + " · " + LABELS4["战纹"];
    case VALUE_2:
      return LABELS4["弓箭"];
    case VALUE_3:
      return LABELS4["肉身"];
    case SRC_4:
      return DOC_CO + (LABELS2[line.tier] ? " · " + LABELS2[line.tier] : "");
    case VALUE_5:
      return LABELS4["战魂"];
    default:
      return "?";
  }
}
function I(line) {
  return line.cond === COND_1
    ? "người đánh khác giới"
    : line.cond === COND_2
      ? "đòn của người chơi"
      : line.cond > VALUE_10 && LABELS3[line.cond - VALUE_10]
        ? "người đánh phái " + LABELS4[LABELS3[line.cond - VALUE_10]]
        : "";
}
function N(detail) {
  let z = LABELS.map(() => 0),
    max = 0;
  for (let F of detail) {
    if (!(F.row < 0 || F.row >= z.length)) {
      if (F.row === ROW_4 && F.src === SRC_4) {
        max = Math.max(max, F.val);
      } else {
        z[F.row] += F.val;
      }
    }
  }
  z[ROW_4] += max;
  return z;
}
var left = "Không cộng dồn: chỉ tính mức cao nhất khớp người đánh";
function buildFdetailHead(lines) {
  let y = N(lines),
    list = [];
  LABELS.forEach((item, index) => {
    list.push({ cls: "cp-fdetail-head", left: LABELS4[item], right: getTextContent(y[index]) });
    let lines2 = lines.filter((line) => line.row === index);
    if (index === ROW_4 && lines2.length > 1) {
      list.push({ cls: "cp-fdetail-note", left: left });
    }
    for (let line of lines2) {
      list.push({
        cls: "cp-fdetail-line",
        left: S(line),
        sub: I(line),
        right: "+" + getTextContent(line.val),
      });
    }
    if (lines2.length === 0) {
      list.push({ cls: "cp-fdetail-none", left: "Chưa có nguồn nào cộng" });
    }
    list[list.length - 1].cuoi = true;
  });
  return list;
}
var height = 300,
  Detail = class {
    constructor(host) {
      this.host = host;
      this.visible = false;
      this.lines = [];
      this.root = null;
    }
    build() {
      this.root = j("div", "cp-window cp-fdetail hidden");
      let titleElement = j("div", "cp-title cp-skin");
      titleElement.appendChild(j("span", "cp-title-text", LABELS4["MyConsort#弹出详细资料"]));
      titleElement.appendChild(l("cp-close", "×", "", () => this.close()));
      this.root.appendChild(titleElement);
      let parent = j("div", "cp-body cp-skin");
      this.view = j("div", "cp-fdetail-view");
      this.list = j("div", "cp-fdetail-list");
      this.view.appendChild(this.list);
      parent.appendChild(this.view);
      this.root.appendChild(parent);
      this.scroll = new Scroll({
        parent: parent,
        viewport: this.view,
        content: this.list,
        x: 262,
        y: 12,
        height: height,
      });
      this.host.appendChild(this.root);
    }
    set(lines) {
      this.lines = lines;
      if (this.visible) {
        this.render();
      }
    }
    render() {
      let list = [],
        fdetailCardElement = null;
      for (let z of buildFdetailHead(this.lines)) {
        if (z.cls === "cp-fdetail-head") {
          fdetailCardElement = j("div", "cp-fdetail-card");
          list.push(fdetailCardElement);
        }
        let B = j("div", z.cls);
        if (z.cls === "cp-fdetail-head") {
          B.appendChild(j("span", "cp-fdetail-name", z.left));
          B.appendChild(j("span", "cp-fdetail-total", z.right));
        } else {
          if (z.right !== undefined) {
            let fdetailSrcElement = j("span", "cp-fdetail-src", z.left);
            if (z.sub) {
              fdetailSrcElement.appendChild(j("span", "cp-fdetail-cond", z.sub));
            }
            B.appendChild(fdetailSrcElement);
            B.appendChild(j("span", "cp-fdetail-val", z.right));
          } else {
            B.textContent = z.left;
          }
        }
        fdetailCardElement.appendChild(B);
      }
      this.list.replaceChildren(...list);
      this.scroll.update(this.list.offsetHeight || this.list.scrollHeight || 0);
    }
    toggle() {
      if (this.visible) {
        this.close();
      } else {
        this.open();
      }
    }
    open() {
      if (!this.root) {
        this.build();
      }
      this.visible = true;
      o(this.root, false);
      this.render();
    }
    close() {
      if (this.visible) {
        this.visible = false;
        o(this.root, true);
      }
    }
  };
export { readRecord as a, getTextContent as b, N as c, buildFdetailHead as d, Detail as e };
