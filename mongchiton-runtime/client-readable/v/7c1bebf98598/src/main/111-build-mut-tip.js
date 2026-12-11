import "./110-portal-view.js";
import { a as a97 } from "../core/feature-registry.js";
import { w as ahZ } from "../ui-kit/rich-text.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { I as aiH, v as VALUE_374 } from "../core/core-packets.js";
import { s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { EID10153, EID10155, EID2880, Id } from "./047-title.js";
var LABELS56 = Object.freeze({
  "Fight_proxy#连斩1": "Liên trảm +1",
  倍: " lần",
  攻击: "Công",
  防御: "Phòng",
  暴击: "Bạo",
  闪避: "Né",
  血量: "SL",
  金钱: "Tiền",
  经验: "Exp",
  每十连斩中的第十斩可以秒杀任意一只小怪:
    "Liên trảm thứ 10 mỗi đợt có thể tiêu diệt nhanh một quái bất kỳ.",
  "（善用本规则，可快速清理变异怪物，获得高倍经验回报）":
    "(Lợi dụng đặc điểm này để diệt quái biến dị và quái tinh anh)",
});
var UI_MAINCHAR_COMBO_10_EFFECT = "ui.mainchar.combo.10.effect";
var UI_MAINCHAR_EFFECT_FIRE = "ui.mainchar.effect.fire";
var VALUE_1010 = 10;
var VALUE_184 = 18;
var F$ = 1000 / 30;
var VALUE_300015 = 3000;
function Ect(count) {
  let count2 = Math.max(0, Math.floor(count));
  return count2 === 0 ? 0 : count2 % VALUE_1010 || VALUE_1010;
}
function tip2() {
  return [
    { text: LABELS56["每十连斩中的第十斩可以秒杀任意一只小怪"] + "\x0a", tone: "is-green" },
    { text: LABELS56["（善用本规则，可快速清理变异怪物，获得高倍经验回报）"], tone: "is-green" },
  ];
}
var DotsView = class {
  constructor(element) {
    this.root = document.createElement("div");
    this.root.className = "pve-dots hidden";
    this.fire = document.createElement("div");
    this.fire.className = "pve-dots-fire hidden";
    let element2 = document.createElement("div");
    element2.className = "pve-dots-hit";
    this.root.append(element2);
    element.append(this.root, this.fire);
    buildTip3(element2, tip2, "is-lead6");
    let timer = 0;
    element2.addEventListener("pointerup", (event) => {
      if (event.pointerType !== "touch") {
        return;
      }
      let record = { clientX: event.clientX, clientY: event.clientY };
      element2.dispatchEvent(new MouseEvent("mouseenter", record));
      clearTimeout(timer);
      timer = setTimeout(
        () => element2.dispatchEvent(new MouseEvent("mouseleave", record)),
        VALUE_300015,
      );
    });
    this.frame = 0;
    this.count = 0;
    this.fireTimer = 0;
    this.preloaded = false;
    this.keep = [];
  }
  preload() {
    if (!(this.preloaded || typeof Image > "u")) {
      this.preloaded = true;
      for (let index = 1; index <= VALUE_1010; index++) {
        let image = new Image();
        image.src = getSrc7(LABELS122.UI, UI_MAINCHAR_COMBO_10_EFFECT, { frame: index });
        this.keep.push(image);
      }
      for (let index = 1; index <= VALUE_184; index++) {
        let image = new Image();
        image.src = getSrc7(LABELS122.UI, UI_MAINCHAR_EFFECT_FIRE, { frame: index });
        this.keep.push(image);
      }
    }
  }
  show(count) {
    let count2 = this.count;
    this.count = count;
    if (count === count2) {
      return;
    }
    let frame = Ect(count);
    if (frame > 0) {
      this.preload();
    }
    let al4 = count > count2 && Math.floor(count / VALUE_1010) > Math.floor(count2 / VALUE_1010);
    if (frame === VALUE_1010) {
      this.setFrame(0);
    } else {
      this.setFrame(frame);
    }
    if (al4) {
      this.playFire();
    } else {
      if (frame !== VALUE_1010) {
        this.stopFire();
      }
    }
  }
  hide() {
    this.count = 0;
    this.stopFire();
    this.setFrame(0);
  }
  setFrame(frame) {
    this.frame = frame;
    if (frame === 0) {
      this.root.classList.add("hidden");
      return;
    }
    this.root.style.backgroundImage =
      'url("' + getSrc7(LABELS122.UI, UI_MAINCHAR_COMBO_10_EFFECT, { frame: frame }) + "\x22)";
    this.root.classList.remove("hidden");
  }
  playFire() {
    this.stopFire();
    let al1 = () => (typeof performance < "u" ? performance.now() : Date.now()),
      al2 = al1(),
      frame = 0,
      al4 = () => {
        let frame2 = Math.floor((al1() - al2) / F$) + 1;
        if (frame2 > VALUE_184) {
          this.stopFire();
          return;
        }
        if (frame2 !== frame) {
          frame = frame2;
          this.fire.style.backgroundImage =
            'url("' + getSrc7(LABELS122.UI, UI_MAINCHAR_EFFECT_FIRE, { frame: frame2 }) + "\x22)";
        }
      };
    al4();
    this.fire.classList.remove("hidden");
    this.fireTimer = setInterval(al4, F$);
  }
  stopFire() {
    if (this.fireTimer) {
      clearInterval(this.fireTimer);
      this.fireTimer = 0;
    }
    this.fire.classList.add("hidden");
  }
};
var VALUE_1282 = 128;
var VALUE_3011 = 30;
var VALUE_903 = 90;
function Ict(count, al2 = false) {
  let list = [],
    count2 = Math.max(0, Math.floor(count));
  do {
    list.push(count2 % 10);
    count2 = Math.floor(count2 / 10);
  } while (count2 > 0);
  return list.map((digit, index) => ({
    digit: digit,
    x: al2 ? (list.length - 1 - index) * VALUE_3011 : VALUE_903 - VALUE_3011 - index * VALUE_3011,
  }));
}
function Mct(al1, al2) {
  return !(al1 > 0) || !(al2 > 0) ? 0 : Math.round((VALUE_1282 * Math.min(al2, al1)) / al1);
}
function Nct(root, count) {
  if (count < 100 || typeof getComputedStyle != "function") {
    return false;
  }
  let al3 = Number(getComputedStyle(root).getPropertyValue("--pve-combo-wrap")) || 0;
  return al3 > 0 && String(Math.floor(count)).length >= al3;
}
var VALUE_100012 = 1000;
var ComboView = class {
  constructor(al1, al2) {
    let al3 = (className, al5) => {
      let image = document.createElement("img");
      image.className = className;
      image.alt = "";
      image.draggable = false;
      image.src = getSrc7(LABELS122.UI, al5);
      return image;
    };
    this.root = document.createElement("div");
    this.root.className = "pve-combo hidden";
    this.bar = document.createElement("div");
    this.bar.className = "pve-combo-bar";
    this.bar.append(al3("pve-combo-red", "ui.combo.bg.red"));
    this.number = document.createElement("div");
    this.number.className = "pve-combo-no";
    this.root.append(
      al3("pve-combo-black", "ui.combo.bg.black"),
      this.bar,
      al3("pve-combo-tip", "ui.combo.tip"),
      this.number,
    );
    al1.append(this.root);
    this.digits = [];
    this.count = 0;
    this.timer = 0;
    this.poll = 0;
    this.until = 0;
    this.visible = false;
    this.clock = al2 || (() => performance.now());
  }
  show(count, al2, al3) {
    if (!(count > 0) || !(al3 > 0)) {
      this.hide();
      return;
    }
    if (!this.visible) {
      this.visible = true;
      this.root.classList.remove("hidden");
    }
    if (count !== this.count) {
      this.count = count;
      let al5 = Nct(this.root, count),
        al6 = Ict(count, al5);
      for (let index = 0; index < al6.length; index++) {
        let digit = this.digits[index];
        if (!digit) {
          digit = document.createElement("img");
          digit.className = "pve-combo-digit";
          digit.alt = "";
          digit.draggable = false;
          this.digits[index] = digit;
        }
        digit.src = getSrc7(LABELS122.UI, "ui.combo.no." + al6[index].digit);
        digit.style.left = al6[index].x + "px";
        if (digit.parentNode !== this.number) {
          this.number.append(digit);
        }
      }
      for (let count = al6.length; count < this.digits.length; count++) {
        if (this.digits[count].parentNode) {
          this.digits[count].remove();
        }
      }
      this.number.classList.toggle("pve-combo-wrap", al5);
      this.number.classList.remove("pve-combo-pop");
      this.number.offsetWidth;
      this.number.classList.add("pve-combo-pop");
    }
    let style = this.bar.style;
    style.transition = "none";
    style.width = Mct(al2, al3) + "px";
    this.bar.offsetWidth;
    style.transition = "width " + Math.round(al3) + "ms linear";
    style.width = "0px";
    this.until = this.clock() + al3;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.check(), al3);
    if (!this.poll) {
      this.poll = setInterval(() => this.check(), VALUE_100012);
    }
  }
  check() {
    if (this.visible && this.clock() >= this.until) {
      this.hide();
    }
    return this.visible;
  }
  hide() {
    clearTimeout(this.timer);
    clearInterval(this.poll);
    this.timer = 0;
    this.poll = 0;
    this.count = 0;
    this.until = 0;
    if (this.visible) {
      this.visible = false;
      this.root.classList.add("hidden");
    }
  }
};
var PACKET18 = Object.freeze({ Combo: 2380, Corpse: 2381, Body: 2382 });
function readRecord213(reader) {
  let record = {
    count: reader.u32(),
    level: reader.u8(),
    window: reader.u32(),
    remain: reader.u32(),
    batch: reader.u8(),
    victims: [],
  };
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    record.victims.push(reader.u32());
  }
  return reader.bad ? null : record;
}
function readRecord214(reader) {
  let record = { id: reader.u32(), ms: reader.u16() };
  return reader.bad ? null : record;
}
var q$ = readRecord214;
function K$(record, index) {
  let al3 = record.count - record.batch + 1 + index;
  return al3 > 0 && al3 <= record.count ? al3 : 0;
}
var KIND_50 = 50;
function AC(avatar) {
  return { mask: avatar & 63, exp: (avatar >>> 8) & 255, bt: (avatar >>> 16) & 255 };
}
var STAND7 = "stand";
var onLost7 = 25;
var EID2883 = "eid2883";
var VALUE_266 = 26;
var VALUE_228 = 2;
var VALUE_230 = 2;
var VALUE_328 = 3;
var by = [
  ["攻击", "#ff0000"],
  ["防御", "#00ff00"],
  ["暴击", "#da70d6"],
  ["闪避", "#87ceeb"],
  ["血量", "#ff9912"],
  ["金钱", "#ffff00"],
];
var FFFFFF3 = "#ffffff";
function Fct(al1) {
  let list = [],
    al3 = 0;
  for (let index = 0; index < by.length; index++) {
    if ((al1.mask & (1 << index)) !== 0) {
      list.push({
        text: "[" + al1.bt + LABELS56["倍"] + LABELS56[by[index][0]] + "]",
        color: by[index][1],
        br: al3 === 2,
      });
      al3++;
    }
  }
  if (al1.exp > 1) {
    list.push({
      text: "[" + al1.exp + LABELS56["倍"] + LABELS56["经验"] + "]",
      color: FFFFFF3,
      br: false,
    });
  }
  return list;
}
function buildMutTip(al1) {
  let { scene, bus, renderer, labels } = al1;
  if (!scene || !al1.avatars) {
    return;
  }
  let list = [],
    al7 = null,
    time = 0,
    frames = 0;
  function ala(alg) {
    let record = list[alg];
    if (record === undefined) {
      record = { img: null, tex: null, failed: false };
      list[alg] = record;
      if (typeof Image != "function") {
        record.failed = true;
        return record;
      }
      let image = new Image();
      record.img = image;
      image.onload = () => {
        try {
          record.tex = renderer.createTexture(image, { premultiplied: false });
        } catch {
          record.failed = true;
        }
      };
      image.onerror = () => {
        record.failed = true;
      };
      image.src = getSrc7(LABELS122.SCENE, "ui.seguai.se" + (alg + 1));
    }
    return record;
  }
  if (renderer && renderer.onRestored) {
    renderer.onRestored(() => {
      for (let alg of list) {
        if (alg && alg.img && alg.tex) {
          try {
            alg.tex = renderer.createTexture(alg.img, { premultiplied: false });
          } catch {
            alg.tex = null;
            alg.failed = true;
          }
        }
      }
    });
  }
  function alb(alg) {
    if (alg.kind !== VALUE_374 || alg.dead || alg.alpha < 1) {
      return 0;
    }
    let look = alg.look;
    for (let index = 0; index < look.length; index++) {
      if (look[index].kind === KIND_50) {
        return AC(look[index].avatar).mask;
      }
    }
    return 0;
  }
  scene.hooks.drawGround.push(function (alg, alh) {
    if (scene.fxLevel === 0) {
      return;
    }
    let visible = scene.visible;
    for (let index = 0; index < visible.length; index++) {
      let alk = visible[index];
      if (alb(alk) === 0) {
        continue;
      }
      if (al7 === null) {
        al7 = al1.avatars.acquire("effect", EID2883, onLost7);
      }
      if (!al7.ready) {
        return;
      }
      if (frames === 0) {
        let alm = al7.status(STAND7);
        if (!alm) {
          return;
        }
        time = Math.max(alm.time, 16);
        frames = alm.frames;
      }
      let all = al7.frame(STAND7, 0, Math.floor(alh / time) % frames);
      if (all && all.tex) {
        alg.draw(
          all.tex,
          all.sx,
          all.sy,
          all.w,
          all.h,
          Math.round(alk.px) - all.tx,
          Math.round(alk.py - (alk.lift || 0)) - all.ty,
          all.w,
          all.h,
          1,
          all.flip,
          0,
          16777215,
        );
      }
    }
  });
  scene.hooks.drawOver.push(function (alg) {
    let visible = scene.visible,
      hideMask = scene.hideMask,
      level = scene.main ? scene.main.level : 0;
    for (let index = 0; index < visible.length; index++) {
      let all = visible[index],
        alm = alb(all);
      if (alm === 0 || !all.name || (hideMask && (hideMask(all) & 2) !== 0)) {
        continue;
      }
      let label = labels.get(all.headName(), all.nameStyle || ahZ(all.level, level));
      if (!label || !label.w) {
        continue;
      }
      let alo = all.nameY + (label.h >> 1),
        alp = Math.round(all.px) - (label.w >> 1) + VALUE_328 - VALUE_230;
      for (let alq = by.length - 1; alq >= 0; alq--) {
        if ((alm & (1 << alq)) === 0) {
          continue;
        }
        alp -= VALUE_266;
        let alr = ala(alq);
        if (alr.tex) {
          alg.draw(
            alr.tex,
            0,
            0,
            alr.tex.width,
            alr.tex.height,
            alp,
            alo - (VALUE_266 >> 1),
            VALUE_266,
            VALUE_266,
            1,
            false,
            0,
            16777215,
          );
        }
        alp -= VALUE_228;
      }
    }
  });
  let element = null,
    id = 0;
  function buildMutTip() {
    if (element === null) {
      let element2 = al1.ui.querySelector(".hud-target");
      if (!element2) {
        return null;
      }
      element = document.createElement("div");
      element.className = "pve-mut-tip";
      element2.appendChild(element);
    }
    return element;
  }
  function alf() {
    let mutTip = buildMutTip();
    if (!mutTip) {
      return;
    }
    mutTip.textContent = "";
    let char = id ? scene.chars.get(id) : null,
      ali = null;
    if (char && char.kind === VALUE_374) {
      for (let index = 0; index < char.look.length; index++) {
        if (char.look[index].kind === KIND_50) {
          ali = AC(char.look[index].avatar);
        }
      }
    }
    let alj = ali ? Fct(ali) : [];
    for (let all of alj) {
      let span = document.createElement("span");
      span.textContent = all.text;
      span.style.color = all.color;
      mutTip.appendChild(span);
      if (all.br) {
        mutTip.appendChild(document.createElement("br"));
      }
    }
    mutTip.classList.toggle("hidden", alj.length === 0);
  }
  bus.on("target", (payload) => {
    id = payload ? payload.id : 0;
    alf();
  });
  bus.on("entity:look", ({ id: id2 }) => {
    if (id2 === id) {
      alf();
    }
  });
}
function z$(al1, al2 = Date.now) {
  let list = [],
    timer = 0;
  function al5() {
    timer = 0;
    let set = new Set();
    for (let al7 of list.splice(0)) {
      if (!set.has(al7)) {
        set.add(al7);
        al1(al7);
      }
    }
  }
  return {
    push(al6) {
      list.push(al6);
      if (!timer) {
        timer = setTimeout(al5, 400 - (al2() % 400));
      }
    },
    clear() {
      list.length = 0;
    },
  };
}
var shake3 = 0.4;
var shakePower3 = 70;
var VALUE_1011 = 10;
a97({
  name: "pvemore",
  init(al1) {
    let { bus, socket, game, scene } = al1;
    al1.addStyle("css/pvemore.css");
    aiH[PACKET18.Combo] = "S.PveCombo";
    aiH[PACKET18.Corpse] = "S.PveCorpse";
    aiH[PACKET18.Body] = "S.PveBody";
    let comboView = new ComboView(al1.ui),
      dotsView = new DotsView(
        (typeof al1.ui.querySelector == "function" && al1.ui.querySelector(".hud-self")) || al1.ui,
      ),
      al8 = new Id(scene, al1.avatars),
      ids = z$((ala) => {
        let char = scene.chars.get(ala);
        if (char) {
          scene.float(char, LABELS56["Fight_proxy#连斩1"], "lianzhan", game.nowMs);
        }
      });
    game.combo = { count: 0, level: 0 };
    socket.on(PACKET18.Combo, (reader) => {
      let record = readRecord213(reader);
      if (!record) {
        return;
      }
      game.combo = { count: record.count, level: record.level };
      comboView.show(record.count, record.window, record.remain);
      dotsView.show(record.count);
      let nowMs = game.nowMs;
      for (let index = 0; index < record.victims.length; index++) {
        let char = scene.chars.get(record.victims[index]),
          alf = K$(record, index);
        if (!(!char || alf === 0)) {
          if (alf % VALUE_1011 === 0) {
            scene.shake(shake3, shakePower3, nowMs);
            if (scene.main) {
              al8.play(scene.main.id, EID10153, nowMs);
            }
            al8.play(char.id, EID10155, nowMs);
          } else {
            ids.push(char.id);
          }
        }
      }
      bus.emit("self:combo", game.combo);
    });
    socket.on(PACKET18.Corpse, (reader) => {
      let record = readRecord214(reader);
      if (record && record.ms > 0 && scene.chars.get(record.id)) {
        al8.play(record.id, EID2880, game.nowMs);
      }
    });
    socket.on(PACKET18.Body, (ala) => {
      let alb = q$(ala),
        char = alb && alb.ms > 0 ? scene.chars.get(alb.id) : null;
      if (char) {
        char.corpseMs = alb.ms;
        if (char.dead && char.removeAt > 0) {
          char.removeAt = game.nowMs + alb.ms;
        }
      }
    });
    bus.on("scene:loading", () => {
      al8.clear();
      ids.clear();
    });
    bus.on("self:info", () => {
      comboView.hide();
      dotsView.hide();
    });
    if (typeof document < "u" && document.addEventListener) {
      document.addEventListener("visibilitychange", () => comboView.check());
    }
    scene.hooks.drawOver.push((ala, alb) => al8.draw(ala, alb));
    buildMutTip(al1);
  },
});
