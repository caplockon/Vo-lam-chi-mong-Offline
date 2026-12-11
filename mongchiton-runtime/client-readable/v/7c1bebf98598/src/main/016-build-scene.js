import "./015-scene-view.js";
import { a as ahM } from "../ui-kit/rich-text.js";
import { u as kind6, v as VALUE_374 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import {
  Gn,
  Ri,
  Yt,
  buildBox3,
  getImg,
  getKey,
  oi,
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
  y,
} from "./015-scene-view.js";
var VALUE_4002 = 400;
var VALUE_1002 = 100;
var VALUE_92 = 9;
var font = "12px " + ahM;
var FFFF00 = "#ffff00";
var r6 = [
  { type: 1, key: "npc1", label: "NPC chức năng" },
  { type: 3, key: "npc3", label: "NPC buôn bán" },
  { type: 2, key: "npc2", label: "NPC nhiệm vụ" },
];
var l6 = { type: -1, key: "npc1", label: "NPC khác" };
var WY = [
  { key: "npc1", label: "NPC chức năng" },
  { key: "npc2", label: "NPC nhiệm vụ" },
  { key: "npc3", label: "NPC buôn bán" },
  { key: "mob", label: "Quái" },
  { key: "gate", label: "Điểm truyền tống" },
  { key: "player", label: "Người chơi" },
];
function a6(type) {
  return r6.find((item) => item.type === type) || l6;
}
function zY(name) {
  return name + " - thành viên đội";
}
var DU_LONG_DAO = "Du Long Đao";
function XY(cart) {
  let al2 = cart.name + "[" + cart.owner + "]";
  return al2 + "\x0a" + al2;
}
function VY(al1, al2, x, y) {
  return Math.max(Math.abs(al1 - x), Math.abs(al2 - y));
}
function buildField(className) {
  let wrap = Yt("span", "wm-field"),
    input = Yt("input", className);
  input.type = "text";
  input.autocomplete = "off";
  wrap.append(input);
  return { wrap: wrap, input: input };
}
function buildScene(al1, record) {
  let game = al1.game,
    scene = al1.scene,
    record2 = {
      info: null,
      graph: null,
      img: null,
      imgReady: false,
      imgFor: "",
      fitX: 1,
      fitY: 1,
      cw: 1,
      ch: 1,
      dpr: 1,
      staticDirty: true,
      timer: 0,
      hover: null,
      pointerIn: false,
      selectedNpc: 0,
      filters: { npc1: true, npc2: true, npc3: true, mob: true, gate: true, player: true },
      art: null,
      cart: null,
      mates: [],
      wuqi: null,
    },
    root = Yt("div", "wm-scene"),
    caption = Yt("div", "wm-caption"),
    sceneNameElement = Yt("span", "wm-scene-name"),
    root2 = Yt("span", "wm-tag");
  caption.append("Hiện tại: ", sceneNameElement, root2);
  let mapBoxElement = Yt("div", "wm-map-box"),
    canvasElement = Yt("canvas", "wm-canvas"),
    context = canvasElement.getContext("2d"),
    canvas = document.createElement("canvas"),
    context2 = canvas.getContext("2d"),
    tipElement = Yt("div", "wm-tip hidden"),
    emptyElement = Yt("div", "wm-empty", "Chưa vào khu vực nào"),
    mapViewElement = Yt("div", "wm-map-view");
  mapViewElement.append(canvasElement);
  mapBoxElement.append(mapViewElement, tipElement, emptyElement);
  let colElement = Yt("div", "wm-col wm-col-npc"),
    gotoElement = Yt("div", "wm-goto"),
    field = buildField("wm-input wm-goto-input"),
    field2 = buildField("wm-input wm-goto-input");
  for (let am1 of [field, field2]) {
    am1.input.inputMode = "numeric";
    am1.input.maxLength = 4;
  }
  let btnElement = Ri("wm-btn", "Đến", () => alM());
  gotoElement.append(
    Yt("span", "wm-goto-label", "X:"),
    field.wrap,
    Yt("span", "wm-goto-label", "Y:"),
    field2.wrap,
    btnElement,
  );
  let field3 = buildField("wm-input wm-search"),
    input = field3.input;
  input.placeholder = "Tìm NPC…";
  input.maxLength = 30;
  let listElement = Yt("div", "wm-list wm-npc-list");
  colElement.append(gotoElement, field3.wrap, buildBox3(listElement, "wm-grow"));
  let colElement2 = Yt("div", "wm-col wm-col-info"),
    coordElement = Yt("div", "wm-coord"),
    listElement2 = Yt("div", "wm-list wm-gate-list"),
    filterTitleElement = Yt("div", "wm-filter-title", "Hiển thị bộ lọc"),
    filtersElement = Yt("div", "wm-filters");
  for (let am2 of WY) {
    let root = Ri("wm-check is-on", "", () => {
      record2.filters[am2.key] = !record2.filters[am2.key];
      Gn(root, "is-on", record2.filters[am2.key]);
      record2.staticDirty = true;
      alD();
      alQ();
    });
    root.append(Yt("i", "wm-check-box"), Yt("span", "wm-check-label", am2.label));
    root.dataset.filter = am2.key;
    filtersElement.append(root);
  }
  colElement2.append(
    Yt("div", "wm-col-title", "Điểm truyền tống"),
    buildBox3(listElement2, "wm-grow"),
    filterTitleElement,
    buildBox3(filtersElement),
    coordElement,
  );
  root.append(mapBoxElement, colElement, colElement2);
  function alw(id) {
    for (let am5 of scene.list) {
      if (am5.kind === kind6 && am5.cfgId === id) {
        return am5;
      }
    }
    return null;
  }
  function alx(npc) {
    return record2.filters[a6(npc.type).key];
  }
  function aly() {
    let info = record2.info;
    if (record2.imgReady && record2.img && record2.imgFor === info.pathName) {
      record2.cw = Math.max(1, Math.min(VALUE_4002, record2.img.naturalWidth));
      record2.ch = Math.max(1, Math.min(VALUE_4002, record2.img.naturalHeight));
    } else {
      let am5 = Math.min(VALUE_4002 / info.w, VALUE_4002 / info.h);
      record2.cw = Math.max(1, Math.round(info.w * am5));
      record2.ch = Math.max(1, Math.round(info.h * am5));
    }
    record2.fitX = record2.cw / info.w;
    record2.fitY = record2.ch / info.h;
    record2.dpr = Math.min(2, window.devicePixelRatio || 1);
    for (let am6 of [canvasElement, canvas]) {
      am6.width = Math.round(record2.cw * record2.dpr);
      am6.height = Math.round(record2.ch * record2.dpr);
    }
    canvasElement.style.width = record2.cw + "px";
    canvasElement.style.height = record2.ch + "px";
    record2.staticDirty = true;
  }
  function alz() {
    let info = record2.info;
    if (!info || record2.imgFor === info.pathName) {
      return;
    }
    let pathName = info.pathName;
    record2.imgFor = pathName;
    record2.imgReady = false;
    record2.img = getImg("smallMap/" + pathName + ".jpg", (am6) => {
      if (record2.img === am6 && record2.info && record2.info.pathName === pathName) {
        record2.imgReady = true;
        aly();
        alQ();
        alA();
      }
    });
  }
  function alA() {
    let main = scene.main;
    if (!main || mapViewElement.scrollHeight <= mapViewElement.clientHeight + 1) {
      return;
    }
    let am5 = canvasElement.offsetTop + (main.py * record2.fitY) / 25;
    mapViewElement.scrollTop = Math.max(0, Math.round(am5 - mapViewElement.clientHeight / 2));
  }
  function buildArt() {
    if (record2.art) {
      return;
    }
    let am4 = () => {
      record2.staticDirty = true;
      alQ();
    };
    record2.art = {
      gate: oi(src5, am4),
      npc: oi(src10, am4),
      self: oi(src6, am4),
      player: oi(src7, am4),
      monster: oi(src9, am4),
      end: oi(src13, am4),
      cart: oi(src11, am4),
      team: oi(src8, am4),
      wuqi: oi(src12, am4),
    };
    oi(src14, () => {
      filterTitleElement.style.backgroundImage = 'url("' + src14 + "\x22)";
      filterTitleElement.classList.add("has-art");
    });
  }
  function buildGroup() {
    listElement.replaceChildren();
    let info = record2.info,
      list = [...r6, l6];
    for (let am6 of list) {
      let npcs = info.npcs
        .filter((npc) => a6(npc.type) === am6)
        .sort((left, right) => left.id - right.id);
      if (npcs.length === 0) {
        continue;
      }
      let groupElement = Yt("div", "wm-group", am6.label);
      groupElement.dataset.group = am6.key;
      listElement.append(groupElement);
      for (let npc of npcs) {
        let rowElement = Ri("wm-row wm-npc-row", "", () => alL(npc));
        rowElement.append(Yt("span", "wm-row-name", npc.name));
        if (npc.nickname) {
          rowElement.append(Yt("span", "wm-row-sub", npc.nickname));
        }
        rowElement.dataset.npc = String(npc.id);
        rowElement.dataset.filter = am6.key;
        rowElement.dataset.key = getKey(npc.name + "\x20" + (npc.nickname || ""));
        rowElement.addEventListener("mouseenter", () => alW({ kind: "npc", npc: npc }));
        rowElement.addEventListener("mouseleave", () => alW(null));
        listElement.append(rowElement);
      }
    }
    if (listElement.childElementCount === 0) {
      listElement.append(Yt("div", "wm-none", "Khu vực này không có NPC"));
    }
    alD();
  }
  function alD() {
    let key = getKey(input.value.trim()),
      root = null,
      am6 = 0;
    for (let root2 of listElement.children) {
      if (root2.dataset.group) {
        if (root) {
          Gn(root, "hidden", am6 === 0);
        }
        root = root2;
        am6 = 0;
      } else {
        if (root2.dataset.key !== undefined) {
          let am8 =
            record2.filters[root2.dataset.filter] &&
            (key === "" || root2.dataset.key.includes(key));
          Gn(root2, "hidden", !am8);
          if (am8) {
            am6++;
          }
        }
      }
    }
    if (root) {
      Gn(root, "hidden", am6 === 0);
    }
  }
  function alE(target) {
    return (record2.graph && record2.graph.scenes.get(target)) || null;
  }
  function buildRow() {
    listElement2.replaceChildren();
    let info = record2.info,
      am5 = record.level(),
      set = new Set();
    for (let tran of info.trans) {
      if (set.has(tran.target)) {
        continue;
      }
      set.add(tran.target);
      let root = Ri("wm-row wm-gate-row", "", () => record.travelTo({ sceneId: tran.target }));
      root.append(Yt("span", "wm-row-name", tran.targetName));
      let am9 = alE(tran.target);
      if (am9 && am9.levelLimit > 0) {
        root.append(Yt("span", "wm-row-sub", "cấp " + am9.levelLimit));
        Gn(root, "is-locked", am5 < am9.levelLimit);
      }
      root.addEventListener("mouseenter", () => alW({ kind: "gate", gate: tran }));
      root.addEventListener("mouseleave", () => alW(null));
      listElement2.append(root);
    }
    if (listElement2.childElementCount === 0) {
      listElement2.append(Yt("div", "wm-none", "Khu vực này không có điểm truyền tống"));
    }
  }
  function buildSelected() {
    for (let root of listElement.children) {
      if (root.dataset.npc !== undefined) {
        Gn(root, "is-selected", Number(root.dataset.npc) === record2.selectedNpc);
      }
    }
  }
  function alH(am4, am5, am6) {
    coordElement.textContent =
      (am6 ? "Tọa độ con trỏ: " : "Tọa độ nhân vật: ") + am4 + ",\x20" + am5;
  }
  function alI() {
    let main = scene.main;
    if (main) {
      alH(main.tx, main.ty, false);
    } else {
      coordElement.textContent = "";
    }
  }
  function alJ() {
    return game.canAct
      ? true
      : (record.notify("Bị định thân hoặc nhân vật tử vong không thể di chuyển", 5), false);
  }
  function alK(x, y) {
    if (!alJ()) {
      return;
    }
    if (game.moveTo(x, y)) {
      let route = game.route;
      scene.markClick(route[route.length - 2], route[route.length - 1], game.nowMs);
      alQ();
      return;
    }
    let main = scene.main,
      am7 = scene.grid.nearestWalkable(x, y);
    if (!am7 || am7[0] !== main.tx || am7[1] !== main.ty) {
      record.notify("Tọa độ này không thể tìm đường đến", 1);
    }
  }
  function alL(npc) {
    record2.selectedNpc = npc.id;
    buildSelected();
    if (!alJ()) {
      return;
    }
    let target = alw(npc.id);
    if (target && typeof game.interact == "function") {
      game.interact(target);
      alQ();
      return;
    }
    if (target) {
      game.setTarget(target);
    }
    let main = scene.main;
    if (VY(main.tx, main.ty, npc.x, npc.y) <= y) {
      return;
    }
    let am7 = v1(scene.grid, main.tx, main.ty, npc.x, npc.y, y);
    if (!am7 || !game.moveTo(am7[0], am7[1])) {
      record.notify("Không thể tìm đường đến " + npc.name, 1);
      return;
    }
    alQ();
  }
  function alM() {
    let info = record2.info,
      int = Number.parseInt(field.input.value, 10),
      int2 = Number.parseInt(field2.input.value, 10);
    field.input.blur();
    field2.input.blur();
    if (!(!info || !Number.isFinite(int) || !Number.isFinite(int2))) {
      if (int < 0 || int2 < 0 || int >= info.w || int2 >= info.h) {
        record.notify("Tọa độ này vượt quá phạm vi bản đồ", 5);
        return;
      }
      if (scene.grid && scene.grid.solid(int, int2)) {
        record.notify("Tọa độ bạn nhập có chướng ngại, không thể đến được", 5);
        return;
      }
      alK(int, int2);
    }
  }
  function alN(context, am5, am6, am7, am8 = 1) {
    if (!am5.ok) {
      return;
    }
    let am9 = am5.naturalWidth * am8,
      ama = am5.naturalHeight * am8;
    context.drawImage(am5, am6 - am9 / 2, am7 - ama / 2, am9, ama);
  }
  function alO(context, targetName, am6, am7) {
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "bottom";
    let am8 = context.measureText(targetName).width / 2,
      am9 = Math.max(am8 + 3, Math.min(record2.cw - am8 - 3, am6)),
      ama = Math.max(14, am7);
    context.lineJoin = "round";
    context.lineWidth = 2;
    context.strokeStyle = "#000e07";
    context.strokeText(targetName, am9, ama);
    context.fillStyle = "#ffffff";
    context.fillText(targetName, am9, ama);
  }
  function alP() {
    let info = record2.info,
      fitX = record2.fitX,
      fitY = record2.fitY,
      art = record2.art;
    context2.setTransform(record2.dpr, 0, 0, record2.dpr, 0, 0);
    context2.clearRect(0, 0, record2.cw, record2.ch);
    if (record2.imgReady && record2.img) {
      context2.drawImage(record2.img, 0, 0, record2.cw, record2.ch);
    }
    if (record2.filters.gate) {
      for (let tran of info.trans) {
        let am9 = tran.x * fitX,
          ama = tran.y * fitY;
        alN(context2, art.gate, am9, ama);
        let amb = alE(tran.target),
          targetName = amb && amb.info && amb.info.desc ? amb.info.desc : "";
        if (targetName) {
          alO(context2, targetName, am9, ama - 10);
        }
        alO(context2, tran.targetName, am9, ama - (targetName ? 24 : 10));
      }
    }
    for (let npc of info.npcs) {
      if (alx(npc)) {
        alN(context2, art.npc, npc.x * fitX, npc.y * fitY);
      }
    }
    record2.staticDirty = false;
  }
  function alQ() {
    let info = record2.info,
      art = record2.art;
    if (!info || !art || record2.timer === 0) {
      return;
    }
    if (record2.staticDirty) {
      alP();
    }
    let fitX = record2.fitX,
      fitY = record2.fitY,
      am8 = fitX / 25,
      am9 = fitY / 25;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvasElement.width, canvasElement.height);
    context.drawImage(canvas, 0, 0);
    context.setTransform(record2.dpr, 0, 0, record2.dpr, 0, 0);
    let filters = record2.filters;
    if (filters.mob || filters.player) {
      let list = scene.list;
      for (let index = 0; index < list.length; index++) {
        let amk = list[index];
        if (!(amk.isSelf || amk.dead || amk.kind === kind6)) {
          if (amk.kind === VALUE_374) {
            if (filters.mob) {
              alN(context, art.monster, amk.px * am8, amk.py * am9);
            }
          } else {
            if (filters.player && !alR(amk.id)) {
              alN(context, art.player, amk.px * am8, amk.py * am9);
            }
          }
        }
      }
    }
    for (let mate of record2.mates) {
      alN(context, art.team, mate.tx * fitX, mate.ty * fitY);
    }
    let hover = record2.hover;
    if (hover) {
      if (hover.kind === "npc") {
        alN(context, art.npc, hover.npc.x * fitX, hover.npc.y * fitY, 2);
      } else {
        if (hover.kind === "gate") {
          alN(context, art.gate, hover.gate.x * fitX, hover.gate.y * fitY, 1.3);
        } else {
          if (hover.kind === "mate") {
            alN(context, art.team, hover.mate.tx * fitX, hover.mate.ty * fitY, 2);
          } else {
            if (hover.kind === "char" && scene.chars.has(hover.char.id)) {
              alN(
                context,
                hover.char.kind === VALUE_374 ? art.monster : art.player,
                hover.char.px * am8,
                hover.char.py * am9,
                2,
              );
            }
          }
        }
      }
    }
    let main = scene.main;
    if (!main) {
      return;
    }
    let x = main.px * am8,
      y = main.py * am9,
      path = main.path;
    if (path !== null && main.pi * 2 < path.length) {
      context.beginPath();
      context.moveTo(x, y);
      for (let amm = main.pi * 2; amm < path.length; amm += 2) {
        context.lineTo(path[amm] * fitX, path[amm + 1] * fitY);
      }
      context.lineJoin = "round";
      context.lineWidth = 2;
      context.strokeStyle = FFFF00;
      context.setLineDash([6, 4]);
      context.stroke();
      context.setLineDash([]);
      if (art.end.ok) {
        context.drawImage(art.end, path[path.length - 2] * fitX, path[path.length - 1] * fitY - 18);
      }
    }
    context.save();
    context.translate(x, y);
    context.rotate(((180 + main.dir * 45) * Math.PI) / 180);
    alN(context, art.self, 0, 0);
    context.restore();
    let amg = alS();
    if (amg) {
      alN(context, art.cart, amg.x * fitX, amg.y * fitY);
    }
    let amh = alT();
    if (amh) {
      alN(context, art.wuqi, amh.x * fitX, amh.y * fitY);
    }
  }
  function alR(id) {
    return record2.mates.some((mate) => mate.id === id);
  }
  function alS() {
    let cart = record2.cart;
    return cart && record2.info && cart.scene === record2.info.id ? cart : null;
  }
  function alT() {
    let wuqi = record2.wuqi;
    return wuqi && record2.info && wuqi.scene === record2.info.id ? wuqi : null;
  }
  function alU(x, y) {
    let info = record2.info,
      fitX = record2.fitX,
      fitY = record2.fitY,
      filters = record2.filters,
      ama = null,
      amb = VALUE_92 * VALUE_92,
      amc = (amf, amg, amh) => {
        let ami = (amf - x) * (amf - x) + (amg - y) * (amg - y);
        if (ami < amb) {
          amb = ami;
          ama = amh();
        }
      },
      cart = alS();
    if (cart) {
      amc(cart.x * fitX, cart.y * fitY, () => ({ kind: "cart", cart: cart }));
    }
    let wuqi = alT();
    if (wuqi) {
      amc(wuqi.x * fitX, wuqi.y * fitY, () => ({ kind: "wuqi", wuqi: wuqi }));
    }
    for (let mate of record2.mates) {
      amc(mate.tx * fitX, mate.ty * fitY, () => ({ kind: "mate", mate: mate }));
    }
    if (filters.gate) {
      for (let tran of info.trans) {
        amc(tran.x * fitX, tran.y * fitY, () => ({ kind: "gate", gate: tran }));
      }
    }
    for (let npc of info.npcs) {
      if (alx(npc)) {
        amc(npc.x * fitX, npc.y * fitY, () => ({ kind: "npc", npc: npc }));
      }
    }
    if (filters.mob || filters.player) {
      let ami = fitX / 25,
        amj = fitY / 25;
      for (let char of scene.list) {
        if (!(char.isSelf || char.dead || char.kind === kind6)) {
          if (char.kind === VALUE_374 ? filters.mob : filters.player) {
            amc(char.px * ami, char.py * amj, () => ({ kind: "char", char: char }));
          }
        }
      }
    }
    return ama;
  }
  function getTextContent(hover) {
    if (hover.kind === "npc") {
      return hover.npc.nickname ? hover.npc.name + " · " + hover.npc.nickname : hover.npc.name;
    }
    if (hover.kind === "gate") {
      let am5 = alE(hover.gate.target),
        am6 = "Điểm truyền tống: " + hover.gate.targetName;
      if (am5 && am5.info && am5.info.desc) {
        am6 += " · " + am5.info.desc;
      }
      if (am5 && am5.levelLimit > 0) {
        am6 += " (cần cấp " + am5.levelLimit + ")";
      }
      return am6;
    }
    return hover.kind === "cart"
      ? XY(hover.cart)
      : hover.kind === "wuqi"
        ? DU_LONG_DAO
        : hover.kind === "mate"
          ? zY(hover.mate.name)
          : hover.char.name + " (cấp " + hover.char.level + ")";
  }
  function alW(hover) {
    record2.hover = hover;
    alQ();
  }
  function alX(event) {
    let rect = canvasElement.getBoundingClientRect(),
      x = (event.clientX - rect.left) * (record2.cw / Math.max(1, rect.width)),
      y = (event.clientY - rect.top) * (record2.ch / Math.max(1, rect.height)),
      offsetLeft = canvasElement.offsetLeft,
      offsetTop = canvasElement.offsetTop;
    if (canvasElement.offsetParent === mapViewElement) {
      offsetLeft += mapViewElement.offsetLeft - mapViewElement.scrollLeft;
      offsetTop += mapViewElement.offsetTop - mapViewElement.scrollTop;
    }
    return { x: x, y: y, left: offsetLeft, top: offsetTop };
  }
  function alY(am4) {
    let info = record2.info;
    return {
      tx: Math.max(0, Math.min(info.w - 1, Math.round(am4.x / record2.fitX))),
      ty: Math.max(0, Math.min(info.h - 1, Math.round(am4.y / record2.fitY))),
    };
  }
  canvasElement.addEventListener("pointermove", (event) => {
    if (!record2.info) {
      return;
    }
    let am5 = alX(event),
      am6 = alY(am5);
    record2.pointerIn = true;
    alH(am6.tx, am6.ty, true);
    let hover = alU(am5.x, am5.y);
    if (hover) {
      tipElement.textContent = getTextContent(hover);
      tipElement.classList.remove("hidden");
      let am8 = am5.left + am5.x + 14;
      tipElement.style.left =
        (am8 + tipElement.offsetWidth > mapBoxElement.clientWidth
          ? Math.max(0, am5.left + am5.x - 10 - tipElement.offsetWidth)
          : am8) + "px";
      tipElement.style.top = am5.top + am5.y + 16 + "px";
    } else {
      tipElement.classList.add("hidden");
    }
    if (!(
      hover === record2.hover ||
      (hover &&
        record2.hover &&
        hover.kind === record2.hover.kind &&
        hover.npc === record2.hover.npc &&
        hover.gate === record2.hover.gate &&
        hover.char === record2.hover.char &&
        hover.cart === record2.hover.cart &&
        hover.mate === record2.hover.mate &&
        hover.wuqi === record2.hover.wuqi)
    )) {
      alW(hover);
    }
  });
  canvasElement.addEventListener("pointerleave", () => {
    record2.pointerIn = false;
    tipElement.classList.add("hidden");
    alI();
    if (record2.hover) {
      alW(null);
    }
  });
  let timer = 0;
  function am0(hover, am5) {
    tipElement.textContent = getTextContent(hover);
    tipElement.classList.remove("hidden");
    let am6 = am5.left + am5.x + 14;
    tipElement.style.left =
      (am6 + tipElement.offsetWidth > mapBoxElement.clientWidth
        ? Math.max(0, am5.left + am5.x - 10 - tipElement.offsetWidth)
        : am6) + "px";
    tipElement.style.top = am5.top + am5.y + 16 + "px";
    alW(hover);
    clearTimeout(timer);
    timer = setTimeout(() => {
      tipElement.classList.add("hidden");
      if (record2.hover === hover) {
        alW(null);
      }
    }, 2500);
  }
  canvasElement.addEventListener("click", (event) => {
    if (!record2.info) {
      return;
    }
    let am5 = alX(event),
      hover = alU(am5.x, am5.y);
    if (hover && hover.kind === "mate" && buildTouch3()) {
      am0(hover, am5);
    } else {
      if (hover && hover.kind === "npc") {
        alL(hover.npc);
      } else {
        if (hover && hover.kind === "gate") {
          alK(hover.gate.x, hover.gate.y);
        } else {
          if (hover && hover.kind === "cart") {
            alK(hover.cart.x, hover.cart.y);
          } else {
            let am7 = alY(am5);
            alK(am7.tx, am7.ty);
          }
        }
      }
    }
  });
  input.addEventListener("input", alD);
  for (let am4 of [input, field.input, field2.input]) {
    am4.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        am4.blur();
      } else {
        if (event.key === "Enter" && am4 !== input) {
          alM();
        }
      }
    });
  }
  return {
    root: root,
    caption: caption,
    setScene(scene2) {
      record2.info = scene2;
      record2.hover = null;
      record2.pointerIn = false;
      record2.selectedNpc = 0;
      tipElement.classList.add("hidden");
      emptyElement.classList.add("hidden");
      sceneNameElement.textContent = scene2.name;
      let permitPvp = scene.info && scene.info.permitPvp;
      root2.textContent = permitPvp ? "【Khu chiến đấu】" : "【Khu hoà bình】";
      Gn(root2, "is-war", !!permitPvp);
      input.value = "";
      aly();
      buildGroup();
      buildRow();
      alI();
      if (record2.timer !== 0) {
        alz();
        alQ();
        alA();
      }
    },
    setNpcs(npcs) {
      if (record2.info) {
        record2.info = { ...record2.info, npcs: npcs };
        buildGroup();
        record2.staticDirty = true;
        if (record2.timer !== 0) {
          alQ();
        }
      }
    },
    clearScene() {
      record2.info = null;
      record2.hover = null;
      record2.wuqi = null;
      record2.cart = null;
      tipElement.classList.add("hidden");
    },
    setWuQi(wuQi) {
      record2.wuqi = wuQi;
      if (record2.hover && record2.hover.kind === "wuqi" && !alT()) {
        record2.hover = null;
        tipElement.classList.add("hidden");
      }
      alQ();
    },
    setMates(mates) {
      record2.mates = mates;
      if (record2.hover && record2.hover.kind === "mate") {
        let mate = mates.find((mate) => mate.id === record2.hover.mate.id);
        if (mate) {
          record2.hover.mate = mate;
        } else {
          record2.hover = null;
          tipElement.classList.add("hidden");
        }
      }
      alQ();
    },
    setCart(cart) {
      record2.cart = cart;
      if (record2.hover && record2.hover.kind === "cart") {
        if (alS()) {
          record2.hover.cart = cart;
        } else {
          record2.hover = null;
          tipElement.classList.add("hidden");
        }
      }
      alQ();
    },
    setGraph(graph) {
      record2.graph = graph;
      if (record2.info) {
        buildRow();
        record2.staticDirty = true;
        alQ();
      }
    },
    refreshLevel() {
      if (record2.info) {
        buildRow();
      }
    },
    setPos(am5, am6) {
      if (record2.timer !== 0 && !record2.pointerIn) {
        alH(am5, am6, false);
      }
    },
    start() {
      if (record2.timer === 0) {
        record2.timer = setInterval(alQ, VALUE_1002);
        buildArt();
        alz();
        alI();
        alQ();
        alA();
      }
    },
    stop() {
      if (record2.timer !== 0) {
        clearInterval(record2.timer);
        record2.timer = 0;
      }
    },
  };
}
export { buildScene };
