import "./4-build-luoi.js";
import { U as d, V as Scroll } from "../art-loader.js";
import { d as g } from "../alert-dialog.js";
import { d as n } from "../art-cache.js";
import { buildOn, dang, h, v } from "./1-build-on.js";
import { dung, tn } from "./3-dung.js";
var VALUE_252 = 25;
function getArea(w) {
  let dongCao = w.dongCao || 37,
    khe = w.khe || 0,
    dsElement = v(h("div", "mk-ds"), { x: w.x, y: w.y, w: w.w, h: w.h }),
    viewport = v(h("div", "mk-abs"), { x: 0, y: 0, w: w.rong || w.w - VALUE_252 - 4, h: w.h });
  viewport.style.overflow = "hidden";
  let content = h("div", "mk-ds-noi");
  content.style.setProperty("--mk-dong-khe", khe + "px");
  viewport.append(content);
  dsElement.append(viewport);
  let thanh = w.thanh || { x: w.w - VALUE_252, y: 0, h: w.h },
    scroll = new Scroll({
      parent: dsElement,
      viewport: viewport,
      content: content,
      x: thanh.x,
      y: thanh.y,
      height: thanh.h,
      vuot: true,
    }),
    a0 = scroll.update.bind(scroll);
  scroll.update = (a7, a8) => {
    a0(a7, a8);
    let h = w.thanh ? w.thanh.h : scroll.height;
    scroll.node.style.height = h + "px";
    d(scroll, h);
  };
  let list = [],
    chon = w.chon != null ? w.chon : -1,
    list2 = [],
    list3 = [],
    rows = [],
    record = {
      el: dsElement,
      vs: scroll,
      rows: rows,
      get chon() {
        return chon;
      },
      datDs(a7, a8 = false) {
        list = a7 || [];
        content.textContent = "";
        rows.length = 0;
        list2 = list.map((item) => (w.caoDong ? w.caoDong(item) : dongCao));
        list3 = list2.map((item, index) =>
          list2.slice(0, index).reduce((total, ac) => total + ac + khe, 0),
        );
        list.forEach((item, index) => {
          let ab = h(
            "div",
            w.kieu === "tron" || w.kieu === "ds" ? "mk-dong mk-dong--" + w.kieu : "mk-dong",
          );
          ab.style.height = list2[index] + "px";
          if (w.kieu === "tron") {
            ab.style.background = "none";
            ab.style.boxShadow = "none";
          }
          w.veDong(item, index, ab);
          if (w.onChon) {
            ab.dataset.vlTap = "1";
            ab.addEventListener("click", () => {
              record.datChon(index);
              w.onChon(list[index], index);
            });
          }
          ab.classList.toggle("is-chon", index === chon);
          rows.push(ab);
          content.append(ab);
        });
        scroll.update(list.length ? list3[list.length - 1] + list2[list.length - 1] : 0, a8);
      },
      datChon(a7) {
        chon = a7;
        rows.forEach((row, index) => row.classList.toggle("is-chon", index === a7));
      },
      cuonToi(index) {
        let offset = list3[index] || 0,
          a9 = list2[index] || dongCao;
        if (offset < scroll.offset) {
          scroll.setOffset(offset);
        } else {
          if (offset + a9 > scroll.offset + scroll.height) {
            scroll.setOffset(offset + a9 - scroll.height);
          }
        }
      },
    };
  record.datDs(w.ds || []);
  if (w.vao) {
    w.vao.append(dsElement);
  }
  return record;
}
var mn = null;
function Pn(ctx) {
  g({ dang: dang, dung: dung });
  let u = buildOn(ctx || {});
  if (!mn) {
    let trang = (ctx && ctx.trang) || "game";
    mn = u.then(() =>
      Promise.all(
        tn
          .filter((item) => item[2] === trang)
          .map(([first, second]) =>
            second()
              .then((result) => result.dung(ctx || {}))
              .catch((error) => {
                n(error, { where: "m:" + first });
              }),
          ),
      ),
    );
  }
  return u;
}
export { Pn, VALUE_252, getArea };
