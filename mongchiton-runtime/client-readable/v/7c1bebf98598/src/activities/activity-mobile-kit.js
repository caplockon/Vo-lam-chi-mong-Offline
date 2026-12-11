import { ba as getHead, p as e, q as g, r as buildChu } from "../ui-kit/mobile-window.js";
import { e as src } from "../rewards/welfare-art.js";
import { d as i } from "../ui-kit/item-tooltip-bindings.js";
import { U as j, V as Scroll } from "../ui-kit/art-loader.js";
function buildI(vao, v, x, y, w, h) {
  let B = g(e("div", "mhd-i mhd-i-" + v), { x: x, y: y, w: w, h: h });
  vao.append(B);
  return B;
}
function buildT(vao, v, w, x, y, w2, h) {
  let C = /\bmhd-tieu(-nho)?\b/.test(w || ""),
    D = g(e("div", "mhd-t " + (w || ""), C ? "" : v), { x: x, y: y, w: w2, h: h });
  if (C) {
    D.append(buildChu(v, "the-chon"));
  }
  vao.append(D);
  return D;
}
function getCuon(q) {
  let thanh = q.thanh || { x: q.w - 25, y: 0, w: 25, h: q.h },
    dsElement = g(e("div", "mk-ds"), {
      x: q.x,
      y: q.y,
      w: Math.max(q.w, thanh.x + thanh.w),
      h: q.h,
    }),
    viewport = g(e("div", "mk-abs"), {
      x: 0,
      y: 0,
      w: q.khongThanh ? q.w : Math.min(q.w, thanh.x - 4),
      h: q.h,
    });
  viewport.style.overflow = "hidden";
  let cuonNoiElement = e("div", "mhd-cuon-noi");
  viewport.append(cuonNoiElement);
  dsElement.append(viewport);
  let scroll = new Scroll({
    parent: dsElement,
    viewport: viewport,
    content: cuonNoiElement,
    x: thanh.x,
    y: thanh.y,
    height: thanh.h,
  });
  scroll.node.style.width = thanh.w + "px";
  if (q.khongThanh) {
    scroll.node.style.display = "none";
  }
  let B = scroll.update.bind(scroll);
  scroll.update = (D, E) => {
    B(D, E);
    scroll.node.style.height = thanh.h + "px";
    j(scroll, thanh.h);
  };
  let record = {
    el: dsElement,
    noi: cuonNoiElement,
    vs: scroll,
    capNhat(D = false) {
      scroll.update(cuonNoiElement.offsetHeight || cuonNoiElement.scrollHeight || 0, D);
    },
  };
  if (q.vao) {
    q.vao.append(dsElement);
  }
  return record;
}
function I(slot, reward, x, y, onBam, A = 60) {
  let head = getHead({
    x: x,
    y: y,
    co: A,
    hinh: reward.icon > 0 ? "" + src + reward.icon + ".jpg" : "",
    so: reward.count > 0 ? reward.count : "",
    khoa: !!reward.bind,
    nhan: reward.name,
    onBam: onBam,
  });
  i(head.el, () => reward);
  slot.append(head.el);
  return head;
}
export { buildI as a, buildT as b, getCuon as c, I as d };
