import "./035-ask-view.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS114 } from "../ui-kit/text-format.js";
import { M as type8 } from "../ui-kit/art-loader.js";
import { e as ajD } from "../character/avatar-head-url.js";
import { a as XAC_NHAN2, b as HUY_BO2 } from "../ui-kit/alert-dialog.js";
import { a as akc, s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { LABELS13 } from "./033-select-view.js";
import {
  At,
  ComoWinView,
  FUNC_16,
  FUNC_24,
  FUNC_37,
  ID_13,
  ListWinView,
  MODE_3,
  NPC_ID_1740,
  PACKET3,
  PACKET4,
  VALUE_110,
  VALUE_111,
  VALUE_19,
  VALUE_210,
  VALUE_211,
  VALUE_47,
  buildAlert7,
  readRecord186,
  readRecord187,
  readRecord188,
  readRecord189,
  readRecord190,
  sU,
} from "./034-list-win-view.js";
import {
  AskView,
  LABELS18,
  LenhView,
  NPC_ID_1738,
  ReviveView,
  THOI_GIAN_DEM_NGUOC_VAO_PHO_BAN,
  VALUE_112,
  VALUE_1201,
  VALUE_1206,
  VALUE_58,
  mj,
  pj,
} from "./035-ask-view.js";
import { Sj } from "./037-eid.js";
a97({
  name: "instance",
  init(al1) {
    let { game, scene, socket, bus } = al1;
    al1.addStyle("css/instance.css");
    let notice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      al7 = () => (game.self ? game.self.id : 0),
      alert = (text) => buildAlert7(al1.ui, text, [{ label: XAC_NHAN2, run: () => {} }]),
      flag = false;
    bus.on("arena:queue", (payload) => {
      flag = !!payload.on;
    });
    let ala = (run) => {
        let text = At("div"),
          alP = (textContent, color) => {
            let alS = At("div", "", textContent);
            alS.style.color = color;
            alS.style.minHeight = "15px";
            text.append(alS);
          };
        alP(LABELS13["队伍当前处于跨服战场报名状态"], LABELS114.YELLOW);
        alP(LABELS13["以下操作将会导致整支队伍取消跨服战场的报名："], LABELS114.RED);
        for (let alQ of [
          "1：新增队伍成员",
          "2：请离队伍成员",
          "3：队员退出队伍",
          "4：变更队长",
          "5：队员换线",
          "6：队员进入副本",
        ]) {
          alP(LABELS13[alQ], LABELS114.RED);
        }
        alP(LABELS13["要进行以上操作需要先取消跨服战场报名，您确认要继续吗？"], LABELS114.YELLOW);
        alP("", LABELS114.YELLOW);
        buildAlert7(al1.ui, text, [
          { label: LABELS13["取消报名,继续操作"], run: run },
          { label: LABELS13["保留报名"], run: () => {} },
        ]);
      },
      sendEnter = (alN, alO, alP, alQ) =>
        socket.send(PACKET3.Enter, (writer) =>
          writer
            .i32(alN)
            .i32(alO)
            .u8(alP)
            .u8(alQ | 0),
        ),
      record = null,
      id = 0,
      ale = false,
      itemTip = (id2, x, y) => {
        let items = game.items;
        if (!items || !items.tooltip || !id2) {
          return;
        }
        if (
          typeof items.def == "function" &&
          !items.def(id2) &&
          typeof items.askDefs == "function"
        ) {
          record = { id: id2, x: x, y: y };
          if (!ale && typeof items.onChange == "function") {
            ale = true;
            items.onChange((alS) => {
              let alT = record;
              if (alS === "defs" && alT && items.def(alT.id)) {
                record = null;
                itemTip(alT.id, alT.x, alT.y);
              }
            });
          }
          items.askDefs([id2]);
          return;
        }
        record = null;
        let item = {
          slot: 0,
          id: id2,
          count: 1,
          quality: 1,
          dur: 0,
          innate: 0,
          stars: [],
          opts: [],
        };
        items.tooltip.show(id2, () => items.describe(item, "bag"), x, y, {
          compare: items.compareFor ? items.compareFor(item) : null,
        });
        id = id2;
      },
      hideItemTip = () => {
        record = null;
        let items = game.items;
        if (id && items && items.tooltip && items.tooltip.visible && items.tooltip.itemId === id) {
          items.tooltip.hide();
        }
        id = 0;
      };
    document.addEventListener(
      "pointerdown",
      (event) => {
        let target = event.target;
        if (id && !(target && typeof target.closest == "function" && target.closest(".pb-link"))) {
          hideItemTip();
        }
      },
      true,
    );
    let lenhView = new LenhView(al1.ui),
      listWinView = new ListWinView(al1.ui, {
        level: () => (game.attr ? game.attr.level : 1),
        notice: notice,
        alert: alert,
        itemTip: itemTip,
        hideItemTip: hideItemTip,
        lenhPanel: (alN, alO) => lenhView.show(alN, alO),
        enter: (alN, alO, alP, alQ) => {
          if (alP !== MODE_3 && flag) {
            ala(() => sendEnter(alN, alO, alP, alQ));
            return;
          }
          sendEnter(alN, alO, alP, alQ);
        },
        rank: (muc) => {
          let record = { handled: false, muc: muc | 0 };
          bus.emit("rank:instance", record);
          return record.handled;
        },
      }),
      comoWinView = new ComoWinView(al1.ui, {
        notice: notice,
        confirm: (lines, alO) => {
          let record = { lines: lines, go: alO, handled: false };
          bus.emit("instance:como-confirm", record);
          if (!record.handled) {
            buildAlert7(al1.ui, lines, [
              { label: XAC_NHAN2, run: alO },
              { label: HUY_BO2, run: () => {} },
            ]);
          }
        },
      });
    socket.on(PACKET4.List, (reader) => {
      let record = readRecord186(reader);
      if (!reader.bad) {
        listWinView.setList(record);
      }
    });
    bus.on("npc:function", (payload) => {
      if (payload.func === FUNC_16) {
        payload.handled = true;
        listWinView.open(payload.npcId);
        socket.send(PACKET3.List, (writer) => writer.i32(payload.npcId));
      } else {
        if (payload.func === FUNC_37 && payload.trans) {
          payload.handled = true;
          comoWinView.open(payload.trans, payload.go);
        } else {
          if (payload.func === FUNC_24 && payload.npcId === NPC_ID_1740) {
            payload.handled = true;
            socket.send(PACKET3.MazeExp);
          }
        }
      }
    });
    let record2 = null,
      now = 0,
      hudElement = At("div", "pb-hud hidden"),
      hudLineElement = At("div", "pb-hud-line"),
      hudLineElement2 = At("div", "pb-hud-line"),
      hudLineElement3 = At("div", "pb-hud-line"),
      hudLineElement4 = At("div", "pb-hud-line"),
      hudLineElement5 = At("div", "pb-hud-line"),
      hudLineElement6 = At("div", "pb-hud-line"),
      hudLineElement7 = At("div", "pb-hud-line"),
      hudLineElement8 = At("div", "pb-hud-line"),
      hudLineElement9 = At("div", "pb-hud-line pb-hud-muc hidden");
    hudElement.append(
      hudLineElement,
      hudLineElement9,
      hudLineElement2,
      hudLineElement3,
      hudLineElement4,
      hudLineElement5,
      hudLineElement6,
      hudLineElement7,
      hudLineElement8,
    );
    let record3 = null,
      aly = (best) => Math.floor(best / 60) + " phút " + (best % 60) + " giây";
    function alz() {
      let alN = record3 !== null && record2 !== null && record3.id === record2.id;
      for (let alO of [hudLineElement2, hudLineElement3, hudLineElement4, hudLineElement5]) {
        alO.classList.toggle("hidden", !alN);
        if (!alN) {
          alO.textContent = "";
        }
      }
      if (alN) {
        hudLineElement2.textContent =
          record3.best > 0
            ? "Thời gian nhanh nhất: " + aly(record3.best)
            : "Thời gian nhanh nhất: Chưa có";
        hudLineElement3.textContent =
          "Hạng hiện tại: " + (record3.rank > 0 ? record3.rank : "Chưa có");
        hudLineElement4.textContent = "Người duy trì kỷ lục：" + (record3.holder || "Chưa có");
        hudLineElement5.textContent =
          record3.record > 0 ? "Đạt kỷ lục: " + aly(record3.record) : "Đạt kỷ lục: Chưa có";
      }
    }
    socket.on(PACKET4.Race, (reader) => {
      let record = readRecord189(reader);
      if (!reader.bad) {
        record3 = record;
        alz();
      }
    });
    al1.ui.append(hudElement);
    function alA() {
      if (!record2) {
        return;
      }
      let elapsedMs =
          (record2.flags & VALUE_19) !== 0
            ? record2.elapsedMs
            : Math.min(record2.elapsedMs + (performance.now() - now), record2.lifeMs),
        [first, second, third] = sU(elapsedMs);
      hudLineElement.textContent =
        "Thời gian phó bản: " + first + " giờ " + second + " phút " + third + " giây";
    }
    function buildInstance() {
      hudElement.classList.toggle("hidden", record2 === null);
      if (document.documentElement) {
        document.documentElement.classList.toggle("vl-instance", record2 !== null);
      }
      if (!record2) {
        return;
      }
      alA();
      let index = record2.name.lastIndexOf(" · ");
      hudLineElement9.textContent =
        index >= 0 ? "Độ khó phó bản: " + record2.name.slice(index + 3) : "";
      hudLineElement9.classList.toggle("hidden", index < 0);
      hudLineElement6.textContent = record2.goal;
      let list = [];
      if (record2.rounds > 0 && record2.round > 0) {
        let alP =
          (record2.flags & VALUE_47) !== 0 ? "BOSS" : record2.id === ID_13 ? "Tầng" : "Lượt";
        list.push(alP + ":\x20" + record2.round + "/" + record2.rounds);
      }
      if (record2.total > 0) {
        list.push("Đã hạ: " + record2.killed + "/" + record2.total);
      }
      hudLineElement7.textContent = list.join("   ");
      hudLineElement8.textContent = record2.hint;
      hudLineElement7.classList.toggle("hidden", list.length === 0);
      hudLineElement8.classList.toggle("hidden", !record2.hint);
      alz();
    }
    bus.on("npc:menu", (payload) => {
      if (payload.npcId === NPC_ID_1738 && record2 && record2.hint) {
        payload.rows.push({ tip: record2.hint });
      }
    });
    let timer = 0;
    function alD(record) {
      record2 = record;
      now = performance.now();
      if (record2 && !timer) {
        timer = window.setInterval(alA, 1000);
      } else {
        if (!record2 && timer) {
          window.clearInterval(timer);
          timer = 0;
        }
      }
      buildInstance();
      if (record2) {
        listWinView.close();
        askView.close();
      } else {
        reviveView.close();
        list = [];
        record3 = null;
      }
    }
    socket.on(PACKET4.State, (reader) => {
      let record = readRecord188(reader);
      if (!reader.bad) {
        alD(record);
      }
    });
    let list = [],
      alF = false;
    socket.on(PACKET4.Ports, (reader) => {
      let record = readRecord190(reader);
      if (!(reader.bad || !scene.info || scene.info.id !== record.sceneId)) {
        list = record.ports.filter((port) => (port.flags & VALUE_210) === 0);
        for (let port of record.ports) {
          let tran = scene.info.trans.find((tran) => tran.x === port.x && tran.y === port.y);
          if (!tran) {
            tran = { id: port.id, x: port.x, y: port.y, target: 0, targetName: port.name };
            scene.info.trans.push(tran);
          }
          tran.closed = (port.flags & VALUE_110) === 0;
        }
      }
    });
    bus.on("scene:enter", () => {
      list = [];
      alF = false;
    });
    scene.hooks.update.push(() => {
      let main = scene.main;
      if (list.length === 0 || !main || main.dead) {
        return;
      }
      let alO = null;
      for (let alP of list) {
        if (Math.max(Math.abs(main.tx - alP.x), Math.abs(main.ty - alP.y)) <= VALUE_112) {
          alO = alP;
          break;
        }
      }
      if (alO) {
        if (!main.moving && !alF) {
          alF = true;
          socket.send(PACKET3.Portal, (writer) => writer.i16(alO.x).i16(alO.y));
        }
      } else {
        alF = false;
      }
    });
    let alert2 = null,
      alH = () => {
        if (alert2) {
          alert2.close();
          alert2 = null;
        }
      };
    socket.on(PACKET4.Confirm, (reader) => {
      let slot = reader.i16(),
        slot2 = reader.i16(),
        text = reader.str();
      if (reader.bad) {
        return;
      }
      alH();
      let run =
        slot === 0 && slot2 === 0
          ? () => {}
          : () => socket.send(PACKET3.Confirm, (writer) => writer.i16(slot).i16(slot2));
      alert2 = buildAlert7(al1.ui, text, [
        { label: XAC_NHAN2, run: run },
        {
          label: HUY_BO2,
          run: () => {
            if (slot === mj && scene.main && scene.main.dead) {
              reviveView.reopen();
            }
          },
        },
      ]);
    });
    bus.on("scene:enter", alH);
    let reviveView = new ReviveView(al1.ui, {
        flower: () => socket.send(PACKET3.Revive, (writer) => writer.u8(VALUE_111)),
        town: () => socket.send(PACKET3.Revive, (writer) => writer.u8(VALUE_211)),
      }),
      alJ = () => {
        let items = al1.game.items,
          alO = 0;
        for (let alP = VALUE_1201; alP <= VALUE_1206 && items && items.store; alP++) {
          alO += items.store.countOf(alP);
        }
        return alO;
      };
    socket.on(PACKET4.Death, (reader) => {
      let alO = reader.u8(),
        free = reader.u8() === 1;
      if (!reader.bad) {
        reviveView.show(alO, {
          free: free,
          roses: alJ(),
          noFlower: record2 !== null && record2.id === ID_13,
        });
      }
    });
    socket.on(PACKET4.Reviving, (reader) => {
      reader.u8();
      if (!reader.bad) {
        reviveView.reviving();
      }
    });
    scene.hooks.update.push(() => {
      if (reviveView.visible && scene.main && !scene.main.dead) {
        reviveView.close();
      }
    });
    let askView = new AskView(al1.ui, {
      reply: (id, alO) => socket.send(PACKET3.Reply, (writer) => writer.i32(id).u8(alO ? 1 : 2)),
      partyName: (party) => LABELS18[party] || "",
      headUrl: (head) => ajD(head) || getSrc7(LABELS122.LOGIN, pj(head)),
    });
    socket.on(PACKET4.Ask, (reader) => {
      let record = readRecord187(reader);
      if (!reader.bad) {
        listWinView.close();
        askView.show(record, al7());
      }
    });
    socket.on(PACKET4.Status, (reader) => {
      let alO = reader.i32(),
        alP = reader.u8();
      if (!reader.bad) {
        askView.setStatus(alO, alP);
      }
    });
    let timer2 = 0,
      alM = () => {
        clearInterval(timer2);
        timer2 = 0;
      };
    socket.on(PACKET4.Countdown, (reader) => {
      reader.i32();
      let alO = reader.u8();
      if (reader.bad) {
        return;
      }
      listWinView.close();
      askView.close();
      alM();
      let max = alO > 0 ? alO : VALUE_58;
      timer2 = setInterval(() => {
        max--;
        if (max <= 0) {
          alM();
        }
        if (scene.main) {
          scene.float(
            scene.main,
            THOI_GIAN_DEM_NGUOC_VAO_PHO_BAN + "：" + Math.max(max, 0),
            "countdown",
            game.nowMs,
          );
        }
      }, 1000);
    });
    socket.on(PACKET4.Fail, (reader) => {
      let text = reader.str();
      askView.close();
      if (!reader.bad && text) {
        alert(text);
        notice(text, type8);
      }
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        flag = false;
        hideItemTip();
        lenhView.close();
        alM();
        alH();
        alD(null);
        listWinView.close();
        askView.close();
        comoWinView.close();
      }
    });
    al1.onKey("Escape", () => {
      if (listWinView.visible) {
        listWinView.close();
      }
      if (comoWinView.visible) {
        comoWinView.close();
      }
    });
    akc.debug("instance", "hệ phó bản sẵn sàng");
  },
});
var ab = class {
  constructor() {
    this.ents = new Map();
    this.texts = new Map();
    this.asked = new Set();
    this.queue = [];
    this.selfId = 0;
    this.selfRev = 0;
    this.textRev = 0;
    this.onChange = null;
    this.extra = new Map();
  }
  get bar() {
    return this.extra.size === 0 ? this.own : [...this.own, ...this.extra.values()];
  }
  setExtra(id, al2, al3) {
    if (al2) {
      this.extra.set(id, al2);
      if (al3) {
        this.texts.set(id, al3);
        this.textRev++;
      }
    } else {
      if (!this.extra.delete(id)) {
        return;
      }
    }
    this.selfRev++;
  }
  get own() {
    let ent = this.ents.get(this.selfId);
    return ent ? ent.list : Sj;
  }
  holder(id) {
    return this.ents.get(id);
  }
  has(al1, al2) {
    let ent = this.ents.get(al1);
    if (!ent) {
      return false;
    }
    for (let index = 0; index < ent.list.length; index++) {
      if (ent.list[index].id === al2) {
        return true;
      }
    }
    return false;
  }
  touch(al1) {
    if (al1 === this.selfId) {
      this.selfRev++;
    }
  }
  setList(al1, list, char) {
    let ent = this.ents.get(al1);
    if (ent && this.onChange) {
      for (let al5 of ent.list) {
        this.onChange(al1, al5, false);
      }
    }
    if (list.length === 0 && al1 !== this.selfId) {
      this.ents.delete(al1);
    } else {
      this.ents.set(al1, { list: list, char: char });
    }
    if (this.onChange) {
      for (let al6 of list) {
        this.onChange(al1, al6, true);
      }
    }
    for (let al7 of list) {
      this.want(al1, al7.id);
    }
    this.touch(al1);
  }
  add(al1, al2, char) {
    let ent = this.ents.get(al1);
    if (ent) {
      if (char) {
        ent.char = char;
      }
    } else {
      ent = { list: [], char: char };
      this.ents.set(al1, ent);
    }
    let index = ent.list.findIndex((item) => item.id === al2.id);
    if (index >= 0) {
      let al6 = ent.list[index];
      ent.list[index] = al2;
      if (this.onChange && al6.effect !== al2.effect) {
        this.onChange(al1, al6, false);
        this.onChange(al1, al2, true);
      }
    } else {
      ent.list.push(al2);
      if (this.onChange) {
        this.onChange(al1, al2, true);
      }
    }
    this.want(al1, al2.id);
    this.touch(al1);
    return index < 0;
  }
  remove(al1, al2) {
    let ent = this.ents.get(al1);
    if (!ent) {
      return null;
    }
    let index = ent.list.findIndex((item) => item.id === al2);
    if (index < 0) {
      return null;
    }
    let al5 = ent.list[index],
      al6 = ent.list.pop();
    if (index < ent.list.length) {
      ent.list[index] = al6;
    }
    if (ent.list.length === 0 && al1 !== this.selfId) {
      this.ents.delete(al1);
    }
    if (this.onChange) {
      this.onChange(al1, al5, false);
    }
    this.touch(al1);
    return al5;
  }
  drop(al1) {
    let ent = this.ents.get(al1);
    if (ent) {
      this.ents.delete(al1);
      if (this.onChange) {
        for (let al3 of ent.list) {
          this.onChange(al1, al3, false);
        }
      }
      this.touch(al1);
    }
  }
  clear() {
    for (let key of [...this.ents.keys()]) {
      this.drop(key);
    }
  }
  controlled(selfId) {
    let ent = this.ents.get(selfId);
    if (!ent) {
      return false;
    }
    for (let al3 of ent.list) {
      if (al3.status === 1 || al3.status === 4) {
        return true;
      }
    }
    return false;
  }
  inDrink(selfId) {
    let ent = this.ents.get(selfId);
    if (!ent) {
      return false;
    }
    for (let al3 of ent.list) {
      if (al3.status === 3) {
        return true;
      }
    }
    return false;
  }
  blinded(selfId) {
    let ent = this.ents.get(selfId);
    if (!ent) {
      return false;
    }
    for (let al3 of ent.list) {
      if (al3.status === 5) {
        return true;
      }
    }
    return false;
  }
  want(al1, al2) {
    if (al1 === this.selfId) {
      this.ask(al2);
    }
  }
  ask(al1) {
    if (!this.asked.has(al1) && !this.texts.has(al1)) {
      this.asked.add(al1);
      this.queue.push(al1);
    }
  }
  takeAsk() {
    return this.queue.splice(0, 16);
  }
  reask() {
    for (let al1 of this.asked) {
      if (!this.texts.has(al1) && !this.queue.includes(al1)) {
        this.queue.push(al1);
      }
    }
  }
  setNote(al1, note) {
    let al3 = this.own.find((item) => item.id === al1);
    if (al3 && al3.note !== note) {
      al3.note = note;
      this.touch(this.selfId);
    }
  }
  setText(name, icon, name2, desc) {
    this.texts.set(name, { icon: icon, name: name2, desc: desc });
    this.textRev++;
  }
};
export { ab };
