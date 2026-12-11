import "./009-build-fly.js";
import { a as LABELS119 } from "../equipment/equipment-attributes.js";
import { a as iconPath2, b as icoPath } from "../ui-kit/item-icon-url.js";
import { a as agG, c as agI, d as agJ, e as buildNoicon } from "../ui-kit/item-icon.js";
import { c as artButton } from "../ui-kit/art-button.js";
import {
  e as ajQ,
  f as getHuyChoCua,
  q as VALUE_1_32,
  t as getTouch,
  u as ak6,
} from "../ui-kit/window-placement.js";
import { x as getSrc8 } from "../core/environment.js";
import {
  VALUE_16,
  VALUE_35,
  VALUE_53,
  VALUE_66,
  VALUE_86,
  buildOn,
  buildTipSo,
  buildVan,
  d1,
  eY,
  getShownAt,
  h5,
  offsetHeight,
  set6,
  u1,
} from "./009-build-fly.js";
var TipView = class {
  static descArrived(al1) {
    for (let al2 of set6) {
      if (al2.descPending) {
        al2.refresh();
      } else {
        al2.refresh(al1);
      }
    }
  }
  constructor(al1) {
    set6.add(this);
    this.descPending = false;
    this.root = agG("div", "it-tip it-skin hidden");
    al1.appendChild(this.root);
    this.root2 = agG("div", "it-tip it-tip-compare it-skin hidden");
    al1.appendChild(this.root2);
    this.visible = false;
    this.itemId = 0;
    this.rebuild = null;
    this.anchor = null;
    this.comparing = false;
    this.x = 0;
    this.y = 0;
    this.touch = false;
    this.mk = false;
    this.actions = null;
    this.keepAt = 0;
    this.shownAt = -1000000000;
    this.fresh = false;
    this.hideTimer = 0;
    let al2 = () => {
      this.keepAt = Date.now();
    };
    this.root.addEventListener("pointerdown", al2, true);
    this.root2.addEventListener("pointerdown", al2, true);
    if (typeof document < "u" && typeof document.addEventListener == "function") {
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (
            this.visible &&
            this.touch &&
            !this.root.contains(event.target) &&
            !this.root2.contains(event.target) &&
            !this.sameTouch(event)
          ) {
            this.hide();
          }
        },
        true,
      );
    }
  }
  show(itemId, al2, x, y, al5 = {}) {
    if (artButton.defer(() => this.show(itemId, al2, x, y, al5))) {
      return;
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = 0;
    }
    this.touch = getTouch();
    this.mk = this.touch && buildOn() !== null;
    this.actions =
      this.touch && Array.isArray(al5.actions) && al5.actions.length > 0 ? al5.actions : null;
    this.root.classList.toggle("is-touch", this.touch);
    this.root2.classList.toggle("is-touch", this.touch);
    if (!this.touch) {
      this.root.style.maxHeight = "";
      this.root2.style.maxHeight = "";
    }
    this.itemId = itemId;
    this.anchor = al5.anchor || null;
    this.huyCho();
    if (this.touch) {
      this.huyChoCua = getHuyChoCua(ajQ(this.anchor), () => this.hideNow());
    }
    let compare = al5.compare || null;
    this.rebuild = (al7 = false) => {
      let al8 = al2();
      if (!al8) {
        this.hide();
        return;
      }
      this.fillBox(this.root, al8, this.actions, al7);
      let al9 = compare ? compare() : null;
      this.descPending = !!al8.descPending || !!(al9 && al9.descPending);
      this.comparing = !!al9;
      agI(this.root2, !al9);
      if (al9) {
        this.fillBox(this.root2, al9, null, al7);
      }
      this.place();
    };
    this.x = x;
    this.y = y;
    this.visible = true;
    agI(this.root, false);
    this.rebuild();
    this.shownAt = getShownAt();
    if (this.touch && !this.fresh) {
      this.fresh = true;
      setTimeout(() => {
        this.fresh = false;
      }, 0);
    }
  }
  sameTouch(event) {
    if (this.fresh) {
      return true;
    }
    let timeStamp =
      event && typeof event.timeStamp == "number" && event.isTrusted === true
        ? event.timeStamp
        : -1;
    return timeStamp > 0 && timeStamp <= this.shownAt && getShownAt() - this.shownAt < 1000;
  }
  move(x, y) {
    if (this.visible && !this.anchor) {
      this.x = x;
      this.y = y;
      this.place();
    }
  }
  hide() {
    artButton.dismiss();
    if (this.visible && this.touch) {
      if (this.fresh) {
        return;
      }
      if (!this.hideTimer) {
        let now = Date.now();
        this.hideTimer = setTimeout(() => {
          this.hideTimer = 0;
          if (this.keepAt < now && Date.now() - this.keepAt > 50) {
            this.hideNow();
          }
        }, 0);
      }
      return;
    }
    this.hideNow();
  }
  huyCho() {
    if (this.huyChoCua) {
      this.huyChoCua();
      this.huyChoCua = null;
    }
  }
  hideNow() {
    this.huyCho();
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = 0;
    }
    if (this.visible) {
      this.visible = false;
      this.rebuild = null;
      this.itemId = 0;
      this.anchor = null;
      this.comparing = false;
      agI(this.root, true);
      agI(this.root2, true);
    }
  }
  refresh(al1 = 0) {
    if (this.visible && this.rebuild && (al1 === 0 || al1 === this.itemId || this.comparing)) {
      this.rebuild(true);
    }
  }
  gap(grid) {
    grid.appendChild(agG("div", "it-tip-gap"));
  }
  line(grid, line) {
    let al3 = agG(
      "div",
      "it-tip-line" +
        (line.tone ? " it-tone-" + line.tone : "") +
        (line.tight ? " it-tip-tight" : ""),
    );
    if (line.parts) {
      for (let part of line.parts) {
        let al5 = agG("span", "", part.text);
        if (u1.test(part.color)) {
          al5.style.color = part.color;
        }
        al3.appendChild(al5);
      }
    } else {
      if (!(this.mk && this.nhanGiaTri(al3, line))) {
        al3.textContent = line.text;
        if (line.color && u1.test(line.color)) {
          al3.style.color = line.color;
        }
      }
    }
    grid.appendChild(al3);
    return al3;
  }
  nhanGiaTri(al1, line) {
    let match =
      (String(line.color).toLowerCase() === "#ffffff" ||
        line.tone === "bad" ||
        line.tone === "full") &&
      eY.exec(line.text);
    return match
      ? (al1.append(
          agG("span", "it-tip-lb", /[:：]$/.test(match[1]) ? match[1] : match[1] + ":"),
          "\x20",
          agG("span", "it-tip-gt" + (line.tone === "bad" ? " is-bad" : ""), match[2]),
        ),
        true)
      : false;
  }
  stars(grid, stars, star11 = false) {
    let al4 = agG("div", "it-tip-stars" + (stars.length === 0 && !star11 ? " is-empty" : ""));
    for (let star of stars) {
      al4.appendChild(agG("span", star > 0 ? "it-star" : "it-star it-star-fail"));
    }
    if (star11) {
      al4.appendChild(agG("span", "it-star it-star-hammer"));
    }
    grid.appendChild(al4);
  }
  zhanwen(grid, line) {
    let tipZwElement = agG("div", "it-tip-zw"),
      src = getSrc8("/res/ui/zhanwen/" + line.zhanwen + ".png"),
      tipZwImgElement = agG("div", "it-tip-zw-img");
    tipZwImgElement.style.backgroundImage = 'url("' + src + "\x22)";
    let tipZwImgElement2 = agG("div", "it-tip-zw-img is-gray");
    tipZwImgElement2.style.backgroundImage = 'url("' + src + "\x22)";
    tipZwImgElement2.style.clipPath =
      "inset(0 0 0 " + Math.round(Math.max(0, Math.min(1, line.pct)) * 1000) / 10 + "%)";
    tipZwElement.appendChild(tipZwImgElement);
    tipZwElement.appendChild(tipZwImgElement2);
    grid.appendChild(tipZwElement);
  }
  desc(id, al2) {
    let tipDescElement = agG("div", "it-tip-desc");
    if (al2.desc && al2.desc.length > 0) {
      for (let al4 of al2.desc) {
        let al5 = agG("span", "", al4.text);
        if (al4.color && u1.test(al4.color)) {
          al5.style.color = al4.color;
        }
        tipDescElement.appendChild(al5);
      }
    } else {
      if (al2.descPending) {
        tipDescElement.classList.add("it-tone-dim");
        tipDescElement.textContent = "...";
      }
    }
    id.appendChild(tipDescElement);
    id.appendChild(agG("div", "it-tip-rule"));
  }
  fillBox(root, al2, actions, al4 = false) {
    if (!this.touch) {
      this.fill(root, al2);
      return;
    }
    let element = al4 ? root.querySelector(":scope > .it-tip-scroll.mk-van") : null;
    for (let childNode of [...root.childNodes]) {
      if (childNode !== element) {
        childNode.remove();
      }
    }
    root.style.minHeight = "";
    let min = agG("div", "it-tip-scroll");
    if (element) {
      min.dataset.mkVan = "1";
    }
    root.appendChild(min);
    this.fill(min, al2);
    if (this.mk) {
      buildTipSo(min);
    }
    let element2 = min.querySelector(".it-tip-icon");
    if (element2) {
      min.insertBefore(element2, min.firstChild);
    }
    if (element) {
      element.style.minHeight = min.style.minHeight;
      element.querySelector(":scope > .mk-van-noi").replaceChildren(...min.childNodes);
      min.remove();
    } else {
      buildVan(min);
    }
    let tipXElement = agG("div", "it-tip-x");
    tipXElement.setAttribute("role", "button");
    tipXElement.setAttribute("aria-label", "Đóng");
    tipXElement.addEventListener("click", () => this.hideNow());
    root.appendChild(tipXElement);
    if (actions) {
      let tipActsElement = agG("div", "it-tip-acts");
      for (let action of actions) {
        let tipActElement = agG("div", "it-tip-act vl-btn", action.label);
        tipActElement.setAttribute("role", "button");
        tipActElement.addEventListener("click", () => {
          this.hideNow();
          action.action();
        });
        tipActsElement.appendChild(tipActElement);
      }
      root.appendChild(tipActsElement);
    }
  }
  fill(min, al2) {
    agJ(min);
    let grid = agG("div", "it-tip-top");
    min.appendChild(grid);
    if (al2.worn) {
      this.gap(grid);
    }
    let tipNameElement = agG("div", "it-tip-name"),
      al5 = agG("span", "", al2.name);
    al5.style.color = al2.nameColor;
    tipNameElement.appendChild(al5);
    if (al2.worn) {
      tipNameElement.appendChild(agG("span", "it-tip-worn", "[" + LABELS119["已装备"] + "]"));
    }
    grid.appendChild(tipNameElement);
    this.gap(grid);
    let icon = agG("div", "it-tip-icon");
    buildNoicon(icon, icoPath(al2.iconBig));
    icon.classList.toggle("it-expired", !!al2.expired);
    if (al2.expired && !icon.classList.contains("it-noicon")) {
      let icon2 = agG("div", "it-tip-icon-xam");
      buildNoicon(icon2, icoPath(al2.iconBig));
      icon.appendChild(icon2);
    }
    min.appendChild(icon);
    let grid2 = grid,
      lines = al2.lines;
    for (let index = 0; index < lines.length; index++) {
      let line = lines[index];
      if (line.rule) {
        grid.classList.add("has-desc");
        this.desc(min, al2);
        grid2 = min;
      } else {
        if (line.gap) {
          this.gap(grid2);
        } else {
          if (line.zhanwen) {
            this.zhanwen(grid2, line);
          } else {
            if (line.stars) {
              this.stars(grid2, line.stars, line.star11);
              this.gap(grid2);
            } else {
              let ald = this.line(grid2, line);
              if (line.gemIcon !== undefined) {
                let icon = agG("span", "it-tip-gemico");
                buildNoicon(icon, iconPath2(line.gemIcon));
                ald.classList.add("has-gemico");
                ald.appendChild(icon);
              }
              if (line.goldDiamond) {
                ald.appendChild(
                  agG("span", "it-tip-diamond is-gold" + (line.goldOn ? "" : " is-off")),
                );
              }
              if (line.tone === "star") {
                let alf = agG("span", "it-tip-diamond" + (line.diamond ? "" : " is-off"));
                if (line.parts && line.parts.length > 1) {
                  ald.classList.add("it-tip-star11");
                  ald.insertBefore(alf, ald.children[1]);
                  ald.insertBefore(agG("span", "it-tip-diamond"), ald.children[2]);
                } else {
                  ald.appendChild(alf);
                }
                let line2 = lines[index + 1];
                if (line2 && line2.stars) {
                  this.stars(grid2, line2.stars, line2.star11);
                  index++;
                } else {
                  this.stars(grid2, []);
                }
                this.gap(grid2);
              }
            }
          }
        }
      }
    }
    min.style.minHeight = "";
    let al9 = (min.offsetHeight || 0) - 20;
    if (al2.iconBig > 0 && al9 > 0 && al9 <= VALUE_66) {
      min.style.minHeight = al9 + 20 + VALUE_66 - 30 + "px";
    }
  }
  fitTouch() {
    let documentElement = typeof document < "u" ? document.documentElement : null,
      al2 = (alc) =>
        documentElement ? Number.parseFloat(documentElement.style.getPropertyValue(alc)) : NaN,
      al3 = al2("--vl-scale") > 0 ? al2("--vl-scale") : 1,
      al4 = Math.min(1.5, Math.max(1, al2("--vl-text-k") || 1)),
      innerWidth = typeof window < "u" ? window.innerWidth : 1000,
      innerHeight = typeof window < "u" ? window.innerHeight : 480,
      al7 = this.comparing ? [this.root, this.root2] : [this.root],
      al8 = buildOn();
    if (al8) {
      let alc = (720 + 2 * al8.ey) * al8.k * al8.vs - 2 * VALUE_86;
      for (let ald of al7) {
        ald.style.maxHeight = Math.max(120, Math.floor(alc / h5)) + "px";
      }
      return;
    }
    let al9 = al7.reduce((total, alf) => total + (alf.offsetWidth || 300), 0),
      ala = Math.max(0.5, Math.min((VALUE_1_32 * al4) / al3, (innerWidth - 16) / al9)),
      alb = Math.max(120, Math.floor((innerHeight - 16) / ala));
    for (let ale of al7) {
      ale.style.maxHeight = alb + "px";
    }
  }
  shrinkTall(root, offsetHeight, innerHeight) {
    if (innerHeight > 0 && offsetHeight > innerHeight - 8) {
      root.style.transformOrigin = "0 0";
      root.style.scale = String((innerHeight - 8) / offsetHeight);
      root.style.top = "4px";
    }
  }
  place() {
    if (this.touch) {
      this.fitTouch();
    }
    let root = this.root;
    root.style.scale = "";
    let offsetWidth = root.offsetWidth || 0,
      offsetHeight2 = root.offsetHeight || 0,
      innerWidth = typeof window < "u" ? window.innerWidth : 0,
      innerHeight = typeof window < "u" ? window.innerHeight : 0,
      rect =
        this.anchor && typeof this.anchor.getBoundingClientRect == "function"
          ? this.anchor.getBoundingClientRect()
          : null,
      al7 = rect || (this.comparing ? { left: this.x, top: this.y } : null);
    if (al7) {
      let left = Math.round(al7.left),
        top = Math.round(al7.top),
        alc,
        ald;
      if (this.comparing) {
        let root2 = this.root2,
          offsetWidth2 = root2.offsetWidth || 0,
          offsetHeight3 = root2.offsetHeight || 0,
          ali;
        if (offsetWidth + offsetWidth2 + offsetHeight > innerWidth - left - VALUE_35) {
          alc = left - offsetWidth;
          ali = left - offsetHeight - offsetWidth - offsetWidth2;
        } else {
          alc = left + VALUE_35;
          ali = left + VALUE_35 + offsetHeight + offsetWidth;
        }
        ald =
          Math.max(offsetHeight2, offsetHeight3) > innerHeight - top - VALUE_35
            ? top - offsetHeight2
            : top + VALUE_53;
        if (ald < 0) {
          ald = 20;
        }
        root2.style.left = ali + "px";
        root2.style.top = ald + "px";
      } else {
        alc = offsetWidth > innerWidth - left - VALUE_35 ? left - offsetWidth : left + VALUE_35;
        ald = offsetHeight2 > innerHeight - top - VALUE_35 ? top - offsetHeight2 : top + VALUE_53;
        if (ald < 0) {
          ald = 120;
        }
        if (innerHeight > 0 && ald + offsetHeight2 > innerHeight) {
          ald = Math.max(0, innerHeight - offsetHeight2);
        }
      }
      root.style.left = alc + "px";
      root.style.top = ald + "px";
      this.shrinkTall(root, offsetHeight2, innerHeight);
      let ale = rect || { left: left, top: top };
      if (this.comparing) {
        let root2 = this.root2,
          root3 = (Number.parseFloat(root2.style.left) || 0) < alc ? [root2, root] : [root, root2];
        if (!d1(root3, ale)) {
          ak6(root3, rect);
        }
      } else {
        if (!d1([root], ale)) {
          ak6(root, rect);
        }
      }
      return;
    }
    let al8 = this.x + VALUE_16,
      al9 = this.y + VALUE_16;
    if (innerWidth > 0 && al8 + offsetWidth > innerWidth) {
      al8 = this.x - VALUE_16 - offsetWidth;
    }
    if (innerHeight > 0 && al9 + offsetHeight2 > innerHeight) {
      al9 = innerHeight - offsetHeight2 - 4;
    }
    root.style.left = Math.max(0, al8) + "px";
    root.style.top = Math.max(0, al9) + "px";
    this.shrinkTall(root, offsetHeight2, innerHeight);
    if (!d1([root], { left: this.x, top: this.y })) {
      ak6(root);
    }
  }
};
export { TipView };
