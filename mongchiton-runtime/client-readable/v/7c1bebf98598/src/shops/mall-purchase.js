import { a as LABELS, b as d, c as e, d as getOk, e as h, g as k } from "../ui-kit/money-icon.js";
import {
  A as l,
  k as MUA,
  s as MUA_DAO_CU,
  t as GIA,
  u as SO_LUONG_MUA,
  v as NAP,
  x as getTextContent,
  y as getTextContent2,
  z as getTextContent3,
} from "./mall-labels.js";
import { d as x } from "../ui-kit/item-tooltip-bindings.js";
import { v as y } from "../ui-kit/window-placement.js";
var VALUE_5000 = 5000;
function buildPop(S, store, a1) {
  let root = d("div", "mall-pop hidden"),
    win = d("div", "mall-buy"),
    buyHeadElement = d("div", "mall-buy-head mall-skin");
  buyHeadElement.append(d("span", "mall-buy-title", MUA_DAO_CU));
  let ok = getOk("mall-close", "", () => close());
  ok.setAttribute("aria-label", "Đóng");
  buyHeadElement.append(ok);
  let buyBodyElement = d("div", "mall-buy-body mall-skin");
  win.append(buyHeadElement, buyBodyElement);
  root.append(win);
  S.append(root);
  let a7 = null,
    icon = e(d("div", "mall-buy-icon"), 21, 7);
  x(icon, () => (a7 && a7.itemId > 0 ? { id: a7.itemId } : null));
  let labelElement = e(d("span", "mall-label mall-buy-name", ""), 96, 18),
    icoElement = e(d("span", "mall-ico"), 131, 40),
    labelElement2 = e(d("span", "mall-label mall-buy-price", ""), 156, 40),
    buyEffectElement = e(d("div", "mall-buy-effect", ""), 16, 78),
    stepElement = e(
      getOk("mall-step mall-step-sub", "", () => as(-1)),
      89,
      129,
    );
  stepElement.setAttribute("aria-label", "Bớt 1");
  let buyCountElement = e(d("input", "mall-buy-count"), 124, 130);
  buyCountElement.type = "text";
  buyCountElement.inputMode = "numeric";
  buyCountElement.maxLength = 6;
  buyCountElement.autocomplete = "off";
  let stepElement2 = e(
    getOk("mall-step mall-step-sum", "", () => as(1)),
    172,
    129,
  );
  stepElement2.setAttribute("aria-label", "Thêm 1");
  let buyLineElement = d("div", "mall-buy-line mall-buy-total-row"),
    buyLineLabelElement = d("span", "mall-buy-line-label", ""),
    buyLineValueElement = d("span", "mall-buy-line-value", "");
  buyLineElement.append(buyLineLabelElement, buyLineValueElement);
  let buyLineElement2 = d("div", "mall-buy-line mall-buy-have-row"),
    buyLineLabelElement2 = d("span", "mall-buy-line-label", ""),
    buyLineValueElement2 = d("span", "mall-buy-line-value", "");
  buyLineElement2.append(buyLineLabelElement2, buyLineValueElement2);
  let ok2 = getOk("mall-link mall-buy-topup", NAP, () => a1.onTopup()),
    drop = e(d("span", "mall-label mall-buy-left hidden", ""), 10, 198),
    drop2 = e(d("span", "mall-label mall-buy-lack hidden", ""), 10, 212),
    ok3 = getOk("mall-btn2 mall-buy-ok", MUA, () => {
      if (a7) {
        if (a7.buy) {
          a7.buy(aq());
        } else {
          store.buy(a7.rowId, aq());
        }
        close();
      }
    });
  buyBodyElement.append(
    e(d("div", "mall-buy-bg"), 6, 2),
    icon,
    labelElement,
    e(d("span", "mall-label mall-buy-price-label", GIA), 96, 40),
    icoElement,
    labelElement2,
    buyEffectElement,
    e(d("span", "mall-label mall-buy-count-label", SO_LUONG_MUA), 10, 119),
    stepElement,
    buyCountElement,
    stepElement2,
    buyLineElement,
    buyLineElement2,
    ok2,
    drop,
    drop2,
    ok3,
  );
  function aq() {
    let int = parseInt(buyCountElement.value, 10);
    return Number.isFinite(int) && int > 0 ? int : 0;
  }
  function ar() {
    if (!a7) {
      return;
    }
    let av = store.balance(a7.money),
      aw = a7.price * aq();
    buyLineValueElement.textContent = String(aw);
    buyLineValueElement2.textContent = String(av);
    let ax = aw > av;
    h(drop2, !ax);
    ok3.disabled = ax || aq() < 1;
  }
  function as(av) {
    let aw = aq();
    if (!(av < 0 && aw <= 0)) {
      buyCountElement.value = String(Math.min(aw + av, VALUE_5000));
      ar();
    }
  }
  buyCountElement.addEventListener("input", () => {
    let av = buyCountElement.value.replace(/[^0-9]/g, ""),
      int = av === "" ? 0 : parseInt(av, 10);
    buyCountElement.value = int > VALUE_5000 ? String(VALUE_5000) : av;
    ar();
  });
  function show(av) {
    a7 = av;
    k(icon, av.iconBig);
    labelElement.textContent = av.name;
    icoElement.className = "mall-ico " + LABELS[av.money];
    labelElement2.textContent = String(av.price);
    buyEffectElement.textContent = av.effect;
    buyCountElement.value = "1";
    buyLineLabelElement.textContent = getTextContent(av.money);
    buyLineLabelElement2.textContent = getTextContent2(av.money);
    drop2.textContent = getTextContent3(av.money);
    let aw = av.left >= 0;
    h(drop, !aw);
    drop.textContent = aw ? l(av.left) : "";
    win.classList.toggle("is-limited", aw);
    h(root, false);
    ar();
    y(win);
  }
  function close() {
    if (a7) {
      a7 = null;
      h(root, true);
      buyCountElement.blur();
    }
  }
  store.onChange((av) => {
    if (av === "wallet") {
      ar();
    } else {
      if (av === "reset") {
        close();
      }
    }
  });
  return {
    root: root,
    get visible() {
      return a7 !== null;
    },
    get offer() {
      return a7;
    },
    show: show,
    close: close,
  };
}
export { VALUE_5000 as a, buildPop as b };
