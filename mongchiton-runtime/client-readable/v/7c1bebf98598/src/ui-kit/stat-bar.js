import { a as g } from "./dom-helpers.js";
import { a as LABELS2, e as i } from "./text-format.js";
var type = 1,
  type2 = 2,
  type3 = 3,
  type4 = 4,
  type5 = 5,
  LABELS = { 1: "red", 2: "blue", 3: "purple", 4: "yellow", 5: "green", 6: "orange" },
  VALUE_16 = 16,
  CbarView = class {
    constructor(type, w, q, opts = {}) {
      this.w = w;
      this.percent = !!opts.percent;
      this.opts = opts;
      this.cur = 0;
      this.max = 0;
      this.root = g("div", "cp-cbar");
      this.root.style.width = w + "px";
      this.root.style.height = q + "px";
      this.fill = g("div", "cp-cbar-fill");
      this.num = g("div", "cp-cbar-num", "0/0");
      this.num.style.top = (q - VALUE_16) / 2 - 1 + "px";
      this.root.appendChild(this.fill);
      this.root.appendChild(this.num);
      this.type = 0;
      this.setType(type);
    }
    setType(type) {
      if (type !== this.type) {
        this.type = type;
        this.fill.className = "cp-cbar-fill cp-cbar-" + (LABELS[type] || "red");
      }
    }
    setValue(cur, max) {
      this.cur = cur;
      this.max = max;
      if (this.percent) {
        let q = Math.trunc((cur / max) * 100);
        this.num.textContent = (Number.isFinite(q) ? q : 0) + "%";
      } else {
        this.num.textContent = cur + "/" + max;
      }
      let w = !(cur <= max && max !== 0) ? this.w : Math.max(0, (cur / max) * this.w);
      this.fill.style.width = w + "px";
    }
    tipText() {
      if (!this.opts.tip) {
        return null;
      }
      let j =
        "<font color='" +
        LABELS2.WHITE +
        "\x27>" +
        this.opts.curTip +
        ":" +
        this.cur +
        "    " +
        this.opts.maxTip +
        ":" +
        this.max +
        "</font><br>";
      return i(j + this.opts.tip);
    }
  };
export { type as a, type2 as b, type3 as c, type4 as d, type5 as e, CbarView as f };
