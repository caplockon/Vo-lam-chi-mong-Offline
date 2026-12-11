import "./2-network-and-world.js";
import { A as f } from "../../hud/skill-pad.js";
import { c as ATTACK } from "../../rendering/avatar-parts.js";
import { t as kind, u as kind2, v as VALUE_36 } from "../../core/core-packets.js";
var HTTP_WWW_W3_ORG_2000_SVG = "http://www.w3.org/2000/svg";
var na = {
  grid: [
    ["rect", { x: "3", y: "3", width: "7.5", height: "7.5", rx: "2.2" }],
    ["rect", { x: "13.5", y: "3", width: "7.5", height: "7.5", rx: "2.2" }],
    ["rect", { x: "3", y: "13.5", width: "7.5", height: "7.5", rx: "2.2" }],
    ["rect", { x: "13.5", y: "13.5", width: "7.5", height: "7.5", rx: "2.2" }],
  ],
  chat: [
    [
      "path",
      {
        d: "M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z",
      },
    ],
    ["circle", { cx: "8", cy: "11.5", r: "1.3", fill: "currentColor" }],
    ["circle", { cx: "12", cy: "11.5", r: "1.3", fill: "currentColor" }],
    ["circle", { cx: "16", cy: "11.5", r: "1.3", fill: "currentColor" }],
  ],
  buff: [
    ["path", { d: "M6 12.5l6-6 6 6" }],
    ["path", { d: "M6 18l6-6 6 6" }],
    ["path", { d: "M3.5 21.5h17" }],
  ],
  target: [
    ["circle", { cx: "12", cy: "12", r: "7" }],
    ["path", { d: "M12 2v5M12 17v5M2 12h5M17 12h5" }],
    ["circle", { cx: "12", cy: "12", r: "1.8", fill: "currentColor" }],
  ],
  action: [
    ["circle", { cx: "12", cy: "4.5", r: "2.2" }],
    ["path", { d: "M12 7.5v7M12 14.5l-4 6.5M12 14.5l4 6.5M12 9.5l-6-3M12 9.5l5.5 1.5 2.5-4" }],
  ],
  map: [
    ["path", { d: "M3 6l6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5z" }],
    ["path", { d: "M9 3.5v14.5M15 6v14.5" }],
  ],
  layout: [
    ["path", { d: "M12 3v18M3 12h18" }],
    ["path", { d: "M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" }],
  ],
  channel: [["path", { d: "M4 8h13l-3-3M20 16H7l3 3" }]],
  rank: [
    ["path", { d: "M7 3.5h10v5a5 5 0 0 1-10 0z" }],
    [
      "path",
      {
        d: "M7 5.5H4v1.5a3 3 0 0 0 3 3M17 5.5h3v1.5a3 3 0 0 1-3 3M12 13.5v4M8 20.5h8M9.5 17.5h5v3h-5z",
      },
    ],
  ],
};
var mh = Object.freeze(Object.keys(na));
function buildIco(doc, src) {
  let bb = na[src];
  if (!bb || !doc || typeof doc.createElementNS != "function") {
    return null;
  }
  let elementNS = doc.createElementNS(HTTP_WWW_W3_ORG_2000_SVG, "svg");
  elementNS.setAttribute("viewBox", "0 0 24 24");
  elementNS.setAttribute("class", "vl-ico vl-ico-" + src);
  elementNS.setAttribute("aria-hidden", "true");
  elementNS.setAttribute("fill", "none");
  elementNS.setAttribute("stroke", "currentColor");
  elementNS.setAttribute("stroke-width", "1.8");
  elementNS.setAttribute("stroke-linecap", "round");
  elementNS.setAttribute("stroke-linejoin", "round");
  for (let [first, second] of bb) {
    let elementNS2 = doc.createElementNS(HTTP_WWW_W3_ORG_2000_SVG, first);
    for (let [key, entry] of Object.entries(second)) {
      elementNS2.setAttribute(key, entry);
    }
    elementNS.append(elementNS2);
  }
  return elementNS;
}
var VALUE_26 = 26;
var VALUE_253 = 25;
var set = new Set([2, 3, 10, 17]);
function sa(char) {
  return char.kind === kind ? 0 : set.has(char.mobType) ? 1 : 2;
}
function cr(char) {
  let b9 = char.hp / char.maxHp,
    bb = char.kind === VALUE_36;
  return b9 < 0.3 ? (bb ? 10 : 40) : b9 < 0.6 ? (bb ? 20 : 50) : bb ? 30 : 60;
}
function oa(scene, game, char) {
  return (
    char !== scene.main &&
    (char.kind === VALUE_36 || char.kind === kind) &&
    game.canAttack(char) &&
    !(typeof game.noAutoPick == "function" && game.noAutoPick(char))
  );
}
function ur(scene, game) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return [];
  }
  let list = [];
  for (let char of scene.chars.values()) {
    if (!oa(scene, game, char)) {
      continue;
    }
    let distance = Math.hypot(char.tx - main.tx, char.ty - main.ty);
    if (distance <= VALUE_26) {
      list.push({ c: char, d: distance, tier: sa(char) });
    }
  }
  list.sort((left, right) => left.tier - right.tier || left.d - right.d);
  let tier = list.length > 1 ? list[0].tier : -1;
  return (tier < 0 ? list : list.filter((item) => item.tier === tier)).map((item) => item.c);
}
function aa(scene, game) {
  let bb = ur(scene, game);
  if (bb.length === 0) {
    return null;
  }
  let target = scene.target,
    index = target ? bb.indexOf(target) : -1;
  return bb[index >= 0 ? (index + 1) % bb.length : 0];
}
function la(scene, game) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return null;
  }
  let list = [];
  for (let char of scene.chars.values()) {
    if (!oa(scene, game, char)) {
      continue;
    }
    let distance = Math.hypot(char.px - main.px, char.py - main.py);
    if (distance <= VALUE_253 * 25) {
      list.push({ c: char, d: distance, tier: sa(char), pri: cr(char) });
    }
  }
  list.sort((left, right) => {
    if (left.tier !== right.tier) {
      return left.tier - right.tier;
    }
    let bj = Math.round(left.d - right.d);
    return Math.abs(bj) > 25 ? bj : left.pri !== right.pri ? left.pri - right.pri : bj;
  });
  return list.length > 0 ? list[0].c : null;
}
var VALUE_30002 = 3000;
var VALUE_1202 = 120;
var slot = -1;
var VALUE_8000 = 8000;
var VALUE_6000 = 6000;
var VALUE_300 = 300;
var VALUE_30003 = 3000;
var VALUE_64 = 64;
var MODE_0 = 0;
var MODE_1 = 1;
var MODE_2 = 2;
var VALUE_42 = 4;
function ua(def) {
  return def.mode === MODE_1 || (def.mode === MODE_0 && (def.flags & VALUE_42) !== 0);
}
var MUC_TIEU_KHONG_TON_TAI = "Mục tiêu không tồn tại";
var text5 = "Thứ lỗi, khoảng cách với đối phương xa";
function emitNotice2(b8) {
  let { game, scene, bus } = b8,
    queue = { on: false, slot: 0, targetId: 0, at: 0 },
    state = { held: false, nextHoldAt: 0 },
    engage = { id: 0, at: -VALUE_8000 },
    lock = { on: false, id: 0, lostAt: 0 },
    map = new Map(),
    map2 = new Map(),
    record = { hitMe: map, byOther: map2, engageId: 0, now: 0, faceX: 0, faceY: 0, selfId: 0 };
  function emitNotice(text, type = 1) {
    bus.emit("notice", { type: type, text: text });
  }
  function bp(target) {
    return target && typeof game.noHitReason == "function" ? game.noHitReason(target) : "";
  }
  function bq(map, attackerId, nowMs) {
    if (map.size >= VALUE_64 && !map.has(attackerId)) {
      for (let [first, second] of map) {
        if (nowMs - second > VALUE_6000) {
          map.delete(first);
        }
      }
      if (map.size >= VALUE_64) {
        map.clear();
      }
    }
    map.set(attackerId, nowMs);
  }
  bus.on("combat:hit", (payload) => {
    let id = game.self ? game.self.id : 0;
    if (!payload || id === 0 || payload.attackerId === 0) {
      return;
    }
    let nowMs = game.nowMs || 0;
    if (payload.targetId === id) {
      bq(map, payload.attackerId, nowMs);
    } else {
      if (payload.attackerId !== id) {
        let char = scene.chars.get(payload.attackerId);
        if (char && char.kind === kind) {
          bq(map2, payload.targetId, nowMs);
        }
      }
    }
  });
  bus.on("combat:swing", (payload) => {
    let id = game.self ? game.self.id : 0;
    if (payload && id !== 0 && payload.targetId === id && payload.attackerId !== 0) {
      bq(map, payload.attackerId, game.nowMs || 0);
    }
  });
  bus.on("target:far", (payload) => {
    if (payload) {
      if (lock.on && lock.id === payload.id) {
        unlock();
      }
      if (engage.id === payload.id) {
        engage.id = 0;
      }
      if (queue.on && queue.targetId === payload.id) {
        queue.on = false;
      }
    }
  });
  bus.on("scene:enter", () => {
    map.clear();
    map2.clear();
    queue.on = false;
    engage.id = 0;
    lock.on = false;
  });
  let entry =
      b8.entry || ((bK) => (game.skillBar && game.skillBar.bar && game.skillBar.bar[bK]) || null),
    use = b8.use || ((bK) => game.skillBar.use(bK)),
    driving = b8.driving || (() => false);
  function busy(main) {
    return main.jumping === true || main.status === ATTACK;
  }
  function bx(main, target, value300) {
    let bN = target.px - main.px,
      bO = target.py - main.py;
    return bN * bN + bO * bO <= value300 * value300;
  }
  function by(slot, target) {
    queue.on = true;
    queue.slot = slot;
    queue.targetId = target ? target.id : 0;
    queue.at = game.nowMs || 0;
  }
  function bz(target) {
    engage.id = target ? target.id : 0;
    engage.at = game.nowMs || 0;
  }
  function bA(char, max) {
    if (char && game.canAttack(char)) {
      return char;
    }
    let target = scene.target;
    return target && game.canAttack(target) ? target : pick(max);
  }
  function bB(target, lock) {
    if (target && game.canAttack(target)) {
      return target;
    }
    let target2 = scene.target;
    return lock && target2 && game.canAttack(target2) ? target2 : la(scene, game);
  }
  function pick(max) {
    let main = scene.main;
    record.engageId = (game.nowMs || 0) - engage.at <= VALUE_8000 ? engage.id : 0;
    record.now = game.nowMs || 0;
    record.selfId = game.self ? game.self.id : 0;
    return f(scene, game, max, b8.steerX(), b8.steerY(), record, main ? main.dir : 0);
  }
  function attack(char, bL) {
    let main = scene.main;
    if (!main || !game.canAct) {
      return false;
    }
    let max = game.hitSkill ? game.hitSkill.reachPx() : 50,
      target = bA(char, max);
    if (!target) {
      let target = scene.target;
      if (!bL && target && !target.dead && target.kind === kind2 && !b8.steering()) {
        game.interact(target);
        return true;
      }
      if (!bL) {
        let bQ = bp(target);
        emitNotice(bQ || MUC_TIEU_KHONG_TON_TAI, bQ ? 1 : 5);
      }
      return false;
    }
    if (scene.target !== target) {
      game.setTarget(target);
    }
    return busy(main)
      ? (bL || (bz(target), by(slot, target)), !bL)
      : b8.steering() && !game.inHitReach(main, target)
        ? (bL || (bz(target), emitNotice(text5)), false)
        : (bz(target), b8.pause(), game.hitChar(target), true);
  }
  function cast(slot, char) {
    let main = scene.main,
      bN = entry(slot);
    if (!main || !bN || !game.canAct) {
      return false;
    }
    let known = bN.known || null;
    return !known || (known.def.mode !== MODE_0 && known.def.mode !== MODE_1)
      ? !known || known.def.mode !== MODE_2
        ? (use(slot), true)
        : false
      : castKnown(known, char, slot);
  }
  function castKnown(known, char, slot) {
    let main = scene.main;
    if (
      !main ||
      !known ||
      !game.canAct ||
      (known.def.mode !== MODE_0 && known.def.mode !== MODE_1)
    ) {
      return false;
    }
    if ((game.nowMs || 0) < known.cdEnd) {
      game.skillBar.cast(known);
      return false;
    }
    let target = null;
    if (ua(known.def)) {
      let bP = b8.flash ? b8.flash() : null;
      target = bP ? bB(char, bP.lock) : bA(char, known.def.range * 25);
      if (!target && known.def.mode === MODE_1) {
        let bQ = bp(scene.target);
        emitNotice(
          bQ || (game.skillBar.text ? game.skillBar.text.needTarget : MUC_TIEU_KHONG_TON_TAI),
          bQ ? 1 : 5,
        );
        return false;
      }
      if (target) {
        if (scene.target !== target) {
          game.setTarget(target);
        }
        bz(target);
      }
    }
    return busy(main)
      ? (typeof game.skillBar.noteAutoPk == "function" && game.skillBar.noteAutoPk(target),
        slot < 0 ? false : (by(slot, target), true))
      : target &&
          known.def.mode === MODE_1 &&
          b8.steering() &&
          !bx(main, target, known.def.range * 25)
        ? (emitNotice(text5), false)
        : (b8.pause(), game.skillBar.cast(known), true);
  }
  function bG(lostAt, main) {
    if (lostAt - queue.at > VALUE_30002 || !game.canAct) {
      queue.on = false;
      return;
    }
    if (busy(main)) {
      return;
    }
    let slot2 = queue.slot,
      char = (queue.targetId !== 0 && scene.chars.get(queue.targetId)) || null;
    if (slot2 !== slot) {
      let bO = entry(slot2);
      if (bO && bO.known && lostAt < bO.known.cdEnd) {
        return;
      }
    }
    queue.on = false;
    if (!(queue.targetId !== 0 && (!char || char.dead))) {
      if (slot2 === slot) {
        attack(char, true);
      } else {
        cast(slot2, char);
      }
    }
  }
  function bH(main) {
    let skillBar = game.skillBar;
    return (
      !queue.on &&
      !game.autoAttack &&
      !(skillBar && skillBar.pending && skillBar.pending()) &&
      !busy(main) &&
      (!game.hitSkill || !game.hitSkill.cooling || !game.hitSkill.cooling())
    );
  }
  function unlock() {
    lock.on = false;
    lock.id = 0;
    lock.lostAt = 0;
  }
  function update(lostAt) {
    let main = scene.main;
    if (!main) {
      queue.on = false;
      return;
    }
    if (queue.on) {
      bG(lostAt, main);
    }
    if (!(lostAt < state.nextHoldAt)) {
      state.nextHoldAt = lostAt + VALUE_1202;
      if (lock.on) {
        let char = scene.chars.get(lock.id);
        if (char) {
          if (char.dead) {
            unlock();
          } else {
            lock.lostAt = 0;
            if (scene.target !== char && game.canAttack(char) && bH(main)) {
              game.setTarget(char);
            }
            if (game.canAttack(char) && game.canAct && bH(main) && !driving()) {
              attack(char, true);
            }
          }
        } else {
          if (lock.lostAt === 0) {
            lock.lostAt = lostAt;
          } else {
            if (lostAt - lock.lostAt > VALUE_30003) {
              unlock();
            }
          }
        }
        return;
      }
      if (state.held && b8.holdOn() && bH(main) && !driving()) {
        attack(null, true);
      }
    }
  }
  return {
    queue: queue,
    state: state,
    engage: engage,
    lock: lock,
    hitMe: map,
    byOther: map2,
    attack: attack,
    cast: cast,
    castKnown: castKnown,
    update: update,
    busy: busy,
    pick: pick,
    unlock: unlock,
    attackDown() {
      state.held = true;
      state.nextHoldAt = (game.nowMs || 0) + VALUE_1202;
      return attack(null, false);
    },
    attackUp() {
      state.held = false;
    },
    stickReleased() {
      let target = scene.target,
        main = scene.main;
      return !main ||
        !target ||
        target.dead ||
        target.id !== engage.id ||
        (game.nowMs || 0) - engage.at > VALUE_8000 ||
        lock.on ||
        target.kind !== VALUE_36 ||
        !game.canAttack(target) ||
        !game.canAct ||
        !bx(main, target, VALUE_300)
        ? false
        : attack(target, true);
    },
    lockOn(target) {
      lock.on = true;
      lock.id = target.id;
      lock.lostAt = 0;
      state.nextHoldAt = 0;
    },
    far(index) {
      let main = scene.main,
        target = scene.target,
        bN = entry(index);
      return !main || !target || target.dead || !bN || !bN.known || !ua(bN.known.def)
        ? false
        : !bx(main, target, bN.known.def.range * 25);
    },
  };
}
var DONG = "Đóng";
var THIET_LAP = "Thiết lập";
var LUU = "Lưu";
var text6 = {
  settings: "Cài đặt điều khiển, hiển thị và PK",
  move: "Kiểu đi",
  moveFree: "Tự do theo góc",
  moveDir8: "8 hướng",
  stick: "Cần điều khiển",
  stickFloat: "Hiện ở chỗ chạm",
  stickFixed: "Cố định",
  jump: "Chạm nhanh nút Khinh công",
  tiles: "\x20ô",
  zoom: "Tầm nhìn (chụm / mở hai ngón trên màn chơi cũng được)",
  hold: "Giữ nút Đánh",
  holdOn: "Đánh liên tục",
  holdOff: "Mỗi lần chạm một đòn",
  hand: "Tay thuận",
  handRight: "Tay phải bấm nút",
  handLeft: "Tay trái bấm nút",
  edit: "Sửa bố cục",
  editTitle: "Chỉnh bố cục: kéo nút / khung tới chỗ muốn đặt, chạm để chỉnh cỡ, độ rõ",
  dragOne: "Từng nút",
  dragGroup: "Cả cụm",
  stow: "Cất vào lưới",
  tray: "Bảng lưới",
  preset: "Bộ bố cục",
  none: "chưa chọn nút nào",
  size: "Cỡ nút",
  alpha: "Độ rõ",
  skill: "Chiêu ở ô này",
  empty: "Bỏ trống",
  reset: "Về mặc định",
  done: LUU + " và thoát",
  pageControl: "Điều khiển",
  pageView: "Hiển thị",
  pagePk: "PK",
  text: "Cỡ chữ, giữ sáng màn hình",
  autoHide: "Khi đang giao tranh",
  autoHideOn: "Tự ẩn bớt giao diện",
  autoHideOff: "Giữ nguyên",
  focus: "Chế độ PK (ẩn hết giao diện phụ)",
  on: "Bật",
  off: "Tắt",
  blocks: "Các khối đang hiện (bấm để ẩn / hiện)",
  pkMode: "Chế độ PK",
  pkLock: "Khoá mục tiêu khi PK người",
  pkLockOn: "Tự đánh tiếp và bám theo",
  pkLockOff: "Mỗi lần chạm một đòn",
  pkAfk: "Đang treo máy mà bị người khác đánh",
  pkAfkGo: "Treo máy tiếp",
  pkPath: "Đang tự đi mà bị người khác đánh",
  pkPathGo: "Đi tiếp",
  pkStop: "Dừng và báo",
  pkCounter: "Dừng và phản công",
  chain: "Chuỗi chiêu PK (chạm nút Chuỗi chiêu để bật / tắt, giữ để cài)",
  chainSet: "Cài chuỗi chiêu",
  chainBasic: "Khi mọi chiêu của chuỗi đang hồi",
  chainBasicOn: "Đánh thường",
  chainBasicOff: "Đứng chờ",
};
export { DONG, MUC_TIEU_KHONG_TON_TAI, THIET_LAP, aa, buildIco, emitNotice2, text6 };
