import "./050-dugu.js";
import {
  a as a0X,
  c as a0Z,
  d as a10,
  h as PACKET37,
  i as PACKET38,
  o as readRecord67,
  p as readRecord68,
  q as readRecord69,
  r as readRecord70,
  s as readRecord71,
  x as PageView9,
} from "../martial-arts/kungfu-window.js";
import { a as a93, c as a94 } from "../character/other-player-pages.js";
import { e as NUMBERS93 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as ah1 } from "../chat/chat-box.js";
import { a as ah8 } from "../core/gm-tools.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, t as getTouch } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { bb, gb } from "./043-page-view.js";
import { dck, dugu } from "./050-dugu.js";
import { qJ } from "./052-build-btn.js";
var DATA_KUNGFU_JSON = "data/kungfu.json";
var CONG_PHAP = "Công pháp";
var NHAN_VAT = "Nhân vật";
var TINH_NANG_HIEN_CHUA_MO = "Tính năng hiện chưa mở";
var Bi = [
  {
    key: "dck",
    manual: 2,
    label: "Dịch Cân Kinh",
    feature: 2090,
    level: 61,
    tip: "",
    low: "Xin lỗi, chỉ có người chơi đạt cấp 61 mới có thể tu luyện Dịch Cân Kinh",
  },
  {
    key: "dugu",
    manual: 3,
    label: "Độc Cô 9 Kiếm",
    feature: 2070,
    level: 62,
    tip: "Sau cấp 62 có thể luyện Độc Cô Cửu Kiếm, phá giải tất cả võ công trong thiên hạ",
    low: "Chỉ người chơi cấp 62 trở lên mới luyện được Độc Cô Cửu Kiếm-Tâm Quyết",
  },
  {
    key: "gl18",
    manual: 1,
    label: "GL 18 Chưởng",
    feature: 2077,
    level: 70,
    tip: "Nhân vật đạt cấp 70 mới có thể luyện Giáng Long Thập Bát Chưởng",
    low: "Xin lỗi, chỉ có người chơi trên cấp 70 mới có thể luyện Giáng Long Thập Bát Chưởng",
  },
];
var id2 = 90001;
a97({
  name: "kungfu",
  init(al1) {
    al1.addStyle("css/kungfu.css");
    let notice = (text) => al1.bus.emit("notice", { type: 0, text: text }),
      send = (alr, als) => al1.socket.send(alr, als),
      record = null,
      record2 = {},
      al6 = () => (al1.game.attr && al1.game.attr.level) || 1;
    function al7(alr) {
      let features = al1.game.features;
      return !features || typeof features.get != "function" || features.get(alr.feature) === true;
    }
    function buildHost(data) {
      let element = al1.ui.querySelector(".cp-char"),
        element2 = element ? element.querySelector(".cp-body") : null,
        shared = !!element2,
        root,
        body;
      if (shared) {
        root = element;
        body = a0X("div", "kf-host hidden");
        element2.appendChild(body);
      } else {
        root = a0X("div", "kf-window hidden");
        let pick = a0X("div", "kf-title kf-skin");
        pick.appendChild(a0X("span", "kf-title-text", CONG_PHAP));
        a0Z(pick, "kf-close", "Đóng", () => buildOn(false));
        body = a0X("div", "kf-body kf-skin");
        root.append(pick, body);
        al1.ui.appendChild(root);
        ald(root, pick);
      }
      body.appendChild(a0X("div", "kf-menu-bar"));
      let pick = a0X("div", "kf-menu");
      body.appendChild(pick);
      let body2 = () => {
          let alG = al1.game ? al1.game.self : null;
          return alG && alG.body ? "mid" + alG.body : "";
        },
        look = () => {
          let main = al1.scene ? al1.scene.main : null;
          return main && main.look ? main.look : [];
        },
        alB = () => al1.game.skillBar || null,
        api = {
          send: send,
          notice: notice,
          alertRoot: al1.ui,
          body: body2,
          look: look,
          skillTip: skillTip,
          dragSkill: () => (alB() && alB().dragSkill ? alB().dragSkill() : 0),
          takeDrop: () => (alB() && alB().takeDrop ? alB().takeDrop() : 0),
          picked: () => (alB() && alB().picked ? alB().picked() : 0),
          clearPick: () => alB() && alB().clearPick && alB().clearPick(),
          levelText: (alG) => (alB() && alB().levelText ? alB().levelText(alG) : ""),
          touch: () =>
            !!(document.documentElement && document.documentElement.classList.contains("vl-touch")),
        },
        pages = {
          dck: new dck(root, body, data, api),
          dugu: new dugu(root, body, data, api),
          gl18: new PageView9(root, body, data, api),
        },
        buttons = {};
      for (let alG of Bi) {
        buttons[alG.key] = a0Z(pick, "kf-menu-btn", alG.label, () => buildDown(alG.key));
        if (alG.tip) {
          aif(buttons[alG.key], alG.tip);
        }
      }
      record = {
        root: root,
        body: body,
        frame: shared ? element : null,
        shared: shared,
        pages: pages,
        buttons: buttons,
        current: "",
        open: false,
        lit: false,
        tab: null,
        switching: false,
      };
      for (let key of Object.keys(record2)) {
        pages[key].setState(record2[key]);
      }
      ala(pages.dck);
      buildHost2(data);
      buildTouch(pages.gl18);
      buildGm(body);
      if (shared) {
        buildTabs(al1.game.self != null);
        if (typeof MutationObserver == "function") {
          new MutationObserver(() => {
            if (element.classList.contains("hidden") && (record.open || record.lit)) {
              buildOn(false);
            }
          }).observe(element, { attributes: true, attributeFilter: ["class"] });
        }
      }
      alf();
      al1.bus.emit("kungfu:ready");
    }
    function skillTip(node, als) {
      let skillBar = al1.game.skillBar;
      return !skillBar || !skillBar.bindTip ? false : (skillBar.bindTip(node, als), true);
    }
    function ala(dck) {
      let node = dck.skillSlot && dck.skillSlot.node;
      if (node) {
        node.draggable = true;
        node.addEventListener("dragstart", (event) => {
          let skillBar = al1.game.skillBar;
          if (skillBar && skillBar.known(id2)) {
            skillBar.beginDrag(event, id2);
          } else {
            event.preventDefault();
          }
        });
        node.addEventListener("dragend", () => {
          if (al1.game.skillBar) {
            al1.game.skillBar.endDrag();
          }
        });
        if (skillTip(node, () => ({ skill: { id: id2, isLearn: 1 } }))) {
          dck.skillSlot.noTitle = true;
        }
      }
    }
    function buildHost2(data) {
      let als = () => {},
        record = { dck: NUMBERS93.Dck, dugu: NUMBERS93.Dugu, gl18: NUMBERS93.Gl18 },
        record2 = { dck: dck, dugu: dugu, gl18: PageView9 };
      for (let alw of Bi) {
        a93({
          key: alw.key,
          page: record[alw.key],
          tab: "kungfu",
          label: alw.label,
          level: alw.level,
          host: "kf-host",
          create: () => {
            let text = "",
              look = [],
              alz = a0X("div"),
              record = {
                send: als,
                notice: als,
                alertRoot: al1.ui,
                body: () => text,
                look: () => look,
                readOnly: true,
                skillTip: skillTip,
              },
              page = new record2[alw.key](alz, alz, data, record);
            page.root.remove();
            let active = false;
            return {
              root: page.root,
              m: { page: page },
              show: (alD, alE) => {
                text = alE && alE.body ? "mid" + alE.body : "";
                look = alE && Array.isArray(alE.look) ? alE.look : [];
                page.setState(qJ(alw.key, alD, data));
                if (active) {
                  page.open();
                }
              },
              clear: () => {
                text = "";
                look = [];
                page.follow = true;
                page.touched = false;
                page.close();
              },
              setActive: (active2) => {
                active = active2;
                if (active2) {
                  page.open();
                } else {
                  page.close();
                }
              },
            };
          },
        });
      }
    }
    function buildTouch(gl18) {
      let mainIcon = gl18 && gl18.mainIcon;
      if (!mainIcon) {
        return;
      }
      let alu = () => gl18.st.mainSkill;
      mainIcon.draggable = true;
      mainIcon.addEventListener("dragstart", (event) => {
        let skillBar = al1.game.skillBar;
        if (skillBar && skillBar.known(alu())) {
          skillBar.beginDrag(event, alu());
        } else {
          event.preventDefault();
        }
      });
      mainIcon.addEventListener("dragend", () => {
        if (al1.game.skillBar) {
          al1.game.skillBar.endDrag();
        }
      });
      mainIcon.addEventListener("click", () => {
        let skillBar = al1.game.skillBar;
        if (
          !document.documentElement.classList.contains("vl-touch") ||
          !skillBar ||
          !skillBar.known(alu()) ||
          !skillBar.bar ||
          skillBar.known(alu()).slot
        ) {
          return;
        }
        let index = skillBar.bar.findIndex((item) => !item);
        if (index >= 0) {
          skillBar.place(alu(), index + 1);
        }
      });
    }
    function ald(root, pick) {
      let record = null;
      pick.addEventListener("pointerdown", (event) => {
        if (!(event.button !== 0 || (event.target && event.target.tagName === "BUTTON"))) {
          record = { x: event.clientX - root.offsetLeft, y: event.clientY - root.offsetTop };
          pick.setPointerCapture(event.pointerId);
        }
      });
      pick.addEventListener("pointermove", (event) => {
        if (record) {
          root.style.left = Math.max(0, event.clientX - record.x) + "px";
          root.style.top = Math.max(0, event.clientY - record.y) + "px";
        }
      });
      let alv = () => {
        record = null;
      };
      pick.addEventListener("pointerup", alv);
      pick.addEventListener("pointercancel", alv);
    }
    function buildGm(body) {
      {
        let pick = a0X("div", "kf-gm");
        a10(pick, !ah8());
        let alu = () => a10(pick, !ah8());
        al1.bus.on("gm:tools", alu);
        ah1()
          .then(alu)
          .catch(() => {});
        pick.appendChild(a0X("span", "", "GM:"));
        let alv = a0X("input");
        alv.type = "number";
        alv.min = "1";
        alv.value = "1";
        pick.appendChild(alv);
        a0Z(pick, "", "Đặt tầng", () => {
          let alw = Bi.find((item) => item.key === record.current),
            alx = Math.max(0, Math.min(255, Number(alv.value) || 0));
          if (alw) {
            send(PACKET37.GM, (writer) => writer.u8(alw.manual).u8(alx));
          }
        });
        body.appendChild(pick);
      }
    }
    function alf() {
      if (!record) {
        return;
      }
      let alr = al6();
      for (let alu of Bi) {
        a10(record.buttons[alu.key], !(al7(alu) && alr >= alu.level));
      }
      let als = Bi.some(al7);
      if (record.tab) {
        a10(record.tab, !als);
      }
      if (!als && (record.open || record.lit) && record.shared) {
        buildOn(false);
      }
    }
    function buildDown(key) {
      if (!(!record || !record.pages[key])) {
        if (record.current && record.current !== key) {
          record.pages[record.current].close();
        }
        record.current = key;
        for (let als of Bi) {
          a10(record.pages[als.key].root, als.key !== key);
          record.buttons[als.key].classList.toggle("is-down", als.key === key);
        }
        record.pages[key].open();
        buildLeft();
      }
    }
    function buildLeft() {
      if (!record) {
        return;
      }
      let root = record.root;
      if (record.open && record.current === "gl18" && getTouch()) {
        root.dataset.place = "pair-left";
        root.dataset.placePair = ".skill-panel";
      } else {
        if (root.dataset.placePair === ".skill-panel") {
          delete root.dataset.place;
          delete root.dataset.placePair;
        }
      }
    }
    function ali(alr) {
      return !!alr && al7(alr) && al6() >= alr.level;
    }
    function alj() {
      let alr = Bi.filter(ali);
      return alr.length > 0 ? alr[0].key : "";
    }
    function buildDown2() {
      if (record.current) {
        record.pages[record.current].close();
      }
      record.current = "";
      for (let alr of Bi) {
        a10(record.pages[alr.key].root, true);
        record.buttons[alr.key].classList.remove("is-down");
      }
      buildLeft();
    }
    function buildDown3() {
      let parentNode = record.tab ? record.tab.parentNode : null;
      if (!(!parentNode || !parentNode.children)) {
        for (let als of parentNode.children) {
          als.classList.toggle("is-down", als === record.tab);
        }
      }
    }
    function buildDown4() {
      let parentNode = record.tab ? record.tab.parentNode : null;
      if (
        !parentNode ||
        !parentNode.children ||
        [...parentNode.children].some((item) => item.classList.contains("is-down"))
      ) {
        return;
      }
      let als =
        record.frame && record.frame.classList.contains("wp-on")
          ? parentNode.children[parentNode.children.length - 1]
          : parentNode.children[0];
      if (als && als !== record.tab) {
        als.classList.add("is-down");
      }
    }
    function aln(alr) {
      notice(alr.low);
      if (record.shared && record.tab) {
        if (!record.lit && !buildTouch3()) {
          buildDown3();
        }
        record.lit = true;
        ajU(record.frame);
      }
    }
    function buildOn(alr, key) {
      if (!record || !al1.game.self) {
        return;
      }
      if (!alr) {
        if (record.current) {
          record.pages[record.current].close();
        }
        record.open = false;
        record.lit = false;
        buildLeft();
        if (record.shared) {
          record.frame.classList.remove("kf-on");
          a10(record.body, true);
          if (record.tab) {
            record.tab.classList.remove("is-down");
          }
          buildDown4();
        } else {
          a10(record.root, true);
        }
        return;
      }
      alf();
      let alu = Bi.filter(al7);
      if (alu.length === 0) {
        al1.bus.emit("notice", { type: 1, text: TINH_NANG_HIEN_CHUA_MO });
        return;
      }
      let alv = key ? Bi.find((item) => item.key === key) : null,
        alw = alv && al7(alv) ? alv : alu[0];
      if (!ali(alw)) {
        aln(alw);
        return;
      }
      if (record.shared) {
        let parentNode = record.tab ? record.tab.parentNode : null,
          alz = parentNode && parentNode.children ? parentNode.children[0] : null;
        if (alz && alz !== record.tab && typeof alz.click == "function") {
          record.switching = true;
          alz.click();
          record.switching = false;
        }
        buildDown3();
        record.frame.classList.add("kf-on");
        a10(record.body, false);
      } else {
        a10(record.root, false);
      }
      ajU(record.shared ? record.frame : record.root);
      record.open = true;
      record.lit = false;
      let key2 = key && record.pages[key] && ali(Bi.find((item) => item.key === key)) ? key : alj();
      if (key2) {
        buildDown(key2);
      } else {
        buildDown2();
      }
    }
    bb((alr, als) => {
      for (let alu of Bi) {
        if (record && als === alu.level && al7(alu)) {
          gb({
            label: alu.label,
            open: () => {
              buildOn(true, alu.key);
              return record.buttons[alu.key];
            },
          });
        }
      }
    });
    al1.bus.on("kungfu:m-noi", (payload) => Object.assign(payload, { lay: () => record }));
    aiv(DATA_KUNGFU_JSON)
      .then(buildHost)
      .catch((error) => {
        akc.error("kungfu", "không nạp được " + DATA_KUNGFU_JSON + ":", error);
      });
    function alp(alr, record3) {
      if (record) {
        record.pages[alr].setState(record3);
      } else {
        record2[alr] = record3;
      }
    }
    al1.socket.on(PACKET38.DckState, (reader) => alp("dck", readRecord67(reader)));
    al1.socket.on(PACKET38.DuguState, (reader) => alp("dugu", readRecord68(reader)));
    al1.socket.on(PACKET38.Gl18State, (reader) => alp("gl18", readRecord69(reader)));
    al1.bus.on("skill:pick", () => {
      if (record && record.current === "gl18") {
        record.pages.gl18.render();
      }
    });
    al1.socket.on(PACKET38.Result, (reader) => {
      let record2 = readRecord70(reader),
        alu = Bi.find((item) => item.manual === record2.manual);
      if (record && alu) {
        record.pages[alu.key].onResult(record2);
      }
    });
    al1.socket.on(PACKET38.Look, (reader) => {
      let record = readRecord71(reader);
      if (reader.bad) {
        return;
      }
      let alu = Bi.find((item) => item.manual === record.manual);
      if (alu) {
        a94(alu.key, record.roleId, record);
      }
      al1.bus.emit("kungfu:look", record);
    });
    al1.bus.on("kungfu:open", (payload) => {
      if (record && record.shared && record.frame.classList.contains("hidden")) {
        al1.bus.emit("attr:open");
      }
      buildOn(true, payload && payload.manual);
    });
    al1.bus.on("attr:open", () => {
      if (record && record.shared && (record.open || record.lit)) {
        buildOn(false);
      }
    });
    al1.bus.on("weapon:open", () => {
      if (record && record.shared && (record.open || record.lit)) {
        buildOn(false);
      }
    });
    al1.bus.on("entity:look", (payload) => {
      let als = al1.game ? al1.game.self : null;
      if (
        record &&
        record.open &&
        record.current === "dugu" &&
        als &&
        payload &&
        payload.id === als.id
      ) {
        record.pages.dugu.updateFigure();
      }
    });
    al1.bus.on("game:features", alf);
    al1.bus.on("self:attr", alf);
    al1.onKey("Escape", () => {
      if (record && !record.shared) {
        buildOn(false);
      }
    });
    function buildTabs(alr = true) {
      if (!record || record.tab) {
        return;
      }
      let element = al1.ui.querySelector(".cp-char");
      if (!element) {
        return;
      }
      let element2 = element.querySelector(".wp-tabs");
      if (!element2) {
        if (!record.shared || !alr) {
          return;
        }
        element2 = a0X("div", "wp-tabs kf-tabs");
        let tabElement = a0X("button", "wp-tab is-down", NHAN_VAT);
        tabElement.type = "button";
        tabElement.addEventListener("click", () => tabElement.classList.add("is-down"));
        element2.appendChild(tabElement);
        record.frame.querySelector(".cp-body").appendChild(element2);
      }
      let tab = a0X("button", "wp-tab kf-char-tab", CONG_PHAP);
      tab.type = "button";
      tab.addEventListener("click", () => {
        tab.blur();
        buildOn(true);
      });
      element2.insertBefore(tab, element2.children[1] || null);
      record.tab = tab;
      for (let alx of element2.children) {
        if (alx !== tab) {
          alx.addEventListener("click", () => {
            if ((record.open || record.lit) && !record.switching && record.shared) {
              buildOn(false);
            }
          });
        }
      }
      alf();
    }
    al1.bus.on("self:info", () => buildTabs(true));
  },
});
