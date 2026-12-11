import "./1-build-win.js";
import {
  E as buildMuc,
  F as buildNut,
  S as buildLopLoiBao,
  ba as getHead,
  p as n,
  q as o,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { e as getSrc, u } from "../kungfu-window.js";
import { d as A } from "../../ui-kit/item-tooltip-bindings.js";
import { i as C } from "../../ui-kit/window-placement.js";
import { O, ask, buildI, buildSlab, buildT } from "./1-build-win.js";
function buildLn(F, gl18, S) {
  let learn = gl18.learn,
    a0 = S === "dck",
    a1 = S === "gl18";
  learn.ask = ask;
  let vao = buildFrame({ ten: "mkf-ln", an: true }),
    cheElement = o(n("div", "mkf-che"), { x: 0, y: 0, w: 1280, h: 720 });
  vao.append(cheElement);
  if (a1) {
    buildI(vao, "ln-gl-nen", 385.25, 101.5, 461.5, 551.5);
    buildI(vao, "ln-gl-tieu", 491, 79, 250, 60);
  } else {
    buildI(vao, "ln-dg-nen", 409.25, 37, 461.5, 649);
  }
  let tdElement = o(
    n("div", "mkf-td"),
    a1 ? { x: 570, y: 93, w: 92, h: 41 } : { x: 594, y: 49, w: 92, h: 41 },
  );
  tdElement.append(buildChu("Lĩnh ngộ", "tieu-de"));
  vao.append(tdElement);
  let closeElement = buildAn(getBuff(n("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  o(closeElement, a1 ? { x: 811, y: 80 } : { x: 827, y: 35 });
  closeElement.addEventListener("click", () => learn.close());
  vao.append(closeElement);
  let buildVang = (ar, x, y, h = 125) => {
      let slab = buildSlab(vao, "mkf-vang", x, y, 394, h);
      slab.style.whiteSpace = "pre-line";
      for (let ax of ar.children) {
        let ay = n("span", ax.classList.contains("kf-red") ? "mkf-do" : "", ax.textContent);
        slab.append(ay);
      }
      return slab;
    },
    list = [...learn.root.querySelectorAll(".kf-learn-note")],
    slab = null,
    thanh = null,
    thanh2,
    buildGlDai = (y) => {
      buildI(vao, "ln-gl-dai", 408, y - 1, 413, 50);
      buildI(vao, "ln-gl-thanh", 502.75, y + 7.5, 230.5, 29.5);
      let dayElement = o(n("div", "mkf-day mkf-i-ln-day"), { x: 525, y: y + 18, w: 0, h: 8 });
      vao.append(dayElement);
      let interElement = buildT(vao, "", "mkf-inter mkf-giua", 506, y + 14, 224, 15);
      return (av, aw) => {
        let ax = aw > 0 ? Math.max(0, Math.min(av, aw)) / aw : 0;
        dayElement.style.width = Math.round(185 * ax) + "px";
        interElement.textContent = Math.max(0, Math.min(av, aw)) + "/" + aw;
      };
    },
    buildThanh = (y) => {
      if (a1) {
        return buildGlDai(y);
      }
      buildI(vao, "ln-thanh", 433, y, 414, 23);
      let dayElement = o(n("div", "mkf-day mkf-i-ln-day"), { x: 452, y: y + 7, w: 0, h: 8 });
      vao.append(dayElement);
      let interElement = buildT(vao, "", "mkf-inter mkf-giua", 433, y + 3, 414, 15);
      return (av, aw) => {
        let ax = aw > 0 ? Math.max(0, Math.min(av, aw)) / aw : 0;
        dayElement.style.width = Math.round(375 * ax) + "px";
        interElement.textContent = Math.max(0, Math.min(av, aw)) + "/" + aw;
      };
    };
  if (a1) {
    buildMuc({ chu: "Miêu tả chiêu thức", x: 419, y: 144, w: 394, vao: vao });
    slab = buildSlab(vao, "mkf-ngoc", 419, 176, 394, 50);
    buildVang(list[list.length - 1], 419, 234, 75);
    buildMuc({ chu: "Chúc phúc lĩnh ngộ", x: 419, y: 311, w: 394, vao: vao });
    thanh2 = buildThanh(338);
  } else {
    if (a0) {
      buildMuc({ chu: "Lĩnh ngộ điểm cơ duyên", x: 443, y: 99, w: 394, vao: vao });
      thanh = buildThanh(131);
      buildVang(list[0], 443, 159);
      buildMuc({ chu: "Chúc phúc lĩnh ngộ", x: 443, y: 289, w: 394, vao: vao });
      thanh2 = buildThanh(321);
      buildVang(list[1], 443, 349);
    } else {
      buildMuc({ chu: "Miêu tả chiêu thức", x: 443, y: 99, w: 394, vao: vao });
      slab = buildSlab(vao, "mkf-cam", 443, 131, 394, 125);
      buildMuc({ chu: "Chúc phúc lĩnh ngộ", x: 443, y: 261, w: 394, vao: vao });
      thanh2 = buildThanh(293);
      buildVang(list[list.length - 1], 443, 321);
    }
  }
  if (a1) {
    buildI(vao, "ln-gl-info", 407, 393, 418, 161);
  } else {
    if (a0) {
      buildI(vao, "dck-dk", 431, 444.25, 418, 134.5);
    } else {
      vao.append(o(n("div", "mkf-dk"), { x: 432, y: 406, w: 416, h: 172 }));
    }
  }
  let y = a1 ? 412 : a0 ? 457 : 417,
    vpTenElement = buildT(vao, "", "mkf-vp-ten", a1 ? 396 : 429, y, a1 ? 118 : 100, 45),
    head = getHead({ x: a1 ? 425 : 449, y: y + 45, co: 60, vao: vao });
  A(head.el, () =>
    learn.view && learn.view.itemId > 0
      ? { id: learn.view.itemId, count: Math.max(learn.view.itemHave || 0, 1) }
      : null,
  );
  let interElement = buildT(
      vao,
      "",
      "mkf-inter mkf-giua mkf-trang",
      a1 ? 439.5 : 463,
      y + 90,
      31,
      15,
    ),
    ah = a1
      ? ["ĐK ngộ", "Tiêu hao", "Thành công"]
      : a0
        ? ["Điều kiện ngộ", "Tiêu hao", "Thành công"]
        : ["Điều kiện ngộ", "Tiêu hao", "Thành công", "Chân khí tiêu hao"],
    ai = a1 ? 422.5 : a0 ? 458.5 : 418.5,
    aj = ah.map((textContent, index) => {
      buildT(vao, textContent, "mkf-ngoc", a1 ? 506 : 530, ai + 40 * index, 125, 27);
      return a1
        ? (vao.append(o(n("div", "mkf-o-dien"), { x: 589, y: 421 + 40 * index, w: 224, h: 30 })),
          buildT(vao, "", "mkf-slab-1", 599, ai + 40 * index + 1, 204, 25))
        : buildT(vao, "", "mkf-slab-1", 660, ai + 40 * index - 1, 185, 25);
    }),
    nut = buildNut({
      kieu: "to",
      chu: "Bắt Đầu",
      x: a1 ? 408 : a0 ? 423 : 431,
      y: a1 ? 565 : 598,
      w: a0 ? 138 : 200,
      h: 65,
      khe: { x: 5 },
      vao: vao,
      onBam: () => learn.startBtn.click(),
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: "Tự động",
      x: a1 ? 626 : a0 ? 571 : 649,
      y: a1 ? 565 : 598,
      w: a0 ? 138 : 200,
      h: 65,
      khe: { x: 5 },
      vao: vao,
      onBam: () => learn.autoBtn.click(),
    }),
    nut3 = a0
      ? buildNut({
          kieu: "to",
          chu: "Lĩnh ngộ",
          x: 719,
          y: 598,
          w: 138,
          h: 65,
          khe: { x: 5 },
          vao: vao,
          onBam: () => learn.directBtn.click(),
        })
      : null,
    an = () => {
      nut.datTat(learn.startBtn.disabled);
      nut2.datChu(learn.autoBtn.textContent);
      nut2.datTat(learn.autoBtn.disabled);
      if (nut3) {
        nut3.datTat(learn.directBtn.disabled);
      }
    },
    buildXong = () => {
      let view = learn.view;
      if (!view) {
        return;
      }
      if (slab) {
        slab.textContent = view.desc || "";
      }
      if (thanh) {
        thanh(view.jiyuan || 0, view.jiyuanMax || 0);
      }
      thanh2(view.lucky, view.luckyMax);
      vpTenElement.textContent = view.itemName;
      head.datDo({ hinh: getSrc(view.itemIcon), tat: !view.itemEnough, nhan: view.itemName });
      interElement.textContent = view.itemHave > 0 ? String(view.itemHave) : "";
      let as = (line) =>
        line.length > 1 ? line[1] : { text: line[0].text.replace(/^[^:]*:\s*/, "") };
      (a0 || a1 ? [0, 1, 2] : [0, 1, 3, 2]).forEach((item, index) => {
        let aw = as(view.lines[item] || [{ text: "" }]);
        aj[index].textContent = aw.text;
        aj[index].dataset.mau = aw.tone || "";
      });
      if (a1) {
        let match = /^(.*?)\s*Thành công:\s*(\S+)$/.exec(
          (view.lines[2] && view.lines[2][0].text) || "",
        );
        aj[2].textContent = match ? match[2] + "   ·   " + match[1] : aj[2].textContent;
      }
      an();
    },
    buildXong2 = () => {
      let visible = learn.visible;
      vao.classList.toggle("hidden", !visible);
      if (visible) {
        C(vao);
        buildXong();
      }
    };
  O(learn, "open", buildXong2);
  O(learn, "close", buildXong2);
  O(learn, "show", buildXong);
  learn.float = (ar) => buildLopLoiBao(ar);
  let mutationObserver = new MutationObserver(an);
  for (let ar of [learn.startBtn, learn.autoBtn, learn.directBtn]) {
    if (ar) {
      mutationObserver.observe(ar, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  }
}
function buildAnBang(D, dugu) {
  let F = false;
  O(dugu, "askHidden", () => {
    let hiddenPanel = dugu.hiddenPanel;
    if (F || !hiddenPanel) {
      return;
    }
    F = true;
    let vao = buildFrame({ ten: "mkf-an-bang", an: true });
    vao.append(o(n("div", "mkf-che"), { x: 0, y: 0, w: 1280, h: 720 }));
    buildI(vao, "an-than", 409.25, 111.25, 461.5, 526.5);
    buildI(vao, "an-nen", 413, 90, 454, 546);
    let tdElement = o(n("div", "mkf-td"), { x: 518.5, y: 100, w: 243, h: 41 });
    tdElement.append(buildChu("Kích hoạt thuộc tính ẩn", "tieu-de"));
    vao.append(tdElement);
    let closeElement = buildAn(getBuff(n("button", "mk-close"), 80, 80));
    closeElement.type = "button";
    closeElement.setAttribute("aria-label", "Đóng");
    o(closeElement, { x: 827, y: 87 });
    closeElement.addEventListener("click", () => hiddenPanel.close());
    vao.append(closeElement);
    buildMuc({ chu: u.answer.replace(/:\s*$/, ""), x: 443, y: 151, w: 394, vao: vao });
    let slab = buildSlab(vao, "mkf-xanh", 443, 183, 394, 75);
    buildI(vao, "an-o", 432, 268, 416, 102);
    let list = [getHead({ x: 506, y: 289, vao: vao }), getHead({ x: 714, y: 289, vao: vao })];
    list.forEach((item, index) =>
      A(item.el, () => {
        let face = hiddenPanel.faces[index];
        return face && face.good ? { id: face.good.id, count: Math.max(face.have, 1) } : null;
      }),
    );
    let list2 = [
      buildT(vao, "", "mkf-inter mkf-giua mkf-trang", 520, 324, 31, 15),
      buildT(vao, "", "mkf-inter mkf-giua mkf-trang", 728, 324, 31, 15),
    ];
    buildSlab(vao, "mkf-cam", 433, 392, 414, 125).append(
      n("span", "mkf-cam", u.cond),
      n("span", "mkf-xanh", u.gain),
    );
    buildI(vao, "an-ke", 433, 536.5, 414, 1);
    buildNut({
      kieu: "to",
      chu: u.active,
      x: 540,
      y: 547,
      vao: vao,
      onBam: () => hiddenPanel.activeBtn.click(),
    });
    let buildXong = () => {
        slab.textContent = hiddenPanel.goodsText.textContent + "，" + u.canActive;
        hiddenPanel.faces.forEach((face, index) => {
          list[index].datDo({
            hinh: face.good ? getSrc(face.good.icon) : "",
            tat: face.have === 0,
            nhan: face.good ? face.good.name : "",
          });
          list2[index].textContent = face.have > 0 ? String(face.have) : "";
        });
      },
      buildXong2 = () => {
        let visible = hiddenPanel.visible;
        vao.classList.toggle("hidden", !visible);
        if (visible) {
          C(vao);
          buildXong();
        }
      };
    O(hiddenPanel, "open", buildXong2);
    O(hiddenPanel, "close", buildXong2);
    O(hiddenPanel, "setGoods", buildXong);
    buildXong2();
  });
}
export { buildAnBang, buildLn };
