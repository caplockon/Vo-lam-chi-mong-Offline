import "./3-scene.js";
import { b as d, c as e } from "../character-select.js";
import {
  C as getSrc,
  D as getSrc2,
  L as M,
  M as P,
  O as LABELS5,
  a as VALUE_1000,
  b as VALUE_580,
} from "../character-creation.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
import { a as a5 } from "../../ui-kit/art-cache.js";
import { e as aq, o as ar } from "../../core/browser-support.js";
import { zs } from "./2-fragment-shader.js";
import { Scene } from "./3-scene.js";
var href = new URL("../../../vendor/three/three.module.min.js", import.meta.url).href;
var VALUE_24 = 24;
var VALUE_90 = 90;
function Zt(win) {
  try {
    let match = /[?&]login3d=(high|mid|low|off)(?![\w-])/.exec(
      (win && win.location && win.location.search) || "",
    );
    return match ? match[1] : "";
  } catch {
    return "";
  }
}
function ni(doc) {
  try {
    let canvas = doc.createElement("canvas"),
      context = canvas.getContext && canvas.getContext("webgl2");
    if (!context) {
      return false;
    }
    let aM = ar(context),
      extension = context.getExtension && context.getExtension("WEBGL_lose_context");
    if (extension) {
      extension.loseContext();
    }
    return aM ? "soft" : true;
  } catch {
    return false;
  }
}
function buildStage3d(aJ, aK = {}) {
  let win = aK.win || (typeof window < "u" ? window : null),
    doc = aK.doc || (typeof document < "u" ? document : null),
    loadThree = aK.loadThree || (() => import(href)),
    record = {
      mode: "pending",
      scene: null,
      canvas: null,
      step: "login",
      servers: null,
      selected: 0,
      feature: null,
      raf: 0,
      running: false,
      disposed: false,
      slow: 0,
      lastFrameAt: 0,
      intervalSum: 0,
      intervalCount: 0,
      costSum: 0,
      degraded: [],
      tilt0: null,
      reason: "",
      notice: false,
    },
    list = [],
    aQ = (win, b1, b2, b3) => {
      if (win && typeof win.addEventListener == "function") {
        win.addEventListener(b1, b2, b3);
        list.push(() => win.removeEventListener(b1, b2, b3));
      }
    };
  function aR(notice) {
    record.notice = notice;
    if (aK.onNotice) {
      aK.onNotice(notice);
    }
  }
  function aS(reason) {
    if (record.mode !== "static") {
      if (record.notice) {
        aR(false);
      }
      aX();
      if (record.scene) {
        try {
          record.scene.dispose();
        } catch (error) {
          a5.warn("login3d", "giải phóng cảnh lỗi:", error);
        }
        record.scene = null;
      }
      if (record.canvas) {
        record.canvas.remove();
        record.canvas = null;
      }
      record.mode = "static";
      record.reason = reason;
      a5.info("login3d", "dùng nền tĩnh: " + reason);
      if (aK.onMode) {
        aK.onMode("static");
      }
    }
  }
  function aT() {
    let innerWidth = (win && win.innerWidth) || aJ.clientWidth || 1000,
      innerHeight = (win && win.innerHeight) || aJ.clientHeight || 580;
    return { w: innerWidth, h: innerHeight };
  }
  function aU(lastFrameAt) {
    record.raf = 0;
    if (!record.running || !record.scene) {
      return;
    }
    aV();
    if (!record.scene.needsFrame(lastFrameAt)) {
      record.lastFrameAt = 0;
      return;
    }
    let now = win.performance && win.performance.now ? win.performance.now() : lastFrameAt;
    try {
      record.scene.frame(lastFrameAt);
    } catch (error) {
      a5.error("login3d", "lỗi khi vẽ cảnh:", error);
      aS("lỗi khi vẽ cảnh");
      return;
    }
    record.costSum +=
      (win.performance && win.performance.now ? win.performance.now() : lastFrameAt) - now;
    if (record.scene.noticeShown !== record.notice) {
      aR(record.scene.noticeShown);
    }
    if (record.lastFrameAt) {
      let b3 = lastFrameAt - record.lastFrameAt;
      if (
        b3 < 500 &&
        ((record.intervalSum += b3),
        record.intervalCount++,
        (record.slow = b3 > VALUE_24 ? record.slow + 1 : Math.max(0, record.slow - 2)),
        record.slow >= VALUE_90 && !record.scene.q.pinned)
      ) {
        record.slow = 0;
        let b4 = record.scene.degrade();
        if (b4) {
          record.degraded.push(b4);
          a5.info("login3d", "máy không giữ được khung hình, hạ " + b4);
        }
      }
    }
    record.lastFrameAt = lastFrameAt;
  }
  function aV() {
    if (record.running && !record.raf && win && typeof win.requestAnimationFrame == "function") {
      record.raf = win.requestAnimationFrame(aU);
    }
  }
  function aW() {
    if (!(record.disposed || !record.scene || (doc && doc.hidden))) {
      record.running = true;
      record.lastFrameAt = 0;
      aV();
    }
  }
  function aX() {
    record.running = false;
    if (record.raf && win && typeof win.cancelAnimationFrame == "function") {
      win.cancelAnimationFrame(record.raf);
    }
    record.raf = 0;
  }
  function aY() {
    let scene = record.scene;
    if (scene) {
      if (record.feature) {
        scene.setFeature(record.feature);
      }
      if (record.servers) {
        scene.setServers(record.servers, record.selected);
      }
      scene.setStep(record.step);
    }
  }
  function aZ(canvas) {
    aQ(win, "resize", () => {
      if (record.scene) {
        let b1 = aT();
        record.scene.resize(b1.w, b1.h);
      }
    });
    aQ(doc, "visibilitychange", () => (doc.hidden ? aX() : aW()));
    aQ(
      win,
      "pointermove",
      (event) => {
        if (record.scene && event.pointerType !== "touch") {
          let b2 = aT();
          record.scene.setPointer((event.clientX / b2.w) * 2 - 1, 1 - (event.clientY / b2.h) * 2);
        }
      },
      { passive: true },
    );
    aQ(
      win,
      "deviceorientation",
      (b1) => {
        if (!(!record.scene || typeof b1.gamma != "number" || typeof b1.beta != "number")) {
          if (!record.tilt0) {
            record.tilt0 = { g: b1.gamma, b: b1.beta };
          }
          record.scene.setTilt((b1.gamma - record.tilt0.g) / 25, -(b1.beta - record.tilt0.b) / 25);
        }
      },
      { passive: true },
    );
    aQ(canvas, "click", (event) => {
      if (!record.scene || !aK.onPick) {
        return;
      }
      let b2 = aT(),
        b3 = record.scene.pick((event.clientX / b2.w) * 2 - 1, 1 - (event.clientY / b2.h) * 2);
      if (b3) {
        aK.onPick(b3);
      }
    });
    aQ(canvas, "webglcontextlost", (event) => {
      if (typeof event.preventDefault == "function") {
        event.preventDefault();
      }
      aS("mất ngữ cảnh WebGL");
    });
  }
  return {
    ready: (async () => {
      if (aK.disabled || !win || !doc || Zt(win) === "off") {
        aS("cảnh 3D bị tắt");
        return record.mode;
      }
      let b0 = ni(doc);
      if (!b0) {
        aS("máy không có WebGL2");
        return record.mode;
      }
      if (b0 === "soft" && !Zt(win)) {
        aS("máy vẽ bằng phần mềm");
        return record.mode;
      }
      let three = null;
      try {
        three = await loadThree();
      } catch {
        aS("chưa nạp được three.js");
        return record.mode;
      }
      if (record.disposed || record.mode === "static") {
        return record.mode;
      }
      let navigator = win.navigator || {},
        force = Zt(win),
        quality = zs({
          force: force,
          dpr: win.devicePixelRatio,
          touch: (navigator.maxTouchPoints || 0) > 0,
          cores: navigator.hardwareConcurrency,
          memGB: navigator.deviceMemory,
          reducedMotion: !!(
            win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches
          ),
          saveData: !!(navigator.connection && navigator.connection.saveData),
          net: (navigator.connection && navigator.connection.effectiveType) || "",
          width: win.innerWidth,
          height: win.innerHeight,
        }),
        canvas = doc.createElement("canvas");
      canvas.className = "lg-stage3d";
      canvas.setAttribute("aria-hidden", "true");
      if (canvas.style) {
        canvas.style.width = "100%";
        canvas.style.height = "100%";
      }
      aJ.insertBefore(canvas, aJ.firstChild);
      try {
        record.scene = new Scene(three, canvas, {
          art: aK.art || M,
          quality: quality,
          bodyArt: getSrc,
          wenziArt: getSrc2,
          feature: LABELS5,
          flagFrame: aK.flags === false ? undefined : P,
          plates: aK.plates !== false,
          createCanvas: aK.createCanvas,
          loadImage: aK.loadImage,
        });
      } catch (error) {
        a5.warn("login3d", "không dựng được cảnh 3D:", error);
        canvas.remove();
        aS("không dựng được cảnh 3D");
        return record.mode;
      }
      record.canvas = canvas;
      record.mode = "3d";
      let b6 = aT();
      record.scene.resize(b6.w, b6.h);
      aZ(canvas);
      aY();
      a5.info(
        "login3d",
        "cảnh 3D sẵn sàng: mức " +
          quality.tier +
          ", tỉ lệ điểm ảnh " +
          quality.pixelRatio +
          ", hậu kỳ " +
          (quality.post ? "bật" : "tắt") +
          ", tranh " +
          (quality.lite ? "nhẹ" : "đầy đủ") +
          ",\x20" +
          quality.petals +
          " cánh hoa, " +
          quality.snow +
          " hạt tuyết, chuyển động " +
          (quality.animate ? "bật" : "tắt"),
      );
      if (aK.onMode) {
        aK.onMode("3d");
      }
      aW();
      return record.mode;
    })(),
    get mode() {
      return record.mode;
    },
    get noticeShown() {
      return record.mode === "3d" && record.notice;
    },
    get noticeRect() {
      return record.mode === "3d" && record.notice && record.scene && record.scene.noticeBox
        ? record.scene.noticeBox
        : null;
    },
    get plateBox() {
      return record.mode === "3d" && record.scene ? record.scene.plateBox : null;
    },
    get reason() {
      return record.reason;
    },
    setStep(step) {
      record.step = step;
      if (record.scene) {
        record.scene.setStep(step);
      }
    },
    setServers(servers, selected) {
      record.servers = servers;
      record.selected = selected;
      if (record.scene) {
        record.scene.setServers(servers, selected);
      }
    },
    setFeature(feature) {
      let feature2 =
        feature && LABELS5.includes(feature)
          ? [feature, ...LABELS5.filter((item) => item !== feature)]
          : LABELS5.slice();
      record.feature = feature2;
      if (record.scene) {
        record.scene.setFeature(feature2);
      }
    },
    get scene() {
      return record.scene;
    },
    get step() {
      return record.step;
    },
    select(selected) {
      record.selected = selected;
      if (record.scene) {
        record.scene.select(selected);
      }
    },
    stats() {
      let intervalCount = record.intervalCount;
      return {
        mode: record.mode,
        reason: record.reason,
        degraded: record.degraded.slice(),
        fps: intervalCount > 0 ? Math.round((1000 * intervalCount) / record.intervalSum) : 0,
        frameCostMs:
          record.scene && record.scene.frames > 0
            ? Math.round((record.costSum / record.scene.frames) * 100) / 100
            : 0,
        ...(record.scene ? record.scene.stats() : {}),
      };
    },
    dispose() {
      if (!record.disposed) {
        record.disposed = true;
        aX();
        for (let b0 of list.splice(0)) {
          b0();
        }
        if (record.scene) {
          record.scene.dispose();
          record.scene = null;
        }
        if (record.canvas) {
          record.canvas.remove();
          record.canvas = null;
        }
      }
    },
  };
}
var on = {};
var resolve = () => {};
var promise = new Promise((resolve2) => {
  resolve = resolve2;
});
function or(aJ, dnNenView) {
  on[aJ] = dnNenView;
  resolve();
}
function oi(aJ, aK) {
  return !buildTouch() || on[aJ]
    ? null
    : Promise.race([promise, new Promise((resolve) => setTimeout(resolve, aK))]);
}
function ii(aJ, panelView) {
  return (buildTouch() && on[aJ]) || panelView;
}
var VLCM_LAST_ACCOUNT = "vlcm_last_account";
var VLCM_REMEMBER = "vlcm_remember";
var VLCM_SAVED_LOGIN = "vlcm_saved_login";
var VLCM_LAST_SERVER = "vlcm_last_server";
var VLCM_LAST_GAME_SERVER = "vlcm_last_game_server";
var VLCM_TICKET_USED = "vlcm_ticket_used";
var VLCM_GAME_ADDR = "vlcm_game_addr";
var VLCM_O_CONG = "vlcm_o_cong";
var VLCM_LAST_PARTY = "vlcm_last_party";
var VALUE_2800 = 2800;
var DANG_VAO_MAY_CHU = "Đang vào máy chủ…";
var THU_LAI = "Thử lại";
var VE_TRANG_CHON_MAY_CHU = "Về trang chọn máy chủ";
var VALUE_8000 = 8000;
var VALUE_380 = 380;
var VALUE_500 = 500;
var VALUE_4 = 4;
var Js = false;
var VALUE_40 = 40;
var VALUE_3000 = 3000;
var di = aq() ? 120 * 1000 : 600 * 1000;
var FF0000 = "#ff0000";
var error = "Tính năng xóa nhân vật đang tạm đóng";
var VALUE_0_94 = 0.94;
function buildRot(element, aK) {
  let w = element && element.clientWidth > 0 ? element.clientWidth : aK.innerWidth,
    h = element && element.clientHeight > 0 ? element.clientHeight : aK.innerHeight,
    aN = aK.document,
    flag = !!(aN && aN.documentElement && aN.documentElement.classList.contains("vl-rot")),
    top = 0,
    visualViewport = aK.visualViewport;
  if (!flag && visualViewport && visualViewport.width > 0 && visualViewport.height > 0) {
    top = Math.max(0, visualViewport.offsetTop || 0);
    w = Math.min(w, visualViewport.width);
    h = Math.min(h - top, visualViewport.height);
  }
  let element2 =
    aN && typeof aN.querySelector == "function" ? aN.querySelector(".vl-safe-probe") : null;
  if (element2 && typeof aK.getComputedStyle == "function") {
    let computedStyle = aK.getComputedStyle(element2),
      aT = (aY) => parseFloat(aY) || 0,
      [max, second, third, max2] = [
        aT(computedStyle.paddingTop),
        aT(computedStyle.paddingRight),
        aT(computedStyle.paddingBottom),
        aT(computedStyle.paddingLeft),
      ];
    w -= 2 * (flag ? Math.max(max, third) : Math.max(max2, second));
    h -= flag ? second : max;
    top += flag ? second : max;
  }
  return { w: w, h: h, top: top };
}
function wi(rot) {
  return !(rot.w > 0) || !(rot.h > 0)
    ? 1
    : Math.min(1, Math.min(rot.w / VALUE_1000, rot.h / VALUE_580) * VALUE_0_94);
}
var oe = { dsKenh: [], dsNv: [], nhac: "" };
function Zs(channel, id) {
  let aL = Number(channel.count);
  return {
    id: id,
    ten: String(channel.name || ""),
    so: Number.isFinite(aL) && aL >= 0 ? aL : -1,
    tt: Number(channel.status) | 0,
    day: d(channel),
  };
}
var nhac = "Chưa có nhân vật — cần tạo nhân vật trước";
function to(aJ, want, aL, phoneOK, text = "", channels = [], phoneWhy = "") {
  let aQ = (row) => !d(row) && !(row.mobile && phoneOK === false),
    row = aJ.find((row) => rn(row) === want) || null;
  if (row && aQ(row) && !text) {
    return { row: row, nhac: "" };
  }
  let name = row ? row.name : "Kênh đã chọn",
    aT =
      text ||
      (row
        ? row.mobile && phoneOK === false
          ? e(name, phoneWhy)
          : name + " đã đầy hoặc tạm đóng"
        : name + " không còn");
  if (!aL) {
    return { row: null, nhac: aT + ", hãy chọn kênh khác" };
  }
  let row2 = an(
    aJ.filter((item) => item !== row),
    phoneOK,
    channels,
  );
  return row2
    ? { row: row2, nhac: aT + ", đã vào " + row2.name }
    : { row: null, nhac: aT + ", không còn kênh nào vào được" };
}
var rn = (row) => (row.channel !== undefined ? row.channel : row.id);
function an(aJ, phoneOK, channels = []) {
  let server = aJ.length ? aJ[0].server : undefined,
    aN = (row) =>
      Number.isFinite(row.count) && row.count >= 0
        ? row.count
        : 1000000000 + (Number(row.status) | 0),
    row = null;
  for (let row2 of aJ) {
    if (
      row2.server === server &&
      !d(row2) &&
      !(row2.mobile && phoneOK === false) &&
      !channels.includes(rn(row2)) &&
      (!row || aN(row2) < aN(row))
    ) {
      row = row2;
    }
  }
  return row;
}
function yi(aJ, want, want2, aM, phoneOK, text = "", channels = [], phoneWhy = "") {
  if (want > 0) {
    return to(aJ, want, aM, phoneOK, text, channels, phoneWhy);
  }
  if (want === 0 && want2 > 0 && !channels.includes(want2) && aJ.some((row) => rn(row) === want2)) {
    return to(aJ, want2, true, phoneOK, text, channels, phoneWhy);
  }
  let row = an(aJ, phoneOK, channels);
  return row
    ? { row: row, nhac: text ? text + ", đã vào " + row.name : "" }
    : {
        row: null,
        nhac: (text ? text + ",\x20" : "") + "Các kênh đều đầy hoặc tạm đóng, hãy chọn kênh khác",
      };
}
export {
  DANG_VAO_MAY_CHU,
  FF0000,
  Js,
  THU_LAI,
  VALUE_2800,
  VALUE_3000,
  VALUE_380,
  VALUE_4,
  VALUE_40,
  VALUE_500,
  VALUE_8000,
  VE_TRANG_CHON_MAY_CHU,
  VLCM_GAME_ADDR,
  VLCM_LAST_ACCOUNT,
  VLCM_LAST_GAME_SERVER,
  VLCM_LAST_PARTY,
  VLCM_LAST_SERVER,
  VLCM_O_CONG,
  VLCM_REMEMBER,
  VLCM_SAVED_LOGIN,
  VLCM_TICKET_USED,
  Zs,
  an,
  buildRot,
  buildStage3d,
  di,
  error,
  ii,
  nhac,
  oe,
  oi,
  or,
  wi,
  yi,
};
