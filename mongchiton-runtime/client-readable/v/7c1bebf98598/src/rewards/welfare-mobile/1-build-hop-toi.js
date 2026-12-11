import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  K as getInput,
  ba as getHead,
  p as k,
  q as l,
  r as buildChu,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  B as o,
  C as p,
  D as r,
  a as buildShopBuy,
  d as VIEW_3,
  e as VIEW_9,
  f as VIEW_10,
  g as VALUE_51,
  h as VIEW_60,
  i as VIEW_61,
  j as VIEW_62,
  k as VIEW_64,
  l as ID_9100000,
  m as E,
  n as DUA_TOP,
  o as STATE_1,
  p as STATE_2,
  q as VALUE_3,
  r as VALUE_4,
} from "../welfare-window.js";
import { k as MUA } from "../../shops/mall-labels.js";
import "../../shops/mall-packets.js";
import "../daily-window-frame.js";
import {
  b as buildLine,
  c as U,
  d as getColor,
  e as LABELS3,
} from "../../martial-arts/kungfu-pill.js";
import { u as VALUE_100 } from "../../ui-kit/activity-item-slot.js";
import "../../activities/activity-readers.js";
import "../../activities/activity-packets.js";
import { e as src4 } from "../welfare-art.js";
import {
  d as LABELS4,
  e as LABELS5,
  f as a8,
  g as a9,
  h as aa,
  i as hourText,
  j as ac,
  l as LABELS6,
  m as getTextContent,
  o as getTextContent2,
  p as getTextContent3,
} from "../reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import { a as ai, c as aj } from "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import { A as getHref, x as getSrc } from "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var Tt = -1;
var Et = -4;
var bt = {
  "gf-copper": getSrc("/art/program526/skin/ui.tse/ui.ico.money.copper.png"),
  "gf-tpoint": getSrc("/art/program526/skin/ui.tse/ui.ico.money.silver.png"),
  "gf-tpoint-locked": getSrc("/art/program526/skin/ui.tse/ui.ico.money.lijin.png"),
};
var LABELS = {
  code: "Giftcode",
  ask: "Nhập mã thẻ quà tặng",
  take: "Nhận thưởng",
  no: "Mã số:",
  list: "Danh sách sự kiện",
  claimed: "Đã nhận",
  rewardAct: "Phần thưởng hoạt động",
  contentAct: "Nội dung hoạt động",
  empty: "Hiện chưa có sự kiện nhận quà bằng mã.",
};
var x = 648;
function i(am, className, ap, numbers) {
  let ar = k(am, className, ap);
  if (numbers) {
    l(ar, numbers);
  }
  return ar;
}
function buildOTen(award, x, y, aq, tip, as = true) {
  if (aa(award)) {
    let head = getHead({
      x: x,
      y: y,
      co: aq,
      hinh: getHref("img/brand/m-qua-bi-an.webp"),
      so: "",
      khoa: false,
      nhan: "",
    });
    ai(head.el, ac);
    aj(head.el);
    return head.el;
  }
  let au = LABELS6[award.id],
    hinh = au ? bt[au] || "" : award.icon > 0 ? "" + src4 + award.icon + ".jpg" : "",
    aw = !as || !(award.count > 0) ? "" : au ? getTextContent(award.count) : award.count,
    head = getHead({
      x: x,
      y: y,
      co: aq,
      hinh: hinh,
      so: aw,
      khoa: !!award.bind,
      nhan: award.name,
    });
  if (award.id === Et || (!hinh && award.name)) {
    head.el.append(k("div", "mpl-o-ten", award.name));
  }
  if (tip && award.id !== Tt) {
    tip(head.el, award);
  }
  return head.el;
}
function emitGiftM(am) {
  let { bus } = am,
    hopToi = null;
  bus.emit("gift:m", { panel: (actions) => (hopToi = buildHopToi(actions)) });
  bus.on("gift:dots", (payload) => hopToi && payload && hopToi.setClaimable(payload.ids || []));
  return hopToi;
}
function buildHopToi(actions) {
  let win = null,
    itemId = 0,
    id = 0,
    func = 0,
    as = false,
    au = false,
    events = [],
    id2 = 0,
    set = null,
    contents = [],
    events2 = [],
    text = "",
    set2 = new Set(),
    map = new Map(),
    list = [],
    timer = 0,
    aF = null,
    now = 0,
    record = null,
    the = null;
  function aJ(b6 = false) {
    au = b6;
    aP(false);
    actions.list(1);
  }
  function aK() {
    let b6 = (b7) =>
      events.some((event) => E(event.id) === b7 && event.isNew) ||
      [...set2].some((id) => E(id) === b7);
    the.nodes[0].querySelector(".mpl-cham").classList.toggle("hidden", !b6(false));
    the.nodes[2].querySelector(".mpl-cham").classList.toggle("hidden", !b6(true));
  }
  function buildHopToi() {
    win = getWin({
      tieuDe: LABELS3["限时大奖兑换"],
      x: 76,
      y: 30,
      w: 1121,
      h: 686,
      tieuDeW: 385,
      onDong: onDong,
    });
    let vao = win.el,
      b7 = 34,
      hopToiElement = i("div", "mk-hop-toi mpl-hop", "", { x: 95, y: 96 + b7, w: 210, h: 570 }),
      dauElement = i("div", "mpl-dau", "", { x: 95, y: 104 + b7, w: 210, h: 33 });
    dauElement.append(buildChu(LABELS.list, "the-chon"));
    let hopToiElement2 = i("div", "mk-hop-toi mpl-hop mpl-hop-noi", "", {
      x: 315,
      y: 96 + b7,
      w: 862,
      h: 570,
    });
    vao.append(hopToiElement, dauElement, hopToiElement2);
    let cuon = getCuon({ x: 105, y: 146 + b7, w: 219, h: 512, vao: vao });
    cuon.el.classList.add("mpl-an-thanh");
    let cuon2 = getCuon({ x: 335, y: 106 + b7, w: 832, h: 552, vao: vao });
    cuon2.el.classList.add("mpl-cot");
    the = getThe({
      ds: [LABELS3["限时大奖兑换"], LABELS.code, DUA_TOP],
      x: 105,
      y: 76,
      vao: vao,
      onChon: (bm) => (bm === 1 ? aW() : aJ(bm === 2)),
    });
    [0, 2].forEach((item) => the.nodes[item].append(i("i", "mpl-cham hidden")));
    the.hien(2, false);
    let gcElement = i("div", "mpl-gc hidden", "", { x: 0, y: 0, w: 0, h: 0 }),
      cuon3 = getCuon({ x: 105, y: 146 + b7, w: 199, h: 512, vao: gcElement }),
      cuon4 = getCuon({ x: 335, y: 190 + b7, w: 832, h: 468, vao: gcElement });
    cuon4.el.classList.add("mpl-gc-noi");
    let gcKeElement = i("div", "mpl-gc-ke", "", { x: 330, y: 181 + b7, w: 832, h: 1 }),
      code = i("div", "mpl-code hidden", "", { x: 0, y: 0, w: 0, h: 0 }),
      tElement = i("div", "mpl-t mpl-vang", LABELS.no, { x: 335, y: 125 + b7, w: 90, h: 27 });
    tElement.style.textAlign = "right";
    let input = getInput({
      x: 435,
      y: 113 + b7,
      w: 470,
      h: 50,
      goiY: LABELS.ask,
      toiDa: VALUE_100,
      onXong: () => buildDaNhan(),
      khe: { x: 20 },
    });
    input.input.addEventListener("keydown", (event) => event.stopPropagation());
    let nut = buildNut({
      chu: LABELS.take,
      kieu: "vang",
      x: 925,
      y: 106 + b7,
      w: 200,
      h: 65,
      onBam: () => buildDaNhan(),
      khe: { x: 20 },
    });
    code.append(tElement, input.el, nut, gcKeElement);
    gcElement.append(code);
    vao.append(gcElement);
    function buildDaNhan() {
      if (id2 > 0 && !record.code.classList.contains("mpl-da-nhan")) {
        actions.redeem(
          String(input.input.value || "")
            .trim()
            .slice(0, VALUE_100),
          id2,
        );
      }
    }
    record = {
      list: cuon,
      giua: cuon2,
      gc: gcElement,
      listCode: cuon3,
      noi: cuon4,
      code: code,
      nhap: input,
      nut: nut,
    };
  }
  function onDong() {
    itemId = 0;
    id = 0;
    aN();
  }
  function aN() {
    clearInterval(timer);
    timer = 0;
    list = [];
  }
  function aO() {
    if (!timer && list.length > 0 && win && win.mo) {
      timer = setInterval(() => list.forEach((item) => item()), 1000);
    }
  }
  function aP(b6) {
    as = b6;
    the.datChon(b6 ? 1 : au ? 2 : 0);
    [record.list.el, record.giua.el].forEach((item) => item.classList.toggle("hidden", b6));
    record.gc.classList.toggle("hidden", !b6);
    record.code.classList.add("hidden");
    buildDong();
  }
  let aQ = () => (as ? record.listCode : record.list);
  function buildDong() {
    record.list.noi.textContent = "";
    record.listCode.noi.textContent = "";
    let noi = aQ().noi;
    map.clear();
    let buildDong = (id, b9, color, fresh, bc, claimed = false) => {
      let be = i("div", as ? "mpl-dong mpl-dong--gc" : "mpl-dong");
      be.dataset.vlTap = "1";
      let tElement = i("div", "mpl-t mpl-dong-ten", b9);
      tElement.style.color = color;
      let gio = i("div", "mpl-dong-gio hidden");
      gio.append(i("i", "mpl-gio"), i("span", "mpl-dong-so"));
      let cham = i("i", "mpl-cham hidden");
      be.append(tElement, gio, cham);
      if (claimed) {
        be.append(i("i", "mpl-tick", LABELS5.tick));
      }
      let record = { el: be, cham: cham, gio: gio, fresh: fresh };
      be.addEventListener("click", () => {
        record.fresh = false;
        let event = events.find((event) => event.id === id);
        if (event) {
          event.isNew = false;
        }
        aS(id);
        aK();
        bc();
      });
      map.set(id, record);
      noi.append(be);
      aS(id);
    };
    if (as) {
      contents.forEach((content) => {
        let color = getColor(content.text);
        buildDong(
          "c" + content.code.id,
          U(content.text),
          color === "#ffffff" ? "" : color,
          false,
          () => {
            buildDaNhan(content.code.id);
            actions.info(ID_9100000);
          },
          content.code.claimed,
        );
      });
    } else {
      events2.forEach((event) => {
        let color = getColor(event.name);
        buildDong(event.id, U(event.name), color === "#ffffff" ? "" : color, event.isNew, () =>
          aV(event.id),
        );
      });
    }
    aQ().capNhat();
    buildChon();
  }
  function aS(id) {
    let b7 = map.get(id);
    if (b7) {
      b7.cham.classList.toggle("hidden", !(b7.fresh || set2.has(id)));
    }
  }
  function buildChon() {
    let itemId2 = as ? "c" + id2 : itemId;
    for (let [first, second] of map) {
      second.el.classList.toggle("is-chon", first === itemId2);
      second.gio.classList.add("hidden");
    }
  }
  function aU() {
    let b6 = map.get(itemId);
    if (!b6 || !aF || as) {
      return;
    }
    let b7 = aF.now + Math.floor((performance.now() - now) / 1000),
      b8 = aF.start > b7 ? aF.start - b7 : aF.end > b7 ? aF.end - b7 : 0;
    b6.gio.classList.toggle("hidden", b8 <= 0);
    b6.gio.lastChild.textContent = getTextContent2(b8);
  }
  function aV(id) {
    itemId = id;
    aF = null;
    actions.info(id);
    buildChon();
  }
  function aW() {
    if (!as) {
      aP(true);
    }
    aN();
    record.noi.noi.textContent = "";
    record.noi.capNhat();
    aV(ID_9100000);
  }
  function aX(contents2) {
    contents = contents2.filter((content) => content.view === VIEW_64 && content.code);
    let content =
      set && contents.find((content) => content.code.claimed && !set.has(content.code.id));
    set = null;
    if (content) {
      id2 = content.code.id;
    }
    if (!contents.some((content) => content.code.id === id2)) {
      id2 = contents.length > 0 ? contents[0].code.id : 0;
    }
    buildDong();
    buildDaNhan(id2);
    aY("c" + id2);
  }
  function aY(b6) {
    let b7 = map.get(b6),
      b8 = aQ().vs;
    if (b7) {
      let b9 = b7.el.offsetTop + b7.el.offsetHeight,
        clientHeight = b8.viewport.clientHeight || 0;
      if (b9 > clientHeight) {
        b8.setOffset(b9 - clientHeight + 5);
      }
    }
  }
  function buildDaNhan(id) {
    id2 = id;
    aN();
    let content = contents.find((content) => content.code.id === id);
    record.code.classList.toggle("hidden", !content);
    let disabled = !!(content && content.code.claimed);
    record.code.classList.toggle("mpl-da-nhan", disabled);
    record.nhap.input.disabled = disabled;
    record.noi.noi.textContent = "";
    record.noi.noi.append(
      content ? buildMa(content) : i("div", "mpl-tt mpl-gc-trong", LABELS.empty),
    );
    record.noi.capNhat();
    buildChon();
    aO();
  }
  function buildHopToi2(content) {
    let hopToiElement = i("div", "mk-hop-toi mpl-muc"),
      line = buildLine(i("div", "mpl-muc-dau"), content.text);
    hopToiElement.append(line);
    let mucThanElement = i("div", "mpl-muc-than"),
      ba = (id) => actions.claim(itemId, id, content.order);
    if (content.view === VIEW_3 || content.view === VIEW_62) {
      let luoiElement = i("div", "mpl-luoi");
      content.awards.forEach((award) =>
        luoiElement.append(buildOTen(award, 0, 0, 60, actions.tip)),
      );
      mucThanElement.append(luoiElement);
      if (content.view === VIEW_3 && content.awards.length > 0) {
        let bc = o(content);
        if (bc.note) {
          hopToiElement.append(i("div", "mpl-t mpl-npc-note", bc.note));
        }
        mucThanElement.append(
          buildNut({
            chu: bc.btn,
            kieu: "nho-vang",
            x: x,
            y: 0,
            w: 135,
            h: 40,
            tat: bc.off,
            onBam: () => ba(content.view),
          }),
        );
      }
      if (content.shop > 0) {
        let tElement = i("div", "mpl-t mpl-npc-note");
        tElement.hidden = true;
        hopToiElement.append(tElement);
        mucThanElement.append(
          buildShopBuy(
            actions,
            content,
            aF || undefined,
            (onBam) =>
              buildNut({ chu: MUA, kieu: "nho-vang", x: x, y: 0, w: 135, h: 40, onBam: onBam }),
            tElement,
          ),
        );
      }
    } else {
      if (content.view === VIEW_9) {
        content.awards.forEach((award) => {
          let chonElement = i("div", "mpl-chon");
          chonElement.append(
            buildOTen(award, 0, 0, 60, actions.tip, false),
            i("div", "mpl-t mpl-chon-ten", award.name, { x: 70, y: 16, w: x - 80 }),
            buildNut({
              chu: content.btn,
              kieu: "nho-vang",
              x: x,
              y: 10,
              w: 135,
              h: 40,
              onBam: () => ba(award.id),
            }),
          );
          mucThanElement.append(chonElement);
        });
      } else {
        if (content.view === VIEW_10) {
          let award = content.awards[0],
            luoiElement = i("div", "mpl-luoi");
          if (award) {
            luoiElement.append(buildOTen(award, 0, 0, 60, actions.tip, false));
          }
          mucThanElement.append(
            luoiElement,
            buildNut({
              chu: content.btn,
              kieu: "nho-vang",
              x: x,
              y: 0,
              w: 135,
              h: 40,
              onBam: () => award && actions.quote(itemId, award.id),
            }),
          );
        } else {
          if (content.view === VIEW_60 && content.race) {
            mucThanElement.append(buildDua(content.race));
          } else {
            if (content.view === VIEW_61 && content.table) {
              mucThanElement.append(buildBxh(content.table));
            }
          }
        }
      }
    }
    if (mucThanElement.childNodes.length > 0) {
      hopToiElement.append(mucThanElement);
    }
    return hopToiElement;
  }
  function buildDua(race) {
    let duaElement = i("div", "mpl-dua"),
      duaDongElement = i("div", "mpl-dua-dong"),
      b9 = race.rank > 0 ? "Hạng của đại hiệp: " + race.rank : "Đại hiệp chưa có tên trên bảng";
    if (race.has) {
      b9 += "  ·  " + race.column + ":\x20" + r(race.value);
    }
    duaElement.append(
      duaDongElement,
      i("div", "mpl-dua-dong", b9),
      i("div", "mpl-dua-dong mpl-ngoc", race.note),
    );
    let now = Date.now(),
      bb = () => {
        let bc = race.now + Math.floor((Date.now() - now) / 1000),
          bd = {
            [STATE_1]: () =>
              race.start > bc
                ? "Bắt đầu sau: " + p(race.start - bc)
                : "Cuộc đua đã bắt đầu: mở lại thẻ để xem bảng.",
            [STATE_2]: () =>
              race.end > bc
                ? "Thời gian còn lại: " + p(race.end - bc)
                : "Đã tới giờ chốt: mở lại thẻ để xem bảng đã chốt.",
            [VALUE_3]: () => "Đang chốt bảng, gửi thư quà...",
            [VALUE_4]: () => "Đã chốt bảng",
          }[race.state];
        duaDongElement.textContent = bd ? bd() : "";
      };
    bb();
    if (race.state === STATE_1 || race.state === STATE_2) {
      list.push(bb);
    }
    return duaElement;
  }
  function buildBxh(table) {
    let bxhElement = i("div", "mpl-bxh"),
      buildBxhDong = (b9, ba, column, bc) => {
        let bd = i("div", "mpl-bxh-dong " + (bc || ""));
        bd.append(
          i("span", "mpl-bxh-hang", b9),
          i("span", "mpl-bxh-ten", ba),
          i("span", "mpl-bxh-so", column),
        );
        return bd;
      };
    bxhElement.append(buildBxhDong("Hạng", "Nhân vật", table.column, "is-dau"));
    table.rows.forEach((row) => {
      let ba = String(row.name),
        bb = ba.charAt(0) === "[" && ba.indexOf("]") !== -1 ? ba.split("]")[1] : ba;
      bxhElement.append(
        buildBxhDong(
          String(row.rank),
          bb,
          r(row.value),
          row.rank === 1 ? "is-top1" : row.rank <= 3 ? "is-top3" : "",
        ),
      );
    });
    if (table.footer) {
      bxhElement.append(i("div", "mpl-dua-dong mpl-ngoc", table.footer));
    }
    return bxhElement;
  }
  function buildMaShow(showCode) {
    let maShowElement = i("div", "mpl-ma-show"),
      onBam = () => {
        record.nhap.input.value = showCode;
        record.nut.classList.remove("gf-sang");
        record.nut.offsetWidth;
        record.nut.classList.add("gf-sang");
      },
      neo = i("span", "mpl-ma-show-val", showCode);
    neo.dataset.vlTap = "1";
    getBuff(neo, 9999, 46);
    neo.addEventListener("click", onBam);
    maShowElement.append(
      i("span", "mpl-ma-show-nhan", LABELS4.label),
      neo,
      buildNut({
        chu: LABELS4.fill,
        kieu: "nho-vang",
        w: 150,
        h: 50,
        onBam: onBam,
        khe: { x: 12 },
      }),
    );
    if (navigator.clipboard && window.isSecureContext) {
      maShowElement.append(
        buildNut({
          chu: LABELS4.copy,
          kieu: "nho-vang",
          w: 150,
          h: 50,
          khe: { x: 12 },
          onBam: () =>
            navigator.clipboard
              .writeText(showCode)
              .catch(() => null)
              .then(onBam),
        }),
      );
    }
    return maShowElement;
  }
  function buildMa(content) {
    let code = content.code,
      maElement = i("div", "mpl-ma");
    maElement.append(i("div", "mpl-ma-ten", U(content.text)), i("div", "mpl-ma-ke"));
    if (code.showCode) {
      maElement.append(buildMaShow(code.showCode));
    }
    let buildMaDong = (bd, hourText) => maElement.append(i("div", "mpl-ma-dong " + bd, hourText)),
      buildMaPt = (contentAct) => {
        let maPtElement = i("div", "mpl-ma-pt");
        maPtElement.append(i("span", "mpl-ma-pt-chu mpl-nhan-gon", contentAct));
        maElement.append(maPtElement);
      };
    if (code.claimed) {
      let maDongElement = i("div", "mpl-ma-dong mpl-da-nhan-dong");
      maDongElement.append(
        i("span", "mpl-da-nhan-dau", LABELS5.stamp),
        i("span", "mpl-xanh", a8(code.claimedAt) || LABELS5.note),
      );
      maElement.append(maDongElement);
    }
    if (code.end > 0 || code.start > code.now) {
      let maDongElement = i("div", "mpl-ma-dong mpl-ngoc"),
        now = performance.now(),
        bg = () =>
          (maDongElement.textContent = getTextContent3(
            code,
            code.now + Math.floor((performance.now() - now) / 1000),
          ));
      bg();
      if (Math.max(code.start, code.end) > code.now) {
        list.push(bg);
      }
      maElement.append(maDongElement);
    }
    buildMaDong("mpl-ngoc", code.timeText);
    let bb = a9(code);
    if (bb) {
      buildMaPt(LABELS.contentAct);
      maElement.append(buildLine(i("div", "mpl-ma-nd"), "<HTML><BODY>" + bb + "</BODY></HTML>"));
    }
    buildMaPt(LABELS.rewardAct);
    if (content.awards.some(aa)) {
      buildMaDong("mpl-che-qua", hourText);
    }
    let maLuoiElement = i("div", "mpl-ma-luoi");
    content.awards.forEach((award) => {
      let maQuaElement = i("div", "mpl-ma-qua");
      maQuaElement.append(
        buildOTen(award, 0, 0, 84, actions.tip, true),
        i("div", "mpl-ma-qua-ten", award.name),
      );
      maLuoiElement.append(maQuaElement);
    });
    maElement.append(maLuoiElement);
    if (code.hourText) {
      buildMaDong("mpl-ma-han", code.hourText);
    }
    return maElement;
  }
  function buildTt(id, contents, span) {
    aN();
    aF = span || null;
    now = performance.now();
    let lines = [];
    if (aF) {
      let ttElement = i("div", "mpl-tt mpl-tt-dem"),
        code = aF,
        bd = () => {
          ttElement.textContent = getTextContent3(
            code,
            code.now + Math.floor((performance.now() - now) / 1000),
          );
          aU();
        };
      bd();
      list.push(bd);
      lines.push(ttElement);
    }
    let line = null;
    for (let content of contents) {
      if (
        content.view === VALUE_51 ||
        (content.view === VIEW_9 && content.awards.length === 0) ||
        (content.view === VIEW_3 && content.awards.length === 0 && !content.btn)
      ) {
        lines.push(buildLine(i("div", "mpl-tt"), content.text));
      } else {
        lines.push(buildHopToi2(content));
        if (func && content.npc && content.npc.func === func) {
          line = lines[lines.length - 1];
        }
      }
    }
    if (text) {
      lines.push(i("div", "mpl-tt", text));
    }
    record.giua.noi.textContent = "";
    record.giua.noi.append(...lines);
    record.giua.capNhat();
    if (id > 0) {
      func = 0;
      if (line) {
        record.giua.vs.setOffset(line.offsetTop);
      }
    }
    buildChon();
    aU();
    aO();
  }
  return {
    get visible() {
      return !!win && win.mo;
    },
    open(id2 = 0) {
      if (!win) {
        buildHopToi();
      }
      let b7 = id2 === ID_9100000;
      id = id2 > 0 && !b7 ? id2 : 0;
      if (!b7) {
        au = E(id2);
      }
      let b8 = win.mo;
      win.hien();
      if (b7) {
        actions.list(1);
        aW();
      } else {
        if (b8 && id > 0 && events2.some((event) => event.id === id)) {
          let id2 = id;
          id = 0;
          aP(false);
          aV(id2);
        } else {
          aP(false);
          actions.list(1);
        }
      }
    },
    setList(list) {
      if (!win || !win.mo) {
        return;
      }
      events = list.events;
      let events3 = list.events.filter((event) => E(event.id));
      the.hien(2, events3.length > 0);
      if (au && events3.length === 0) {
        au = false;
        if (!as) {
          the.datChon(0);
        }
      }
      events2 = au ? events3 : list.events.filter((event) => !E(event.id));
      aK();
      text = list.tab === 1 ? U(list.desc) : "";
      buildDong();
      if (as) {
        return;
      }
      buildTt(0, []);
      if (events2.length === 0) {
        id = 0;
        itemId = 0;
        return;
      }
      let id2 = events2[0].id;
      if (id > 0 && events2.some((event) => event.id === id)) {
        id2 = id;
      }
      id = 0;
      aV(id2);
    },
    setInfo(info) {
      if (!(!win || !win.mo || info.id !== itemId)) {
        if (as && info.id === ID_9100000) {
          aX(info.contents);
          return;
        }
        buildTt(info.id, info.contents, info.span);
      }
    },
    focusNpc(func2) {
      func = func2;
    },
    setClaimable(claimable) {
      set2 = new Set(claimable);
      for (let key of map.keys()) {
        aS(key);
      }
      if (the) {
        aK();
      }
    },
    codeDone() {
      if (win && win.mo && as) {
        record.nhap.datGiaTri("");
        set = new Set(
          contents.filter((content) => content.code.claimed).map((content) => content.code.id),
        );
        actions.info(ID_9100000);
      }
    },
    close() {
      if (win) {
        win.an();
        onDong();
      }
    },
  };
}
export { emitGiftM };
