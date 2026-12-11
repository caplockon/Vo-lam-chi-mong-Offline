import "./2-scene.js";
import { o as a2 } from "../core/browser-support.js";
import {
  Ie,
  LABELS,
  NUMBERS3,
  PortalMain,
  PortalMain2,
  VALUE_26,
  VALUE_90,
  Wt,
  format,
  href,
  nt,
  uo,
  zt,
} from "./1-portal-main.js";
import { Scene } from "./2-scene.js";
var StillView = class {
  constructor(doc, stageElement) {
    this.doc = doc;
    this.root = doc.createElement("div");
    this.root.className = "pt-still";
    this.root.setAttribute("aria-hidden", "true");
    let ag = (ah, className) => {
      let element = doc.createElement(ah);
      element.className = className;
      this.root.appendChild(element);
      return element;
    };
    this.bg = ag("img", "pt-still-bg");
    this.glows = LABELS.map(() => ag("div", "pt-still-glow"));
    this.heroes = LABELS.map((sect) => {
      let stillHeroElement = ag("img", "pt-still-hero");
      stillHeroElement.dataset.sect = sect;
      stillHeroElement.style.zIndex = String(1 + NUMBERS3[sect]);
      return stillHeroElement;
    });
    this.titles = LABELS.map((sect) => {
      let stillTitleElement = ag("img", "pt-still-title");
      stillTitleElement.dataset.sect = sect;
      stillTitleElement.style.zIndex = "3";
      return stillTitleElement;
    });
    for (let ah of [this.bg, ...this.heroes, ...this.titles]) {
      ah.alt = "";
      ah.draggable = false;
      ah.style.opacity = "0";
    }
    stageElement.insertBefore(this.root, stageElement.firstChild);
    this.heroImg = new Map();
    this.titleImg = new Map();
    this.bgAspect = 0;
  }
  setBg(result) {
    this.bg.src = result.src;
    this.bgAspect = result.naturalWidth / result.naturalHeight;
    this.root.classList.add("on");
  }
  render(ad, view, box) {
    if (!this.bgAspect) {
      return;
    }
    let ah = ad.camera(),
      ai = Wt(
        view,
        box,
        zt(this.bgAspect, this.heroImg, this.titleImg, ad.favorite),
        ah,
        ad.pointer,
      ),
      aj = (al, am, transform = "") => {
        al.style.left = am.x.toFixed(1) + "px";
        al.style.top = am.y.toFixed(1) + "px";
        al.style.width = am.w.toFixed(1) + "px";
        al.style.height = am.h.toFixed(1) + "px";
        al.style.transform = transform;
      };
    aj(this.bg, ai.bg);
    this.bg.style.opacity = (1 - ah.fade).toFixed(3);
    let phase = ah.phase;
    this.bg.style.filter =
      "saturate(1.1) contrast(1.1) sepia(" +
      (0.06 + 0.12 * phase).toFixed(3) +
      ") brightness(" +
      (1 - 0.08 * phase).toFixed(3) +
      ")";
    ai.heroes.forEach((heroe, index) => {
      let heroe2 = this.heroes[index],
        glow = this.glows[index],
        heroe3 = ad.heroes[index],
        ar = this.heroImg.get(heroe.key);
      if (!ar || heroe3.enter <= 0) {
        heroe2.style.opacity = "0";
        glow.style.opacity = "0";
        this.titles[index].style.opacity = "0";
        return;
      }
      if (heroe2.dataset.loaded !== heroe.key) {
        heroe2.src = ar.img.src;
        heroe2.dataset.loaded = heroe.key;
      }
      let as = PortalMain.look(heroe3, false),
        at = Ie(view, heroe, ad.pointer),
        h = heroe.h * as.scale,
        w = heroe.w * as.scale,
        aw = heroe.x + heroe.w / 2 + at.x + as.dx * w;
      aj(heroe2, { x: aw - w / 2, y: heroe.y + heroe.h + at.y - h, w: w, h: h });
      heroe2.style.opacity = as.alpha.toFixed(3);
      heroe2.style.filter = as.blur > 0.05 ? "blur(" + (as.blur * 1.6).toFixed(1) + "px)" : "";
      aj(glow, {
        x: heroe.glow.x + at.x,
        y: heroe.glow.y + at.y,
        w: heroe.glow.w,
        h: heroe.glow.h,
      });
      glow.style.opacity = (as.alpha * 0.7 * (heroe.favorite ? 1.25 : 1)).toFixed(3);
      let title = this.titles[index],
        ay = this.titleImg.get(heroe.key),
        title2 = ad.titles[index];
      if (ay && heroe.title && title2.enter > 0) {
        if (title.dataset.loaded !== heroe.key) {
          title.src = ay.img.src;
          title.dataset.loaded = heroe.key;
        }
        let aA = PortalMain.look(title2, true),
          h = heroe.title.w / ay.aspect;
        aj(title, {
          x: heroe.title.x + at.x,
          y: heroe.title.y + heroe.title.h - h + at.y,
          w: heroe.title.w,
          h: h,
        });
        title.style.opacity = aA.alpha.toFixed(3);
        let fixed = ((1 - aA.reveal) * 100).toFixed(1);
        title.style.clipPath = aA.reveal < 1 ? "inset(0 " + fixed + "% 0 0)" : "";
      } else {
        title.style.opacity = "0";
      }
    });
  }
};
function Ro(win) {
  try {
    let match = /[?&]login3d=(high|mid|low|off)(?![\w-])/.exec(win.location.search || "");
    return match ? match[1] : "";
  } catch {
    return "";
  }
}
function Eo(doc) {
  try {
    let canvas = doc.createElement("canvas"),
      context = canvas.getContext && canvas.getContext("webgl2");
    if (!context) {
      return false;
    }
    let ah = a2(context),
      extension = context.getExtension && context.getExtension("WEBGL_lose_context");
    if (extension) {
      extension.loseContext();
    }
    return ah ? "soft" : true;
  } catch {
    return false;
  }
}
function buildCanvas(stageElement, af = {}) {
  let win = af.win || window,
    doc = af.doc || document,
    force = Ro(win),
    navigator = win.navigator || {},
    ak = uo({
      dpr: win.devicePixelRatio || 1,
      width: win.innerWidth,
      height: win.innerHeight,
      touch: (navigator.maxTouchPoints || 0) > 0,
      cores: navigator.hardwareConcurrency || 0,
      memGB: navigator.deviceMemory || 0,
      force: force,
      reducedMotion: !!(
        win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches
      ),
    }),
    party = LABELS.includes(af.party) ? af.party : "",
    dir = new PortalMain(ak, party),
    portalMain = new PortalMain2(doc, ak),
    stillView = new StillView(doc, stageElement),
    canvas = doc.createElement("canvas");
  canvas.className = "pt-canvas";
  canvas.setAttribute("aria-hidden", "true");
  stageElement.appendChild(canvas);
  let record = {
      mode: "loading",
      scene: null,
      raf: 0,
      last: 0,
      slow: 0,
      fps: 0,
      frames: 0,
      step: "login",
      disposed: false,
      reason: "",
      bg: null,
      cloud: null,
      ready: false,
      three: null,
      t0: (win.performance || Date).now(),
    },
    as = () => ({ w: Math.max(1, win.innerWidth), h: Math.max(1, win.innerHeight) }),
    au = () => {
      let aL = as(),
        aM = null;
      try {
        aM = af.heroBox ? af.heroBox() : null;
      } catch {
        aM = null;
      }
      return (
        aM ||
        (aL.h > aL.w
          ? { x: 0, y: aL.h * 0.16, w: aL.w, h: aL.h * 0.3, portrait: true }
          : { x: 0, y: aL.h * 0.2, w: aL.w * 0.6, h: aL.h * 0.78 })
      );
    },
    box = au(),
    aw = (mode, reason = "") => {
      record.mode = mode;
      record.reason = reason;
      if (af.onMode) {
        af.onMode(mode, reason);
      }
    },
    ax = (daNhanTrangThaiTangThem, small = "low") =>
      Promise.all([
        portalMain.hero(daNhanTrangThaiTangThem, small),
        portalMain.title(daNhanTrangThaiTangThem, small).catch(() => null),
      ]).then(([img, img2]) => {
        if (!stillView.heroImg.has(daNhanTrangThaiTangThem)) {
          stillView.heroImg.set(daNhanTrangThaiTangThem, {
            img: img,
            aspect: img.naturalWidth / img.naturalHeight,
          });
        }
        if (img2 && !stillView.titleImg.has(daNhanTrangThaiTangThem)) {
          stillView.titleImg.set(daNhanTrangThaiTangThem, {
            img: img2,
            aspect: img2.naturalWidth / img2.naturalHeight,
          });
        }
        if (record.scene) {
          record.scene.addHero(daNhanTrangThaiTangThem, img);
          if (img2) {
            record.scene.addTitle(daNhanTrangThaiTangThem, img2);
          }
        }
        dir.ready.add(daNhanTrangThaiTangThem);
        aE();
        return daNhanTrangThaiTangThem;
      }),
    ay = portalMain.bg(as().h > as().w).then((result) => {
      record.bg = result;
      record.bgPortrait = as().h > as().w;
      record.stillAt = Math.round(performance.now());
      stillView.setBg(result);
      dir.start();
      aE();
      return result;
    });
  ay.catch(() => aw("static", "không nạp được tranh nền"));
  let daNhanTrangThaiTangThem = party || "taohua";
  ax(daNhanTrangThaiTangThem, "high").catch(() => {});
  ay.then(
    () => {
      for (let daNhanTrangThaiTangThem2 of LABELS) {
        if (daNhanTrangThaiTangThem2 !== daNhanTrangThaiTangThem) {
          ax(daNhanTrangThaiTangThem2).catch(() => {});
        }
      }
    },
    () => {},
  );
  let aA = ak.cloud
      ? ay
          .then(() => portalMain.get(nt.cloud, undefined, "low"))
          .then(
            (result) => {
              record.cloud = result;
              return result;
            },
            () => null,
          )
      : Promise.resolve(null),
    buildStillOff = (reason) => {
      if (record.scene) {
        try {
          record.scene.dispose();
        } catch {}
        record.scene = null;
      }
      canvas.remove();
      stillView.root.classList.remove("pt-still-off");
      stillView.render(dir, as(), box);
      aw("static", reason);
      aE();
    },
    aC = () => {
      box = au();
      if (record.scene) {
        record.scene.resize(win.innerWidth, win.innerHeight, box);
      }
      let bgPortrait = win.innerHeight > win.innerWidth;
      if (record.bg && bgPortrait !== record.bgPortrait) {
        record.bgPortrait = bgPortrait;
        portalMain.bg(bgPortrait).then(
          (result) => {
            if (!(record.disposed || record.bgPortrait !== bgPortrait || result === record.bg)) {
              record.bg = result;
              stillView.setBg(result);
              if (record.scene) {
                record.scene.setBg(result);
              }
              aE();
            }
          },
          () => {},
        );
      }
      aE();
    },
    buildStillOff2 = (last) => {
      record.raf = 0;
      if (record.disposed) {
        return;
      }
      if (doc.hidden) {
        record.last = 0;
        return;
      }
      let aM = ak.animate ? (record.last ? Math.min(0.1, (last - record.last) / 1000) : 1 / 60) : 0;
      record.last = last;
      let now = performance.now();
      if (record.scene) {
        try {
          record.scene.frame(aM);
        } catch (error) {
          buildStillOff("lỗi khi vẽ: " + (error && error.message));
          return;
        }
        if (!record.ready) {
          record.ready = true;
          record.readyAt = Math.round(performance.now());
          canvas.classList.add("on");
          win.setTimeout(() => {
            if (record.scene) {
              stillView.root.classList.add("pt-still-off");
            }
          }, 900);
        }
      } else {
        dir.update(aM);
        stillView.render(dir, as(), box);
      }
      let aO = performance.now() - now;
      record.frames++;
      record.fps = record.fps * 0.95 + (aM > 0 ? 1 / aM : 60) * 0.05;
      if (record.scene && !force && (aM * 1000 > VALUE_26 || aO > VALUE_26)) {
        if (++record.slow > VALUE_90) {
          record.slow = 0;
          let pixelRatio = record.scene.renderer.getPixelRatio();
          if (pixelRatio > 0.76) {
            record.scene.renderer.setPixelRatio(Math.max(0.75, pixelRatio - 0.25));
            aC();
          }
        }
      } else {
        record.slow = Math.max(0, record.slow - 1);
      }
      if (ak.animate && (record.scene || dir.busy)) {
        record.raf = win.requestAnimationFrame(buildStillOff2);
      }
    };
  function aE() {
    if (!record.raf && !record.disposed && !doc.hidden && (record.scene || record.bg)) {
      record.raf = win.requestAnimationFrame(buildStillOff2);
    }
  }
  let aF = (event) => {
      if (event.pointerType !== "touch") {
        dir.setPointer(
          (event.clientX / win.innerWidth) * 2 - 1,
          -((event.clientY / win.innerHeight) * 2 - 1),
        );
        aE();
      }
    },
    aG = (aL) => {
      if (aL.gamma !== null && aL.beta !== null && aL.gamma !== undefined) {
        dir.setPointer((aL.gamma || 0) / 25, ((aL.beta || 0) - 50) / -30);
        aE();
      }
    },
    aH = () => {
      if (doc.hidden) {
        dir.burst = 0;
      }
      aE();
    };
  win.addEventListener("resize", aC);
  win.addEventListener("pointermove", aF, { passive: true });
  win.addEventListener("deviceorientation", aG, { passive: true });
  doc.addEventListener("visibilitychange", aH);
  let aI = force === "off" ? false : Eo(doc),
    aJ = aI === "soft" && !force;
  if (!aI || aJ) {
    buildStillOff(
      force === "off" ? "?login3d=off" : aJ ? "máy vẽ bằng phần mềm" : "không có WebGL2",
    );
  } else {
    let aL = (af.loadThree || (() => import(href)))();
    Promise.all([aL, ay, aA]).then(
      ([first, second, cloud]) => {
        if (!record.disposed) {
          try {
            record.scene = new Scene(first, canvas, ak, dir, { bg: second, cloud: cloud });
            dir.sway = true;
            for (let [daNhanTrangThaiTangThem, second] of stillView.heroImg) {
              record.scene.addHero(daNhanTrangThaiTangThem, second.img);
            }
            for (let [daNhanTrangThaiTangThem, second] of stillView.titleImg) {
              record.scene.addTitle(daNhanTrangThaiTangThem, second.img);
            }
            record.scene.resize(win.innerWidth, win.innerHeight, box);
            canvas.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault();
                buildStillOff("mất ngữ cảnh WebGL");
              },
              { once: true },
            );
          } catch (error) {
            buildStillOff("không dựng được cảnh 3D: " + (error && error.message));
            return;
          }
          aw("3d");
          aE();
          if (!ak.animate) {
            record.scene.frame(0);
          }
        }
      },
      (error) => {
        if (!record.disposed && record.mode === "loading") {
          buildStillOff("không nạp được three.js: " + (error && error.message));
        }
      },
    );
  }
  let aK = () =>
    Wt(
      as(),
      box,
      zt(stillView.bgAspect || 1.22, stillView.heroImg, stillView.titleImg, dir.favorite),
      dir.camera(),
      { x: 0, y: 0 },
    ).heroes.map((heroe, index) => ({
      key: heroe.key,
      x: heroe.x,
      y: heroe.y,
      w: heroe.w,
      h: heroe.h,
      enter: dir.heroes[index].enter,
      ready: dir.ready.has(heroe.key),
      favorite: heroe.favorite,
      title: heroe.title
        ? { x: heroe.title.x, y: heroe.title.y, w: heroe.title.w, h: heroe.title.h }
        : null,
    }));
  return {
    get mode() {
      return record.mode;
    },
    get scene() {
      return record.scene;
    },
    setStep(step) {
      if (!(step === record.step || (step !== "login" && step !== "servers"))) {
        record.step = step;
        dir.phaseTo = step === "servers" ? 1 : 0;
        if (!ak.animate) {
          dir.phase = dir.phaseTo;
        }
        win.setTimeout(aC, 50);
        aE();
        if (!ak.animate) {
          win.setTimeout(
            () => (record.scene ? record.scene.frame(0) : stillView.render(dir, as(), box)),
            400,
          );
        }
      }
    },
    burst() {
      if (ak.animate) {
        dir.burst = 1;
        aE();
      }
    },
    relayout() {
      aC();
    },
    stats() {
      return {
        mode: record.mode,
        reason: record.reason,
        tier: ak.tier,
        fps: Math.round(record.fps),
        frames: record.frames,
        ready: record.ready,
        pixelRatio: record.scene ? record.scene.renderer.getPixelRatio() : 0,
        step: record.step,
        favorite: dir.favorite,
        small: ak.small,
        heroes: aK(),
        petals: ak.petals,
        motes: ak.motes,
        format: format,
        stillAt: record.stillAt || 0,
        readyAt: record.readyAt || 0,
      };
    },
    dispose() {
      record.disposed = true;
      if (record.raf) {
        win.cancelAnimationFrame(record.raf);
      }
      win.removeEventListener("resize", aC);
      win.removeEventListener("pointermove", aF);
      win.removeEventListener("deviceorientation", aG);
      doc.removeEventListener("visibilitychange", aH);
      if (record.scene) {
        record.scene.dispose();
        record.scene = null;
      }
    },
  };
}
var VLCM_LAST_ACCOUNT = "vlcm_last_account";
var VLCM_REMEMBER = "vlcm_remember";
var VLCM_SAVED_LOGIN = "vlcm_saved_login";
export { VLCM_LAST_ACCOUNT, VLCM_REMEMBER, VLCM_SAVED_LOGIN, buildCanvas };
