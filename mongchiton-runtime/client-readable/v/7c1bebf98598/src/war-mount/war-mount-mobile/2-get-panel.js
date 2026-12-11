import "./1-build-top.js";
import { A as getWin, k as getSrc, n as f, o as g, p as h } from "../../ui-kit/mobile-window.js";
import {
  a as i,
  b as j,
  c as k,
  d as buildGoiNhac,
  f as LABELS2,
  g as n,
  h as o,
} from "../war-mount-cards.js";
import { c as NUMBERS } from "../war-mount-window.js";
import { a as s } from "../../ui-kit/title-tooltip.js";
import {
  $,
  D,
  Et,
  It,
  Mt,
  VALUE_24,
  VALUE_380,
  VALUE_584,
  _t,
  buildIc,
  buildR,
  buildSeg,
  buildTop,
  buildTruot,
  ct,
  gt,
} from "./1-build-top.js";
function buildText(root, F) {
  let list = [],
    list2 = [],
    nextElementSiblings = [],
    list3 = [...root.children];
  for (let W of list3) {
    if (W.matches(".tc-pagetab")) {
      nextElementSiblings.push(W);
      let nextElementSibling = W.nextElementSibling,
        children = [...nextElementSibling.children].filter((item) => !gt(item));
      list.push({
        the: true,
        x: $(nextElementSibling.style.left),
        y: $(nextElementSibling.style.top) + list.length,
        w: 0,
        h: 0,
        ten: W.textContent,
        items: children.map((item) =>
          ct(item, $(nextElementSibling.style.left), $(nextElementSibling.style.top)),
        ),
        dau: [],
      });
      nextElementSiblings.push(nextElementSibling, ...[...nextElementSibling.children].filter(gt));
    }
  }
  let set = new Set(nextElementSiblings);
  for (let item of list3) {
    if (item.matches(".tc-section") && item.firstElementChild) {
      let a0 = ct(item),
        element = item.querySelector(":scope > .tc-text"),
        children = [...item.children].filter((item) => item !== element);
      nextElementSiblings.push(item);
      if (element.textContent || children.length) {
        list.push({
          x: a0.x,
          y: a0.y,
          w: $(item.style.width),
          h: $(item.style.height),
          tieuDe: element,
          items: children.map((item) => ct(item, a0.x, a0.y)),
          dau: [],
        });
      }
    }
  }
  let list4 = list.filter((item) => !item.the);
  for (let item of list3) {
    if (set.has(item) || item.matches(".tc-section") || item.matches(".tc-action")) {
      continue;
    }
    if (gt(item)) {
      nextElementSiblings.push(item);
      continue;
    }
    let a4 = ct(item),
      a5 = list4
        .filter(
          (item) =>
            a4.x >= item.x - 1 &&
            a4.y >= item.y - 1 &&
            a4.x < item.x + item.w &&
            a4.y < item.y + item.h,
        )
        .sort((left, right) => left.w * left.h - right.w * right.h)[0];
    (a5 ? a5.items : list2).push(a4);
  }
  let N = list.length ? list.slice().sort((left, right) => left.y - right.y)[0] : null,
    P = (item) =>
      item.y < VALUE_380 && (!N || item.y < N.y || (N.x > VALUE_584 / 4 && item.x < N.x)),
    list5 = [];
  buildSeg(list2.filter(P), list5);
  let R = (left) => (left.x >= VALUE_584 / 3 && left.w < VALUE_584 * 0.7 ? 1 : 0);
  list.sort((left, right) => R(left) - R(right) || left.y - right.y);
  for (let a6 of list) {
    let items = a6.the
        ? []
        : a6.items.filter(
            (item) =>
              item.y - a6.y < VALUE_24 && !item.n.matches(".tc-toggle") && !item.n.matches(It),
          ),
      tieuDe = a6.tieuDe || h("div", "tc-text", a6.ten);
    tieuDe.classList.add("mtc-hd-ten");
    list5.push(D("mtc-hd", [tieuDe, ...items.map((item) => item.n)]));
    let items2 = a6.items.filter((item) => !items.includes(item)),
      truot = buildTruot(items2);
    if (truot) {
      list5.push(...truot);
    } else {
      buildSeg(items2, list5);
    }
  }
  let list6 = list2.filter((item) => !P(item)),
    U = !!root.querySelector(":scope > .tc-action")
      ? list6.filter((item) => item.n.matches(".mr-btn")).map((item) => item.n)
      : [];
  buildSeg(
    list6.filter((item) => !U.includes(item.n)),
    list5,
  );
  if (F === LABELS2.HO_PHAP) {
    let index = list5.findIndex((item) => item.matches(".mtc-nt"));
    if (index >= 0 && list5[index + 1].matches(".mtc-nt")) {
      list5[index + 1].classList.add("mtc-phu");
      list5.splice(
        index,
        2,
        buildR("mtc-hero", h("i", "mtc-huy-hieu"), D("tx", [list5[index], list5[index + 1]])),
      );
    }
  }
  if (F === LABELS2.TRAIN) {
    let ac = list5.find((item) => item.matches(".tc-view") && item.querySelector(".tc-frow")),
      btnElement = h("button", "mr-btn mtc-mo-map", "Chọn bản đồ");
    btnElement.type = "button";
    btnElement.addEventListener("click", () => {
      btnElement.textContent = ac.classList.toggle("is-mo") ? "Thu gọn" : "Chọn bản đồ";
    });
    ac.addEventListener("click", () => {
      ac.classList.remove("is-mo");
      btnElement.textContent = "Chọn bản đồ";
    });
    list5.splice(list5.indexOf(ac) + 1, 0, btnElement);
  }
  for (let [first, second] of _t[F] || []) {
    let index = list5.findIndex((item) => item.matches(first));
    if (index >= 0) {
      list5.splice(index, 0, D("mtc-hd", [h("div", "tc-text mtc-hd-ten", second)]));
    }
  }
  for (let nextElementSibling of nextElementSiblings) {
    nextElementSibling.classList.add("mtc-bo");
  }
  root.replaceChildren(
    ...nextElementSiblings.filter(
      (nextElementSibling) => nextElementSibling.parentElement === root,
    ),
    ...list5,
  );
  root.classList.toggle(
    "mtc-2cot",
    list5.some(
      (item, index) =>
        item.matches(".mtc-sw") && list5[index + 1] && list5[index + 1].matches(".mtc-sw"),
    ) && !list5.some((item) => item.matches(".tc-nvcard")),
  );
  root.classList.toggle(
    "mtc-co-map",
    list5.some((item) => item.matches(".mtc-mo-map")),
  );
  return U;
}
function Nt(element) {
  let v = (target) => {
      let A = target.matches(".tc-bag-mark") ? "left" : "width",
        C = target.style[A],
        F = $(target.parentElement.style.width);
      if (C.endsWith("px") && F > 0) {
        target.style[A] = ($(C) / F) * 100 + "%";
      }
    },
    w = ".tc-progress-fill,.tc-bag-mark";
  element.querySelectorAll(w).forEach(v);
  new MutationObserver((y) => {
    for (let A of y) {
      if (A.target.matches(w)) {
        v(A.target);
      }
    }
  }).observe(element, { subtree: true, attributes: true, attributeFilter: ["style"] });
}
function te(u) {
  u.addStyle("css/m/tro-chien.css");
  u.bus.on("trochien:m", (payload) => {
    if (!payload.panel) {
      payload.panel = getPanel(payload.opts);
    }
  });
}
function getPanel(opts) {
  let win = getWin({
      tieuDe: "Trợ Chiến",
      x: 89,
      y: 43,
      w: 1102,
      h: 646,
      hoaVan: false,
      ten: "mtc",
      onDong: () => opts.onClose && opts.onClose(),
    }),
    root = win.el,
    image = new Image();
  image.onerror = () => win.nutDong && win.nutDong.classList.add("mtc-x-chu");
  image.src = getSrc("dong");
  let mayElement = h("div", "mtc-may");
  win.cs.append(mayElement);
  let a2 = (aG) => {
    mayElement.style.width = win.w / aG.u + "px";
    mayElement.style.height = win.h / aG.u + "px";
    mayElement.style.transform = "scale(" + aG.u + ")";
  };
  a2(f());
  g(a2);
  let barElement = h("div", "mtc-bar");
  barElement.dataset.keo = "";
  let pillElement = h("div", "mtc-pill mtc-free hidden"),
    pillElement2 = h("div", "mtc-pill mtc-goi-badge hidden");
  pillElement2.addEventListener("click", () => record.showTab(LABELS2.GOI));
  let backElement = h("button", "mtc-back hidden", "‹ Quay lại");
  backElement.type = "button";
  backElement.addEventListener("click", () => record.showSanh());
  let tenTrangElement = h("span", "mtc-ten-trang hidden"),
    helpButton = h("button", "mtc-help");
  helpButton.type = "button";
  helpButton.setAttribute("aria-label", "Xem chú thích thẻ và lời giới thiệu Trợ Chiến");
  helpButton.append(h("i", "", "?"));
  barElement.append(
    win.cs.querySelector(".mk-cs-tieu-de"),
    pillElement,
    pillElement2,
    backElement,
    tenTrangElement,
    h("span", "mtc-gian"),
    helpButton,
  );
  mayElement.append(barElement);
  helpButton.addEventListener("click", () => {
    if (popElement.classList.toggle("hidden")) {
      return;
    }
    let aG = index >= 0 ? n[index] : null,
      aH = aG && map.get(aG.label),
      element = aH && aH.tab.root.querySelector(".tc-banner"),
      element2 = element && element.querySelector(".tc-seal:not(.hidden)");
    ao.textContent =
      (aG ? aG.label : "") +
      (element2 ? " · " + [...element2.children].map((item) => item.textContent).join("\x20") : "");
    ap.textContent =
      (element && element.children[1] && element.children[1].textContent) || (aG ? aG.sub : "");
  });
  let bdElement = h("div", "mtc-bd hidden"),
    aa = true,
    top = buildTop({
      open: (aG) => record.showTab(aG),
      lockText: (label) => o(info, tier, { label: label }),
    }),
    ac = () => {
      top.root.classList.toggle("hidden", !aa);
      bdElement.classList.toggle("hidden", aa);
      backElement.classList.toggle("hidden", aa);
      tenTrangElement.classList.toggle("hidden", aa);
      record.tickGoi();
      if (aa) {
        popElement.classList.add("hidden");
      }
    };
  mayElement.append(top.root, bdElement);
  let railwElement = h("div", "mtc-railw"),
    railElement = h("div", "mtc-rail");
  railwElement.append(railElement);
  let ctElement = h("div", "mtc-ct"),
    pgwElement = h("div", "mtc-pgw"),
    cuonElement = h("div", "mtc-cuon");
  pgwElement.append(cuonElement);
  let chanElement = h("div", "mtc-chan hidden");
  ctElement.append(pgwElement, chanElement);
  bdElement.append(railwElement, ctElement);
  let goiNhac = buildGoiNhac(() => record.showTab(LABELS2.GOI));
  goiNhac.root.classList.add("mtc-nhac");
  chanElement.append(goiNhac.root);
  let ak = (cuonElement, pgwElement) => {
      let aI = () => {
        pgwElement.classList.toggle("mt", cuonElement.scrollTop > 2);
        pgwElement.classList.toggle(
          "mb",
          cuonElement.scrollTop + cuonElement.clientHeight < cuonElement.scrollHeight - 2,
        );
      };
      cuonElement.addEventListener("scroll", aI, { passive: true });
      new ResizeObserver(aI).observe(cuonElement);
      return aI;
    },
    al = ak(cuonElement, pgwElement),
    am = ak(railElement, railwElement),
    popElement = h("div", "mtc-pop hidden"),
    ao = h("b"),
    ap = h("div"),
    btnElement = h("button", "mr-btn", "Xem lại giới thiệu");
  btnElement.type = "button";
  btnElement.addEventListener("click", () => {
    popElement.classList.add("hidden");
    if (opts.onHelp) {
      opts.onHelp();
    }
  });
  popElement.append(ao, ap, btnElement);
  mayElement.append(popElement);
  cuonElement.addEventListener("click", (event) => {
    let target = event.target,
      ancestor = target.closest(".mtc-sw,.tc-ntrow,.tc-nvcard");
    if (ancestor && !target.closest("button,input,.tc-toggle-label,.tc-stepper")) {
      let element = ancestor.querySelector(".mr-check");
      if (element && !element.disabled) {
        element.click();
      }
    }
  });
  let index = -1,
    none = NUMBERS.NONE,
    flag = true,
    info = null,
    tier = 0,
    ax = () => !!(info && info.on),
    index2 = n.findIndex((item) => item.goi),
    az = n.map((item, index) => {
      let row = h("button", "mtc-hang" + (item.locked ? " is-khoa" : ""));
      row.type = "button";
      let khoa = h("span", "mtc-khoa hidden");
      row.append(h("span", "mtc-hang-ten", item.label), khoa, h("i", "mtc-cham"));
      row.addEventListener("click", () => {
        if (!item.locked) {
          aE(index, true);
        }
      });
      row.dataset.vlTap = "1";
      railElement.append(row);
      return { row: row, khoa: khoa };
    });
  function buildVip() {
    n.forEach((feature, index2) => {
      let aI = az[index2];
      aI.row.classList.toggle("hidden", !!feature.goi && !ax());
      let aJ = o(info, tier, feature).replace("Cần gói ", "");
      aI.khoa.textContent = aJ === "Premium" ? "P" : aJ;
      aI.khoa.classList.toggle("hidden", !aJ);
      aI.khoa.classList.toggle("la-vip", aJ === "VIP");
      aI.row.classList.toggle("is-can-goi", !!aJ);
      aI.row.classList.toggle("is-chon", index2 === index);
      let aK = !feature.locked && feature.mode > 0 && feature.mode === none;
      aI.row.classList.toggle("is-chay", aK || (!!feature.hero && !flag));
    });
    goiNhac.set(index >= 0 ? o(info, tier, n[index]) : "");
    aD();
  }
  function aB(index) {
    let row = az[index] && az[index].row;
    if (!(!row || row.classList.contains("hidden"))) {
      if (row.offsetTop - 28 < railElement.scrollTop) {
        railElement.scrollTop = Math.max(0, row.offsetTop - 28);
      } else {
        if (
          row.offsetTop + row.offsetHeight + 28 >
          railElement.scrollTop + railElement.clientHeight
        ) {
          railElement.scrollTop = row.offsetTop + row.offsetHeight + 28 - railElement.clientHeight;
        }
      }
      am();
    }
  }
  let map = new Map();
  function aD() {
    let aG = map.get(index >= 0 ? n[index].label : "");
    chanElement.classList.toggle(
      "hidden",
      !(aG && aG.chan) && goiNhac.root.classList.contains("hidden"),
    );
    al();
  }
  function aE(index2, aH) {
    if (
      index2 < 0 ||
      index2 >= n.length ||
      n[index2].locked ||
      (n[index2].goi && !ax()) ||
      (aH && index2 === index && !aa)
    ) {
      return;
    }
    index = index2;
    aa = false;
    tenTrangElement.textContent = n[index2].label;
    ac();
    popElement.classList.add("hidden");
    aB(index2);
    let label = n[index2].label,
      second = null;
    for (let [first, second2] of map) {
      let aM = first === label;
      second2.tab.root.classList.toggle("hidden", !aM);
      if (second2.chan) {
        second2.chan.classList.toggle("hidden", !aM);
      }
      if (aM) {
        second = second2;
      }
    }
    buildVip();
    cuonElement.scrollTop = 0;
    if (second && second.tab.onShow) {
      second.tab.onShow();
    }
    if (label !== "Tổng quát") {
      opts.onTabOpen(label);
    }
  }
  let record = {
    win: {
      root: root,
      get visible() {
        return win.mo;
      },
      open: () => win.hien(),
      close: () => win.dong(),
    },
    get visible() {
      return win.mo;
    },
    open() {
      win.hien();
      aB(index);
      al();
    },
    close() {
      win.dong();
    },
    showSanh() {
      aa = true;
      ac();
      top.refresh();
    },
    get inSanh() {
      return aa;
    },
    refreshSanh() {
      if (aa) {
        top.refresh();
      }
    },
    addTab(aG, tab) {
      let root = tab.root,
        element = root.querySelector(":scope > .tc-action"),
        text = root.classList.contains("tc-goi") ? [] : buildText(root, aG),
        chan = null;
      if (element) {
        chan = h("div", "mtc-chan-hop hidden");
        element.append(...text);
        chan.append(element);
        chanElement.append(chan);
        Nt(element);
      }
      Nt(root);
      if (aG === LABELS2.TRAIN) {
        Mt(root);
      }
      if (aG === "Nhật Trình") {
        root
          .querySelectorAll(".tc-ntrow")
          .forEach((item, index) => Et[index] && item.append(buildIc(Et[index])));
      }
      new ResizeObserver(al).observe(root);
      cuonElement.append(root);
      root.classList.add("hidden");
      map.set(aG, { tab: tab, chan: chan });
    },
    showTab(aG) {
      let index = n.findIndex((item) => item.label === aG && !item.locked);
      aE(index >= 0 ? index : n.findIndex((item) => item.label === "Tổng quát"), false);
    },
    rowOf(anchor) {
      let index = n.findIndex((item) => item.label === anchor);
      return aa && top.cardOf(anchor)
        ? top.cardOf(anchor)
        : (aB(index), index >= 0 && az[index] ? az[index].row : null);
    },
    helpButton: helpButton,
    get currentTab() {
      return index >= 0 ? n[index].label : "Tổng quát";
    },
    setStatus(status) {
      none = status.isRunning ? status.mode : NUMBERS.NONE;
      flag = !status.isRunning;
      top.setStatus(status);
      buildVip();
      for (let aH of map.values()) {
        if (aH.tab.setStatus) {
          aH.tab.setStatus(status);
        }
      }
    },
    setFree(aG, aH, aI) {
      pillElement.textContent = aH ? "MIỄN PHÍ ĐẾN " + aH : "TẠM MIỄN PHÍ";
      s(
        pillElement,
        aI || "Trợ Chiến đang trong thời gian miễn phí thử nghiệm. Hết thời hạn sẽ tính phí.",
      );
      pillElement.classList.toggle("hidden", !aG);
    },
    setGoi(record2, tier2) {
      info = record2;
      tier = tier2;
      top.setGoiOn(ax());
      buildVip();
      record.tickGoi();
      if (!ax() && index === index2) {
        record.showTab("Tổng quát");
      }
    },
    get goiTier() {
      return tier;
    },
    tickGoi() {
      pillElement2.classList.toggle("hidden", !ax());
      if (ax()) {
        pillElement2.textContent = aa ? k(info, !flag) : j(info, i(info, !flag).tier).ten;
        s(pillElement2, k(info, !flag));
      }
    },
    setHoPhap(hoPhapLevel, hoPhapTitle, levelRate) {
      top.setHoPhap(hoPhapLevel, hoPhapTitle, levelRate);
    },
  };
  ac();
  buildVip();
  return record;
}
export { te };
