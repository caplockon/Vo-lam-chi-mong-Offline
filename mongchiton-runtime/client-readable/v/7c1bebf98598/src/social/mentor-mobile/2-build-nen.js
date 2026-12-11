import "./1-send-candidates.js";
import { d as buildAnh } from "../friends-mobile-kit.js";
import { c as g, d as buildHop } from "../../items/bag-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  H as getMoneyBox,
  L as getLuckSo,
  ba as getHead,
  ea as getArea,
  p as t,
  q as u,
} from "../../ui-kit/mobile-window.js";
import { u as VALUE_999, v as I } from "../mentor-shop.js";
import { a as LABELS } from "../../shops/prestige-labels.js";
import { l as getTextContent } from "../mentor-window-frame.js";
import { b as getTextContent2 } from "../team-art.js";
import { a as getSrc } from "../../character/avatar-picker.js";
import { d as V } from "../../ui-kit/item-tooltip-bindings.js";
import { F, buildI, buildNut2, buildT, getTextContent3, icoPath } from "./1-send-candidates.js";
function buildNen(a0, mentor) {
  let { api } = mentor,
    a3 = api.t,
    rewards = mentor.ui().rewards,
    frame = rewards.frame,
    win = getWin({
      tieuDe: "Nhận thưởng",
      x: 311,
      y: 34,
      w: 659,
      h: 673,
      tieuDeW: 385,
      ten: "msd msd-rw",
      onDong: () => frame.onClose(),
    }),
    vao = win.el;
  buildI(vao, "rw-nen", 329, 76, 623, 613);
  buildT(
    vao,
    a3("#徒弟升级、出师、出师后每升级，您都将获得经验奖励。"),
    "msd-vang msd-giua msd-dong-chu",
    341,
    92,
    599,
  );
  buildT(
    vao,
    getTextContent3(
      a3(
        "getExpJiangLiPanel#温馨提示：请与徒弟们保持密切联系，您的关心不仅能给予他们升级的动力，也能给自己带来丰厚的收益。",
      ),
    ),
    "msd-cam msd-giua msd-dong-chu",
    341,
    130,
    599,
  );
  let list = [
    [351, 200],
    [551, 80],
    [631, 156],
    [787, 143],
  ];
  ["#姓名", "#等级"].forEach((item, index) =>
    buildT(vao, a3(item), "msd-ngoc msd-giua", list[index][0], 187.5, list[index][1]),
  );
  buildT(vao, "Thưởng kinh nghiệm", "msd-ngoc msd-giua", list[2][0], 187.5, list[2][1]);
  buildT(vao, "Thưởng danh vọng", "msd-ngoc msd-giua", list[3][0], 187.5, list[3][1]);
  let id = 0,
    area = getArea({
      x: 351,
      y: 221,
      w: 608,
      rong: 579,
      h: 277,
      dongCao: 42,
      khe: 5,
      kieu: "tron",
      vao: vao,
      veDong: (aj, ak, al) => {
        al.classList.add("msd-rw-dong");
        al.append(u(t("div", "msd-bg"), { x: 0, y: 0, w: 579, h: 42 }));
        al.classList.toggle("is-chon", aj.id === id);
        al.dataset.vlTap = "1";
        let list2 = [
          getTextContent(aj.name),
          String(aj.level),
          String(aj.exp),
          String(aj.prestige),
        ];
        list.forEach(([first, w], index) => {
          al.append(
            u(
              t(
                "div",
                "msd-t msd-giua " + (index === 0 ? "msd-ten" : "msd-so msd-gt"),
                list2[index],
              ),
              { x: first - 351, y: index === 0 ? 7.5 : 10, w: w },
            ),
          );
        });
        al.addEventListener("click", () => {
          id = aj.id;
          area.rows.forEach((row, index) => row.classList.toggle("is-chon", index === ak));
          nut2.datTat(false);
        });
      },
    }),
    nut = buildNut2(vao, {
      x: 511,
      y: 508,
      dau: a3("#首页"),
      cuoi: a3("#尾页"),
      go: (aj) => rewards.turn(aj),
    }),
    nut2 = buildNut({
      kieu: "nho",
      chu: a3("#领取"),
      x: 800,
      y: 508,
      w: 130,
      h: 40,
      vao: vao,
      khe: { x: 10 },
      onBam: () => id && rewards.claim(id),
    });
  nut2.datTat(true);
  buildT(vao, "Thưởng Danh vọng", "msd-nhan msd-giua", 371, 584, 125);
  let soElement = buildT(vao, "0", "msd-so msd-cam msd-giua", 506, 586.5, 122, 22);
  buildT(vao, "Thưởng kinh nghiệm", "msd-nhan msd-giua", 653, 584, 136);
  let soElement2 = buildT(vao, "0", "msd-so msd-cam msd-giua", 799, 586.5, 111, 22),
    finder = mentor.ui().finder;
  buildNut({
    kieu: "nho-vang",
    chu: "Nhận EXP",
    x: 475,
    y: 627,
    w: 150,
    h: 40,
    vao: vao,
    khe: { x: 15 },
    onBam: () => finder.claimExp(),
  });
  buildNut({
    kieu: "nho-vang",
    chu: "Nhận danh vọng",
    x: 655,
    y: 627,
    w: 150,
    h: 40,
    vao: vao,
    khe: { x: 15 },
    onBam: () => finder.claimPrestige(),
  });
  function ag() {
    let aj = rewards.state();
    if (!aj.rows.some((row) => row.id === id)) {
      id = 0;
    }
    nut2.datTat(id === 0);
    area.datDs(aj.rows, false);
    nut.dat(aj.page, aj.pages);
    let ak = finder.state();
    soElement.textContent = String(ak.prestige);
    soElement2.textContent = String(Math.round(ak.exp));
  }
  frame.isOpen = () => win.mo;
  frame.open = () => win.hien();
  let onClose = frame.onClose;
  frame.onClose = () => {
    win.an();
    if (onClose) {
      onClose();
    }
  };
  let ai = rewards.show.bind(rewards);
  rewards.show = (aj) => {
    ai(aj);
    ag();
  };
}
function buildNen2(a0, mentor) {
  let { api } = mentor,
    a3 = api.t,
    shop = mentor.ui().shop,
    frame = shop.frame,
    { cuaSoHoi, dongHop } = buildHop(),
    win = getWin({
      tieuDe: a3("#师徒声望商城"),
      x: 217,
      y: 48,
      w: 845,
      h: 638,
      tieuDeW: 385,
      ten: "msd msd-shop",
      onDong: () => frame.onClose(),
    }),
    vao = win.el;
  buildI(vao, "sh-nen", 235, 90, 809, 577);
  let area = getArea({
      x: 247,
      y: 102,
      w: 785,
      rong: 750,
      h: 487,
      dongCao: 130,
      khe: 10,
      kieu: "tron",
      vao: vao,
      veDong: (aj, ak, vao) => buildHangNen(aj, vao),
    }),
    ab = a3("#请勿囤积声望，声望会在每周一0点定时清空").replace(
      "Đứng tích điểmDanh",
      "Đừng tích điểm Danh",
    );
  win.them(u(t("div", "mdv-luu"), { x: 365, y: 594, w: 550, h: 27 }));
  win.them(u(t("div", "mdv-luu-chu", ab), { x: 375, y: 594, w: 530, h: 27 }));
  win.them(
    u(t("div", "mhl-nhan-tien mdv-nhan", a3("#师徒声望")), { x: 237, y: 637.5, w: 109, h: 27 }),
  );
  let moneyBox = getMoneyBox({ x: 356, y: 636, w: 154, h: 30, chu: "0", vao: vao });
  moneyBox.el.classList.add("mdv-so");
  function buildHangNen(aj, vao) {
    vao.append(
      u(t("div", "mdv-hang-nen"), { x: 0, y: 0, w: 750, h: 130 }),
      u(t("div", "mdv-ke"), { x: 490, y: 10, w: 1, h: 104 }),
    );
    let head = getHead({ x: 10, y: 10, hinh: icoPath(aj.iconBig), nhan: aj.name, vao: vao });
    V(head.el, () => (aj.item > 0 ? { id: aj.item } : null));
    let am = (className, ap, x, y, w, h) =>
      vao.append(u(t("div", className, ap), { x: x, y: y, w: w, h: h }));
    am("mdv-ten", aj.name, 80, 10, 410, 27);
    am("mdv-dung", aj.useDesc, 80, 37, 410, 27);
    am("mdv-mota", aj.desc, 80, 64, 410, 50);
    am("mhl-nhan-tien mdv-nhan", F(LABELS["声望类型："]), 500, 11.5, 106, 27);
    vao.append(getMoneyBox({ x: 616, y: 10, w: 124, h: 30, chu: "Sư đồ" }).el);
    am("mhl-nhan-tien mdv-nhan", F(LABELS["所需声望："]), 500, 46.5, 106, 27);
    let an = getMoneyBox({ x: 616, y: 45, w: 124, h: 30, chu: String(aj.price) }).el;
    an.classList.add("mdv-so");
    vao.append(an);
    vao.append(
      buildNut({ kieu: "nho", chu: a3("#购买"), x: 616, y: 80, w: 124, onBam: () => buildMua(aj) }),
    );
  }
  function ae() {
    if (win.mo) {
      moneyBox.datChu(String(api.state.self.prestige));
      area.datDs(shop.rows(), true);
      ah();
    }
  }
  frame.isOpen = () => win.mo;
  frame.open = () => {
    win.hien();
    ae();
  };
  frame.onClose = () => {
    win.an();
    dongHop();
    ag = null;
  };
  for (let aj of ["setList", "renderSelf", "bought"]) {
    let ak = shop[aj].bind(shop);
    shop[aj] = (...al) => {
      ak(...al);
      if (aj === "setList") {
        area.vs.setOffset(0);
      }
      ae();
    };
  }
  let af = shop.closeAll.bind(shop);
  shop.closeAll = () => {
    dongHop();
    ag = null;
    return af();
  };
  let ag = null,
    ah = () => {};
  function buildMua(al) {
    let name = a3("#师徒声望");
    ag = al;
    let win = cuaSoHoi({
      tieuDe: a3("#购买道具"),
      x: 403,
      y: 77,
      w: 454,
      h: 534,
      tieuDeW: 268,
      ten: "mdv-mua",
      onDong: () => {
        ag = null;
      },
    });
    g(win);
    win.el.firstChild.classList.add("mdv-che");
    win.them(u(t("div", "mdv-mua-nen"), { x: 423, y: 128, w: 414, h: 351 }));
    let head = getHead({ x: 435, y: 140, hinh: icoPath(al.iconBig), nhan: al.name, vao: win.el });
    V(head.el, () => (ag && ag.item > 0 ? { id: ag.item } : null));
    let ap = (name, x, y, w, className) =>
      win.them(u(t("div", className, name), { x: x, y: y, w: w, h: 27 }));
    ap("Tên vật phẩm", 503, 138, 110, "mch-hop-nhan");
    ap(al.name, 624, 138, 195, "mdv-gt");
    ap(F(LABELS["声望类型："]), 503, 179, 110, "mch-hop-nhan");
    ap(name, 624, 179, 195, "mdv-gt");
    ap(F(LABELS["所需声望："]), 503, 220, 110, "mch-hop-nhan");
    ap(String(al.price), 629, 222, 190, "mdv-gt mdv-gt-so");
    win.them(u(t("div", "mdv-mota mdv-mua-mota", al.useDesc), { x: 433, y: 267.5, w: 394, h: 54 }));
    ap(F(a3("#购买数量：")), 433, 347.5, 181, "mhl-nhan mdv-nhan-phai");
    let luckSo = getLuckSo({
      x: 624,
      y: 341.5,
      w: 93,
      khe: 10,
      min: 0,
      max: VALUE_999,
      giaTri: 1,
      vao: win.el,
      onDoi: () => ah(),
    });
    ap(F(a3("#总计将花费师徒声望：")), 433, 391.5, 181, "mhl-nhan mdv-nhan-phai");
    ap(F(a3("#当前师徒声望剩余：")), 433, 430.5, 181, "mhl-nhan mdv-nhan-phai");
    let gtElement = u(t("div", "mdv-gt mdv-gt-so"), { x: 629, y: 393, w: 190, h: 27 }),
      gtElement2 = u(t("div", "mdv-gt mdv-gt-so"), { x: 629, y: 432, w: 190, h: 27 }),
      thieuElement = u(t("div", "mdv-thieu", a3("#很抱歉，您的") + name + a3("#不足")), {
        x: 503,
        y: 489,
        w: 275,
        h: 27,
      });
    win.them(gtElement, gtElement2, thieuElement);
    let nut = buildNut({
      kieu: "to",
      chu: a3("#购买"),
      x: 530,
      y: 526,
      w: 200,
      vao: win.el,
      onBam: () => {
        let giaTri = luckSo.giaTri,
          ax = ag;
        ag = null;
        dongHop();
        if (ax && giaTri > 0) {
          shop.buy(ax.id, giaTri);
        }
      },
    });
    ah = () => {
      if (!ag) {
        return;
      }
      let aw = I(ag.price, luckSo.giaTri, api.state.self.prestige);
      gtElement.textContent = String(aw.total);
      gtElement2.textContent = String(api.state.self.prestige);
      thieuElement.classList.toggle("hidden", !aw.lack);
      nut.datTat(aw.lack);
    };
    ah();
    win.hien();
  }
  a0.bus.on("net:state", ({ state }) => {
    if (state === "closed") {
      dongHop();
      ag = null;
    }
  });
}
function buildNen3(a0, mentor) {
  let { api } = mentor,
    a3 = api.t,
    recommend = mentor.ui().recommend;
  for (let a5 of [recommend.masters, recommend.disciples]) {
    let a6 = function () {
        let af = a5.state();
        if (af.last) {
          vangElement.textContent = getTextContent3(a5.intro(af.last));
          area.datDs(af.last.rows, true);
        }
      },
      frame = a5.frame,
      disciple = a5.state().disciple,
      win = getWin({
        tieuDe: a3(disciple ? "#徒弟推荐" : "#师傅推荐"),
        x: 365,
        y: 160,
        w: 556,
        h: 378,
        tieuDeW: 327,
        ten: "msd msd-rc",
        onDong: () => frame.onClose(),
      }),
      vao = win.el;
    buildI(vao, "rc-nen", 383, 197, 520, 273);
    let vangElement = buildT(
        vao,
        "",
        "msd-vang msd-giua msd-dong-chu msd-rc-dan",
        448,
        209,
        390,
        90,
      ),
      area = getArea({
        x: 395,
        y: 300,
        w: 525,
        rong: 496,
        h: 158,
        dongCao: 74,
        khe: 10,
        kieu: "tron",
        vao: vao,
        veDong: (af, ag, vao) => {
          let ai = af.id === a5.state().selected;
          vao.classList.toggle("is-chon", ai);
          vao.classList.add("msd-rc-dong");
          vao.dataset.vlTap = "1";
          vao.dataset.id = String(af.id);
          buildI(vao, ai ? "rc-dong-chon" : "rc-dong", 0, 0, 496, 74);
          buildAnh(vao, 10, 10).datAnh(getSrc(af.head));
          let buildCam = (text, textContent, x, y, w, w2) => {
            buildT(vao, text, ai ? "msd-cam" : "msd-ngoc", x, y, w);
            buildT(vao, ":\x20" + textContent, "msd-vang", x + 46, y, w2);
          };
          buildCam(a3("#姓名"), getTextContent(af.name), 84, 10, 40, 160);
          buildCam(a3("#等级"), String(af.level), 264, 10, 40, 100);
          buildCam(a3("#门派"), getTextContent2(af.party), 264, 37, 40, 100);
          buildNut({
            kieu: ai ? "nho-vang" : "nho",
            chu: a3("#查看"),
            x: 406,
            y: 17,
            w: 80,
            h: 40,
            vao: vao,
            khe: { x: 8 },
            onBam: () => a0.bus.emit("look:open", { id: af.id }),
          });
          vao.addEventListener("click", (event) => {
            if (!(event.target.closest && event.target.closest(".mk-nut"))) {
              a5.select(af.id);
              a6();
            }
          });
        },
      }),
      nut = buildNut({
        kieu: "nho-vang",
        chu: a3(disciple ? "#收徒" : "#拜师"),
        x: 493,
        y: 478,
        w: 130,
        h: 40,
        vao: vao,
        khe: { x: 20 },
        onBam: () => a5.ask(),
      });
    buildNut({
      kieu: "nho",
      chu: a3("#取消"),
      x: 663,
      y: 478,
      w: 130,
      h: 40,
      vao: vao,
      khe: { x: 20 },
      onBam: () => frame.close(),
    });
    nut.classList.add("mk-nut--rc");
    frame.isOpen = () => win.mo;
    frame.open = () => win.hien();
    frame.onClose = () => win.an();
    let ae = a5.show.bind(a5);
    a5.show = (af) => {
      ae(af);
      a6();
    };
  }
}
export { buildNen, buildNen2, buildNen3 };
