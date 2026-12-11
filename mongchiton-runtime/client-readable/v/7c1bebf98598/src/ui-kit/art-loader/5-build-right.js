import "./4-build-scroll.js";
import { f as getBox } from "../alert-dialog.js";
import { t as getTouch } from "../window-placement.js";
import { a as s } from "../../core/event-bus.js";
import {
  $i,
  E,
  Ki,
  LENH_GM,
  P,
  Qi,
  Uo,
  VALUE_10,
  VALUE_1002,
  VALUE_102,
  VALUE_15002,
  VALUE_22,
  VALUE_23,
  VALUE_24,
  VALUE_2502,
  VALUE_26,
  VALUE_3000,
  VALUE_30002,
  VALUE_3700,
  VALUE_4,
  VALUE_40000,
  VALUE_42,
  VALUE_43,
  VALUE_44,
  VALUE_5,
  VALUE_5000,
  VALUE_5002,
  VALUE_52,
  VALUE_53,
  VALUE_55,
  VALUE_7,
  VALUE_8,
  VALUE_8000,
  an,
  buildTouch,
  buildTouch2,
  fn,
  getPanelSau,
  max,
  max2,
  set11,
  type,
  type2,
  type3,
  type4,
  type5,
} from "./4-build-scroll.js";
function buildOut(a7, a8) {
  if (!a8) {
    a7.remove();
    return;
  }
  a7.classList.add("tip-out");
  setTimeout(() => a7.remove(), VALUE_2502);
}
var buildSwitch = () => {};
function buildRight(root) {
  let now = 0,
    now2 = 0,
    now3 = 0;
  if (typeof document < "u") {
    document.addEventListener(
      "pointerdown",
      (event) => {
        now = Date.now();
        let target = event && event.target;
        if (!(target && typeof target.closest == "function" && target.closest(Ki))) {
          now2 = now;
        }
      },
      true,
    );
  }
  function ab(payload, now4) {
    return payload.beQuan
      ? false
      : payload.noi === true
        ? true
        : payload.tuBao
          ? false
          : payload.tuCo
            ? now4 - now3 <= VALUE_5002
            : payload.srv && set11.has(payload.type)
              ? false
              : now4 - (payload.srv ? now2 : now) <= VALUE_15002;
  }
  let root2 = E("tip-right hidden", root),
    root3 = E("tip-right-body t-sys-tip", root2),
    list = [],
    timer = 0;
  function ah(span, textContent) {
    if (textContent.includes("ξ")) {
      an(span, textContent);
    } else {
      span.textContent = textContent;
    }
  }
  function buildRightLine(text, noi = true, tuCo = false) {
    let VALUE_102 = buildTouch2() ? 0 : VALUE_10;
    for (
      list.push({ text: text, noi: noi, tuCo: tuCo, at: Date.now() });
      list.length > VALUE_102 + 1;
    ) {
      list.shift();
    }
    root3.textContent = "";
    for (let b2 of list) {
      ah(E("tip-right-line" + (b2.noi ? "" : " tip-tu-co"), root3), b2.text);
    }
    root2.classList.remove("hidden");
    root2.classList.add("tip-right-fade");
    root2.classList.toggle("tip-lai");
    clearTimeout(timer);
    timer = setTimeout(() => {
      list.length = 0;
      root3.textContent = "";
      root2.classList.add("hidden");
    }, VALUE_40000);
  }
  function buildTuCo(now) {
    list.forEach((item, index) => {
      if (item.tuCo && !item.noi && now - item.at <= VALUE_5002) {
        item.noi = true;
        let b1 = root3.children[index];
        if (b1) {
          b1.classList.remove("tip-tu-co");
        }
      }
    });
  }
  let root4 = E("tip-roll hidden", root),
    root5 = E("tip-roll-strip", root4),
    centerUpElement = E("tip-center-up t-tip-center-up hidden", root),
    root6 = E("tip-switch", root),
    root7 = E("tip-center", root),
    root8 = E("tip-foot", root),
    list2 = [];
  function ax(aY, now) {
    return aY.lift + VALUE_1002 * Math.min(1, Math.max(0, now - aY.at) / VALUE_5000);
  }
  function ay(record, aZ) {
    let index = list2.indexOf(record);
    if (index >= 0) {
      list2.splice(index, 1);
    }
    clearTimeout(record.timer);
    buildOut(record.el, aZ);
  }
  function az() {
    let touch = buildTouch(),
      aZ = root6.offsetTop + max2 * touch + VALUE_44;
    return Math.max(max, (root8.offsetTop - aZ) / touch - VALUE_1002);
  }
  function aA(aY) {
    let float = Number.parseFloat(getComputedStyle(aY[0].firstChild).lineHeight) || 16,
      b0 = Math.max(
        1,
        Math.floor((root.clientHeight - root8.offsetTop - VALUE_42) / buildTouch() / float),
      );
    for (let b1 of aY) {
      let style = b1.firstChild.style;
      style.display = "-webkit-box";
      style.webkitBoxOrient = "vertical";
      style.webkitLineClamp = String(b0);
      style.overflow = "hidden";
    }
  }
  let list3 = [],
    panelSau = getPanelSau(buildFootLine);
  function aD(text, noi = true) {
    list3.push({ text: text, noi: noi });
    if (list3.length > VALUE_5) {
      list3.shift();
    }
    panelSau();
  }
  function buildFootLine() {
    let aY = list3.splice(0).map(({ text, noi }) => {
      let root = E("tip-foot-line" + (noi ? "" : " tip-tu-co"), root8),
        footRiseElement = E("tip-foot-rise t-tip-foot", root);
      footRiseElement.textContent = text;
      return root;
    });
    if (buildTouch2() && aY.length) {
      aA(aY);
    }
    let aZ = aY.map((item) => item.offsetHeight || max2),
      b0 = aY.length === 0 ? 0 : az(),
      now = Date.now();
    aY.forEach((item, index) => {
      let h = aZ[index],
        b5 = list2[list2.length - 1];
      if (b5) {
        let b7 = b5.h + VALUE_23 - ax(b5, now);
        if (b7 > 0) {
          for (let b8 of list2) {
            b8.lift += b7;
            b8.el.style.top = -b8.lift + "px";
          }
        }
      }
      let record = { el: item, at: now, lift: 0, h: h, timer: 0 };
      for (
        record.timer = setTimeout(() => ay(record, false), VALUE_5000), list2.push(record);
        list2.length > VALUE_5 || (list2.length > 1 && list2[0].lift > b0);
      ) {
        ay(list2[0], true);
      }
    });
  }
  function buildOut2() {
    let children = [...root6.children].filter((item) => !item.classList.contains("tip-out")),
      aZ = 0;
    for (let b0 = children.length - 1; b0 >= 0; b0--) {
      let b1 = children[b0];
      if (b0 < children.length - 1) {
        aZ -= Math.max(max2, (b1.offsetHeight || 0) + 2);
      }
      b1.style.top = aZ + "px";
    }
    if (
      children.length > 1 &&
      buildTouch2() &&
      root6.offsetTop + (Number.parseFloat(children[0].style.top) || 0) * buildTouch() < VALUE_43
    ) {
      children[0].remove();
      buildOut2();
    }
  }
  function buildSwitchLine(textContent, noi = true, b0 = false) {
    for (; root6.children.length >= VALUE_52;) {
      root6.firstChild.remove();
    }
    let b1 = root6.children.length === 0,
      b2 = E(
        "tip-switch-line t-tip-switch" +
          (b1 && !buildTouch2() ? " tip-switch-rise" : "") +
          (noi ? "" : " tip-tu-co") +
          (b0 ? " tip-switch-lau" : ""),
        root6,
      );
    b2.textContent = textContent;
    buildOut2();
    setTimeout(
      () => {
        b2.remove();
        buildOut2();
      },
      b0 ? VALUE_8000 : VALUE_3700,
    );
  }
  let root9 = null;
  function aI() {
    if (!root9) {
      return;
    }
    let touch = buildTouch(),
      aZ = centerUpElement.classList.contains("hidden")
        ? 0
        : Math.max(
            0,
            (centerUpElement.offsetTop + centerUpElement.offsetHeight * touch - root9.offsetTop) /
              touch +
              2,
          );
    for (let b0 of root9.children) {
      b0.style.top = aZ + "px";
      aZ += Math.max(max2, (b0.offsetHeight || 0) + 2);
    }
  }
  buildSwitch = (aY) => {
    if (buildTouch2() && fn("loa")) {
      return;
    }
    for (root9 ||= E("tip-switch tip-loa", root); root9.children.length >= VALUE_52;) {
      root9.firstChild.remove();
    }
    let switchLineElement = E("tip-switch-line t-tip-switch t-tip-loa", root9);
    aY(switchLineElement);
    aI();
    setTimeout(() => {
      switchLineElement.remove();
      aI();
    }, VALUE_3700);
  };
  let list4 = [],
    aK = false;
  function buildCenterLine() {
    if (list4.length === 0) {
      aK = false;
      return;
    }
    let aY = list4.shift(),
      aZ = E("tip-center-line t-tip-center" + (aY.noi ? "" : " tip-tu-co"), root7);
    aZ.textContent = aY.text;
    if (buildTouch2()) {
      Qi(aZ, root7.offsetWidth || window.innerWidth);
    }
    aK = true;
    setTimeout(() => {
      aZ.remove();
      buildCenterLine();
    }, VALUE_3000);
  }
  function aM(text, noi = true) {
    list4.push({ text: text, noi: noi });
    if (!aK) {
      buildCenterLine();
    }
  }
  function buildTuCo2(textContent, noi = true) {
    centerUpElement.textContent = textContent;
    centerUpElement.classList.toggle("tip-tu-co", !noi);
    centerUpElement.classList.toggle("hidden", textContent === "");
    aI();
  }
  let list5 = [],
    offsetWidth = 0,
    aQ = 0,
    frameRequest = 0;
  function aS(aY) {
    let aZ = aQ ? Math.min(0.25, (aY - aQ) / 1000) : 0;
    for (
      aQ = aY, offsetWidth -= VALUE_55 * aZ;
      list5.length &&
      offsetWidth + list5[0].x + (list5[0].w = list5[0].el.offsetWidth || list5[0].w) < 0 &&
      list5[0].w > 0;
    ) {
      list5.shift().el.remove();
    }
    if (list5.length === 0) {
      frameRequest = 0;
      root4.classList.add("hidden");
      return;
    }
    root5.style.transform = "translateX(" + offsetWidth + "px)";
    frameRequest = requestAnimationFrame(aS);
  }
  function buildRollItem(text) {
    let offsetWidth2 = root4.offsetWidth || Math.max(window.innerWidth * 0.55, 200);
    if (list5.length === 0) {
      root4.classList.remove("hidden");
      offsetWidth = root4.offsetWidth || offsetWidth2;
    }
    let span = E("tip-roll-item t-tip-roll", root5);
    ah(span, text);
    let max = (root4.offsetWidth || offsetWidth2) - offsetWidth,
      b2 = list5[list5.length - 1],
      x = b2 ? Math.max(max, b2.x + (b2.el.offsetWidth || b2.w) + VALUE_53) : max;
    for (
      span.style.left = x + "px", list5.push({ el: span, x: x, w: span.offsetWidth || 0 });
      list5.length > VALUE_102;
    ) {
      list5.shift().el.remove();
    }
    root5.style.transform = "translateX(" + offsetWidth + "px)";
    if (!frameRequest) {
      aQ = 0;
      frameRequest = requestAnimationFrame(aS);
    }
  }
  function aU(type, text) {
    if (!(
      typeof P.system == "function" && P.system({ label: LENH_GM, text: text, error: type === 1 })
    )) {
      buildRightLine(text);
    }
  }
  function buildAlert(text) {
    getBox({
      title: "",
      text: text.replace(/<br\s*\/?>/gi, "\x0a").replace(/<[^>]*>/g, ""),
      cls: "notice-alert",
      root: root,
    });
  }
  function aW(text) {
    if (typeof P.system == "function") {
      P.system({ label: "", text: text, error: false });
    }
  }
  let record = { text: "", at: 0, type: -1, cap: false };
  s.on("notice", (payload) => {
    let { type: type6, text, gm: b1 } = payload;
    if (typeof text != "string" || Uo.on) {
      return;
    }
    let now = Date.now(),
      noi = ab(payload, now);
    if (noi && payload.srv) {
      now3 = now;
      buildTuCo(now);
    }
    let b4 = (first) => buildTouch2() && fn(first) && !/bảo trì/i.test(text);
    if (type6 === VALUE_8) {
      buildTuCo2(b4("ghim") ? "" : text, noi);
      buildOut2();
      return;
    }
    if (text === "") {
      return;
    }
    if (b1 && (type6 === 0 || type6 === 1)) {
      aU(type6, text);
      return;
    }
    let b5 = $i.vaoDanhSach && !payload.gap,
      emitNoticePhai = () =>
        s.emit("notice:phai", {
          type: type6,
          text: text,
          noi: noi,
          tuCo: !!payload.tuCo,
          beQuan: !!payload.beQuan,
          loai: payload.loai,
          so: payload.so,
        }),
      b7 = () => {
        if (
          text === record.text &&
          type6 !== record.type &&
          !record.cap &&
          now - record.at <= VALUE_30002
        ) {
          record.cap = true;
          return;
        }
        record.text = text;
        record.at = now;
        record.type = type6;
        record.cap = false;
        emitNoticePhai();
      };
    switch (type6) {
      case VALUE_4:
        if (!b4("chay")) {
          buildRollItem(text);
        }
        b7();
        break;
      case type3:
        if (!b4("vang")) {
          buildSwitchLine(text, noi);
        }
        if (b5) {
          b7();
        }
        break;
      case VALUE_26:
        buildSwitchLine(text, true, true);
        b7();
        break;
      case VALUE_7:
        if (!b4("do")) {
          aM(text, noi);
        }
        break;
      case VALUE_22:
        if (!b4("chan")) {
          aD(text, noi);
        }
        if (b5) {
          emitNoticePhai();
        }
        break;
      case type2:
      case type4:
      case type5:
        if (!b4("phai")) {
          buildRightLine(text, noi, !!payload.tuCo);
        }
        emitNoticePhai();
        break;
      case type:
        buildAlert(text);
        break;
      case VALUE_24:
        if (b4("chat")) {
          emitNoticePhai();
        } else {
          aW(text);
        }
        break;
      default:
        if (!b4("chan0")) {
          aD(text, noi);
          if (!buildTouch2()) {
            buildRightLine(text, noi);
          }
        }
        emitNoticePhai();
        break;
    }
  });
}
var VALUE_18 = 18;
var VALUE_182 = 18;
var max3 = 36;
var VALUE_20 = 20;
var VALUE_103 = 10;
var VALUE_5003 = 500;
var VALUE_33 = 33;
var VALUE_82 = 8;
var VALUE_0_25 = 0.25;
var VALUE_0_95 = 0.95;
var VALUE_0_02 = 0.02;
function sc(scroll, h = scroll.height) {
  let a9 = Math.max(1, h - 2 * VALUE_18),
    aa =
      scroll.range > 0
        ? Math.min(a9, Math.max(max3, (scroll.height / (scroll.height + scroll.range)) * a9))
        : 20;
  scroll.slip.style.height = aa + "px";
  scroll.slipTravel = Math.max(0, a9 - aa);
  scroll.setOffset(scroll.offset);
}
var Scroll = class {
  constructor(a7) {
    this.content = a7.content;
    this.horizontal = !!a7.horizontal;
    this.vuot = !!a7.vuot;
    this.fling = 0;
    this.onScroll = a7.onScroll || null;
    this.viewport = a7.viewport;
    this.height = a7.height;
    this.range = 0;
    this.offset = 0;
    this.slipTravel = 0;
    this.holdTimer = 0;
    this.repeatTimer = 0;
    let element = document.createElement("div");
    element.className = this.horizontal ? "vsb vsb-h hidden" : "vsb hidden";
    element.style.left = a7.x + "px";
    element.style.top = a7.y + "px";
    element.style.height = a7.height + "px";
    let element2 = document.createElement("div");
    element2.className = "vsb-track";
    this.up = this.button("vsb-up", "Cuộn lên", -1);
    this.down = this.button("vsb-down", "Cuộn xuống", 1);
    this.slip = document.createElement("div");
    this.slip.className = "vsb-slip";
    this.slip.style.top = VALUE_18 + "px";
    this.slip.style.height = VALUE_182 + "px";
    element.append(element2, this.up, this.down, this.slip);
    a7.parent.append(element);
    this.node = element;
    a7.viewport.addEventListener("wheel", (event) => {
      this.refit();
      if (this.range <= 0) {
        return;
      }
      if (event.preventDefault) {
        event.preventDefault();
      }
      let deltaX = this.horizontal && !event.deltaY ? event.deltaX : event.deltaY;
      this.wheel(deltaX > 0 ? 1 : -1);
    });
    this.slip.addEventListener("pointerdown", (event) => this.startDrag(event));
    element.addEventListener("pointerdown", (event) => {
      if (event.target === element || event.target === element2) {
        this.startSwipe(event);
      }
    });
    if (a7.viewport.classList) {
      a7.viewport.classList.add("vl-swipe");
    }
    a7.viewport.addEventListener("pointerdown", (event) => this.startSwipe(event));
    if (getTouch() && typeof ResizeObserver == "function") {
      let resizeObserver = new ResizeObserver(() => this.refit());
      resizeObserver.observe(a7.viewport);
      resizeObserver.observe(a7.content);
    }
  }
  button(className, a8, a9) {
    let button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", a8);
    let ab = () => this.stopHold();
    button.addEventListener("pointerdown", (event) => {
      if (event.preventDefault) {
        event.preventDefault();
      }
      this.refit();
      this.step(a9 * VALUE_103);
      this.stopHold();
      this.holdTimer = setTimeout(() => {
        this.repeatTimer = setInterval(() => this.step(a9 * VALUE_103), VALUE_33);
      }, VALUE_5003);
    });
    button.addEventListener("pointerup", ab);
    button.addEventListener("pointerleave", ab);
    button.addEventListener("pointercancel", ab);
    return button;
  }
  stopHold() {
    clearTimeout(this.holdTimer);
    clearInterval(this.repeatTimer);
    this.holdTimer = 0;
    this.repeatTimer = 0;
  }
  get visible() {
    return this.range > 0;
  }
  update(declared, a8 = false) {
    let offset = a8 ? this.offset : 0;
    this.declared = declared;
    if (getTouch()) {
      let height = (this.horizontal ? this.viewport.clientWidth : this.viewport.clientHeight) || 0;
      if (height > 0 && height !== this.height) {
        this.height = height;
        this.node.style.height = height + "px";
      }
      let ac = this.horizontal
        ? Math.max(this.content.offsetWidth || 0, this.content.scrollWidth || 0)
        : Math.max(this.content.offsetHeight || 0, this.content.scrollHeight || 0);
      if (ac > declared) {
        declared = ac;
      }
    }
    this.range = Math.max(0, Math.ceil(declared) - this.height);
    this.node.classList.toggle("hidden", this.range <= 0);
    if (this.viewport.style) {
      this.viewport.style.touchAction =
        this.canSwipe() && this.range > 0 ? (this.horizontal ? "pan-y" : "none") : "";
      this.node.style.touchAction = this.canSwipe() ? "none" : "";
    }
    let max = VALUE_182;
    if (this.range > 0) {
      max = Math.max(1, (this.height / declared) * (this.height - VALUE_182 - 2 * VALUE_18));
      if (getTouch()) {
        max = Math.min(Math.max(max, max3), Math.max(1, this.height - 2 * VALUE_18));
      }
    }
    this.slip.style.height = max + "px";
    this.slipTravel = Math.max(0, this.height - max - 2 * VALUE_18);
    this.setOffset(offset);
  }
  refit() {
    if (!getTouch() || this.declared === undefined) {
      return;
    }
    let a7 = this.horizontal
        ? Math.max(this.declared, this.content.offsetWidth || 0, this.content.scrollWidth || 0)
        : Math.max(this.declared, this.content.offsetHeight || 0, this.content.scrollHeight || 0),
      a8 =
        (this.horizontal ? this.viewport.clientWidth : this.viewport.clientHeight) || this.height;
    if (Math.max(0, Math.ceil(a7) - a8) !== this.range) {
      this.update(this.declared, true);
    }
  }
  wheel(a7) {
    this.step(a7 * VALUE_20);
  }
  step(a7) {
    this.stopFling();
    this.setOffset(this.offset + a7);
  }
  setOffset(offset) {
    this.offset = Math.max(0, Math.min(this.range, Math.round(offset)));
    this.content.style[this.horizontal ? "left" : "top"] = -this.offset + "px";
    let a8 = this.range > 0 ? this.offset / this.range : 0;
    this.slip.style.top = VALUE_18 + this.slipTravel * a8 + "px";
    if (this.onScroll) {
      this.onScroll(this.offset);
    }
  }
  startSwipe(event) {
    this.refit();
    let a8 = this.fling !== 0;
    this.stopFling();
    if (!this.canSwipe() || this.range <= 0 || (event.button || 0) > 0) {
      return;
    }
    let pointerId = event.pointerId,
      aa = (event) => (this.horizontal ? event.clientX : event.clientY) || 0,
      ab = aa(event),
      offset = this.offset,
      rect = this.viewport.getBoundingClientRect(),
      [first, second] = this.horizontal
        ? [rect.width, this.viewport.offsetWidth]
        : [rect.height, this.viewport.offsetHeight],
      ah = first > 0 && second > 0 ? first / second : 1,
      aj = false,
      list = [[performance.now(), ab]],
      al = (event) => {
        if (event.pointerId !== pointerId) {
          return;
        }
        let au = aa(event) - ab;
        if (!(!aj && Math.abs(au) < VALUE_82)) {
          aj = true;
          list.push([performance.now(), aa(event)]);
          if (list.length > 6) {
            list.shift();
          }
          this.setOffset(offset - au / ah);
        }
      },
      am = (event) => {
        event.stopPropagation();
        event.preventDefault();
      },
      ap = (event) => {
        if (
          event.pointerId === pointerId &&
          (document.removeEventListener("pointermove", al),
          document.removeEventListener("pointerup", ap),
          document.removeEventListener("pointercancel", ap),
          (aj || a8) &&
            (this.viewport.addEventListener("click", am, true),
            setTimeout(() => this.viewport.removeEventListener("click", am, true), 400)),
          aj && event.type === "pointerup")
        ) {
          let now = performance.now(),
            list2 = list.filter((item) => now - item[0] <= 100);
          if (list2.length >= 2) {
            let aw = list2[0],
              ax = list2[list2.length - 1],
              ay = ax[0] > aw[0] ? (ax[1] - aw[1]) / (ax[0] - aw[0]) : 0;
            if (Math.abs(ay) >= VALUE_0_25) {
              this.startFling(-ay / ah);
            }
          }
        }
      };
    document.addEventListener("pointermove", al);
    document.addEventListener("pointerup", ap);
    document.addEventListener("pointercancel", ap);
  }
  canSwipe() {
    return getTouch() || this.vuot;
  }
  startFling(a7) {
    this.stopFling();
    let now = performance.now(),
      a9 = (aa) => {
        let ab = Math.min(50, aa - now);
        now = aa;
        let offset = this.offset;
        this.setOffset(this.offset + a7 * ab);
        a7 *= Math.pow(VALUE_0_95, ab / 16);
        if (Math.abs(a7) < VALUE_0_02 || this.offset === offset) {
          this.fling = 0;
          return;
        }
        this.fling = requestAnimationFrame(a9);
      };
    this.fling = requestAnimationFrame(a9);
  }
  stopFling() {
    if (this.fling) {
      cancelAnimationFrame(this.fling);
      this.fling = 0;
    }
  }
  startDrag(event) {
    this.stopFling();
    if (this.range <= 0 || this.slipTravel <= 0) {
      return;
    }
    if (event.preventDefault) {
      event.preventDefault();
    }
    this.slip.classList.add("is-down");
    let a8 = (event) => (this.horizontal ? event.clientX : event.clientY) || 0,
      a9 = a8(event),
      offset = this.offset,
      rect = this.node.getBoundingClientRect(),
      width = this.horizontal ? rect.width : rect.height,
      ad =
        this.canSwipe() && width > 0 && this.node.offsetHeight > 0
          ? width / this.node.offsetHeight
          : 1,
      af = (event) => {
        let aj = (a8(event) - a9) / ad;
        this.setOffset(offset + (aj / this.slipTravel) * this.range);
      },
      buildDown = () => {
        document.removeEventListener("pointermove", af);
        document.removeEventListener("pointerup", buildDown);
        document.removeEventListener("pointercancel", buildDown);
        this.slip.classList.remove("is-down");
      };
    document.addEventListener("pointermove", af);
    document.addEventListener("pointerup", buildDown);
    document.addEventListener("pointercancel", buildDown);
  }
};
export { Scroll, VALUE_103, VALUE_20, buildRight, max3, sc };
