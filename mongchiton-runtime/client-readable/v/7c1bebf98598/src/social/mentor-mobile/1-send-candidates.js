import { g as buildBo } from "../../character/character-details-mobile-kit.js";
import { a as d } from "../friends-mobile-kit.js";
import "../../items/bag-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  R as buildHopHoi,
  U as buildSao,
  p as t,
  q as u,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  d as type,
  e as NUMBERS,
  i as VALUE_8,
  j as D,
  k as VALUE_10,
  n as VALUE_16,
} from "../mentor-shop.js";
import "../../shops/prestige-labels.js";
import {
  a as XAC_NHAN,
  b as HUY_BO,
  g as buildAlert,
  l as getTextContent,
} from "../mentor-window-frame.js";
import "../../character/formula-details.js";
import "../team-window-frame.js";
import { b as getTextContent2 } from "../team-art.js";
import { b as S } from "../../character/attribute-details.js";
import "../../core/list-row.js";
import "../../ui-kit/window-bands.js";
import "../../character/avatar-picker.js";
import "../../ui-kit/shared-labels.js";
import "../../ui-kit/dom-helpers.js";
import "../../ui-kit/text-format.js";
import "../../items/expand-bag-prompt.js";
import "../../items/item-menu.js";
import "../../ui-kit/progress-bar.js";
import "../../ui-kit/text-fit.js";
import "../../ui-kit/tooltip-close-button.js";
import "../../items/item-actions.js";
import "../../items/item-store.js";
import "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/rich-text.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import "../../character/avatar-head-url.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import { x as getSrc2 } from "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
import { buildNen, buildNen2, buildNen3 } from "./2-build-nen.js";
function buildI(vao, a1, x, y, w, h) {
  let a6 = u(t("div", "msd-i msd-i-" + a1), { x: x, y: y, w: w, h: h });
  vao.append(a6);
  return a6;
}
function buildT(vao, text, a2, x, y, w, h) {
  let a7 = u(t("div", "msd-t " + (a2 || ""), text), { x: x, y: y, w: w, h: h });
  vao.append(a7);
  return a7;
}
function getTextContent3(a0) {
  return String(a0 || "")
    .split(/<br\s*\/?>/i)
    .map((item) =>
      item
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, "\x20")
        .trim(),
    )
    .filter(Boolean)
    .join("\x0a");
}
var icoPath = (iconBig) =>
  iconBig > 0 ? getSrc2("/res/data/ico_big/ico" + Math.floor(iconBig) + ".png") : "";
var F = (a0) => String(a0).replace(/[\s:：]+$/, "");
function it(vao, className, cuoi, x, y, w, h, a7, khe) {
  let a9 = buildAn(getBuff(t("button", className, cuoi), w, h, khe));
  a9.type = "button";
  u(a9, { x: x, y: y, w: w, h: h });
  a9.addEventListener("click", () => a7());
  vao.append(a9);
  return a9;
}
function buildNut2(vao, a1) {
  let nutElement = it(
      vao,
      "msd-nut msd-vuong",
      a1.dau,
      a1.x + 1,
      a1.y + 1,
      45,
      39,
      () => a1.go(1),
      { x: 4 },
    ),
    muiElement = u(t("button", "mhh-mui mhh-mui--trai"), { x: a1.x + 56, y: a1.y + 3 }),
    muiElement2 = u(t("button", "mhh-mui mhh-mui--phai"), { x: a1.x + 183.5, y: a1.y + 3 });
  for (let [neo, second] of [
    [muiElement, 2],
    [muiElement2, 3],
  ]) {
    neo.type = "button";
    getBuff(neo, 17.5, 35, { x: 12 });
    neo.addEventListener("click", () => a1.go(second));
    vao.append(neo);
  }
  let nutElement2 = it(
      vao,
      "msd-nut msd-vuong",
      a1.cuoi,
      a1.x + 212,
      a1.y + 1,
      45,
      39,
      () => a1.go(4),
      { x: 4 },
    ),
    soElement = buildT(vao, "1/1", "msd-so msd-giua", a1.x + 88.5, a1.y + 10, 80, 22);
  return {
    dat(a9, aa) {
      soElement.textContent = a9 + "/" + aa;
      for (let ab of [nutElement, muiElement]) {
        ab.classList.toggle("is-tat", a9 <= 1);
      }
      for (let ac of [muiElement2, nutElement2]) {
        ac.classList.toggle("is-tat", a9 >= aa);
      }
    },
  };
}
function Qt(a0) {
  let mentor = a0.game && a0.game.mentor;
  if (!mentor) {
    return;
  }
  a0.addStyle("css/m/hanh-ly.css");
  a0.addStyle("css/m/thu-khoa.css");
  a0.addStyle("css/m/cua-hang.css");
  a0.addStyle("css/m/su-do.css");
  d(a0);
  let a2 = false,
    a3 = () => {
      if (a2 || !mentor.ui()) {
        return;
      }
      a2 = true;
      buildNen2(a0, mentor);
      buildNen(a0, mentor);
      let a4 = sendCandidates(a0, mentor);
      buildNen3(a0, mentor);
      sendSetTitle(a0, mentor, a4);
      mentor.hooks.lead = (a5) => {
        buildHopHoi({
          tieuDe: a5.title,
          chu: a5.tip,
          dongY: a5.button,
          huy: a5.cancel,
          w: 450,
        }).then((result) => {
          if (result) {
            a5.run();
          }
        });
      };
    };
  a3();
  a0.bus.on("mentor:built", a3);
}
function sendSetTitle(a0, mentor, a2) {
  let { api } = mentor,
    a4 = api.t,
    a5 = mentor.ui(),
    a6 = mentor.tab(),
    view = t("div", "msd msd-tab msd-tab2"),
    a8 = (className, view, textContent) => {
      let av = t("div", className, textContent);
      view.append(av);
      return av;
    },
    view2 = a8("msd-t2-dau", view);
  a8("msd-t2 msd-ngoc msd-c-ten", view2, a4("#师徒名称"));
  a8("msd-t2 msd-ngoc msd-c-cap", view2, a4("#等级"));
  a8("msd-t2 msd-ngoc msd-c-hieu", view2, a4("#称号"));
  let parent = a8("mk-ds mk-bang msd-t2-ds", view),
    viewport = a8("msd-t2-view", parent),
    content = a8("msd-t2-cot", viewport),
    scroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: content,
      x: 0,
      y: 0,
      height: 300,
    }),
    t2Element = a8("msd-t2 msd-vang msd-dong-chu msd-t2-note", view),
    vao = a8("msd-t2-nut", view),
    vao2 = a8("msd-t2-nut", view),
    t2MenuElement = a8("msd-t2-menu hidden", view),
    id = 0,
    buildChon = () => {
      id = 0;
      t2MenuElement.classList.add("hidden");
      t2MenuElement.replaceChildren();
      content.querySelectorAll(".is-chon").forEach((item) => item.classList.remove("is-chon"));
    },
    ak = () => api.state.members.type === type;
  function sendSetTitle(ar) {
    let view = a8(
      "msd-tab-dong msd-t2-dong" + (ar.online ? "" : " is-off") + (id === ar.id ? " is-chon" : ""),
      content,
    );
    a8("msd-bg", view);
    if (ar.master) {
      a8("msd-i msd-i-tab-su msd-t2-su", view);
    }
    a8("msd-t2 msd-ten msd-c-ten", view, getTextContent(ar.name));
    a8("msd-t2 msd-gt msd-so msd-c-cap", view, String(ar.level));
    let au = !ak() && !ar.master,
      av = t("input", "msd-tieu-de msd-tieu-de2 msd-gt msd-c-hieu" + (au ? " is-sua" : ""));
    av.type = "text";
    av.maxLength = VALUE_8;
    av.autocomplete = "off";
    av.spellcheck = false;
    av.value = ar.title;
    av.readOnly = !au;
    av.tabIndex = au ? 0 : -1;
    if (au) {
      av.addEventListener("focus", () => {
        av.value = "";
      });
      av.addEventListener("input", () => {
        let aw = D(av.value);
        if (aw !== av.value) {
          av.value = aw;
        }
      });
      av.addEventListener("blur", () => {
        let trim = D(av.value.trim());
        if (trim === "") {
          av.value = ar.title;
          return;
        }
        api.send(NUMBERS.SetTitle, (writer) => writer.i32(ar.id).str(trim));
      });
      av.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          av.blur();
        } else {
          if (event.key === "Escape") {
            av.value = "";
            av.blur();
          }
        }
      });
      av.addEventListener("keyup", (event) => event.stopPropagation());
    }
    view.append(av);
    view.dataset.vlTap = "1";
    view.addEventListener("click", (event) => {
      if (event.target === av && au) {
        return;
      }
      if (id === ar.id) {
        buildChon();
        return;
      }
      buildChon();
      id = ar.id;
      view.classList.add("is-chon");
      if (ar.id === api.selfId()) {
        return;
      }
      let ax = a5.tab.menuItems(ar);
      if (ax.length > 0) {
        t2MenuElement.replaceChildren(
          ...ax.map((item) =>
            buildNut({
              chu: item.label,
              kieu: "nho",
              tat: !!item.tat,
              h: 80,
              khe: { y: 10 },
              onBam: () => {
                buildChon();
                item.run();
              },
            }),
          ),
        );
        t2MenuElement.classList.remove("hidden");
      }
    });
  }
  let am = (chu, vao, onBam, av) =>
      buildNut({
        kieu: av || "nho",
        chu: chu,
        h: 80,
        vao: vao,
        khe: { x: 10, y: 10 },
        onBam: onBam,
      }),
    vangElement = am(
      "",
      vao,
      () => {
        if (a5.finder.isOpen()) {
          a5.finder.close();
        } else {
          api.send(NUMBERS.Candidates, (writer) =>
            writer
              .u8(ak() ? 0 : 1)
              .i32(1)
              .u8(VALUE_10),
          );
        }
      },
      "nho-vang",
    ),
    ao = am(a4("#退出师门"), vao, () => {
      buildAlert(
        a0.ui,
        a4("#提示"),
        [a4("#您确认要退出师门吗？")],
        [
          { label: XAC_NHAN, run: () => api.send(NUMBERS.Leave) },
          { label: HUY_BO, run: () => {} },
        ],
      );
    }),
    ap = am(a4("#发放"), vao, () => api.send(ak() ? NUMBERS.TakeMedicine : NUMBERS.CraftMedicine));
  am(a4("#师徒声望商城"), vao2, () => a5.shop.open());
  am(
    "Nhận thưởng",
    vao2,
    () => {
      if (ak()) {
        a2.hoiThuong();
      } else {
        api.send(NUMBERS.ClaimExp);
      }
    },
    "nho-vang",
  );
  function render() {
    let members = api.state.members,
      as = ak();
    vangElement.datChu(a4(as ? "#拜师" : "#收徒"));
    ao.classList.toggle("hidden", !as);
    ao.datTat(members.rows.length === 0);
    ap.classList.toggle("hidden", as);
    ap.datTat(members.rows.length === 0);
    t2Element.textContent = a4(as ? "#徒弟每天可领取次强身药剂" : "#师傅每天可发放次强身药剂");
    if (!(
      document.activeElement &&
      document.activeElement.classList &&
      document.activeElement.classList.contains("msd-tieu-de2") &&
      view.contains(document.activeElement)
    )) {
      buildChon();
      content.replaceChildren();
      members.rows.forEach(sendSetTitle);
      scroll.update(content.offsetHeight, true);
    }
  }
  a5.tab.render = render;
  a6.view = view;
  a6.search = undefined;
  render();
  if (typeof a6.refresh == "function") {
    a6.refresh();
  }
}
function sendCandidates(a0, mentor) {
  let { api } = mentor,
    a3 = api.t,
    finder = mentor.ui().finder,
    frame = finder.frame,
    win = getWin({
      tieuDe: a3("#我要拜师"),
      x: 146,
      y: 34,
      w: 988,
      h: 674,
      tieuDeW: 385,
      ten: "msd msd-fi",
      onDong: () => frame.onClose(),
    }),
    vao = win.el;
  buildI(vao, "fi-nen", 164, 76, 952, 614);
  buildI(vao, "fi-nv", 210, 90, 321, 321).classList.add("msd-mo");
  buildI(vao, "xh-buc", 243.5, 372.7, 253.4, 99.2);
  let hinhElement = u(t("div", "msd-hinh"), {
    x: 370.2 - 115 * 1.6,
    y: 416 - 260 * 1.6,
    w: 0,
    h: 0,
  });
  hinhElement.style.transform = "scale(1.6)";
  hinhElement.append(finder.figure.node);
  vao.append(hinhElement);
  let record = {};
  for (let index = 0; index < 6; index++) {
    record[1 + index] = [176.5, 88 + 72 * index];
    record[7 + index] = [501.5, 88 + 72 * index];
  }
  record[14] = [267, 448];
  record[13] = [339, 448];
  record[VALUE_16] = [411, 448];
  let trangBiElement = u(t("div", "msd-trang-bi"), { x: 0, y: 0, w: 0, h: 0 });
  for (let [key, [x, y]] of Object.entries(record)) {
    let aG = Number(key);
    buildI(vao, aG === VALUE_16 ? "fi-o-nhan-cuoi" : "xh-o-" + aG, x, y, 62, 62);
    let slot = finder.slots.get(aG);
    if (slot) {
      slot.root.style.left = x + 2.2 + "px";
      slot.root.style.top = y + 2.2 + "px";
      trangBiElement.append(slot.root);
    }
  }
  vao.append(trangBiElement);
  let ab = buildBo(),
    sao = buildSao({ x: 432, y: 88, cap: 1, vao: vao });
  sao.el.dataset.vlTap = "1";
  getBuff(sao.el, 58, 57);
  sao.el.addEventListener("click", () => ab.hien(finder.star.counts));
  let vangElement = buildT(vao, "", "msd-vang", 189, 597, 215);
  buildNut({
    kieu: "nho-vang",
    chu: a3("#TA的资料"),
    x: 464,
    y: 592,
    w: 100,
    h: 40,
    vao: vao,
    khe: { y: 5 },
    onBam: () => finder.profile(),
  });
  buildT(vao, a3("#战斗力"), "msd-ngoc", 186, 645, 62);
  let soElement = buildT(vao, "", "msd-so msd-cam msd-giua", 258, 647.5, 99.5, 22);
  buildT(vao, a3("#武功境界").trim(), "msd-ngoc", 382.5, 645, 45);
  let soElement2 = buildT(vao, "", "msd-so msd-cam msd-giua", 437.5, 647.5, 116.5, 22),
    list = [
      [584, 200],
      [784, 80],
      [864, 120],
      [984, 120],
    ],
    ah = list.map(([x, w]) => buildT(vao, "", "msd-ngoc msd-giua", x, 93.5, w)),
    list2 = ["", "level", "count", "party"],
    text = "",
    ak = [1, 2, 3].map((item) =>
      it(
        vao,
        "msd-nut msd-mui",
        "",
        list[item][0] + list[item][1] - 20,
        106,
        16,
        8,
        () => {
          text = list2[item];
          finder.sortBy(text);
          buildSang();
        },
        { y: 14 },
      ),
    ),
    list3 = [];
  for (let index = 0; index < VALUE_10; index++) {
    let fiDongElement = u(t("div", "msd-fi-dong"), { x: 584, y: 127 + 47 * index, w: 520, h: 42 });
    fiDongElement.dataset.vlTap = "1";
    let cells = list.map(([first, w], index) => {
      let aO = u(
        t("div", "msd-t msd-giua" + (index === 1 || index === 2 ? " msd-so msd-gt" : " msd-ten")),
        { x: first - 584, y: index === 1 || index === 2 ? 10 : 7.5, w: w },
      );
      fiDongElement.append(aO);
      return aO;
    });
    fiDongElement.addEventListener("click", () => {
      let aL = Number(fiDongElement.dataset.id);
      if (aL) {
        finder.select(aL);
        buildSang();
      }
    });
    vao.append(fiDongElement);
    list3.push({ r: fiDongElement, cells: cells });
  }
  let nut = buildNut2(vao, {
      x: 709,
      y: 602,
      dau: a3("#首页"),
      cuoi: a3("#尾页"),
      go: (aL) => finder.turn(aL),
    }),
    tick = getTick({
      chu: "",
      x: 584,
      y: 646,
      bat: false,
      onDoi: () => finder.toggleAuto(),
      vao: vao,
    }),
    nut2 = buildNut({
      kieu: "nho-vang",
      chu: "",
      x: 974,
      y: 638,
      w: 130,
      h: 40,
      vao: vao,
      khe: { y: 5 },
      onBam: () => finder.ask(),
    }),
    ap = null;
  function buildSang() {
    if (!win.mo) {
      return;
    }
    let aL = finder.state(),
      aM = aL.type === 1;
    vangElement.textContent = a3(aM ? "#亲传弟子数" : "#上周在线时间");
    ah[0].textContent = a3("#姓名");
    ah[1].textContent = a3("#等级");
    ah[2].textContent = a3(aM ? "#徒弟数" : "#活跃度");
    ah[3].textContent = a3("#门派");
    ak.forEach((item, index) => item.classList.toggle("is-sang", text === list2[index + 1]));
    list3.forEach((item, index) => {
      let row = aL.rows[index];
      item.r.classList.toggle("hidden", !row);
      if (!row) {
        item.r.dataset.id = "";
        return;
      }
      item.r.dataset.id = String(row.id);
      item.r.classList.toggle("is-chon", row.id === aL.selected);
      item.cells[0].textContent = getTextContent(row.name);
      item.cells[1].textContent = String(row.level);
      item.cells[2].textContent = aM ? row.have + "/" + row.slot : String(row.slot);
      item.cells[3].textContent = getTextContent2(row.party);
    });
    nut.dat(aL.page, aL.pages);
    tick.datChu(a3(aM ? "#自动同意玩家的收徒请求" : "#自动同意玩家的拜师请求"));
    tick.datBat(!!api.state.self.auto);
    nut2.datChu(a3(aM ? "#拜师" : "#收徒"));
    nut2.datTat(aL.selected === 0);
    let aN = ap && ap.id === aL.selected ? ap : null;
    soElement.textContent = aN && aN.power >= 0 ? String(Math.round(aN.power)) : "";
    soElement2.textContent = aN ? String(Math.round(aN.kungfu)) : "";
    if (aN) {
      sao.datCap(S(finder.star.counts) + 1);
    }
  }
  let ar = false;
  frame.isOpen = () => win.mo;
  frame.open = () => {
    if (!ar) {
      win.hien();
    }
  };
  frame.setTitle = (aL) => win.tieuDe(aL);
  let onClose = frame.onClose;
  frame.onClose = () => {
    win.an();
    if (onClose) {
      onClose();
    }
  };
  let au = finder.show.bind(finder),
    av = false;
  finder.show = (aL) => {
    if (av) {
      av = false;
      ar = true;
      try {
        au(aL);
      } finally {
        ar = false;
      }
      aB();
      win2.hien();
      return;
    }
    ap = null;
    au(aL);
    buildSang();
  };
  let aw = finder.setInfo.bind(finder);
  finder.setInfo = (aL) => {
    aw(aL);
    if (aL.id === finder.state().selected) {
      ap = aL;
      buildSang();
    }
  };
  let ax = finder.renderSelf.bind(finder);
  finder.renderSelf = () => {
    ax();
    buildSang();
    aB();
  };
  let win2 = getWin({
    tieuDe: "Nhận thưởng",
    x: 674,
    y: 212,
    w: 473,
    h: 292,
    tieuDeW: 309,
    ten: "msd msd-nt",
  });
  buildI(win2.el, "nt-nen", 692, 254, 437, 232);
  buildT(win2.el, "Nhận thưởng EXP và Danh vọng", "msd-slab msd-giua", 795, 266, 231);
  buildT(win2.el, "Thưởng Danh vọng", "msd-nhan msd-giua", 744, 317, 140);
  let soElement3 = buildT(win2.el, "0", "msd-so msd-cam msd-giua", 894, 319.5, 183, 22);
  buildT(win2.el, "Thưởng kinh nghiệm", "msd-nhan msd-giua", 744, 361, 140);
  let soElement4 = buildT(win2.el, "0", "msd-so msd-cam msd-giua", 894, 363.5, 183, 22);
  buildNut({
    kieu: "nho-vang",
    chu: "Nhận EXP",
    x: 746,
    y: 424,
    w: 150,
    h: 40,
    vao: win2.el,
    khe: { x: 30 },
    onBam: () => {
      finder.claimExp();
      aB();
    },
  });
  buildNut({
    kieu: "nho-vang",
    chu: "Nhận danh vọng",
    x: 926,
    y: 424,
    w: 150,
    h: 40,
    vao: win2.el,
    khe: { x: 30 },
    onBam: () => {
      finder.claimPrestige();
      aB();
    },
  });
  function aB() {
    let aL = finder.state();
    soElement4.textContent = String(Math.round(aL.exp));
    soElement3.textContent = String(aL.prestige);
  }
  return {
    hoiThuong() {
      av = true;
      api.send(NUMBERS.Candidates, (writer) => writer.u8(0).i32(1).u8(VALUE_10));
    },
  };
}
export { F, Qt, buildI, buildNut2, buildT, getTextContent3, icoPath };
