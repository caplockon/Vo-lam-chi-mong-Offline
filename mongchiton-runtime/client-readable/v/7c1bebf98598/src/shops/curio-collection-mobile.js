import {
  A as getWin,
  F as buildNut,
  M as buildLopChuGiai,
  T as buildThanh,
  ea as getArea,
  p as j,
  q as m,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { f as o, g as p, j as buildAbs } from "./curio-collection.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = [556, 706, 826],
  NUMBERS2 = [150, 120, 200],
  VALUE_226 = 226,
  VALUE_567_5 = 567.5,
  y = 501.5,
  VALUE_5 = 5,
  LABELS = { suuTam: "Sưu tầm", huongDan: "Hướng dẫn", hopTieuDe: "Thông báo", dongY: "Đồng ý" },
  $ = (r) =>
    o(r)
      .map((item) => item.text)
      .join(""),
  IView = class {
    constructor(r, hooks) {
      this.t = r;
      this.hooks = hooks;
      this.sets = [];
      this.progress = new Map();
      this.selected = 0;
      this.openGrades = new Set();
      let win = getWin({
        tieuDe: r("#古玩套件收集"),
        x: 220,
        y: 84,
        w: 836,
        h: 582,
        tieuDeW: 327,
        ten: "mdc",
        onDong: () => {},
      });
      this.w = win;
      this.win = {
        get visible() {
          return win.mo;
        },
        open() {
          let flag = !win.mo;
          win.hien();
          if (flag) {
            hooks.open();
          }
        },
        close() {
          win.an();
        },
      };
      let getDong = (R) => {
          win.them(R);
          return R;
        },
        buildI = (R, x, y, w, h) =>
          getDong(m(j("div", "mdc-i mdc-i-" + R), { x: x, y: y, w: w, h: h })),
        getTen = (huongDan, U, x, y, w, h) =>
          getDong(m(j("div", "mdc-t " + (U || ""), huongDan), { x: x, y: y, w: w, h: h }));
      buildI("nen", 239, 129, 800, 517);
      getDong(m(j("div", "mdc-t mdc-giua"), { x: 288, y: 140, w: 200, h: 33 })).append(
        buildChu(LABELS.suuTam, "the-chon"),
      );
      let ten = getTen(LABELS.huongDan, "mdc-ngoc mdc-giua", 351, 549, 73, 27);
      ten.style.left = "351px";
      let ten2 = getTen(
        r("CurioCollectPanel#您可以将背包中的古玩分阶段提交"),
        "mdc-guide",
        250,
        586,
        275,
        50,
      );
      ten2.style.whiteSpace = "normal";
      this.ds = getArea({
        x: 250,
        y: 186,
        w: 275,
        h: 333,
        dongCao: 35,
        kieu: "tron",
        veDong: (R, U, V) => this.veDong(R, U, V),
      });
      let firstChild = this.ds.el.firstChild;
      firstChild.style.left = "35px";
      firstChild.style.width = "240px";
      this.ds.vs.node.style.left = "0px";
      win.them(this.ds.el);
      this.ten = getTen("", "mdc-vang", 566, 136, 165, 27);
      this.bar = buildThanh({ x: 736, y: 145, w: 280, h: 8, chu: "so", vao: win.el });
      this.thuong = getTen("", "mdc-vang mdc-thuong", 556, 189, 470, 27);
      let parts = r("CurioCollectPanel#需要套件")
        .trim()
        .split(/\s{2,}/);
      ["Yêu cầu", "Độ hoàn thiện", "Quái rơi"].forEach((item, index) =>
        getTen(
          parts[index] || item,
          "mdc-ngoc mdc-giua",
          NUMBERS[index],
          VALUE_226 + 4.5,
          NUMBERS2[index],
          27,
        ),
      );
      this.dong = getDong(j("div", "mdc-pane"));
      getTen(r("CurioCollectPanel#背包中的数量").trim(), "mdc-vang", 566, 464, 450, 27);
      this.o = getDong(j("div", "mdc-pane"));
      let buildTa = (neo, U) =>
        neo.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          buildLopChuGiai({ neo: neo, dong: [{ chu: $(U), kieu: "mo-ta" }] });
        });
      this.okBtn = buildNut({
        chu: r("CurioCollectPanel#提交物品").trim(),
        kieu: "to",
        x: 543,
        y: 581,
        w: 200,
        h: 65,
        vao: win.el,
        onBam: () => this.act(hooks.submit),
      });
      this.drawBtn = buildNut({
        chu: r("CurioCollectPanel#领取奖励").trim(),
        kieu: "vang",
        x: 839,
        y: 581,
        w: 200,
        h: 65,
        vao: win.el,
        onBam: () => this.act(hooks.reward),
      });
      buildTa(
        this.okBtn,
        "" + r("CurioCollectPanel#自动将背包中的古玩进行提交") + r("CurioCollectPanel#已提交数"),
      );
      buildTa(this.drawBtn, r("CurioCollectPanel#当收集进度为100%时"));
      this.renderContent();
    }
    act(r) {
      if (this.selected > 0) {
        r(this.selected);
      }
    }
    stateOf(id) {
      let t = this.progress.get(id);
      return t ? t.state : 1;
    }
    update(sets, progress) {
      this.sets = sets;
      this.progress = progress;
      if (
        this.selected !== -1 &&
        !sets.some((set) => set.id === this.selected) &&
        sets.length > 0
      ) {
        let set = sets
          .slice()
          .sort((left, right) => left.grade - right.grade || left.id - right.id)[0];
        this.selected = set.id;
        this.openGrades.add(set.grade);
      }
      this.render();
    }
    refresh() {
      if (this.win.visible) {
        this.renderContent();
      }
    }
    render() {
      this.renderTree();
      this.renderContent();
    }
    renderTree() {
      let r = [...new Set(this.sets.map((set) => set.grade))].sort((left, right) => left - right),
        items = [];
      for (let cap of r) {
        items.push({ cap: cap });
        if (this.openGrades.has(cap)) {
          this.sets.filter((set) => set.grade === cap).forEach((set) => items.push({ bo: set }));
        }
      }
      this.items = items;
      this.ds.datDs(items, true);
      this.ds.rows.forEach((row, index) =>
        row.classList.toggle(
          "mdc-chon",
          items[index].bo != null && items[index].bo.id === this.selected,
        ),
      );
      let v = this.ds.rows.reduce(
        (total, row) => total + 35 + (parseFloat(row.style.marginTop) || 0),
        0,
      );
      this.ds.vs.update(v, true);
    }
    veDong(r, v, w) {
      let x = this.t;
      w.classList.add("mdc-d");
      w.style.height = "35px";
      let item = v > 0 ? this.items[v - 1] : null;
      w.style.marginTop =
        (v === 0 ? 0 : (item && item.cap != null) || r.cap != null ? 3 : 1) + "px";
      w.dataset.vlTap = "1";
      if (r.cap != null) {
        let F = this.openGrades.has(r.cap);
        w.classList.add("mdc-cap", F ? "mdc-mo" : "mdc-dong");
        w.append(j("span", "mdc-cap-chu", r.cap + x("Shouji_ShoujiPlaneMediator#级收集")));
        w.addEventListener("click", () => {
          if (F) {
            this.openGrades.delete(r.cap);
          } else {
            this.openGrades.add(r.cap);
          }
          this.selected = -1;
          this.render();
        });
        return;
      }
      let C = r.bo,
        D = this.stateOf(C.id) === 1;
      w.classList.add("mdc-bo");
      w.append(
        j("span", "mdc-bo-ten", C.name),
        j(
          "span",
          "mdc-bo-tt " + (D ? "mdc-chua" : "mdc-xong"),
          "(" + x(D ? "#未完成" : "#已完成") + ")",
        ),
      );
      w.addEventListener("click", () => {
        this.selected = C.id;
        this.render();
      });
    }
    renderContent() {
      let r = this.t,
        set = this.sets.find((set) => set.id === this.selected);
      this.dong.textContent = "";
      this.o.textContent = "";
      if (!set) {
        this.ten.textContent = "";
        this.thuong.textContent = "";
        this.bar.datGiaTri(0, 0);
        this.okBtn.datTat(true);
        this.drawBtn.datTat(true);
        return;
      }
      let state = this.stateOf(set.id),
        w = this.progress.get(set.id);
      this.ten.textContent = set.name;
      this.thuong.textContent = (r("CurioCollectPanel#奖励") + set.rewardDesc).trim();
      let x = 0,
        z = 0;
      set.goods.slice(0, VALUE_5).forEach((good, index) => {
        let I = w && w.got.has(good.id) ? w.got.get(good.id) : 0,
          J = state === 1 && I < good.count,
          y2 = VALUE_226 + 36 * (index + 1) + 4.5,
          M = (x, w, a0) => {
            m(a0, { x: x, y: y2, w: w, h: 27 });
            this.dong.append(a0);
            return a0;
          };
        M(NUMBERS[0], NUMBERS2[0], j("div", "mdc-t mdc-xanh mdc-giua", good.name));
        let Q = M(NUMBERS[1], NUMBERS2[1], j("div", "mdc-t mdc-vang mdc-giua")),
          R = M(NUMBERS[2], NUMBERS2[2], j("div", "mdc-t mdc-xanh mdc-giua"));
        if (J) {
          Q.append(
            j("span", "mdc-so mdc-do", String(I)),
            j("span", "", "/"),
            j("span", "mdc-so", String(good.count)),
          );
          let linkElement = j("button", "mdc-link", good.monster);
          linkElement.type = "button";
          linkElement.addEventListener("click", () => this.hooks.go(good));
          R.append(linkElement);
          x += I;
        } else {
          Q.append(
            j("span", "mdc-so", String(good.count)),
            j("span", "", "/"),
            j("span", "mdc-so", String(good.count)),
          );
          R.textContent = good.monster;
          x += good.count;
        }
        z += good.count;
        let anchor = buildAbs(good.name, this.hooks.iconOf(good.id), this.hooks.bagCount(good.id));
        anchor.classList.add("mdc-o");
        m(anchor, { x: VALUE_567_5 + 97.5 * index, y: y });
        this.hooks.faceTip(anchor, good.id);
        this.o.append(anchor);
      });
      this.okBtn.datTat(state !== 1);
      this.drawBtn.datTat(state !== 3);
      if (state === 1) {
        this.bar.datGiaTri(x, z);
      } else {
        if (state === 3 || state === 2) {
          this.bar.datGiaTri(z, z);
        }
      }
    }
    alert(r) {
      let win = getWin({
        tieuDe: LABELS.hopTieuDe,
        x: 380,
        y: 130,
        w: 520,
        h: 440,
        tieuDeW: 202,
        hoaVan: false,
        ten: "mdc-hop",
      });
      win.el.dataset.stack = "modal";
      win.el.insertBefore(j("div", "mk-che"), win.el.firstChild);
      let bangElement = m(j("div", "mk-bang"), { x: 400, y: 169, w: 480, h: 280 }),
        hopChuElement = j("div", "mdc-hop-chu");
      hopChuElement.append(p(j("div"), r));
      bangElement.append(hopChuElement);
      win.them(bangElement);
      let onBam = () => win.huy();
      win.them(
        buildNut({ kieu: "to", chu: LABELS.dongY, x: 540, y: 470, w: 200, h: 65, onBam: onBam }),
      );
      win.nutDong.addEventListener("click", onBam);
      win.hien();
    }
  };
function emitShoujiMNoi(r) {
  let record = {};
  r.bus.emit("shouji:m-noi", record);
  if (record.dat) {
    r.addStyle("css/m/do-co.css");
    record.dat((u, hooks) => new IView(u, hooks));
  }
}
export { emitShoujiMNoi as dung };
