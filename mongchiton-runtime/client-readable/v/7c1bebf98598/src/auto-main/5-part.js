import "./4-build-sel.js";
import { VALUE_6, VLCM_BAN_DA_TAB } from "./1-build-hidden.js";
import {
  L,
  batO,
  bmO,
  body8,
  chon,
  flag,
  hang,
  khoMk,
  localStorage,
  map2,
  moDk,
  moMenu,
  moMenuO,
  moO,
  nen,
  quanLy,
  quen,
  tatO,
  them,
  thuLai,
  vaoXem,
  veLai,
  wt,
  xem,
} from "./4-build-sel.js";
for (let cell of L.cells) {
  moO(cell, false);
}
window.addEventListener("resize", veLai);
if (window.ResizeObserver) {
  let frameRequest = 0;
  new ResizeObserver(() => {
    if (!frameRequest) {
      frameRequest = requestAnimationFrame(() => {
        frameRequest = 0;
        veLai();
      });
    }
  }).observe(body8);
}
if (localStorage.getItem(VLCM_BAN_DA_TAB) === null) {
  for (let index = 0; index < VALUE_6; index++) {
    them();
  }
  chon(1);
}
veLai();
window.__banDaTab = {
  cells: map2,
  bo: L,
  chon: chon,
  them: them,
  quen: quen,
  veLai: veLai,
  nen: nen,
  batO: batO,
  tatO: tatO,
  moDk: moDk,
  hang: hang,
  vaoXem: vaoXem,
  quanLy: quanLy,
  moBieuMau: bmO.mo,
  moMenu: moMenu,
  moMenuO: moMenuO,
  khoMk: khoMk,
  thuLai: thuLai,
  get dt() {
    return flag;
  },
  get xemDt() {
    return xem;
  },
  get dkPc() {
    return wt;
  },
};
