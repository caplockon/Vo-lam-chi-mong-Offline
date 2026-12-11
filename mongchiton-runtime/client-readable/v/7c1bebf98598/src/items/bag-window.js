import { a as c, b as e, c as f } from "../ui-kit/item-icon.js";
import { i as g } from "../ui-kit/window-placement.js";
var WindowView = class {
  constructor(host, k) {
    this.onClose = k.onClose || null;
    this.visible = false;
    this.root = c("div", "it-window it-" + (k.skin || "panel") + "\x20" + k.className + " hidden");
    this.bar = c("div", "it-head it-skin");
    this.titleText = c("span", "it-title-text", k.title);
    this.bar.appendChild(this.titleText);
    this.bar.appendChild(e("it-close", "Đóng", "", () => this.close()));
    this.root.appendChild(this.bar);
    this.body = c("div", "it-body it-skin");
    this.root.appendChild(this.body);
    host.appendChild(this.root);
    this.root.addEventListener("pointerdown", () => this.raise());
    this.enableDrag();
  }
  setTitle(title) {
    this.titleText.textContent = title;
  }
  open() {
    if (!this.visible) {
      this.visible = true;
      f(this.root, false);
    }
    this.raise();
  }
  close() {
    if (this.visible) {
      this.visible = false;
      f(this.root, true);
      if (this.onClose) {
        this.onClose();
      }
    }
  }
  raise() {
    g(this.root);
  }
  enableDrag() {
    let j = false,
      k = 0,
      m = 0;
    this.bar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
        return;
      }
      let rect = this.root.getBoundingClientRect();
      j = true;
      k = event.clientX - rect.left;
      m = event.clientY - rect.top;
      this.bar.setPointerCapture(event.pointerId);
    });
    this.bar.addEventListener("pointermove", (event) => {
      if (!j) {
        return;
      }
      let rect = this.root.getBoundingClientRect(),
        w = Math.max(0, window.innerWidth - rect.width),
        x = Math.max(0, window.innerHeight - 40),
        y = Math.min(Math.max(event.clientX - k, 0), w),
        z = Math.min(Math.max(event.clientY - m, 0), x);
      this.root.style.left = y + "px";
      this.root.style.top = z + "px";
      this.root.style.right = "auto";
    });
    let n = (event) => {
      if (j) {
        j = false;
        this.bar.releasePointerCapture(event.pointerId);
      }
    };
    this.bar.addEventListener("pointerup", n);
    this.bar.addEventListener("pointercancel", n);
  }
};
export { WindowView as a };
