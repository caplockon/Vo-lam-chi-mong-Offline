import {
  a as LABELS,
  b as d,
  c as buildNhan,
  d as buildDoan,
  e as g,
  f as h,
  g as buildXam,
  h as buildGrey,
  i as n,
  j as buildAn,
  k as buildCho,
  l as s,
} from "./gem-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  G as getTick,
  T as buildThanh,
  aa as P,
  ba as getHead,
  p as a0,
  q as a1,
  t as buildAn2,
} from "../ui-kit/mobile-window.js";
import { m as NUMBERS, p as PACKET } from "./equipment-packets.js";
import { c as getTextContent, k as getTextContent2 } from "./upgrade-progress.js";
import "../items/item-descriptions.js";
import "./equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildKham(equip) {
  let inlay = equip.inlay,
    items = equip.deps.items,
    win = getWin({
      tieuDe: getTextContent("#宝石镶嵌与取出"),
      x: 120,
      y: 130,
      w: 460,
      h: 447,
      tieuDeW: 300,
      ten: "mdq-kham mxl-cs",
      onDong: () => inlay.close(),
    });
  d("mxl-bg mxl-i-kham-tl-nen", { x: 138, y: 170, w: 424, h: 304 }, "", win.el);
  let ab = (ae, y) =>
    g(
      buildDoan(win.el, 150, y, 400, 25),
      "<font color='" +
        LABELS.cam +
        "\x27>" +
        getTextContent(ae, ["</font><font color='" + LABELS.vang + "\x27>"]) +
        "</font>",
    );
  ab("StoneOptionSmallPanel#宝石镶嵌", 182);
  ab("StoneOptionSmallPanel#宝石取出", 212);
  let doan = buildDoan(win.el, 150, 407, 400, 50, "is-giua");
  doan.style.color = LABELS.xanh;
  doan.append(
    a0("div", "", getTextContent("#宝石镶嵌与取出不消耗任何费用")),
    a0("div", "", getTextContent("#成功率为100%")),
  );
  let vao = a0("div", "mdq-nhom");
  win.el.append(vao);
  buildNut({
    kieu: "to",
    chu: "Đồng ý",
    x: 145,
    y: 492,
    w: 200,
    vao: win.el,
    onBam: () => inlay.close(),
  });
  buildNut({
    kieu: "to",
    chu: "Hủy",
    x: 355,
    y: 492,
    w: 200,
    vao: win.el,
    onBam: () => inlay.close(),
  });
  return {
    win: win,
    ve: () => {
      let slot = items.store.slots.get(inlay.slot),
        gems = slot && slot.gems ? slot.gems : [],
        slots = Math.max(inlay.slots, gems.length, 0);
      vao.textContent = "";
      for (let index = 0; index < 6; index++) {
        let x = 160 + index * 65,
          gem = gems[index];
        if (index >= slots) {
          getHead({ x: x, y: 292, chuaMo: true, vao: vao });
          continue;
        }
        let def = gem ? items.store.def(gem.id) : undefined;
        buildXam({
          x: x,
          y: 292,
          vao: vao,
          lay: () => ({ def: def, inst: def ? { count: 1, quality: 1, bind: false } : null }),
          onBam: def
            ? () => {
                items.tooltip.hide();
                inlay.store.gemRemove(inlay.slot, inlay.itemId, index);
              }
            : undefined,
        }).ve();
      }
    },
  };
}
function buildNhom(a7) {
  let nhomElement = a0("div", "mdq-nhom");
  a7.append(nhomElement);
  return nhomElement;
}
var D = (textContent) =>
  String(textContent)
    .replace(/\s*[:：]\s*$/, "")
    .trim();
function gt(a7) {
  a7.addStyle("css/m/da-quy.css");
  let a8 = false,
    a9 = (equip) => {
      if (!(a8 || !equip || !equip.gem || !equip.inlay || !equip.topGem)) {
        a8 = true;
        buildChoGem(equip);
        buildAn3(equip);
        buildChoTi(equip);
      }
    };
  a9(a7.game.equip);
  a7.bus.on("equip:ready", a9);
}
function buildChoGem(equip) {
  let gem = equip.gem,
    a9 = buildAn(gem, () => buildDaQuy(equip)),
    cho = buildCho({
      ten: "mdq-cho-gem",
      tam: "gem",
      tamBox: { x: 64, y: 35, w: 544, h: 677 },
      vong: { x: 250, y: 288 },
      hop: { x: 465, y: 561 },
    });
  s(equip.deps.wait, cho, () => !!(a9.win() && a9.win().win.mo));
}
function buildDaQuy(equip) {
  let gem = equip.gem,
    store = equip.deps.store,
    win = getWin({
      tieuDe: getTextContent("#宝石工艺"),
      x: 64,
      y: 35,
      w: 544,
      h: 677,
      tieuDeW: 300,
      ten: "mdq-da-quy",
      onDong: () => gem.close(),
    }),
    the = getThe({
      ds: [getTextContent("#宝石合成"), getTextContent("#宝石镶嵌与摘除")],
      x: 145.5,
      y: 67,
      buoc: 191,
      kieu: "ngang",
      vao: win.el,
      onChon: (aq) => {
        if (store.busy()) {
          the.datChon(gem.tab);
          return;
        }
        gem.showTab(aq);
      },
    });
  the.nodes.forEach((node) => {
    node.style.width = "190px";
  });
  buildBang({ x: 84, y: 115, w: 504, h: 512, vao: win.el });
  P(win.el, (aq, slot) => aq === "tui" && gem.tab === 0 && gem.putFromBag(slot));
  let vao = buildNhom(win.el);
  d("mdq-bg mdq-bg-ghep-da", { x: 93, y: 124, w: 486, h: 494 }, "", vao);
  g(
    buildDoan(vao, 104, 130, 457, 150),
    getTextContent("StoneMakeCanvas#宝石合成说明", [LABELS.cam]) +
      ("<br><font color='" +
        LABELS.xanh +
        "\x27>" +
        getTextContent("StoneMakeCanvas#六品宝石为最高品级宝石") +
        "</font>"),
  );
  buildNhan(vao, "Đá ghép", 111, 300, 60);
  buildNhan(vao, "Kết quả", 115.5, 583, 51);
  d(
    "mdq-pill",
    { x: 327.5, y: 295, w: 121, h: 27 },
    getTextContent("StoneMakeCanvas#合成结果").replace(/\\n|\n/g, "\x20"),
    vao,
  );
  buildNhan(vao, getTextContent("StoneMakeCanvas#合成成功"), 249, 327, 78);
  buildNhan(vao, getTextContent("#退返"), 367.5, 327, 41);
  buildNhan(vao, getTextContent("#剩余"), 465.5, 327, 45);
  let record = {
      stone: buildXam({
        x: 111,
        y: 327,
        vao: vao,
        lay: () => buildGrey(gem.stoneFace),
        onBam: () => gem.onPut(),
      }),
      next: buildXam({ x: 111, y: 520, vao: vao, lay: () => buildGrey(gem.nextFace) }),
      res: [258, 358, 458].map((x, index) =>
        buildXam({ x: x, y: 354, vao: vao, lay: () => buildGrey(gem.results[index]) }),
      ),
      all: buildXam({ x: 508, y: 434, vao: vao, lay: () => buildGrey(gem.allFace) }),
    },
    parts = h(getTextContent("StoneMakeCanvas#宝石合成需要真气", ["#ffffff"])).split("\x0a");
  d("mdq-dong", { x: 208, y: 435.5, w: 105, h: 27 }, D(parts[0]), vao);
  d("mdq-dong", { x: 208, y: 474, w: 105, h: 27 }, D(parts[1]), vao);
  let soElement = d("mdq-so", { x: 318, y: 434, w: 172, h: 30 }, "", vao),
    thanh = buildThanh({ x: 318, y: 483.5, w: 172, h: 8, giaTri: 0, toiDa: 100, vao: vao });
  buildDoan(vao, 208, 525, 297, 50, "is-do").textContent = parts.slice(2).join("\x0a");
  let nhan = buildNhan(vao, "", 488, 494, 80),
    tick = getTick({ chu: "", x: 208, y: 580, onDoi: () => gem.allCheck.root.click(), vao: vao }),
    nhan2 = buildNhan(vao, "", 243, 582.5, 284);
  tick.el.style.pointerEvents = "auto";
  let vao2 = buildNhom(win.el);
  d("mdq-bg mdq-bg-khamtach-sub", { x: 93, y: 124, w: 486, h: 258 }, "", vao2);
  d("mdq-bg mdq-bg-khamtach-menu", { x: 102.5, y: 143.25, w: 187, h: 219.5 }, "", vao2);
  let doan = buildDoan(vao2, 298, 145, 263, 150);
  doan.append(a0("div", "", "Khảm/ Tách đá quý:"));
  [
    "1.  Vào Hành lý chọn trang bị cần khảm.",
    "2.  Chọn trang bị, khung tùy chỉnh sẽ xuất hiện.",
    "3.  Chọn “Khảm” để khảm đá.",
  ].forEach((item) => doan.append(a0("div", "mdq-buoc", item)));
  let doan2 = buildDoan(vao2, 104, 403, 377, 50);
  [
    "Khảm/ Tách đá quý không mất Đồng và Chân khí.",
    "100% thành công, có thể đổi đá quý ngẫu nhiên.",
  ].forEach((item) => doan2.append(a0("div", "mdq-li", item)));
  d("mdq-ke", { x: 104, y: 472.8, w: 474, h: 0.5 }, "", vao2);
  let doan3 = buildDoan(vao2, 104, 493, 440, 101);
  doan3.style.color = LABELS.xanh;
  [
    ["mdq-li", "Khi ghép được 1 Đá quý cấp 6 sẽ đạt thành tựu:"],
    ["mdq-li is-con", "Ghép Đá quý [Loại 6] thưởng +20 HP; +20 Vàng khóa."],
    ["mdq-li", "Khảm đủ 5 Đá quý vào 1 trang bị sẽ đạt thành tựu:"],
    ["mdq-li is-con", "Khảm Đá quý [Mãn Dung] thưởng +10 HP; +10 Vàng khóa."],
  ].forEach(([className, second]) => doan3.append(a0("div", className, second)));
  let nut = buildNut({
      kieu: "to",
      chu: getTextContent("#开始合成"),
      x: 233,
      y: 637,
      w: 200,
      vao: win.el,
      onBam: () => gem.onStart(),
    }),
    ap = () => {
      let tab = gem.tab;
      the.datChon(tab);
      vao.classList.toggle("hidden", tab !== 0);
      vao2.classList.toggle("hidden", tab !== 1);
      nut.classList.toggle("hidden", tab !== 0);
      if (tab !== 0) {
        return;
      }
      record.stone.ve();
      record.next.ve();
      record.res.forEach((item) => item.ve());
      record.all.ve();
      soElement.textContent = gem.zhenqi.textContent;
      thanh.datGiaTri(parseInt(gem.rate.textContent, 10) || 0, 100);
      let flag = !gem.allBox.classList.contains("hidden");
      record.all.el.classList.toggle("hidden", !flag);
      nhan.classList.toggle("hidden", !flag);
      nhan.textContent = gem.allState.textContent;
      tick.datTat(!flag);
      tick.datBat(gem.allCheck.on);
      nhan2.textContent = flag
        ? gem.allLabel.textContent
        : getTextContent("UI_MainCharStoneMediator#背包中同类型的非绑定宝石同时参与合成");
      nut.datTat(gem.startBtn.disabled);
    };
  n(gem, () => {
    if (win.mo) {
      ap();
    }
  });
  return { win: win, ve: ap };
}
function ot(inlay) {
  let record = null,
    a9 = () => {
      if (record && record.ghost) {
        record.ghost.remove();
      }
      record = null;
    };
  document.addEventListener(
    "pointerdown",
    (event) => {
      a9();
      let ancestor =
          event.pointerType === "touch" && inlay.visible && event.target.closest
            ? event.target.closest(".mhl-hanh-ly .mk-luoi .mk-o[data-slot]")
            : null,
        slot = ancestor ? Number(ancestor.dataset.slot) : 0;
      if (slot > 0 && inlay.accepts(slot)) {
        record = {
          id: event.pointerId,
          slot: slot,
          x: event.clientX,
          y: event.clientY,
          o: ancestor,
          ghost: null,
        };
      }
    },
    true,
  );
  document.addEventListener(
    "pointermove",
    (event) => {
      if (!(!record || event.pointerId !== record.id)) {
        if (!record.ghost) {
          if (Math.hypot(event.clientX - record.x, event.clientY - record.y) < 12) {
            return;
          }
          let rect = record.o.getBoundingClientRect(),
            element = document.createElement("div");
          element.style.cssText =
            "position:fixed;z-index:99999;pointer-events:none;opacity:.85;width:" +
            rect.width +
            "px;height:" +
            rect.height +
            "px;background:" +
            getComputedStyle(record.o.querySelector(".mk-o-hinh")).backgroundImage +
            " center/contain no-repeat";
          document.body.append(element);
          record.ghost = element;
          inlay.items.tooltip.hide();
        }
        record.ghost.style.left = event.clientX - record.o.offsetWidth / 2 + "px";
        record.ghost.style.top = event.clientY - record.o.offsetHeight / 2 + "px";
      }
    },
    true,
  );
  let aa = (event, ac) => {
    if (!record || event.pointerId !== record.id) {
      return;
    }
    let { ghost, slot } = record;
    a9();
    if (!ghost) {
      return;
    }
    event.stopPropagation();
    let element = document.querySelector(".mk-frame.mdq-kham:not(.hidden) .mk-cs"),
      rect = element ? element.getBoundingClientRect() : null;
    if (
      ac &&
      rect &&
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    ) {
      inlay.items.menu.hide();
      inlay.inlay(slot);
    }
  };
  document.addEventListener("pointerup", (event) => aa(event, true), true);
  document.addEventListener("pointercancel", (event) => aa(event, false), true);
}
function buildAn3(equip) {
  let inlay = equip.inlay;
  ot(inlay);
  let record = { th: null, tl: null },
    aa = null;
  inlay.root.classList.add("mdq-an");
  inlay.root.style.display = "none";
  n(inlay, () => {
    if (!inlay.visible) {
      return;
    }
    let ac = NUMBERS.includes(inlay.itemId) ? "tl" : "th";
    if (!record[ac]) {
      record[ac] = ac === "tl" ? buildKham(equip) : buildKham2(equip);
    }
    if (aa && aa !== record[ac] && aa.win.mo) {
      aa.win.an();
    }
    aa = record[ac];
    if (!aa.win.mo) {
      aa.win.hien();
    }
    aa.ve();
  });
  let ab = inlay.close.bind(inlay);
  inlay.close = (...ac) => {
    ab(...ac);
    for (let ad of Object.values(record)) {
      if (ad) {
        ad.win.an();
      }
    }
  };
}
function buildKham2(equip) {
  let inlay = equip.inlay,
    items = equip.deps.items,
    win = getWin({
      tieuDe: getTextContent("#宝石镶嵌与取出"),
      x: 10,
      y: 166,
      w: 630,
      h: 395,
      tieuDeW: 385,
      ten: "mdq-kham",
      onDong: () => inlay.close(),
    });
  buildBang({ x: 30, y: 210, w: 590, h: 331, vao: win.el });
  d("mdq-sub", { x: 40, y: 270, w: 570, h: 186 }, "", win.el);
  getXem({ x: 50, y: 280, w: 550, h: 104, kieu: "toi", vao: win.el });
  let buildGiua = (af, y, ngoc) =>
    g(
      buildDoan(win.el, 30, y, 590, 25, "is-giua"),
      "<font color='" +
        LABELS.cam +
        "\x27>" +
        getTextContent(af, ["</font><font color='" + ngoc + "\x27>"]) +
        "</font>",
    );
  buildGiua("StoneOptionSmallPanel#宝石镶嵌", 216, "#74cfc2");
  buildGiua("StoneOptionSmallPanel#宝石取出", 241, LABELS.ngoc);
  let doan = buildDoan(win.el, 30, 396, 590, 50, "is-giua");
  doan.append(a0("div", "", getTextContent("#宝石镶嵌与取出不消耗任何费用")));
  let ad = a0("div", "", getTextContent("#成功率为100%"));
  ad.style.color = LABELS.xanh;
  doan.append(ad);
  let vao = a0("div", "mdq-nhom");
  win.el.append(vao);
  buildNut({
    kieu: "to",
    chu: "Đồng ý",
    x: 125,
    y: 466,
    w: 200,
    vao: win.el,
    onBam: () => inlay.close(),
  });
  buildNut({
    kieu: "to",
    chu: "Hủy Bỏ",
    x: 335,
    y: 466,
    w: 200,
    vao: win.el,
    onBam: () => inlay.close(),
  });
  return {
    win: win,
    ve: () => {
      let slot = items.store.slots.get(inlay.slot),
        gems = slot && slot.gems ? slot.gems : [],
        slots = Math.max(inlay.slots, gems.length, 0),
        ai = Math.min(80, slots > 0 ? 520 / slots : 80);
      vao.textContent = "";
      for (let index = 0; index < slots; index++) {
        let gem = gems[index],
          def = gem ? items.store.def(gem.id) : undefined,
          x = 325 - ((slots - 1) * ai + 60) / 2 + index * ai;
        buildXam({
          x: x,
          y: 302,
          vao: vao,
          lay: () => ({ def: def, inst: def ? { count: 1, quality: 1, bind: false } : null }),
          onBam: def
            ? () => {
                items.tooltip.hide();
                inlay.store.gemRemove(inlay.slot, inlay.itemId, index);
              }
            : undefined,
        }).ve();
      }
    },
  };
}
function buildChoTi(equip) {
  let topGem = equip.topGem,
    record = { co: false, zhenqi: 0, rate: 0, material: "" },
    aa = topGem.setCost.bind(topGem);
  topGem.setCost = (zhenqi, rate, material) => {
    record.co = true;
    record.zhenqi = zhenqi;
    record.rate = rate;
    record.material = material;
    aa(zhenqi, rate, material);
  };
  let ab = buildAn(topGem, () => buildTi(equip, record)),
    cho = buildCho({
      ten: "mdq-cho-ti",
      tam: "",
      vong: { x: 226.25, y: 287.25 },
      hop: { x: 137, y: 561 },
    });
  s(equip.deps.wait, cho, () => !!(ab.win() && ab.win().win.mo));
}
function buildTi(equip, record) {
  let topGem = equip.topGem,
    win = getWin({
      tieuDe: getTextContent("#顶级宝石合成"),
      x: 53,
      y: 77,
      w: 518,
      h: 592,
      tieuDeW: 342,
      ten: "mdq-ti",
      onDong: () => topGem.close(),
    });
  P(win.el, (ah, slot) => ah === "tui" && topGem.putFromBag(slot));
  d("mdq-bg mdq-bg-ti-thuan", { x: 71, y: 114, w: 482, h: 472 }, "", win.el);
  let doan = buildDoan(win.el, 83, 137, 454, 125, "is-giua is-trang");
  h(getTextContent("TopStonePanel#通过“纯净碧玺”可以将", ["#ffffff"]))
    .split("\x0a")
    .forEach((textContent, index) => {
      let aj = a0("div"),
        match = index === 0 ? /\[[^\]]*\]/.exec(textContent) : null;
      if (match) {
        aj.append(a0("span", "", textContent.slice(0, match.index)));
        let al = a0("span", "", match[0]);
        al.style.color = LABELS.xanh;
        aj.append(al, a0("span", "", textContent.slice(match.index + match[0].length)));
      } else {
        aj.textContent = textContent;
        if (index >= 2) {
          aj.style.color = LABELS.vang;
        }
      }
      doan.append(aj);
    });
  let buff = a1(a0("button", "mdq-nut-sub"), { x: 92, y: 301, w: 102, h: 35 });
  buff.type = "button";
  buildAn2(buff);
  buff.addEventListener("click", () => topGem.onPut());
  win.el.append(buff);
  buildNhan(win.el, "Ghép đá quý cấp cao", 263, 295, 228).style.color = LABELS.ngoc;
  let record2 = {
      stone: buildXam({
        x: 113,
        y: 351,
        vao: win.el,
        lay: () => buildGrey(topGem.stoneFace),
        onBam: () => topGem.onPut(),
      }),
      next: buildXam({ x: 113, y: 495, vao: win.el, lay: () => buildGrey(topGem.nextFace) }),
      jade: buildXam({ x: 347, y: 327, vao: win.el, lay: () => buildGrey(topGem.jadeFace) }),
    },
    list = [
      d(
        "mdq-dong",
        { x: 231, y: 415, w: 120, h: 27 },
        D(getTextContent("#本次合成需要真气：")),
        win.el,
      ),
      d(
        "mdq-dong",
        { x: 231, y: 447, w: 120, h: 27 },
        D(getTextContent("#本次合成成功几率：")),
        win.el,
      ),
      d(
        "mdq-dong",
        { x: 231, y: 479, w: 120, h: 27 },
        D(getTextContent("#本次合成需要：")),
        win.el,
      ),
    ],
    af = [415, 447, 479].map((y) => d("mdq-gia-tri", { x: 351, y: y, w: 172, h: 27 }, "", win.el));
  d(
    "mdq-ghi",
    { x: 217, y: 511, w: 320, h: 54 },
    h(getTextContent("TopStonePanel#每种尊七品宝石均已自带+100加成属性")),
    win.el,
  );
  buildNut({
    kieu: "to",
    chu: getTextContent("#开始合成"),
    x: 212,
    y: 594,
    w: 200,
    vao: win.el,
    onBam: () => topGem.onStart(),
  });
  let buildDo = () => {
    buff.textContent = topGem.putBtn.textContent;
    record2.stone.ve();
    record2.next.ve();
    record2.jade.ve();
    list.forEach((item) => item.classList.toggle("hidden", !record.co));
    af.forEach((item) => item.classList.toggle("hidden", !record.co));
    if (!record.co) {
      return;
    }
    let ah = equip.deps.zhenqi();
    af[0].textContent = getTextContent2(record.zhenqi);
    af[0].classList.toggle("is-do", ah >= 0 && ah < record.zhenqi);
    af[1].textContent = record.rate + "%";
    af[2].textContent = record.material;
    af[2].classList.add("is-vang");
    af[2].classList.toggle("is-do", equip.deps.items.store.countOf(PACKET.Jade) <= 0);
  };
  n(topGem, () => {
    if (win.mo) {
      buildDo();
    }
  });
  return { win: win, ve: buildDo };
}
export { gt as dung };
