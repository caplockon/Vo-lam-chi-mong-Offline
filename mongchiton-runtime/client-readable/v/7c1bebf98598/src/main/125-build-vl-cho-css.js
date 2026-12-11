import "./124-build-touch.js";
import { N as NetworkAndWorld } from "../game/network-and-world.js";
import { c as a99 } from "../core/feature-registry.js";
import { a as TextureAtlas } from "../rendering/texture-atlas.js";
import { a as PerformanceView } from "../rendering/webgl-renderer.js";
import { a as agX } from "../core/session-guard.js";
import { e as ah5 } from "../chat/chat-box.js";
import { a as aib } from "../ui-kit/ui-scale.js";
import { f as aji, g as ajj } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { m as ajY, n as ajZ } from "../ui-kit/window-placement.js";
import { a as akc, c as akd, d as ake, e as akf } from "../ui-kit/art-cache.js";
import { i as akw, j as akx, k as aky, l as akz, n as akB } from "../core/browser-support.js";
import { a as akC } from "../core/event-bus.js";
import { A as getHref, s as akT } from "../core/environment.js";
import { Mg, buildLa3 } from "./001-build-tostring.js";
import { _y } from "./116-get-heart.js";
import { Cy, Ey } from "./117-vmap.js";
import { $W, VALUE_150004 } from "./118-typing.js";
import { Ny } from "./119-part.js";
import { VALUE_100016, buildNhap, cell } from "./122-build-nhap.js";
import { N7 } from "./123-rot-view.js";
import { buildStat, buildTouch8, set14 } from "./124-build-touch.js";
function $7() {
  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        return;
      }
      if (!$ut(event.target, event.deltaY !== 0 ? "y" : "x")) {
        event.preventDefault();
      }
    },
    { passive: false, capture: true },
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if ((event.ctrlKey || event.metaKey) && set14.has(event.code)) {
        event.preventDefault();
      }
    },
    true,
  );
}
function $ut(target, al2) {
  let al3 = typeof document < "u" ? document : null;
  for (
    let target2 = target;
    target2 && target2 !== al3 && target2.nodeType === 1;
    target2 = target2.parentNode
  ) {
    if (aib(target2)) {
      return true;
    }
    let computedStyle = typeof getComputedStyle == "function" ? getComputedStyle(target2) : null;
    if (!computedStyle) {
      return false;
    }
    let overflowX = al2 === "x" ? computedStyle.overflowX : computedStyle.overflowY;
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      (al2 === "x"
        ? target2.scrollWidth > target2.clientWidth
        : target2.scrollHeight > target2.clientHeight)
    ) {
      return true;
    }
  }
  return false;
}
function W7(al1 = typeof window < "u" ? window : null) {
  if (!(!al1 || typeof al1.addEventListener != "function")) {
    al1.addEventListener("contextmenu", (event) => {
      if (event.isTrusted !== false && !aib(event.target)) {
        event.preventDefault();
      }
    });
    al1.addEventListener("mousedown", (event) => {
      if (event.button === 1) {
        event.preventDefault();
      }
    });
    al1.addEventListener("auxclick", (event) => {
      if (event.button === 1) {
        event.preventDefault();
      }
    });
  }
}
var VALUE_0_1 = 0.1;
var VALUE_4012 = 40;
var VALUE_3012 = 30;
var VALUE_30017 = 300;
var VALUE_2504 = 250;
var VALUE_339 = 3;
var VALUE_1252 = 125;
akd();
$7();
W7();
var VALUE_200009 = 20000;
var NUMBERS66 = [1000, 3000, 8000];
function buildVlChoCss(element, noCors, al3) {
  let timer = 0,
    buildVlChoCss = () => {
      clearTimeout(timer);
      element.removeAttribute("data-vl-cho-css");
    },
    al6 = () => {
      let count = noCors.length;
      return Promise.all(noCors).then(() => (noCors.length > count ? al6() : undefined));
    },
    al7 = () =>
      new Promise((resolve) => {
        let now = performance.now(),
          alb = () => {
            if (ajj() === 0) {
              return resolve();
            }
            if (performance.now() - now > VALUE_200009) {
              ake(
                new Error(
                  "CSS còn bị cổng ảnh giữ sau " +
                    VALUE_200009 / 1000 +
                    " giây, hiện giao diện luôn",
                ),
                { where: "style" },
              );
              return resolve();
            }
            setTimeout(alb, 50);
          };
        alb();
      });
  al6()
    .then(al7, (error) => ake(error, { where: "style" }))
    .then(buildVlChoCss);
  let buildVlChoCss2 = () => {
    al3.off("scene:enter", buildVlChoCss2);
    if (element.hasAttribute("data-vl-cho-css")) {
      timer = setTimeout(() => {
        if (element.hasAttribute("data-vl-cho-css")) {
          ake(
            new Error(
              "CSS các hệ chưa về sau " +
                VALUE_200009 / 1000 +
                " giây trong game, hiện giao diện luôn",
            ),
            { where: "style" },
          );
          buildVlChoCss();
        }
      }, VALUE_200009);
    }
  };
  al3.on("scene:enter", buildVlChoCss2);
}
function buildNoCors() {
  let vlCssLoi = window.VL_CSS_LOI || [];
  return [...document.querySelectorAll('head link[rel="stylesheet"]')].map(
    (item) =>
      new Promise((resolve, reject) => {
        let al5 = item,
          buildNoCors = () => {
            let link = document.createElement("link");
            link.rel = "stylesheet";
            link.setAttribute("data-no-cors", "");
            link.href = al5.href + (al5.href.includes("?") ? "&" : "?") + "r=1";
            link.onload = () => {
              aji(link);
              resolve();
            };
            link.onerror = () => reject(new Error("không nạp được " + al5.getAttribute("href")));
            al5.after(link);
          };
        if (vlCssLoi.includes(al5)) {
          return buildNoCors();
        }
        if (al5.sheet) {
          return resolve();
        }
        al5.addEventListener("load", () => resolve(), { once: true });
        al5.addEventListener("error", buildNoCors, { once: true });
      }),
  );
}
function buildVlChoCss2() {
  let element = document.getElementById("game"),
    mobile = buildTouch8({ ui: document.getElementById("ui"), canvas: element });
  N7(document.getElementById("ui"));
  let noCors = buildTouch3() ? [] : buildNoCors();
  if (buildTouch3()) {
    document.getElementById("ui").removeAttribute("data-vl-cho-css");
  } else {
    buildVlChoCss(document.getElementById("ui"), noCors, akC);
  }
  let al4 = akw();
  if (al4.length > 0) {
    akc.error("boot", "trình duyệt thiếu: " + al4.join(",\x20"));
    let alF = akx(al4);
    akC.emit("net:state", { state: "closed", reason: alF, text: alF });
    return;
  }
  let renderer;
  try {
    renderer = new PerformanceView(element);
  } catch (error) {
    akc.error("boot", "không khởi tạo được WebGL2:", error);
    ake(error, { where: "renderer" });
    let alH = aky(error);
    akC.emit("net:state", { state: "closed", reason: alH, text: alH });
    return;
  }
  let avatars = new Cy(renderer, akz(mobile.platform)),
    mapView = new Ey(renderer, {}),
    labels = new TextureAtlas(renderer),
    scene = new Ny(renderer, avatars, mapView, labels),
    socket = new _y();
  buildLa3(socket);
  let game = new NetworkAndWorld(socket, scene, avatars);
  if (mobile.platform.touchPrimary) {
    scene.playerCap = 40;
    scene.trimOnOpen = true;
  }
  akC.on("team:state", ({ members }) => scene.pin("team", members || []));
  akC.on("wedding:self", (payload) =>
    scene.pin("spouse", payload && payload.spouseId ? [payload.spouseId] : []),
  );
  let alc = ({ attackerId, targetId }) => {
    let id = game.self ? game.self.id : 0;
    if (id !== 0 && (attackerId === id || targetId === id)) {
      scene.noteFight(attackerId === id ? targetId : attackerId, scene.cullNow + VALUE_150004);
    }
  };
  akC.on("combat:swing", alc);
  akC.on("combat:hit", alc);
  let keys = $W(element, game, { scale: mobile.scale, escape: ajY });
  akC.on("self:walk", ajZ);
  akC.on("self:jump", ajZ);
  let map = new Map(),
    record = {
      game: game,
      scene: scene,
      socket: socket,
      avatars: avatars,
      labels: labels,
      renderer: renderer,
      bus: akC,
      ui: document.getElementById("ui"),
      onKey: keys.onKey,
      pointer: keys.pointer,
      addStyle(cssMThanhTuuCss) {
        let alJ = map.get(cssMThanhTuuCss);
        if (alJ) {
          return alJ;
        }
        let promise = new Promise((resolve) => {
          let href = getHref(cssMThanhTuuCss),
            buildOptional = (alO) => {
              let link = document.createElement("link");
              link.rel = "stylesheet";
              link.setAttribute("data-optional", "");
              if (alO > 0) {
                link.setAttribute("data-no-cors", "");
              }
              link.href = alO > 0 ? href + (href.includes("?") ? "&" : "?") + "retry=" + alO : href;
              link.onload = () => {
                aji(link);
                resolve(true);
              };
              link.onerror = () => {
                link.remove();
                if (alO < NUMBERS66.length) {
                  setTimeout(() => buildOptional(alO + 1), NUMBERS66[alO]);
                  return;
                }
                ake(
                  new Error("không nạp được " + cssMThanhTuuCss),
                  { where: "style", tries: alO + 1 },
                  { text: "Không tải được giao diện, hãy tải lại trang (F5)" },
                );
                map.delete(cssMThanhTuuCss);
                resolve(false);
              };
              document.head.appendChild(link);
            };
          buildOptional(0);
        });
        map.set(cssMThanhTuuCss, promise);
        noCors.push(promise.then(() => {}));
        return promise;
      },
    };
  a99(record);
  mobile.attach({
    game: game,
    socket: socket,
    scene: scene,
    bus: akC,
    keys: keys,
    canvas: element,
    labels: labels,
  });
  if (buildTouch3()) {
    import("../ui-kit/mobile-shell-mobile.js")
      .then((result) => result.khoiDong({ ...record, mobile: mobile, keys: keys, canvas: element }))
      .then(() => import("../hud/mobile-hud-entry.js"))
      .then((result) => result.dungHud({ ...record, mobile: mobile, keys: keys, canvas: element }))
      .catch((error) => {
        akc.error("m", "không dựng được giao diện điện thoại mới:", error);
        ake(error, { where: "m" });
      });
  }
  let record2 = {
      fps: 0,
      frameMs: 0,
      frames: 0,
      since: performance.now(),
      lost: false,
      fitReported: false,
    },
    element2 = document.querySelector("#ui > .minimap-panel");
  if (element2) {
    buildStat(element2, {
      fps: () => record2.fps,
      rtt: () => socket.stats.rttMs,
      online: () => socket.stats.state === "open",
      measured: () => socket.stats.pings >= 2,
    });
  }
  let legacyScale = /[?&]pxfit=0\b/.test(location.search);
  renderer.legacyScale = legacyScale;
  renderer.pixelFit = !mobile.platform.touchPrimary && !legacyScale;
  renderer.touchNative = mobile.platform.touchPrimary && !legacyScale;
  let record3 = { w: 0, h: 0 },
    buildCrisp = (ratio) => {
      document.documentElement.classList.toggle(
        "vl-crisp",
        !mobile.platform.touchPrimary && !legacyScale && ratio > 1.01,
      );
    },
    now = "";
  function resize() {
    let alI = mobile.frame(),
      joined = [
        alI.w,
        alI.h,
        alI.ratio,
        record3.w,
        record3.h,
        renderer.maxDpr,
        renderer.bgDpr,
      ].join();
    if (joined === now) {
      return "";
    }
    let alK = now;
    now = joined;
    renderer.resize(
      alI.w,
      alI.h,
      alI.ratio,
      legacyScale ? 0 : record3.w,
      legacyScale ? 0 : record3.h,
    );
    buildCrisp(alI.ratio);
    scene.snapCamera();
    return alK;
  }
  if (typeof ResizeObserver == "function") {
    try {
      new ResizeObserver((alI) => {
        let alJ = alI[0] && alI[0].devicePixelContentBoxSize && alI[0].devicePixelContentBoxSize[0];
        if (alJ && (alJ.inlineSize !== record3.w || alJ.blockSize !== record3.h)) {
          record3.w = alJ.inlineSize;
          record3.h = alJ.blockSize;
          resize();
        }
      }).observe(element, { box: "device-pixel-content-box" });
    } catch {}
  }
  window.addEventListener("resize", resize);
  mobile.onChange(resize);
  resize();
  renderer.onLost(() => {
    record2.lost = true;
    akc.error("gfx", "mất ngữ cảnh WebGL, chờ trình duyệt khôi phục");
    akC.emit("notice", { type: 1, text: "Card đồ hoạ bị gián đoạn, đang khôi phục" });
  });
  renderer.onRestored(() => {
    record2.lost = false;
    scene.white = null;
    akc.warn("gfx", "đã khôi phục ngữ cảnh WebGL");
  });
  let aln = () => {
    let alI = game.debugInfo();
    return {
      fps: record2.fps,
      frameMs: record2.frameMs,
      renderer: renderer.stats,
      net: socket.stats,
      scene: alI.scene,
      self: alI.self,
      res: {
        avatarsLoaded: avatars.stats.loaded,
        avatarsPending: avatars.stats.pending,
        zonesLoaded: mapView.stats.zonesLoaded,
        zonesPending: mapView.stats.zonesPending,
      },
    };
  };
  akC.on("ui:enter", ({ token, roleId, wsUrl }) => {
    game.start(token, roleId, wsUrl).catch((error) => {
      akc.error("boot", "không vào được game:", error);
      akC.emit("net:state", { state: "closed", reason: error.message });
    });
  });
  let alo = akB(element),
    probe = new Mg({
      context: () => ({
        chars: scene.list.length,
        seen: scene.visible.length,
        resPending: avatars.loading,
        zonesPending: mapView.stats.zonesPending,
        labelPages: labels.pages,
        labelWait: labels.deferred,
        labelRebuilds: labels.rebuilds,
        tex: renderer.stats.textures,
        texMB: Math.round(renderer.stats.textureBytes / (1 << 20)),
      }),
      device: () => ({
        view: [window.innerWidth, window.innerHeight],
        canvas: [element.width, element.height],
        dpr: window.devicePixelRatio || 1,
        touch: navigator.maxTouchPoints || 0,
        cores: navigator.hardwareConcurrency || 0,
        memGB: navigator.deviceMemory || 0,
        gpu: alo.gpu,
        soft: alo.soft,
      }),
    });
  if (alo.soft) {
    renderer.useSoftware();
    document.documentElement.classList.add("cpu-soft");
    document.querySelectorAll(".lg-sao").forEach((item) => item.remove());
    akC.on("scene:enter", emitNotice);
  }
  let alq = false;
  function emitNotice() {
    if (!alq) {
      alq = true;
      akC.emit("notice", {
        type: 5,
        text: "Máy của bạn đang vẽ hình bằng CPU nên dễ nặng máy. Để mượt hơn, hãy vào Cài đặt - Hiển thị: ẩn người chơi khác, ẩn hiệu ứng chiêu thức, hạ Độ nét hình ảnh; thẻ treo máy thì bật «Treo máy siêu nhẹ (máy yếu)».",
      });
    }
  }
  akC.on("login:account", (payload) => {
    probe.account = (payload && payload.account) || "";
  });
  akC.on("kick", ({ reason }) => {
    if (!agX(reason)) {
      ah5();
    }
  });
  let title = document.title,
    name = "";
  akC.on("self:info", (payload) => {
    name = payload.name;
  });
  akC.on("scene:enter", () => {
    if (name) {
      document.title = [name, akT.tenMay].filter(Boolean).join(" · ") + " — Võ Lâm Chân Mệnh";
    }
  });
  akC.on("net:state", ({ state }) => {
    if (state !== "open" && state !== "connecting") {
      document.title = title;
    }
  });
  akC.on("target", (payload) => probe.mark(payload ? "target" : "untarget", performance.now()));
  akC.on("self:walk", () => probe.mark("walk", performance.now()));
  akC.on("pad:act", (payload) => probe.mark(payload.kind, performance.now()));
  let now2 = performance.now(),
    alw = 16,
    alx = false;
  function buildFit(since, alJ) {
    let alK = since - now2,
      value3 = alK / 1000;
    now2 = since;
    if (alJ) {
      alw += (Math.min(alK, 1000) - alw) * 0.2;
      let alR = alx ? alw > VALUE_3012 : alw > VALUE_4012;
      if (alR !== alx) {
        alx = alR;
        alE();
      }
    }
    let now3 = performance.now(),
      now4 = now3,
      now5 = now3,
      now6 = now3;
    try {
      socket.pump();
      socket.flush();
      now4 = performance.now();
      if (alJ && value3 <= VALUE_0_1) {
        game.update(since, Math.min(value3, VALUE_0_1));
      } else {
        value3 = Math.min(value3, VALUE_339);
        for (let alS = since - value3 * 1000; value3 > 0; value3 -= VALUE_0_1) {
          let value32 = Math.min(value3, VALUE_0_1);
          alS += value32 * 1000;
          game.update(alS, value32);
        }
      }
      now5 = performance.now();
      avatars.update(since);
      now6 = performance.now();
      if (alJ) {
        alA(since);
      }
      socket.flush();
      socket.updateRates(since);
    } catch (error) {
      akc.error("frame", "lỗi trong khung hình:", error);
      ake(error, { where: "frame" });
    }
    let now7 = performance.now();
    record2.frameMs = now7 - now3;
    if (alJ) {
      record2.frames++;
      probe.frame(since, alK, now3, now4, now5, now6, now7);
    }
    if (since - record2.since >= 500) {
      record2.fps = Math.round((record2.frames * 1000) / (since - record2.since));
      record2.frames = 0;
      record2.since = since;
      let was = alJ ? resize() : "";
      if (was && !record2.fitReported) {
        record2.fitReported = true;
        akf(new Error("vùng vẽ lệch cỡ hộp canvas, đã tự sửa"), {
          where: "canvas-fit",
          was: was,
          now: now,
          scene: game.sceneId,
        });
      }
    }
  }
  let text = "";
  function alA(since) {
    if (!record2.lost) {
      if (scene.grid) {
        text = "";
      } else {
        if (text === now) {
          return;
        }
        text = now;
      }
      renderer.begin(0.02, 0.03, 0.05);
      labels.tick(since);
      scene.draw(since);
      renderer.end();
    }
  }
  let since = 0,
    since2 = 0;
  function alD(since3) {
    requestAnimationFrame(alD);
    if (cell.bg || scene.lite) {
      if (since3 - since >= (cell.bg ? VALUE_100016 : VALUE_1252)) {
        since = since3;
        buildFit(since3, false);
        try {
          alA(since3);
        } catch (error) {
          akc.error("frame", "lỗi khi vẽ ô nền:", error);
        }
        record2.frames++;
      }
      return;
    }
    let minFrameMs = renderer.minFrameMs;
    if (minFrameMs > 0) {
      if (since3 < since2 - 1) {
        return;
      }
      since2 = Math.max(since2 + minFrameMs, since3);
    }
    buildFit(since3, true);
  }
  requestAnimationFrame(alD);
  let alE = () => {
    socket.eager = document.visibilityState === "hidden" || cell.bg || alx;
  };
  alE();
  document.addEventListener("visibilitychange", alE);
  setInterval(() => {
    let now = performance.now();
    if (cell.bg || now - now2 > VALUE_30017) {
      buildFit(now, false);
    }
  }, VALUE_2504);
  buildNhap({
    game: game,
    socket: socket,
    bus: akC,
    renderer: renderer,
    mobile: mobile,
    resize: resize,
    endpoints: akT,
  });
  window.vlcm = {
    game: game,
    scene: scene,
    socket: socket,
    renderer: renderer,
    avatars: avatars,
    mapView: mapView,
    bus: akC,
    log: akc,
    mobile: mobile,
    probe: probe,
  };
  akc.info("boot", "client sẵn sàng");
}
export { buildVlChoCss2 };
