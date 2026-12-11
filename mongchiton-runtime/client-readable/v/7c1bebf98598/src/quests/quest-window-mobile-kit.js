import { A as getWin, F as buildNut, p as g, q as i } from "../ui-kit/mobile-window.js";
import { A as getHref } from "../core/environment.js";
var promise = null;
function f() {
  if (!promise) {
    promise = new Promise((resolve) => {
      let link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = getHref("css/m/nhiem-vu.css");
      link.onload = () => resolve(true);
      link.onerror = () => resolve(false);
      document.head.appendChild(link);
    });
  }
  return promise;
}
function buildChe(k) {
  let win = getWin({
    tieuDe: k.tieu,
    x: 404,
    y: 210,
    w: 473,
    h: 300,
    tieuDeW: 309,
    hoaVan: false,
    dong: k.coX !== false,
    ten: "nvm nvm-hop-hoi",
    onDong: () => k.onDong && k.onDong(),
  });
  win.el.dataset.stack = "modal";
  win.el.style.zIndex = "54";
  win.el.insertBefore(g("div", "mk-che"), win.el.firstChild);
  let bangElement = i(g("div", "mk-bang"), { x: 424, y: 254, w: 433, h: 151 }),
    hopNoiElement = g("div", "nvm-hop-noi"),
    hopTrenElement = g("div", "nvm-hop-tren");
  for (let line of k.lines.filter((line) => !line.do)) {
    hopTrenElement.append(g("div", "nvm-hop-dong", line.text));
  }
  hopNoiElement.append(hopTrenElement);
  let lines = k.lines.filter((line) => line.do);
  if (lines.length > 0) {
    hopNoiElement.append(g("div", "nvm-hop-ke"));
    let hopDuoiElement = g("div", "nvm-hop-duoi");
    for (let line of lines) {
      hopDuoiElement.append(g("div", "nvm-hop-dong nvm-hop-do", line.text));
    }
    hopNoiElement.append(hopDuoiElement);
  }
  bangElement.append(hopNoiElement);
  win.them(bangElement);
  k.nuts.slice(0, 2).forEach((nut, index) => {
    win.them(
      buildNut({
        kieu: index === 0 ? "vang" : "to",
        chu: nut.chu,
        x: k.nuts.length > 1 ? 431 + index * 219 : 541,
        y: 425,
        w: 200,
        onBam: () => {
          win.huy();
          nut.onBam();
        },
      }),
    );
  });
  win.hien();
  return win;
}
export { f as a, buildChe as b };
