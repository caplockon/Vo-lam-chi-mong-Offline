import { a as Retry } from "../character/achievement-requests.js";
import {
  a as e,
  b as i,
  c as buildAbs,
  d as buildBtn,
  i as p,
} from "../ui-kit/activity-item-slot.js";
import { a as s } from "../rendering/canvas-image.js";
import { c as t, e as u } from "./activity-readers.js";
import { j as VALUE_1, k as VALUE_22 } from "./activity-packets.js";
import { c as LABELS } from "../rewards/welfare-art.js";
import { f as buildMenu } from "../chat/chat-window-frame.js";
import { a as a3 } from "../ui-kit/title-tooltip.js";
import { V as Scroll, k as a5 } from "../ui-kit/art-loader.js";
import {
  l as a6,
  p as a7,
  s as LABELS2,
  t as getSrc,
  v as aa,
  w as buildBox,
  x as ac,
} from "../ui-kit/art-cache.js";
var RES_UI_HUODONG = "res/ui/huodong/",
  h = Object.freeze({
    bossBg: ["res/ui/UIditu/boss/bg.swf", "bg"],
    bossFrame: [LABELS2.UI, "ui.anqi.kuang"],
    listBg: ["res/ui/UIditu/richang/huodongyouhua.swf", "活动优化界面"],
    cardSelected: [RES_UI_HUODONG + "selected.swf", "选中状态"],
    cardHot: [RES_UI_HUODONG + "huore.swf", "huore"],
    cardClosed: [RES_UI_HUODONG + "weikaiqi.swf", "weikaiqi"],
  }),
  w = 180,
  h2 = 106,
  w2 = 69,
  h3 = 25,
  G = (activeId) => "" + RES_UI_HUODONG + (nt[activeId] ?? activeId) + ".swf",
  nt = { 27: 6 },
  file = RES_UI_HUODONG + "xinzeng.swf",
  Y = (award) => RES_UI_HUODONG + "jiangli/" + award + ".swf",
  ynHuodongPath = (kind) => "res/ui/ynHuodong/" + kind + ".swf",
  midPath = (model) => "res/data/avatar/clothes/mid" + model + ".tse",
  C = (model) => "mid" + model + ".stand",
  id = 0,
  VALUE_115 = 115,
  H_110 = 110,
  VALUE_72 = 72,
  VALUE_73 = 73,
  map = new Map(),
  Q = { fetchRes: a7, frame: s };
function Z(model) {
  let ae = map.get(model);
  if (!ae) {
    ae = ct(model)
      .catch(() => null)
      .then((result) => {
        if (!result) {
          map.delete(model);
        }
        return result;
      });
    map.set(model, ae);
  }
  return ae;
}
async function ct(model) {
  let file = midPath(model),
    af = a6(file),
    [first, second, third] = await Promise.all([
      af ? null : aa(file, C(model)),
      Q.fetchRes(file),
      import("../rendering/tse-decode.js"),
    ]);
  if ((!af && !first) || !second || !second.ok || !second.data) {
    return null;
  }
  let { statuses } = await third.decodeTseBuffer(second.data),
    statuse = statuses.find((statuse) => statuse.name === "stand"),
    part = statuse && statuse.parts && statuse.parts[0];
  if (!part || !(part.w > 0) || !(part.h > 0)) {
    return null;
  }
  if (af) {
    let url = await Q.frame(statuse, part);
    return url
      ? { url: url, sheetW: part.w, sheetH: part.h, sx: 0, sy: 0, w: part.w, h: part.h }
      : null;
  }
  return {
    url: getSrc(file, C(model), { version: first.version }),
    sheetW: first.entry.w,
    sheetH: first.entry.h,
    sx: part.sx,
    sy: part.sy,
    w: part.w,
    h: part.h,
  };
}
function buildRepeat(avatar, portrait) {
  let style = avatar.style;
  if (!portrait) {
    style.backgroundImage = "";
    style.width = "0";
    style.height = "0";
    return;
  }
  let ag = portrait.h !== H_110 ? H_110 / portrait.h : 1,
    ah = portrait.w > VALUE_115 ? VALUE_115 / portrait.w : 1,
    ai = Math.min(ag, ah),
    aj = portrait.w * ai,
    ak = portrait.h * ai;
  style.width = Math.round(aj) + "px";
  style.height = Math.round(ak) + "px";
  style.left = Math.round(VALUE_72 - aj / 2) + "px";
  style.top = Math.round(VALUE_73 - ak / 2) + "px";
  style.backgroundImage = 'url("' + portrait.url + "\x22)";
  style.backgroundRepeat = "no-repeat";
  style.backgroundSize = portrait.sheetW * ai + "px " + portrait.sheetH * ai + "px";
  style.backgroundPosition = -portrait.sx * ai + "px " + -portrait.sy * ai + "px";
}
var rt = "   Tên BOSS               Cấp         Bản đồ             Trạng thái           Đánh BOSS",
  parts = rt.trim().split(/ {2,}/),
  tt = { name: [2, 116], level: [120, 44], map: [166, 90], state: [258, 64], killer: [324, 91] },
  VALUE_20 = 20,
  CAP = "Cấp ",
  CHUA_HIEN = "(Chưa hiện)",
  DA_HIEN = "(Đã hiện)",
  TRANG_THAI_HIEN_TAI = "[Trạng thái hiện tại]",
  DOI_XUAT_HIEN = "[Đợi xuất hiện]",
  DOT_SAU = "Đợt sau:",
  DA_LAM_MOI = "[Đã làm mới]",
  SL_CON_LAI = "SL còn lại: ",
  VO_CONG = "[Võ công]",
  XAC_SUAT_ROI = "[Xác suất rơi]",
  XEM_TIN = "Xem tin",
  MAT = "Mật";
function emitLookOpen(ctx, row, event, ag) {
  let killerId = row.killerId,
    killer = row.killer;
  if (!killer || !row.killerOnline || !(killerId > 0)) {
    return;
  }
  let aj = killerId !== (ctx.game.self ? ctx.game.self.id : 0);
  buildMenu(
    ctx.ui,
    event.clientX,
    event.clientY,
    [
      { label: XEM_TIN, run: () => aj && ctx.bus.emit("look:open", { id: killerId }) },
      { label: MAT, run: () => aj && ctx.bus.emit("social:whisper", { name: killer }) },
    ],
    ag,
  );
}
var AbsView = class {
    constructor(actions, now) {
      this.actions = actions;
      this.now = now;
      this.loadPortrait = actions.portrait || Z;
      this.data = null;
      this.receivedAt = 0;
      this.selected = 0;
      this.autoAsked = false;
      this.retry = new Retry(now);
    }
    build(parent) {
      ac(parent, h.bossBg[0], h.bossBg[1]);
      this.avatar = e("div", "dl-abs ac-boss-avatar");
      let absElement = i(e("div", "dl-abs ac-boss-frame"), 10, 5);
      ac(absElement, h.bossFrame[0], h.bossFrame[1]);
      this.listView = i(e("div", "dl-abs ac-boss-list"), 150, 30, 415, 305);
      this.list = e("div", "ac-boss-inner");
      this.listView.append(this.list);
      this.detailView = i(e("div", "dl-abs ac-boss-detail dl-plain"), 10, 170, 115, 165);
      this.detail = e("div", "ac-boss-inner");
      this.detailView.append(this.detail);
      let absElement2 = i(e("div", "dl-abs ac-boss-head dl-blue50 dl-plain"), 150, 7, 415, 16),
        keys = Object.keys(tt);
      parts.forEach((part, index) =>
        absElement2.append(this.cell("span", "ac-boss-" + keys[index], part)),
      );
      parent.append(absElement2, this.avatar, absElement, this.listView, this.detailView);
      this.listScroll = new Scroll({
        parent: parent,
        viewport: this.listView,
        content: this.list,
        x: 570,
        y: 30,
        height: 305,
      });
      this.detailScroll = new Scroll({
        parent: parent,
        viewport: this.detailView,
        content: this.detail,
        x: 125,
        y: 170,
        height: 165,
      });
    }
    cell(x, ae, af) {
      let ag = e(x, ae, af),
        bossElement = ae.split("\x20")[0].replace("ac-boss-", ""),
        ai = tt[bossElement];
      if (ai) {
        ag.style.left = ai[0] + "px";
        ag.style.width = ai[1] + "px";
      }
      return ag;
    }
    request() {
      this.retry.ask();
      this.actions.request();
    }
    update(data) {
      this.data = data;
      this.receivedAt = this.now();
      this.retry.answered();
      this.autoAsked = false;
      if (!this.list) {
        return;
      }
      let selected = this.selected;
      this.selected = 0;
      buildRepeat(this.avatar, null);
      p(this.detail, []);
      this.detailScroll.update(0);
      p(
        this.list,
        data.rows.map((row) => this.rowNode(row)),
      );
      let firstElementChild = this.list.firstElementChild;
      this.listScroll.update(
        data.rows.length * ((firstElementChild && firstElementChild.offsetHeight) || VALUE_20),
      );
      let row = data.rows.find((row) => row.id === selected) || data.rows[0];
      if (row) {
        this.select(row.id);
      }
    }
    rowNode(row) {
      let bossRowElement = e("div", "ac-boss-row dl-plain");
      bossRowElement.dataset.id = String(row.id);
      let bossMapElement = this.cell("span", "ac-boss-map dl-green", row.map.trim());
      bossMapElement.addEventListener("click", (event) => {
        event.stopPropagation();
        this.actions.travel(row.sceneId, row.x, row.y);
      });
      let ag = row.percent > 0,
        ah = this.cell(
          "span",
          "ac-boss-killer " + (row.killerOnline ? "dl-white" : "ac-gray"),
          row.killer,
        );
      ah.addEventListener("click", (event) => this.actions.killerMenu(row, event));
      bossRowElement.append(
        this.cell("span", "ac-boss-name dl-blue", row.name),
        this.cell("span", "ac-boss-level dl-white", CAP + row.level),
        bossMapElement,
        this.cell(
          "span",
          "ac-boss-state " + (ag ? "dl-white" : "dl-orange"),
          ag ? DA_HIEN : CHUA_HIEN,
        ),
        ah,
      );
      bossRowElement.addEventListener("click", () => this.select(row.id));
      return bossRowElement;
    }
    select(selected) {
      let row = this.data && this.data.rows.find((row) => row.id === selected);
      if (row) {
        this.selected = selected;
        for (let af of this.list.children) {
          af.classList.toggle("is-selected", af.dataset.id === String(selected));
        }
        this.drawDetail(row);
        buildRepeat(this.avatar, null);
        if (row.model > 0) {
          this.loadPortrait(row.model).then((portrait) => {
            if (this.selected === selected) {
              buildRepeat(this.avatar, portrait);
            }
          });
        }
      }
    }
    drawDetail(row) {
      let getNextLine = (className, des) => e("div", className, des),
        cardNodes = [getNextLine("dl-white", TRANG_THAI_HIEN_TAI)];
      if (row.percent === 0) {
        this.nextLine = getNextLine("dl-orange", "");
        cardNodes.push(getNextLine("dl-orange", DOI_XUAT_HIEN), this.nextLine);
      } else {
        this.nextLine = null;
        cardNodes.push(
          getNextLine("dl-green", DA_LAM_MOI),
          getNextLine("dl-green", "" + SL_CON_LAI + row.percent + "%"),
        );
      }
      cardNodes.push(
        getNextLine("dl-white", VO_CONG),
        getNextLine("dl-blue50", "【" + row.skill + "】"),
        getNextLine("dl-white", XAC_SUAT_ROI),
        getNextLine("dl-blue50", row.des),
      );
      p(this.detail, cardNodes);
      this.tick();
      this.detailScroll.update(this.detail.offsetHeight || this.detail.scrollHeight || 0);
    }
    secondsLeft() {
      return this.data
        ? Math.max(0, this.data.secs - Math.floor((this.now() - this.receivedAt) / 1000))
        : 0;
    }
    tick() {
      if (this.retry.due()) {
        this.actions.request();
      }
      if (!this.data) {
        return;
      }
      let ad = this.secondsLeft();
      if (this.nextLine) {
        this.nextLine.textContent = "" + DOT_SAU + this.data.next + "\x20(" + u(ad) + ")";
      }
      if (ad === 0 && this.data.secs > 0 && !this.autoAsked) {
        this.autoAsked = true;
        this.request();
      }
    }
  },
  TRUOC = "Trước",
  SAU = "Sau",
  THOI_GIAN = "Thời gian: ",
  HOAT_DONG = "Hoạt động: ",
  DIEU_KIEN = "Điều kiện: ",
  name = "Chọn Hoạt động có thể xem thông tin chi tiết.",
  DEN_NHAN = "Đến nhận ",
  XONG = "Xong",
  DANG_THUC_HIEN = "Đang thực hiện",
  VALUE_2 = 2,
  AbsView2 = class {
    constructor(tab, actions, now) {
      this.tab = tab;
      this.actions = actions;
      this.now = now;
      this.page = 1;
      this.pages = 1;
      this.rows = [];
      this.receivedAt = 0;
      this.selected = -1;
      this.autoAsked = false;
      this.asking = 1;
      this.retry = new Retry(now);
    }
    build(ad) {
      let absElement = i(e("div", "dl-abs"), 0, 0);
      ac(absElement, h.listBg[0], h.listBg[1]);
      this.cards = i(e("div", "dl-abs"), 0, 0);
      this.prevBtn = i(
        buildBtn("dl-abs dl-small", TRUOC, LABELS.small, () => this.turn(-1)),
        238,
        228,
      );
      this.nextBtn = i(
        buildBtn("dl-abs dl-small", SAU, LABELS.small, () => this.turn(1)),
        312,
        228,
      );
      this.pageText = buildAbs("dl-white dl-plain", "1/1", 288 + VALUE_2, 228 + VALUE_2);
      let buildAbs2 = (ag) => {
        let box = i(e("div", "dl-abs ac-info"), ag + VALUE_2, 252 + VALUE_2),
          head = e("span", "dl-white"),
          greenStrongElement = e("span", "ac-green-strong");
        box.append(head, greenStrongElement);
        return { box: box, head: head, value: greenStrongElement };
      };
      this.timeInfo = buildAbs2(5);
      this.typeInfo = buildAbs2(238);
      this.condInfo = buildAbs2(426);
      this.desc = i(e("div", "dl-abs ac-desc dl-orange"), 5, 272, 583, 70);
      ad.append(
        absElement,
        this.cards,
        this.prevBtn,
        this.pageText,
        this.nextBtn,
        this.timeInfo.box,
        this.typeInfo.box,
        this.condInfo.box,
        this.desc,
        buildAbs("dl-orange ac-lead4", name, 190 + VALUE_2, 356 + VALUE_2),
      );
      this.setPage(1, 1);
    }
    request() {
      this.ask(this.page);
    }
    reset() {
      this.page = 1;
      this.selected = -1;
    }
    ask(asking) {
      this.asking = asking;
      this.retry.ask();
      this.actions.request(this.tab, asking);
    }
    turn(ad) {
      let ae = this.page + ad;
      if (ae >= 1 && ae <= this.pages) {
        this.ask(ae);
      }
    }
    setPage(page, pages) {
      this.page = page;
      this.pages = pages;
      this.pageText.textContent = page + "/" + pages;
      this.prevBtn.disabled = page <= 1;
      this.nextBtn.disabled = page >= pages;
    }
    update(ad) {
      if (ad.tab !== this.tab || !this.cards) {
        return;
      }
      this.rows = ad.rows;
      this.receivedAt = this.now();
      this.retry.answered();
      this.autoAsked = false;
      this.setPage(ad.page, Math.max(ad.pages, 1));
      this.cardNodes = ad.rows.map((row, index) => this.cardNode(row, index));
      p(this.cards, this.cardNodes);
      let index = -1;
      ad.rows.forEach((row, index2) => {
        if (row.open && row.isNew) {
          index = index2;
        }
      });
      if (index >= 0) {
        let luck = i(e("div", "dl-abs ac-card-new"), 0, 0, w, h2);
        this.cardNodes[index].children[0].after(luck);
        a5(luck, file, id, { mode: "tick" }).then((result) => {
          if (result) {
            i(luck, result.box.x, result.box.y, result.box.w, result.box.h);
          }
        });
      }
      this.selected = -1;
      if (ad.rows.length > 0 && ad.rows[0].open) {
        this.select(0);
      } else {
        this.showDetail(null);
      }
    }
    cardNode(row, index) {
      let absElement = i(
          e("div", "dl-abs ac-card"),
          (index % 3) * 191 + 15,
          Math.floor(index / 3) * 109 + 8,
          181,
          109,
        ),
        element = e("div", "dl-abs");
      buildBox(element, G(row.activeId), { id: id, w: w, h: h2 });
      absElement.append(element);
      if (row.hot && !t(row)) {
        let absElement2 = i(e("div", "dl-abs ac-card-hot"), 30, 40);
        ac(absElement2, h.cardHot[0], h.cardHot[1]);
        absElement.append(absElement2);
      }
      if (t(row)) {
        absElement.append(i(e("div", "dl-abs ac-card-doing", DANG_THUC_HIEN), 0, 52, w, 26));
      }
      let absElement2 = e("div", "dl-abs ac-card-mark hidden");
      ac(absElement2, h.cardSelected[0], h.cardSelected[1]);
      absElement.append(absElement2, buildAbs("ac-gold", row.name, 10 + VALUE_2, 8 + VALUE_2));
      if (row.counted) {
        absElement.append(
          buildAbs("dl-white ac-card-count", row.done + "/" + row.max, 135 + VALUE_2, 8 + VALUE_2),
        );
      }
      if (row.btn) {
        let disabled = row.counted && row.done === row.max,
          absElement2 = i(
            buildBtn("dl-abs dl-second", disabled ? XONG : DEN_NHAN, LABELS.second, () =>
              this.actions.go(row),
            ),
            102,
            78,
          );
        absElement2.disabled = disabled;
        absElement.append(absElement2);
      }
      if (row.open) {
        row.awards.forEach((award, index) => {
          let element = i(e("div", "dl-abs ac-card-award"), -7, 79 - 20 * index);
          buildBox(element, Y(award), { id: id, w: w2, h: h3 });
          absElement.append(element);
        });
      } else {
        let absElement2 = e("div", "dl-abs ac-card-closed");
        ac(absElement2, h.cardClosed[0], h.cardClosed[1]);
        absElement.append(absElement2);
      }
      absElement.addEventListener("click", () => {
        if (row.open) {
          this.select(index);
        }
      });
      return absElement;
    }
    select(selected) {
      this.selected = selected;
      this.cardNodes.forEach((cardNode, index) => {
        let element = cardNode.querySelector(".ac-card-mark");
        if (element) {
          element.classList.toggle("hidden", index !== selected);
        }
      });
      this.showDetail(this.rows[selected] || null);
    }
    showDetail(row) {
      let ae = (af, ag, ah) => {
        af.head.textContent = row ? ag : "";
        af.value.textContent = row ? ah : "";
      };
      ae(this.timeInfo, THOI_GIAN, row ? row.time : "");
      ae(this.typeInfo, HOAT_DONG, row ? row.type : "");
      ae(this.condInfo, DIEU_KIEN, row ? row.cond : "");
      this.desc.textContent = row ? row.text : "";
      this.desc.scrollTop = 0;
      this.tick();
      this.fitInfo();
    }
    fitInfo() {
      let list = [this.timeInfo.box, this.typeInfo.box, this.condInfo.box],
        list2 = [5, 238, 426],
        af = 570,
        max = 10,
        ah = (list2) =>
          list.forEach((item, index) => {
            item.style.left = list2[index] + VALUE_2 + "px";
          }),
        ai = () => list.map((item) => item.offsetWidth);
      for (let am of list) {
        am.classList.remove("ac-info-tight", "ac-info-cut");
        am.style.maxWidth = "";
        a3(am, "");
      }
      let aj = ai();
      if (
        list2[0] + aj[0] + max <= list2[1] &&
        list2[1] + aj[1] + max <= list2[2] &&
        list2[2] + aj[2] <= af
      ) {
        ah(list2);
        return;
      }
      let ak = () => {
        aj = ai();
        let an = af - list2[0] - aj[0] - aj[1] - aj[2],
          max2 = Math.max(max, an / 2);
        ah([list2[0], list2[0] + aj[0] + max2, list2[0] + aj[0] + aj[1] + 2 * max2]);
        return an >= 2 * max;
      };
      if (ak() || (list.forEach((item) => item.classList.add("ac-info-tight")), ak())) {
        return;
      }
      let box = this.condInfo.box;
      box.classList.add("ac-info-cut");
      box.style.maxWidth = Math.max(40, af - (box.offsetLeft - VALUE_2)) + "px";
      a3(box, box.textContent);
    }
    secondsLeft(row) {
      return !row || row.countdown === 0
        ? 0
        : Math.max(0, Math.abs(row.countdown) - Math.floor((this.now() - this.receivedAt) / 1000));
    }
    tick() {
      if (this.retry.due()) {
        this.actions.request(this.tab, this.asking);
      }
      let row = this.selected >= 0 ? this.rows[this.selected] : null;
      if (row && row.countdown !== 0) {
        let textContent = row.time + "\x20(" + u(this.secondsLeft(row)) + ")",
          af = textContent.length !== this.timeInfo.value.textContent.length;
        this.timeInfo.value.textContent = textContent;
        if (af) {
          this.fitInfo();
        }
      }
      if (
        !this.autoAsked &&
        this.rows.some((row) => row.countdown !== 0 && this.secondsLeft(row) === 0)
      ) {
        this.autoAsked = true;
        this.ask(this.page);
      }
    }
  };
function os(row) {
  return row.btnType === VALUE_1 && row.sceneId > 0
    ? { kind: "npc", sceneId: row.sceneId, tx: row.x, ty: row.y, npcId: row.npcId }
    : row.btnType === VALUE_22
      ? { kind: "panel", panel: row.panel }
      : null;
}
export {
  h as a,
  w as b,
  h2 as c,
  G as d,
  file as e,
  ynHuodongPath as f,
  id as g,
  Z as h,
  buildRepeat as i,
  emitLookOpen as j,
  AbsView as k,
  AbsView2 as l,
  os as m,
};
