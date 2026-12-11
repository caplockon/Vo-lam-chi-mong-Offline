import { a as getWin } from "../settings/canvas-window.js";
import {
  c as getRoot,
  d as g,
  e as buildText,
  g as buildImg,
  j as buildLine,
  k as getClaim2,
  p as n,
  q as getSrc,
  r as getSlot,
} from "../ui-kit/drawer-controls.js";
import { d as q } from "../ui-kit/item-tooltip-bindings.js";
var w = 425,
  h = 258,
  L = { tao: null };
function k(s, id) {
  return s && s.name ? s.name.replace(/"/g, "") : String(id);
}
function getTextContent(u, w = 150) {
  if (!u) {
    return "";
  }
  let joined = u
    .replace(/<[^>]*>/g, "")
    .split("\x0a")
    .map((item) => item.replace(/[　\s]+/g, "\x20").trim())
    .filter((item) => item && !/^\[(Bí kíp võ công|Hiệu quả kỹ năng)\]:?$/.test(item))
    .map((item) => item.replace(/^\[(.*)\]$/, "$1").replace(/^\[([^\]]*)\]:\s*/, ""))
    .map((item) => (/[.!?…:]$/.test(item) ? item : item + "."))
    .join("\x20");
  if (joined.length <= w) {
    return joined;
  }
  let joined2 = joined.slice(0, w);
  return (
    joined2.slice(0, Math.max(joined2.lastIndexOf("\x20"), w - 20)).replace(/[\s,.;:]+$/, "") + "…"
  );
}
var BOX_991607 = 991607,
  WuxuedanView = class {
    constructor(ctx, env) {
      this.env = env;
      this.cur = null;
      this.picked = -1;
      this.win = getWin(ctx.ui, {
        kind: "panel",
        title: "",
        w: w,
        h: h,
        className: "mr-wuxuedan tg-choose",
      });
      this.title = this.win.root.querySelector(".mr-window-title");
      this.hint = buildText(15, 10, "mr-c-yellow");
      this.row = g(getRoot("div", "mr-layer"), 0, 0);
      this.pickName = buildText(110, 122, "mr-c-green");
      this.pickDesc = buildText(15, 142, "mr-c-white mr-wrap tg-choose-desc", "", 325);
      this.boxSlot = getSlot();
      g(this.boxSlot.root, 362, 136);
      this.btn = g(
        getClaim2("secondButton", "Nhận", () => this.take()),
        360,
        181,
      );
      this.win.body.append(
        this.hint,
        this.row,
        buildLine(10, 114, 405),
        buildText(15, 122, "mr-c-yellow", "Món đang chọn:"),
        this.pickName,
        this.pickDesc,
        buildImg("ui.tiem.slot", 360, 134),
        this.boxSlot.root,
        this.btn,
      );
      let z = env.items();
      if (z && z.onChange) {
        z.onChange((A) => {
          if (!(!this.win.visible || !this.cur)) {
            if (A === "bag") {
              this.paintBox();
            } else {
              if (A === "desc" || A === "defs") {
                this.paintPick();
              }
            }
          }
        });
      }
    }
    get visible() {
      return this.win.visible;
    }
    def(s) {
      let u = this.env.items();
      return u && u.def ? u.def(s) : null;
    }
    paintBox() {
      let u = this.env.items(),
        box = this.cur.box,
        z = this.def(box),
        A = u && u.store && u.store.countOf ? u.store.countOf(box) : 0;
      this.boxSlot.set(z ? { id: box, name: z.name, icon: z.icon } : undefined, A);
    }
    paintPick() {
      let item = this.cur && this.picked >= 0 ? this.cur.items[this.picked] : null;
      if (!item) {
        this.pickName.className = "mr-text t-label mr-c-red";
        this.pickName.textContent = "Chưa chọn — bấm vào một ô ở trên";
        this.pickDesc.textContent = "";
        return;
      }
      let w = this.env.items(),
        z = w && w.store && w.store.desc ? w.store.desc(item.id) : "";
      this.pickName.className = "mr-text t-label mr-c-green";
      this.pickName.textContent =
        k(this.def(item.id), item.id) + (item.count > 1 ? "\x20x" + item.count : "");
      this.pickDesc.textContent = getTextContent(z);
    }
    show(cur) {
      let z = this.def(cur.box);
      this.cur = cur;
      this.picked = -1;
      this.btn.disabled = true;
      if (this.title) {
        this.title.textContent = z ? z.name.replace(" (tự chọn)", "") : "Hòm tự chọn";
      }
      let itemCount = cur.items.length;
      this.hint.textContent =
        "Chọn 1 trong " +
        itemCount +
        " món dưới đây rồi bấm Nhận (mỗi " +
        (cur.box === BOX_991607 ? "đơn" : "hòm") +
        " nhận 1 món):";
      this.row.replaceChildren();
      let C = Math.min(100, Math.floor((w - 20) / itemCount)),
        F = Math.round((w - itemCount * C) / 2),
        roots = [],
        list = [],
        K = this.env.items();
      cur.items.forEach((item, index) => {
        let R = this.def(item.id);
        if (K && K.store && K.store.desc) {
          K.store.desc(item.id);
        }
        let U = F + index * C + Math.round(C / 2);
        this.row.appendChild(buildImg("ui.tiem.slot", U - 20, 34));
        let node = g(getRoot("button", "mr-wxd-skill"), U - 18, 36);
        node.type = "button";
        node.setAttribute("aria-label", k(R, item.id));
        let src = R ? getSrc(R.icon) : "";
        if (src) {
          let root = getRoot("img", "mr-wxd-icon");
          root.alt = "";
          root.draggable = false;
          root.src = src;
          node.appendChild(root);
        }
        if (item.count > 1) {
          node.appendChild(getRoot("div", "mr-slot-count", String(item.count)));
        }
        let root = getRoot("span", "mr-wxd-select hidden");
        roots.push(root);
        node.appendChild(root);
        let textElement = g(
          getRoot("div", "mr-text t-label mr-c-white tg-choose-name", k(R, item.id)),
          U - Math.round(C / 2) + 2,
          78,
          C - 4,
        );
        list.push(textElement);
        q(node, () => ({ id: item.id, count: item.count, bind: item.bind }));
        node.addEventListener("click", () => {
          node.blur();
          roots.forEach((root2) => n(root2, root2 !== root));
          list.forEach((item) => item.classList.toggle("is-chon", item === textElement));
          this.picked = index;
          this.btn.disabled = false;
          this.paintPick();
        });
        this.row.append(node, textElement);
      });
      this.paintBox();
      this.paintPick();
      this.win.open();
    }
    take() {
      if (this.cur && this.picked >= 0 && !this.btn.disabled) {
        this.env.take(this.cur.box, this.cur.slot, this.picked);
        this.win.close();
      }
    }
  };
export { L as a, k as b, getTextContent as c, WuxuedanView as d };
