import "./1-get-text-content.js";
import {
  c as getRoot,
  d as h,
  i as getWoundFrame,
  k as getClaim2,
  l as buildIbtn,
  n as buildCheck,
  p as r,
} from "../../ui-kit/drawer-controls.js";
import { i as u } from "../../ui-kit/window-placement.js";
import { C as w } from "../../ui-kit/art-cache.js";
import { getTextContent, readRecord } from "./1-get-text-content.js";
function readRecord18(reader) {
  return {
    itemID: reader.i32(),
    name: readRecord(reader),
    quality: reader.u8(),
    count: reader.i32(),
    source: readRecord(reader),
    mapName: readRecord(reader),
  };
}
function readRecord19(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    level: reader.u8(),
    title: readRecord(reader),
    exp: reader.i32(),
    levelExp: reader.i32(),
    nextExp: reader.i32(),
    minuteExp: reader.i32(),
    minuteMax: reader.i32(),
    unlocks: [],
    tasks: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.unlocks.push({
      level: reader.u8(),
      text: readRecord(reader),
      isOpen: reader.u8() === 1,
    });
  }
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.tasks.push({
      type: reader.u8(),
      title: readRecord(reader),
      progress: reader.i32(),
      target: reader.i32(),
      exp: reader.i32(),
      copper: reader.i32(),
      isClaimed: reader.u8() === 1,
    });
  }
  record.allClaimed = reader.u8() === 1;
  record.allExp = reader.i32();
  record.giftID = reader.i32();
  record.giftName = readRecord(reader);
  record.giftCount = reader.i32();
  record.levelRate =
    record.nextExp > record.levelExp
      ? Math.max(
          0,
          Math.min(1, (record.exp - record.levelExp) / (record.nextExp - record.levelExp)),
        )
      : 1;
  return record;
}
function readRecord20(reader) {
  let record = {
    on: reader.u8() === 1,
    tier: reader.u8(),
    premiumLeft: reader.i32(),
    vipLeft: reader.i32(),
    usedToday: reader.i32(),
    limitToday: reader.i32(),
    packs: [],
    features: [],
    at: performance.now(),
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.packs.push({
      ma: reader.u8(),
      ten: readRecord(reader),
      gia: reader.i32(),
      giaGach: reader.i32(),
      soNgay: reader.i16(),
      gioMoiNgay: reader.i16(),
    });
  }
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.features.push({
      ma: readRecord(reader),
      ten: readRecord(reader),
      goi: reader.u8(),
      the: readRecord(reader),
    });
  }
  record.message = readRecord(reader);
  record.ok = reader.u8() === 1;
  return record;
}
function Ae(x) {
  return String(x || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
}
function getTextContent2(x) {
  return String(x || "")
    .split("\x20")
    .map((item) => item && item.charAt(0).toUpperCase() + item.slice(1))
    .join("\x20");
}
function ke(x) {
  let y = Math.round(Math.abs(Number(x) || 0)),
    B = String(y).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (x < 0 ? "-" : "") + B;
}
function we(durationSec) {
  let y = Math.floor(durationSec / 3600),
    B = Math.floor((durationSec % 3600) / 60),
    C = durationSec % 60;
  return y > 0 ? y + " giờ " + B + " phút" : B > 0 ? B + " phút " + C + " giây" : C + " giây";
}
function Ie(sceneID, monsterID, x, y) {
  return monsterID > 0 ? sceneID + "#" + monsterID : sceneID + "@" + x + "," + y;
}
var LABELS = Object.freeze({
  GOLD_LIGHT: "tc-c-gold-light",
  GOLD: "tc-c-gold",
  GOLD_DARK: "tc-c-gold-dark",
  PAPER: "tc-c-paper",
  PAPER_DIM: "tc-c-paper-dim",
  JADE: "tc-c-jade",
  GREY: "tc-c-grey",
  DANGER: "tc-c-danger",
  WARN: "tc-c-warn",
  LOW_LEVEL: "tc-c-low",
});
function buildText(name, y, B, isOpen = false, H = {}) {
  let root = getRoot("div", "tc-text tc-fs-" + y + "\x20" + B + (isOpen ? " t-bold" : ""), name);
  h(root, H.x || 0, H.y || 0);
  if (H.w !== undefined) {
    root.style.width = H.w + "px";
    root.style.textAlign = H.align || "left";
    root.classList.add("tc-wrap");
  }
  return root;
}
function buildC(name, textContent, paper) {
  name.textContent = textContent;
  if (paper) {
    for (let C of [...name.classList]) {
      if (C.startsWith("tc-c-")) {
        name.classList.remove(C);
      }
    }
    name.classList.add(paper);
  }
}
var head = 34;
function buildWindow(x, y) {
  let root = getRoot("div", "tc-window hidden " + y.className);
  root.style.width = y.w + "px";
  root.style.height = y.h + "px";
  let head2 = h(getRoot("div", "tc-window-head"), 0, 0, y.w, head);
  w(head2, "title", { mode: "slice" });
  let root2 = getRoot("div", "t-title tc-window-title", y.title);
  root2.style.top = "9px";
  head2.appendChild(root2);
  let body = h(getRoot("div", "tc-window-body"), 0, head - 1, y.w, y.h - head + 1);
  w(body, "canvas", { mode: "slice" });
  root.append(body, head2);
  let record = {
      root: root,
      body: body,
      head: head2,
      get visible() {
        return !root.classList.contains("hidden");
      },
      open() {
        r(root, false);
        u(root);
      },
      close() {
        if (record.visible) {
          r(root, true);
          if (y.onClose) {
            y.onClose();
          }
        }
      },
    },
    y2 = Math.floor((head - 18) / 2),
    N = h(
      buildIbtn({ skin: "closeButton" }, "Đóng", () => record.close()),
      y.w - 19 - y2,
      y2,
      19,
      18,
    );
  N.classList.add("tc-close");
  root.appendChild(N);
  let record2 = null;
  head2.classList.add("tc-drag");
  head2.addEventListener("pointerdown", (event) => {
    if (event.button === 0) {
      let rect = root.getBoundingClientRect();
      record2 = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    }
  });
  window.addEventListener("pointermove", (event) => {
    if (record2) {
      root.style.left =
        Math.max(0, Math.min(event.clientX - record2.dx, window.innerWidth - 60)) + "px";
      root.style.top =
        Math.max(0, Math.min(event.clientY - record2.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record2 = null;
  });
  x.appendChild(root);
  return record;
}
function buildBanner(w2, head, name, name2, H) {
  if (A.desk && head === 72) {
    head = A.BH;
  }
  let root = h(getRoot("div", "tc-banner"), 0, 0, w2, head);
  w(root, "canvas1", { mode: "slice" });
  let desk = A.desk;
  root.append(
    buildText(
      name,
      22,
      LABELS.GOLD_LIGHT,
      true,
      desk ? { x: 16, y: 5 } : { x: 80, y: Math.round(head / 2 - 25) },
    ),
    buildText(
      name2,
      12,
      LABELS.PAPER,
      false,
      desk ? { x: 18, y: 33 } : { x: 82, y: Math.round(head / 2 + 4) },
    ),
  );
  let M = desk
      ? h(getRoot("div", "tc-seal"), w2 - 78, 6, 60, 26)
      : h(getRoot("div", "tc-seal"), w2 - 52 - 30, Math.round(head / 2 - 18), 60, 36),
    root2 = getRoot("div", "tc-seal-main tc-fs-11 t-bold", H ? H[0] : ""),
    root3 = getRoot("div", "tc-seal-sub tc-fs-9", H ? H[1] : "");
  M.append(root2, root3);
  r(M, !H);
  root.appendChild(M);
  return {
    root: root,
    setSeal(textContent, textContent2) {
      root2.textContent = textContent;
      root3.textContent = textContent2;
      r(M, !textContent);
    },
  };
}
function buildToggle(textContent, w, B) {
  let root = getRoot("div", "tc-toggle");
  root.style.width = w + "px";
  let check = buildCheck(false, (K) => B(K)),
    root2 = getRoot("div", "tc-text tc-fs-12 tc-c-paper tc-toggle-label", textContent);
  root.append(check, root2);
  root2.addEventListener("click", () => {
    if (!check.disabled) {
      check.click();
    }
  });
  return {
    root: root,
    get selected() {
      return check.dataset.on === "1";
    },
    set(K) {
      check.dataset.on = K ? "1" : "0";
      check.classList.toggle("is-on", K);
      check.setAttribute("aria-checked", K ? "true" : "false");
    },
    set enabled(enabled) {
      check.disabled = !enabled;
      root.classList.toggle("is-disabled", !enabled);
    },
  };
}
var head2 = 52;
var A = { desk: false, W: 584, H: 440, BH: 72, AW: 320, SW: 190, BW: 124 };
function Ge(desk) {
  Object.assign(
    A,
    desk
      ? { desk: desk, W: 504, H: 421, BH: 52, AW: 252, SW: 144, BW: 104 }
      : { desk: desk, W: 584, H: 440, BH: 72, AW: 320, SW: 190, BW: 124 },
  );
}
var set = new Set();
var textContent = "";
var set2 = new Set();
function Re(x) {
  textContent = x || "";
  for (let y of set) {
    y.syncFree();
  }
}
function buildAction(onPut) {
  let root = getRoot("div", "tc-action"),
    { AW: I, SW: w, BW: w2 } = A;
  root.style.width = I + "px";
  root.style.height = head2 + "px";
  let woundFrame = getWoundFrame("backGroud", 0, 0, w, head2),
    desk = A.desk,
    name = buildText("", 12, LABELS.GOLD_LIGHT, true, desk ? { x: 9, y: 4 } : { x: 6, y: 2 }),
    name2 = buildText(
      "",
      11,
      LABELS.PAPER,
      false,
      desk ? { x: 9, y: 19, w: w - 18 } : { x: 4, y: 16, w: w - 8 },
    );
  name2.classList.add("tc-clip2");
  let text = buildText("", 11, LABELS.GOLD_LIGHT, true, {
      x: w - (desk ? 92 : 86),
      y: desk ? 4 : 2,
      w: 80,
      align: "right",
    }),
    progressElement = h(getRoot("div", "tc-progress"), 6, head2 - 6, w - 12, 4),
    root2 = getRoot("div", "tc-progress-fill");
  progressElement.appendChild(root2);
  let claim2 = getClaim2("button", "KHỞI HÀNH", onPut);
  claim2.classList.add("tc-start", "tc-fs-16", "t-bold");
  h(claim2, I - w2, 0, w2, head2);
  let freeTagElement = h(getRoot("div", "tc-free-tag tc-fs-9 t-bold"), 0, -8);
  root.append(woundFrame, name, name2, text, progressElement, claim2, freeTagElement);
  let running = false,
    record = {
      root: root,
      view: null,
      fire() {
        if (!claim2.disabled) {
          onPut();
        }
      },
      syncFree() {
        freeTagElement.textContent = textContent;
        r(freeTagElement, !textContent || running);
        freeTagElement.style.left = "";
        freeTagElement.style.right = "4px";
      },
      apply(a9, mode, title, text2, ad, unit) {
        running = a9.isRunning;
        let mine = a9.isRunning && a9.mode === mode;
        record.view = {
          mode: mode,
          title: title,
          text: text2,
          canStart: !!ad,
          mine: mine,
          running: running,
          st: a9,
          unit: unit,
        };
        claim2.textContent = running ? "DỪNG LẠI" : "KHỞI HÀNH";
        claim2.classList.toggle("is-stop", running);
        claim2.disabled = !(running || ad);
        let textContent, textContent2;
        if (mine) {
          textContent = "Đang trợ chiến";
          textContent2 = a9.statusText;
        } else {
          if (running) {
            textContent = "Đang lo " + getTextContent(a9.mode);
            textContent2 = a9.statusText || "Dừng việc đang làm rồi mới khởi hành ở đây.";
          } else {
            textContent = title;
            textContent2 = text2;
          }
        }
        buildC(name, textContent, running ? LABELS.JADE : LABELS.GOLD_LIGHT);
        buildC(name2, textContent2);
        let runsDone = mine ? a9.runsDone : 0,
          runsDone2 = Math.max(mine ? a9.runsPlanned : 0, runsDone),
          al = !!unit && runsDone2 > 0;
        r(text, !al);
        r(progressElement, !al);
        if (al) {
          text.textContent = runsDone + "/" + runsDone2 + "\x20" + unit;
          root2.style.width = Math.round((w - 12) * Math.min(1, runsDone / runsDone2)) + "px";
        }
        record.syncFree();
      },
    };
  set.add(record);
  set2.add(record);
  record.syncFree();
  return record;
}
function buildSection(nameX, y, w, head, name) {
  let root = getWoundFrame("box", nameX, y, w, head);
  root.classList.add("tc-section");
  let title = buildText(name, 12, LABELS.GOLD_LIGHT, true, { x: 21, y: 5 });
  root.appendChild(title);
  return { root: root, title: title };
}
function $e(w, h) {
  return getWoundFrame("box", 0, 0, w, h);
}
export {
  $e,
  A,
  Ae,
  Ge,
  Ie,
  LABELS,
  Re,
  buildAction,
  buildBanner,
  buildC,
  buildSection,
  buildText,
  buildToggle,
  buildWindow,
  getTextContent2,
  head,
  ke,
  readRecord18,
  readRecord19,
  readRecord20,
  set2,
  we,
};
