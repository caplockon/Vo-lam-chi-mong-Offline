import "./001-build-tostring.js";
import { d as buildBox, g as getGopKn } from "../game/network-and-world.js";
import {
  a as PACKET43,
  b as PACKET44,
  c as VALUE_146,
  d as VALUE_259,
  e as VALUE_010,
  f as VALUE_147,
  g as VALUE_261,
  h as readRecord85,
  i as readRecord86,
  j as writeRecord,
  k as a3d,
  l as PACKET45,
  m as readRecord87,
  n as readRecord88,
  o as readRecord89,
  p as a3i,
  q as PotentialPoints,
  r as PotentialPoints2,
} from "../character/potential-points.js";
import { c as WindowView8 } from "../character/character-window.js";
import { a as Tip2 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as readRecord134, e as Detail } from "../character/formula-details.js";
import {
  a as getSrc4,
  b as afq,
  c as HeadPickerView,
  d as afs,
} from "../character/avatar-picker.js";
import { a as LABELS113 } from "../ui-kit/shared-labels.js";
import { a as afw, b as afx, c as getTextContent21, d as afz } from "../ui-kit/dom-helpers.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { i as ajU, o as ak0, s as buildMwBack } from "../ui-kit/window-placement.js";
var S8 = (al1) => String(Math.round(al1));
function emitNotice2(bus) {
  let record = { exp: null, qi: null, siege: null, lunjian: null },
    emitNotice = (text, loai, al8) =>
      bus.emit("notice", { type: type6, text: text, tuCo: true, loai: loai, so: al8 }),
    gopKn = getGopKn((al6) =>
      emitNotice(LABELS113["Fight_proxy#经验"] + S8(al6), "exp", Math.round(al6)),
    );
  function al5(loai, al7, al8) {
    let al9 = Number(al7);
    if (!Number.isFinite(al9)) {
      return;
    }
    let ala = record[loai];
    record[loai] = al9;
    if (ala !== null && al9 - ala >= 0.5) {
      if (loai === "exp") {
        gopKn.them(al9 - ala);
        return;
      }
      emitNotice(al8 + S8(al9 - ala), loai, Math.round(al9 - ala));
    }
  }
  bus.on("self:info", () => {
    record.exp = record.qi = record.siege = record.lunjian = null;
    gopKn.xoa();
  });
  bus.on("self:attr", (payload) => {
    if (payload) {
      al5("exp", payload.exp, LABELS113["Fight_proxy#经验"]);
    }
  });
  bus.on("zhenqi", (payload) => {
    if (payload) {
      al5("qi", payload.now, LABELS113["Fight_proxy#真气"]);
    }
  });
  bus.on("attr:info", (payload) => {
    if (payload) {
      al5("siege", payload.prestige, LABELS113["城战声望"] + "+");
    }
  });
  bus.on("arena:prestige", (payload) => {
    if (payload) {
      al5("lunjian", payload.value, LABELS113["论剑声望"] + "+");
    }
  });
}
var WindowView = class {
  constructor(al1, plan, actions) {
    this.plan = plan;
    this.actions = actions;
    this.level = 1;
    this.busy = false;
    this.root = afw("div", "cp-window cp-reset hidden");
    let titleElement = afw("div", "cp-title cp-skin");
    titleElement.appendChild(afw("span", "cp-title-text", "Tẩy điểm"));
    titleElement.appendChild(afx("cp-close", "×", "", () => this.close()));
    this.root.appendChild(titleElement);
    let resetBodyElement = afw("div", "cp-reset-body cp-skin"),
      resetTextElement = afw("div", "cp-reset-text");
    resetTextElement.appendChild(
      afw("div", "cp-reset-intro", "Tẩy điểm: hoàn trả lại điểm đã phân phối."),
    );
    resetTextElement.appendChild(
      afw("div", "cp-reset-intro", "Cấp dưới 31 có thể tẩy điểm miễn phí."),
    );
    resetTextElement.appendChild(
      afw("div", "cp-reset-note", "Cấp 31 trở đi tẩy điểm cần có Tẩy Tủy Đơn."),
    );
    resetTextElement.appendChild(
      afw(
        "div",
        "cp-hint",
        'Có thể đến chỗ NPC "Thần Y" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí',
      ),
    );
    resetBodyElement.appendChild(resetTextElement);
    resetBodyElement.appendChild(afw("div", "cp-reset-bg"));
    this.rows = a3i.map((item, index) => {
      let alf = afw("div", "cp-point-row cp-point-row" + index);
      alf.appendChild(afw("span", "cp-label", item.short));
      let have = afw("span", "cp-point-value", "0");
      alf.appendChild(have);
      let take = afw("span", "cp-point-pending cp-point-minus");
      alf.appendChild(take);
      let ali = (alm) => () => {
          if (alm()) {
            this.render();
          }
        },
        remove = [
          afx(
            "cp-btn cp-b-sub",
            "−1",
            "Tẩy 1 điểm " + item.name,
            ali(() => this.plan.remove(index, 1)),
          ),
          afx(
            "cp-btn cp-b-back",
            "Hết",
            "Tẩy toàn bộ điểm " + item.name,
            ali(() => this.plan.removeAll(index)),
          ),
        ],
        keep = [
          afx(
            "cp-btn cp-b-add",
            "+1",
            "Giữ lại 1 điểm " + item.name,
            ali(() => this.plan.keep(index, 1)),
          ),
          afx(
            "cp-btn cp-b-all",
            "Hoàn",
            "Giữ nguyên điểm " + item.name,
            ali(() => this.plan.keepAll(index)),
          ),
        ],
        pointButtonsElement = afw("span", "cp-point-buttons");
      for (let alm of remove.concat(keep)) {
        pointButtonsElement.appendChild(alm);
      }
      alf.appendChild(pointButtonsElement);
      resetBodyElement.appendChild(alf);
      return { have: have, take: take, remove: remove, keep: keep };
    });
    resetBodyElement.appendChild(
      afw("div", "cp-reset-hint", "Hãy nhấp chọn nút +/- để thiết lập lại điểm."),
    );
    let resetGainElement = afw("div", "cp-reset-gain");
    resetGainElement.appendChild(afw("span", "", "Điểm tiềm năng sẽ nhận: "));
    this.gainValue = afw("span", "cp-free-value cp-free-has", "0");
    resetGainElement.appendChild(this.gainValue);
    resetBodyElement.appendChild(resetGainElement);
    this.startButton = afx("cp-btn2 cp-reset-start", "Bắt đầu", "", () => this.start());
    resetBodyElement.appendChild(this.startButton);
    resetBodyElement.appendChild(afx("cp-btn2 cp-reset-later", "Suy nghĩ", "", () => this.close()));
    this.root.appendChild(resetBodyElement);
    this.confirm = afw("div", "cp-confirm hidden");
    let confirmWinElement = afw("div", "cp-confirm-win"),
      confirmHeadElement = afw("div", "cp-confirm-head cp-skin");
    confirmHeadElement.appendChild(afw("span", "cp-confirm-title", "Tẩy điểm"));
    confirmWinElement.appendChild(confirmHeadElement);
    let confirmBoxElement = afw("div", "cp-confirm-box cp-skin"),
      confirmLinesElement = afw("div", "cp-confirm-lines");
    this.confirmLines = [afw("div", "cp-confirm-line"), afw("div", "cp-confirm-line")];
    confirmLinesElement.appendChild(this.confirmLines[0]);
    confirmLinesElement.appendChild(this.confirmLines[1]);
    confirmLinesElement.appendChild(
      afw("div", "cp-confirm-line", "Đồng ý tẩy điểm tiềm năng không?"),
    );
    confirmBoxElement.appendChild(confirmLinesElement);
    confirmBoxElement.appendChild(afw("div", "cp-confirm-rule"));
    let confirmCostsElement = afw("div", "cp-confirm-costs");
    this.confirmGain = afw("div", "cp-confirm-cost");
    this.confirmCost = afw("div", "cp-confirm-cost");
    confirmCostsElement.appendChild(this.confirmGain);
    confirmCostsElement.appendChild(this.confirmCost);
    confirmBoxElement.appendChild(confirmCostsElement);
    confirmBoxElement.appendChild(
      afx("cp-btn2 cp-confirm-ok", "Đồng ý", "", () => {
        this.hideConfirm();
        this.actions.onStart();
      }),
    );
    confirmBoxElement.appendChild(
      afx("cp-btn2 cp-confirm-cancel", "Hủy", "", () => this.hideConfirm()),
    );
    confirmWinElement.appendChild(confirmBoxElement);
    this.confirm.appendChild(confirmWinElement);
    this.root.appendChild(this.confirm);
    al1.appendChild(this.root);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  get confirming() {
    return !this.confirm.classList.contains("hidden");
  }
  open(level) {
    this.level = level;
    this.plan.clear();
    this.hideConfirm();
    afz(this.root, false);
    ajU(this.root);
    this.render();
  }
  close() {
    this.hideConfirm();
    afz(this.root, true);
  }
  hideConfirm() {
    afz(this.confirm, true);
  }
  setLevel(level) {
    this.level = level;
  }
  setBusy(busy) {
    this.busy = busy;
    this.render();
  }
  start() {
    let plan = this.plan;
    if (plan.total <= 0) {
      this.actions.onEmpty();
      return;
    }
    let total = plan.cost(this.level);
    if (total <= 0) {
      this.actions.onStart();
      return;
    }
    let take = plan.take;
    this.confirmLines[0].textContent =
      "Tấn công " +
      getTextContent21(take[0]) +
      " điểm: Phòng thủ " +
      getTextContent21(take[1]) +
      " điểm";
    this.confirmLines[1].textContent =
      "Thân pháp " +
      getTextContent21(take[2]) +
      " điểm: Sức khỏe " +
      getTextContent21(take[3]) +
      " điểm";
    this.confirmGain.textContent = "Điểm tiềm năng nhận được: " + getTextContent21(plan.total);
    this.confirmCost.textContent = "Tẩy Tủy Đơn cần có: " + getTextContent21(total);
    afz(this.confirm, false);
  }
  render() {
    if (!this.visible) {
      return;
    }
    let plan = this.plan;
    this.rows.forEach((row, index) => {
      row.have.textContent = getTextContent21(plan.have[index]);
      row.take.textContent = plan.take[index] > 0 ? "−" + getTextContent21(plan.take[index]) : "";
      for (let al4 of row.remove) {
        al4.disabled = this.busy || plan.take[index] >= plan.have[index];
      }
      for (let al5 of row.keep) {
        al5.disabled = this.busy || plan.take[index] <= 0;
      }
    });
    this.gainValue.textContent = getTextContent21(plan.total);
    this.startButton.disabled = this.busy;
  }
};
var VALUE_4000 = 4000;
a97({
  name: "charpanel",
  init(al1) {
    al1.addStyle("css/charpanel.css");
    emitNotice2(al1.bus);
    let plan = new PotentialPoints(),
      plan2 = new PotentialPoints2(),
      sheet = null,
      record = null,
      al6 = -1,
      timer = 0,
      tip = new Tip2(al1.ui),
      detail = new Detail(al1.ui),
      panel = new WindowView8(al1.ui, plan, tip, {
        onConfirm: onConfirm,
        onDetail: () => detail.toggle(),
        onClosed: () => detail.close(),
        onNotice: (text) => al1.bus.emit("notice", { type: 1, text: text }),
        onShop: () => {
          let record = { sale: 1, handled: false };
          al1.bus.emit("prestige:open", record);
          if (!record.handled) {
            al1.bus.emit("notice", { type: 1, text: LABELS113["很抱歉，未开启功能"] });
          }
        },
      });
    al1.bus.emit("attr:equip-host", { host: panel.equipHost });
    let resetWin = new WindowView(al1.ui, plan2, {
      onStart: onStart,
      onEmpty: () => al1.bus.emit("notice", { type: 1, text: "Điểm cần tẩy không thể là 0" }),
    });
    al1.bus.on("attr:m-noi", (payload) =>
      Object.assign(payload, {
        panel: panel,
        resetWin: resetWin,
        detailWin: detail,
        picker: picker,
      }),
    );
    let element = al1.ui.querySelector(".hud-self"),
      element2 = element ? element.querySelector(".frame-avatar") : null,
      element3 = element ? element.querySelector(".hud-head-img") : null,
      picker = null;
    if (element2) {
      picker = new HeadPickerView(element, (head) => {
        if (afq(al6, head)) {
          al1.socket.send(a3d.Head, (writer) => writer.u8(head));
        }
      });
      element2.classList.add("cp-portrait");
      tip.attach(element2, "follow", afs);
      element2.addEventListener("click", () => {
        if (al6 >= 0) {
          picker.open(al6);
        }
      });
      let alu = () => {
        if (picker.visible) {
          picker.close();
        }
      };
      al1.bus.on("self:walk", alu);
      al1.bus.on("self:pos", alu);
    }
    let element4 = al1.ui.querySelector(".key-hints");
    if (element4) {
      element4.textContent += " · C nhân vật";
    }
    function emitAttrHead(head) {
      if (element3 && afq(al6, head)) {
        element3.src = getSrc4(head);
      }
      al1.bus.emit("attr:head", { head: head });
    }
    function ali(alv) {
      clearTimeout(timer);
      timer = alv ? setTimeout(() => ali(false), VALUE_4000) : 0;
      panel.setBusy(alv);
      resetWin.setBusy(alv);
    }
    function sendSheet() {
      al1.socket.send(PACKET43.Sheet);
    }
    function alk() {
      let alv = al1.game ? al1.game.self : null;
      if (!alv || !panel.visible) {
        return;
      }
      let main = al1.scene ? al1.scene.main : null;
      panel.figure.set("mid" + alv.body, main ? main.look : [], true, main ? main.cikeBody : 0);
    }
    function all() {
      if (sheet) {
        if (panel.visible && buildMwBack(panel.root)) {
          ajU(panel.root);
        }
        panel.open();
        sendSheet();
        alk();
      }
    }
    function emitAttrOpen() {
      if (panel.visible && !buildMwBack(panel.root)) {
        panel.close();
      } else {
        if (panel.visible) {
          all();
        } else {
          al1.bus.emit("attr:open");
        }
      }
    }
    function aln() {
      if (sheet) {
        resetWin.open(sheet.level);
      }
    }
    function alo() {
      resetWin.close();
      panel.close();
      if (picker) {
        picker.close();
      }
    }
    function onConfirm() {
      let add = plan.add.slice();
      al1.socket.send(PACKET43.Add, (writer) => writeRecord(writer, add));
      ali(true);
    }
    function onStart() {
      if (plan2.total <= 0) {
        return;
      }
      let take = plan2.take.slice();
      al1.socket.send(PACKET43.Reset, (writer) => writeRecord(writer, take));
      ali(true);
    }
    function alr(alv) {
      if (record) {
        Object.assign(record, alv);
        panel.setInfo(record);
      }
    }
    al1.bus.on("self:pp", ({ pp, ppMax }) =>
      alr(typeof ppMax == "number" ? { pp: pp, ppMax: ppMax } : { pp: pp }),
    );
    al1.bus.on("skill:mp", ({ mp, mpMax }) =>
      alr(typeof mpMax == "number" ? { mp: mp, mpMax: mpMax } : { mp: mp }),
    );
    al1.bus.on("zhenqi", ({ now, max }) => alr({ qi: now, qiMax: max }));
    al1.bus.on("guild:self", (payload) =>
      alr(payload && payload.id ? { guild: String(payload.name || "") } : { guild: "", flag: 0 }),
    );
    al1.bus.on("guild:flag", ({ img }) => alr({ flag: Number(img) || 0 }));
    al1.bus.on("wedding:self", (payload) =>
      alr({ spouse: payload && payload.spouseId ? String(payload.spouseName || "") : "" }),
    );
    al1.socket.on(PACKET44.Sheet, (reader) => {
      let sheet2 = readRecord85(reader);
      if (reader.bad) {
        return;
      }
      sheet = sheet2;
      plan.sync(sheet2);
      plan2.sync(sheet2);
      resetWin.setLevel(sheet2.level);
      panel.setSheet(sheet2);
      resetWin.render();
      al1.bus.emit("attr:sheet", sheet2);
      let flag = !!(al1.game && al1.game.xserver && al1.game.xserver.onHost);
      if (sheet2.free > 0 && !flag && !panel.visible) {
        buildBox(
          "point",
          {
            skin: "qian",
            tip: LABELS113["你有新的潜能点可支配。"],
            onClick: () => al1.bus.emit("attr:open"),
          },
          al1.ui,
        );
      }
    });
    al1.socket.on(PACKET45.Info, (reader) => {
      let record2 = readRecord89(reader);
      if (reader.bad) {
        return;
      }
      let alx = !record || record.head !== record2.head;
      record = record2;
      panel.setInfo(record2);
      if (alx) {
        emitAttrHead(record2.head);
      }
      al1.bus.emit("attr:info", record2);
    });
    al1.socket.on(PACKET45.Fight, (reader) => {
      let record = readRecord88(reader);
      if (!(reader.bad || !al1.game || !al1.game.self)) {
        if (record.id !== al1.game.self.id) {
          al1.bus.emit("attr:fight", record);
          return;
        }
        panel.other.setFight(record.values);
      }
    });
    al1.socket.on(PACKET45.FightDetail, (reader) => {
      let detail2 = readRecord134(reader);
      if (!reader.bad) {
        detail.set(detail2);
        panel.other.setDetail(detail2);
      }
    });
    al1.socket.on(PACKET45.Sets, (reader) => {
      let record = readRecord87(reader);
      if (!reader.bad) {
        panel.star.set(record);
      }
    });
    al1.socket.on(PACKET45.Head, (reader) => {
      let head = reader.u8();
      if (!reader.bad) {
        if (record) {
          record.head = head;
        }
        emitAttrHead(head);
      }
    });
    let als = (() => {
      let alv =
          al1.avatars && al1.avatars.acquire ? al1.avatars.acquire("effect", "eid10117", 30) : null,
        nowMs = 0,
        alx = () => {
          if (nowMs !== 0) {
            nowMs = 0;
            all();
          }
        };
      if (alv && al1.scene && al1.scene.hooks && al1.scene.hooks.drawOver) {
        al1.scene.hooks.drawOver.push(function (aly) {
          if (nowMs === 0) {
            return;
          }
          let nowMs2 = al1.game.nowMs || 0,
            main = al1.scene.main,
            alB = alv.status("stand"),
            alC = alB ? Math.floor((nowMs2 - nowMs) / Math.max(alB.time, 16)) : 0;
          if (!main || (alB ? alC >= alB.frames : nowMs2 - nowMs > 3000)) {
            alx();
            return;
          }
          let alD = alB ? alv.frame("stand", 0, alC) : null;
          if (alD && alD.tex) {
            aly.draw(
              alD.tex,
              alD.sx,
              alD.sy,
              alD.w,
              alD.h,
              Math.round(main.px) - alD.tx,
              Math.round(main.py) - alD.ty,
              alD.w,
              alD.h,
              1,
              false,
              0,
              16777215,
            );
          }
        });
      }
      return {
        play() {
          ak0();
          if (!alv || !al1.scene || !al1.scene.main) {
            all();
            return;
          }
          nowMs = al1.game.nowMs || 1;
          setTimeout(alx, 4000);
        },
      };
    })();
    al1.socket.on(PACKET44.Result, (reader) => {
      let record = readRecord86(reader);
      if (reader.bad) {
        return;
      }
      let alx = record.code === VALUE_010;
      if (record.text) {
        let type = alx ? 0 : 1;
        if (record.op === VALUE_146) {
          type = alx ? 5 : record.code === VALUE_147 || record.code === VALUE_261 ? 3 : 1;
        }
        al1.bus.emit("notice", { type: type, text: record.text });
      }
      if (alx && record.op === VALUE_146) {
        plan.clear();
        als.play();
      } else {
        if (alx && record.op === VALUE_259) {
          plan2.clear();
          resetWin.close();
        }
      }
      ali(false);
    });
    al1.bus.on("self:info", ({ name, sex }) => {
      sheet = null;
      record = null;
      al6 = sex === 1 ? 1 : 0;
      plan.clear();
      plan2.clear();
      alo();
      panel.setName(name);
      panel.setInfo(null);
      panel.figure.clear();
    });
    al1.bus.on("self:name", ({ name }) => panel.setName(name));
    al1.bus.on("entity:look", ({ id }) => {
      if (al1.game && al1.game.self && id === al1.game.self.id) {
        alk();
      }
    });
    al1.bus.on("self:attr", (payload) => {
      if (!sheet) {
        return;
      }
      let alw = payload.level !== sheet.level;
      sheet.level = payload.level;
      sheet.exp = payload.exp;
      sheet.expNeed = payload.expNeed;
      sheet.hp = payload.hp;
      sheet.maxHp = payload.maxHp;
      sheet.atk = payload.atk;
      sheet.def = payload.def;
      if (typeof payload.copper == "number") {
        sheet.copper = payload.copper;
      }
      if (alw) {
        sendSheet();
      }
      panel.render();
    });
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        ali(false);
        alo();
      }
    });
    al1.bus.on("attr:open", all);
    al1.bus.on("attr:reset-open", aln);
    al1.onKey("KeyC", emitAttrOpen);
    al1.onKey("Escape", () => {
      if (resetWin.confirming) {
        resetWin.hideConfirm();
      } else {
        if (resetWin.visible) {
          resetWin.close();
        } else {
          if (picker && picker.visible) {
            picker.close();
          } else {
            if (detail.visible) {
              detail.close();
            } else {
              if (panel.visible) {
                panel.close();
              }
            }
          }
        }
      }
    });
  },
});
