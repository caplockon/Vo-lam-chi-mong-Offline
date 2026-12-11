import {
  A as getWin,
  C as buildBang,
  D as getXem,
  E as buildMuc,
  F as buildNut,
  ba as getHead,
  ea as getArea,
  p as m,
  q as n,
} from "../ui-kit/mobile-window.js";
import { e as VALUE_8, g as NUMBERS, p as r, q as s, r as LABELS2, s as u } from "./mailbox.js";
import "../items/item-store.js";
import { a as LABELS3 } from "../items/item-descriptions.js";
import { B as w } from "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import { a as x } from "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { i as y } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = { ds: "Danh sách thư", noiDung: "Nội dung thư" };
function _(win, A, buildNhan) {
  let C = win[A].bind(win);
  win[A] = (...D) => {
    let E = C(...D);
    buildNhan();
    return E;
  };
}
var buildT = (z, A, numbers) => n(m("div", "mth-t " + z, A), numbers);
function buildNoi(vao, A, B, C) {
  let area = getArea({ x: 6, y: 6, w: A - 12, h: B - 12, veDong: () => {}, vao: vao });
  area.el.classList.add(C);
  let noi = m("div", "mth-noi");
  area.vs.content.append(noi);
  return {
    ds: area,
    noi: noi,
    datCao(F) {
      n(vao, { h: F + 2 });
      n(area.el, { h: F - 12 });
      n(area.el.firstChild, { h: F - 12 });
    },
    capNhat(F = false) {
      area.vs.update(noi.offsetHeight || 0, F);
    },
  };
}
function buildDong(A) {
  let record = {};
  A.bus.emit("mail:m-noi", record);
  let { win, store } = record;
  if (!win) {
    return;
  }
  A.addStyle("css/m/thu.css");
  let win2 = getWin({
      tieuDe: LABELS2.title,
      x: 150,
      y: 50,
      w: 980,
      h: 640,
      tieuDeW: 327,
      ten: "mth",
      onDong: () => win.setOpen(false),
    }),
    vao = win2.el;
  buildMuc({ chu: LABELS.ds, x: 175, y: 106, w: 400, vao: vao });
  let vao2 = buildBang({ x: 175, y: 140, w: 400, h: 374, vao: vao }),
    area = getArea({
      x: 6,
      y: 6,
      w: 388,
      h: 362,
      dongCao: 80,
      khe: 6,
      vao: vao2,
      veDong: (aI, aJ, vao) => {
        vao.dataset.id = String(aI.id);
        let aL = (aI.flags & NUMBERS.Gift) !== 0,
          aM = (aI.flags & NUMBERS.Claimed) !== 0,
          aN = (aI.flags & NUMBERS.Read) !== 0,
          aO = (aI.flags & NUMBERS.Pinned) !== 0;
        vao.classList.add("mth-dong");
        vao.classList.toggle("is-pin", aO);
        vao.classList.toggle("is-read", aN);
        vao.classList.toggle("is-unread", !aN);
        vao.classList.toggle("is-gift", aL && !aM);
        let aP = n(m("span", "mk-tick mth-tick" + (store.ticked.has(aI.id) ? " is-bat" : "")), {
          x: 0,
          y: 0,
          w: 66,
          h: 80,
        });
        aP.setAttribute("role", "checkbox");
        aP.setAttribute("aria-checked", String(store.ticked.has(aI.id)));
        aP.setAttribute("aria-label", LABELS2.tick);
        aP.dataset.vlTap = "1";
        aP.append(m("span", "mk-tick-o"));
        aP.addEventListener("click", (event) => {
          event.stopPropagation();
          store.setTick(aI.id, !store.ticked.has(aI.id));
        });
        vao.append(aP);
        let head = getHead({ x: 66, y: 16, co: 48, vao: vao }),
          hinh = win.iconOf(aI.item);
        head.datDo({ hinh: hinh });
        head.el.classList.add(
          "mth-icon",
          hinh ? "is-do" : aL && !aM ? "is-qua" : aN ? "is-da-doc" : "is-chua-doc",
        );
        vao.append(
          buildT("mth-title", aI.title, { x: 118, y: 8, w: aL || aO ? 152 : 232, h: 30 }),
          buildT(
            "mth-mark" + (aM ? " is-claimed" : "") + (aO ? " is-pin" : ""),
            aO ? LABELS2.pinned : aL ? (aM ? LABELS2.claimed : LABELS2.hasGift) : "",
            { x: 274, y: 10, w: 76, h: 26 },
          ),
          buildT("mth-from", aI.from, { x: 118, y: 44, w: 118, h: 27 }),
          buildT("mth-time", r(aI.at), { x: 236, y: 46, w: 114, h: 24 }),
        );
      },
      onChon: (aI) => win.pick(aI.id),
    }),
    trongElement = buildT("mth-trong", "", { x: 175, y: 316, w: 371, h: 27 }),
    khe = { x: 10, y: 16 },
    nut = buildNut({
      chu: "Trước",
      kieu: "to",
      x: 175,
      y: 528,
      w: 110,
      h: 65,
      khe: khe,
      vao: vao,
      onBam: () => win.setPage(store.page - 1),
    }),
    trangElement = buildT("mth-trang", "1/1", { x: 290, y: 547, w: 70, h: 27 }),
    nut2 = buildNut({
      chu: "Sau",
      kieu: "to",
      x: 365,
      y: 528,
      w: 110,
      h: 65,
      khe: khe,
      vao: vao,
      onBam: () => win.setPage(store.page + 1),
    }),
    demElement = buildT("mth-dem", "", { x: 478, y: 547, w: 97, h: 27 }),
    goiYElement = buildT("mth-goi-y", LABELS2.pick, { x: 595, y: 330, w: 510, h: 27 }),
    vao3 = n(m("div", "mth-pane"), { x: 0, y: 0, w: 980, h: 640 });
  getXem({ x: 595, y: 106, w: 510, h: 104, kieu: "toi", vao: vao3 });
  let dTitleElement = buildT("mth-d-title", "", { x: 615, y: 116, w: 470, h: 32 }),
    dFromElement = buildT("mth-d-from", "", { x: 615, y: 150, w: 470, h: 27 }),
    dTimeElement = buildT("mth-d-time", "", { x: 615, y: 178, w: 470, h: 24 }),
    muc = buildMuc({ chu: LABELS.noiDung, x: 595, y: 216, w: 510, vao: vao3 }),
    vao4 = buildBang({ x: 595, y: 248, w: 510, h: 150, vao: vao3 }),
    noi = buildNoi(vao4, 510, 150, "mth-than"),
    dBody = m("div", "mth-body");
  noi.noi.append(dBody);
  let muc2 = buildMuc({ chu: LABELS2.gift, x: 595, y: 404, w: 510, vao: vao3 }),
    vao5 = buildBang({ x: 595, y: 436, w: 510, h: 164, vao: vao3 }),
    noi2 = buildNoi(vao5, 510, 164, "mth-qua"),
    luoiElement = m("div", "mth-luoi"),
    list = [];
  for (let index = 0; index < VALUE_8; index++) {
    let node = m("div", "mth-mon"),
      head = getHead({ x: 4, y: 4, co: 64, khe: 18, vao: node }),
      ten = m("div", "mth-mon-ten"),
      monSoElement = m("div", "mth-mon-so");
    node.append(ten, monSoElement);
    let record = { node: node, item: null, o: head, cell: node, ten: ten, so: monSoElement };
    win.attachTip(record);
    x(node);
    node.addEventListener("click", () => win.claimSlot(index));
    list.push(record);
    luoiElement.append(node);
  }
  let tienElement = m("div", "mth-tien"),
    record2 = {};
  for (let key of Object.keys(win.moneyChips)) {
    let aP = m("span", "mth-chip mth-chip-" + key),
      aQ = key === "exp" || key === "zhenqi";
    aP.append(m("span", "mth-chip-hinh", aQ ? LABELS2[key] : ""), m("span", "mth-chip-so"));
    if (!aQ) {
      aP.setAttribute("aria-label", LABELS2[key]);
    }
    tienElement.append(aP);
    record2[key] = aP;
  }
  noi2.noi.append(luoiElement, tienElement);
  vao3.append(dTitleElement, dFromElement, dTimeElement);
  vao.append(goiYElement, vao3);
  let khe2 = { x: 10, y: 16 },
    au = (aR, chu, kieu, onBam) =>
      buildNut({
        chu: chu,
        kieu: kieu,
        x: 175 + aR * 157,
        y: 610,
        w: 146,
        h: 65,
        khe: khe2,
        vao: vao,
        onBam: onBam,
      }),
    av = au(0, LABELS2.claimAll, "to", () => store.claimAll()),
    aw = au(1, LABELS2.removeRead, "to", () => store.removeRead()),
    ax = au(2, LABELS2.readAll, "to", () => store.readAll()),
    ay = au(3, LABELS2.tickAll, "to", () => win.tickAll()),
    az = au(4, LABELS2.claim, "vang", () => win.claim()),
    aA = au(5, LABELS2.remove, "to", () => win.remove());
  for (let aR of [av, aw, ax, ay, az, aA]) {
    aR.classList.add("mth-nut");
  }
  vao.append(trongElement, trangElement, demElement);
  let joined = "",
    page = 0,
    body = null,
    text = "",
    buildNhan = () => {
      if (!win2.mo) {
        return;
      }
      let rows = store.rows,
        joined2 = rows
          .map(
            (row) =>
              row.id +
              ":" +
              row.flags +
              ":" +
              row.item +
              ":" +
              row.at +
              ":" +
              row.from +
              ":" +
              row.title +
              ":" +
              win.iconOf(row.item) +
              ":" +
              store.ticked.has(row.id),
          )
          .join("|");
      if (joined2 !== joined) {
        joined = joined2;
        area.datDs(rows, page === store.page);
      }
      if (page !== store.page) {
        page = store.page;
        area.vs.setOffset(0);
      }
      area.datChon(rows.findIndex((row) => row.id === win.picked));
      trongElement.textContent = win.empty.textContent;
      trongElement.classList.toggle("hidden", win.empty.classList.contains("hidden"));
      trangElement.textContent = win.pageText.textContent;
      demElement.textContent = win.countText.textContent;
      nut.datTat(win.prevBtn.disabled);
      nut2.datTat(win.nextBtn.disabled);
      av.datTat(win.claimAllBtn.disabled);
      aw.datTat(win.removeReadBtn.disabled);
      ax.datTat(win.readAllBtn.disabled);
      ay.datTat(win.tickAllBtn.disabled);
      ay.datChu(win.tickAllBtn.textContent);
      az.datTat(win.claimBtn.disabled);
      aA.datTat(win.removeBtn.disabled);
      let detail = win.picked ? store.details.get(win.picked) : null;
      goiYElement.textContent = win.hint.textContent;
      goiYElement.classList.toggle("hidden", !!detail);
      vao3.classList.toggle("hidden", !detail);
      if (!detail) {
        return;
      }
      dTitleElement.textContent = detail.title;
      dFromElement.replaceChildren(
        m("span", "mth-nhan", LABELS2.from),
        m("span", "mth-ten-gui", detail.from),
      );
      let aV = detail.exp - win.nowSec();
      dTimeElement.replaceChildren(
        m("span", "mth-gio", r(detail.at)),
        m("span", "mth-cach", "  ·  "),
        m("span", "mth-han" + (aV < 86400 ? " is-gap" : ""), s(aV)),
      );
      let aW = (detail.flags & NUMBERS.Gift) !== 0;
      muc2.el.classList.toggle("hidden", !aW);
      vao5.classList.toggle("hidden", !aW);
      let aX = aW ? 150 : 352,
        aY = vao4.offsetHeight !== aX + 2;
      if (aY) {
        noi.datCao(aX);
      }
      if (body !== detail.body || aY) {
        let b1 = body !== detail.body;
        body = detail.body;
        u(dBody, detail.body);
        noi.capNhat(!b1);
      }
      if (!aW) {
        return;
      }
      let joined3 = win.slots.map((slot) => slot.node.classList.contains("is-got")).join("");
      list.forEach((item, index) => {
        let item2 = detail.items[index] || null;
        item.item = item2;
        item.cell.classList.toggle("hidden", !item2);
        if (!item2) {
          return;
        }
        let def = win.defOf(item2.id),
          inst = item2.inst,
          quality = inst ? (inst.quality > 1 ? inst.quality : (def && def.quality) || 1) : 1,
          tat = win.slots[index].node.classList.contains("is-got");
        item.o.datDo({
          hinh: def ? win.iconOf(item2.id) : "",
          so: item2.count,
          pc: inst && inst.quality >= 2 ? inst.quality : "",
          khoa: !!item2.bind,
          tat: tat,
          hetHan: w(inst),
          nhan: def ? def.name : String(item2.id),
        });
        item.cell.classList.toggle("is-got", tat);
        item.ten.textContent = def ? def.name : String(item2.id);
        item.ten.style.color = LABELS3[quality] || LABELS3[1];
        item.so.textContent = "x" + item2.count;
      });
      for (let [key, entry] of Object.entries(record2)) {
        let moneyChip = win.moneyChips[key];
        entry.classList.toggle("hidden", moneyChip.node.classList.contains("hidden"));
        entry.classList.toggle("is-got", moneyChip.node.classList.contains("is-got"));
        entry.lastChild.textContent = moneyChip.value.textContent;
      }
      let b0 = detail.id + ":" + detail.items.length + ":" + joined3;
      if (b0 !== text) {
        let flag = !text.startsWith(detail.id + ":");
        text = b0;
        noi2.capNhat(!flag);
      }
    };
  _(win, "renderButtons", buildNhan);
  let buildAn = () => {
    win.win.classList.toggle("mth-an", win.open);
    if (win.open && !win2.mo) {
      win2.hien();
      joined = "";
      body = null;
      text = "";
      buildNhan();
    } else {
      if (!win.open && win2.mo) {
        win2.an();
      }
    }
  };
  new MutationObserver(buildAn).observe(win.win, { attributes: true, attributeFilter: ["class"] });
  let buildNhan2 = () => {
    if (win2.mo) {
      y(win2.el);
    }
  };
  _(win, "setOpen", buildNhan2);
  _(win, "toggle", buildNhan2);
  buildAn();
}
export { buildDong as dung };
