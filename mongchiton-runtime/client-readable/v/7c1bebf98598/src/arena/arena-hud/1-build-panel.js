import "../../rendering/texture-atlas.js";
import "../arena-window-frame.js";
import "../../items/item-actions.js";
import "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import "../../ui-kit/rich-text.js";
import { f as buildTip, g as emitHudButton } from "../../hud/hud-frame.js";
import { i as a7 } from "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../character/avatar-head-url.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
import "../../ui-kit/window-placement.js";
import { r as af } from "../../ui-kit/art-cache.js";
import { a as aj } from "../../core/event-bus.js";
import { A as getHref, x as getSrc2 } from "../../core/environment.js";
var PACKET = Object.freeze({
  Register: 900,
  Reply: 901,
  Capture: 902,
  Charm: 903,
  Exit: 904,
  Rank: 905,
  MyRank: 906,
  Top10: 907,
  Bag: 908,
  Claim: 909,
  BagMove: 910,
});
var PACKET2 = Object.freeze({
  Confirm: 920,
  Status: 921,
  CaptureBar: 922,
  CaptureResult: 923,
  InfoFlag: 924,
  ResultFlag: 925,
  Flags: 926,
  InfoPk: 927,
  ResultPk: 928,
  Team: 929,
  Charm: 930,
  CharmGone: 931,
  Rank: 932,
  MyRank: 933,
  Bag: 934,
  Prestige: 936,
  Countdown: 937,
});
var VALUE_2 = 2;
var VALUE_6 = 6;
var VALUE_400 = 400;
var VALUE_429 = 429;
function ut(slot) {
  return slot >= VALUE_400 && slot <= VALUE_429;
}
var TEAM_1 = 1;
var VALUE_22 = 2;
var STATE_1 = 1;
var STATE_2 = 2;
var MINE_0 = 0;
var MINE_1 = 1;
var mine = 2;
var ID_20222 = 20222;
var ID_20215 = 20215;
function readRecord(reader) {
  let record = {
    kind: reader.u8(),
    leader: reader.str(),
    level: reader.i32(),
    guild: reader.str(),
    party: reader.u8(),
    head: reader.u8(),
    members: [],
  };
  for (let ao = reader.u8(); ao > 0 && !reader.bad; ao--) {
    record.members.push({
      name: reader.str(),
      level: reader.i32(),
      party: reader.u8(),
      state: reader.u8(),
    });
  }
  return record;
}
function readRecord2(reader, flagMap) {
  let record = { score: reader.i32(), objective: reader.u8(), members: [] };
  for (let ap = reader.u8(); ap > 0 && !reader.bad; ap--) {
    record.members.push({
      name: reader.str(),
      kills: reader.i32(),
      deaths: reader.i32(),
      flags: flagMap ? reader.i32() : 0,
      online: reader.u8() === 1,
    });
  }
  return record;
}
function readRecord3(reader, flagMap) {
  let yellow = readRecord2(reader, flagMap),
    blue = readRecord2(reader, flagMap);
  return {
    flagMap: flagMap,
    yellow: yellow,
    blue: blue,
    remain: reader.i16(),
    expPerMin: reader.i32(),
    zqPerMin: reader.i32(),
  };
}
function readRecord4(reader, flagMap) {
  let record = {
    flagMap: flagMap,
    rows: [],
    yellow: 0,
    blue: 0,
    winner: -1,
    mine: mine,
    reward: null,
  };
  for (let ap = reader.u8(); ap > 0 && !reader.bad; ap--) {
    let record2 = {
      name: reader.str(),
      team: reader.u8(),
      flags: flagMap ? reader.i32() : 0,
      rate: reader.i32(),
      kills: reader.i32(),
      deaths: reader.i32(),
    };
    reader.u8();
    record.rows.push(record2);
  }
  record.yellow = reader.i32();
  record.blue = reader.i32();
  if (!flagMap) {
    record.winner = reader.u8();
  }
  record.mine = reader.u8();
  record.reward = {
    exp: reader.f64(),
    expDay: reader.f64(),
    expMax: reader.f64(),
    zq: reader.i32(),
    zqDay: reader.i32(),
    zqMax: reader.i32(),
    sw: reader.i32(),
    swDay: reader.i32(),
    swMax: reader.i32(),
  };
  return record;
}
function readRecord5(reader) {
  let list = [];
  for (let ao = reader.u8(); ao > 0 && !reader.bad; ao--) {
    list.push({
      id: reader.u32(),
      monsterId: reader.i32(),
      owner: reader.u8(),
      x: reader.i16(),
      y: reader.i16(),
      name: reader.str(),
      model: reader.i32(),
    });
  }
  return list;
}
function readRecord6(reader) {
  return {
    id: reader.u32(),
    monsterId: reader.i32(),
    x: reader.i16(),
    y: reader.i16(),
    name: reader.str(),
    model: reader.i32(),
  };
}
function readRecord7(reader) {
  let record = { pages: reader.u8(), mine: reader.u8(), rows: [] };
  for (let ao = reader.u8(); ao > 0 && !reader.bad; ao--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      score: reader.i32(),
      rank: reader.i16(),
    });
  }
  return record;
}
function readRecord8(reader, readRecord) {
  let record = {
    line: reader.u8(),
    exp: reader.f64(),
    prestige: reader.i32(),
    copper: reader.i32(),
    zhenqi: reader.i16(),
    items: [],
  };
  for (let ap = reader.u16(); ap > 0 && !reader.bad; ap--) {
    let record2 = readRecord(reader);
    if (!reader.bad && ut(record2.slot)) {
      record.items.push(record2);
    }
  }
  return record;
}
var set = new Set([
  "BossFubenDashengguan",
  "BossFubenGumu",
  "BossFubenHuashan",
  "BossFubenJueqingdidong",
  "BossFubenJueqinggu",
  "BossFubenJueqingshenjian",
  "BossFubenNiujiacun",
  "BossFubenShendiaogu",
  "BossFubenTaohuadao",
  "BossFubenXiangyangzhanchang",
  "BossFubenZhongnanhoushan",
  "BossFubenZhongnanshan",
  "BossFubenZhongnanshanxia",
  "aojian2-niujiacun",
  "babaililianying2",
  "baihutang",
  "baituoshan",
  "baituoshanxia",
  "bangpaijindi",
  "bangpaizhudi",
  "bingqifang",
  "biwudao",
  "biwuleitai01",
  "biwuleitai02",
  "biwuleitai03",
  "biwuzhaoqin",
  "cangbaoge",
  "cangjinggeshangceng",
  "chongyanggongdadian",
  "dafo",
  "dashengguan",
  "digongerceng",
  "digongercengwaijia",
  "digongsanceng",
  "digongyiceng",
  "diwangbaoku",
  "donghaibuyu",
  "dongxue02",
  "fuzi",
  "gumu",
  "haidixunbao",
  "huangtubayemidao",
  "huashan",
  "huashanzhidian",
  "hushuitiaoyue",
  "jueqingdidong",
  "jueqinggu",
  "jueqinggudadian",
  "jueqingshenjian",
  "kuafuleitai",
  "kuafulunjiantai",
  "kunlun",
  "liangyizhen",
  "lianyu",
  "lianzhan",
  "lujiazhuangdatang",
  "lunjiantai",
  "lvseban-gumu",
  "lvseban-niujiacun",
  "lvseban-xiangyangcheng",
  "lvseban-xiangyangzhanchang",
  "lvseban-xinshoucun",
  "lvseban-xuyuanfuben",
  "machang",
  "machang02",
  "migong",
  "minzhaikefang",
  "minzhaixiangfang",
  "minzhaizhengting",
  "moxuezhanchang",
  "niujiacun",
  "shandong",
  "shendiaogu",
  "shizizhen",
  "shouweishendiaofeng",
  "shouweishendiaofeng-heitian",
  "songmengzhanchang",
  "taohuadao",
  "tianguan",
  "tiaoyue",
  "wangzhezhibang",
  "wanshoushanzhuang",
  "wohucanglong",
  "xiangyangcheng",
  "xiangyangfu",
  "xiangyangfukefang",
  "xiangyangjiuguan",
  "xiangyangqingrenjie",
  "xiangyangzhanchang",
  "xinshoucun02",
  "xuanmei",
  "xuanyatiaoshu",
  "xuesechengbao",
  "yitiandatu",
  "yiyu",
  "yuanyueshanzhuangdierceng",
  "yuanyueshanzhuangdisanceng",
  "yuanyueshanzhuangdiyiceng",
  "yucun",
  "yuntaizhen",
  "zhanchang",
  "zhizhanzhishang",
  "zhizhanzhishangmidao",
  "zhongnanhoushan",
  "zhongnanshan",
  "zhongnanshanxia",
  "zhuxianjianzhen",
  "zunrongwanbaoge",
]);
function qt(pathName) {
  return set.has(pathName);
}
function hdPath(pathName) {
  return "smallMap/hd/" + pathName + ".jpg";
}
var src = getSrc2("/art/program526/skin/ui.tse/");
var width = 142;
var height = 124;
var VALUE_25 = 25;
var VALUE_0_1 = 0.1;
var VALUE_8 = 8;
var src2 = src + "ui.map.cutline.0.png";
var src3 = src + "ui.map.cutline.1.png";
var src4 = src + "ui.map.cutline.2.png";
var src5 = src + "ui.map.cutline.4.png";
var src6 = src + "ui.map.cutline.11.png";
var panelElement;
var sceneNameElement;
var posElement;
var canvasElement;
var context = null;
var image = null;
var Jt = false;
var V = 1;
var image2 = null;
var image3 = null;
var image4 = null;
var image5 = null;
var image6 = null;
var payload = null;
var id = 0;
var pt = false;
var dots = [];
var Y = null;
var w = 0;
var h2 = 0;
var max = -1;
var max2 = -1;
var angle = 0;
var bt = 1;
var xt = 1;
var record = { scaleX: 0, scaleY: 0, cx: 0, cy: 0, offX: 0, offY: 0 };
var trans = [];
var npcs = [];
function v(am, className) {
  let element = document.createElement(am);
  element.className = className;
  return element;
}
function wt(w, h, w2, h2, max, max2) {
  let scaleX = w / (w2 * VALUE_25),
    scaleY = h / (h2 * VALUE_25),
    av = (Math.max(max, 0) + 0.5) * VALUE_25 * scaleX,
    aw = (Math.max(max2, 0) + 0.5) * VALUE_25 * scaleY,
    offX = Math.max(0, Math.min(w - width, av - width / 2)),
    offY = Math.max(0, Math.min(h - height, aw - height / 2));
  return { scaleX: scaleX, scaleY: scaleY, cx: av, cy: aw, offX: offX, offY: offY };
}
function re() {
  return image && record.scaleX > 0
    ? { scaleX: record.scaleX, scaleY: record.scaleY, offX: record.offX, offY: record.offY }
    : null;
}
function Ri(record, an, ao, w, h) {
  if (!(record.scaleX > 0) || !(record.scaleY > 0)) {
    return null;
  }
  let ar = Math.floor((an + record.offX) / record.scaleX / VALUE_25),
    as = Math.floor((ao + record.offY) / record.scaleY / VALUE_25);
  return ar < 0 || as < 0 || ar >= w || as >= h ? null : { tx: ar, ty: as };
}
function Ti(devicePixelRatio) {
  let an = Math.max(0.25, Math.min(4, devicePixelRatio > 0 ? devicePixelRatio : 1));
  return { w: Math.max(1, Math.round(width * an)), h: Math.max(1, Math.round(height * an)) };
}
function Wt(width2, height2) {
  if (!(
    !canvasElement ||
    !(width2 > 0 && height2 > 0) ||
    (canvasElement.width === width2 && canvasElement.height === height2)
  )) {
    canvasElement.width = width2;
    canvasElement.height = height2;
    bt = width2 / width;
    xt = height2 / height;
    I();
  }
}
function buildPixelContentBox() {
  let am = () => {
    let an = Ti((typeof window < "u" && window.devicePixelRatio) || 1);
    Wt(an.w, an.h);
  };
  am();
  if (typeof ResizeObserver == "function") {
    try {
      new ResizeObserver((an) => {
        let devicePixelContentBoxSize = an[0].devicePixelContentBoxSize;
        if (
          devicePixelContentBoxSize &&
          devicePixelContentBoxSize[0] &&
          devicePixelContentBoxSize[0].inlineSize > 0
        ) {
          Wt(devicePixelContentBoxSize[0].inlineSize, devicePixelContentBoxSize[0].blockSize);
        } else {
          am();
        }
      }).observe(canvasElement, { box: "device-pixel-content-box" });
      return;
    } catch {}
  }
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener("resize", am);
  }
}
function buildLabel(className, an, tip, ap) {
  let aq = v("button", className);
  aq.type = "button";
  aq.setAttribute("aria-label", an);
  aq.addEventListener("click", () => {
    aq.blur();
    ap();
  });
  buildTip(aq, tip, "is-white");
  return aq;
}
function q(src) {
  if (typeof Image != "function") {
    return null;
  }
  let image = new Image();
  image.onload = () => I();
  image.src = src;
  return image;
}
function yt(image) {
  return image !== null && image.complete && image.naturalWidth > 0;
}
function buildPanel(element) {
  panelElement = v("div", "minimap-panel hidden");
  posElement = v("div", "minimap-pos");
  sceneNameElement = v("div", "minimap-scene-name");
  canvasElement = v("canvas", "minimap-canvas");
  canvasElement.width = width;
  canvasElement.height = height;
  context = typeof canvasElement.getContext == "function" ? canvasElement.getContext("2d") : null;
  let bodyElement = v("div", "minimap-body"),
    label = buildLabel(
      "minimap-zhengfu",
      "Thông tin BOSS",
      () => 'Xem tin "Chiến trường và Lôi đài liên server"',
      () => {
        if (!a7()) {
          aj.emit("daily:open", { panel: "boss" });
        }
      },
    ),
    label2 = buildLabel(
      "minimap-players",
      "Ẩn / hiện người chơi khác",
      () => [
        {
          text: 'Nhấp "ẩn" hoặc "hiện" tên và nhân vật\nKhi máy tính bị chậm, hãy ẩn hình ảnh để máy chạy nhanh hơn\n',
          tone: "is-green",
        },
        {
          text: 'Muốn "ẩn/hiện" hình ảnh người khác dùng phím E\nMuốn "ẩn/hiện" tên người khác dùng phím I',
          tone: "is-yellow",
        },
      ],
      () => aj.emit("ui:players", { hide: !label2.classList.contains("is-hide") }),
    );
  aj.on("settings:changed", ({ key, value: az }) => {
    if (key === "hidePlayers") {
      label2.classList.toggle("is-hide", !!az);
    }
  });
  bodyElement.append(canvasElement, v("div", "minimap-frame"), label, label2);
  let lineElement = v("button", "minimap-line hidden");
  lineElement.type = "button";
  lineElement.addEventListener("click", () => {
    lineElement.blur();
    emitHudButton("line");
  });
  buildTip(
    lineElement,
    () => [
      { text: "Nhấp chuyển kênh\n" },
      {
        text: "Kênh xếp theo số người online\nKênh xếp càng về cuối càng đông\nBạn nên vào kênh vắng người",
        tone: "is-green",
      },
    ],
    "is-white",
  );
  let ar = (textContent) => {
    lineElement.textContent = textContent;
    lineElement.classList.toggle("hidden", textContent === "");
  };
  aj.on("ui:enter", (payload) =>
    ar(payload && payload.channel && payload.channel.name ? String(payload.channel.name) : ""),
  );
  aj.on("self:channel", (payload) => ar(payload && payload.name ? String(payload.name) : ""));
  let hideElement = v("button", "minimap-hide");
  hideElement.type = "button";
  hideElement.setAttribute("aria-label", "Thu/Phóng bản đồ");
  hideElement.addEventListener("click", () => {
    hideElement.blur();
    panelElement.classList.toggle("is-collapsed");
  });
  buildTip(hideElement, () => "Thu/Phóng bản đồ", "is-white");
  let maintipElement = v("div", "minimap-maintip hidden");
  maintipElement.textContent = "Bảo trì · IP được vào";
  aj.on("self:maintip", (payload) =>
    maintipElement.classList.toggle("hidden", !(payload && payload.on)),
  );
  let countElement = v("div", "minimap-count hidden");
  buildTip(countElement, () => "Số người đang ở bản đồ này (kênh đang chơi)", "is-white");
  aj.on("map:count", (payload) => {
    let az =
      payload && Number.isFinite(payload.count) ? Math.max(0, Math.floor(payload.count)) : -1;
    if (!(az < 0)) {
      countElement.textContent = az + " người";
      countElement.classList.remove("hidden");
      countElement.classList.toggle("minimap-count-yellow", az >= 50 && az <= 80);
      countElement.classList.toggle("minimap-count-red", az > 80);
    }
  });
  aj.on("scene:enter", () => countElement.classList.add("hidden"));
  bodyElement.append(countElement);
  panelElement.append(
    v("div", "minimap-bar"),
    bodyElement,
    posElement,
    sceneNameElement,
    hideElement,
    lineElement,
    maintipElement,
  );
  element.appendChild(panelElement);
  buildPixelContentBox();
  image2 = q(src2);
  image3 = q(src3);
  image4 = q(src4);
  image5 = q(src5);
  image6 = q(src6);
  let aw = (event) => {
      let rect = canvasElement.getBoundingClientRect();
      return {
        px: ((event.clientX - rect.left) / rect.width) * width,
        py: ((event.clientY - rect.top) / rect.height) * height,
      };
    },
    ax = (event) => {
      let { px, py } = aw(event);
      Y = Kt(dots, record, px, py);
      let aB = ai();
      pt =
        !!aB &&
        record.scaleX > 0 &&
        Math.hypot(
          aB.x * VALUE_25 * record.scaleX - record.offX - px,
          aB.y * VALUE_25 * record.scaleY - record.offY - py,
        ) <= VALUE_8;
    };
  canvasElement.addEventListener("mouseenter", ax);
  canvasElement.addEventListener("mousemove", ax);
  canvasElement.addEventListener("mouseleave", () => {
    Y = null;
    pt = false;
  });
  buildTip(
    canvasElement,
    () => (Y ? Y.name + " - thành viên đội" : pt ? "Du Long Đao" : ""),
    "is-white",
  );
  aj.on("siege:wuqi", (payload2) => {
    payload = payload2;
    I();
  });
  aj.on("team:dots", ({ dots: dots2 }) => {
    dots = dots2;
    Y = null;
    I();
  });
  canvasElement.addEventListener("click", (event) => {
    if (!w || !h2) {
      return;
    }
    if (buildTouch()) {
      let { px, py } = aw(event);
      if (Kt(dots, record, px, py)) {
        return;
      }
      let element = document.querySelector(".wm-open-btn");
      if (element) {
        element.click();
      }
      return;
    }
    let rect = canvasElement.getBoundingClientRect(),
      aA = ((event.clientX - rect.left) / rect.width) * width,
      aB = ((event.clientY - rect.top) / rect.height) * height,
      aC = Ri(record, aA, aB, w, h2);
    if (aC) {
      aj.emit("ui:goto", aC);
    }
  });
  aj.on("scene:enter", (payload2) => {
    id = payload2.id;
    payload = null;
    w = payload2.w;
    h2 = payload2.h;
    trans = payload2.trans || [];
    npcs = payload2.npcs || [];
    max = -1;
    max2 = -1;
    sceneNameElement.textContent = "[" + payload2.name + "]";
    if (buildTouch()) {
      let href = getHref("img/brand/m-bd-" + payload2.pathName + ".webp");
      if (qt(payload2.pathName)) {
        tt(hdPath(payload2.pathName), false, 4, href);
      } else {
        tt(href, true);
      }
    } else {
      tt("smallMap/" + payload2.pathName + ".jpg", false);
    }
    panelElement.classList.remove("hidden");
  });
  aj.on("self:pos", ({ tx: ay, ty: az }) => {
    if (
      max >= 0 &&
      (ay !== max || az !== max2) &&
      Math.abs(ay - max) <= 1 &&
      Math.abs(az - max2) <= 1
    ) {
      angle = Math.atan2(ay - max, max2 - az);
    }
    max = ay;
    max2 = az;
    posElement.textContent = ay + ":" + az;
    I();
  });
}
function tt(src, an, ao = 1, href = "") {
  Jt = an;
  V = ao;
  record = { scaleX: 0, scaleY: 0, cx: 0, cy: 0, offX: 0, offY: 0 };
  if (typeof Image != "function") {
    image = null;
    return;
  }
  let image2 = new Image();
  image = image2;
  image2.onload = () => {
    if (image === image2) {
      I();
    }
  };
  image2.onerror = () => {
    if (image === image2) {
      if (href) {
        tt(href, true);
        return;
      }
      image = null;
      I();
    }
  };
  if (an) {
    image2.src = src;
  } else {
    af(image2, src);
  }
}
function Kt(dots, record, px, py) {
  if (!(record.scaleX > 0)) {
    return null;
  }
  let dot = null,
    ar = VALUE_8 * VALUE_8;
  for (let dot2 of dots) {
    let au = (dot2.tx + 0.5) * VALUE_25 * record.scaleX - record.offX - px,
      av = (dot2.ty + 0.5) * VALUE_25 * record.scaleY - record.offY - py,
      aw = au * au + av * av;
    if (aw <= ar) {
      ar = aw;
      dot = dot2;
    }
  }
  return dot;
}
function ai() {
  return payload && payload.scene === id ? payload : null;
}
function Z(image, an, ao) {
  if (yt(image)) {
    context.drawImage(
      image,
      Math.round(an - image.naturalWidth / 2),
      Math.round(ao - image.naturalHeight / 2),
    );
  }
}
function I() {
  if (
    !context ||
    (typeof context.setTransform == "function" && context.setTransform(bt, 0, 0, xt, 0, 0),
    (context.imageSmoothingEnabled = bt < 1 || xt < 1),
    (context.fillStyle = "#000"),
    context.fillRect(0, 0, width, height),
    !w || !h2 || !yt(image))
  ) {
    return;
  }
  let am = Jt,
    w2 = am ? w * VALUE_25 * VALUE_0_1 : image.naturalWidth / V,
    h = am ? h2 * VALUE_25 * VALUE_0_1 : image.naturalHeight / V;
  record = wt(w2, h, w, h2, max, max2);
  let { scaleX, scaleY, cx: ar, cy: as, offX, offY } = record;
  if (am || V > 1) {
    context.imageSmoothingEnabled = true;
    context.drawImage(image, -Math.round(offX), -Math.round(offY), w2, h);
  } else {
    context.drawImage(image, -Math.round(offX), -Math.round(offY));
  }
  for (let tran of trans) {
    Z(image2, (tran.x + 0.5) * VALUE_25 * scaleX - offX, (tran.y + 0.5) * VALUE_25 * scaleY - offY);
  }
  for (let npc of npcs) {
    Z(image3, (npc.x + 0.5) * VALUE_25 * scaleX - offX, (npc.y + 0.5) * VALUE_25 * scaleY - offY);
  }
  for (let dot of dots) {
    Z(image5, (dot.tx + 0.5) * VALUE_25 * scaleX - offX, (dot.ty + 0.5) * VALUE_25 * scaleY - offY);
  }
  let aw = ai();
  if (aw) {
    Z(image6, aw.x * VALUE_25 * scaleX - offX, aw.y * VALUE_25 * scaleY - offY);
  }
  if (max >= 0 && yt(image4)) {
    context.save();
    context.translate(Math.round(ar - offX), Math.round(as - offY));
    context.rotate(angle);
    context.drawImage(image4, -image4.naturalWidth / 2, -image4.naturalHeight / 2);
    context.restore();
  }
}
export {
  ID_20215,
  ID_20222,
  MINE_0,
  MINE_1,
  PACKET,
  PACKET2,
  STATE_1,
  STATE_2,
  TEAM_1,
  VALUE_2,
  VALUE_22,
  VALUE_400,
  VALUE_429,
  VALUE_6,
  buildPanel,
  re,
  readRecord,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  readRecord7,
  readRecord8,
  ut,
  wt,
};
