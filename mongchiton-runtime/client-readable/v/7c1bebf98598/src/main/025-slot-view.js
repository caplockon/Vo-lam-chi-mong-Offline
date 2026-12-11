import "./024-part.js";
import { p as TextureAtlas2 } from "../rendering/texture-atlas.js";
import { c as ATTACK2 } from "../rendering/avatar-parts.js";
import { a as LABELS115, d as afL } from "../ui-kit/progress-bar.js";
import { b as ahN, j as ahQ, x as dir, y as dir2, z as ai2 } from "../ui-kit/rich-text.js";
import {
  I as aiH,
  t as kind5,
  w as VALUE_2147483648,
  x as VALUE_3221225472,
} from "../core/core-packets.js";
import { a as akC } from "../core/event-bus.js";
import { x as getSrc8 } from "../core/environment.js";
import { Effects, al } from "./005-effects.js";
var VALUE_56 = 5;
var VALUE_39 = 39;
var VALUE_242 = 24;
function N0(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
var SlotView = class {
  constructor(host, data, deps) {
    this.host = host;
    this.data = data;
    this.deps = deps;
    this.slots = [];
    this.cds = new Map();
    this.mainSkill = 0;
    if (!!host) {
      for (let index = 0; index < VALUE_56; index++) {
        let root = N0("div", "skill-slot mf-slot");
        root.style.left = index * VALUE_39 + "px";
        let icon = N0("img", "skill-icon");
        icon.alt = "";
        icon.draggable = false;
        let cdElement = N0("div", "skill-cd");
        root.append(icon, cdElement, N0("span", "skill-key", String(index + 1)));
        let record = { root: root, icon: icon, cd: cdElement, skillId: 0, step: 0 };
        root.addEventListener("click", () => this.use(index));
        if (
          !(
            deps.skillTip &&
            deps.skillTip(root, () =>
              record.skillId > 0
                ? {
                    skill: {
                      id: record.skillId,
                      isOther: 1,
                      isLearn: 1,
                      mount: { lv: 0, now: "", nextZhenqi: 0, nextCopper: 0, next: "" },
                    },
                  }
                : null,
            )
          ) &&
          deps.tip
        ) {
          deps.tip.attach(root, () => {
            let al9 = record.skillId > 0 ? afL(record.skillId) : null;
            return al9
              ? "<font color='" +
                  LABELS115.ORANGE +
                  "\x27>" +
                  al9.name +
                  "</font><br><font color='" +
                  LABELS115.WHITE +
                  "\x27>" +
                  al9.desc +
                  "</font>"
              : "";
          });
        }
        host.appendChild(root);
        this.slots.push(record);
      }
    }
  }
  set(al1) {
    let now = this.deps.now();
    this.cds.clear();
    let ids = [];
    for (let al4 of al1) {
      let skill = this.data.skills.get(al4.id);
      if (skill && skill.useway === 1) {
        ids.push(al4.id);
        if (al4.left > 0) {
          this.cds.set(al4.id, { end: now + al4.left, total: Math.max(al4.total, 1) });
        }
      }
    }
    if (!ids.includes(this.mainSkill)) {
      this.mainSkill = 0;
    }
    for (let index = 0; index < this.slots.length; index++) {
      let slot = this.slots[index],
        skillId = index < ids.length ? ids[index] : 0;
      if (slot.skillId !== skillId) {
        slot.skillId = skillId;
        let skill = skillId > 0 ? this.data.skills.get(skillId) : null;
        slot.root.classList.toggle("filled", skillId > 0);
        slot.icon.src =
          skill && skill.icon > 0
            ? getSrc8("/res/data/ico_jpg/icon_" + (skill.icon | 0) + ".jpg")
            : "";
        if (skillId === 0) {
          slot.icon.removeAttribute("src");
        }
      }
      slot.root.classList.toggle("is-main", skillId > 0 && skillId === this.mainSkill);
    }
  }
  setCd(al1, al2, max) {
    if (al2 > 0) {
      this.cds.set(al1, { end: this.deps.now() + al2, total: Math.max(max, 1) });
    } else {
      this.cds.delete(al1);
    }
  }
  skillIds() {
    return this.slots.filter((slot) => slot.skillId > 0).map((slot) => slot.skillId);
  }
  use(al1) {
    let slot = this.slots[al1];
    if (!slot || slot.skillId === 0) {
      return;
    }
    let skill = this.data.skills.get(slot.skillId);
    if (skill && skill.shortType !== 1 && this.mainSkill !== slot.skillId) {
      this.mainSkill = slot.skillId;
      for (let slot of this.slots) {
        slot.root.classList.toggle("is-main", slot.skillId > 0 && slot.skillId === this.mainSkill);
      }
    }
    let al4 = this.cds.get(slot.skillId);
    if (al4 && al4.end > this.deps.now()) {
      this.deps.notify(this.deps.coolingText);
      return;
    }
    this.deps.use(slot.skillId);
  }
  tick(al1) {
    if (this.cds.size === 0 && !this.cooling) {
      return;
    }
    let cooling = false;
    for (let index = 0; index < this.slots.length; index++) {
      let slot = this.slots[index],
        step = 0,
        al6 = slot.skillId > 0 ? this.cds.get(slot.skillId) : undefined;
      if (al6 !== undefined) {
        if (al1 < al6.end) {
          step = Math.min(VALUE_242, Math.ceil(((al6.end - al1) / al6.total) * VALUE_242));
          cooling = true;
        } else {
          this.cds.delete(slot.skillId);
        }
      }
      if (step !== slot.step) {
        slot.root.classList.toggle("cooling", step > 0);
        if (step > 0) {
          slot.cd.style.setProperty("--cd", String(step / VALUE_242));
        }
        slot.step = step;
      }
    }
    this.cooling = cooling;
  }
};
var VALUE_1200 = 1200;
var VALUE_70 = 70;
var VALUE_1003 = 100;
var VALUE_204 = 20;
var VALUE_3005 = 300;
var VALUE_642 = 64;
var Q_COUNT_32 = 32;
var set7 = new Set(["lookBow", "lookAnqi", "zuheji"]);
var VALUE_2004 = 200;
var VALUE_43 = 4;
var VALUE_63 = 6;
function YX(al1) {
  let al2 = al1 - 1;
  return al2 * al2 * ((VALUE_63 + 1) * al2 + VALUE_63) + 1;
}
var Floats = class {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    for (let index = 0; index < VALUE_642; index++) {
      this.items.push({
        active: false,
        c: null,
        id: 0,
        text: "",
        style: null,
        at: 0,
        dx: 0,
        dy: 0,
        y0: 0,
        lane: -1,
      });
    }
    this.next = 0;
    this.live = 0;
    this.queued = [];
    for (let index = 0; index < Q_COUNT_32; index++) {
      this.queued.push({ c: null, text: "", kind: "", notBefore: 0 });
    }
    this.qHead = 0;
    this.qCount = 0;
    this.qReadyAt = 0;
  }
  add(al1, text, al3, al4) {
    if (!al1 || text === "") {
      return;
    }
    let hideMask = this.scene.hideMask;
    if (hideMask && (hideMask(al1) & 1) !== 0) {
      return;
    }
    let style = ai2[al3] || ai2.hit,
      lane = -1;
    if (set7.has(al3) && ((lane = this.nameLane(al1, text, style, al4)), lane < 0)) {
      return;
    }
    let item = this.items[this.next];
    this.next = (this.next + 1) % VALUE_642;
    if (!item.active) {
      this.live++;
    }
    item.active = true;
    item.c = al1;
    item.id = al1.id;
    item.text = text;
    item.style = style;
    item.at = al4;
    item.dx = style.dir === dir ? -VALUE_1003 : style.dir === dir2 ? VALUE_1003 : 0;
    item.dy = item.dx === 0 ? -VALUE_70 : 0;
    item.y0 = VALUE_204 - al1.headY;
    item.lane = lane;
    if (lane > 0) {
      item.y0 -= lane * (ahN(style.size) + 2);
    }
  }
  nameLane(al1, text, style, al4) {
    let al5 = 0,
      lane = -1,
      al7 = 1 / 0;
    for (let index = 0; index < VALUE_642; index++) {
      let item = this.items[index];
      if (!(
        !item.active ||
        item.lane < 0 ||
        item.c !== al1 ||
        item.style !== style ||
        al4 - item.at >= VALUE_1200
      )) {
        if (item.text === text && al4 - item.at < VALUE_2004) {
          return -1;
        }
        al5 |= 1 << item.lane;
        if (item.at < al7) {
          al7 = item.at;
          lane = item.lane;
        }
      }
    }
    for (let index = 0; index < VALUE_43; index++) {
      if ((al5 & (1 << index)) === 0) {
        return index;
      }
    }
    return lane;
  }
  queue(al1, text, kind, al4, notBefore = 0) {
    if (this.qCount === Q_COUNT_32) {
      this.qHead = (this.qHead + 1) % Q_COUNT_32;
      this.qCount--;
    }
    if (this.qCount === 0) {
      this.qReadyAt = al4 + VALUE_3005;
    }
    let al6 = this.queued[(this.qHead + this.qCount) % Q_COUNT_32];
    al6.c = al1;
    al6.text = text;
    al6.kind = kind;
    al6.notBefore = notBefore;
    this.qCount++;
  }
  update(al1) {
    for (; this.qCount > 0;) {
      let al2 = this.queued[this.qHead];
      if (al1 < this.qReadyAt || al1 < al2.notBefore) {
        return;
      }
      let al3 = al2.c,
        text = al2.text,
        kind = al2.kind;
      al2.c = null;
      this.qHead = (this.qHead + 1) % Q_COUNT_32;
      this.qCount--;
      this.qReadyAt = al1 + VALUE_3005;
      if (this.scene.chars.get(al3.id) === al3) {
        this.add(al3, text, kind, al1);
      }
    }
  }
  draw(al1, al2, al3) {
    if (this.live === 0) {
      return;
    }
    let chars = this.scene.chars;
    for (let index = 0; index < VALUE_642; index++) {
      let item = this.items[index];
      if (!item.active) {
        continue;
      }
      let al7 = (al3 - item.at) / VALUE_1200,
        al8 = item.c;
      if (al7 >= 1 || chars.get(item.id) !== al8) {
        item.active = false;
        item.c = null;
        this.live--;
        continue;
      }
      let al9 = al2.get(item.text, item.style);
      if (!al9 || !al9.w) {
        continue;
      }
      let ala = al7 <= 0 ? 0 : YX(al7),
        alb = Math.round(al8.px) + item.dx * ala,
        alc = Math.round(al8.py - al8.lift) + item.y0 + item.dy * ala;
      al1.draw(
        al9.tex,
        al9.sx,
        al9.sy,
        al9.w,
        al9.h,
        alb - al9.w / 2,
        alc - ahN(item.style.size) / 2 - 2,
        al9.w,
        al9.h,
        1,
        false,
        0,
        16777215,
      );
    }
  }
  clear() {
    for (let index = 0; index < VALUE_642; index++) {
      this.items[index].active = false;
      this.items[index].c = null;
    }
    this.live = 0;
    for (let index = 0; index < Q_COUNT_32; index++) {
      this.queued[index].c = null;
    }
    this.qHead = 0;
    this.qCount = 0;
  }
};
var KIND_30 = 30;
var KIND_56 = 56;
var VALUE_2080 = 2080;
var VALUE_2090 = 2090;
var VALUE_2091 = 2091;
var VALUE_2092 = 2092;
var VALUE_2093 = 2093;
var VALUE_2094 = 2094;
var VALUE_2095 = 2095;
aiH[VALUE_2080] = "C.MountFightSkill";
aiH[VALUE_2090] = "S.MountFightState";
aiH[VALUE_2091] = "S.MountFightGo";
aiH[VALUE_2092] = "S.MountFightCast";
aiH[VALUE_2093] = "S.MountFightCd";
aiH[VALUE_2094] = "S.MountFightName";
aiH[VALUE_2095] = "S.MountFightLevel";
var VALUE_65 = 6;
var VALUE_3006 = 300;
var VALUE_310 = 3;
var VALUE_26 = 2;
var VALUE_1603 = 160;
var VALUE_3203 = 320;
function I6(look) {
  if (look) {
    for (let index = 0; index < look.length; index++) {
      if (look[index].kind === KIND_30) {
        return look[index].avatar > 0 ? look[index].avatar : 0;
      }
    }
  }
  return 0;
}
function M6(look) {
  if (look) {
    for (let index = 0; index < look.length; index++) {
      if (look[index].kind === KIND_56) {
        return look[index].avatar > 0 ? look[index].avatar : 0;
      }
    }
  }
  return 0;
}
function N6(al1, al2, al3, al4) {
  let al5 = al1 - al3,
    al6 = al2 - al4;
  return al5 * al5 + al6 * al6 < VALUE_65 * VALUE_65;
}
function z1(speed, horseSpeed) {
  return Math.max(Math.floor(speed) + Math.floor(horseSpeed / 2), horseSpeed + VALUE_1603);
}
function Y1(grid, al2, al3, al4, al5, value2, spot) {
  for (let al8 = VALUE_310; al8 < VALUE_310 + value2; al8++) {
    let al9 = -1;
    for (let index = 0; index < 8 * al8; index++) {
      let x, y;
      if (index < 2 * (2 * al8 + 1)) {
        x = al2 - al8 + (index >> 1);
        y = (index & 1) === 0 ? al3 - al8 : al3 + al8;
      } else {
        let ale = index - 2 * (2 * al8 + 1);
        x = (ale & 1) === 0 ? al2 - al8 : al2 + al8;
        y = al3 - al8 + 1 + (ale >> 1);
      }
      if ((grid.cell(x, y) & 9) !== 0) {
        continue;
      }
      let ald = (x - al4) * (x - al4) + (y - al5) * (y - al5);
      if (al9 < 0 || ald < al9) {
        al9 = ald;
        spot.x = x;
        spot.y = y;
      }
    }
    if (al9 >= 0) {
      return true;
    }
  }
  return false;
}
var kind = 4;
var nameStyle = Object.freeze({ ...ahQ, color: "#3cd8ff" });
var EID2475 = "eid2475";
var VALUE_250 = 250;
var VALUE_311 = 3;
var VALUE_3602 = 360;
var VALUE_406 = 40;
var VALUE_312 = 3;
var VALUE_60002 = 6000;
var VALUE_3007 = 300;
var VALUE_30004 = 3000;
var VALUE_162 = 16;
var VALUE_220 = 220;
function X1(char, char2) {
  return char.py > char2.py || (char.py === char2.py && char.id > char2.id);
}
function getName(hovered) {
  return hovered.baseName + "(" + hovered.owner.name + ")";
}
function oV(char) {
  let body = char.body;
  if (body && body.ready) {
    let al3 = body.status(ATTACK2);
    if (al3) {
      return Math.max(al3.frames - VALUE_311, 0) * Math.max(al3.time, 16);
    }
  }
  return VALUE_3602;
}
var B0 = class {
  constructor(al1, data) {
    this.scene = al1.scene;
    this.game = al1.game;
    this.avatars = al1.avatars;
    this.labels = al1.labels;
    this.data = data;
    this.pets = new Map();
    this.list = [];
    this.nextScan = 0;
    this.spot = { x: 0, y: 0 };
    this.drawBuf = [];
    let scene = al1.scene,
      pets = this.pets,
      scene2 = {
        chars: {
          get: (al6) =>
            al6 >= VALUE_2147483648 && al6 < VALUE_3221225472
              ? (pets.get(al6 - VALUE_2147483648) || {}).char
              : scene.chars.get(al6),
        },
        get hideMask() {
          return null;
        },
      };
    this.effects = new Effects(
      scene2,
      al1.avatars,
      () => (al1.game.jump && al1.game.jump.trail ? al1.game.jump.trail : null),
      al(al1.game),
    );
    this.floats = new Floats(scene2);
    this.casts = [];
    for (let index = 0; index < VALUE_162; index++) {
      this.casts.push({ active: false, pet: null, def: null, targetId: 0, at: 0 });
    }
    this.liveCasts = 0;
    this.hovered = null;
    this.hoverUntil = 0;
  }
  petAt(al1, al2) {
    let al3 = null;
    for (let index = 0; index < this.list.length; index++) {
      let al5 = this.list[index],
        char = al5.char;
      if (
        char.alpha > 0 &&
        TextureAtlas2.prototype.hit.call(char, al1, al2) &&
        (al3 === null || X1(char, al3.char))
      ) {
        al3 = al5;
      }
    }
    return al3;
  }
  setHover(hovered, al2 = 0) {
    this.hoverUntil = hovered ? al2 : 0;
    if (this.hovered === hovered) {
      if (hovered) {
        hovered.char.name = getName(hovered);
      }
      return;
    }
    if (this.hovered) {
      this.hovered.char.name = this.hovered.baseName;
    }
    this.hovered = hovered;
    if (hovered) {
      hovered.char.name = getName(hovered);
    }
  }
  petOf(id) {
    return this.pets.get(id);
  }
  sync(al1) {
    this.nextScan = al1 + VALUE_250;
    let scene = this.scene;
    if (!scene.grid) {
      return;
    }
    let list = scene.list;
    for (let index = 0; index < list.length; index++) {
      let al5 = list[index];
      if (al5.kind !== kind5) {
        continue;
      }
      let al6 = I6(al5.look),
        al7 = al6 === 0 ? 0 : M6(al5.look),
        pet = this.pets.get(al5.id);
      if (al6 === 0) {
        if (pet) {
          this.remove(pet);
        }
      } else {
        if (!pet || pet.horseId !== al6 || pet.skin !== al7 || pet.owner !== al5) {
          if (pet) {
            this.remove(pet);
          }
          this.add(al5, al6, al1, al7);
        }
      }
    }
    for (let al9 = this.list.length - 1; al9 >= 0; al9--) {
      let ala = this.list[al9];
      if (scene.chars.get(ala.ownerId) !== ala.owner) {
        this.remove(ala);
      }
    }
  }
  add(owner, horseId, al3, skin = 0) {
    let model = this.data.models[horseId];
    if (!model) {
      return;
    }
    let model2 = (skin > 0 && this.data.models[skin]) || model,
      char = new TextureAtlas2(VALUE_2147483648 + owner.id, kind);
    char.name = model[0];
    char.nameStyle = nameStyle;
    char.maxHp = 0;
    char.hit = () => false;
    char.dir = Math.floor(Math.random() * 8);
    let grid = this.scene.grid,
      spot = this.spot;
    if (Y1(grid, owner.tx, owner.ty, 0, 0, VALUE_26, spot)) {
      char.setTile(spot.x, spot.y);
    } else {
      char.setTile(owner.tx, owner.ty);
    }
    char.body = this.avatars.acquire("clothes", "mid" + model2[1], owner.isSelf ? 20 : 10);
    if (char.body) {
      char.body.keepAlpha = true;
    }
    char.attach(this.avatars);
    let record = {
      ownerId: owner.id,
      owner: owner,
      horseId: horseId,
      skin: skin,
      horseSpeed: model[2],
      char: char,
      baseName: model[0],
      engaged: 0,
      nextFollow: al3 + VALUE_3006,
      backoff: 0,
    };
    this.pets.set(owner.id, record);
    this.list.push(record);
  }
  remove(al1) {
    if (this.pets.get(al1.ownerId) === al1) {
      this.pets.delete(al1.ownerId);
    }
    let index = this.list.indexOf(al1);
    if (index >= 0) {
      this.list[index] = this.list[this.list.length - 1];
      this.list.pop();
    }
    for (let index = 0; index < VALUE_162; index++) {
      if (this.casts[index].pet === al1) {
        this.endCast(this.casts[index]);
      }
    }
    if (this.hovered === al1) {
      this.hovered = null;
      this.hoverUntil = 0;
    }
    let char = al1.char;
    char.dispose();
    if (char.body) {
      this.avatars.release(char.body);
      char.body = null;
    }
  }
  clear() {
    for (let al1 = this.list.length - 1; al1 >= 0; al1--) {
      this.remove(this.list[al1]);
    }
    this.effects.clear();
    this.floats.clear();
  }
  onScreen(char) {
    let scene = this.scene,
      al3 = scene.r;
    return (
      char.px >= scene.camX - VALUE_220 &&
      char.px <= scene.camX + al3.width + VALUE_220 &&
      char.py >= scene.camY - VALUE_220 &&
      char.py <= scene.camY + al3.height + VALUE_220
    );
  }
  walkTo(x, x2, y, baseSpeed, al5) {
    let char = x.char;
    if (char.tx === x2 && char.ty === y) {
      return true;
    }
    let grid = this.scene.grid,
      owner = x.owner,
      al9 = ((grid.cell(char.tx, char.ty) | grid.cell(owner.tx, owner.ty)) & 2) !== 0,
      path = null;
    if (al9) {
      baseSpeed = VALUE_3203;
    } else {
      if (
        this.onScreen(char) &&
        ((path = grid.findPath(char.tx, char.ty, x2, y, VALUE_60002)),
        (path === null || path.length < 4) && !al5)
      ) {
        return false;
      }
    }
    if (path === null || path.length < 4) {
      path = new Int16Array([char.tx, char.ty, x2, y]);
    }
    char.walk(path, baseSpeed, false);
    return true;
  }
  update(nowMs, al2) {
    if (nowMs >= this.nextScan) {
      this.sync(nowMs);
    }
    if (this.hoverUntil > 0 && nowMs >= this.hoverUntil) {
      this.setHover(null);
    }
    let scene = this.scene,
      grid = scene.grid,
      list = this.list;
    if (list.length > 0 && grid) {
      let hideMask = scene.hideMask,
        spot = this.spot;
      for (let al8 = list.length - 1; al8 >= 0; al8--) {
        let x = list[al8],
          owner = x.owner,
          char = x.char;
        char.update(nowMs, al2);
        char.alpha = hideMask !== null && (hideMask(owner) & 1) !== 0 ? 0 : 1;
        if (
          !(x.engaged !== 0 || nowMs < x.nextFollow) &&
          ((x.nextFollow = nowMs + VALUE_3006),
          !(char.moving || N6(owner.tx, owner.ty, char.tx, char.ty)) &&
            Y1(grid, owner.tx, owner.ty, char.tx, char.ty, VALUE_26, spot))
        ) {
          if (
            Math.abs(owner.tx - char.tx) > VALUE_406 ||
            Math.abs(owner.ty - char.ty) > VALUE_406
          ) {
            char.setTile(spot.x, spot.y);
            continue;
          }
          if (this.walkTo(x, spot.x, spot.y, z1(owner.speed, x.horseSpeed), false)) {
            x.backoff = 0;
          } else {
            x.backoff = Math.min(x.backoff + VALUE_3007, VALUE_30004);
            x.nextFollow = nowMs + x.backoff;
          }
        }
      }
    }
    if (this.liveCasts > 0) {
      for (let index = 0; index < VALUE_162; index++) {
        let cast = this.casts[index];
        if (cast.active && nowMs >= cast.at) {
          this.launch(cast, nowMs);
          this.endCast(cast);
        }
      }
    }
    this.effects.update(nowMs, al2);
    this.floats.update(nowMs);
  }
  onGo(al1, engaged, x, y, al5, nextFollow) {
    let pet = this.pets.get(al1);
    if (!pet) {
      return;
    }
    pet.engaged = engaged;
    if (engaged === 0) {
      pet.nextFollow = nextFollow;
      return;
    }
    let grid = this.scene.grid;
    if (grid && !grid.solid(x, y)) {
      this.walkTo(pet, x, y, al5 > 0 ? al5 : z1(pet.owner.speed, pet.horseSpeed), true);
    }
  }
  onCast(al1, al2, al3, x, y, nowMs) {
    let pet = this.pets.get(al1);
    if (!pet) {
      return;
    }
    let char = pet.char;
    pet.engaged = al3;
    let grid = this.scene.grid;
    if (
      grid &&
      !grid.solid(x, y) &&
      (Math.abs(char.tx - x) > VALUE_312 || Math.abs(char.ty - y) > VALUE_312)
    ) {
      char.setTile(x, y);
    } else {
      if (char.moving) {
        char.stop();
      }
    }
    let char2 = this.scene.chars.get(al3);
    if (char2) {
      char.face(char2.tx, char2.ty);
    }
    char.setStatus(ATTACK2, nowMs, true);
    let skill = this.data.skills.get(al2);
    if (skill) {
      for (let index = 0; index < VALUE_162; index++) {
        let cast = this.casts[index];
        if (!cast.active) {
          cast.active = true;
          cast.pet = pet;
          cast.def = skill;
          cast.targetId = al3;
          cast.at = nowMs + oV(char);
          this.liveCasts++;
          return;
        }
      }
    }
  }
  endCast(cast) {
    if (cast.active) {
      cast.active = false;
      cast.pet = null;
      cast.def = null;
      this.liveCasts--;
    }
  }
  launch(cast, nowMs) {
    let pet = cast.pet,
      def = cast.def;
    if (!pet || this.pets.get(pet.ownerId) !== pet) {
      return;
    }
    let char = pet.char;
    if (def.sound > 0) {
      akC.emit("audio:play", { id: def.sound, x: char.px, y: char.py });
    }
    if (char.alpha < 1) {
      return;
    }
    if (def.e0File) {
      this.effects.attach(def.e0File, char, nowMs);
    }
    let char2 = this.scene.chars.get(cast.targetId);
    if (char2) {
      if (def.e1File) {
        this.effects.fly(def.e1File, char, char2, def.e2File, 0, 0, pet.ownerId);
      } else {
        if (def.e2File) {
          this.effects.attach(def.e2File, char2, nowMs);
        }
      }
    }
  }
  onHit(skillId, targetId, nowMs) {
    let skill = this.data.skills.get(skillId);
    if (!skill || !skill.e2File) {
      return false;
    }
    let char = this.scene.chars.get(targetId);
    if (char && this.scene.fxLevel !== 0) {
      this.effects.attach(skill.e2File, char, nowMs);
    }
    return true;
  }
  onName(al1, al2, nowMs) {
    let pet = this.pets.get(al1),
      skill = this.data.skills.get(al2);
    if (pet && skill && pet.char.alpha >= 1) {
      this.floats.add(pet.char, skill.name, "xinfa", nowMs);
    }
  }
  onLevel(al1, nowMs) {
    let pet = this.pets.get(al1);
    if (pet) {
      this.effects.attach(EID2475, pet.char, nowMs);
    }
  }
  insertVisible() {
    let list = this.list;
    if (list.length === 0) {
      return;
    }
    let visible = this.scene.visible;
    if (!Array.isArray(visible)) {
      return;
    }
    for (let index = 1; index < list.length; index++) {
      let al7 = list[index],
        char = al7.char,
        al9 = index - 1;
      for (; al9 >= 0 && X1(list[al9].char, char);) {
        list[al9 + 1] = list[al9];
        al9--;
      }
      list[al9 + 1] = al7;
    }
    let drawBuf = this.drawBuf;
    drawBuf.length = 0;
    for (let index = 0; index < list.length; index++) {
      let char = list[index].char;
      if (char.alpha > 0 && this.onScreen(char)) {
        drawBuf.push(char);
      }
    }
    let count = drawBuf.length;
    if (count === 0) {
      return;
    }
    let al5 = visible.length - 1;
    for (let index = 0; index < count; index++) {
      visible.push(drawBuf[index]);
    }
    for (let ald = visible.length - 1; count > 0; ald--) {
      if (al5 >= 0 && X1(visible[al5], drawBuf[count - 1])) {
        visible[ald] = visible[al5--];
      } else {
        visible[ald] = drawBuf[--count];
      }
    }
    drawBuf.length = 0;
  }
  drawOver(al1, startAt) {
    if (this.scene.fxLevel !== 0) {
      this.effects.draw(al1);
    }
    this.floats.draw(al1, this.labels, startAt);
  }
};
export {
  B0,
  Floats,
  SlotView,
  VALUE_2080,
  VALUE_2090,
  VALUE_2091,
  VALUE_2092,
  VALUE_2093,
  VALUE_2094,
  VALUE_2095,
  VALUE_56,
};
