import "./016-build-scene.js";
import { a as src36, c as a1B, d as a1C } from "../quests/escort-window.js";
import {
  Gn,
  Ri,
  V5,
  Yt,
  buildBox3,
  getHops,
  getKey,
  getNeed,
  getOwner,
  j5,
  oi,
  xa,
} from "./015-scene-view.js";
function buildWorld(al1, record) {
  let record2 = {
      graph: null,
      owner: new Map(),
      places: new Map(),
      items: new Map(),
      hover: 0,
      trip: 0,
      hops: new Map(),
      need: new Map(),
      visible: false,
      dirty: true,
      artAsked: false,
      bgAsked: false,
    },
    root = Yt("div", "wm-world hidden"),
    artElement = Yt("div", "wm-art"),
    nodesElement = Yt("div", "wm-nodes"),
    root2 = Yt("div", "wm-here hidden");
  V5.forEach((item, index) => {
    let alA = Yt("i", "wm-here-frame wm-here-" + index);
    alA.style.left = item.offX + "px";
    alA.style.top = item.offY + "px";
    alA.style.backgroundImage = 'url("' + item.url + "\x22)";
    root2.append(alA);
  });
  let emptyElement = Yt("div", "wm-empty", "Đang tải bản đồ thế giới…");
  artElement.append(nodesElement, root2, emptyElement);
  let colElement = Yt("div", "wm-col wm-col-world"),
    fieldElement = Yt("span", "wm-field"),
    inputElement = Yt("input", "wm-input wm-search");
  inputElement.type = "text";
  inputElement.placeholder = "Tìm khu vực…";
  inputElement.maxLength = 30;
  inputElement.autocomplete = "off";
  fieldElement.append(inputElement);
  let listElement = Yt("div", "wm-list wm-place-list"),
    cardElement = Yt("div", "wm-card");
  colElement.append(fieldElement, buildBox3(listElement, "wm-grow"), cardElement);
  let artViewElement = Yt("div", "wm-art-view");
  artViewElement.append(artElement);
  root.append(artViewElement, colElement);
  function alf(sceneId) {
    let scene = record2.graph.scenes.get(sceneId);
    return scene ? scene.name : String(sceneId);
  }
  function alg(hover) {
    let alz = record.currentScene();
    for (let alA of a1C) {
      if (alA.to === hover && (record2.hops.has(alA.sceneId) || alA.sceneId === alz)) {
        return alA;
      }
    }
    return null;
  }
  function alh(hover) {
    if (hover === record.currentScene()) {
      return { kind: "here" };
    }
    if (record2.hops.has(hover)) {
      return { kind: "ok", hops: record2.hops.get(hover) };
    }
    if (record2.need.has(hover)) {
      return { kind: "level", level: record2.need.get(hover) };
    }
    let gate = alg(hover);
    return gate ? { kind: "npc", gate: gate } : { kind: "none" };
  }
  function ali(record) {
    if (record.node && record.art) {
      let down = record.pressed
        ? record.art.down
        : record.hot || record.onRoute
          ? record.art.over
          : record.art.up;
      record.node.style.backgroundImage = 'url("' + down + "\x22)";
    }
  }
  function alj() {
    if (!record2.bgAsked) {
      record2.bgAsked = true;
      oi(src36, (aly) => {
        artElement.style.backgroundImage = 'url("' + aly.src + "\x22)";
      });
    }
  }
  function buildArt() {
    if (!(record2.artAsked || record2.items.size === 0)) {
      record2.artAsked = true;
      for (let [first, second] of record2.items) {
        let place = record2.places.get(first);
        if (!second.node || !place) {
          continue;
        }
        let art = j5(place.art);
        oi(art.up, () => {
          second.art = art;
          second.node.classList.add("has-art");
          ali(second);
        });
      }
    }
  }
  function emitWorldmapPlace(sceneId) {
    let record3 = {
      sceneId: sceneId,
      scene: (record2.graph && record2.graph.scenes.get(sceneId)) || null,
      handled: false,
    };
    al1.bus.emit("worldmap:place", record3);
    if (!record3.handled) {
      record.travelTo({ sceneId: sceneId });
    }
  }
  function buildRow(scene, alz) {
    let row = Ri(
        alz ? "wm-row wm-place-row is-sub" : "wm-row wm-place-row",
        "",
        alz ? () => record.travelTo({ sceneId: scene.id }) : () => emitWorldmapPlace(scene.id),
      ),
      tag = Yt("span", "wm-row-sub");
    row.append(Yt("span", "wm-row-name", scene.name));
    if (scene.levelLimit > 0) {
      row.append(Yt("span", "wm-row-lv", "cấp " + scene.levelLimit));
    }
    row.append(tag);
    row.dataset.key = getKey(scene.name);
    row.addEventListener("mouseenter", () => alx(scene.id));
    row.addEventListener("mouseleave", () => alx(0));
    listElement.append(row);
    return { row: row, tag: tag };
  }
  function buildNode() {
    let graph = record2.graph;
    nodesElement.replaceChildren();
    listElement.replaceChildren();
    record2.items.clear();
    record2.places.clear();
    record2.artAsked = false;
    for (let alA of a1B) {
      if (graph.scenes.has(alA.id)) {
        record2.places.set(alA.id, alA);
      }
    }
    record2.owner = getOwner(graph, [...record2.places.keys()]);
    let places = [...record2.places.values()].sort((left, right) => {
      let scene = graph.scenes.get(left.id),
        scene2 = graph.scenes.get(right.id);
      return scene.levelLimit - scene2.levelLimit || left.id - right.id;
    });
    for (let place of places) {
      let scene = graph.scenes.get(place.id),
        node = Ri("wm-node", "", () => emitWorldmapPlace(place.id));
      node.style.left = place.x + "px";
      node.style.top = place.y + "px";
      node.style.width = place.w + "px";
      node.style.height = place.h + "px";
      let nodeLvElement = Yt("span", "wm-node-lv");
      node.append(Yt("span", "wm-node-name", scene.name), nodeLvElement);
      nodesElement.append(node);
      let row = buildRow(scene, false),
        record = {
          node: node,
          lv: nodeLvElement,
          row: row.row,
          tag: row.tag,
          art: null,
          hot: false,
          pressed: false,
          onRoute: false,
        };
      record2.items.set(place.id, record);
      node.addEventListener("mouseenter", () => {
        record.hot = true;
        ali(record);
        alx(place.id);
      });
      node.addEventListener("mouseleave", () => {
        record.hot = false;
        record.pressed = false;
        ali(record);
        alx(0);
      });
      node.addEventListener("mousedown", () => {
        record.pressed = true;
        ali(record);
      });
      node.addEventListener("mouseup", () => {
        record.pressed = false;
        ali(record);
      });
      let scenes = [];
      for (let [first, second] of record2.owner) {
        if (second === place.id && first !== place.id) {
          scenes.push(graph.scenes.get(first));
        }
      }
      scenes.sort((left, right) => left.id - right.id);
      for (let scene of scenes) {
        let row = buildRow(scene, true);
        record2.items.set(scene.id, {
          node: null,
          lv: null,
          row: row.row,
          tag: row.tag,
          art: null,
          hot: false,
          pressed: false,
          onRoute: false,
        });
      }
    }
    emptyElement.classList.add("hidden");
    alo();
    if (record2.visible) {
      buildArt();
    }
  }
  function alo() {
    let key = getKey(inputElement.value.trim());
    for (let root of listElement.children) {
      Gn(root, "hidden", key !== "" && !root.dataset.key.includes(key));
    }
  }
  function buildRoute(aly) {
    let set = new Set();
    for (let alA of aly || []) {
      let alB = record2.owner.get(alA);
      if (alB !== undefined) {
        set.add(alB);
      }
    }
    for (let [first, second] of record2.items) {
      let onRoute = set.size > 1 && set.has(first);
      if (second.node && second.onRoute !== onRoute) {
        second.onRoute = onRoute;
        Gn(second.node, "is-route", onRoute);
        ali(second);
      }
    }
  }
  function buildCardLine(textContent, alz) {
    if (alz) {
      let cardLineElement = Yt("div", "wm-card-line");
      cardLineElement.append(
        Yt("span", "wm-card-key", textContent),
        Yt("span", "wm-card-val", alz),
      );
      cardElement.append(cardLineElement);
    }
  }
  function buildCardTitle(hover) {
    cardElement.replaceChildren();
    let scene = record2.graph.scenes.get(hover);
    if (!scene) {
      return;
    }
    let info = scene.info || {};
    cardElement.append(Yt("div", "wm-card-title", "Truyền tống"));
    buildCardLine("Bản đồ:", scene.name);
    buildCardLine("Giới hạn:", scene.levelLimit > 0 ? "Cấp " + scene.levelLimit : "Không");
    buildCardLine("Loại quái:", info.monst);
    buildCardLine("Cấp luyện:", info.desc || info.level);
    buildCardLine("Loại BOSS:", info.bossName);
    buildCardLine("Xuất hiện:", info.time ? info.time.split(",").join(",\x20") : "");
    let alB = alh(hover),
      textContent = "";
    if (alB.kind === "here") {
      textContent = "Bạn đã ở trong khu vực này";
    } else {
      if (alB.kind === "ok") {
        let alE = xa(record2.graph, record.currentScene(), hover, { level: record.level() }),
          alF = alE.ok ? alE.path.slice(1, -1).map(alf) : [];
        textContent =
          "Chạy bộ " + alB.hops + " chặng" + (alF.length > 0 ? ", qua " + alF.join(",\x20") : "");
      } else {
        if (alB.kind === "level") {
          textContent = "Cần đạt cấp " + alB.level + " mới chạy bộ tới được";
        } else {
          if (alB.kind === "npc") {
            textContent =
              "Không thể đi vào cảnh này, nhấn để tìm NPC truyền tống ở " + alf(alB.gate.sceneId);
          } else {
            textContent = "Không thể đi vào cảnh này";
          }
        }
      }
    }
    let root = Yt("div", "wm-card-note", textContent);
    Gn(root, "is-bad", alB.kind === "level" || alB.kind === "none");
    cardElement.append(root);
  }
  function buildCardTitle2() {
    cardElement.replaceChildren();
    cardElement.append(
      Yt("div", "wm-card-title", "Truyền tống"),
      Yt("div", "wm-card-note", "Nhấn vào tên khu vực có thể chuyển đến khu vực đó"),
    );
  }
  function refresh() {
    let graph = record2.graph;
    if (!graph || !record2.visible) {
      record2.dirty = true;
      return;
    }
    record2.dirty = false;
    let from = record.currentScene(),
      level = record.level();
    record2.hops = getHops(graph, from, level);
    record2.need = getNeed(graph, from);
    for (let [hover, second] of record2.items) {
      let alF = alh(hover),
        textContent = "";
      if (alF.kind === "here") {
        textContent = "đang ở đây";
      } else {
        if (alF.kind === "ok") {
          textContent = alF.hops + " chặng";
        } else {
          if (alF.kind === "level") {
            textContent = "cần cấp " + alF.level;
          } else {
            if (alF.kind === "npc") {
              textContent = "truyền tống";
            } else {
              textContent = "không có đường";
            }
          }
        }
      }
      second.tag.textContent = textContent;
      for (let root of [second.row, second.node]) {
        if (root) {
          Gn(root, "is-here", alF.kind === "here");
          Gn(root, "is-locked", alF.kind === "level");
          Gn(root, "is-far", alF.kind === "none");
          Gn(root, "is-dest", hover === record2.trip);
        }
      }
      if (second.lv) {
        second.lv.textContent = alF.kind === "level" ? "cần cấp " + alF.level : "";
      }
    }
    let alB = record2.owner.get(from),
      place = alB === undefined ? undefined : record2.places.get(alB);
    if (place) {
      root2.style.left = place.markX + "px";
      root2.style.top = place.markY + "px";
    }
    Gn(root2, "hidden", !place);
    alw();
  }
  function alv() {
    if (root2.classList.contains("hidden")) {
      return;
    }
    let float = Number.parseFloat(root2.style.left) || 0,
      float2 = Number.parseFloat(root2.style.top) || 0;
    if (artViewElement.scrollWidth > artViewElement.clientWidth + 1) {
      artViewElement.scrollLeft = Math.max(0, Math.round(float - artViewElement.clientWidth / 2));
    }
    if (artViewElement.scrollHeight > artViewElement.clientHeight + 1) {
      artViewElement.scrollTop = Math.max(0, Math.round(float2 - artViewElement.clientHeight / 2));
    }
  }
  function alw() {
    let graph = record2.graph;
    if (!graph) {
      return;
    }
    let hover = record2.hover || record2.trip;
    if (!hover) {
      buildRoute(null);
      buildCardTitle2();
      return;
    }
    let alA = xa(graph, record.currentScene(), hover, { level: record.level() });
    buildRoute(alA.ok ? alA.path : null);
    buildCardTitle(hover);
  }
  function alx(hover) {
    if (record2.hover !== hover) {
      record2.hover = hover;
      alw();
    }
  }
  inputElement.addEventListener("input", alo);
  inputElement.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Escape") {
      inputElement.blur();
    }
  });
  return {
    root: root,
    setGraph(graph) {
      record2.graph = graph;
      buildNode();
      refresh();
      if (record2.visible) {
        alv();
      }
    },
    setError(error) {
      emptyElement.textContent = error;
      emptyElement.classList.remove("hidden");
    },
    refresh: refresh,
    show() {
      record2.visible = true;
      root.classList.remove("hidden");
      alj();
      buildArt();
      if (record2.dirty) {
        refresh();
      }
      alv();
    },
    hide() {
      record2.visible = false;
      record2.hover = 0;
      root.classList.add("hidden");
    },
    setTrip(trip) {
      if (record2.trip !== trip) {
        record2.trip = trip;
        refresh();
      }
    },
  };
}
var VALUE_2003 = 200;
var d6 = "Bị định thân hoặc nhân vật tử vong không thể di chuyển";
var BAN_DA_O_TRONG_KHU_VUC_NAY = "Bạn đã ở trong khu vực này";
var KHONG_THE_DI_VAO_CANH_NAY = "Không thể đi vào cảnh này";
var LABELS3 = {
  dead: "Nhân vật tử vong, đã dừng tự tìm đường",
  corrected: "Vị trí bị máy chủ chỉnh lại, đã dừng tự tìm đường",
  "wrong-scene": "Đã sang khu vực khác, dừng tự tìm đường",
  timeout: "Không qua được điểm truyền tống, đã dừng tự tìm đường",
  stalled: "Nhân vật không đi tiếp được, đã dừng tự tìm đường",
  "no-path": "Không thể tìm đường đến nơi này",
  "no-npc": "Không tìm thấy NPC ở khu vực này",
};
var textContent = "Nhấn vào tên khu vực có thể chuyển đến khu vực đó";
export {
  BAN_DA_O_TRONG_KHU_VUC_NAY,
  KHONG_THE_DI_VAO_CANH_NAY,
  LABELS3,
  VALUE_2003,
  buildWorld,
  d6,
  textContent,
};
