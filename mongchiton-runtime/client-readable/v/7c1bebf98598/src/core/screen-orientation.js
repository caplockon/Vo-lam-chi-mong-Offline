var RotView = class {
  constructor(win, doc) {
    this.win = win;
    this.doc = doc;
    this.on = false;
    this.sw = 0;
    this.sh = 0;
    this.installed = false;
    this.nativeW = () => {
      let documentElement = doc.documentElement;
      return documentElement && documentElement.clientWidth > 0
        ? documentElement.clientWidth
        : win.innerWidth;
    };
    this.nativeH = () => {
      let documentElement = doc.documentElement;
      return documentElement && documentElement.clientHeight > 0
        ? documentElement.clientHeight
        : win.innerHeight;
    };
  }
  physical() {
    return { w: this.nativeW(), h: this.nativeH() };
  }
  install() {
    if (this.installed) {
      return;
    }
    this.installed = true;
    let j = this,
      win = this.win,
      doc = this.doc,
      r = (M, N) => {
        let ownPropertyDescriptor = M ? Object.getOwnPropertyDescriptor(M, N) : undefined;
        return ownPropertyDescriptor &&
          typeof ownPropertyDescriptor.get == "function" &&
          ownPropertyDescriptor.configurable
          ? ownPropertyDescriptor
          : null;
      },
      s = (M, N, P, Q) => {
        let R = r(M, N),
          S = r(M, P);
        if (!(!R || !S)) {
          try {
            Object.defineProperty(M, N, {
              configurable: true,
              enumerable: R.enumerable,
              get() {
                return j.on && !(Q && this.isTrusted === false)
                  ? S.get.call(this)
                  : R.get.call(this);
              },
            });
            Object.defineProperty(M, P, {
              configurable: true,
              enumerable: S.enumerable,
              get() {
                return j.on && !(Q && this.isTrusted === false)
                  ? j.sw - R.get.call(this)
                  : S.get.call(this);
              },
            });
          } catch {}
        }
      },
      u = win.MouseEvent ? win.MouseEvent.prototype : null;
    s(u, "clientX", "clientY", true);
    s(u, "pageX", "pageY", true);
    s(u, "x", "y", true);
    let z = win.Touch ? win.Touch.prototype : null;
    s(z, "clientX", "clientY", false);
    s(z, "pageX", "pageY", false);
    let A = win.Element ? win.Element.prototype : null;
    if (A && typeof A.getBoundingClientRect == "function") {
      let getBoundingClientRect = A.getBoundingClientRect,
        dOMRect = win.DOMRect;
      try {
        A.getBoundingClientRect = function () {
          let P = getBoundingClientRect.call(this);
          if (!j.on) {
            return P;
          }
          let top = P.top,
            R = j.sw - P.right;
          return typeof dOMRect == "function"
            ? new dOMRect(top, R, P.height, P.width)
            : {
                x: top,
                y: R,
                left: top,
                top: R,
                width: P.height,
                height: P.width,
                right: top + P.height,
                bottom: R + P.width,
              };
        };
      } catch {}
    }
    let B = win.Document ? win.Document.prototype : null;
    for (let P of ["elementFromPoint", "elementsFromPoint"]) {
      if (!B || typeof B[P] != "function") {
        continue;
      }
      let Q = B[P];
      try {
        B[P] = function (R, S) {
          return j.on ? Q.call(this, j.sw - S, R) : Q.call(this, R, S);
        };
      } catch {}
    }
    let ownPropertyDescriptor =
        Object.getOwnPropertyDescriptor(win, "innerWidth") ||
        r(win.Window ? win.Window.prototype : null, "innerWidth"),
      ownPropertyDescriptor2 =
        Object.getOwnPropertyDescriptor(win, "innerHeight") ||
        r(win.Window ? win.Window.prototype : null, "innerHeight"),
      documentElement = doc.documentElement,
      F = r(A, "clientWidth"),
      G = r(A, "clientHeight"),
      I =
        ownPropertyDescriptor && typeof ownPropertyDescriptor.get == "function"
          ? () => ownPropertyDescriptor.get.call(win)
          : null,
      J =
        ownPropertyDescriptor2 && typeof ownPropertyDescriptor2.get == "function"
          ? () => ownPropertyDescriptor2.get.call(win)
          : null,
      K = F ? () => F.get.call(documentElement) : null,
      L = G ? () => G.get.call(documentElement) : null;
    if (I && J) {
      try {
        Object.defineProperty(win, "innerWidth", {
          configurable: true,
          get: () => (j.on ? J() : I()),
        });
        Object.defineProperty(win, "innerHeight", {
          configurable: true,
          get: () => (j.on ? I() : J()),
        });
      } catch {}
    }
    if (K && L && documentElement) {
      try {
        Object.defineProperty(documentElement, "clientWidth", {
          configurable: true,
          get: () => (j.on ? L() : K()),
        });
        Object.defineProperty(documentElement, "clientHeight", {
          configurable: true,
          get: () => (j.on ? K() : L()),
        });
        this.nativeW = () => (K() > 0 ? K() : I ? I() : 0);
        this.nativeH = () => (L() > 0 ? L() : J ? J() : 0);
      } catch {}
    }
  }
  set(d, f, g) {
    if (d === this.on && (!d || (f === this.sw && g === this.sh))) {
      return false;
    }
    this.on = d;
    this.sw = d ? f : 0;
    this.sh = d ? g : 0;
    let body = this.doc.body,
      documentElement = this.doc.documentElement;
    if (body && body.style) {
      if (d) {
        body.style.position = "absolute";
        body.style.left = "0";
        body.style.top = "0";
        body.style.width = g + "px";
        body.style.height = f + "px";
        body.style.transformOrigin = "0 0";
        body.style.transform = "translateX(" + f + "px) rotate(90deg)";
      } else {
        body.style.position = "";
        body.style.left = "";
        body.style.top = "";
        body.style.width = "";
        body.style.height = "";
        body.style.transformOrigin = "";
        body.style.transform = "";
      }
    }
    if (documentElement && documentElement.classList) {
      documentElement.classList.toggle("vl-rot", d);
    }
    let win = this.win;
    if (
      typeof win.Event == "function" &&
      typeof win.dispatchEvent == "function" &&
      typeof win.setTimeout == "function"
    ) {
      win.setTimeout(() => win.dispatchEvent(new win.Event("resize")), 0);
    }
    return true;
  }
};
export { RotView as a };
