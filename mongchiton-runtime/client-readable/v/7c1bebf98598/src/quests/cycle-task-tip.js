import { c as src, d as buildImage, f, g as h } from "./quest-tracker-art.js";
import { a as LABELS2 } from "./daily-quest-labels.js";
import { b as buildFit } from "../ui-kit/text-fit.js";
import { a as l } from "../ui-kit/art-button.js";
import { v as m } from "../ui-kit/window-placement.js";
var LABELS = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#9933fa", "#ff9912", "#ff9912"],
  VALUE_10 = 10,
  VALUE_5 = 5,
  VALUE_1 = 1,
  VALUE_2 = 2,
  PopMaskView = class {
    constructor(root, env) {
      this.root = root;
      this.env = env;
      this.node = null;
      this.onDrop = null;
    }
    get isOpen() {
      return this.node !== null;
    }
    close() {
      if (this.node) {
        this.hideTip();
        this.node.remove();
        this.node = null;
        this.onDrop = null;
      }
    }
    mount(node) {
      this.close();
      this.node = node;
      this.root.appendChild(node);
      m(node.classList.contains("lt-pop-mask") ? node.firstElementChild : node);
    }
    tip(q, s, v, z) {
      let node = f("div", "lt-pop-mask"),
        tipElement = f("div", "lt-tip"),
        tipTextElement = f("div", "lt-tip-text", LABELS2["CycTaskTipPopWindow#0"]),
        tipWarnElement = f(
          "div",
          "lt-tip-warn",
          s ? "" : LABELS2["CycTaskTipPopWindow#" + (q === VALUE_1 ? 1 : 2)],
        ),
        F = (H) => () => {
          this.close();
          H();
        },
        G = s
          ? h("lt-btn2 lt-tip-ok", LABELS2["确定"], F(v))
          : h("lt-btn2 lt-tip-shop", LABELS2["商城购买"], F(z));
      tipElement.append(
        tipTextElement,
        tipWarnElement,
        G,
        h("lt-btn2 lt-tip-cancel", LABELS2["取消"], () => this.close()),
      );
      node.append(tipElement);
      this.mount(node);
    }
    frame(q, textContent, s) {
      let box = f("div", "lt-submit " + q),
        submitHeadElement = f("div", "lt-submit-head");
      submitHeadElement.append(
        f("div", "lt-submit-title", textContent),
        h("lt-submit-close", "", s),
      );
      let body = f("div", "lt-submit-body");
      box.append(submitHeadElement, body);
      return { box: box, body: body };
    }
    submitItem(list, s) {
      let v = () => this.close(),
        { box, body } = this.frame("lt-submit-item", LABELS2["SubmitItemPopWinodw#任务品提交"], v),
        btn2Element = h("lt-btn2 lt-submit-ok", LABELS2["提交"], () => {
          let H = slot;
          this.close();
          if (H > 0) {
            s(H);
          }
        }),
        slot = 0,
        submitGridElement = f("div", "lt-submit-grid"),
        nodes = [],
        buildSelect = (index) => {
          slot = list[index].slot;
          nodes.forEach((node, index2) => node.classList.toggle("is-select", index2 === index));
          btn2Element.disabled = false;
        };
      list.slice(0, VALUE_10).forEach((item, index) => {
        let node = f("div", "lt-prize lt-submit-face");
        node.style.left = (index % VALUE_5) * 38 + "px";
        node.style.top = Math.floor(index / VALUE_5) * 38 + "px";
        node.dataset.slot = String(item.slot);
        let portrait = f("div", "lt-prize-icon");
        if (item.icon > 0) {
          buildImage(portrait, "" + src + item.icon + ".jpg", "lt-prize-img", item.name);
        }
        node.append(
          portrait,
          f("span", "lt-prize-count", item.count > 1 ? String(item.count) : ""),
        );
        node.addEventListener("click", () => buildSelect(index));
        l(node);
        node.addEventListener("pointerenter", (event) => this.showTip(item, event, node));
        node.addEventListener("pointermove", (event) => this.moveTip(event));
        node.addEventListener("pointerleave", () => this.hideTip());
        nodes.push(node);
        submitGridElement.append(node);
      });
      btn2Element.disabled = true;
      body.append(
        f("div", "lt-submit-bg"),
        f("div", "lt-submit-note lt-red", LABELS2["SubmitItemPopWinodw#0"]),
        submitGridElement,
        btn2Element,
        h("lt-btn2 lt-submit-cancel", LABELS2["取消"], v),
      );
      if (nodes.length > 0) {
        buildSelect(0);
      }
      this.mount(box);
    }
    submitRide(list, onSubmit, onInfo) {
      let A = () => this.close(),
        { box, body } = this.frame(
          "lt-submit-ride",
          LABELS2["SubmitRidePopWindow#任务坐骑提交"],
          A,
        ),
        id = 0,
        btn2Element = h("lt-btn2 lt-submit-ok", LABELS2["提交"], () => {
          let N = id;
          this.close();
          if (N > 0) {
            onSubmit(N);
          }
        }),
        btn2Element2 = h("lt-btn2 lt-submit-info", LABELS2["查看"], () => {
          if (id > 0) {
            onInfo(id);
          }
        }),
        rideListElement = f("div", "lt-ride-list"),
        list2 = [],
        buildSelect = (index) => {
          id = list[index].id;
          list2.forEach((item, index2) => item.classList.toggle("is-select", index2 === index));
          btn2Element.disabled = false;
          btn2Element2.disabled = false;
        };
      list.forEach((item, index) => {
        let rideRowElement = f("div", "lt-ride-row");
        rideRowElement.dataset.mount = String(item.id);
        rideRowElement.style.color = LABELS[item.quality] || LABELS[0];
        rideRowElement.append(
          buildFit(f("span", "lt-ride-name"), item.name, { w: 99, h: 20, top: -3 }),
          f("span", "lt-ride-level", item.grade + LABELS2["级"]),
        );
        rideRowElement.addEventListener("click", () => buildSelect(index));
        list2.push(rideRowElement);
        rideListElement.append(rideRowElement);
      });
      btn2Element.disabled = true;
      btn2Element2.disabled = true;
      body.append(
        f("div", "lt-submit-bg"),
        f("div", "lt-submit-note lt-orange", LABELS2["SubmitRidePopWindow#0"]),
        rideListElement,
        btn2Element,
        btn2Element2,
        h("lt-btn2 lt-submit-cancel", LABELS2["取消"], A),
      );
      if (list2.length > 0) {
        buildSelect(0);
      }
      this.mount(box);
    }
    showTip(q, event, anchor = null) {
      let u = this.env.items();
      if (!(!u || !u.tooltip || typeof u.describeSlot != "function")) {
        u.tooltip.show(q.id, () => u.describeSlot(q.slot), event.clientX, event.clientY, {
          anchor: anchor,
        });
      }
    }
    moveTip(event) {
      let q = this.env.items();
      if (q && q.tooltip) {
        q.tooltip.move(event.clientX, event.clientY);
      }
    }
    hideTip() {
      let p = this.env.items();
      if (p && p.tooltip) {
        p.tooltip.hide();
      }
    }
  };
export { VALUE_1 as a, VALUE_2 as b, PopMaskView as c };
