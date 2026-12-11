import {
  A as getWin,
  F as buildNut,
  S as buildLopLoiBao,
  p as h,
  q as i,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { a as Figure, i as getTextContent, k as u } from "../login/character-select.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/scrollbar.js";
import "../ui-kit/login-buttons.js";
import {
  A as getSrc,
  B as a1,
  E as getSrc2,
  F as getSrc3,
  G as a4,
  H as a5,
  v as a6,
  w,
  y as a7,
  z as a8,
} from "../login/character-creation.js";
import "./avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = ["shaolin", "quanzhen", "taohua", "gumu"],
  VALUE_500 = 500,
  VALUE_5 = 5,
  FF3A3A = "#ff3a3a",
  D = 0;
function nt(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
function getScreen(aa) {
  let parentNode = aa && aa.parentNode;
  return parentNode && parentNode.classList && parentNode.classList.contains("lg-screen")
    ? parentNode
    : document.querySelector(".lg-screen");
}
function X(element, node) {
  element.insertBefore(node, element.querySelector(":scope > .lg-alerts"));
}
function buildBat(aa) {
  D = Math.max(0, D + (aa ? 1 : -1));
  document.documentElement.classList.toggle("mv-bat", D > 0);
}
var NUMBERS = { x: 410, y: 164, w: 460 };
function getKhungAnh(aa, x, y, w, h2, khung) {
  let ag = i(h("div", "mv-o " + aa), { x: x, y: y, w: w, h: h2 });
  if (khung) {
    khung.append(ag);
  }
  return ag;
}
function buildChu(aa, textContent, x, y, w, khung) {
  let khungAnh = getKhungAnh("mv-chu " + aa, x, y, w, 27, khung);
  khungAnh.textContent = textContent;
  return khungAnh;
}
var node = null;
function buildNoi(element) {
  if (!node || !node.isConnected) {
    node = h("div", "mv-noi");
    X(element, node);
  }
  return node;
}
var NenView = class {
  constructor(aa, ab, onBam) {
    this.screen = getScreen(aa);
    this.node = h("div", "mv-nen");
    this.khung = buildFrame({ ten: "mv-khung " + ab });
    this.khung.style.zIndex = "0";
    this.node.append(this.khung);
    X(this.screen, this.node);
    buildBat(true);
    let khung = this.khung;
    getKhungAnh("mv-18", 415, 4, 229, 62, khung);
    getKhungAnh("mv-be", 461, 515, 358, 178, khung);
    let ae = NUMBERS.w / a1.body.w;
    this.cho = i(h("div", "mv-fig"), {
      x: NUMBERS.x - a1.body.x * ae,
      y: NUMBERS.y - a1.body.y * ae,
      w: 1000,
      h: 580,
    });
    this.cho.style.transform = "scale(" + ae + ")";
    this.hinh = new Figure(this.cho, this.cho);
    this.hinh.stand.remove();
    khung.append(this.cho);
    if (onBam) {
      khung.append(
        buildNut({
          chu: "Quay lại",
          kieu: "nho",
          x: 30,
          y: 30,
          w: 130,
          h: 40,
          onBam: onBam,
          nhan: "Quay lại",
        }),
      );
    }
  }
  hienPhai(id) {
    this.hinh.show(id);
    for (let index = 0; index < a1.standMc.frames; index++) {
      new Image().src = getSrc3(index);
    }
    let ab = w(id);
    for (let index = 0; index < ab.effect; index++) {
      new Image().src = getSrc2(ab.key, index);
    }
  }
  focus() {}
  destroy() {
    if (!this.xong) {
      this.xong = true;
      this.hinh.stop();
      this.node.remove();
      buildBat(false);
    }
  }
};
function buildPhai(key, x, y, khung, ae) {
  let khungAnh = getKhungAnh("mv-phai mv-phai--" + key, x, y, 260, 66, khung);
  khungAnh.classList.toggle("is-chon", !!ae);
  return getBuff(khungAnh, 260, 66);
}
function buildVang(aa, y, khung) {
  let selected = a4.selected,
    vangElement = i(h("img", "mv-vang hidden"), {
      x: aa + selected.x,
      y: y + selected.y,
      w: selected.w,
      h: selected.h,
    });
  vangElement.src = selected.url;
  vangElement.alt = "";
  vangElement.draggable = false;
  khung.append(vangElement);
  return vangElement;
}
function buildThanh(role, x, y, khung) {
  let khungAnh = getKhungAnh("mv-thanh", x, y, 256, 27, khung),
    capElement = h("span", "mv-cap");
  capElement.append("Cấp ", Object.assign(h("span", "mv-so"), { textContent: String(role.level) }));
  let tenElement = h("span", "mv-ten");
  tenElement.textContent = role.name;
  khungAnh.append(capElement, tenElement);
  return khungAnh;
}
var ChonView = class extends NenView {
    constructor(aa, ab, h) {
      super(aa, "mv-chon", h.onBack);
      this.h = h;
      this.now = h.now || (() => Date.now());
      this.rows = [];
      this.selected = null;
      this.lastClick = { time: 0, x: 0, y: 0 };
      let khung = this.khung;
      getKhungAnh("mv-tieu-nv", 928.5, 77, 251, 40, khung);
      let y = 127;
      for (let index = 0; index < 4; index++) {
        let role = ab[index];
        if (!role) {
          let buff = getBuff(getKhungAnh("mv-tao", 924, y, 260, 66, khung), 260, 66);
          buff.setAttribute("role", "button");
          buff.setAttribute("aria-label", "Tạo Nhân Vật");
          buff.addEventListener("click", () => h.onCreate());
          y += 76;
          continue;
        }
        let key = w(role.party).key,
          vang = buildVang(924, y, khung),
          phai = buildPhai(key, 924, y, khung, false),
          record = {
            role: role,
            e: phai,
            g: vang,
            thanh: buildThanh(role, 924, y + 62, khung),
            key: key,
          };
        phai.addEventListener("click", (event) => this.bamDong(record, event));
        this.rows.push(record);
        y += 104;
      }
      khung.append(
        buildNut({
          chu: "Phục hồi nhân vật",
          kieu: "nho",
          x: 290,
          y: 640,
          w: 200,
          h: 40,
          onBam: () => h.onRecover(),
          khe: { x: 20 },
        }),
        buildNut({
          chu: "Xuất chiến giang hồ",
          kieu: "vang",
          x: 510,
          y: 627,
          w: 260,
          h: 65,
          onBam: () => this.enter(),
          khe: { x: 20 },
        }),
        buildNut({
          chu: "Xóa bỏ nhân vật",
          kieu: "nho",
          x: 790,
          y: 640,
          w: 200,
          h: 40,
          onBam: () => this.selected && h.onDelete(this.selected.role),
          khe: { x: 20 },
        }),
      );
      this.select(this.rows[0]);
    }
    bamDong(record, event) {
      let clientX = event.clientX || 0,
        clientY = event.clientY || 0,
        now = this.now(),
        lastClick = this.lastClick;
      if (
        this.selected === record &&
        now - lastClick.time < VALUE_500 &&
        Math.abs(lastClick.x - clientX) < VALUE_5 &&
        Math.abs(lastClick.y - clientY) < VALUE_5
      ) {
        this.enter();
        return;
      }
      this.lastClick = { time: now, x: clientX, y: clientY };
      this.select(record);
    }
    select(selected) {
      if (selected) {
        this.selected = selected;
        for (let row of this.rows) {
          row.e.classList.toggle("is-chon", row === selected);
          row.g.classList.toggle("hidden", row !== selected);
        }
        this.hienPhai(selected.role.party);
      }
    }
    enter() {
      if (this.selected) {
        this.h.onEnter(this.selected.role);
      }
    }
  },
  TaoManView = class extends NenView {
    constructor(aa, h2) {
      super(aa, "mv-tao-man", h2.canReturn ? h2.onBack : h2.onLeave);
      this.h = h2;
      let khung = this.khung;
      getKhungAnh("mv-tieu-phai", 928.5, 77, 251, 40, khung);
      this.dong = LABELS.map((key, index) => {
        let phai = a6.find((item) => item.key === key),
          vang = buildVang(924, 127 + index * 76, khung),
          phai2 = buildPhai(key, 924, 127 + index * 76, khung, false);
        phai2.setAttribute("role", "button");
        phai2.setAttribute("aria-label", phai.name);
        phai2.addEventListener("click", () => this.chonPhai(phai));
        return { phai: phai, e: phai2, g: vang };
      });
      getKhungAnh("mv-tieu-anh", 868, 442, 372, 40, khung);
      this.khungAnh = getKhungAnh("mv-anh-chon", 884, 492, 48, 48, khung);
      this.anh = [];
      for (let index = 0; index < a7; index++) {
        let neo = i(h("img", "mv-anh"), {
          x: 884 + (index % 7) * 53,
          y: 492 + Math.floor(index / 7) * 53,
          w: 48,
          h: 48,
        });
        neo.alt = "";
        neo.draggable = false;
        getBuff(neo, 48, 48, { x: 5, y: 5 });
        neo.addEventListener("click", () => this.chonAnh(index));
        khung.append(neo);
        this.anh.push(neo);
      }
      getKhungAnh("mv-o-ten", 399, 588, 365, 30, khung);
      let input = i(h("input", "mv-nhap"), { x: 520, y: 588, w: 244, h: 30 });
      input.type = "text";
      input.maxLength = a5.name.maxChars;
      input.placeholder = "Nhập tên";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.addEventListener("keyup", (event) => {
        if (event.key === "Enter") {
          this.submit();
        }
      });
      khung.append(input);
      this.input = input;
      let buff = i(h("button", "mv-xuc-xac"), { x: 770, y: 587, w: 43, h: 33 });
      buff.type = "button";
      buff.setAttribute("aria-label", "Tên ngẫu nhiên");
      buff.style.backgroundImage = 'url("' + a5.random.up + "\x22)";
      getBuff(buildAn(buff), 43, 33);
      buff.addEventListener("click", () => h2.onRandomName());
      khung.append(
        buff,
        buildNut({
          chu: "Chấp nhận",
          kieu: "vang",
          x: 540,
          y: 638,
          w: 200,
          h: 65,
          onBam: () => this.submit(),
        }),
      );
      this.phai = null;
      this.anhChon = 0;
      this.chonPhai(a6[0]);
    }
    chonPhai(phai) {
      if (this.phai !== phai) {
        this.phai = phai;
        for (let ab of this.dong) {
          ab.e.classList.toggle("is-chon", ab.phai === phai);
          ab.g.classList.toggle("hidden", ab.phai !== phai);
        }
        this.anh.forEach((item, index) => {
          item.src = getSrc(phai.headSet, index);
        });
        this.chonAnh(0);
        this.hienPhai(phai.id);
      }
    }
    chonAnh(anhChon) {
      this.anhChon = anhChon;
      i(this.khungAnh, { x: 884 + (anhChon % 7) * 53, y: 492 + Math.floor(anhChon / 7) * 53 });
      this.anh.forEach((item, index) => item.classList.toggle("is-chon", index === anhChon));
    }
    setName(name) {
      this.input.value = name;
    }
    submit() {
      let text = this.input.value.normalize("NFC").trim();
      if (text === "") {
        this.h.onAlert("Hãy nhập tên nhân vật!");
        return;
      }
      this.h.onCreate({
        name: text,
        party: this.phai.id,
        head: a8(this.phai.headSet, this.anhChon),
      });
    }
  },
  BangView = class {
    constructor(aa, ab, ac) {
      let screen = getScreen(aa);
      this.w = getWin({
        tieuDe: "Phục hồi nhân vật",
        x: 380,
        y: 94,
        w: 510,
        h: 503,
        tieuDeW: 385,
        hoaVan: false,
        onDong: () => ac.onClose(),
      });
      buildNoi(screen).append(this.w.el);
      let khung = this.w.el;
      getKhungAnh("mv-bang", 398, 137, 474, 358, khung);
      for (let [textContent, x, w] of [
        ["Tên người chơi", 410, 200],
        ["Cấp", 610, 100],
        ["Xóa thời gian", 710, 150],
      ]) {
        buildChu("mv-dau", textContent, x, 153.5, w, khung);
      }
      this.ds = i(h("div", "mv-ds"), { x: 410, y: 187, w: 450, h: 240 });
      khung.append(this.ds);
      this.rows = [];
      this.selected = null;
      ab.forEach((item, index) => {
        let dongElement = i(h("div", "mv-dong"), { y: index * 48, w: 450, h: 43 }),
          dTenElement = i(h("span", "mv-d-ten"), { x: 0, w: 200 });
        dTenElement.textContent = item.name;
        let dCapElement = i(h("span", "mv-d-cap"), { x: 200, w: 100 });
        dCapElement.textContent = String(item.level);
        let dNgayElement = i(h("span", "mv-d-ngay"), { x: 300, w: 150 });
        dNgayElement.textContent = getTextContent(item.deletedAt);
        dongElement.append(dTenElement, dCapElement, dNgayElement);
        dongElement.addEventListener("click", () => this.chon(dongElement, item));
        this.ds.append(dongElement);
        this.rows.push(dongElement);
      });
      buildChu(
        "mv-ghi-chu",
        "Người chơi có thể khôi phục nhân vật bị xóa trong 30 ngày.",
        400,
        455,
        470,
        khung,
      ).setAttribute("role", "note");
      khung.append(
        buildNut({
          chu: "Xác định phục hồi",
          kieu: "to",
          x: 540,
          y: 512,
          w: 200,
          h: 65,
          onBam: () => this.selected && ac.onRestore(this.selected),
        }),
      );
      this.w.hien();
    }
    chon(aa, selected) {
      this.selected = selected;
      for (let row of this.rows) {
        row.classList.toggle("is-chon", row === aa);
      }
    }
    destroy() {
      this.w.huy();
    }
  };
function buildHop(textContent, ab) {
  let element = document.querySelector(".lg-screen"),
    khung = buildFrame({ ten: "mv-hop" });
  khung.dataset.stack = "none";
  buildNoi(element).append(khung);
  khung.append(h("div", "mk-che"));
  let ae = (ai) => {
    khung.remove();
    if (ab.onClose) {
      ab.onClose(ai);
    }
  };
  getKhungAnh("mv-hop-nen", 427.25, 201, 457.5, 278, khung);
  let role = ab.role,
    chu = buildChu("mv-hoi", textContent, 491, role ? 227 : 299, 331, khung);
  if (ab.color) {
    chu.style.color = FF3A3A;
  }
  if (role) {
    buildPhai(w(role.party).key, 526, 274, khung, true);
    buildThanh(role, 526, 336, khung);
  }
  khung.append(
    buildNut({
      chu: "Xác nhận",
      kieu: "to",
      x: 451,
      y: 388,
      w: 200,
      h: 65,
      onBam: () => ae(true),
      khe: { x: 10 },
    }),
    buildNut({
      chu: "Hủy",
      kieu: "to",
      x: 661,
      y: 388,
      w: 200,
      h: 65,
      onBam: () => ae(false),
      khe: { x: 10 },
    }),
  );
  let closeElement = buildAn(getBuff(h("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  closeElement.style.right = "auto";
  i(closeElement, { x: 841, y: 177 });
  closeElement.addEventListener("click", () => ae(false));
  khung.append(closeElement);
}
function st(aa, ab = {}) {
  let ac = Array.isArray(aa) ? aa : [aa];
  if (ab.confirm) {
    buildHop(ac[0], ab);
    return;
  }
  let node = buildLopLoiBao(ac.join("\x20"), { mau: ab.color ? FF3A3A : undefined, giu: true });
  node.style.zIndex = "1";
  X(document.querySelector(".lg-screen"), node);
  if (ab.onClose) {
    ab.onClose(true);
  }
}
async function lt() {
  await nt("css/m/nhan-vat.css");
  u.dat("chon", ChonView);
  u.dat("tao", TaoManView);
  u.dat("phucHoi", BangView);
  u.dat("hoi", st);
}
export { lt as dung };
