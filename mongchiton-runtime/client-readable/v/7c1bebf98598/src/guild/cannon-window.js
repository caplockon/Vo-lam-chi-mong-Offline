import { j as VALUE_502 } from "./cannon-packets.js";
import { a as LABELS, d as e } from "./siege-labels.js";
import { $ as buildDialog, ba as buildAbs, e as h, f as i, h as j } from "./guild-window.js";
import { e as k, f as buildLine } from "../ui-kit/text-format.js";
import { a as buildTouch } from "../ui-kit/touch-mode.js";
import { g as p } from "../ui-kit/alert-dialog.js";
import { c as q } from "../ui-kit/window-placement.js";
import { r } from "../ui-kit/art-cache.js";
import { x as getSrc } from "../core/environment.js";
var listH = 400,
  listX = 11,
  listY = 26,
  VALUE_21 = 21,
  VALUE_204 = 204,
  pe = 1000 / 24;
function buildAbs2(canvas, listX, listY, B, listX2, listY2, F, G) {
  canvas.appendChild(i(h("div", "gd-abs sg-input"), listX, listY, B, 20));
  let H = i(h("div", "gd-abs gd-l gd-clip" + (G ? " gd-center" : "")), listX2, listY2, F);
  canvas.appendChild(H);
  return H;
}
var buildI = null;
function we(buildI2) {
  buildI = buildI2;
}
function Ie(u, w) {
  if (!buildTouch()) {
    return buildCannon(u, w);
  }
  let cannon = null,
    y = () => cannon || (cannon = buildI ? buildI(u, w) : buildCannon(u, w));
  return {
    get root() {
      return y().root;
    },
    get buy() {
      return y().buy;
    },
    isOpen: () => cannon !== null && cannon.isOpen(),
    npcId: () => (cannon ? cannon.npcId() : 0),
    ammo: () => (cannon ? cannon.ammo() : 0),
    open: (B, C, D) => y().open(B, C, D),
    close: () => cannon && cannon.close(),
    setInfo: (info) => cannon && cannon.setInfo(info),
    refresh: () => cannon && cannon.refresh(),
    explode: (ammo, x, y) => cannon && cannon.explode(ammo, x, y),
  };
}
function buildCannon(w, x) {
  let dialog = buildDialog(w, {
      title: LABELS["炮弹购买"],
      width: 586,
      height: 462,
      kind: "small",
      cls: "sg-cannon sg-plain",
      onClose: () => ac(),
    }),
    canvas = dialog.canvas;
  canvas.appendChild(i(h("div", "gd-abs sg-box"), 424, 26, 149, 144));
  canvas.appendChild(i(h("div", "gd-abs sg-box-clear"), 6, 21, 410, 409));
  canvas.appendChild(i(h("div", "gd-abs sg-box-clear"), 415, 21, 164, 330));
  canvas.appendChild(i(h("div", "gd-abs sg-box"), 415, 349, 164, 80));
  let absElement = i(h("div", "gd-abs gd-l gd-wrap sg-cannon-head"), 200, 5, 260);
  absElement.textContent = LABELS["火炮军团"];
  canvas.appendChild(absElement);
  let absElement2 = i(h("img", "gd-abs sg-cannon-face"), 427, 29, 144, 137);
  absElement2.alt = "";
  absElement2.draggable = false;
  canvas.appendChild(absElement2);
  canvas.appendChild(i(h("div", "gd-abs sg-cannon-frame"), 424, 23, 153, 151));
  let buildAbs3 = (ag, listX, listY) => {
    let absElement = i(h("div", "gd-abs gd-l c-blue"), listX, listY, 260);
    absElement.textContent = ag + "：";
    canvas.appendChild(absElement);
  };
  buildAbs3(LABELS["攻城车种类"], 422, 177);
  let abs = buildAbs2(canvas, 435, 193, 125, 445, 193, 125, false);
  buildAbs3(LABELS["攻城车威力"], 422, 217);
  let abs2 = buildAbs2(canvas, 435, 234, 125, 445, 235, 125, false);
  buildAbs3(LABELS["落点误差范围"], 422, 258);
  let abs3 = buildAbs2(canvas, 505, 258, 69, 508, 258, 60, true);
  buildAbs3(LABELS["伤害溅射范围"], 422, 280);
  let abs4 = buildAbs2(canvas, 505, 279, 69, 508, 280, 60, true);
  buildAbs3(LABELS["现有炮弹数"], 422, 304);
  let abs5 = buildAbs2(canvas, 435, 321, 120, 445, 322, 110, false),
    absElement3 = i(h("button", "gd-abs gd-step gd-sum", "+"), 554, 323, 19, 18);
  absElement3.type = "button";
  absElement3.addEventListener("click", () => {
    if (record.price > 0) {
      buy.open(record.price, record.name, record.ammo);
    }
  });
  canvas.appendChild(absElement3);
  canvas.appendChild(i(h("div", "gd-abs sg-line"), 417, 348, 161, 2));
  let absElement4 = i(h("div", "gd-abs gd-l gd-wrap c-green"), 422, 354, 155);
  absElement4.textContent = LABELS["鼠标移动到地图上点击后就会该点发炮发炮的10秒_new"];
  canvas.appendChild(absElement4);
  let image = i(h("img", "gd-abs sg-cannon-map"), listX, listY, listH, listH);
  image.alt = "";
  image.draggable = false;
  canvas.appendChild(image);
  let absElement5 = h("div", "gd-abs sg-cannon-me");
  canvas.appendChild(absElement5);
  let absElement6 = h("div", "gd-abs sg-tip hidden");
  canvas.appendChild(absElement6);
  let absElement7 = h("img", "gd-abs sg-cannon-boom hidden");
  absElement7.alt = "";
  absElement7.draggable = false;
  canvas.appendChild(absElement7);
  let record = { npcId: 0, ammo: 0, name: "", price: 0, ready: false, w: 0, h: 0 },
    timer = 0,
    aa = (event) => {
      let rect = image.getBoundingClientRect(),
        ai = rect.width > 0 ? listH / rect.width : 1,
        aj = (event.clientX - rect.left) * ai,
        ak = (event.clientY - rect.top) * ai;
      return {
        mx: aj,
        my: ak,
        tx: Math.trunc((aj * record.w) / listH),
        ty: Math.trunc((ak * record.h) / listH),
      };
    };
  image.addEventListener("mousemove", (event) => {
    if (record.w <= 0) {
      return;
    }
    let ah = aa(event);
    absElement6.textContent = ah.tx + "," + ah.ty;
    absElement6.style.left = listX + ah.mx + 15 + "px";
    absElement6.style.top = listY + ah.my + 25 + "px";
    absElement6.classList.remove("hidden");
  });
  image.addEventListener("mouseleave", () => absElement6.classList.add("hidden"));
  image.addEventListener("click", (event) => {
    if (!record.ready || record.w <= 0 || record.npcId <= 0 || record.ammo <= 0) {
      return;
    }
    let ah = aa(event);
    x.fire(record.npcId, record.ammo, ah.tx, ah.ty);
  });
  function ab() {
    if (timer !== 0) {
      clearInterval(timer);
      timer = 0;
    }
    absElement7.classList.add("hidden");
  }
  function ac() {
    ab();
    buy.close();
    absElement6.classList.add("hidden");
  }
  function ad() {
    for (let ag of [abs, abs2, abs3, abs4, abs5]) {
      ag.textContent = "";
    }
    record.ready = false;
    record.price = 0;
    absElement2.classList.add("hidden");
    image.classList.add("hidden");
    absElement5.classList.add("hidden");
  }
  let buy = (() => {
    let popVeilElement = h("div", "vl-pop-veil sg-ammo-veil hidden");
    popVeilElement.dataset.stack = "none";
    let dialog = buildDialog(w, {
      title: LABELS["炮弹购买"],
      width: 294,
      height: 315,
      kind: "small",
      cls: "sg-ammo sg-plain",
      onOpen: () => {
        popVeilElement.classList.remove("hidden");
        popVeilElement.style.zIndex = dialog.root.style.zIndex || "";
      },
      onClose: () => popVeilElement.classList.add("hidden"),
    });
    dialog.root.dataset.stack = "modal";
    w.insertBefore(popVeilElement, dialog.root);
    q(() => {
      if (dialog.visible) {
        popVeilElement.style.zIndex = dialog.root.style.zIndex || "";
      }
    });
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener(
        "keydown",
        (event) => {
          let target = event.target,
            av =
              !!target &&
              (target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.isContentEditable === true);
          if (dialog.visible && p() === 0 && !av) {
            event.stopImmediatePropagation();
          }
        },
        true,
      );
    }
    let canvas = dialog.canvas;
    canvas.appendChild(i(h("div", "gd-abs sg-ammo-bg"), 6, 2, 282, 281));
    let absElement = i(h("div", "gd-abs gd-l gd-wrap sg-html"), 15, 8, 260);
    buildLine(absElement, k(LABELS["AmmoBuyPanel#任何战争的背后"]), undefined, true);
    canvas.appendChild(absElement);
    let absElement2 = i(h("img", "gd-abs sg-cannon-face"), 78, 51, 144, 137);
    absElement2.alt = "";
    absElement2.draggable = false;
    canvas.appendChild(absElement2);
    canvas.appendChild(i(h("div", "gd-abs sg-cannon-frame"), 73, 45, 153, 151));
    let absElement3 = i(h("div", "gd-abs gd-l c-orange"), 9, 207, 260);
    canvas.appendChild(absElement3);
    let absElement4 = i(h("div", "gd-abs gd-l gd-center"), 185, 207, 90);
    canvas.appendChild(absElement4);
    let absElement5 = i(h("div", "gd-abs gd-l gd-wrap c-orange"), 9, 228, 260);
    absElement5.textContent = LABELS["AmmoBuyPanel#购买数量"];
    canvas.appendChild(absElement5);
    let absElement6 = i(j("gd-abs sg-ammo-count", { maxLength: 6 }), 104, 228, 118, 20);
    absElement6.inputMode = "numeric";
    let ap = () => Math.max(1, Math.trunc(Number(absElement6.value.replace(/\D/g, "")) || 0));
    absElement6.addEventListener("input", () => {
      absElement6.value = String(ap());
    });
    let absElement7 = i(h("button", "gd-abs gd-step gd-sub", "-"), 78, 229, 19, 18),
      absElement8 = i(h("button", "gd-abs gd-step gd-sum", "+"), 224, 229, 19, 18);
    absElement7.type = "button";
    absElement8.type = "button";
    absElement7.addEventListener("click", () => {
      if (ap() > 1) {
        absElement6.value = String(ap() - 1);
      }
    });
    absElement8.addEventListener("click", () => {
      absElement6.value = String(Math.min(ap() + 1, 999999));
    });
    canvas.append(absElement7, absElement6, absElement8);
    let as = 0;
    canvas.appendChild(
      i(
        buildAbs(LABELS["确定购买"], () => {
          let at = ap();
          dialog.close();
          if (record.npcId > 0 && as > 0) {
            x.buy(record.npcId, as, at);
          }
        }),
        60,
        257,
      ),
    );
    canvas.appendChild(
      i(
        buildAbs(LABELS["取消"], () => dialog.close()),
        195,
        257,
      ),
    );
    return {
      root: dialog.root,
      open(at, au, av) {
        as = av;
        absElement4.textContent = String(at);
        absElement3.textContent = au + LABELS["AmmoBuyPanel#每颗炮弹售价"];
        absElement2.src = getSrc("/res/ui/huopao/imgpaodan" + av + ".png");
        absElement6.value = "1";
        dialog.open();
      },
      close: () => dialog.close(),
    };
  })();
  return {
    root: dialog.root,
    buy: buy,
    isOpen: () => dialog.visible,
    npcId: () => record.npcId,
    ammo: () => record.ammo,
    open(npcId, ammo, name) {
      ad();
      record.npcId = npcId;
      record.ammo = ammo;
      record.name = name;
      let aj = x.scene();
      record.w = aj ? aj.w : 0;
      record.h = aj ? aj.h : 0;
      dialog.title.textContent = LABELS["炮弹购买"];
      dialog.open();
      x.ask(npcId, ammo);
    },
    close() {
      dialog.close();
      ac();
    },
    setInfo(info) {
      if (!dialog.visible || info.ammo !== record.ammo) {
        return;
      }
      let ah = x.scene();
      if (!ah) {
        return;
      }
      record.w = ah.w;
      record.h = ah.h;
      record.price = info.price;
      r(image, "smallMap/" + ah.pathName + ".jpg");
      image.classList.remove("hidden");
      let ai = x.self();
      if (ai && ah.w > 0 && ah.h > 0) {
        absElement5.style.left = (ai.tx * listH) / ah.w + "px";
        absElement5.style.top = (ai.ty * listH) / ah.h + "px";
        absElement5.classList.remove("hidden");
      }
      abs.textContent = record.name;
      abs2.textContent = x.damageText ? x.damageText(info.damage) : e(info.damage);
      abs3.textContent = info.miss + LABELS["格"];
      abs4.textContent = info.scope + LABELS["格"];
      abs5.textContent = String(info.count);
      absElement2.src = getSrc("/res/ui/huopao/img" + info.ammo + ".png");
      absElement2.classList.remove("hidden");
      record.ready = true;
    },
    refresh() {
      if (dialog.visible && record.npcId > 0 && record.ammo > 0) {
        x.ask(record.npcId, record.ammo);
      }
    },
    explode(ammo, x, y) {
      if (!dialog.visible || ammo !== record.ammo || record.w <= 0 || record.h <= 0) {
        return;
      }
      ab();
      let aj = "/art/res/data/mc/paodan" + (VALUE_502 - (ammo % 2)) + ".swf/0.png";
      absElement7.style.left = (x * listH) / record.w + listX - VALUE_204 / 2 + "px";
      absElement7.style.top = (y * listH) / record.h + listY - VALUE_204 / 2 + "px";
      let ak = 1;
      absElement7.src = getSrc(aj + "?frame=1");
      absElement7.classList.remove("hidden");
      timer = setInterval(() => {
        ak++;
        if (ak > VALUE_21) {
          ab();
          return;
        }
        absElement7.src = getSrc(aj + "?frame=" + ak);
      }, pe);
    },
  };
}
export { we as a, Ie as b };
