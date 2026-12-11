import {
  A as getWin,
  C as buildBang,
  D as getXem,
  F as buildNut,
  I as buildDien,
  J as getTextContent,
  L as getLuckSo,
  ba as getHead,
  ea as getArea,
  p as n,
  q as o,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { e as VALUE_5, f as getColor, i as LABELS2 } from "./trade-window.js";
import { a as LABELS3 } from "../character/character-window.js";
import "../character/other-attributes.js";
import "../character/formula-details.js";
import "../items/bag-window.js";
import "../ui-kit/cross-server-mask.js";
import "../ui-kit/stat-bar.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "../character/attribute-details.js";
import "../rendering/canvas-image.js";
import "../ui-kit/window-bands.js";
import "../guild/guild-art.js";
import { a as LABELS4 } from "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import "../ui-kit/text-fit.js";
import "../items/item-store.js";
import { a as LABELS5 } from "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var we = "/art/program526/skin/ui.tse/ui.ico.money.copper.png",
  xe = "/art/program526/skin/ui.tse/ui.ico.money.silver.png",
  DANH_SACH_THU_CUOI = "Danh sách thú cưỡi",
  NHAN_CHON = "Nhấn chọn",
  TRONG = "Trống",
  HAY_CHON_VAT_PHAM = "Hãy chọn vật phẩm",
  THONG_TIN = "Thông tin",
  VALUE_10 = 10,
  VALUE_228 = 228,
  thuocElement = null;
function buildThuoc(textContent, value10, B = 500, fontFamily = "var(--mk-font)") {
  if (!thuocElement) {
    thuocElement = n("span", "mgd-thuoc");
    document.body.appendChild(thuocElement);
  }
  thuocElement.style.fontSize = value10 + "px";
  thuocElement.style.fontWeight = String(B);
  thuocElement.style.fontFamily = fontFamily;
  thuocElement.textContent = textContent;
  return thuocElement.getBoundingClientRect().width;
}
function De(z, textContent, B, D, value10) {
  z.textContent = textContent;
  z.style.fontSize = z.style.lineHeight = "";
  if (buildThuoc(textContent, value10) <= B) {
    return;
  }
  let match = textContent.match(/[^ ]* |[^ ]+/g) || [""],
    G = (value10, item) => {
      let list = [""];
      for (let S of match) {
        let Z = list[list.length - 1];
        if (Z && ((item && S.startsWith("(")) || buildThuoc((Z + S).trimEnd(), value10) > B)) {
          list.push(S);
        } else {
          list[list.length - 1] = Z + S;
        }
      }
      return list;
    },
    I = (value10, item) =>
      item.length * Math.floor(value10 * 1.15) <= D &&
      item.every((item) => buildThuoc(item.trimEnd(), value10) <= B),
    value102 = value10,
    K = null;
  for (; value102 >= VALUE_10 && !K; value102--) {
    K = [true, false].map((item) => G(value102, item)).find((item) => I(value102, item)) || null;
  }
  value102 = K ? value102 + 1 : VALUE_10;
  K = K || G(value102, false);
  z.textContent = "";
  K.forEach((item, index) => {
    z.append(item);
    if (index < K.length - 1) {
      z.appendChild(document.createElement("br"));
    }
  });
  z.style.fontSize = value102 + "px";
  z.style.lineHeight = Math.floor(value102 * 1.15) + "px";
}
var howMuch = "Người chơi này muốn giao dịch với bạn, đồng ý không?",
  LABELS = { name: "Tên", level: "Cấp", guild: "Bang", party: "Phái" };
function buildAbs(z) {
  let trade = z.game && z.game.trade;
  if (!trade || !trade.panel || !trade.prompt) {
    return;
  }
  z.addStyle("css/m/giao-dich.css");
  let { book, panel, prompt } = trade,
    hooks = panel.hooks,
    { bus } = z,
    a1 = () => z.game.items || null,
    win = null,
    record = { self: null, peer: null },
    nut = null,
    nut2 = null,
    buildAbs = (ay, numbers, howMuch) => o(n("div", "mk-abs " + ay, howMuch), numbers),
    buildPicking = () => z.ui.classList.contains("tr-picking"),
    getTextContent2 = () => (z.game.self && z.game.self.name) || "";
  function getPeer(ay, az) {
    let mine = ay === "self",
      record = { rows: [], x0: az, mine: mine };
    win.them(buildAbs("mgd-cot", { x: az, y: 73, w: 275, h: 506 }));
    record.ten = buildAbs("mgd-vang mgd-ten", {
      x: az + 69,
      y: mine ? 96.5 : 83,
      w: mine ? 190 : 105,
      h: 27,
    });
    win.them(record.ten);
    if (!mine) {
      record.cap = buildAbs("mgd-vang", { x: az + 69, y: 109, w: 105, h: 27 });
      record.capSo = n("span", "mgd-cap-so");
      record.cap.append(document.createTextNode(LABELS.level + ":\x20"), record.capSo);
      win.them(record.cap);
      buildNut({
        kieu: "nho",
        chu: THONG_TIN,
        x: az + 180,
        y: 90,
        w: 90,
        vao: win.el,
        onBam: () => bus.emit("look:open", { id: book.peer.id }),
      });
    }
    for (let index = 0; index < VALUE_5; index++) {
      let y = 152 + 50 * index,
        head = getHead({ x: az + 11, y: y, co: 40, vao: win.el }),
        ten = buildAbs("mgd-dong-ten", { x: az + 61, y: y + 6.5, w: 205, h: 27 }),
        buff = getBuff(buildAbs("mgd-dong", { x: az + 6, y: y, w: 263, h: 40 }), 263, 40, {
          y: 10,
        });
      buff.dataset.vlTap = "1";
      let record2 = { o: head, ten: ten, hit: buff, item: null, mine: record.mine };
      buff.addEventListener("click", () => emitItemBagOpen(record, record2));
      buff.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        if (record2.item) {
          ab(record2);
        }
      });
      win.them(ten, buff);
      record.rows.push(record2);
    }
    win.them(buildAbs("mgd-thu-nhan", { x: az + 109.5, y: 408, w: 57, h: 27 }, "Thú cưỡi"));
    record.thuO = getHead({ x: az + 11, y: 442, co: 40, vao: win.el });
    record.thuTen = buildAbs("mgd-thu-ten", { x: az + 61, y: 435, w: 74, h: 54 });
    record.thuCap = buildAbs("mgd-thu-cap", { x: az + 28, y: 467, w: 22, h: 15 });
    record.thuHit = getBuff(buildAbs("mgd-thu-o", { x: az + 6, y: 437, w: 129, h: 50 }), 129, 50);
    record.thuHit.dataset.vlTap = "1";
    record.thuHit.addEventListener("click", () => (mine ? ad() : ae()));
    win.them(record.thuTen, record.thuCap, record.thuHit);
    for (let [key, [howMuch, second]] of [
      ["Đồng", "copper"],
      ["TPoint", "gold"],
    ].entries()) {
      let y = key === 0 ? 503.8 : 542.5;
      win.them(buildAbs("mgd-vang", { x: az + 11, y: y, w: 60, h: 27 }, howMuch));
      let y2 = key === 0 ? 502.3 : 541,
        dien = buildDien({
          x: az + 76,
          y: y2,
          w: 189,
          h: 30,
          hinh: getSrc(second === "copper" ? we : xe),
          so: 0,
          vao: win.el,
        });
      record[second] = dien;
      if (mine) {
        dien.el.classList.add("mgd-o-tien");
        dien.el.dataset.vlTap = "1";
        getBuff(dien.el, 189, 30, { y: 9 });
        dien.el.addEventListener("click", () => {
          if (!book.self.locked) {
            hooks.askMoney(second);
          }
        });
      }
    }
    record.mask = buildAbs("mgd-mask hidden", { x: az, y: 147, w: 275, h: 432 });
    win.them(record.mask);
    return record;
  }
  function buildGiaoDich() {
    win = getWin({
      tieuDe: LABELS2.title,
      x: 28,
      y: 34,
      w: 600,
      h: 662,
      tieuDeW: 327,
      ten: "mgd-giao-dich",
      onDong: () => panel.close(),
    });
    record.self = getPeer("self", 48);
    record.peer = getPeer("peer", 333);
    win.them(
      buildAbs("mgd-ke", { x: 48, y: 588.5, w: 560, h: 1 }),
      buildAbs("mgd-vang mgd-giua", { x: 181, y: 599, w: 294, h: 27 }, LABELS2.tip),
    );
    nut = buildNut({
      kieu: "nho",
      chu: LABELS2.lock,
      x: 48,
      y: 636,
      w: 160,
      vao: win.el,
      onBam: () => hooks.lock(),
    });
    nut2 = buildNut({
      kieu: "nho-vang",
      chu: LABELS2.trade,
      x: 248,
      y: 636,
      w: 160,
      vao: win.el,
      onBam: () => {
        book.confirmSent = true;
        panel.renderButtons();
        hooks.confirm();
      },
    });
    buildNut({
      kieu: "nho",
      chu: LABELS2.cancel,
      x: 448,
      y: 636,
      w: 160,
      vao: win.el,
      onBam: () => panel.close(),
    });
  }
  function ab(record) {
    let az = hooks.items(),
      item = record.item;
    if (item && az) {
      hooks.tooltip.show(
        item.id,
        () => az.describe(item, "bag", record.mine ? undefined : panel.book.peer.name),
        0,
        0,
        { anchor: record.o.el, compare: az.compareFor ? az.compareFor(item) : null },
      );
    }
  }
  function emitItemBagOpen(record, record2) {
    if (!record.mine) {
      if (record2.item) {
        ab(record2);
      }
      return;
    }
    if (record2.item) {
      if (book.self.locked) {
        return;
      }
      hooks.tooltip.hide();
      hooks.removeItem(record2.item.slot);
      return;
    }
    if (!book.self.locked) {
      if (buildPicking()) {
        hooks.setPicking(false);
      } else {
        bus.emit("item:bag-open");
        hooks.setPicking(true);
      }
    }
  }
  function ad() {
    if (book.self.mount) {
      if (book.self.locked) {
        return;
      }
      hooks.removeMount(book.self.mount.id);
    } else {
      if (!book.self.locked) {
        ar();
      }
    }
  }
  function ae() {
    if (book.other.mount) {
      hooks.lookPeerMount();
    }
  }
  function buildGoiY(row, item) {
    let aA = hooks.items(),
      aB = item && aA ? aA.def(item.id) : undefined;
    row.item = item;
    row.o.datDo(
      item
        ? {
            hinh: aB ? iconPath(aB.icon) : "",
            so: item.count,
            pc: item.quality >= 2 ? item.quality : "",
            khoa: !!item.bind,
          }
        : {},
    );
    row.ten.textContent = item ? (aB ? aB.name : "Vật phẩm " + item.id) : "";
    row.ten.style.color = item ? LABELS5[item.quality] || LABELS5[1] : "";
    row.ten.classList.remove("is-goi-y");
  }
  function buildGoiY2(first) {
    let chon = buildPicking();
    for (let row of first.rows) {
      if (!row.item && first.mine) {
        row.ten.textContent = HAY_CHON_VAT_PHAM;
        row.ten.classList.add("is-goi-y");
        row.o.datDo({ chon: chon });
      } else {
        if (!row.item) {
          row.ten.textContent = "";
        }
      }
      row.hit.classList.toggle("is-chon-do", chon && first.mine);
    }
  }
  function buildGoiY3(peer, mount) {
    let flag = !!mount;
    peer.thuO.datDo(
      flag
        ? { hinh: mount.icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + mount.icon + ".jpg") : "" }
        : {},
    );
    peer.thuTen.textContent = "";
    let aB = n("span", "");
    peer.thuTen.classList.toggle("is-goi-y", !flag);
    peer.thuTen.style.color = flag ? getColor(mount.quality) : "";
    peer.thuTen.append(aB);
    De(aB, flag ? mount.name : peer.mine ? NHAN_CHON : TRONG, 74, 54, flag ? 16 : 18);
    peer.thuCap.textContent = flag ? String(mount.grade) : "";
  }
  let joined = "";
  panel.renderItems = () => {
    if (!win) {
      return;
    }
    for (let [first, second] of [
      [record.self, book.self.items],
      [record.peer, book.other.items],
    ]) {
      first.rows.forEach((row, index) => buildGoiY(row, second[index] || null));
      buildGoiY2(first);
    }
    let joined2 = [...book.self.items, ...book.other.items]
      .map((item) => item.slot + ":" + item.id + ":" + item.count)
      .join(",");
    if (joined2 !== joined) {
      joined = joined2;
      hooks.tooltip.hide();
    }
  };
  panel.renderMoney = () => {
    if (win) {
      record.self.copper.datSo(book.self.copper);
      record.self.gold.datSo(book.self.gold);
      record.peer.copper.datSo(book.other.copper);
      record.peer.gold.datSo(book.other.gold);
    }
  };
  panel.renderMounts = () => {
    if (win) {
      buildGoiY3(record.self, book.self.mount);
      buildGoiY3(record.peer, book.other.mount);
    }
  };
  panel.renderMountList = () => {
    if (win2 && win2.mo) {
      aq();
    }
  };
  panel.renderButtons = () => {
    if (!win) {
      return;
    }
    let locked = book.self.locked;
    nut.datTat(locked);
    nut2.datTat(!book.canConfirm());
    record.self.mask.classList.toggle("hidden", !book.self.locked);
    record.peer.mask.classList.toggle("hidden", !book.other.locked);
    record.self.copper.el.classList.toggle("is-tat", locked);
    record.self.gold.el.classList.toggle("is-tat", locked);
    if (locked && win2) {
      win2.an();
    }
    buildGoiY2(record.self);
  };
  let aj = panel.render.bind(panel);
  panel.render = () => {
    let ay = book;
    record.self.ten.textContent = getTextContent2();
    record.peer.ten.textContent = ay.peer.name;
    record.peer.capSo.textContent = String(ay.peer.level);
    aj();
  };
  panel.open = () => {
    if (!win) {
      buildGiaoDich();
    }
    panel.visible = true;
    win.hien();
  };
  panel.close = () => {
    if (panel.visible) {
      panel.visible = false;
      win.an();
      if (win2) {
        win2.an();
      }
      panel.afterClose();
    }
  };
  new MutationObserver(() => win && buildGoiY2(record.self)).observe(z.ui, {
    attributes: true,
    attributeFilter: ["class"],
  });
  let win2 = null,
    area = null,
    am = 0,
    nut3 = null,
    nut4 = null;
  function buildThu() {
    win2 = getWin({
      tieuDe: DANH_SACH_THU_CUOI,
      x: 693,
      y: 161,
      w: 330,
      h: 422,
      tieuDeW: 252,
      ten: "mgd-thu",
      hoaVan: false,
      onDong: () => {},
    });
    win2.them(buildAbs("mgd-ds-nen", { x: 713, y: 210, w: 290, h: 303 }));
    area = getArea({
      x: 723,
      y: 220,
      w: 269,
      h: 283,
      dongCao: 43,
      khe: 5,
      kieu: "tron",
      vao: win2.el,
      veDong: (ay, az, aA) => {
        aA.classList.add("mgd-dong-thu");
        let aB = n("span", ""),
          capElement = n("span", "mgd-cap", LABELS.level + "\x20" + ay.grade);
        De(
          aB,
          ay.name,
          VALUE_228 - 6 - buildThuoc(capElement.textContent, 16, 600, "var(--mk-font-so)"),
          43,
          18,
        );
        aB.style.color = getColor(ay.quality);
        capElement.style.color = getColor(ay.quality);
        aA.append(aB, capElement);
      },
      onChon: (ay, az) => {
        am = az;
      },
    });
    nut3 = buildNut({
      kieu: "nho",
      chu: "Xem tin",
      x: 713,
      y: 523,
      w: 128,
      vao: win2.el,
      onBam: () => {
        let mount = hooks.mounts()[am];
        if (mount) {
          hooks.lookOwnMount(mount.id);
        }
      },
    });
    nut4 = buildNut({
      kieu: "nho",
      chu: "Đặt lên",
      x: 875,
      y: 523,
      w: 128,
      vao: win2.el,
      onBam: () => {
        let mount = hooks.mounts()[am];
        if (mount) {
          hooks.addMount(mount.id);
          win2.an();
        }
      },
    });
  }
  function aq() {
    let ay = hooks.mounts();
    if (am >= ay.length) {
      am = 0;
    }
    area.datDs(ay, true);
    area.datChon(am);
    nut3.datTat(ay.length === 0);
    nut4.datTat(ay.length === 0);
  }
  function ar() {
    if (!win2) {
      buildThu();
    }
    am = 0;
    win2.hien();
    aq();
  }
  function buildChe(ay) {
    let win = getWin({ ...ay, hoaVan: false });
    win.el.dataset.stack = "modal";
    win.el.style.zIndex = "54";
    win.el.insertBefore(n("div", "mk-che"), win.el.firstChild);
    return win;
  }
  let che = null,
    record2 = { onOk: null, total: 0 };
  function buildTien() {
    che = buildChe({
      tieuDe: LABELS2.copperTitle,
      x: 462,
      y: 218,
      w: 450,
      h: 338,
      tieuDeW: 300,
      ten: "mgd-tien",
      onDong: () => aw(),
    });
    che.them(buildAbs("mgd-tien-nen", { x: 480, y: 255, w: 414, h: 198 }));
    record2.nhan = buildAbs("mgd-chu mgd-chu-vang", { x: 482, y: 267, w: 410, h: 27 });
    record2.co = buildAbs("mgd-so-co", { x: 559, y: 298.5, w: 256, h: 30 });
    record2.hinh = n("span", "mk-tien-hinh");
    record2.soCo = n("span");
    record2.co.append(record2.hinh, record2.soCo);
    che.them(
      record2.nhan,
      record2.co,
      buildAbs("mgd-chu mgd-chu-vang", { x: 482, y: 360, w: 410, h: 27 }, LABELS2.howMuch),
    );
    record2.so = getLuckSo({
      x: 577,
      y: 392,
      w: 110,
      khe: 10,
      min: 0,
      max: 0,
      giaTri: 0,
      vao: che.el,
    });
    getBuff(record2.so.el.children[1], 110, 39, { x: 10, y: 40 });
    buildNut({
      kieu: "nho",
      chu: "MAX",
      x: 802,
      y: 392,
      w: 80,
      vao: che.el,
      onBam: () => record2.so.datGiaTri(record2.total),
    });
    buildNut({
      kieu: "vang",
      chu: LABELS2.ok,
      x: 517.5,
      y: 471,
      w: 150,
      vao: che.el,
      onBam: () => ax(),
    });
    buildNut({
      kieu: "to",
      chu: LABELS2.cancel,
      x: 707.5,
      y: 471,
      w: 150,
      vao: che.el,
      onBam: () => che.dong(),
    });
  }
  function aw() {
    prompt.visible = false;
    record2.onOk = null;
    if (che) {
      che.an();
    }
  }
  function ax() {
    if (!prompt.visible) {
      return;
    }
    let giaTri = record2.so.giaTri,
      onOk = record2.onOk;
    aw();
    if (onOk) {
      onOk(giaTri);
    }
  }
  prompt.show = (ay) => {
    if (!che) {
      buildTien();
    }
    che.tieuDe(ay.title);
    record2.nhan.textContent = String(ay.label)
      .replace(/[:：]\s*$/, "")
      .trim();
    record2.total = Math.max(0, Math.floor(Number(ay.total) || 0));
    record2.soCo.textContent = getTextContent(record2.total);
    let az = ay.title === LABELS2.goldTitle;
    record2.hinh.style.backgroundImage = 'url("' + getSrc(az ? xe : we) + "\x22)";
    record2.so.datMax(record2.total);
    record2.so.datGiaTri(0);
    record2.onOk = ay.onOk;
    prompt.visible = true;
    che.hien();
  };
  prompt.hide = () => aw();
  prompt.submit = () => ax();
  trade.ask = (slot, az, aA) => {
    let aB = false,
      list = [],
      aD = () => list.splice(0).forEach((item) => item.huy()),
      aE = (aH) => {
        if (!aB) {
          aB = true;
          aD();
          aA(aH);
        }
      },
      che = buildChe({
        tieuDe: LABELS2.title,
        x: 363,
        y: 214,
        w: 473,
        h: 286,
        tieuDeW: 300,
        ten: "mgd-moi",
        onDong: () => aE(false),
      });
    list.push(che);
    buildBang({ x: 383, y: 253, w: 435, h: 152, vao: che.el });
    che.them(
      buildAbs(
        "mgd-chu mgd-chu-moi",
        { x: 426, y: 302, w: 331, h: 54 },
        "Nhận yêu cầu giao dịch của\n[" + az + "]?",
      ),
    );
    buildNut({
      kieu: "to",
      chu: THONG_TIN,
      x: 422.5,
      y: 415,
      w: 150,
      vao: che.el,
      onBam: () => buildMoi(),
    });
    buildNut({
      kieu: "to",
      chu: "Hủy bỏ",
      x: 622.5,
      y: 415,
      w: 150,
      vao: che.el,
      onBam: () => aE(false),
    });
    che.hien();
    function buildMoi() {
      if (aB) {
        return;
      }
      che.an();
      let che2 = buildChe({
        tieuDe: LABELS2.title,
        x: 363,
        y: 214,
        w: 562,
        h: 286,
        tieuDeW: 300,
        ten: "mgd-moi",
        onDong: () => aE(false),
      });
      list.push(che2);
      buildBang({ x: 383, y: 253, w: 522, h: 152, vao: che2.el });
      getXem({ x: 396, y: 266, w: 496, h: 74, kieu: "sang", vao: che2.el });
      che2.them(buildAbs("mgd-anh", { x: 416, y: 276, w: 54, h: 54 }));
      let buildTheNhan = (aP, x, y) =>
          che2.them(buildAbs("mgd-the-nhan", { x: x, y: y, w: 46, h: 27 }, aP)),
        buildTheTri = (x, y, w) => {
          let abs = buildAbs("mgd-the-tri", { x: x, y: y, w: w, h: 27 });
          che2.them(abs);
          return abs;
        };
      buildTheNhan(LABELS.name, 500, 276);
      buildTheNhan(LABELS.level, 700, 276);
      buildTheNhan(LABELS.guild, 500, 303);
      buildTheNhan(LABELS.party, 700, 303);
      let theTri = buildTheTri(546, 276, 148),
        theTri2 = buildTheTri(746, 276, 146),
        theTri3 = buildTheTri(546, 303, 148),
        theTri4 = buildTheTri(746, 303, 146);
      theTri.textContent = ":\x20" + az;
      for (let aP of [theTri2, theTri3, theTri4]) {
        aP.textContent = ":\x20";
      }
      let capSoElement = n("span", "mgd-cap-so");
      theTri2.append(capSoElement);
      che2.them(buildAbs("mgd-chu mgd-chu-slab", { x: 444, y: 360, w: 392, h: 25 }, howMuch));
      buildNut({
        kieu: "vang",
        chu: "Xác nhận",
        x: 470,
        y: 415,
        w: 150,
        vao: che2.el,
        onBam: () => aE(true),
      });
      buildNut({
        kieu: "to",
        chu: "Hủy bỏ",
        x: 660,
        y: 415,
        w: 150,
        vao: che2.el,
        onBam: () => aE(false),
      });
      che2.hien();
      if (z.game.look && z.game.look.fetch) {
        z.game.look.fetch(slot, (aQ) => {
          if (!aB) {
            capSoElement.textContent = String(aQ.level);
            theTri3.textContent = ":\x20" + (aQ.guild || "");
            theTri4.textContent = ":\x20" + (LABELS4[LABELS3[aQ.party]] || "");
          }
        });
      }
    }
    return {
      close: () => {
        aB = true;
        aD();
      },
    };
  };
}
export { buildAbs as dung };
