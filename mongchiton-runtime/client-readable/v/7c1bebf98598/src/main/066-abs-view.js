import "./065-inlay-view.js";
import {
  a as LABELS62,
  b as getBarText,
  c as g1,
  d as gZ,
  e as ip,
  g as it,
  h as buildBtn,
  i as getBarFill,
  j as buildAbs,
  k as Win,
  l as buildAlert,
  m as buildTip,
  n as readRecord11,
  o as readRecord12,
} from "../shops/curio-collection.js";
import { a as a97 } from "../core/feature-registry.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { B as aka, C as akb, s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { TipView } from "./010-tip-view.js";
var FFFFFF2 = "#ffffff";
var fst = "#00ff00";
var FF00003 = "#ff0000";
var VALUE_952 = 95;
var AbsView2 = class {
  constructor(al1, al2, hooks) {
    this.t = al2;
    this.hooks = hooks;
    this.sets = [];
    this.progress = new Map();
    this.selected = 0;
    this.gradeSelected = 0;
    this.openGrades = new Set();
    this.win = new Win(al1, {
      title: al2("#古玩套件收集"),
      width: 532,
      height: 342,
      onOpen: () => hooks.open(),
    });
    let canvas = this.win.canvas;
    this.tree = g1(getBarText("div", "sj-abs sj-tree"), 13, 28);
    this.name = g1(getBarText("div", "sj-abs sj-text sj-yellow sj-wrap"), 185, 10, 328, 50);
    this.colName = g1(getBarText("div", "sj-abs sj-text sj-col sj-green"), 181, 100, 130, 138);
    this.colCount = g1(getBarText("div", "sj-abs sj-text sj-col sj-green"), 276, 100, 112, 138);
    this.colSite = g1(getBarText("div", "sj-abs sj-text sj-col sj-green"), 389, 100, 132, 138);
    this.faces = g1(getBarText("div", "sj-abs"), 191, 254);
    this.bar = g1(getBarText("div", "sj-abs sj-bar"), 405, 11);
    this.barFill = getBarFill(getBarText("div", "sj-bar-fill"), "barFill", { fit: false });
    this.barText = getBarText("div", "t-bar-num sj-bar-text", "0/0");
    this.bar.append(this.barFill, this.barText);
    this.okBtn = g1(
      buildBtn("sj-abs sj-small", al2("CurioCollectPanel#提交物品"), LABELS62.small, () =>
        this.act(hooks.submit),
      ),
      430,
      253,
    );
    this.drawBtn = g1(
      buildBtn("sj-abs sj-small", al2("CurioCollectPanel#领取奖励"), LABELS62.small, () =>
        this.act(hooks.reward),
      ),
      430,
      273,
    );
    hooks.tip(
      this.okBtn,
      "<font color='" +
        FFFFFF2 +
        "\x27>" +
        al2("CurioCollectPanel#自动将背包中的古玩进行提交") +
        "<font color='" +
        fst +
        "\x27>" +
        al2("CurioCollectPanel#已提交数") +
        "</font>",
    );
    hooks.tip(
      this.drawBtn,
      "<font color='" + FFFFFF2 + "\x27>" + al2("CurioCollectPanel#当收集进度为100%时") + "</font>",
    );
    canvas.append(
      getBarFill(g1(getBarText("div", "sj-abs"), 10, 2), "bg"),
      getBarFill(g1(getBarText("div", "sj-abs"), 60, 7), "text1"),
      g1(
        getBarText("div", "sj-abs sj-text sj-blue50 sj-pre", al2("CurioCollectPanel#需要套件")),
        205,
        73,
      ),
      this.tree,
      getBarFill(g1(getBarText("div", "sj-abs"), 60, 201), "text2"),
      g1(
        getBarText(
          "div",
          "sj-abs sj-text sj-wrap",
          al2("CurioCollectPanel#您可以将背包中的古玩分阶段提交"),
        ),
        19,
        227,
        150,
        65,
      ),
      getBarFill(g1(getBarText("div", "sj-abs"), 390, 8), "barBg"),
      this.bar,
      this.name,
      this.colName,
      this.colCount,
      this.colSite,
      this.faces,
      g1(
        getBarText("div", "sj-abs sj-text sj-yellow", al2("CurioCollectPanel#背包中的数量")),
        185,
        235,
        100,
        25,
      ),
      this.okBtn,
      this.drawBtn,
    );
    this.renderContent();
  }
  act(al1) {
    if (this.selected > 0) {
      al1(this.selected);
    }
  }
  stateOf(id) {
    let al2 = this.progress.get(id);
    return al2 ? al2.state : 1;
  }
  update(sets, progress) {
    this.sets = sets;
    this.progress = progress;
    if (this.selected !== -1 && !sets.some((set) => set.id === this.selected) && sets.length > 0) {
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
    let al1 = this.t,
      al2 = [...new Set(this.sets.map((set) => set.grade))].sort((left, right) => left - right),
      barTexts = [];
    for (let gradeSelected of al2) {
      let al5 = this.openGrades.has(gradeSelected),
        barText = getBarText(
          "div",
          "sj-row sj-row-grade" +
            (this.selected === -1 && this.gradeSelected === gradeSelected ? " is-selected" : ""),
        );
      barText.append(
        getBarFill(getBarText("span", "sj-row-icon"), al5 ? "open" : "closed"),
        getBarText(
          "span",
          "sj-row-label",
          gradeSelected + al1("Shouji_ShoujiPlaneMediator#级收集"),
        ),
      );
      barText.addEventListener("click", () => {
        if (al5) {
          this.openGrades.delete(gradeSelected);
        } else {
          this.openGrades.add(gradeSelected);
        }
        this.selected = -1;
        this.gradeSelected = gradeSelected;
        this.render();
      });
      barTexts.push(barText);
      if (!!al5) {
        for (let set of this.sets.filter((set) => set.grade === gradeSelected)) {
          let al8 = this.stateOf(set.id) === 1,
            barText = getBarText(
              "div",
              "sj-row sj-row-set" +
                (al8 ? " sj-blue" : " sj-green") +
                (this.selected === set.id ? " is-selected" : ""),
            ),
            barText2 = getBarText(
              "span",
              al8 ? "sj-red" : "sj-green",
              "(" + al1(al8 ? "#未完成" : "#已完成") + ")",
            );
          barText.append(getBarText("span", "", set.name), barText2);
          barText.addEventListener("click", () => {
            this.selected = set.id;
            this.render();
          });
          barTexts.push(barText);
        }
      }
    }
    gZ(this.tree, barTexts);
  }
  renderContent() {
    let al1 = this.t,
      set = this.sets.find((set) => set.id === this.selected);
    if (!set) {
      this.name.textContent = "";
      gZ(this.colName, []);
      gZ(this.colCount, []);
      gZ(this.colSite, []);
      gZ(this.faces, []);
      this.setBar(0, 0);
      this.okBtn.disabled = true;
      this.drawBtn.disabled = true;
      return;
    }
    let state = this.stateOf(set.id),
      al4 = this.progress.get(set.id);
    this.name.textContent = set.name + al1("CurioCollectPanel#奖励") + set.rewardDesc;
    let barTexts = [],
      barTexts2 = [],
      barTexts3 = [],
      anchors = [],
      al9 = 0,
      ala = 0;
    set.goods.forEach((good, index) => {
      let ald = al4 && al4.got.has(good.id) ? al4.got.get(good.id) : 0,
        ale = state === 1 && ald < good.count;
      barTexts.push(getBarText("div", "sj-line", good.name));
      let barText = getBarText("div", "sj-line"),
        barText2 = getBarText("div", "sj-line");
      if (ale) {
        it(
          barText,
          "<font color='" +
            FF00003 +
            "\x27>" +
            ald +
            "</font><font color='" +
            FFFFFF2 +
            "'>/" +
            good.count +
            "</font>",
        );
        let barText3 = getBarText("button", "sj-link", good.monster);
        barText3.type = "button";
        barText3.addEventListener("click", () => this.hooks.go(good));
        barText2.append(barText3);
        al9 += ald;
      } else {
        barText.textContent = good.count + "/" + good.count;
        barText2.textContent = good.monster;
        al9 += good.count;
      }
      ala += good.count;
      barTexts2.push(barText);
      barTexts3.push(barText2);
      let anchor = g1(
        buildAbs(good.name, this.hooks.iconOf(good.id), this.hooks.bagCount(good.id)),
        index * 42,
        0,
      );
      this.hooks.faceTip(anchor, good.id);
      anchors.push(anchor);
    });
    gZ(this.colName, barTexts);
    gZ(this.colCount, barTexts2);
    gZ(this.colSite, barTexts3);
    gZ(this.faces, anchors);
    this.okBtn.disabled = state !== 1;
    this.drawBtn.disabled = state !== 3;
    if (state === 1) {
      this.setBar(al9, ala);
    } else {
      if (state === 3 || state === 2) {
        this.setBar(ala, ala);
      }
    }
  }
  setBar(al1, al2) {
    this.barText.textContent = al1 + "/" + al2;
    let al3 = al1 <= al2 && al2 !== 0 ? al1 / al2 : 1;
    this.barFill.style.width = Math.round(VALUE_952 * al3) + "px";
  }
};
var DATA_SHOUJI_JSON = "data/shouji.json";
var id5 = 3345;
var FFFF002 = "#ffff00";
var FF00004 = "#ff0000";
var jf = "#00ff00";
a97({
  name: "shouji",
  init(al1) {
    al1.addStyle("css/shouji.css");
    let { socket, bus } = al1,
      record = { sets: [], text: {} },
      al5 = (alf) => (alf in record.text ? record.text[alf] : ""),
      al6 = () => al1.game.items,
      map = new Map(),
      absView,
      al9 = false,
      ala = null,
      alb = false,
      tipView = new TipView(al1.ui);
    function emitTravelTo() {
      let hooks = {
        open: () => socket.send(1100, (writer) => writer.u8(1)),
        submit: (alg) => socket.send(1100, (writer) => writer.u8(2).i32(alg)),
        reward: (alg) => socket.send(1100, (writer) => writer.u8(3).i32(alg)),
        go: (alg) =>
          bus.emit("travel:to", { sceneId: alg.scene, tx: alg.x, ty: alg.y, range: alg.dis }),
        tip: buildTip(al1.ui),
        faceTip: (anchor, id) => {
          let ali = () =>
            al6() && al6().def(id)
              ? al6().describe(
                  { slot: 0, id: id, count: 1, quality: 1, dur: 0, innate: 0, stars: [], opts: [] },
                  "bag",
                )
              : null;
          anchor.addEventListener("pointerenter", (event) => {
            if (ali()) {
              tipView.show(id, ali, event.clientX, event.clientY, { anchor: anchor });
            }
          });
          anchor.addEventListener("pointermove", (event) =>
            tipView.move(event.clientX, event.clientY),
          );
          anchor.addEventListener("pointerleave", () => tipView.hide());
          anchor.addEventListener("click", (event) => {
            if (ali()) {
              tipView.show(id, ali, event.clientX, event.clientY, { anchor: anchor });
            }
          });
        },
        bagCount: (id) => (al6() ? al6().store.countOf(id) : 0),
        iconOf: (alg) => {
          let alh = al6() ? al6().def(alg) : undefined;
          return alh ? alh.icon : 0;
        },
      };
      absView = buildTouch3() ? ala(al5, hooks) : new AbsView2(al1.ui, al5, hooks);
      al9 = true;
      if (al6()) {
        al6().onChange((alg) => {
          if (alg === "bag" || alg === "defs") {
            absView.refresh();
          }
        });
      }
    }
    aiv(DATA_SHOUJI_JSON)
      .then((result) => {
        Object.assign(record, result);
        alb = true;
        if (!buildTouch3() || ala) {
          emitTravelTo();
        }
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu thu thập đồ cổ" });
        console.error("shouji: không nạp được " + DATA_SHOUJI_JSON, error);
      });
    bus.on("shouji:m-noi", (payload) => {
      payload.dat = (alg) => {
        ala = alg;
        if (alb && !absView) {
          emitTravelTo();
        }
      };
    });
    socket.on(1101, (reader) => {
      let record2 = readRecord11(reader);
      if (al9 && !reader.bad) {
        map = record2;
        absView.update(record.sets, map);
      }
    });
    socket.on(1102, (reader) => {
      let record2 = readRecord12(reader);
      if (!al9 || reader.bad) {
        return;
      }
      let alh = map.get(record2.id);
      if (alh) {
        alh.state = 2;
      }
      let set = record.sets.find((set) => set.id === record2.id),
        points = record2.points,
        alk = ip(al5("Shouji_ShoujiProxy#恭喜您完成"), [
          FFFF002,
          set ? set.name : String(record2.id),
          FF00004,
          points[0] + points[1] + points[2] + points[3],
          jf,
          jf,
          points[0],
          jf,
          points[1],
          jf,
          points[2],
          jf,
          points[3],
        ]);
      if (absView.alert) {
        absView.alert(alk);
      } else {
        buildAlert(al1.ui, alk);
      }
      absView.update(record.sets, map);
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || !al9 || payload.func !== 17)) {
        payload.handled = true;
        if (absView.win.visible) {
          absView.win.open();
        } else {
          absView.win.open();
          bus.emit("audio:play", { id: id5 });
        }
      }
    });
    let ale = () => {
      tipView.hide();
      if (al9) {
        absView.win.close();
      }
    };
    bus.on("self:info", () => {
      map = new Map();
      ale();
    });
    bus.on("scene:enter", ale);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        ale();
      }
    });
    al1.onKey("Escape", () => {
      if (al9 && absView.win.visible) {
        absView.win.close();
      }
    });
  },
});
var IG = Object.freeze({ slot: [LABELS122.UI, "ui.tiem.slot"] });
var LABELS31 = Object.freeze({
  title: "title",
  canvas: "canvas_btn",
  close: "closeButton",
  small: "smallButton",
  second: "secondButton",
});
var src24 = getSrc8("/res/data/ico_jpg/icon_");
var Cst = /^#[0-9a-f]{6}$/i;
var VALUE_342 = 34;
function getRoot3(al1, className = "", textContent = "") {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function Hs(root, al2, al3, al4, al5) {
  root.style.left = al2 + "px";
  root.style.top = al3 + "px";
  if (al4 !== undefined) {
    root.style.width = al4 + "px";
  }
  if (al5 !== undefined) {
    root.style.height = al5 + "px";
  }
  return root;
}
function tk(textContent, al2 = []) {
  let al3 = String(textContent || "");
  al2.forEach((item, index) => {
    al3 = al3.replace("$" + index, () => String(item));
  });
  return al3;
}
function Est(al1) {
  let list = [],
    list2 = [],
    al4 = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    al5 = 0,
    al6 = (al8) => {
      if (al8 !== "") {
        let text = al8
          .replace(/&nbsp;/g, "\x20")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
      }
    },
    al7 = String(al1 || "");
  for (let match = al4.exec(al7); match !== null; match = al4.exec(al7)) {
    al6(al7.slice(al5, match.index));
    al5 = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      al6("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*([^"'\s>]+)/i.exec(match[3]),
            alb = list2.length > 0 ? list2[list2.length - 1] : null;
          list2.push(match2 && Cst.test(match2[1]) ? match2[1].toLowerCase() : alb);
        }
      }
    }
  }
  al6(al7.slice(al5).replace(/<[^>]*$/, ""));
  return list;
}
function Jf(guide, al2) {
  guide.textContent = "";
  for (let al3 of Est(al2)) {
    let span = document.createElement("span");
    span.textContent = al3.text;
    if (al3.color) {
      span.style.color = al3.color;
    }
    guide.appendChild(span);
  }
  return guide;
}
function buildArt7(root, al2) {
  al2.then((result) => root.classList.toggle("has-art", result));
  return root;
}
function buildBtn9(al1, textContent, al3, onOk) {
  let root = getRoot3("button", "lk-btn " + al1, textContent);
  root.type = "button";
  root.addEventListener("click", () => {
    root.blur();
    if (!root.disabled) {
      onOk();
    }
  });
  return buildArt7(root, aka(root, al3));
}
function ek(root, al2, al3) {
  let [file, name] = IG[al2];
  return buildArt7(root, akr(root, file, name, al3));
}
function getBar4(root, canvas, al3) {
  return buildArt7(root, akb(root, canvas, al3));
}
var map4 = new Map();
function buildIcon(root, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        root.style.backgroundImage = 'url("' + src + "\x22)";
        root.classList.add("has-icon");
      }
    },
    buildIcons = map4.get(src);
  if (buildIcons === true || buildIcons === false) {
    buildIcon(buildIcons);
    return;
  }
  if (Array.isArray(buildIcons)) {
    buildIcons.push(buildIcon);
    return;
  }
  let list = [buildIcon];
  map4.set(src, list);
  let image = new Image(),
    al7 = (al8) => {
      map4.set(src, al8);
      for (let al9 of list) {
        al9(al8);
      }
    };
  image.onload = () => al7(true);
  image.onerror = () => al7(false);
  image.src = src;
}
export { Hs, Jf, LABELS31, VALUE_342, buildBtn9, buildIcon, ek, getBar4, getRoot3, src24, tk };
