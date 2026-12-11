import { b as c } from "../../character/character-panel-mobile-kit.js";
import "../wedding-feast-mobile-kit.js";
import { g as buildBo } from "../../character/character-details-mobile-kit.js";
import "../../activities/activity-mobile-kit.js";
import {
  U as buildSao,
  X as buildDs,
  Y as n,
  Z as buildKdRong,
  _ as r,
  ba as getHead,
  n as v,
  p,
  q as w,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { m as F, n as buildItem } from "../../character/other-player-window.js";
import { g as buildRich, i as I, j as J, k as buildSlot } from "../wedding-kit.js";
import "../team-formations.js";
import "../../character/potential-points.js";
import "../feast-window-frame.js";
import { b as O } from "../../character/character-window.js";
import "../../ui-kit/hover-tip.js";
import "../../character/other-attributes.js";
import "../../character/formula-details.js";
import { g as buildAlert } from "../team-window-frame.js";
import "../team-art.js";
import "../../ui-kit/cross-server-mask.js";
import "../../ui-kit/stat-bar.js";
import "../../items/worn-equipment.js";
import "../../rendering/avatar-figure.js";
import "../../rendering/avatar-parts.js";
import { b as W } from "../../character/attribute-details.js";
import "../../rendering/canvas-image.js";
import "../../activities/activity-readers.js";
import "../../activities/activity-packets.js";
import "../../rewards/welfare-art.js";
import "../../ui-kit/window-bands.js";
import "../../guild/guild-art.js";
import { a as LABELS5 } from "../../ui-kit/shared-labels.js";
import "../../ui-kit/dom-helpers.js";
import { a as LABELS6, e as Z } from "../../ui-kit/text-format.js";
import "../../items/item-menu.js";
import "../../ui-kit/tooltip-close-button.js";
import "../../items/item-store.js";
import "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../character/avatar-head-url.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
var VALUE_1_6 = 1.6;
var Se = (() => {
  let record = {};
  for (let index = 0; index < 6; index++) {
    record[1 + index] = [305.7, 100.2 + 72 * index];
    record[7 + index] = [598.2, 100.2 + 72 * index];
  }
  record[13] = [452.2, 460.2];
  record[16] = [524.2, 460.2];
  record[14] = [344.2, 532.2];
  return record;
})();
var VALUE_481 = 481;
var VALUE_440 = 440;
var WUGONG_TYPE_5 = 5;
var WUGONG_TYPE_6 = 6;
var VALUE_450 = 450;
var LABELS = {
  purple: "hn-c-tim",
  orange: "hn-c-vang",
  green: "hn-c-xanh",
  blue: "hn-c-lam",
  yellow: "hn-c-vang",
  white: "",
  red: "hn-c-do",
};
function buildKdCuon2(a1, vao, page) {
  a1.addStyle("css/m/thuoc-tinh.css");
  a1.addStyle("css/m/hon-nhan.css");
  let weddingM = a1.game.weddingM,
    api = weddingM.api,
    a6 = api.t,
    a7 = (b3) =>
      String(b3 || "")
        .replace(/\s+/g, "\x20")
        .trim(),
    a8 = v().hit / 40,
    a9 = buildDs({ vao: vao, ten: "mtd-kd-cuon" });
  vao.vs = a9.vs;
  vao.capNhat = () => a9.capNhat(true);
  let noi = n("hn-kd-luoi", "", a9.noi);
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(() => a9.capNhat(true)).observe(noi);
  }
  let buildKdTieu = (name, noi) => n("mk-kd-tieu hn-kd-tieu", name, noi),
    trangPcElement = p("div", "mtd-trang-pc hn-trai-pc hidden");
  trangPcElement.append(page);
  vao.append(trangPcElement);
  let noi2 = n("hn-huong", "", noi),
    ae = (...b3) => b3.map((item) => LABELS[item]),
    buildKdCot = (name, item) => {
      let noi = n("mk-kd-cot hn-kd-cot", "", noi2);
      buildKdTieu(name, noi);
      let slabElement = n("hn-slab", "", noi);
      slabElement.append(item);
      return slabElement;
    };
  buildKdCot(
    "Hướng dẫn kết hôn",
    buildRich(
      a6("MyConsort#选择一个您心仪的另一半"),
      ae("purple", "purple", "purple", "purple", "purple", "orange", "orange"),
      "",
    ),
  );
  buildKdCot(
    "Lợi ích nhận được",
    buildItem(
      buildRich(
        a6("MyConsort#和合双修"),
        ae(
          "green",
          "green",
          "green",
          "green",
          "orange",
          "orange",
          "orange",
          "orange",
          "orange",
          "blue",
          "blue",
          "blue",
        ),
        "",
      ),
    ),
  );
  let noi3 = n("hn-ban-doi hidden", "", noi),
    noi4 = n("mk-kd-cot hn-kd-cot hn-kd-phai", "", noi),
    ai = (vao) => getHead({ co: 46 * a8, vao: vao });
  buildKdTieu("Võ học Phu Thê", noi4);
  let vao2 = n("hn-kd-o", "", noi4),
    ak = [0, 1, 2, 3].map(() => ai(vao2)),
    vao3 = n("mk-kd-hang", "", noi4);
  n("mk-kd-tieu hn-kd-tieu mk-kd-gian", "Lời thì thầm", vao3);
  let kdRong = buildKdRong({
      chu: a7(a6("MyConsort#新增轻语")),
      vao: vao3,
      onBam: () => api.send(891, (writer) => writer.u8(0)),
    }),
    record = { noi: n("hn-tham-ds", "", noi4) },
    noi5 = n("mk-kd-hang hn-kd-ngoc", "", noi4),
    noi6 = n("mk-kd-cot", "", noi5);
  buildKdTieu("Ngọc bội", noi6);
  let list = [ai(n("hn-kd-o", "", noi6))],
    noi7 = n("mk-kd-cot", "", noi5);
  buildKdTieu("Năng lực", noi7);
  let vao4 = n("hn-kd-o", "", noi7);
  list.push(ai(vao4), ai(vao4), ai(vao4));
  list[1].el.classList.add("hn-o-an");
  let vao5 = n("hn-kd-nut", "", noi4),
    av = (chu, onBam) => buildKdRong({ chu: chu, vao: vao5, onBam: onBam }),
    aw = av(a7(a6("MyConsort#更换玉佩")), () => weddingM.panels.swap.show()),
    ax = av(a7(a6("MyConsort#一纸休书")), () => weddingM.panels.divorce.open()),
    ay = av(a7(a6("#TA的资料")), () => {
      let spouse = api.state.info && api.state.info.spouse;
      if (spouse && a1.game.look) {
        a1.game.look.open(spouse.id);
      }
    }),
    az = av(a7(a6("MyConsort#举办婚宴")), () => a1.bus.emit("feast:open")),
    aA = av(a7(a6("MyConsort#TA的武功")), () => {}),
    aB = av("Hồng bao", () => {
      let b3 = a1.game.feast && a1.game.feast.panels();
      if (b3) {
        b3.gifts.toggle();
      }
    }),
    record2 = { node: null, at: 0 };
  function aD(node, b4) {
    node.addEventListener("click", () => {
      let now = performance.now();
      if (record2.node === node && now - record2.at < VALUE_450) {
        record2 = { node: null, at: 0 };
        b4();
      } else {
        record2 = { node: node, at: now };
      }
    });
  }
  function aE(id) {
    let skills = a1.game.skills;
    if (skills && typeof skills.useSongPhi == "function") {
      skills.useSongPhi(id);
    } else {
      api.send(897, (writer) => writer.i32(id));
    }
  }
  function buildSlot2(item, item2, b5, couple = null) {
    let slot = buildSlot(item2, b5, couple);
    slot.classList.add("hn-slot");
    item.el.querySelectorAll(".hn-slot").forEach((item) => item.remove());
    item.datDo({});
    item.el.append(slot);
    return slot;
  }
  function aG() {
    let skills = api.state.self.skills.filter((skill) => {
      let b5 = api.skill(skill);
      return !b5 || b5.wugongType === WUGONG_TYPE_5;
    });
    ak.forEach((item, index) => {
      item.el.querySelectorAll(".hn-slot").forEach((item) => item.remove());
      let skill = skills[index];
      if (skill === undefined) {
        return;
      }
      let item2 = api.skill(skill),
        node = buildSlot2(item, item2, false);
      if (item2 && item2.useway === 1 && item2.wugongType === WUGONG_TYPE_6) {
        aD(node, () => aE(skill));
      } else {
        if (a1.game.coupleSkill && a1.game.coupleSkill.has(skill)) {
          aD(node, () => a1.game.coupleSkill.cast(skill));
        }
      }
    });
  }
  function aH(b3) {
    list.forEach((item) => item.el.querySelectorAll(".hn-slot").forEach((item) => item.remove()));
    if (!b3) {
      return;
    }
    let b4 = api.state.self;
    I([b4.jade]);
    buildSlot2(list[0], api.item(b4.jade), true, J(b4));
    [...b4.skills]
      .sort((left, right) => right - left)
      .map((skill) => api.skill(skill))
      .filter((item) => item && item.wugongType === WUGONG_TYPE_6)
      .slice(0, 2)
      .forEach((item, index) => {
        let node = buildSlot2(list[2 + index], item, false);
        if (item.useway === 1) {
          aD(node, () => aE(item.id));
        }
      });
  }
  function renderWhispers() {
    record.noi.textContent = "";
    for (let whisper of api.state.whispers) {
      let thamElement = p("div", "hn-tham"),
        b5 =
          whisper.who === 1
            ? a6("XinzengqingyuListRender#您说")
            : a6("XinzengqingyuListRender#TA说"),
        thamDauElement = p("div", "hn-tham-dau");
      thamDauElement.append(
        p("span", "hn-c-lam", "[" + F(whisper.at) + "]\x20"),
        p("span", "hn-c-vang", a7(b5) + ":"),
      );
      thamElement.append(thamDauElement, p("div", "hn-tham-chu hn-c-lam", whisper.text));
      let thamXoaElement = p("button", "hn-tham-xoa", "+");
      thamXoaElement.type = "button";
      thamXoaElement.setAttribute("aria-label", "Xóa");
      thamXoaElement.addEventListener("click", (event) => {
        event.stopPropagation();
        buildAlert(
          a1.ui,
          [
            buildRich(a6("WeddingTeam_Mediator#您希望删除轻语"), ["wd-c-red"]).textContent,
            whisper.text.slice(0, 30),
          ],
          [
            {
              label: a6("#确定"),
              run: () => api.send(891, (writer) => writer.u8(2).i32(whisper.id)),
            },
            { label: a6("#取消"), run: () => {} },
          ],
        );
      });
      thamElement.append(thamXoaElement);
      record.noi.append(thamElement);
    }
    a9.capNhat(true);
  }
  let sheet = null,
    aK = (b3) =>
      Z(a6(b3), LABELS6.BLUE20).lines.map((line) =>
        line
          .map((item) => item.t)
          .join("")
          .split(/\s{2,}/)
          .map((item) => item.trim().replace(/[:：]\s*$/, ""))
          .filter(Boolean),
      ),
    aL = aK("MyConsort#配偶详细标题"),
    aM = aK("MyConsort#武功境界").flat(),
    noi8 = n("hn-nv-khung", "", noi3),
    noi9 = n("mk-kd-cot hn-kd-cot", "", noi3),
    vao6 = n("hn-nv-goc", "", noi8);
  vao6.append(w(p("div", "hn-i hn-i-pn-nv"), { x: 301, y: 97, w: 360, h: 495 }));
  let hinhElement = w(p("div", "mnv-hinh"), {
    x: VALUE_481 - 115 * VALUE_1_6,
    y: VALUE_440 - 260 * VALUE_1_6,
    w: 0,
    h: 0,
  });
  hinhElement.style.transform = "scale(" + VALUE_1_6 + ")";
  let trangBiElement = w(p("div", "hn-trang-bi"), { x: 0, y: 0, w: 0, h: 0 });
  vao6.append(hinhElement, trangBiElement);
  let aS = () => {
    let b3 = Math.min(noi8.clientWidth / 360, 1.15);
    if (b3 > 0) {
      noi8.style.height = 495 * b3 + "px";
      vao6.style.transform = "scale(" + b3 + ") translate(-301px, -97px)";
    }
  };
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(aS).observe(noi8);
  }
  let aT = buildBo(),
    sao = buildSao({ x: 534, y: 151, cap: 1, vao: vao6 });
  sao.el.dataset.vlTap = "1";
  getBuff(sao.el, 58, 57, { y: 6 });
  sao.el.addEventListener("click", () => sheet && aT.hien(sheet.star.counts));
  let buildKdDong = (noi, name, second, b6 = true) => {
      let vao = n("hn-kd-dong" + (b6 ? " mnv-dong" : ""), "", noi);
      n("mk-kd-nhan mnv-ngoc hn-kd-nhan", name, vao);
      if (!second) {
        let kdSoElement = n("mk-kd-so hn-kd-gt", "", vao);
        return {
          datChu: (textContent) => {
            kdSoElement.textContent = textContent;
          },
        };
      }
      let b8 = r({ vao: vao }),
        kdSoElement = n("mk-kd-so hn-kd-gt", "", vao);
      return {
        thanh: {
          datGiaTri: (item, item2) => {
            b8.datGiaTri(item, item2);
            kdSoElement.textContent = item2 > 0 ? O(item) + "/" + O(item2) : "";
          },
        },
        el: b8.el,
        datChu: () => {},
      };
    },
    buildMucChu = (name, b4) => {
      buildKdTieu(name, noi9).classList.add("mk-muc-chu");
      return b4.map(([name, second]) => buildKdDong(noi9, name, second));
    },
    mucChu = buildMucChu("Thông tin", [
      [(aL[0] || [])[2] || "Phái"],
      [LABELS5["帮派"]],
      [(aL[1] || [])[1] || LABELS5["配偶"]],
      [(aL[1] || [])[2] || "Thành tựu"],
      [LABELS5["当前经验"], 1],
      [LABELS5["需要真气"], 1],
    ]),
    mucChu2 = buildMucChu("Chỉ số", [
      [LABELS5["攻　　击"]],
      [LABELS5["防　　御"]],
      [LABELS5["暴　　击"]],
      [LABELS5["闪　　避"]],
      [LABELS5["攻击速度"]],
      [LABELS5["移动速度"]],
      [aM[0] || "Võ học", 1],
      [aM[1] || "Kinh mạch", 1],
      [aM[2] || "Cảnh giới", 1],
    ]),
    aZ = ["hn-sl", "hn-nl", "hn-tl"].map((item, index) => {
      let kdDong = buildKdDong(noi9, ["Sinh lực", "Nội lực", "Thể lực"][index], 1, false);
      kdDong.el.classList.add(item);
      return kdDong.thanh;
    });
  function buildVang() {
    let info = sheet && sheet.info;
    mucChu[0].datChu(info ? sheet.partyValue.textContent : "", "chu");
    mucChu[1].datChu(info ? info.guild : "");
    mucChu[2].datChu(info ? info.spouse : "");
    mucChu[3].datChu(info ? String(info.achieve) : "");
    if (info && info.level >= 120) {
      mucChu[4].thanh.datGiaTri(1, 1);
    } else {
      mucChu[4].thanh.datGiaTri(info ? info.exp : 0, info ? info.expNeed : 0);
    }
    mucChu[5].thanh.datGiaTri(info ? info.qi : 0, info ? info.qiMax : 0);
    [
      info && info.atk,
      info && info.def,
      info && info.crit,
      info && info.dodge,
      info && info.attackSpeed,
      info && info.moveSpeed,
    ].forEach((item, index) => mucChu2[index].datChu(info ? O(item) : ""));
    mucChu2[6].thanh.datGiaTri(info ? info.kungfu : 0, info ? info.kungfuMax : 0);
    mucChu2[7].thanh.datGiaTri(info ? info.meridian : 0, info ? info.meridianMax : 0);
    mucChu2[8].thanh.datGiaTri(info ? info.achieve : 0, info ? info.achieveMax : 0);
    [
      ["hp", "maxHp"],
      ["mp", "mpMax"],
      ["pp", "ppMax"],
    ].forEach(([first, second], index) =>
      aZ[index].datGiaTri(info ? Math.floor(info[first]) : 0, info ? Math.floor(info[second]) : 0),
    );
    sao.datCap(W(sheet ? sheet.star.counts : []) + 1);
  }
  function b1() {
    let sheet2 = weddingM.consort && weddingM.consort.sheet;
    if (!(sheet || !sheet2)) {
      sheet = sheet2;
      hinhElement.append(sheet2.flag.node, sheet2.figure.node);
      for (let [first, second] of sheet2.slotViews) {
        let b6 = Se[first];
        if (b6) {
          second.root.style.left = b6[0] + "px";
          second.root.style.top = b6[1] + "px";
          trangBiElement.append(second.root);
        }
      }
      c(sheet2, "setInfo", buildVang);
      c(sheet2, "clear", buildVang);
      c(sheet2.star, "set", buildVang);
    }
  }
  function render() {
    let b3 = api.state.self,
      info = api.state.info,
      b5 = b3.spouseId !== 0,
      spouse = b5 && info && info.tag === 2 && info.spouse;
    noi2.classList.toggle("hidden", b5);
    noi3.classList.toggle("hidden", !b5);
    b1();
    buildVang();
    for (let b7 of [kdRong, aw, ax]) {
      b7.datTat(!b5);
    }
    ay.datTat(!(spouse && a1.game.look));
    aA.datTat(true);
    az.datTat(!(b5 && a1.game.feast));
    aB.datTat(!(b5 && a1.game.feast));
    aG();
    aH(b5);
    renderWhispers();
    a9.capNhat(true);
  }
  weddingM.thePhoiNgau = { render: render, renderWhispers: renderWhispers };
  render();
  return { render: render };
}
var toiDa = 18;
var toiDa2 = 14;
var VALUE_11 = 11;
var VALUE_7 = 7;
var NUMBERS = [2.2, 1.6, 1, 0.8, 1.4];
var NUMBERS2 = [2, 1, 1.2];
var NUMBERS3 = [1.8, 1, 1.1, 1.4, 1.3];
var Cn = (a1) => String(a1 || "").trim();
export { Cn, NUMBERS, NUMBERS2, NUMBERS3, VALUE_11, VALUE_7, buildKdCuon2, toiDa, toiDa2 };
