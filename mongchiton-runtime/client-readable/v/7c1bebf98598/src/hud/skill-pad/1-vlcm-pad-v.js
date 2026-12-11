import { t as kind } from "../../core/core-packets.js";
var VLCM_PAD_V2 = "vlcm_pad_v2:";
var xt = /^[A-Za-z0-9:_.-]{1,48}$/;
var B = Object.freeze({
  joy: { anchor: "bl", x: 140, y: 96, size: 132, alpha: 0.85, on: true },
  attack: { anchor: "br", x: 70, y: 110, size: 72, alpha: 0.92, on: true },
  s0: { anchor: "br", x: 70, y: 216, size: 48, alpha: 0.92, on: true },
  s1: { anchor: "br", x: 120, y: 204, size: 48, alpha: 0.92, on: true },
  s2: { anchor: "br", x: 158, y: 169, size: 48, alpha: 0.92, on: true },
  s3: { anchor: "br", x: 175, y: 121, size: 48, alpha: 0.92, on: true },
  s4: { anchor: "br", x: 168, y: 70, size: 48, alpha: 0.92, on: true },
  jump: { anchor: "br", x: 236, y: 90, size: 56, alpha: 0.92, on: true },
  pk: { anchor: "br", x: 216, y: 160, size: 46, alpha: 0.92, on: true },
  tab: { anchor: "br", x: 22, y: 168, size: 44, alpha: 0.92, on: true },
  p0: { anchor: "br", x: 322, y: 52, size: 44, alpha: 0.92, on: true },
  p1: { anchor: "br", x: 292, y: 98, size: 44, alpha: 0.92, on: true },
  pages: { anchor: "br", x: 110, y: 22, size: 44, alpha: 0.9, on: true },
  chain: { anchor: "br", x: 226, y: 26, size: 48, alpha: 0.92, on: true },
  bag: { anchor: "br", x: 214, y: 226, size: 44, alpha: 0.92, on: false },
  auto: { anchor: "br", x: 278, y: 24, size: 44, alpha: 0.92, on: true },
  grid: { anchor: "tr", x: 168, y: 98, size: 44, alpha: 0.92, on: true },
  tc: { anchor: "tr", x: 220, y: 98, size: 52, alpha: 0.95, on: true },
  mail: { anchor: "tr", x: 360, y: 40, size: 44, alpha: 0.92, on: false },
  chat: { anchor: "tr", x: 272, y: 98, size: 44, alpha: 0.9, on: false },
  pick: { anchor: "tr", x: 324, y: 98, size: 44, alpha: 0.9, on: false },
  buff: { anchor: "tr", x: 376, y: 98, size: 44, alpha: 0.9, on: false },
  ride: { anchor: "tr", x: 428, y: 98, size: 44, alpha: 0.9, on: false },
  eye: { anchor: "tr", x: 480, y: 98, size: 44, alpha: 0.85, on: false },
  fly: { anchor: "bl", x: 26, y: 130, size: 44, alpha: 0.9, on: false },
  sit: { anchor: "bl", x: 26, y: 78, size: 44, alpha: 0.9, on: false },
  act: { anchor: "bl", x: 26, y: 26, size: 44, alpha: 0.9, on: false },
  m0: { anchor: "bl", x: 67, y: 170, size: 44, alpha: 0.9, on: true },
  m1: { anchor: "bl", x: 111, y: 196, size: 44, alpha: 0.9, on: true },
  m2: { anchor: "bl", x: 163, y: 198, size: 44, alpha: 0.9, on: true },
  m3: { anchor: "bl", x: 209, y: 174, size: 44, alpha: 0.9, on: true },
  m4: { anchor: "bl", x: 238, y: 132, size: 44, alpha: 0.9, on: true },
});
var LABELS = Object.freeze(["tc", "chain"]);
var VALUE_52 = 52;
var LABELS2 = Object.freeze(["joy", "attack", "grid"]);
var ht = Object.freeze({
  skills: Object.freeze([
    "attack",
    "s0",
    "s1",
    "s2",
    "s3",
    "s4",
    "jump",
    "pk",
    "chain",
    "tab",
    "p0",
    "p1",
    "pages",
    "bag",
    "auto",
  ]),
  top: Object.freeze(["grid", "tc", "mail", "chat", "pick", "buff", "ride", "eye"]),
  left: Object.freeze(["fly", "sit", "act"]),
  mount: Object.freeze(["m0", "m1", "m2", "m3", "m4"]),
  joy: Object.freeze(["joy"]),
});
function Cn(id) {
  if (nt(id)) {
    return "top";
  }
  for (let key of Object.keys(ht)) {
    if (ht[key].includes(id)) {
      return key;
    }
  }
  return "";
}
var mt = Object.freeze([
  { id: "self", scale: true },
  { id: "map", scale: true },
  { id: "target", scale: true },
  { id: "quest", scale: false },
  { id: "chat", scale: false },
]);
var Zt = Object.freeze(mt.map((item) => item.id));
var max = 0.7;
var VALUE_1_4 = 1.4;
var max2 = 0.3;
var VALUE_2000 = 2000;
var Ln = Object.freeze({ pages: 4 });
var VALUE_5 = 5;
function Et(id) {
  return id.length === 2 && id[0] === "m" && id[1] >= "0" && id[1] <= "4"
    ? id.charCodeAt(1) - 48
    : -1;
}
var tt = Object.freeze(Object.keys(B));
var NUMBERS = Object.freeze({
  s5: 48,
  s6: 48,
  s7: 48,
  s8: 48,
  s9: 48,
  lock: 44,
  counter: 46,
  spage: 44,
  pgsw: 44,
  back: 44,
  pkf: 48,
  kc: 48,
  tuchoi: 44,
});
var zn = Object.freeze(Object.keys(NUMBERS));
var VALUE_10 = 10;
function vt(id) {
  return B[id] ? B[id].size : NUMBERS[id] || 44;
}
function nt(id) {
  return typeof id == "string" && id.startsWith("g:");
}
function Dn(d) {
  return typeof d == "string" && xt.test(d) ? "g:" + d : "";
}
function Gn(id) {
  return nt(id) || (tt.includes(id) && !LABELS2.includes(id) && Et(id) < 0);
}
function Fn(id) {
  return id.length === 2 && id[0] === "s" && id[1] >= "0" && id.charCodeAt(1) - 48 < 5
    ? id.charCodeAt(1) - 48
    : -1;
}
function Un(d, index) {
  let bar = (d * 5 + index) % 20;
  return bar < 10 ? { bar: bar, extra: -1 } : { bar: -1, extra: bar - 10 };
}
function N(alpha, max, value2000) {
  return alpha < max ? max : alpha > value2000 ? value2000 : alpha;
}
function tn() {
  let record = {};
  for (let f of tt) {
    let g = B[f];
    record[f] = { anchor: g.anchor, x: g.x, y: g.y, scale: 1, alpha: g.alpha, on: g.on };
  }
  return record;
}
function nn() {
  let record = {};
  for (let e of Zt) {
    record[e] = { dx: 0, dy: 0, scale: 1, alpha: 1 };
  }
  return record;
}
var NUMBERS2 = [26, 78, 130, 182, 234];
var Y_196 = 196;
function Q(record, e) {
  if (e.anchor === "bl" || e.anchor === "br" || e.anchor === "tl" || e.anchor === "tr") {
    record.anchor = e.anchor;
  }
  if (Number.isFinite(e.x) && Number.isFinite(e.y)) {
    record.x = N(Math.round(e.x), 20, 4000);
    record.y = N(Math.round(e.y), 20, 4000);
  }
  if (Number.isFinite(e.scale)) {
    record.scale = N(e.scale, 0.6, 1.7);
  }
  if (Number.isFinite(e.alpha)) {
    record.alpha = N(e.alpha, 0.25, 1);
  }
  if (typeof e.on == "boolean") {
    record.on = e.on;
  }
}
function rn(d) {
  let presets = [],
    blocks = [];
  for (let index = 0; index < 3; index++) {
    let k = tn(),
      preset = d && Array.isArray(d.presets) && d.presets[index] ? d.presets[index] : null;
    if (preset && typeof preset == "object") {
      for (let id of tt) {
        let C = preset[id];
        if (C && typeof C == "object") {
          let E = Et(id);
          if (E >= 0 && C.anchor === "bl" && C.x === NUMBERS2[E] && C.y === Y_196) {
            Q(k[id], { scale: C.scale, alpha: C.alpha, on: C.on });
            continue;
          }
          Q(k[id], C);
        }
      }
      let y = 0;
      for (let key of Object.keys(preset)) {
        let I = preset[key];
        if (y >= 24 || !nt(key) || !xt.test(key.slice(2)) || !I || typeof I != "object") {
          continue;
        }
        let record = { anchor: "tr", x: 220, y: 150, scale: 1, alpha: 0.92, on: true };
        Q(record, I);
        k[key] = record;
        y++;
      }
    }
    if (preset && typeof preset == "object") {
      for (let M of LABELS) {
        if (!preset[M] || typeof preset[M] != "object") {
          let O = k[M];
          O.on =
            O.on &&
            !Object.keys(k).some(
              (key) =>
                key !== M &&
                k[key].on &&
                k[key].anchor === O.anchor &&
                Math.hypot(k[key].x - O.x, k[key].y - O.y) < VALUE_52,
            );
        }
      }
    }
    for (let P of LABELS2) {
      k[P].on = true;
    }
    presets.push(k);
    let m = nn(),
      block =
        d && Array.isArray(d.blocks) && d.blocks[index] && typeof d.blocks[index] == "object"
          ? d.blocks[index]
          : null;
    if (block) {
      for (let S of mt) {
        let T = block[S.id];
        if (!T || typeof T != "object") {
          continue;
        }
        let X = m[S.id];
        if (Number.isFinite(T.dx) && Number.isFinite(T.dy)) {
          X.dx = N(Math.round(T.dx), -VALUE_2000, VALUE_2000);
          X.dy = N(Math.round(T.dy), -VALUE_2000, VALUE_2000);
        }
        if (S.scale && Number.isFinite(T.scale)) {
          X.scale = N(T.scale, max, VALUE_1_4);
        }
        if (Number.isFinite(T.alpha)) {
          X.alpha = N(T.alpha, max2, 1);
        }
      }
    }
    blocks.push(m);
  }
  return { presets: presets, blocks: blocks };
}
function v(account, id = 0) {
  return VLCM_PAD_V2 + (account || "") + (id > 0 ? "#" + id : "");
}
function dt(storage, f) {
  try {
    let item = storage ? storage.getItem(f) : null;
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}
function wn(storage, account, id = 0) {
  let h = id > 0 ? dt(storage, v(account, id)) : null;
  if (!h) {
    h = dt(storage, v(account));
  }
  return rn(h);
}
function Xn(storage, account, g, id = 0) {
  try {
    if (storage) {
      storage.setItem(v(account, id), JSON.stringify({ presets: g.presets, blocks: g.blocks }));
      return true;
    }
  } catch {}
  return false;
}
function Kn(id, pos, g) {
  let h = vt(id);
  return Math.max(id === "pages" ? 36 : 44, Math.round(h * pos.scale * g));
}
function cn(pos, e) {
  return (pos.anchor[1] === "l") !== (e && pos.anchor[0] === "b");
}
function Bn(pos, f, g, h, i) {
  i.x = cn(pos, h) ? pos.x : f - pos.x;
  i.y = pos.anchor[0] === "t" ? pos.y : g - pos.y;
  return i;
}
function Hn(d, x, y, w, h, k) {
  x = N(x, 20, Math.max(20, w - 20));
  y = N(y, 20, Math.max(20, h - 20));
  let l = x < w / 2,
    m = y < h / 2;
  d.anchor = (m ? "t" : "b") + (l !== (k && !m) ? "l" : "r");
  d.x = Math.round(l ? x : w - x);
  d.y = Math.round(m ? y : h - y);
}
function Yn(centers, alpha, alpha2, w, h) {
  let max = -1 / 0,
    value2000 = 1 / 0,
    max2 = -1 / 0,
    value20002 = 1 / 0;
  for (let center of centers) {
    max = Math.max(max, 20 - center.x);
    value2000 = Math.min(value2000, Math.max(20, w - 20) - center.x);
    max2 = Math.max(max2, 20 - center.y);
    value20002 = Math.min(value20002, Math.max(20, h - 20) - center.y);
  }
  return {
    dx: max > value2000 ? 0 : N(alpha, max, value2000),
    dy: max2 > value20002 ? 0 : N(alpha2, max2, value20002),
  };
}
var VALUE_520 = 520;
var VALUE_16 = 16;
var VALUE_96 = 96;
var VALUE_100 = 100;
var VALUE_0_7 = 0.7;
function Y(angle, angle2) {
  let g = angle - angle2;
  return Math.abs(Math.atan2(Math.sin(g), Math.cos(g)));
}
var VALUE_6000 = 6000;
var VALUE_0_35 = 0.35;
function V(game, char) {
  let g = game.pk;
  return (
    char.kind === kind && g !== undefined && g !== null && (g.sameTeam(char) || g.sameGuild(char))
  );
}
function et(game, char) {
  if (char.kind !== kind) {
    return false;
  }
  if (V(game, char)) {
    return true;
  }
  let g = game.wedding && game.wedding.state ? game.wedding.state.self : null;
  if (
    (g && g.spouseId && g.spouseId === char.id) ||
    (typeof game.isFriend == "function" && game.isFriend(char.id))
  ) {
    return true;
  }
  let rows =
    game.mentor && game.mentor.state && game.mentor.state.members
      ? game.mentor.state.members.rows
      : null;
  return Array.isArray(rows) && rows.some((row) => row && row.id === char.id);
}
function ln(scene) {
  let e = scene.r;
  return !e || !(e.width > 0) || typeof scene.camX != "number"
    ? null
    : { x0: scene.camX, y0: scene.camY, x1: scene.camX + e.width, y1: scene.camY + e.height };
}
function W(scene, target) {
  let g = ln(scene);
  return (
    g === null || (target.px >= g.x0 && target.px <= g.x1 && target.py >= g.y0 && target.py <= g.y1)
  );
}
function kt(scene, game) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return null;
  }
  let char = null,
    char2 = null,
    distance = 1 / 0,
    distance2 = 1 / 0;
  for (let char3 of scene.chars.values()) {
    if (
      char3 === main ||
      char3.dead ||
      !game.canAttack(char3) ||
      et(game, char3) ||
      !W(scene, char3) ||
      (typeof game.noAutoPick == "function" && game.noAutoPick(char3))
    ) {
      continue;
    }
    let distance3 = Math.hypot(char3.px - main.px, char3.py - main.py);
    if (char3.kind === kind) {
      if (distance3 < distance) {
        distance = distance3;
        char = char3;
      }
    } else {
      if (distance3 < distance2) {
        distance2 = distance3;
        char2 = char3;
      }
    }
  }
  return char || char2;
}
function Wn(scene, game, max, j, l, record = null, y = -1) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return null;
  }
  let max2 = Math.max(max, VALUE_520),
    P = j !== 0 || l !== 0,
    S = !P && y >= 0,
    angle = P ? Math.atan2(l, j) : S ? (((y & 7) * 45 + 90) * Math.PI) / 180 : 0,
    char = null,
    a1 = 1 / 0;
  for (let char2 of scene.chars.values()) {
    if (
      char2 === main ||
      !game.canAttack(char2) ||
      V(game, char2) ||
      (typeof game.noAutoPick == "function" && game.noAutoPick(char2))
    ) {
      continue;
    }
    if (char2.kind === kind && record !== null && char2.id !== record.engageId) {
      let a7 = record.hitMe.get(char2.id);
      if (a7 === undefined || record.now - a7 > VALUE_6000) {
        continue;
      }
    }
    let a3 = char2.px - main.px,
      a4 = char2.py - main.py,
      distance = Math.hypot(a3, a4);
    if (distance > max2) {
      continue;
    }
    let a6 = distance;
    if (P) {
      a6 *= 0.35 + (Y(Math.atan2(a4, a3), angle) / Math.PI) * 1.6;
    } else {
      if (S) {
        a6 *= 0.8 + (Y(Math.atan2(a4, a3), angle) / Math.PI) * 0.4;
      }
    }
    if (record !== null) {
      let a8 = record.hitMe.get(char2.id),
        a9 = a8 !== undefined && record.now - a8 <= VALUE_6000;
      if (a9) {
        a6 *= 0.35;
      }
      if (char2.id === record.engageId) {
        a6 *= 0.6;
      }
      let aa = record.byOther.get(char2.id);
      if (
        !a9 &&
        aa !== undefined &&
        record.now - aa <= VALUE_6000 &&
        char2.maxHp > 0 &&
        char2.hp / char2.maxHp < VALUE_0_35
      ) {
        a6 *= 2.5;
      }
    }
    if (a6 < a1) {
      a1 = a6;
      char = char2;
    }
  }
  return char;
}
function Zn(scene, game, angle, j, kind = 0) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return null;
  }
  let w = Math.max(j * 1.4, 220),
    char = null,
    A = 1 / 0;
  for (let char2 of scene.chars.values()) {
    if (
      (kind !== 0 && char2.kind !== kind) ||
      char2 === main ||
      char2.isSelf ||
      char2.dead ||
      V(game, char2) ||
      (kind === 0 && !game.canAttack(char2))
    ) {
      continue;
    }
    let G = char2.px - main.px,
      I = char2.py - main.py,
      distance = Math.hypot(G, I);
    if (distance > w) {
      continue;
    }
    let M = Y(Math.atan2(I, G), angle);
    if (M > VALUE_0_7) {
      continue;
    }
    let P = M * 260 + distance * 0.5;
    if (P < A) {
      A = P;
      char = char2;
    }
  }
  return char;
}
var VALUE_640 = 640;
function qn(scene, game, h, j, record, l = 0) {
  let main = scene.main;
  if (!main || !scene.chars) {
    return null;
  }
  let y = h !== 0 || j !== 0,
    angle = y ? Math.atan2(j, h) : 0,
    G = game.pk,
    char = null,
    M = 1 / 0;
  for (let char2 of scene.chars.values()) {
    if (
      char2.kind !== kind ||
      char2 === main ||
      char2.isSelf ||
      char2.dead ||
      char2.id === l ||
      V(game, char2)
    ) {
      continue;
    }
    let S = char2.px - main.px,
      T = char2.py - main.py,
      distance = Math.hypot(S, T);
    if (distance > VALUE_640) {
      continue;
    }
    let a0 = distance + 40;
    if (y) {
      a0 *= 0.35 + (Y(Math.atan2(T, S), angle) / Math.PI) * 1.6;
    }
    if (record !== null) {
      let a1 = record.hitMe.get(char2.id);
      if (a1 !== undefined && record.now - a1 <= VALUE_6000 * 2) {
        a0 *= 0.3;
      }
    }
    if (G && G.hate(char2.id) > 0) {
      a0 *= 0.5;
    }
    if (a0 < M) {
      M = a0;
      char = char2;
    }
  }
  return char;
}
export {
  Bn,
  Cn,
  Dn,
  Fn,
  Gn,
  Hn,
  Kn,
  Ln,
  Un,
  VALUE_10,
  VALUE_100,
  VALUE_16,
  VALUE_1_4,
  VALUE_5,
  VALUE_520,
  VALUE_640,
  VALUE_96,
  W,
  Wn,
  Xn,
  Yn,
  Zn,
  cn,
  et,
  kt,
  max,
  max2,
  mt,
  nn,
  nt,
  qn,
  tn,
  tt,
  wn,
  zn,
};
