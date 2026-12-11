import {
  a as CSS_M_THANH_TUU_CSS,
  b as buildI,
  c as buildT,
  d as i,
  e as buildTrangNut,
  f as buildTheDong,
} from "./achievements-mobile-kit.js";
import { c as getCuon } from "../activities/activity-mobile-kit.js";
import {
  $ as buildDien,
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  G as getTick,
  K as getInput,
  R as buildHopHoi,
  W as buildKd,
  X as buildDs,
  Y as A,
  Z as buildKdRong,
  _ as D,
  n as G,
  o as I,
  p as K,
  q as M,
  t as buildAn,
} from "../ui-kit/mobile-window.js";
import {
  a as R,
  b as LABELS2,
  c as T,
  d as V,
  e as W,
  f as X,
  g as Y,
  h as Z,
  i as a0,
  j as a1,
} from "./achievements.js";
import { b as getSrc, c as getSrc2 } from "./achievement-art.js";
import "../core/feature-registry.js";
import "../social/team-window-frame.js";
import "../social/team-art.js";
import "../rendering/webgl-renderer.js";
import { a as Figure } from "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "../rendering/canvas-image.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import { e as src } from "../rewards/welfare-art.js";
import "../ui-kit/dom-helpers.js";
import { d as a6 } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "./avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var b = (a7) =>
    String(a7 || "")
      .trim()
      .replace(/[:：]\s*$/, "")
      .trim(),
  NUMBERS = [3, 6, 9, 12],
  Tn = [LABELS2["3项"], LABELS2["6项"], LABELS2["9项"], LABELS2["12项"]],
  VALUE_1 = 1,
  giaTri = 2,
  giaTri2 = 3,
  LABELS = ["Thiếu Lâm", "Toàn Chân", "Cổ Mộ", "Đào Hoa"],
  VALUE_48 = 48;
function buildKdCot(a7) {
  let { bus } = a7;
  a7.addStyle(CSS_M_THANH_TUU_CSS);
  let a9 = () => a1.store,
    set = new Set(),
    ab = false,
    itemIcon = (goodId) => {
      let items = a7.game ? a7.game.items : null;
      if (!items || typeof items.def != "function") {
        return "";
      }
      let aS = items.def(goodId);
      return aS
        ? aS.icon > 0
          ? "" + src + aS.icon + ".jpg"
          : ""
        : (set.add(goodId),
          items.askDefs([goodId]),
          ab ||
            ((ab = true),
            items.onChange((aT) => {
              if (!(aT !== "defs" || ![...set].some((item) => items.def(item)))) {
                set.clear();
                ap();
                if (record6 && record6.w.mo && record6.def) {
                  aN();
                }
              }
            })),
          "");
    },
    emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
    ae = null,
    record = { kind: 0, page: 1, pages: 1, size: NUMBERS[0], filter: VALUE_1, picked: 0, the: 1 },
    record2 = null;
  function buildKdCot() {
    ae = buildKd({
      tieuDe: W.title,
      ten: "mtt mtt-tt mtt-kd",
      chon: 1,
      onDong: onDong,
      the: [b(W.reward), ...R.map((item, index) => (X[index] || item.name).trim())],
      onChon: (the) => ai(the),
    });
    let than = ae.than,
      noi = A("mk-kd-cot mk-kd-gian mtt-kd-dh hidden", "", than),
      vao = A("mk-kd-hang mk-kd-bang mtt-kd-dh-dau", "", noi);
    A("mk-kd-nhan", b(W.current), vao);
    let hienTai = A("mk-kd-cam mk-kd-mot mk-kd-gian mtt-kd-hien-tai", "", vao),
      nutAn = buildKdRong({ chu: W.hide, vao: vao, onBam: () => a9().useTitle(0) }),
      vao2 = A("mk-kd-hang mk-kd-giua", "", noi),
      nhanDaNhan = A("mk-kd-nhan", b(W.owned), vao2),
      nutDung = buildKdRong({
        chu: W.use,
        kieu: "vang",
        tat: true,
        vao: vao2,
        onBam: () => record.picked > 0 && a9().useTitle(record.picked),
      }),
      dsDh = buildDs({ vao: noi, ten: "mtt-kd-dh-ds" }),
      noi2 = A("mk-kd-cot mk-kd-gian mtt-kd-nhom", "", than),
      noi3 = A("mk-kd-hang mtt-kd-dai", "", noi2),
      buildKdBang = (pointTotal) => {
        let noi = A("mk-kd-bang mk-kd-cot mtt-kd-o", "", noi3);
        A("mk-kd-nhan", b(pointTotal), noi);
        return A("mk-kd-so", "0", noi);
      },
      soDh = buildKdBang(W.titleCount),
      soDiem = buildKdBang(W.pointTotal),
      buildKdBang2 = (goldGiven, goldRule) => {
        let noi = A("mk-kd-bang mk-kd-cot mtt-kd-o mtt-kd-o-thanh", "", noi3);
        A("mk-kd-nhan", b(goldGiven), noi);
        let vao = A("mk-kd-hang", "", noi),
          kdSoElement = A("mk-kd-so", "0/0", vao),
          bm = D({ vao: vao });
        A("mk-kd-xanh", goldRule, noi);
        return (bn, bo) => {
          kdSoElement.textContent = Math.round(bn) + "/" + Math.round(bo);
          bm.datGiaTri(bo > 0 ? Math.min(bn, bo) : 1, bo > 0 ? bo : 1);
        };
      },
      thanhSl = buildKdBang2(W.hpGiven, W.hpRule),
      thanhVang = buildKdBang2(W.goldGiven, W.goldRule),
      b7 = buildDs({ vao: noi2, ten: "mtt-kd-ds" }),
      noi4 = A("mk-kd-hang mk-kd-giua mtt-kd-day", "", noi2),
      vao3 = A("mk-kd-hang", "", noi4),
      loc = buildDien({
        vao: vao3,
        rong: 84,
        nhan: W.show,
        giaTri: record.filter,
        ds: [
          { chu: W.all, giaTri: VALUE_1 },
          { chu: W.reached, giaTri: giaTri },
          { chu: W.notReached, giaTri: giaTri2 },
        ],
        onChon: (filter) => {
          record.filter = filter;
          ap();
        },
      }),
      coTrang = buildDien({
        vao: vao3,
        rong: 56,
        nhan: W.perPage,
        giaTri: record.size,
        ds: NUMBERS.map((giaTri, index) => ({ chu: Tn[index], giaTri: giaTri })),
        onChon: (size) => {
          record.size = size;
          ap();
        },
      }),
      vao4 = A("mk-kd-hang", "", noi4);
    buildKdRong({
      chu: W.refresh,
      vao: vao4,
      onBam: () => {
        a9().askInfo(true);
        ap();
        if (record3 && record3.target) {
          a9().compare(record3.target.id);
        }
      },
    });
    let buildKdMui = (bh, prev, bj) => {
        let bk = buildAn(K("button", "mk-kd-mui " + bh));
        bk.type = "button";
        bk.setAttribute("aria-label", prev);
        bk.addEventListener("click", bj);
        vao4.append(bk);
        return bk;
      },
      truoc = buildKdMui("is-trai", W.prev, () => aj(record.page - 1)),
      kdSoElement = A("mk-kd-so mtt-kd-so-trang", "1/1", vao4),
      sau = buildKdMui("is-phai", W.next, () => aj(record.page + 1));
    buildKdRong({
      chu: W.compare,
      kieu: "vang",
      vao: vao4,
      onBam: () => (record3 && !record3.el.classList.contains("hidden") ? av() : buildKdBang3()),
    });
    record2 = {
      pDh: noi,
      pDs: noi2,
      hienTai: hienTai,
      nhanDaNhan: nhanDaNhan,
      dsDh: dsDh,
      nutDung: nutDung,
      nutAn: nutAn,
      soDh: soDh,
      soDiem: soDiem,
      thanhSl: thanhSl,
      thanhVang: thanhVang,
      ds: b7,
      trang: {
        truoc: truoc,
        sau: sau,
        datSo: (bh, pages) => {
          kdSoElement.textContent = bh + "/" + pages;
        },
      },
      coTrang: coTrang,
      loc: loc,
    };
  }
  function ai(the) {
    record.the = the;
    record2.pDh.classList.toggle("hidden", the !== 0);
    record2.pDs.classList.toggle("hidden", the === 0);
    if (the === 0) {
      av();
      buildKdBang();
      return;
    }
    record.kind = R[the - 1].id;
    record.page = 1;
    a9().askInfo(true);
    ap();
  }
  function aj(page) {
    record.page = page;
    ap();
  }
  function ak() {
    let aQ = a9(),
      aR = aQ.byKind[record.kind] || [];
    return record.filter === giaTri
      ? aR.filter((item) => aQ.done.has(item.id))
      : record.filter === giaTri2
        ? aR.filter((item) => !aQ.done.has(item.id))
        : aR;
  }
  function al(aQ = ak()) {
    let aR = Math.max(1, Math.ceil(aQ.length / record.size)),
      page = Math.max(1, Math.min(record.page, aR));
    return aQ.slice((page - 1) * record.size, page * record.size);
  }
  function buildKdBang() {
    if (!ae || !ae.mo) {
      return;
    }
    let aQ = a9(),
      achieve = aQ.achieves.get(aQ.title);
    record2.hienTai.textContent = achieve ? achieve.title : "";
    record2.nutAn.datTat(!achieve);
    let aS = aQ.ownedAchieveTitles();
    if (!aS.some((item) => item.id === record.picked)) {
      record.picked = 0;
    }
    record2.nutDung.datTat(!(record.picked > 0));
    record2.nhanDaNhan.textContent = b(W.owned) + "\x20(" + aS.length + ")";
    record2.dsDh.noi.replaceChildren(
      ...aS.map((item) => {
        let noi = A(
          "mk-kd-bang mk-kd-hang mtt-kd-dh-dong" +
            (item.id === record.picked ? " is-chon" : "") +
            (item.id === aQ.title ? " is-dung" : ""),
          "",
        );
        noi.dataset.vlTap = "1";
        noi.dataset.id = String(item.id);
        A("mk-kd-xanh mk-kd-mot mk-kd-gian", item.title, noi);
        A("mk-kd-nhan mk-kd-mot", item.name, noi);
        noi.addEventListener("click", () => {
          record.picked = item.id;
          buildKdBang();
        });
        return noi;
      }),
    );
    record2.dsDh.capNhat(true);
    record2.soDh.textContent = String(Math.min(99999, aS.length)).padStart(5, "0");
    record2.soDiem.textContent = String(
      Math.max(0, Math.min(99999, Math.floor(aQ.points))),
    ).padStart(5, "0");
    record2.thanhSl(aQ.points, aQ.maxPoints);
    record2.thanhVang(aQ.points, aQ.maxPoints);
  }
  function buildKdBang2(item, aR, aS, onBam) {
    let vao = A("mk-kd-bang mk-kd-hang mtt-kd-dong" + (aR ? "" : " is-xam"), "");
    vao.dataset.id = String(item.id);
    let noi = A("mk-o mtt-kd-ico", "", vao),
      kdIcoHinhElement = K("img", "mtt-kd-ico-hinh");
    kdIcoHinhElement.alt = "";
    kdIcoHinhElement.draggable = false;
    kdIcoHinhElement.src = getSrc2(item.ico);
    if (!aR) {
      kdIcoHinhElement.style.filter = "grayscale(1)";
    }
    noi.append(kdIcoHinhElement);
    if (aR) {
      A("mtt-i mtt-i-dat mtt-kd-dat", "", noi);
    }
    let noi2 = A("mk-kd-cot mk-kd-gian mtt-kd-cot", "", vao);
    A("mk-kd-ten mk-kd-mot" + (aR ? "" : " mtt-kd-xam"), item.name, noi2);
    A("mk-kd-mot mtt-kd-dong2", "", noi2).append(
      K("span", "mk-kd-nhan", b(W.reward) + ":\x20"),
      K("span", aR ? "mk-kd-xanh" : "mtt-kd-xam", item.title || ""),
      K("span", "mk-kd-nhan", " · " + b(W.goal) + ":\x20"),
      K("span", aR ? "" : "mtt-kd-xam", item.desc || ""),
    );
    let vao2 = A("mk-kd-hang mtt-kd-tien", "", noi2);
    D({ vao: vao2, giaTri: Math.min(aS, item.count), toiDa: item.count || 1 });
    A("mk-kd-so", Math.min(aS, item.count) + "/" + item.count, vao2);
    if (item.goodId > 0) {
      let node = A("mk-o mtt-kd-thuong", "", vao),
        oHinhElement = A("mk-o-hinh", "", node),
        b2 = itemIcon(item.goodId);
      if (b2) {
        oHinhElement.style.backgroundImage = 'url("' + b2 + "\x22)";
      }
      a6(node, () => ({ id: item.goodId, count: 1 }));
    }
    let noi3 = A("mk-kd-cot mtt-kd-chu-thuong", "", vao);
    if (item.point > 0) {
      A("mk-kd-nhan", "Tpoint khóa: " + item.point, noi3);
      A("mk-kd-nhan", "Sinh lực: " + item.point, noi3);
    }
    if (onBam) {
      buildKdRong({ chu: W.claim, vao: vao, onBam: onBam });
    }
    return vao;
  }
  function ap() {
    if (!ae || !ae.mo || record.the === 0) {
      return;
    }
    let aQ = a9(),
      aR = ak();
    record.pages = Math.max(1, Math.ceil(aR.length / record.size));
    record.page = Math.max(1, Math.min(record.page, record.pages));
    record2.trang.datSo(record.page, record.pages);
    record2.trang.truoc.disabled = record.page <= 1;
    record2.trang.sau.disabled = record.page >= record.pages;
    let aS = al(aR);
    record2.ds.noi.replaceChildren(
      ...aS.map((item) => {
        let aU = aQ.done.has(item.id);
        return buildKdBang2(
          item,
          aU,
          aQ.progressOf(item),
          aU && aQ.done.get(item.id) ? () => aQ.claim(item.id) : undefined,
        );
      }),
    );
    record2.ds.capNhat();
    aw();
  }
  function aq() {
    if (!a9()) {
      return;
    }
    if (!ae) {
      buildKdCot();
    }
    let aQ = ae.mo;
    ae.hien();
    if (!aQ) {
      a9().askCatalog();
      a9().askInfo(true);
      record.picked = 0;
      ae.the.datChon(1);
      ai(1);
    }
    buildKdBang();
    ap();
  }
  function onDong() {
    av();
    if (record4) {
      record4.w.an();
      record4.reset();
    }
  }
  let record3 = null;
  function buildKdBang3() {
    if (ae) {
      if (!record3) {
        let noi = A("mk-kd-bang mk-kd-cot mtt-kd-ss", "", ae.than),
          vao = A("mk-kd-hang", "", noi);
        A("mk-kd-nhan", b(Y.target), vao);
        let ten = A("mk-kd-cam mk-kd-mot mk-kd-gian", "", vao);
        buildKdRong({ chu: Y.change, vao: vao, onBam: () => buildNen() });
        let aT = buildDs({ vao: noi, ten: "mtt-kd-ss-ds" }),
          noi2 = A("mk-kd-hang mk-kd-giua", "", noi);
        A("mk-kd-nhan", b(Y.points), noi2);
        let diem = A("mk-kd-so", "0", noi2),
          noi3 = A("mk-kd-hang mk-kd-giua", "", noi);
        A("mk-kd-nhan", b(Y.titles), noi3);
        let kdSoElement = A("mk-kd-so", "0", noi3);
        record3 = { el: noi, target: null, ten: ten, ds: aT, diem: diem, dh: kdSoElement };
      }
      record3.el.classList.remove("hidden");
      aw();
    }
  }
  function av() {
    if (record3) {
      record3.el.classList.add("hidden");
      record3.target = null;
    }
  }
  function aw() {
    if (!record3 || record3.el.classList.contains("hidden")) {
      return;
    }
    let aQ = a9(),
      target = record3.target;
    record3.ten.textContent = target ? target.name : "";
    record3.diem.textContent = String(target ? target.points : 0);
    record3.dh.textContent = String(target ? a0(aQ.achieves, target.done) : 0);
    let aS = target ? al() : [];
    record3.ds.noi.replaceChildren(...aS.map((def) => buildKdBang4(Z(def, target))));
    record3.ds.capNhat();
  }
  function buildKdBang4(aQ) {
    let { def, done } = aQ,
      noi = A("mk-kd-bang mk-kd-hang mtt-kd-ss-dong", "");
    noi.dataset.id = String(def.id);
    let noi2 = A("mk-o mtt-kd-ico", "", noi),
      kdIcoHinhElement = K("img", "mtt-kd-ico-hinh");
    kdIcoHinhElement.alt = "";
    kdIcoHinhElement.draggable = false;
    kdIcoHinhElement.src = getSrc2(def.ico);
    if (!done) {
      kdIcoHinhElement.style.filter = "grayscale(1)";
    }
    noi2.append(kdIcoHinhElement);
    if (done) {
      A("mtt-i mtt-i-dat mtt-kd-dat", "", noi2);
    }
    let noi3 = A("mk-kd-cot mk-kd-gian mtt-kd-cot", "", noi),
      noi4 = A("mk-kd-hang", "", noi3);
    A("mk-kd-ten mk-kd-mot mk-kd-gian", def.name, noi4);
    A("mk-kd-so", aQ.now + "/" + aQ.max, noi4);
    A(
      "mk-kd-nhan mk-kd-mot",
      [Y.rowPoint, Y.rowGold, Y.rowHp].map((item) => b(item) + "\x20" + def.point).join(" · "),
      noi3,
    );
    return noi;
  }
  let record4 = null;
  function buildNen() {
    if (!record4) {
      let win = getWin({
          tieuDe: Y.search,
          x: 380,
          y: 94,
          w: 510,
          h: 548,
          tieuDeW: 288,
          ten: "mtt mtt-tim",
          onDong: () => record4.reset(),
        }),
        vao = win.el;
      buildI(vao, "tim-nen", 400, 144, 470, 418);
      buildT(vao, b(Y.name), "mtt-nhan-vang", 425, 160.5, 96, 27);
      let input = getInput({
        x: 533,
        y: 159,
        w: 209,
        h: 30,
        toiDa: 12,
        vao: vao,
        onXong: () => aA(),
      });
      buildNut({
        chu: "Tìm",
        kieu: "nho",
        x: 750,
        y: 154,
        w: 96,
        h: 40,
        vao: vao,
        onBam: () => aA(),
      });
      buildT(vao, Y.colName, "mtt-ngoc mtt-giua", 420, 228.5, 180, 27);
      buildT(vao, Y.colLevel, "mtt-ngoc mtt-giua", 620, 228.5, 80, 27);
      buildT(vao, Y.colParty, "mtt-ngoc mtt-giua", 710, 228.5, 150, 27);
      let cuon = getCuon({ x: 410, y: 262, w: 450, h: 235, khongThanh: true, vao: vao });
      i(vao, "mtt-ke", 410, 506.5, 450, 1);
      let trang = buildTrangNut({
          x: 562.5,
          y: 517,
          kieu: "tim",
          vao: vao,
          onTruoc: () => aB(-1),
          onSau: () => aB(1),
        }),
        xem = buildNut({
          chu: Y.look,
          kieu: "nho",
          x: 400,
          y: 582,
          w: 148,
          h: 40,
          khe: { x: 10 },
          vao: vao,
          onBam: () => {
            let row = record4.rows[record4.chon];
            if (row) {
              bus.emit("look:open", { id: row.id });
            }
          },
        }),
        nut = buildNut({
          chu: Y.start,
          kieu: "nho-vang",
          x: 558,
          y: 582,
          w: 149,
          h: 40,
          khe: { x: 10 },
          vao: vao,
          onBam: () => {
            let row = record4.rows[record4.chon];
            if (row) {
              aD(row.id);
            }
          },
        });
      buildNut({
        chu: Y.cancel,
        kieu: "nho",
        x: 717,
        y: 582,
        w: 149,
        h: 40,
        khe: { x: 10 },
        vao: vao,
        onBam: () => win.dong(),
      });
      record4 = {
        w: win,
        o: input,
        ds: cuon,
        trang: trang,
        xem: xem,
        so: nut,
        rows: [],
        chon: -1,
        page: 1,
        name: "",
        reset() {
          record4.datDs(0, []);
          record4.o.input.value = "";
          record4.name = "";
          record4.page = 1;
        },
        datDs(aX, rows) {
          record4.rows = rows;
          record4.ds.noi.textContent = "";
          rows.forEach((row, index) => {
            let vao = M(K("button", "mtt-tim-dong"), { x: 0, y: index * VALUE_48 });
            vao.type = "button";
            buildT(vao, row.name, "mtt-giua mtt-cat", 0, 8, 200, 27);
            buildT(vao, String(row.level), "mtt-so mtt-giua", 200, 10.5, 100, 22);
            buildT(vao, LABELS[row.party - 1] || "", "mtt-giua", 300, 8, 150, 27);
            vao.addEventListener("click", () => record4.datChon(index));
            record4.ds.noi.append(vao);
          });
          record4.ds.noi.style.height = Math.max(0, rows.length * VALUE_48 - 5) + "px";
          record4.ds.capNhat();
          record4.xem.datTat(rows.length === 0);
          record4.so.datTat(rows.length === 0);
          record4.datChon(rows.length > 0 ? 0 : -1);
          record4.trang.datSo(Math.max(1, aX));
        },
        datChon(chon) {
          record4.chon = chon;
          [...record4.ds.noi.children].forEach((item, index) => {
            item.classList.toggle("is-chon", index === chon);
            item.classList.toggle("mtt-i-tim-chon", index === chon);
            item.classList.toggle("mtt-i-tim-dong", index !== chon);
          });
        },
      };
      record4.reset();
    }
    record4.w.hien();
  }
  function aA() {
    let text = record4.o.input.value.trim();
    if (text === "") {
      buildHopHoi({ tieuDe: Y.search, chu: Y.askName, dongY: Y.ok, huy: null });
      return;
    }
    record4.name = text;
    record4.page = 1;
    a9().search(record4.page, record4.name);
  }
  function aB(aQ) {
    record4.page = aQ < 0 && record4.page <= 1 ? 1 : record4.page + aQ;
    a9().search(record4.page, record4.name);
  }
  function aC(data) {
    if (
      !(!record4 || !record4.w.mo || !data) &&
      ((record4.page = data.page), !(data.page === 1 && data.rows.length === 0))
    ) {
      if (data.rows.length === 0) {
        record4.page = Math.max(1, data.page - 1);
        return;
      }
      record4.datDs(record4.page, data.rows);
    }
  }
  function aD(id) {
    let aR = a9();
    return !aR || !(id > 0) || id === aR.selfId ? false : (aq(), aR.compare(id), true);
  }
  let record5 = null;
  function buildSub() {
    let win = getWin({
        tieuDe: T.title,
        x: 161,
        y: 26,
        w: 939,
        h: 679,
        tieuDeW: 385,
        ten: "mtt mtt-dh",
      }),
      vao = win.el;
    buildBang({ x: 181, y: 106, w: 899, h: 579, vao: vao });
    let the = getThe({
      ds: [T.tabNormal, T.tabEvent],
      x: 225,
      y: 56,
      buoc: 161,
      vao: vao,
      onChon: (aZ) => {
        if (aZ === 1) {
          emitNotice(T.noEvent);
          the.datChon(0);
        }
        a9().askTitles(true);
        aG();
      },
    });
    the.nodes.forEach((node) => (node.style.width = "160px"));
    i(vao, "mtt-sub", 191, 116, 559, 474);
    let cuon = getCuon({
      x: 203,
      y: 124,
      w: 537,
      h: 456,
      thanh: { x: 512, y: 2, w: 25, h: 454 },
      vao: vao,
    });
    getXem({ x: 760, y: 116, w: 310, h: 474, kieu: "toi", vao: vao });
    buildI(vao, "dh-nen", 761, 127, 308, 429);
    buildI(vao, "dh-buc", 788, 475, 253.4, 99.2);
    let anh = M(K("img", "mtt-dh-hinh hidden"), { x: 915, y: 135 });
    anh.alt = "";
    anh.draggable = false;
    vao.append(anh);
    let chiSo = M(K("div", "mtt-pane"), { x: 0, y: 0 });
    vao.append(chiSo);
    let paneElement = M(K("div", "mtt-pane"), { x: 760, y: 116 }),
      figure = new Figure({ centerX: 155, middleY: 280, className: "ach-title-figure" });
    paneElement.append(figure.node);
    vao.append(paneElement);
    let nutHien = buildNut({
      chu: T.hideAll,
      kieu: "to",
      x: 796,
      y: 605,
      w: 239,
      h: 65,
      vao: vao,
      onBam: () => a9().toggleAllTitles(!a9().showAll),
    });
    buildT(vao, T.note, "mtt-xuong", 201, 610, 560, 54);
    record5 = {
      w: win,
      ds: cuon,
      anh: anh,
      chiSo: chiSo,
      figure: figure,
      nutHien: nutHien,
      picked: 0,
    };
    bus.on("entity:look", (payload) => {
      if (payload && a7.game && a7.game.self && payload.id === a7.game.self.id) {
        aG();
      }
    });
    bus.on("self:info", () => figure.clear());
  }
  function aG() {
    if (!record5 || !record5.w.mo) {
      return;
    }
    let aQ = a7.game ? a7.game.self : null,
      main = a7.scene ? a7.scene.main : null;
    if (aQ) {
      record5.figure.set(
        "mid" + aQ.body,
        main && main.look ? main.look : [],
        true,
        main ? main.cikeBody : 0,
      );
    }
  }
  function buildDhDong() {
    if (!record5 || !record5.w.mo) {
      return;
    }
    let aQ = a9();
    record5.nutHien.datChu(aQ.showAll ? T.hideAll : T.showAll);
    if (!aQ.titles.has(record5.picked)) {
      record5.picked = aQ.titleList.length > 0 ? aQ.titleList[0].id : 0;
    }
    record5.ds.noi.textContent = "";
    aQ.titleList.forEach((title, index) => {
      let aU = aQ.owned.get(title.id),
        owned = !!aU && aU.owned,
        x = (index % 2) * 256,
        y = Math.floor(index / 2) * 70,
        vao = M(K("div", "mtt-dh-dong mtt-the-dong" + (owned ? "" : " is-xam")), { x: x, y: y });
      vao.dataset.id = String(title.id);
      vao.dataset.vlTap = "1";
      if (title.id === record5.picked) {
        buildI(vao, "dh-chon", 0, 0, 246, 60);
      }
      let aZ = buildT(
        vao,
        title.name,
        (owned ? "" : "mtt-xam") + " mtt-cat",
        15,
        16.5,
        owned ? 180 : 90,
        27,
      );
      if (owned && aU.days > 0) {
        aZ.textContent = title.name + "(" + aU.days + T.day + ")";
      }
      if (owned) {
        getTick({
          x: 206,
          y: 14,
          bat: aU.show,
          vao: vao,
          onDoi: (b0) => aQ.toggleTitle(title.id, b0),
        });
      } else {
        buildI(vao, "khoa", 108, 15, 30, 30);
      }
      vao.addEventListener("click", (event) => {
        if (!(event.target instanceof Element && event.target.closest(".mk-tick, button"))) {
          record5.picked = title.id;
          buildDhDong();
        }
      });
      record5.ds.noi.append(vao);
    });
    record5.ds.noi.style.height = Math.max(0, Math.ceil(aQ.titleList.length / 2) * 70 - 10) + "px";
    record5.ds.capNhat(true);
    let title = aQ.titles.get(record5.picked);
    record5.anh.classList.toggle("hidden", !title);
    record5.chiSo.textContent = "";
    if (title) {
      record5.anh.alt = title.name;
      record5.anh.src = getSrc(title.id);
      let aS = V(title);
      if (title.valid > 0) {
        aS.push("Hạn dùng: " + Math.round(title.valid / 1440) + "\x20" + T.day);
      }
      aS.forEach((item, index) =>
        buildT(record5.chiSo, item, "mtt-ngoc", 780, 200 + index * 27, 270, 27),
      );
    }
  }
  function aI() {
    if (!a9()) {
      return;
    }
    if (!record5) {
      buildSub();
    }
    let aQ = record5.w.mo;
    record5.w.hien();
    if (!aQ) {
      a9().askCatalog();
      a9().askTitles(true);
    }
    buildDhDong();
    aG();
  }
  let record6 = null,
    aK = 0.8,
    record7 = { x: 640, y: 361.5, nuaW: 320, nuaH: 178.5 };
  function aM(aQ = G()) {
    if (!record6) {
      return;
    }
    let aR = Math.min((640 + aQ.ex - 4) / record7.nuaW, (360 + aQ.ey - 4) / record7.nuaH);
    record6.goc.style.scale = String(Math.max(1, Math.min(aK * aQ.u, aR)));
  }
  function aN() {
    let def = record6.def;
    record6.noi.textContent = "";
    buildTheDong(record6.noi, 355, 252, {
      def: def,
      xong: true,
      tienDo: def.count,
      chu: W,
      itemIcon: itemIcon,
      ghiO: aO(def.id),
    });
  }
  function aO(id) {
    let aR = a9();
    return aR ? (aR.done.get(id) ? "giữ lại" : aR.mailed.has(id) ? "vào thư" : "") : "";
  }
  function buildToi(def) {
    if (!record6) {
      let win = getWin({
        tieuDe: LABELS2["达成新成就"],
        x: 335,
        y: 208,
        w: 610,
        h: 332,
        tieuDeW: 327,
        ten: "mtt mtt-hop-dat",
        hoaVan: false,
      });
      win.el.prepend(K("div", "mtt-toi"));
      let hopGocElement = K("div", "mtt-hop-goc");
      hopGocElement.append(win.cs);
      win.el.append(hopGocElement);
      let noi = M(K("div", "mtt-pane"), { x: 0, y: 0 });
      hopGocElement.append(noi);
      let dung = buildNut({
        chu: "Dùng danh hiệu",
        kieu: "nho-vang",
        x: 560.5,
        y: 480,
        w: 149,
        h: 40,
        vao: hopGocElement,
        onBam: () => {
          dung.datTat(true);
          a9().useTitle(record6.id);
          win.dong();
        },
      });
      record6 = { w: win, goc: hopGocElement, noi: noi, dung: dung, id: 0, def: null };
      I(aM);
    }
    record6.id = def.id;
    record6.def = def;
    aN();
    aM();
    record6.dung.datTat(false);
    record6.w.hien();
  }
  bus.on("achieve:open", () => aq());
  bus.on("title:open", () => aI());
  bus.on("achieve:compare", (payload) => {
    if (payload && aD(Number(payload.id))) {
      payload.handled = true;
    }
  });
  bus.on("achieve:data", (payload) => {
    switch (payload && payload.what) {
      case "catalog":
        buildKdBang();
        ap();
        buildDhDong();
        break;
      case "info":
        buildKdBang();
        ap();
        break;
      case "head":
        buildKdBang();
        break;
      case "titles":
        buildDhDong();
        break;
      case "search":
        aC(payload.data);
        break;
      case "compare":
        if (ae && ae.mo) {
          buildKdBang3();
          record3.target = payload.data;
          aw();
        }
        break;
      case "toast":
        buildToi(payload.data);
        break;
      case "reset":
        for (let aR of [ae, record5 && record5.w, record4 && record4.w, record6 && record6.w]) {
          if (aR) {
            aR.an();
          }
        }
        av();
        break;
      default:
    }
  });
}
export { buildKdCot as dung };
