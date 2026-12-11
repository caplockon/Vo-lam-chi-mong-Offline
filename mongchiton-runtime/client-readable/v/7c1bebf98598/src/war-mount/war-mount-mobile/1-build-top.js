import { p as h } from "../../ui-kit/mobile-window.js";
import { f as LABELS2 } from "../war-mount-cards.js";
import { Q as set, c as NUMBERS, g as getTextContent } from "../war-mount-window.js";
import "../../ui-kit/drawer-controls.js";
import "../../ui-kit/text-format.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import { A as getHref } from "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var brandPath = (hp) => new URL(getHref("img/brand/" + hp), document.baseURI).href;
var buildBd = (map) => brandPath("m-bd-" + map + ".webp");
var LABELS = {
  nt: "m-ev-tro-chien.webp",
  pb: "m-hanh-dong-nut.webp",
  tr: "m-hanh-dong-tu-danh.webp",
  nv: "m-hanh-dong-tam-phap.webp",
  st: "m-hanh-dong-chinh-tu-danh.webp",
  sl: "m-hanh-dong-tim-tri-thuong.webp",
  goi: "m-ev-nap-tich.webp",
  thu: "m-ev-thu.webp",
  hp: "m-tro-chien-huy-hieu.webp",
};
var At = [
  {
    label: "Nhật Trình",
    mode: NUMBERS.NHAT_TRINH,
    art: "nt",
    map: "xiangyangcheng",
    sub: "Một nút cả ngày",
  },
  {
    label: "Phó bản",
    mode: NUMBERS.PHO_BAN,
    art: "pb",
    map: "lianzhan",
    sub: "Tự vượt các phó bản",
  },
  {
    label: "Train quái",
    mode: NUMBERS.TRAIN,
    art: "tr",
    map: "zhongnanshan",
    sub: "Treo máy nhiều bãi",
  },
  {
    label: "Vận tiêu",
    mode: NUMBERS.VAN_TIEU,
    gly: "vt",
    map: "niujiacun",
    sub: "Áp tiêu cá nhân",
  },
  {
    label: "Nhiệm vụ",
    mode: NUMBERS.NHIEM_VU,
    art: "nv",
    map: "cangjingge",
    sub: "Ngày · tuần · chính · phụ",
  },
  {
    label: "Sát Trận",
    mode: NUMBERS.SAT_TRAN,
    art: "st",
    map: "shizizhen",
    sub: "Auto PK · liên trảm",
  },
  {
    label: "Truy kích",
    mode: NUMBERS.TRUY_KICH,
    gly: "tk",
    map: "jueqinggu",
    sub: "Dí đánh kẻ thù",
  },
  {
    label: "Săn lùng",
    mode: NUMBERS.SAN_LUNG,
    art: "sl",
    map: "xiangyangzhanchang",
    sub: "Sóc · Boss · Mông Cổ",
  },
];
var Pt = [
  { label: "Tổng quát", gly: "tq", sub: "Giao chiến" },
  { label: "Ân Oán", gly: "ao", sub: "Sổ thù" },
  { label: "Hành Trang", gly: "ht", sub: "Dọn túi" },
  { label: "Hiển thị", gly: "hi", sub: "Zoom · lag" },
  { label: "Gói Trợ Chiến", short: "Gói", art: "goi", sub: "Premium · VIP", goi: true },
];
function x(u, className, textContent) {
  let element = document.createElement(u);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildIc(job) {
  let v = x("i", "tcs-ic" + (job.art ? " is-art" : " is-gly"));
  v.style.backgroundImage =
    'url("' +
    (job.art ? brandPath(LABELS[job.art]) : brandPath("m-tc-gly-" + job.gly + ".svg")) +
    "\x22)";
  return v;
}
function buildTop(v) {
  let root = x("div", "tcs is-mobile"),
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 },
    flag = false,
    timer = 0,
    topElement = x("div", "tcs-top"),
    hpElement = x("button", "tcs-hp");
  hpElement.type = "button";
  hpElement.dataset.tab = "Hộ Pháp";
  let hpBadgeElement = x("i", "tcs-hp-badge");
  hpBadgeElement.style.backgroundImage = 'url("' + brandPath(LABELS.hp) + "\x22)";
  let hpTitleElement = x("b", "tcs-hp-title", "Hộ Vệ Tập Sự"),
    hpLevelElement = x("span", "tcs-hp-level", "Hộ Pháp · Cấp 1"),
    hpBarElement = x("span", "tcs-hp-bar"),
    X = x("i");
  hpBarElement.append(X);
  let hpTxElement = x("span", "tcs-hp-tx");
  hpTxElement.append(hpTitleElement, hpLevelElement, hpBarElement);
  hpElement.append(hpBadgeElement, hpTxElement);
  hpElement.addEventListener("click", () => v.open("Hộ Pháp"));
  let runlineElement = x("div", "tcs-runline"),
    stopElement = x("button", "tcs-stop", "DỪNG TẤT CẢ");
  stopElement.type = "button";
  let msgElement = x("div", "tcs-msg hidden");
  msgElement.setAttribute("role", "status");
  topElement.append(hpElement, runlineElement, msgElement, stopElement);
  let gridElement = x("div", "tcs-grid"),
    a3 = At.map((job) => {
      let card = x("div", "tcs-card");
      card.dataset.tab = job.label;
      card.style.setProperty("--tcs-map", 'url("' + buildBd(job.map) + "\x22)");
      let nameElement = x("b", "tcs-name", job.label),
        xElement = x("span", "tcs-x"),
        txElement = x("span", "tcs-tx");
      txElement.append(nameElement);
      let hdElement = x("div", "tcs-hd");
      hdElement.append(buildIc(job), txElement);
      let progElement = x("div", "tcs-prog"),
        fill = x("i");
      progElement.append(fill);
      let state = x("span", "tcs-state"),
        swElement = x("div", "tcs-sw");
      swElement.setAttribute("role", "switch");
      swElement.dataset.job = job.label;
      let swTx = x("b", "", "TẮT");
      swElement.append(swTx, x("i"));
      let ftElement = x("div", "tcs-ft");
      ftElement.append(state, swElement);
      card.append(hdElement, xElement, progElement, ftElement);
      card.addEventListener("click", (event) => {
        if (event.target.closest(".tcs-sw")) {
          a8(job);
        } else {
          v.open(job.label);
        }
      });
      gridElement.append(card);
      return {
        job: job,
        card: card,
        xl: xElement,
        fill: fill,
        state: state,
        sw: swElement,
        swTx: swTx,
      };
    }),
    dockElement = x("div", "tcs-dock"),
    a5 = Pt.map((job) => {
      let dkElement = x("button", "tcs-dk");
      dkElement.type = "button";
      dkElement.dataset.tab = job.label;
      let txElement = x("span", "tcs-tx");
      txElement.append(x("b", "tcs-name", job.short || job.label), x("span", "tcs-sub", job.sub));
      dkElement.append(buildIc(job), txElement);
      dkElement.addEventListener("click", () => v.open(job.label));
      dockElement.append(dkElement);
      return { d: job, b: dkElement };
    });
  root.append(topElement, gridElement, dockElement);
  function say(textContent) {
    msgElement.textContent = textContent;
    msgElement.classList.remove("hidden");
    runlineElement.classList.add("hidden");
    clearTimeout(timer);
    timer = setTimeout(() => {
      msgElement.classList.add("hidden");
      runlineElement.classList.remove("hidden");
    }, 4500);
  }
  let a7 = (mode) => [...set].find((item) => item.view && item.view.mode === mode) || null;
  function a8(job) {
    let ab = a7(job.mode);
    if (status.isRunning && status.mode === job.mode) {
      if (ab) {
        ab.fire();
      }
      return;
    }
    if (status.isRunning) {
      say(
        "Đang lo " +
          getTextContent(status.mode) +
          ": tắt việc đó trước rồi mới bật " +
          job.label +
          ".",
      );
      return;
    }
    let ac = v.lockText(job.label);
    if (ac) {
      say(job.label + ":\x20" + ac + ". Bấm thẻ để xem gói.");
      return;
    }
    if (!ab || !ab.view) {
      say("Đang tải thông tin của " + job.label + ", thử lại sau giây lát.");
      return;
    }
    if (!ab.view.canStart) {
      say(job.label + ":\x20" + ab.view.title + ".\x20" + ab.view.text);
      return;
    }
    ab.fire();
  }
  stopElement.addEventListener("click", () => {
    if (!status.isRunning) {
      return;
    }
    let aa = a7(status.mode) || [...set][0];
    if (aa) {
      aa.fire();
    }
  });
  function refresh() {
    let isRunning = status.isRunning;
    for (let ab of a3) {
      let ac = a7(ab.job.mode),
        view = ac && ac.view,
        ae = isRunning && status.mode === ab.job.mode,
        af = v.lockText(ab.job.label),
        sub = ab.job.sub;
      if (ae) {
        sub = status.statusText || "Đang trợ chiến";
      } else {
        if (af) {
          sub = af;
        } else {
          if (view) {
            sub = view.title + (view.text ? " · " + view.text : "");
          }
        }
      }
      ab.xl.textContent = sub;
      ab.xl.title = sub;
      ab.card.classList.toggle("is-run", ae);
      ab.card.classList.toggle("is-lock", !!af);
      ab.card.classList.toggle("is-warn", !ae && !!view && !view.canStart);
      ab.sw.classList.toggle("is-on", ae);
      ab.sw.setAttribute("aria-checked", ae ? "true" : "false");
      ab.sw.classList.toggle("is-block", !ae && (isRunning || !!af || !view || !view.canStart));
      ab.swTx.textContent = ae ? "BẬT" : "TẮT";
      let ah = Math.max(ae ? status.runsPlanned : 0, ae ? status.runsDone : 0),
        ai = view && view.unit ? "\x20" + view.unit : "";
      ab.state.textContent = ae ? (ah > 0 ? status.runsDone + "/" + ah + ai : "Chạy") : "Nghỉ";
      ab.xl.classList.toggle("is-gold", !ae && !!af);
      ab.fill.style.width =
        ae && ah > 0 ? Math.round(100 * Math.min(1, status.runsDone / ah)) + "%" : "";
      ab.fill.parentElement.classList.toggle("is-anim", ae && ah <= 0);
    }
    for (let aj of a5) {
      aj.b.classList.toggle("hidden", !!aj.d.goi && !flag);
      aj.b.classList.toggle("is-lock", !!v.lockText(aj.d.label));
    }
    runlineElement.textContent = isRunning
      ? "Đang chạy: " + getTextContent(status.mode)
      : "Đang nghỉ ngơi";
    runlineElement.classList.toggle("is-run", isRunning);
    stopElement.disabled = !isRunning;
  }
  return {
    root: root,
    refresh: refresh,
    setStatus(status2) {
      status = status2;
      refresh();
    },
    setGoiOn(goiOn) {
      flag = !!goiOn;
      refresh();
    },
    setHoPhap(hoPhapLevel, textContent, levelRate) {
      hpTitleElement.textContent = textContent;
      hpLevelElement.textContent = "Hộ Pháp · Cấp " + hoPhapLevel;
      if (levelRate !== undefined) {
        X.style.width = Math.round(100 * Math.max(0, Math.min(1, levelRate))) + "%";
      }
    },
    cardOf(anchor) {
      if (anchor === "Hộ Pháp") {
        return hpElement;
      }
      let ab = a3.find((item) => item.job.label === anchor);
      if (ab) {
        return ab.card;
      }
      let ac = a5.find((item) => item.d.label === anchor);
      return ac ? ac.b : null;
    },
    say: say,
  };
}
var Et = [{ art: "thu" }, { art: "pb" }, { gly: "vt" }, { art: "nv" }, { art: "tr" }];
var pt = null;
function Mt(root) {
  pt =
    pt ||
    fetch(getHref("data/m-bando.json"))
      .then((response) => response.json())
      .catch(() => ({ scenes: {} }));
  let v = () =>
    pt.then((result) => {
      for (let y of root.querySelectorAll(".tc-scard[data-scene]:not([data-bd])")) {
        let scene = result.scenes && result.scenes[y.dataset.scene];
        y.dataset.bd = scene || "-";
        if (scene && result.maps && result.maps[scene]) {
          y.style.setProperty("--tcs-map", 'url("' + buildBd(scene) + "\x22)");
        }
      }
    });
  new MutationObserver(v).observe(root, { childList: true, subtree: true });
}
var VALUE_584 = 584;
var VALUE_380 = 380;
var VALUE_24 = 24;
var VALUE_10 = 10;
var VALUE_20 = 20;
var $ = (u) => parseFloat(u) || 0;
var _t = {
  [LABELS2.PHO_BAN]: [
    [".tc-view", "Chọn phó bản"],
    [".tc-toggle", "Tuỳ chọn"],
  ],
  [LABELS2.SAT_TRAN]: [[".tc-thecard", "Chọn thế"]],
  [LABELS2.NHIEM_VU]: [[".tc-nvcard", "Vòng ngày · tuần"]],
};
var It =
  ".tc-unlocks,.tc-layer,.tc-view,.tc-chip,.tc-pcard,.tc-scard,.tc-ecard,.tc-nvcard,.tc-ntrow,.mr-frame";
var $t = ".tc-stepper,.mr-btn,.mr-ibtn,.mr-slot";
function ct(item, x = 0, y = 0) {
  return { n: item, x: $(item.style.left) + x, y: $(item.style.top) + y };
}
var gt = (item) =>
  item.matches(".tc-banner,.tc-rule,.vsb") || (item.matches(".mr-frame") && !item.children.length);
function buildR(u, ...v) {
  let w = h("div", "mtc-r " + u);
  w.append(...v);
  return w;
}
function D(className, v) {
  let w = h("div", className);
  w.append(...v);
  return w;
}
function buildTruot(items) {
  let item = items.find((item) => item.n.matches(".tc-zoom-hit"));
  if (!item) {
    return null;
  }
  let w = (F) => items.filter((item) => item.n.matches(F)).map((item) => item.n),
    [first, second] = w(".mr-ibtn"),
    truotElement = D("mtc-truot", [...w(".tc-progress"), item.n]);
  return [
    buildR(
      "mtc-tp",
      D("tx", w(".tc-text:not(.tc-fs-26)")),
      D("rg", [...w(".tc-fs-26"), ...w(".mr-btn")]),
      D("mtc-tp-dong", [first, truotElement, second]),
    ),
  ];
}
function buildSeg(items, list) {
  items.sort((left, right) => left.y - right.y || left.x - right.x);
  let list2 = [],
    y = 0,
    kvElement = null,
    y2 = 0,
    buildSeg = () => {
      if (!list2.length) {
        return;
      }
      let H = list2;
      list2 = [];
      let I = H.filter((item) => item.n.matches(".tc-text")),
        J = H.filter((item) => item.n.matches($t) || item.n.matches("input")),
        K = H.filter((item) => item.n.matches(".tc-radio")),
        L = H.find((item) => item.n.matches(".tc-toggle"));
      if (K.length && L && L.n.querySelector(".tc-toggle-label").textContent) {
        list2 = [L];
        buildSeg();
        list2 = H.filter((item) => item !== L);
        buildSeg();
        return;
      }
      let segElement = null;
      if (K.length) {
        if (kvElement && kvElement.matches(".mtc-seg") && !I.length) {
          kvElement.querySelector(".sgs").append(...K.map((item) => item.n));
          y2 = y;
          return;
        }
        segElement = buildR(
          "mtc-seg",
          ...(I.length
            ? [
                D(
                  "tx",
                  I.map((item) => item.n),
                ),
              ]
            : []),
          D(
            "sgs",
            K.map((item) => item.n),
          ),
        );
      } else {
        if (L && L.n.querySelector(".tc-toggle-label").textContent) {
          segElement = L.n;
          segElement.classList.add("mtc-sw");
          segElement.append(
            ...H.filter((item) => item !== L).map((item) => {
              item.n.classList.add("mtc-kem");
              return item.n;
            }),
          );
        } else {
          if (L) {
            segElement = buildR(
              "mtc-win",
              ...H.sort((left, right) => left.x - right.x).map((item) => item.n),
            );
          } else {
            if (H.some((item) => item.n.matches("input"))) {
              segElement = D(
                "mtc-ip",
                H.sort((left, right) => left.x - right.x).map((item) => item.n),
              );
            } else {
              if (!J.length && !I.length) {
                segElement = buildR("mtc-kv", ...H.map((item) => item.n));
              } else {
                if (J.length) {
                  let P = Math.min(...J.map((item) => item.x)),
                    Q = Math.max(...J.map((item) => item.x)),
                    R = I.filter((item) => item.x > P && item.x < Q),
                    S = I.filter((item) => !R.includes(item));
                  segElement = buildR(
                    "mtc-bt",
                    D(
                      "tx",
                      S.map((item) => item.n),
                    ),
                    D(
                      "rg",
                      [...J, ...R].sort((left, right) => left.x - right.x).map((item) => item.n),
                    ),
                  );
                } else {
                  if (I.length === 1) {
                    let U = I[0].n;
                    if (kvElement && kvElement.matches(".mtc-seg, .mtc-bt") && y - y2 <= VALUE_20) {
                      U.classList.add("mtc-phu");
                      (kvElement.querySelector(".tx") || kvElement).append(U);
                      return;
                    }
                    U.classList.add("mtc-nt");
                    segElement = U;
                  } else {
                    segElement = buildR(
                      "mtc-kv",
                      D(
                        "tx",
                        I.slice(0, -1).map((item) => item.n),
                      ),
                      D("rt", [I[I.length - 1].n]),
                    );
                  }
                }
              }
            }
          }
        }
      }
      list.push(segElement);
      kvElement = segElement;
      y2 = y;
    };
  for (let item of items) {
    if (item.n.matches(".tc-progress")) {
      buildSeg();
      if (kvElement && kvElement.matches(".mtc-nt")) {
        let kvElement2 = buildR("mtc-kv", D("tx", [kvElement]), item.n);
        list[list.length - 1] = kvElement2;
        kvElement = kvElement2;
      } else {
        if (kvElement && kvElement.matches(".mtc-kv")) {
          kvElement.append(item.n);
        } else {
          kvElement = buildR("mtc-kv", item.n);
          list.push(kvElement);
        }
      }
      y2 = item.y;
      continue;
    }
    if (item.n.matches(It)) {
      buildSeg();
      list.push(item.n);
      kvElement = null;
      continue;
    }
    if (list2.length && item.y - y > VALUE_10) {
      buildSeg();
    }
    if (!list2.length) {
      y = item.y;
    }
    list2.push(item);
  }
  buildSeg();
}
export {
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
};
