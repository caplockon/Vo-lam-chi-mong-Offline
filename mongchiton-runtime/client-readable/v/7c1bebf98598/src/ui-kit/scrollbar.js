import { a as c, b as e, d as h, e as buildBtn } from "./login-buttons.js";
import { s as j } from "../login/character-creation.js";
var VALUE_20 = 20,
  VALUE_10 = 10,
  VALUE_33 = 33,
  Scroll = class {
    constructor(node, viewport, content, x) {
      this.content = content;
      this.viewHeight = x.height;
      this.range = 0;
      this.offset = 0;
      this.slipTravel = 0;
      this.repeat = 0;
      this.node = e(c("div", "lg-abs lg-scroll hidden", node), x.x, x.y, j.width, x.height);
      h(c("div", "lg-scroll-track", this.node), j.track.url, j.track.slice);
      let x2 = (j.width - j.button.w) / 2;
      this.up = buildBtn(
        { ...j.up, x: x2, y: 0, w: j.button.w, h: j.button.h },
        "lg-scroll-up",
        this.node,
        () => {},
      );
      this.down = buildBtn(
        { ...j.down, x: x2, y: x.height - j.button.h, w: j.button.w, h: j.button.h },
        "lg-scroll-down",
        this.node,
        () => {},
      );
      this.slip = e(
        c("div", "lg-abs lg-scroll-slip", this.node),
        (j.width - j.slip.w) / 2,
        j.button.h,
        j.slip.w,
        j.slip.h,
      );
      h(this.slip, j.slip.up, j.slip.slice);
      let z = (B) => (event) => {
          if (event.preventDefault) {
            event.preventDefault();
          }
          this.scrollBy(B * VALUE_10);
          this.stopRepeat();
          this.repeat = setInterval(() => this.scrollBy(B * VALUE_10), VALUE_33);
        },
        A = () => this.stopRepeat();
      this.up.addEventListener("mousedown", z(-1));
      this.down.addEventListener("mousedown", z(1));
      for (let B of [this.up, this.down]) {
        B.addEventListener("mouseup", A);
        B.addEventListener("mouseleave", A);
      }
      viewport.addEventListener("wheel", (event) => {
        if (this.range > 0) {
          if (event.preventDefault) {
            event.preventDefault();
          }
          this.scrollBy(event.deltaY > 0 ? VALUE_20 : -VALUE_20);
        }
      });
      this.slip.addEventListener("mouseenter", () => this.paintSlip("over"));
      this.slip.addEventListener("mouseleave", () => this.paintSlip("up"));
      this.slip.addEventListener("mousedown", (event) => this.startDrag(event));
    }
    paintSlip(k) {
      this.slip.style.borderImageSource = 'url("' + j.slip[k] + "\x22)";
    }
    update(k) {
      let n = this.viewHeight - 2 * j.button.h;
      this.range = Math.max(0, k - this.viewHeight);
      this.node.classList.toggle("hidden", this.range <= 0);
      let h = this.range > 0 ? Math.max(1, (this.viewHeight / k) * (n - j.slip.h)) : j.slip.h;
      this.slip.style.height = h + "px";
      this.slipTravel = n - h;
      this.setOffset(0);
    }
    scrollBy(k) {
      this.setOffset(this.offset + k);
    }
    setOffset(offset) {
      this.offset = Math.max(0, Math.min(this.range, offset));
      this.content.style.top = -this.offset + "px";
      let n = this.range > 0 ? this.offset / this.range : 0;
      this.slip.style.top = j.button.h + this.slipTravel * n + "px";
    }
    startDrag(event) {
      if (this.range <= 0) {
        return;
      }
      if (event.preventDefault) {
        event.preventDefault();
      }
      this.paintSlip("down");
      let clientY = event.clientY || 0,
        offset = this.offset,
        w = (event) => {
          let z = (event.clientY || 0) - clientY;
          this.setOffset(offset + (this.slipTravel > 0 ? (z / this.slipTravel) * this.range : 0));
        },
        x = () => {
          document.removeEventListener("mousemove", w);
          document.removeEventListener("mouseup", x);
          this.paintSlip("up");
        };
      document.addEventListener("mousemove", w);
      document.addEventListener("mouseup", x);
    }
    enableDrag(k) {
      this.drag = { id: -1, y: 0, start: 0, moved: false };
      k.style.touchAction = "none";
      k.addEventListener("pointerdown", (event) => {
        if (!(event.pointerType === "mouse" || this.range <= 0)) {
          this.drag = {
            id: event.pointerId,
            y: event.clientY || 0,
            start: this.offset,
            moved: false,
          };
        }
      });
      k.addEventListener("pointermove", (event) => {
        if (event.pointerId !== this.drag.id) {
          return;
        }
        let q = (event.clientY || 0) - this.drag.y;
        if (Math.abs(q) > 6) {
          this.drag.moved = true;
        }
        if (this.drag.moved) {
          this.setOffset(this.drag.start - q);
        }
      });
      let n = (event) => {
        if (event.pointerId === this.drag.id) {
          this.drag.id = -1;
          if (this.drag.moved) {
            this.drag.until = Date.now() + 300;
          }
        }
      };
      k.addEventListener("pointerup", n);
      k.addEventListener("pointercancel", n);
    }
    dragged() {
      return !!(
        this.drag &&
        ((this.drag.moved && this.drag.id !== -1) ||
          (this.drag.until && Date.now() < this.drag.until))
      );
    }
    stopRepeat() {
      if (this.repeat) {
        clearInterval(this.repeat);
        this.repeat = 0;
      }
    }
    destroy() {
      this.stopRepeat();
      this.node.remove();
    }
  };
export { Scroll as a };
