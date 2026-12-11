import "./017-build-world.js";
import { d as a1C } from "../quests/escort-window.js";
import { P as LABELS84 } from "../quests/assassin-quest.js";
import {
  r as VALUE_011,
  s as VALUE_169,
  t as VALUE_279,
  u as VALUE_356,
} from "../quests/quest-dialog-text.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { a as aiu } from "../core/data-fetch.js";
import { u as kind6 } from "../core/core-packets.js";
import {
  a as ajM,
  b as getTransform,
  i as ajU,
  s as buildMwBack,
} from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import {
  Gn,
  Q5,
  Ri,
  STATE_2,
  STATE_3,
  SceneView,
  Yt,
  buildArt5,
  buildChatPos,
  e6,
  sendTransport,
  xa,
} from "./015-scene-view.js";
import { buildScene } from "./016-build-scene.js";
import {
  BAN_DA_O_TRONG_KHU_VUC_NAY,
  KHONG_THE_DI_VAO_CANH_NAY,
  LABELS3,
  VALUE_2003,
  buildWorld,
  d6,
  textContent,
} from "./017-build-world.js";
a97({
  name: "worldmap",
  init(al1) {
    al1.addStyle("css/worldmap.css");
    buildChatPos(al1);
    let bus = al1.bus,
      game = al1.game,
      scene = al1.scene,
      graph = null,
      al6 = null,
      level = 1,
      al8 = false,
      al9 = "scene",
      timer = 0,
      alb = false;
    function notify(text, type = 0) {
      alb = true;
      try {
        bus.emit("notice", { type: type, text: text });
      } finally {
        alb = false;
      }
    }
    function ald(sceneId) {
      let scene = graph ? graph.scenes.get(sceneId) : null;
      return scene ? scene.name : "khu vực đó";
    }
    let record = {
        travelTo: travelTo,
        notify: notify,
        level: () => level,
        currentScene: () => (scene.info && !game.loading ? scene.info.id : 0),
      },
      root = Yt("div", "wm-window hidden"),
      titlebarElement = Yt("div", "wm-titlebar"),
      closeElement = Ri("wm-close", "Đóng", () => alv(false));
    titlebarElement.append(closeElement);
    let scene2 = buildScene(al1, record),
      world = buildWorld(al1, record),
      tabsElement = Yt("div", "wm-tabs"),
      root2 = Ri("wm-tab is-active", "Hiện tại", () => buildActive("scene")),
      root3 = Ri("wm-tab", "Thế giới", () => buildActive("world"));
    tabsElement.append(root2, root3);
    let root4 = Yt("div", "wm-caption wm-world-tip hidden", textContent),
      tabrowElement = Yt("div", "wm-tabrow");
    tabrowElement.append(tabsElement, scene2.caption, root4);
    let bodyElement = Yt("div", "wm-body");
    bodyElement.append(scene2.root, world.root);
    let panelElement = Yt("div", "wm-panel");
    panelElement.append(tabrowElement, bodyElement);
    root.append(titlebarElement, panelElement);
    al1.ui.append(root);
    function buildActive(alU) {
      al9 = alU;
      Gn(root2, "is-active", al9 === "scene");
      Gn(root3, "is-active", al9 === "world");
      Gn(scene2.caption, "hidden", al9 !== "scene");
      Gn(root4, "hidden", al9 !== "world");
      als();
    }
    function als() {
      let alU = al8 && al9 === "scene",
        alV = al8 && al9 === "world";
      Gn(scene2.root, "hidden", al9 !== "scene");
      if (alU) {
        scene2.start();
      } else {
        scene2.stop();
      }
      if (alV) {
        world.show();
        load().catch(() => {});
      } else {
        world.hide();
      }
    }
    let alu = false;
    function alv(alU) {
      if (!(alU && !scene.info)) {
        if (alU && !alu) {
          alu = true;
          buildArt5(closeElement, Q5);
        }
        al8 = alU;
        if (al8 && al9 !== "scene") {
          buildActive("scene");
        }
        Gn(root, "hidden", !al8);
        if (al8) {
          ajU(root);
        }
        als();
      }
    }
    root.addEventListener("mousedown", (event) => {
      if (event.target.tagName === "INPUT") {
        return;
      }
      event.preventDefault();
      let activeElement = document.activeElement;
      if (activeElement && activeElement.tagName === "INPUT" && root.contains(activeElement)) {
        activeElement.blur();
      }
    });
    let record2 = null;
    titlebarElement.addEventListener("pointerdown", (event) => {
      let target = event.target;
      if (event.button !== 0 || target.tagName === "BUTTON") {
        return;
      }
      let rect = root.getBoundingClientRect();
      record2 = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
      titlebarElement.setPointerCapture(event.pointerId);
    });
    titlebarElement.addEventListener("pointermove", (event) => {
      if (!record2) {
        return;
      }
      let rect = root.getBoundingClientRect(),
        alW = Math.max(
          40 - rect.width,
          Math.min(window.innerWidth - 40, event.clientX - record2.dx),
        ),
        alX = Math.max(0, Math.min(window.innerHeight - 40, event.clientY - record2.dy));
      root.style.left = alW + "px";
      root.style.top = alX + "px";
      root.style.transform = getTransform(ajM(root));
    });
    let alx = () => {
      record2 = null;
    };
    titlebarElement.addEventListener("pointerup", alx);
    titlebarElement.addEventListener("pointercancel", alx);
    function aly() {
      if (al8 && buildMwBack(root)) {
        ajU(root);
        return;
      }
      alv(!al8);
    }
    let btnElement = Ri("wm-btn wm-open-btn hidden", "Bản đồ", aly);
    aif(btnElement, "Xem bản đồ hiện tại và thế giới (M)");
    let element = al1.ui.querySelector(".minimap-panel");
    if (element) {
      element.append(btnElement);
    } else {
      btnElement.classList.add("is-float");
      al1.ui.append(btnElement);
    }
    al1.onKey("KeyM", aly);
    al1.onKey("Escape", () => {
      if (al8) {
        alv(false);
      }
    });
    let root5 = Yt("div", "wm-banner hidden"),
      bannerNameElement = Yt("b", "wm-banner-name"),
      bannerTextElement = Yt("span", "wm-banner-text");
    bannerTextElement.append("Tới ", bannerNameElement);
    let bannerHopElement = Yt("span", "wm-banner-hop"),
      btnElement2 = Ri("wm-btn wm-banner-stop", "Hủy", () => sceneView.cancel("cancelled")),
      bannerLineElement = Yt("div", "wm-banner-line");
    bannerLineElement.append(bannerTextElement, bannerHopElement, btnElement2);
    root5.append(Yt("div", "wm-banner-title", "Tự tìm đường..."), bannerLineElement);
    root5.addEventListener("mousedown", (event) => event.preventDefault());
    al1.ui.append(root5);
    let sceneView = new SceneView(sendTransport(al1)),
      alI = false,
      alJ = sceneView.start.bind(sceneView);
    sceneView.start = (...alU) => {
      alI = true;
      try {
        return alJ(...alU);
      } finally {
        alI = false;
      }
    };
    game.travelActive = () => alI || sceneView.active;
    function getTextContent(target) {
      if (target.npcId) {
        let npc =
          scene.info && scene.info.id === target.sceneId
            ? scene.info.npcs.find((npc) => npc.id === target.npcId)
            : null;
        return npc ? npc.name + "\x20(" + ald(target.sceneId) + ")" : ald(target.sceneId);
      }
      return target.tx >= 0 && target.ty >= 0
        ? ald(target.sceneId) + "\x20(" + target.tx + ",\x20" + target.ty + ")"
        : ald(target.sceneId);
    }
    function onUpdate() {
      let active = sceneView.active;
      if (active && timer === 0) {
        timer = setInterval(alM, VALUE_2003);
      } else {
        if (!active && timer !== 0) {
          clearInterval(timer);
          timer = 0;
        }
      }
      Gn(root5, "hidden", !active);
      world.setTrip(active ? sceneView.target.sceneId : 0);
      if (!active) {
        return;
      }
      bannerNameElement.textContent = getTextContent(sceneView.target);
      let nextScene = sceneView.nextScene;
      if (nextScene === 0) {
        bannerHopElement.textContent = "sắp tới nơi";
      } else {
        let alW = "chặng " + (sceneView.hopsDone + 1) + "/" + sceneView.hopTotal,
          alX =
            sceneView.state === STATE_3
              ? "đang vào"
              : sceneView.state === STATE_2
                ? "chờ truyền tống sang"
                : "tới điểm truyền tống sang";
        bannerHopElement.textContent = alW + ",\x20" + alX + "\x20" + ald(nextScene);
      }
    }
    function alM() {
      try {
        sceneView.tick();
      } catch (error) {
        akc.error("worldmap", "lỗi khi kiểm tra chuyến đi:", error);
        sceneView.cancel("error");
      }
    }
    function emitTravelEnded(ok, reason, detail, target) {
      bus.emit("travel:ended", {
        ok: ok,
        reason: reason,
        detail: detail,
        sceneId: target.sceneId,
        tx: target.tx,
        ty: target.ty,
        npcId: target.npcId,
      });
    }
    function alO(target) {
      if (!target.npcId) {
        return;
      }
      let target2 = scene.list.find((item) => item.kind === kind6 && item.cfgId === target.npcId);
      if (target2) {
        game.setTarget(target2);
      }
    }
    sceneView.onUpdate = onUpdate;
    sceneView.onEnd = ({ ok, reason, detail, target }) => {
      akc.info(
        "worldmap",
        "chuyến đi tới cảnh " +
          target.sceneId +
          " kết thúc: " +
          reason +
          (detail ? "\x20(" + detail + ")" : ""),
      );
      if (ok) {
        alO(target);
        if (sceneView.hopsDone > 0) {
          notify("Đã tới " + ald(target.sceneId));
        }
      } else {
        if (LABELS3[reason]) {
          notify(LABELS3[reason], 1);
        }
      }
      emitTravelEnded(ok, reason, detail, target);
    };
    function alP(alU) {
      if (!alU || !Number.isInteger(alU.sceneId) || alU.sceneId <= 0) {
        return null;
      }
      let alV = Number.isInteger(alU.tx) && Number.isInteger(alU.ty) && alU.tx >= 0 && alU.ty >= 0;
      return {
        sceneId: alU.sceneId,
        tx: alV ? alU.tx : -1,
        ty: alV ? alU.ty : -1,
        range: Number.isInteger(alU.range) && alU.range > 0 ? alU.range : 0,
        npcId: Number.isInteger(alU.npcId) && alU.npcId > 0 ? alU.npcId : 0,
      };
    }
    function alQ(alU, target) {
      return alU.reason === "level"
        ? "Cần đạt cấp " +
            alU.level +
            " để " +
            (alU.scene === target.sceneId ? "vào" : "tới") +
            "\x20" +
            ald(target.sceneId)
        : alU.reason === "unreachable"
          ? KHONG_THE_DI_VAO_CANH_NAY
          : alU.reason === "unknown"
            ? "Bản đồ này chưa mở"
            : alU.reason === "busy"
              ? d6
              : LABELS3[alU.reason] || KHONG_THE_DI_VAO_CANH_NAY;
    }
    function emitTravelStarted(target) {
      let alV = sceneView.start(graph, target);
      if (!alV.ok && alV.reason === "unreachable") {
        let from = record.currentScene(),
          alX = a1C.find(
            (item) =>
              item.to === target.sceneId && xa(graph, from, item.sceneId, { level: level }).ok,
          );
        if (alX) {
          let alY = sceneView.start(graph, {
            sceneId: alX.sceneId,
            tx: -1,
            ty: -1,
            range: 0,
            npcId: alX.npcId,
          });
          if (alY.ok) {
            notify(
              KHONG_THE_DI_VAO_CANH_NAY + ", hãy tìm NPC truyền tống ở " + ald(alX.sceneId),
              5,
            );
            target = sceneView.target || { sceneId: alX.sceneId, tx: -1, ty: -1, npcId: alX.npcId };
            alV = alY;
          }
        }
      }
      if (!alV.ok) {
        let text = alQ(alV, target);
        notify(text, text === KHONG_THE_DI_VAO_CANH_NAY || text === d6 ? 5 : 1);
        emitTravelEnded(false, alV.reason, "", target);
        return;
      }
      if (alV.done) {
        alO(target);
        if (target.tx < 0 && !target.npcId) {
          notify(BAN_DA_O_TRONG_KHU_VUC_NAY, 5);
        }
        emitTravelEnded(true, "arrived", "", target);
        return;
      }
      bus.emit("travel:started", {
        sceneId: target.sceneId,
        tx: target.tx,
        ty: target.ty,
        npcId: target.npcId,
        hops: alV.hops,
      });
      onUpdate();
    }
    function travelTo(alU) {
      let target = alP(alU);
      if (!target) {
        akc.warn("worldmap", "travel:to thiếu mã cảnh:", alU);
        return;
      }
      if (graph) {
        emitTravelStarted(target);
        return;
      }
      load().then(
        () => emitTravelStarted(target),
        () => {
          notify("Chưa tải được bản đồ thế giới, hãy thử lại sau", 1);
          emitTravelEnded(false, "no-world", "", target);
        },
      );
    }
    function load() {
      if (!al6) {
        al6 = aiu("/data/world.json")
          .then((result) => {
            if (!result.ok) {
              throw new Error("world.json trả về HTTP " + result.status);
            }
            return result.data;
          })
          .then((result) => {
            graph = e6(result);
            scene2.setGraph(graph);
            world.setGraph(graph);
            akc.info("worldmap", "đã nạp " + graph.scenes.size + " cảnh của bản đồ thế giới");
            return graph;
          })
          .catch((error) => {
            al6 = null;
            akc.warn("worldmap", "không tải được bản đồ thế giới:", error);
            world.setError("Chưa tải được bản đồ thế giới, hãy mở lại sau");
            throw error;
          });
      }
      return al6;
    }
    bus.on("worldmap:graph", (payload) => {
      payload.load = load;
    });
    bus.on("scene:loading", ({ id }) => {
      scene2.clearScene();
      sceneView.onSceneLoading(id);
    });
    bus.on("scene:enter", (scene) => {
      btnElement.classList.remove("hidden");
      scene2.setScene(scene);
      world.refresh();
      load().catch(() => {});
      sceneView.onSceneEnter(scene.id);
    });
    bus.on("scene:npcs", ({ npcs }) => scene2.setNpcs(npcs));
    bus.on("partytask:cart", (cart) => scene2.setCart(cart));
    bus.on("team:dots", ({ dots }) => scene2.setMates(dots));
    bus.on("siege:wuqi", (wuQi) => scene2.setWuQi(wuQi));
    bus.on("self:pos", ({ tx: alU, ty: alV }) => {
      scene2.setPos(alU, alV);
      if (sceneView.active) {
        alM();
      }
    });
    bus.on("self:attr", (payload) => {
      if (payload.level !== level) {
        level = payload.level;
        scene2.refreshLevel();
        world.refresh();
      }
    });
    bus.on("notice", ({ type, text }) => {
      if (!alb) {
        sceneView.onNotice(type, text);
      }
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        sceneView.cancel("cancelled");
      }
    });
    bus.on("travel:to", travelTo);
    bus.on("travel:cancel", () => sceneView.cancel("cancelled"));
  },
});
var LABELS4 = Object.freeze({
  前往任务地点: "Làm nhiệm vụ",
  回复任务: "Trả nhiệm vụ",
  该任务不存在: "Nhiệm vụ này không tồn tại",
  "【支线任务】": "[Phụ tuyến]",
  打开任务面板: "Mở bảng nhiệm vụ",
  请使用轻功继续寻找该NPC: "Dùng khinh công tìm NPC",
  "ImageLeadCanvas#接受任务": "Nhận nhiệm vụ [$0]",
  "ImageLeadCanvas#完成任务": "[$0] Hoàn thành nhiệm vụ",
  "ImageLeadCanvas#点任务追踪":
    "<textformat leading='6'><font color='$0'>Theo dõi nhiệm vụ</font> <font color='$1'><u>Nhấn chữ gạch dưới</u></font> <font color='$2'>có thể tự tìm đường</font></textformat>",
  "ImageLeadCanvas#你有新的支线任务可接":
    "<textformat leading='6'>Bạn có nhiệm vụ phụ tuyến mới,<br>nhấn C mở giao diện nhiệm vụ</textformat>",
});
var ID_37 = 37;
var tX = [VALUE_356, VALUE_011, VALUE_279, VALUE_169];
var parts = LABELS84.NPC_TASK_STATES.split("|");
var eX = {
  [VALUE_356]: parts[0],
  [VALUE_011]: parts[1],
  [VALUE_279]: parts[2],
  [VALUE_169]: parts[3],
};
var Tf = "☞\x20";
var LABELS5 = {
  [VALUE_011]: "accept",
  [VALUE_169]: "doing",
  [VALUE_279]: "handin",
  [VALUE_356]: "talk",
};
var LABELS6 = { able: "accept", done: "handin", fail: "fail" };
function Zn(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
export { ID_37, LABELS4, LABELS5, LABELS6, Tf, Zn, eX, tX };
