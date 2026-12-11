import {
  A as getWin,
  C as buildBang,
  G as getTick,
  L as getLuckSo,
  p as i,
  q as j,
} from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_350 = 350;
function emitAudioM(k) {
  let record = {};
  k.bus.emit("audio:m", record);
  if (record.settings && record.dat) {
    record.dat(buildAmLuong(k.addStyle, record.settings, record.on));
  }
}
function buildAmLuong(addStyle, settings, p) {
  addStyle("css/m/am-luong.css");
  let win = getWin({
    tieuDe: "Âm Thanh",
    x: 340,
    y: 100,
    w: 600,
    h: 420,
    tieuDeW: 300,
    ten: "mal-am-luong",
    onDong: () => p.closed(),
  });
  buildBang({ x: 350, y: 166, w: 580, h: 324, vao: win.el });
  let buildT = (H, x, y, w, M) => win.el.append(j(i("div", "mal-t " + M, H), { x: x, y: y, w: w })),
    buildNhan = (y, I, J, K, M, N) => {
      buildT(I, 385, y + 6, 180, "mal-nhan");
      let timer = 0,
        luckSo = getLuckSo({
          x: 570,
          y: y,
          w: 90,
          min: 0,
          max: 100,
          buoc: 1,
          giaTri: K(),
          vao: win.el,
          onDoi: (Q) => {
            M(Q / 100);
            sync();
            p.change();
            clearTimeout(timer);
            timer = setTimeout(N, VALUE_350);
          },
        });
      luckSo.el.classList.add("mal-so-" + J);
      buildT("%", 770, y + 6, 40, "mal-nhan");
      return luckSo;
    },
    nhan = buildNhan(
      186,
      "Nhạc nền",
      "music",
      () => Math.round(settings.music * 100),
      (music) => {
        settings.music = music;
      },
      () => {
        if (settings.music > 0) {
          settings.musicRestore = settings.music;
          p.change();
        }
      },
    ),
    nhan2 = buildNhan(
      246,
      "Tiếng động tác",
      "sfx",
      () => Math.round(settings.sfx * 100),
      (sfx) => {
        settings.sfx = sfx;
      },
      () => p.preview(),
    ),
    tick = getTick({
      chu: "Tắt nhạc nền và âm thanh",
      x: 385,
      y: 316,
      khe: { y: 10 },
      vao: win.el,
      onDoi: (mute) => {
        settings.mute = mute;
        sync();
        p.change();
      },
    });
  tick.el.classList.add("mal-tat-tieng");
  let tick2 = getTick({
    chu: "Tiếng tim đập khi sinh lực thấp",
    x: 385,
    y: 362,
    khe: { y: 10 },
    vao: win.el,
    onDoi: (heart) => {
      settings.heart = heart;
      p.change();
    },
  });
  tick2.el.classList.add("mal-tim");
  let tElement = j(i("div", "mal-t mal-trang-thai hidden"), { x: 385, y: 420, w: 520 });
  win.el.append(tElement);
  function sync() {
    nhan.datGiaTri(Math.round(settings.music * 100));
    nhan2.datGiaTri(Math.round(settings.sfx * 100));
    tick.datBat(settings.mute);
    win.el.classList.toggle("mal-dang-tat", !!settings.mute);
    tick2.datBat(settings.heart);
  }
  sync();
  return {
    win: win,
    sync: sync,
    toggle() {
      if (win.mo) {
        win.dong();
        return;
      }
      sync();
      win.hien();
      p.opened();
    },
    setStatus(status) {
      tElement.textContent = status;
      tElement.classList.toggle("hidden", !status);
    },
  };
}
export { emitAudioM as dung };
