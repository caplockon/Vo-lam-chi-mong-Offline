import "./013-music.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { PACKET2, VALUE_03, VALUE_0_53, VALUE_13 } from "./011-emit-notice.js";
import { AndRecordView, o0 } from "./013-music.js";
import { IY } from "./015-scene-view.js";
function w1(gain, music, currentTime, al4) {
  if (al4) {
    gain.value = music;
    return;
  }
  gain.cancelScheduledValues(currentTime);
  gain.setTargetAtTime(music, currentTime, 0.02);
}
function gd(element, al2) {
  if (typeof element.dispatchEvent == "function" && typeof Event == "function") {
    element.dispatchEvent(new Event(al2));
  } else {
    if (typeof element.fire == "function") {
      element.fire(al2);
    }
  }
}
function buildValuenow(element) {
  let element2 = element.querySelector(".audio-range-fill"),
    element3 = element.querySelector(".audio-knob"),
    buildValuenow = () => {
      let al6 = Math.max(0, Math.min(100, Number(element.value) || 0));
      if (element2 && element2.style) {
        element2.style.width = al6 + "%";
      }
      if (element3 && element3.style) {
        element3.style.left = "calc(" + al6 + "% - 3px)";
      }
      if (element.setAttribute) {
        element.setAttribute("aria-valuenow", String(Math.round(al6)));
      }
    },
    al5 = (clientX) => {
      let rect = element.getBoundingClientRect(),
        al8 = rect.width > 0 ? Math.round(((clientX - rect.left) / rect.width) * 100) : 0;
      return String(Math.max(0, Math.min(100, al8)));
    };
  element.addEventListener("pointerdown", (event) => {
    if ((event.button || 0) !== 0 || typeof element.getBoundingClientRect != "function") {
      return;
    }
    event.preventDefault();
    element3.classList.add("is-down");
    element.value = al5(event.clientX);
    buildValuenow();
    gd(element, "input");
    let al7 = (event) => {
        let ala = al5(event.clientX);
        if (ala !== element.value) {
          element.value = ala;
          buildValuenow();
          gd(element, "input");
        }
      },
      buildDown = () => {
        document.removeEventListener("pointermove", al7);
        document.removeEventListener("pointerup", buildDown);
        document.removeEventListener("pointercancel", buildDown);
        element3.classList.remove("is-down");
        gd(element, "change");
      };
    document.addEventListener("pointermove", al7);
    document.addEventListener("pointerup", buildDown);
    document.addEventListener("pointercancel", buildDown);
  });
  element.addEventListener("keydown", (event) => {
    let al7 =
      event.key === "ArrowLeft" || event.key === "ArrowDown"
        ? -5
        : event.key === "ArrowRight" || event.key === "ArrowUp"
          ? 5
          : 0;
    if (al7 !== 0) {
      event.preventDefault();
      event.stopPropagation();
      element.value = String(Math.max(0, Math.min(100, (Number(element.value) || 0) + al7)));
      buildValuenow();
      gd(element, "input");
      gd(element, "change");
    }
  });
  return buildValuenow;
}
function buildOn7(element, element2) {
  let buildOn = () => {
    element2.classList.toggle("is-on", !!element2.checked);
    if (element2.setAttribute) {
      element2.setAttribute("aria-checked", element2.checked ? "true" : "false");
    }
  };
  element.addEventListener("click", () => {
    element2.checked = !element2.checked;
    buildOn();
    gd(element2, "change");
  });
  return buildOn;
}
function buildBtn5(al1, al2, al3) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "audio-btn";
  aif(button, 'Thiết lập nhạc nền và âm thanh. Muốn "tắt/mở" nhạc nền dùng phím Y');
  button.setAttribute("aria-label", "Âm thanh");
  let element = document.createElement("div");
  element.className = "audio-panel hidden";
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-label", "Thiết lập âm thanh");
  element.innerHTML =
    '\n        <div class="audio-head"><span class="audio-title">Âm Thanh</span><button class="audio-close" type="button" aria-label="Đóng"></button></div>\n        <div class="audio-canvas">\n            <span class="audio-label audio-label-music">Nhạc nền</span>\n            <div class="audio-range audio-music" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-label="Nhạc nền"><div class="audio-range-fill"></div><div class="audio-knob"></div></div>\n            <span class="audio-val audio-music-val"></span>\n            <span class="audio-label audio-label-sfx">Tiếng động tác</span>\n            <div class="audio-range audio-sfx" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-label="Tiếng động tác"><div class="audio-range-fill"></div><div class="audio-knob"></div></div>\n            <span class="audio-val audio-sfx-val"></span>\n            <div class="audio-check audio-check-mute"><span class="audio-box audio-mute" role="checkbox"></span><span class="audio-check-text">Tắt nhạc nền và âm thanh</span></div>\n            <div class="audio-check audio-check-heart"><span class="audio-box audio-heart" role="checkbox"></span><span class="audio-check-text">Tiếng tim đập khi sinh lực thấp</span></div>\n            <div class="audio-hint">Muốn "tắt/mở" nhạc nền dùng phím Y</div>\n            <div class="audio-status hidden"></div>\n        </div>';
  let element2 = element.querySelector(".audio-music"),
    element3 = element.querySelector(".audio-sfx"),
    element4 = element.querySelector(".audio-mute"),
    element5 = element.querySelector(".audio-heart"),
    element6 = element.querySelector(".audio-music-val"),
    element7 = element.querySelector(".audio-sfx-val"),
    element8 = element.querySelector(".audio-status"),
    valuenow = buildValuenow(element2),
    valuenow2 = buildValuenow(element3),
    alf = buildOn7(element.querySelector(".audio-check-mute"), element4),
    alg = buildOn7(element.querySelector(".audio-check-heart"), element5);
  al1.appendChild(button);
  al1.appendChild(element);
  let alh = false;
  function sync() {
    let alk = Math.round(al2.music * 100),
      all = Math.round(al2.sfx * 100);
    element2.value = String(alk);
    element3.value = String(all);
    element6.textContent = alk + "%";
    element7.textContent = all + "%";
    element4.checked = al2.mute;
    element5.checked = al2.heart;
    valuenow();
    valuenow2();
    alf();
    alg();
    let mute = al2.mute || (alk === 0 && all === 0);
    button.classList.toggle("muted", mute);
    element.classList.toggle("muted", al2.mute);
  }
  function alj(alk) {
    if (alh === alk) {
      if (alk) {
        ajU(element);
      }
      return;
    }
    alh = alk;
    element.classList.toggle("hidden", !alh);
    if (alh) {
      ajU(element);
    }
    button.classList.toggle("active", alh);
    if (alh) {
      sync();
      al3.opened();
    } else {
      let activeElement = document.activeElement;
      if (activeElement instanceof HTMLElement && element.contains(activeElement)) {
        activeElement.blur();
      }
      al3.closed();
    }
  }
  button.addEventListener("click", () => {
    alj(!alh || buildMwBack(element));
    button.blur();
  });
  element.querySelector(".audio-close").addEventListener("click", () => alj(false));
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (
        alh &&
        event.target instanceof Node &&
        !element.contains(event.target) &&
        !button.contains(event.target)
      ) {
        alj(false);
      }
    },
    true,
  );
  element2.addEventListener("input", () => {
    al2.music = Number(element2.value) / 100;
    sync();
    al3.change();
  });
  element2.addEventListener("change", () => {
    if (al2.music > 0) {
      al2.musicRestore = al2.music;
      al3.change();
    }
  });
  element3.addEventListener("input", () => {
    al2.sfx = Number(element3.value) / 100;
    sync();
    al3.change();
  });
  element3.addEventListener("change", () => al3.preview());
  element4.addEventListener("change", () => {
    al2.mute = element4.checked;
    sync();
    al3.change();
  });
  element5.addEventListener("change", () => {
    al2.heart = element5.checked;
    al3.change();
  });
  element.addEventListener("pointerup", () => {
    let activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && element.contains(activeElement)) {
      setTimeout(() => activeElement.blur(), 0);
    }
  });
  sync();
  return {
    sync: sync,
    toggle() {
      alj(!alh || buildMwBack(element));
    },
    setInGame(inGame) {
      button.classList.toggle("in-game", inGame);
      element.classList.toggle("in-game", inGame);
    },
    setStatus(status) {
      element8.textContent = status;
      element8.classList.toggle("hidden", !status);
    },
  };
}
var VLCM_AUDIO = "vlcm_audio";
function l0(al1, value0) {
  return typeof al1 == "number" && Number.isFinite(al1) ? Math.min(1, Math.max(0, al1)) : value0;
}
function O5() {
  let parsed = null;
  try {
    parsed = JSON.parse(localStorage.getItem(VLCM_AUDIO) || "null");
  } catch {
    parsed = null;
  }
  let parsed2 = parsed && typeof parsed == "object" ? parsed : {};
  return {
    music: l0(parsed2.music, VALUE_0_53),
    sfx: l0(parsed2.sfx, VALUE_03),
    mute: parsed2.mute === true,
    heart: parsed2.heart !== false,
    musicRestore: l0(parsed2.musicRestore, 0) || VALUE_0_53,
    sfxRestore: l0(parsed2.sfxRestore, 0) || VALUE_13,
  };
}
function P5(settings) {
  try {
    localStorage.setItem(
      VLCM_AUDIO,
      JSON.stringify({
        music: settings.music,
        sfx: settings.sfx,
        mute: settings.mute,
        heart: settings.heart,
        musicRestore: settings.musicRestore,
        sfxRestore: settings.sfxRestore,
      }),
    );
  } catch {}
}
var VALUE_3002 = 300;
var CSS_AUDIO_CSS = "css/audio.css";
var DATA_AUDIO_JSON = "data/audio.json";
var VALUE_3003 = 300;
function AY(al1) {
  if (!al1.isTrusted) {
    return false;
  }
  let userActivation = navigator.userActivation;
  if (userActivation) {
    return userActivation.isActive;
  }
  switch (al1.type) {
    case "keydown": {
      let key = al1.key;
      return (
        key !== "Escape" && key !== "Shift" && key !== "Control" && key !== "Alt" && key !== "Meta"
      );
    }
    case "pointerdown":
      return al1.pointerType === "mouse";
    case "pointerup":
      return al1.pointerType !== "mouse";
    default:
      return true;
  }
}
function buildBtn6(al1, settings, al3) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "audio-btn";
  button.setAttribute("aria-label", "Âm thanh");
  al1.ui.appendChild(button);
  let al5 = null,
    status = "";
  al1.bus.on("audio:m", (payload) => {
    payload.settings = settings;
    payload.on = al3;
    payload.dat = (al9) => {
      al5 = al9;
      al5.setStatus(status);
    };
  });
  let toggle = () => al5 && al5.toggle();
  button.addEventListener("click", () => {
    toggle();
    button.blur();
  });
  return {
    sync: () => al5 && al5.sync(),
    toggle: toggle,
    setInGame: (inGame) => button.classList.toggle("in-game", inGame),
    setStatus(status2) {
      status = status2;
      if (al5) {
        al5.setStatus(status2);
      }
    },
  };
}
a97({
  name: "audio",
  init(al1) {
    al1.addStyle(CSS_AUDIO_CSS);
    let settings = O5(),
      andRecordView = new AndRecordView({ settings: settings, resBase: getSrc8("/res/") }),
      al4 = new o0({ engine: andRecordView, bus: al1.bus, scene: al1.scene, game: al1.game }),
      timer = 0,
      change = () => {
        andRecordView.applySettings();
        if (!timer) {
          timer = setTimeout(() => {
            timer = 0;
            P5(settings);
          }, VALUE_3003);
        }
      },
      al7 = (buildTouch3() ? (alb, settings, ald) => buildBtn6(al1, settings, ald) : buildBtn5)(
        al1.ui,
        settings,
        {
          change: change,
          opened: () => andRecordView.play(PACKET2.UI_OPEN),
          closed: () => andRecordView.play(PACKET2.UI_CLOSE),
          preview: () => andRecordView.play(PACKET2.UI_OPEN),
        },
      );
    IY(al1.ui);
    try {
      al1.onKey("KeyY", () => {
        let alb = !settings.mute && settings.music > 0;
        if (alb) {
          settings.musicRestore = settings.music;
          settings.music = 0;
        } else {
          if (settings.music <= 0) {
            settings.music = settings.musicRestore > 0 ? settings.musicRestore : VALUE_0_53;
          }
          settings.mute = false;
        }
        al7.sync();
        change();
        al1.bus.emit("notice", {
          type: type6,
          text: alb ? "Bạn đã tắt nhạc nền" : "Bạn đã mở nhạc nền",
        });
      });
      al1.onKey("Ctrl+KeyY", () => {
        let alb = !settings.mute && settings.sfx > 0;
        if (alb) {
          settings.sfxRestore = settings.sfx;
          settings.sfx = 0;
        } else {
          if (settings.sfx <= 0) {
            settings.sfx = settings.sfxRestore > 0 ? settings.sfxRestore : VALUE_13;
          }
          settings.mute = false;
        }
        al7.sync();
        change();
        al1.bus.emit("notice", {
          type: type6,
          text: alb ? "Bạn đã tắt âm thanh" : "Bạn đã mở âm thanh",
        });
      });
    } catch (error) {
      akc.warn("audio", "không đăng ký được phím tắt Y:", error);
    }
    let map = new Map(),
      al9 = (alc) => {
        if (
          andRecordView.needsGesture &&
          AY(alc) &&
          !(alc.timeStamp - (map.get(alc.type) ?? -1 / 0) < VALUE_3002)
        ) {
          map.set(alc.type, alc.timeStamp);
          andRecordView.gesture();
          if (andRecordView.unsupported) {
            al7.setStatus("Trình duyệt này không phát được âm thanh.");
          }
        }
      };
    for (let alc of ["pointerdown", "pointerup", "mousedown", "touchend", "keydown", "click"]) {
      window.addEventListener(alc, al9, { capture: true, passive: true });
    }
    document.addEventListener("visibilitychange", () => {
      if (
        document.visibilityState === "visible" &&
        andRecordView.ctx &&
        andRecordView.needsGesture
      ) {
        andRecordView.gesture();
      }
    });
    al4.start();
    al1.bus.on("audio:tap", (payload) => {
      if (payload) {
        payload.stream = andRecordView.tap();
      }
    });
    al1.bus.on("audio:untap", () => andRecordView.untap());
    al1.bus.on("audio:duck", (payload) => {
      andRecordView.ducked = !!(payload && payload.on);
      try {
        andRecordView.applyGains(false);
        andRecordView.syncSession();
      } catch (error) {
        andRecordView.fault("câm tiếng khi ghi âm", error);
      }
    });
    al1.bus.on("audio:nen", (payload) => {
      andRecordView.nen = !!(payload && payload.on);
      try {
        andRecordView.applyGains(false);
      } catch (error) {
        andRecordView.fault("câm tiếng ô nền", error);
      }
    });
    al1.bus.on("scene:enter", () => al7.setInGame(true));
    al4.loadData(DATA_AUDIO_JSON);
    let ala = () => andRecordView.preload();
    if (typeof window.requestIdleCallback == "function") {
      window.requestIdleCallback(ala, { timeout: 4000 });
    } else {
      setTimeout(ala, 1500);
    }
    setTimeout(() => {
      if (window.vlcm) {
        window.vlcm.audio = andRecordView;
      }
    }, 0);
  },
});
export { CSS_AUDIO_CSS, w1 };
