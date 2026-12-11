import "./046-impact.js";
import { b as BiguanView } from "../martial-arts/seclusion-window.js";
import { c as PageView8 } from "../martial-arts/realm-window.js";
import {
  A as readRecord60,
  B as readRecord61,
  a as PACKET35,
  b as PACKET36,
  h as NUMBERS73,
  i as NUMBERS74,
  j as NUMBERS75,
  k as NUMBERS76,
  l as NUMBERS77,
  q as readRecord62,
  r as read,
  s as readRecord63,
  t as readRecord64,
  u as read2,
  v as readRecord65,
  w as read3,
  x as read4,
  y as readRecord66,
  z as read5,
} from "../martial-arts/meridian-packets.js";
import {
  F as buildPurple,
  a as LABELS74,
  b as LABELS75,
  c as a0A,
  q as a0N,
} from "../martial-arts/progress-labels.js";
import { o as Buffer } from "../equipment/amulet-window.js";
import { c as getRoot2, l as buildIbtn, p as a7C } from "../ui-kit/drawer-controls.js";
import { a as a93 } from "../character/other-player-pages.js";
import { e as NUMBERS93 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import { c as ATTACK2 } from "../rendering/avatar-parts.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { d as aiy, e as aiz } from "../core/hotkeys-and-open-events.js";
import { o as ak0 } from "../ui-kit/window-placement.js";
import { a as akc, s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { Og } from "./003-pose.js";
import { PageView, bb, buildLeads2, gb } from "./043-page-view.js";
import { PageView2, k4 } from "./044-page-view.js";
import { PageView3 } from "./045-page-view.js";
import { WuxuedanView } from "./046-impact.js";
var STAND5 = "stand";
var onLost5 = 25;
var VALUE_30008 = 3000;
var VALUE_243 = 24;
var EID10153 = "eid10153";
var EID10155 = "eid10155";
var EID2880 = "eid2880";
var Id = class {
  constructor(scene, avatars, max = VALUE_243) {
    this.scene = scene;
    this.avatars = avatars;
    this.max = max;
    this.list = [];
  }
  play(id, name, bornAt, al4 = 0, al5 = 0) {
    if (this.list.length >= this.max) {
      this.avatars.release(this.list.shift().res);
    }
    this.list.push({
      id: id,
      name: name,
      ox: al4,
      oy: al5,
      res: this.avatars.acquire("effect", name, onLost5),
      bornAt: bornAt,
      startAt: 0,
      time: 0,
      frames: 0,
    });
  }
  remove(al1, al2) {
    let list = this.list;
    for (let al4 = list.length - 1; al4 >= 0; al4--) {
      if (list[al4].id === al1 && list[al4].name === al2) {
        this.avatars.release(list[al4].res);
        list.splice(al4, 1);
      }
    }
  }
  clear() {
    for (let al1 of this.list) {
      this.avatars.release(al1.res);
    }
    this.list.length = 0;
  }
  draw(al1, startAt) {
    let list = this.list;
    if (list.length === 0) {
      return;
    }
    let chars = this.scene.chars,
      al5 = this.scene.fxLevel !== 0;
    for (let index = 0; index < list.length; index++) {
      let al7 = list[index],
        char = chars.get(al7.id),
        al9 = !char || al7.res.failed || (!al7.res.ready && startAt - al7.bornAt > VALUE_30008);
      if (!al9 && al7.res.ready) {
        if (al7.frames === 0) {
          let ala = al7.res.status(STAND5);
          if (ala) {
            al7.time = Math.max(ala.time, 16);
            al7.frames = ala.frames;
            al7.startAt = startAt;
          } else {
            al9 = true;
          }
        }
        if (!al9) {
          let alb = Math.floor((startAt - al7.startAt) / al7.time);
          if (alb >= al7.frames) {
            al9 = true;
          } else {
            if (al5) {
              let alc = al7.res.frame(STAND5, 0, alb);
              if (alc && alc.tex) {
                al1.draw(
                  alc.tex,
                  alc.sx,
                  alc.sy,
                  alc.w,
                  alc.h,
                  Math.round(char.px + al7.ox) - alc.tx,
                  Math.round(char.py + al7.oy - (char.lift || 0)) - alc.ty,
                  alc.w,
                  alc.h,
                  1,
                  alc.flip,
                  0,
                  16777215,
                );
              }
            }
          }
        }
      }
      if (al9) {
        this.avatars.release(al7.res);
        list.splice(index, 1);
        index--;
      }
    }
  }
};
var EID28802 = "eid2880";
var EID2881 = "eid2881";
function L4(al1, al2) {
  let list = [];
  for (let al4 = 0; al4 <= al1; al4 += al2) {
    for (let al5 = 0; al5 <= al1; al5 += al2) {
      if (!(al4 === 0 && al5 === 0)) {
        if (al4 === 0) {
          list.push([0, al5], [0, -al5]);
        } else {
          if (al5 === 0) {
            list.push([al4, 0], [-al4, 0]);
          } else {
            list.push([al4, al5], [al4, -al5], [-al4, al5], [-al4, -al5]);
          }
        }
      }
    }
  }
  return list;
}
var burst = { points: L4(125, 75), shake: 0.4, power: 50 };
var burst2 = { points: L4(250, 125), shake: 0.5, power: 70 };
var _b = class {
  constructor(scene, avatars) {
    this.scene = scene;
    this.fx = new Id(scene, avatars, 64);
    this.waiting = new Map();
    scene.hooks.drawOver.push((al3, al4) => {
      this.update(al4);
      this.fx.draw(al3, al4);
    });
  }
  start(al1, al2) {
    this.fx.remove(al1, EID28802);
    this.fx.play(al1, EID28802, al2);
  }
  stop(al1) {
    this.fx.remove(al1, EID28802);
  }
  burst(role, burst, nowMs, done = null) {
    let char = this.scene.chars.get(role);
    this.stop(role);
    if (!char) {
      return;
    }
    let al6 = nowMs;
    if (!char.jumping) {
      char.setStatus(ATTACK2, nowMs, true);
      al6 = nowMs + Og(char);
    }
    this.waiting.set(role, { at: al6, burst: burst, done: done });
  }
  update(nowMs) {
    if (this.waiting.size !== 0) {
      for (let [first, second] of this.waiting) {
        if (!(nowMs < second.at)) {
          this.waiting.delete(first);
          if (this.scene.chars.get(first)) {
            for (let [first2, second2] of second.burst.points) {
              this.fx.play(first, EID2881, nowMs, first2, second2);
            }
            this.scene.shake(second.burst.shake, second.burst.power, nowMs);
          }
          if (second.done) {
            second.done();
          }
        }
      }
    }
  }
  clear() {
    this.fx.clear();
    this.waiting.clear();
  }
};
var level = 60;
var level2 = 65;
var VALUE_20005 = 2000;
var title = "Nhận lợi ích bế quan: điểm kinh nghiệm và chân khí.";
a97({
  name: "meridian",
  init(al1) {
    al1.addStyle("css/meridian.css");
    let level3 = 0,
      copper = 0,
      map = new Map(),
      sendOpen = (system) =>
        al1.socket.send(PACKET35.Open, (writer) => writer.u8(system).u32(map.get(system) || 0)),
      record = {
        ui: al1.ui,
        zhenqi: { now: 0, max: 0 },
        copper: () => copper,
        countItem: () => -1,
        notify: (type, text, alJ) =>
          al1.bus.emit(
            "notice",
            alJ ? { type: type, text: text, noi: true } : { type: type, text: text },
          ),
        bag: () => al1.game.items || null,
        send: {
          meridian: (activate, branch, luck) =>
            al1.socket.send(PACKET35.Meridian, (writer) =>
              writer
                .u8(activate)
                .i32(branch | 0)
                .i32(luck | 0),
            ),
          dantian: (alH, id) =>
            al1.socket.send(PACKET35.Dantian, (writer) => writer.u8(alH).i32(id | 0)),
          jingjie: (upgrade, alI) =>
            al1.socket.send(PACKET35.Jingjie, (writer) => writer.u8(upgrade).i32(alI | 0)),
          lianti: (feed, alI) =>
            al1.socket.send(PACKET35.Lianti, (writer) => writer.u8(feed).i32(alI | 0)),
          biguan: (alH) => al1.socket.send(PACKET35.Biguan, (writer) => writer.u8(alH)),
        },
        request: { biguan: () => sendOpen(NUMBERS73.Biguan) },
        travel: (sceneId, x, y) => al1.bus.emit("travel:to", { sceneId: sceneId, tx: x, ty: y }),
        skillName: (item) => {
          let alI = al1.game.skillBar && al1.game.skillBar.def ? al1.game.skillBar.def(item) : null;
          return alI ? alI.name : "";
        },
        skillTip: (alH, alI) => {
          let skillBar = al1.game.skillBar;
          return !skillBar || !skillBar.bindTip
            ? false
            : (skillBar.bindTip(alH, () => {
                let alK = alI();
                return alK && alK.skill
                  ? alK
                  : alK
                    ? { def: skillBar.externalDef(alK.def), learned: alK.learned }
                    : null;
              }),
              true);
        },
        dragSkill: (slotElement, id) => {
          slotElement.draggable = true;
          slotElement.addEventListener("dragstart", (event) => {
            let skillBar = al1.game.skillBar;
            if (skillBar && skillBar.known(id)) {
              skillBar.beginDrag(event, id);
            } else {
              event.preventDefault();
            }
          });
          slotElement.addEventListener("dragend", () => {
            if (al1.game.skillBar) {
              al1.game.skillBar.endDrag();
            }
          });
        },
        buyItem: (itemId) => al1.bus.emit("mall:quote", { itemId: itemId }),
        sound: (alH) => al1.bus.emit("audio:play", { id: alH ? 3345 : 3344 }),
      },
      biguan = new PageView3(record);
    al1.bus.on("meridian:m-noi", (payload) =>
      Object.assign(payload, {
        venation: biguan,
        lianti: biguan2,
        dantian: biguan3,
        wuxuedan: wuxuedan,
        cx: record,
        biguan: biguan5,
        jingjie: biguan4,
      }),
    );
    let biguan2 = new PageView2(record),
      biguan3 = new PageView(record),
      wuxuedan = new WuxuedanView(record);
    k4(al1);
    let biguan4 = new PageView8(record),
      biguan5 = new BiguanView(record),
      ald = () => !biguan5.visible && aiz(),
      leads = buildLeads2(
        al1.ui,
        () => {
          if (!ald()) {
            if (biguan5.visible) {
              biguan5.win.open();
            } else {
              biguan5.open();
            }
          }
        },
        (alH) => al1.bus.emit("biguan:tip", alH),
      ),
      alf = () => {},
      record2 = {
        ...record,
        readOnly: true,
        zhenqi: { now: 0, max: 0 },
        copper: () => 0,
        countItem: () => -1,
        notify: alf,
        bag: () => null,
        send: { meridian: alf, dantian: alf, jingjie: alf, lianti: alf, biguan: alf },
        request: { biguan: alf },
        travel: alf,
        dragSkill: alf,
        buyItem: alf,
      },
      map2 = new Map(),
      map3 = new Map(),
      alj = (key, page, alJ, label, level, pageView, read) =>
        a93({
          key: key,
          page: page,
          tab: "char",
          label: label,
          level: level,
          read: read,
          arg: () => map.get(alJ) || 0,
          create: () => {
            let page = new pageView(record2);
            page.root.classList.remove("hidden");
            if (map2.has(alJ)) {
              page.setConfig(map2.get(alJ));
            }
            map3.set(alJ, page);
            return {
              root: page.root,
              m: { page: page, cx: record2 },
              show: (alP) => page.setState(alP),
              clear: () => {
                page.st = null;
                page.view = 0;
                if ("branch" in page) {
                  page.branch = 0;
                  page.picked = null;
                }
                if (page.closePanels) {
                  page.closePanels();
                }
              },
              setActive: (active) => {
                if (!active && page.closePanels) {
                  page.closePanels();
                }
                if (page.setActive) {
                  page.setActive(active);
                }
              },
            };
          },
        });
    alj("meridian", NUMBERS93.Meridian, NUMBERS73.Meridian, LABELS75.meridian, -8, PageView3, read);
    alj("lianti", NUMBERS93.Lianti, NUMBERS73.Lianti, LABELS75.lianti, -7, PageView2, read5);
    alj("jingjie", NUMBERS93.Jingjie, NUMBERS73.Jingjie, LABELS75.jingjie, level, PageView8, read3);
    alj("dantian", NUMBERS93.Dantian, NUMBERS73.Dantian, LABELS75.dantian, level2, PageView, read2);
    let list = [
        {
          key: "meridian",
          label: LABELS75.meridian,
          system: NUMBERS73.Meridian,
          page: biguan,
          tip: "",
        },
        { key: "lianti", label: LABELS75.lianti, system: NUMBERS73.Lianti, page: biguan2, tip: "" },
        {
          key: "jingjie",
          label: LABELS75.jingjie,
          system: NUMBERS73.Jingjie,
          page: biguan4,
          tip: "",
        },
        {
          key: "dantian",
          label: LABELS75.dantian,
          system: NUMBERS73.Dantian,
          page: biguan3,
          tip: a0A,
        },
      ],
      all = null,
      element = al1.ui.querySelector(".cp-char"),
      element2 = element && element.querySelector(".cp-body"),
      element3 = element && element.querySelector(".cp-menu"),
      element4 = element && element.querySelector(".cp-page"),
      element5 = element3 && element3.querySelector(".cp-menu-btn"),
      flag = !!(element2 && element3 && element4 && element5);
    if (!flag) {
      akc.warn(
        "meridian",
        "không tìm thấy cửa sổ nhân vật (charpanel): các thẻ Mạch, Rèn luyện, Đan điền, Cảnh Giới không gắn được",
      );
    }
    function buildDown(alH) {
      if (flag) {
        if (all && all !== alH && all.page.closePanels) {
          all.page.closePanels();
        }
        all = alH;
        a7C(element4, !!alH);
        element5.classList.toggle("is-down", !alH);
        for (let alI of list) {
          alI.button.classList.toggle("is-down", alI === alH);
          a7C(alI.page.root, alI !== alH);
        }
        biguan3.setActive(alH !== null && alH.page === biguan3 && alu());
        if (alH) {
          sendOpen(alH.system);
        }
      }
    }
    function alu() {
      return flag && !element.classList.contains("hidden");
    }
    if (flag) {
      let root = element5;
      for (let alJ of list) {
        let root2 = getRoot2("button", "cp-menu-btn", alJ.label);
        root2.type = "button";
        root2.dataset.key = alJ.key;
        if (alJ.tip) {
          aif(root2, alJ.tip);
        }
        root2.addEventListener("click", () => {
          root2.blur();
          buildDown(alJ);
        });
        root.after(root2);
        root = root2;
        alJ.button = root2;
        element2.appendChild(alJ.page.root);
      }
      element5.addEventListener("click", () => buildDown(null));
      let alI = alu();
      new MutationObserver(() => {
        let alL = alu();
        if (alL !== alI) {
          alI = alL;
          if (alL) {
            if (all) {
              sendOpen(all.system);
            }
          } else {
            for (let alM of list) {
              if (alM.page.closePanels) {
                alM.page.closePanels();
              }
              if ("branch" in alM.page && alM.page.st) {
                alM.page.select(0);
              }
              if ("view" in alM.page) {
                alM.page.view = 0;
              }
            }
          }
          biguan3.setActive(alL && all !== null && all.page === biguan3);
        }
      }).observe(element, { attributes: true, attributeFilter: ["class"] });
    }
    function alv() {
      if (!flag) {
        return;
      }
      let alL = biguan4.st,
        alM = biguan3.st,
        alN = !!(alL && alL.open) && level3 >= level,
        alO = !!(alM && alM.open) && level3 >= level2;
      a7C(list[2].button, !alN);
      a7C(list[3].button, !alO);
      if ((all === list[2] && !alN) || (all === list[3] && !alO)) {
        buildDown(null);
      }
    }
    alv();
    let ibtn = buildIbtn({ skin: "biguanButton" }, title, () => ald() || biguan5.toggle());
    ibtn.classList.add("mr-biguan-btn");
    let element6 = al1.ui.querySelector(".mount-dock");
    if (element6) {
      element6.appendChild(ibtn);
    } else {
      element6 = getRoot2("div", "mr-dock hidden");
      element6.appendChild(ibtn);
      al1.ui.appendChild(element6);
      al1.bus.on("scene:enter", () => a7C(element6, false));
    }
    let element7 = al1.ui.querySelector(".hud-qi");
    function emitZhenqi() {
      al1.bus.emit("zhenqi", { now: record.zhenqi.now, max: record.zhenqi.max });
      if (!element7) {
        return;
      }
      let { now, max } = record.zhenqi,
        frame = Math.max(1, Math.min(100, Math.floor(max > 0 ? (now / max) * 100 : 0)));
      element7.style.backgroundImage =
        'url("' +
        getSrc7(LABELS122.UI, "ui.main.function.circle.purple", { frame: frame }) +
        "\x22)";
      element7.style.pointerEvents = "auto";
    }
    if (element7) {
      buildTip3(element7, () => buildPurple(record.zhenqi.now, record.zhenqi.max));
    }
    al1.socket.on(PACKET36.Config, (reader) => {
      let alM = reader.u8(),
        alN = reader.u32(),
        record = null,
        biguan5 = null;
      if (alM === NUMBERS73.Meridian) {
        record = readRecord62(reader);
        biguan5 = biguan;
      } else {
        if (alM === NUMBERS73.Dantian) {
          record = readRecord64(reader);
          biguan5 = biguan3;
          wuxuedan.setConfig(record);
        } else {
          if (alM === NUMBERS73.Jingjie) {
            record = readRecord65(reader);
            biguan5 = biguan4;
          } else {
            if (alM === NUMBERS73.Lianti) {
              record = readRecord66(reader);
              biguan5 = biguan2;
            }
          }
        }
      }
      if (!(reader.bad || !biguan5)) {
        map.set(alM, alN);
        biguan5.setConfig(record);
        map2.set(alM, record);
        if (map3.has(alM)) {
          map3.get(alM).setConfig(record);
        }
      }
    });
    al1.socket.on(PACKET36.Zhenqi, (reader) => {
      let record2 = readRecord60(reader);
      if (!reader.bad) {
        record.zhenqi.now = record2.now;
        record.zhenqi.max = record2.max;
        emitZhenqi();
        biguan.onZhenqi();
      }
    });
    let alA = (alL, read, biguan, alO) =>
      al1.socket.on(alL, (alP) => {
        let alQ = read(alP);
        if (!alP.bad) {
          biguan.setState(alQ);
          if (alO) {
            alO();
          }
        }
      });
    alA(PACKET36.MeridianState, read, biguan);
    alA(PACKET36.DantianState, read2, biguan3, () => {
      wuxuedan.setState(biguan3.st);
      alv();
    });
    alA(PACKET36.JingjieState, read3, biguan4, alv);
    alA(PACKET36.LiantiState, read5, biguan2);
    let alB = false,
      emitBiguanDot = () => al1.bus.emit("biguan:dot", { on: alB && !aiy() });
    alA(PACKET36.BiguanState, read4, biguan5, () => {
      alB = !!biguan5.st && (biguan5.st.exp > 0 || biguan5.st.zhenqi > 0);
      emitBiguanDot();
    });
    al1.bus.on("cike:change", emitBiguanDot);
    al1.socket.on(PACKET36.BiguanTip, () => leads.show());
    let alD =
      al1.scene && al1.scene.hooks && al1.scene.chars ? new _b(al1.scene, al1.avatars) : null;
    if (alD) {
      al1.bus.on("scene:loading", () => alD.clear());
    }
    let buffer = element ? new Buffer(element.querySelector(".cp-body") || element) : null,
      emitMeridianOpen = (alL) => {
        al1.bus.emit("meridian:open", { tab: "meridian" });
        biguan.select(alL);
      },
      alG = (node) => {
        if (biguan.impactNodeId() === node) {
          emitMeridianOpen(Math.floor(node / 100));
        }
      };
    al1.socket.on(PACKET36.MeridianEvent, (reader) => {
      let record2 = readRecord63(reader);
      if (reader.bad) {
        return;
      }
      let alN = !!al1.game.self && record2.role === al1.game.self.id,
        alO = alN && biguan.isManual(record2.node),
        nowMs = al1.game.nowMs || 0;
      if (record2.kind === NUMBERS76.Start) {
        if (alO) {
          ak0();
        }
        if (alD) {
          alD.start(record2.role, nowMs);
        }
      } else {
        if (record2.kind === NUMBERS76.Success) {
          if (alN) {
            if (alO) {
              ak0();
            }
            record.notify(0, LABELS74["Jingmai_MsgReceivedProxy#冲穴成功"]);
          }
          if (alD) {
            alD.burst(record2.role, burst, nowMs, alO ? () => alG(record2.node) : null);
          } else {
            if (alO) {
              alG(record2.node);
            }
          }
        } else {
          if (record2.kind === NUMBERS76.Branch) {
            if (alN) {
              if (biguan.impact.manualNode) {
                ak0();
              }
              record.notify(0, LABELS74["Jingmai_MsgReceivedProxy#恭喜您成功打通一条经脉"]);
            }
            if (alD) {
              alD.burst(
                record2.role,
                burst2,
                nowMs,
                alN && biguan.impact.manualNode ? () => emitMeridianOpen(0) : null,
              );
            } else {
              if (alN && biguan.impact.manualNode) {
                emitMeridianOpen(0);
              }
            }
          } else {
            if (record2.kind === NUMBERS76.Fail && alN) {
              if (buffer && alO) {
                buffer.show();
              }
              setTimeout(() => {
                if (buffer && alO) {
                  buffer.hide();
                }
                if (alD) {
                  alD.stop(record2.role);
                }
                record.notify(0, a0N, true);
                if (alO) {
                  alG(record2.node);
                  biguan.reopenImpact(record2.node);
                }
              }, VALUE_20005);
            }
          }
        }
      }
    });
    al1.socket.on(PACKET36.Result, (reader) => {
      let record = readRecord61(reader);
      if (!reader.bad) {
        if (record.system === NUMBERS73.Meridian) {
          biguan.onResult(record);
          if (record.act === NUMBERS75.Break && record.status === NUMBERS74.OK) {
            al1.bus.emit("meridian:open", { tab: "meridian" });
            biguan.select(0);
          }
        } else {
          if (record.system === NUMBERS73.Dantian) {
            biguan3.onResult(record);
          } else {
            if (record.system === NUMBERS73.Jingjie) {
              biguan4.onResult(record);
            } else {
              if (record.system === NUMBERS73.Lianti) {
                biguan2.onResult(record);
              } else {
                if (record.system === NUMBERS73.Biguan) {
                  biguan5.onResult(record);
                  if (record.status === NUMBERS74.OK) {
                    leads.drop();
                  }
                }
              }
            }
          }
        }
      }
    });
    al1.bus.on("self:info", () => {
      buildDown(null);
      biguan5.close();
      leads.drop();
      alB = false;
      emitBiguanDot();
    });
    al1.bus.on("self:attr", (payload) => {
      if (typeof payload.copper == "number") {
        copper = payload.copper;
      }
      if (payload.level !== level3) {
        level3 = payload.level;
        alv();
      }
    });
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        biguan5.close();
        leads.drop();
        for (let alM of list) {
          if (alM.page.closePanels) {
            alM.page.closePanels();
          }
        }
      }
    });
    bb((alL, alM) => {
      let list2 = [
        [list[2], level, biguan4.st],
        [list[3], level2, biguan3.st],
      ];
      for (let [first, second, third] of list2) {
        if (flag && alM === second && third && third.open) {
          gb({
            label: first.label,
            open: () => {
              al1.bus.emit("meridian:open", { tab: first.key });
              return first.button;
            },
          });
        }
      }
    });
    al1.bus.on("biguan:open", () => biguan5.open());
    al1.bus.on("meridian:wuxuedan", () => {
      wuxuedan.toggle();
      sendOpen(NUMBERS73.Dantian);
      record.send.dantian(NUMBERS77.Panel, 0);
    });
    al1.bus.on("attr:open", () => {
      if (flag && all) {
        buildDown(null);
      }
    });
    al1.bus.on("meridian:open", (payload) => {
      if (!flag) {
        return;
      }
      let alM = list.find((item) => item.key === (payload && payload.tab)) || list[0];
      al1.bus.emit("attr:open");
      if (!alM.button.classList.contains("hidden")) {
        buildDown(alM);
      }
    });
    al1.onKey("KeyA", () => ald() || biguan5.toggle());
    al1.onKey("Escape", () => {
      if (biguan5.visible) {
        biguan5.close();
      }
      for (let alL of list) {
        if (alL.page.closePanels) {
          alL.page.closePanels();
        }
      }
    });
  },
});
export { EID10153, EID10155, EID2880, Id };
