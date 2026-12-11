import "./014-build-btn.js";
import { a as NUMBERS96 } from "../core/core-packets.js";
import { o as ajn } from "../ui-kit/art-loader.js";
import { k as getSrc6, m as aki, r as akm } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { CSS_AUDIO_CSS } from "./014-build-btn.js";
function IY(al1) {
  let element = al1.querySelector(".audio-btn");
  if (!element) {
    return;
  }
  let al3 = null;
  for (let al5 of document.querySelectorAll('link[rel="stylesheet"]')) {
    if (al5.getAttribute("href") === CSS_AUDIO_CSS) {
      al3 = al5;
    }
  }
  if (!al3 || al3.sheet) {
    return;
  }
  element.classList.add("hidden");
  let al4 = () => element.classList.remove("hidden");
  al3.addEventListener("load", al4, { once: true });
  al3.addEventListener("error", al4, { once: true });
  setTimeout(al4, 5000);
}
var yf = Object.freeze({ ok: false });
var B5 = Object.freeze({ ok: true, done: true });
function D5(al1, al2, x, x2) {
  return Math.max(Math.abs(al1 - x), Math.abs(al2 - x2));
}
function v1(grid, x, y, x2, y2, y3) {
  let al7 = grid.nearestWalkable(x2, y2);
  if (!al7) {
    return null;
  }
  let path = grid.findPath(x, y, al7[0], al7[1]);
  if (!path) {
    let alb = grid.reachableNear(x, y, x2, y2);
    path = alb ? grid.findPath(x, y, alb[0], alb[1]) : null;
  }
  if (!path) {
    return null;
  }
  let al9 = path.length / 2 - 1,
    ala = 0;
  for (; ala < al9 && D5(path[ala * 2], path[ala * 2 + 1], x2, y2) > y3;) {
    ala++;
  }
  return [path[ala * 2], path[ala * 2 + 1]];
}
function sendTransport(al1) {
  let game = al1.game,
    scene = al1.scene;
  function al4() {
    let route = game.route;
    return {
      ok: true,
      done: false,
      walk: { route: route, x: route[route.length - 2], y: route[route.length - 1] },
    };
  }
  function halt() {
    let main = scene.main;
    if (!main || !main.path || !game.canAct) {
      return false;
    }
    let al7 = main.pi * 2;
    return al7 < main.path.length && game.moveTo(main.path[al7], main.path[al7 + 1]);
  }
  return {
    now: () => performance.now(),
    sceneId: () => (game.loading || !scene.info ? 0 : scene.info.id),
    level: () => (game.attr ? game.attr.level : 1),
    canAct: () => game.canAct,
    dead: () => scene.main !== null && scene.main.dead,
    pos: () => (scene.main ? { tx: scene.main.tx, ty: scene.main.ty } : null),
    solid: (x, y) => scene.grid === null || scene.grid.solid(x, y),
    walkTo(x, x2, y) {
      if (!game.canAct) {
        return yf;
      }
      let main = scene.main,
        x3 = x,
        y2 = x2;
      if (y > 0) {
        if (D5(main.tx, main.ty, x, x2) > y) {
          let alc = v1(scene.grid, main.tx, main.ty, x, x2, y);
          if (!alc) {
            return yf;
          }
          x3 = alc[0];
          y2 = alc[1];
        } else {
          x3 = main.tx;
          y2 = main.ty;
        }
      } else {
        let ald = scene.grid.nearestWalkable(x, x2);
        if (!ald) {
          return yf;
        }
        x3 = ald[0];
        y2 = ald[1];
      }
      if (main.tx === x3 && main.ty === y2) {
        return main.moving && halt() ? al4() : B5;
      }
      if (game.moveTo(x3, y2)) {
        return al4();
      }
      if (y <= 0 && game.canAct) {
        let ale = scene.grid.reachableNear(main.tx, main.ty, x, x2);
        if (ale && (ale[0] !== x3 || ale[1] !== y2)) {
          return ale[0] === main.tx && ale[1] === main.ty
            ? B5
            : game.moveTo(ale[0], ale[1])
              ? al4()
              : yf;
        }
      }
      return yf;
    },
    walkState(walk) {
      let main = scene.main;
      return !main || walk === null
        ? "changed"
        : game.route === walk.route
          ? "walking"
          : game.route === null && !main.moving && main.tx === walk.x && main.ty === walk.y
            ? "arrived"
            : "changed";
    },
    progress: () => (scene.main ? scene.main.tx * 65536 + scene.main.ty : -1),
    busy: () => game.route !== null || game.keyWalking,
    corrections: () => game.corrections,
    transport: (x, y) => al1.socket.send(NUMBERS96.Transport, (writer) => writer.i16(x).i16(y)),
    halt: halt,
    npcPos(npcId) {
      let npcs = scene.info ? scene.info.npcs : [];
      for (let npc of npcs) {
        if (npc.id === npcId) {
          return { x: npc.x, y: npc.y };
        }
      }
      return null;
    },
  };
}
var src2 = getSrc8("/art/program526/skin/ui.tse/ui.scene.default.tip.png");
var pattern2 = /ξpos(\d+),(\d+),(\d+),(?:k(\d+),)?([^;]*?);/g;
var VALUE_100002 = 10000;
function PY(al1, al2) {
  return al1 > 0 && al2 > 0 && al1 !== al2 ? "switch" : "go";
}
function buildChatPos(al1) {
  ajn.links.push({
    pattern: pattern2,
    node: (al9) => {
      let span = document.createElement("span");
      span.className = "wm-chat-pos";
      span.dataset.pos = al9[1] + "," + al9[2] + "," + al9[3] + "," + (al9[4] || 0);
      let span2 = document.createElement("span");
      span2.className = "wm-pos-pc";
      span2.textContent = "\x20【" + al9[5] + "\x20(" + al9[2] + "," + al9[3] + ")】 ";
      let span3 = document.createElement("span");
      span3.className = "wm-pos-go";
      let image = document.createElement("img");
      image.className = "wm-pos-ico";
      image.alt = "";
      image.draggable = false;
      image.src = src2;
      let span4 = document.createElement("span");
      span4.textContent = "Đi: " + al9[5] + "(" + al9[2] + ",\x20" + al9[3] + ")";
      span3.append(image, span4);
      span.append(span2, span3);
      return span;
    },
  });
  let al2 = al1.ui;
  if (!al2 || typeof al2.addEventListener != "function") {
    return;
  }
  let bus = al1.bus,
    game = al1.game || null,
    al5 = () => (game && game.channel ? game.channel.id | 0 : 0),
    emitTravelTo = (sceneId, second, third) =>
      bus.emit("travel:to", { sceneId: sceneId, tx: second, ty: third, range: 1 }),
    record = null,
    al8 = () => {
      let al9 = record;
      if (al9) {
        if (al5() !== al9.ch) {
          if (Date.now() > al9.until) {
            record = null;
          }
          return;
        }
        if (al9.entered) {
          record = null;
          emitTravelTo(al9.sceneId, al9.tx, al9.ty);
        }
      }
    };
  if (typeof bus.on == "function") {
    bus.on("scene:enter", () => {
      if (record) {
        record.entered = true;
        setTimeout(al8, 0);
      }
    });
    bus.on("self:channel", al8);
    bus.on("travel:cancel", () => {
      record = null;
    });
  }
  al2.addEventListener("click", (event) => {
    let target = event.target;
    for (; target && target !== al2 && !(target.dataset && target.dataset.pos);) {
      target = target.parentNode;
    }
    let pos = target && target.dataset ? target.dataset.pos : undefined;
    if (!pos) {
      return;
    }
    let [sceneId, second, third, alf = 0] = pos.split(",").map(Number);
    if (
      Number.isFinite(sceneId) &&
      Number.isFinite(second) &&
      Number.isFinite(third) &&
      sceneId > 0
    ) {
      event.stopPropagation();
      if (PY(alf | 0, al5()) === "switch") {
        record = {
          sceneId: sceneId,
          tx: second,
          ty: third,
          ch: alf | 0,
          until: Date.now() + VALUE_100002,
          entered: false,
        };
        bus.emit("channel:change", { id: alf | 0 });
        return;
      }
      record = null;
      emitTravelTo(sceneId, second, third);
    }
  });
}
var src3 = getSrc8("/art/program526/skin/skin.tse/");
var src4 = getSrc8("/art/program526/skin/ui.tse/");
function T1(al1) {
  return src3 + al1 + ".png";
}
function wi(al1) {
  return src4 + al1 + ".png";
}
var src5 = wi("ui.map.cutline.0");
var src6 = wi("ui.map.cutline.2");
var src7 = wi("ui.map.cutline.3");
var src8 = wi("ui.map.cutline.4");
var src9 = wi("ui.map.cutline.5");
var src10 = wi("ui.map.cutline.6");
var src11 = wi("ui.map.cutline.19");
var src12 = wi("ui.map.cutline.11");
var src13 = wi("ui.findpath.end.ico");
var src14 = wi("ui.map.smallmap.txt");
var V5 = [
  { url: wi("2093"), offX: -15.85, offY: -28.5 },
  { url: wi("2095"), offX: -15.9, offY: -23.65 },
];
function j5(art) {
  let al2 = "ui.mpa.world.button." + art;
  return { up: wi(al2 + ".up"), over: wi(al2 + ".over"), down: wi(al2 + ".down") };
}
var Q5 = {
  up: T1("ui.button.close.up"),
  over: T1("ui.button.close.over"),
  down: T1("ui.button.close.down"),
};
function buildArt5(closeElement, al2) {
  oi(al2.up, () => {
    let al3 = (over) => {
      closeElement.style.backgroundImage = 'url("' + over + "\x22)";
    };
    closeElement.classList.add("has-art");
    al3(al2.up);
    closeElement.addEventListener("mouseenter", () => al3(al2.over));
    closeElement.addEventListener("mouseleave", () => al3(al2.up));
    closeElement.addEventListener("mousedown", () => al3(al2.down));
    closeElement.addEventListener("mouseup", () => al3(al2.over));
  });
}
var NUMBERS7 = [800, 2500, 6000];
function oi(src, al2) {
  let image = new Image();
  image.ok = false;
  let al4 = 0;
  image.onload = () => {
    image.ok = image.naturalWidth > 0;
    if (image.ok && al2) {
      al2(image);
    }
  };
  image.onerror = () => {
    if (al4 < NUMBERS7.length) {
      setTimeout(() => {
        image.src = src + (src.includes("?") ? "&" : "?") + "retry=" + al4;
      }, NUMBERS7[al4++]);
    }
  };
  image.src = src;
  return image;
}
function getImg(rel, al2) {
  if (!aki(rel)) {
    return oi(getSrc6(rel), al2);
  }
  let image = new Image();
  image.ok = false;
  let al4 = 0;
  image.onload = () => {
    image.ok = image.naturalWidth > 0;
    if (image.ok && al2) {
      al2(image);
    }
  };
  image.onerror = () => {
    if (al4 < NUMBERS7.length) {
      setTimeout(() => akm(image, rel), NUMBERS7[al4++]);
    }
  };
  akm(image, rel);
  return image;
}
function Yt(al1, className = "", textContent = "") {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function Ri(className, textContent, al3) {
  let al4 = Yt("button", className, textContent);
  al4.type = "button";
  al4.addEventListener("click", al3);
  return al4;
}
function buildBox3(listElement, al2 = "") {
  let al3 = Yt("div", al2 ? "wm-box " + al2 : "wm-box");
  al3.append(listElement);
  return al3;
}
function getKey(text) {
  return String(text).normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();
}
function Gn(root, al2, filter) {
  if (filter) {
    root.classList.add(al2);
  } else {
    root.classList.remove(al2);
  }
}
function e6(result) {
  let map = new Map();
  for (let scene of result.scenes) {
    map.set(scene.id, scene);
  }
  let map2 = new Map();
  for (let scene of result.scenes) {
    let list = [];
    for (let tran of scene.trans || []) {
      if (tran.target === scene.id || !map.has(tran.target)) {
        continue;
      }
      let record = list.find((item) => item.to === tran.target);
      if (!record) {
        record = { to: tran.target, portals: [] };
        list.push(record);
      }
      record.portals.push(tran);
    }
    map2.set(scene.id, list);
  }
  return { scenes: map, edges: map2 };
}
function h0(from, to) {
  return from + ">" + to;
}
function _1(graph, from, level, blocked, sceneId) {
  let map = new Map([[from, 0]]),
    tos = [from];
  for (let index = 0; index < tos.length; index++) {
    let from = tos[index];
    if (from === sceneId) {
      break;
    }
    for (let ala of graph.edges.get(from)) {
      if (!(map.has(ala.to) || (blocked !== null && blocked.has(h0(from, ala.to))))) {
        map.set(ala.to, from);
        tos.push(ala.to);
      }
    }
  }
  return map;
}
function t6(al1, sceneId) {
  let list = [];
  for (let al4 = sceneId; al4 !== 0; al4 = al1.get(al4)) {
    list.push(al4);
  }
  return list.reverse();
}
function getNeed(graph, from, blocked = null) {
  let map = new Map();
  if (!graph.scenes.has(from)) {
    return map;
  }
  let map2 = new Map([[from, 0]]);
  for (; map2.size > 0;) {
    let from = 0,
      max = 1 / 0;
    for (let [first, second] of map2) {
      if (second < max) {
        max = second;
        from = first;
      }
    }
    map2.delete(from);
    map.set(from, max);
    for (let ala of graph.edges.get(from)) {
      if (map.has(ala.to) || (blocked !== null && blocked.has(h0(from, ala.to)))) {
        continue;
      }
      let max2 = Math.max(max, graph.scenes.get(ala.to).levelLimit);
      if (!map2.has(ala.to) || max2 < map2.get(ala.to)) {
        map2.set(ala.to, max2);
      }
    }
  }
  return map;
}
function xa(graph, from, sceneId, al4 = {}) {
  let level = al4.level === undefined ? 1 / 0 : al4.level,
    blocked = al4.blocked && al4.blocked.size > 0 ? al4.blocked : null;
  if (!graph.scenes.has(from) || !graph.scenes.has(sceneId)) {
    return { ok: false, reason: "unknown" };
  }
  if (from === sceneId) {
    return { ok: true, hops: [], path: [from] };
  }
  let al7 = _1(graph, from, level, blocked, sceneId);
  if (al7.has(sceneId)) {
    let path = t6(al7, sceneId),
      hops = [];
    for (let index = 1; index < path.length; index++) {
      let ald = graph.edges.get(path[index - 1]).find((item) => item.to === path[index]);
      hops.push({ from: path[index - 1], to: path[index], portals: ald.portals });
    }
    return { ok: true, hops: hops, path: path };
  }
  let level2 = getNeed(graph, from, blocked).get(sceneId);
  if (level2 === undefined) {
    return { ok: false, reason: "unreachable" };
  }
  let al9 = t6(_1(graph, from, level2, blocked, sceneId), sceneId).find(
    (item, index) => index > 0 && graph.scenes.get(item).levelLimit > level,
  );
  return { ok: false, reason: "level", level: level2, scene: al9 === undefined ? sceneId : al9 };
}
function getHops(graph, from, level = 1 / 0) {
  let map = new Map();
  if (!graph.scenes.has(from)) {
    return map;
  }
  let al5 = _1(graph, from, level, null, 0);
  for (let [first, second] of al5) {
    map.set(first, second === 0 ? 0 : map.get(second) + 1);
  }
  return map;
}
function getOwner(graph, al2) {
  let map = new Map(),
    tos = [];
  for (let al5 of al2) {
    if (graph.scenes.has(al5) && !map.has(al5)) {
      map.set(al5, al5);
      tos.push(al5);
    }
  }
  for (let index = 0; index < tos.length; index++) {
    let to = tos[index];
    for (let al8 of graph.edges.get(to)) {
      if (!map.has(al8.to)) {
        map.set(al8.to, map.get(to));
        tos.push(al8.to);
      }
    }
  }
  return map;
}
var state = 0;
var STATE_1 = 1;
var STATE_2 = 2;
var STATE_3 = 3;
var STATE_4 = 4;
var VALUE_5000 = 5000;
var VALUE_15002 = 1500;
var VALUE_6000 = 6000;
var VALUE_300003 = 30000;
var VALUE_600 = 600;
var y = 2;
function i6(al1, left) {
  return Math.max(Math.abs(al1.tx - left.x), Math.abs(al1.ty - left.y));
}
var SceneView = class {
  constructor(adapter) {
    this.adapter = adapter;
    this.state = state;
    this.graph = null;
    this.target = null;
    this.hops = [];
    this.hopIndex = 0;
    this.hopsDone = 0;
    this.portal = null;
    this.walk = null;
    this.blocked = new Set();
    this.since = 0;
    this.nudged = false;
    this.corr = 0;
    this.lastProgress = 0;
    this.progressAt = 0;
    this.expect = 0;
    this.early = null;
    this.onUpdate = () => {};
    this.onEnd = () => {};
  }
  get active() {
    return this.state !== state;
  }
  get nextScene() {
    return this.state !== state && this.hopIndex < this.hops.length
      ? this.hops[this.hopIndex].to
      : 0;
  }
  get hopTotal() {
    return this.hopsDone + this.hops.length - this.hopIndex;
  }
  start(graph, al2) {
    let adapter = this.adapter,
      from = adapter.sceneId();
    if (!from || !adapter.canAct() || adapter.dead()) {
      return { ok: false, reason: "busy" };
    }
    let al5 = xa(graph, from, al2.sceneId, { level: adapter.level() });
    if (!al5.ok) {
      return al5;
    }
    if (this.active) {
      this.finish(false, "replaced");
    }
    this.graph = graph;
    this.target = { ...al2 };
    this.hops = al5.hops;
    this.hopIndex = 0;
    this.hopsDone = 0;
    this.blocked.clear();
    this.corr = adapter.corrections();
    let al6 = null,
      onEnd = this.onEnd;
    this.onEnd = (al8) => {
      al6 = al8;
    };
    try {
      this.advance();
    } finally {
      this.onEnd = onEnd;
    }
    return al6 !== null
      ? al6.ok
        ? { ok: true, hops: 0, done: true }
        : { ok: false, reason: al6.reason }
      : { ok: true, hops: this.hopTotal };
  }
  cancel(reason = "cancelled") {
    if (this.state !== state) {
      if (
        (this.state === STATE_1 || this.state === STATE_4) &&
        this.adapter.walkState(this.walk) === "walking"
      ) {
        this.adapter.halt();
      }
      this.finish(false, reason);
    }
  }
  setState(state) {
    this.state = state;
    this.since = this.adapter.now();
    this.onUpdate();
  }
  touch() {
    this.lastProgress = this.adapter.progress();
    this.progressAt = this.adapter.now();
  }
  finish(ok, reason, detail = "") {
    let target = this.target;
    this.state = state;
    this.hops = [];
    this.hopIndex = 0;
    this.portal = null;
    this.walk = null;
    this.target = null;
    this.onUpdate();
    this.onEnd({ ok: ok, reason: reason, detail: detail, target: target });
  }
  advance() {
    if (this.hopIndex < this.hops.length) {
      this.beginHop();
    } else {
      this.beginFinal();
    }
  }
  beginHop() {
    let adapter = this.adapter;
    for (let index = 0; index < 256; index++) {
      let hop = this.hops[this.hopIndex],
        al4 = adapter.pos();
      if (al4 === null || adapter.sceneId() !== hop.from) {
        this.finish(false, "wrong-scene");
        return;
      }
      let portals = hop.portals.slice().sort((left, right) => i6(al4, left) - i6(al4, right));
      for (let portal of portals) {
        let al8 = adapter.walkTo(portal.x, portal.y, adapter.solid(portal.x, portal.y) ? 1 : 0);
        if (al8.ok) {
          this.portal = portal;
          this.early = null;
          this.touch();
          if (al8.done) {
            adapter.transport(portal.x, portal.y);
            this.nudged = true;
            this.walk = null;
            this.setState(STATE_2);
          } else {
            this.nudged = false;
            this.walk = al8.walk;
            this.setState(STATE_1);
          }
          return;
        }
      }
      this.blocked.add(h0(hop.from, hop.to));
      let al6 = xa(this.graph, hop.from, this.target.sceneId, {
        level: adapter.level(),
        blocked: this.blocked,
      });
      if (!al6.ok) {
        break;
      }
      this.hops = al6.hops;
      this.hopIndex = 0;
    }
    this.finish(false, "no-path");
  }
  beginFinal() {
    let adapter = this.adapter,
      target = this.target;
    if (adapter.sceneId() !== target.sceneId) {
      this.finish(false, "wrong-scene");
      return;
    }
    let x = target.tx,
      x2 = target.ty,
      y2 = target.range > 0 ? target.range : 0;
    if (target.npcId) {
      let al7 = adapter.npcPos(target.npcId);
      if (al7 === null) {
        this.finish(false, "no-npc");
        return;
      }
      x = al7.x;
      x2 = al7.y;
      y2 = Math.max(y2, y);
    }
    if (!(x >= 0 && x2 >= 0)) {
      this.finish(true, "arrived");
      return;
    }
    let al6 = adapter.walkTo(x, x2, y2);
    if (al6.ok) {
      if (al6.done) {
        this.finish(true, "arrived");
      } else {
        this.walk = al6.walk;
        this.touch();
        this.setState(STATE_4);
      }
    } else {
      this.finish(false, "no-path");
    }
  }
  onSceneLoading(expect) {
    if (this.state !== state) {
      if (this.state === STATE_3) {
        if (expect !== this.expect) {
          this.finish(false, "wrong-scene");
        }
        return;
      }
      if (this.state !== STATE_4 && expect === this.hops[this.hopIndex].to) {
        this.expect = expect;
        this.setState(STATE_3);
        return;
      }
      this.finish(false, "wrong-scene");
    }
  }
  onSceneEnter(id) {
    if (this.state !== state) {
      if (this.state !== STATE_4 && id === this.hops[this.hopIndex].to) {
        this.hopIndex++;
        this.hopsDone++;
        this.corr = this.adapter.corrections();
        this.advance();
        return;
      }
      this.finish(false, "wrong-scene");
    }
  }
  onNotice(al1, text) {
    if (al1 === 1) {
      if (
        this.state === STATE_2 ||
        (this.state === STATE_1 && this.adapter.walkState(this.walk) === "arrived")
      ) {
        this.finish(false, "refused", text);
      } else {
        if (this.state === STATE_1) {
          this.early = { text: text, at: this.adapter.now() };
        }
      }
    }
  }
  tick() {
    if (this.state === state) {
      return;
    }
    let adapter = this.adapter,
      now = adapter.now();
    if (this.state === STATE_3) {
      if (now - this.since > VALUE_300003) {
        this.finish(false, "timeout");
      }
      return;
    }
    if (adapter.dead()) {
      this.finish(false, "dead");
      return;
    }
    if (adapter.corrections() !== this.corr) {
      this.finish(false, "corrected");
      return;
    }
    if (this.state === STATE_2) {
      if (adapter.busy()) {
        this.finish(false, "manual");
      } else {
        if (now - this.since > VALUE_6000) {
          this.finish(false, "timeout");
        } else {
          if (!this.nudged && now - this.since > VALUE_15002) {
            this.nudged = true;
            adapter.transport(this.portal.x, this.portal.y);
          }
        }
      }
      return;
    }
    let al3 = adapter.walkState(this.walk);
    if (al3 === "changed") {
      this.finish(false, "manual");
    } else {
      if (al3 === "arrived") {
        if (this.state === STATE_4) {
          this.finish(true, "arrived");
        } else {
          if (this.early !== null && now - this.early.at <= VALUE_600) {
            this.finish(false, "refused", this.early.text);
          } else {
            this.walk = null;
            this.setState(STATE_2);
          }
        }
      } else {
        let lastProgress = adapter.progress();
        if (lastProgress !== this.lastProgress) {
          this.lastProgress = lastProgress;
          this.progressAt = now;
        } else {
          if (now - this.progressAt > VALUE_5000) {
            this.finish(false, "stalled");
          }
        }
      }
    }
  }
};
export {
  Gn,
  IY,
  Q5,
  Ri,
  STATE_2,
  STATE_3,
  SceneView,
  V5,
  Yt,
  buildArt5,
  buildBox3,
  buildChatPos,
  e6,
  getHops,
  getImg,
  getKey,
  getNeed,
  getOwner,
  j5,
  oi,
  sendTransport,
  src10,
  src11,
  src12,
  src13,
  src14,
  src5,
  src6,
  src7,
  src8,
  src9,
  v1,
  xa,
  y,
};
