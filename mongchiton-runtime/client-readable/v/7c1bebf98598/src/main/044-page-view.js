import "./043-page-view.js";
import { a as Drawer } from "../martial-arts/realm-window.js";
import {
  c as VALUE_747,
  d as VALUE_4013,
  e as VALUE_418,
  f as VALUE_422,
  g as VALUE_433,
  i as NUMBERS74,
  o as NUMBERS78,
} from "../martial-arts/meridian-packets.js";
import {
  a as LABELS74,
  v as LABELS81,
  w as getTextContent5,
  x as LABELS82,
  y as buildCWhite2,
  z as tip,
} from "../martial-arts/progress-labels.js";
import {
  a as a7n,
  b as a7o,
  c as getRoot2,
  d as a7q,
  e as buildText3,
  g as buildImg,
  j as buildLine,
  k as getClaim2,
  l as buildIbtn,
  m as getBar2,
  p as a7C,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS114, c as afC, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { t as kind5 } from "../core/core-packets.js";
import { L as VALUE_2212 } from "../ui-kit/art-loader.js";
import { s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { Effects, al } from "./005-effects.js";
import { oJ } from "./043-page-view.js";
var NUMBERS17 = [0, 1, 2, 3, 4];
var NUMBERS18 = [5, 6, 9, 7, 8];
var Wo = (al1) => LABELS74["Lianti_MaincharLiantiPanelMediator#" + al1];
var lJ = "\x0a";
var PageView2 = class {
  constructor(record) {
    this.cx = record;
    this.cfg = null;
    this.st = null;
    this.view = 0;
    this.magic = false;
    let root = (this.root = getRoot2("div", "mr-page mr-lianti hidden"));
    root.appendChild(buildImg("ui.duanzaoroushen.long.bg", 2, 2));
    this.dragon = buildImg("ui.duanzaoroushen.long", 55, 71);
    root.appendChild(this.dragon);
    this.realmBtns = oJ.map(([x, y], index) => {
      let al8 = a7q(
        buildIbtn({ button: "ui.duanzaoroushen.button." + "abcdefgh"[index] }, "", () =>
          this.setView(index + 1),
        ),
        x,
        y,
      );
      root.appendChild(al8);
      return al8;
    });
    let layerElement = a7q(getRoot2("div", "mr-layer"), 5, 210, 396, 157);
    this.head = buildText3(0, 0, "mr-c-blue20", "", 400);
    layerElement.appendChild(this.head);
    this.bars = new Array(10);
    this.barLabels = new Array(10);
    let buildCOrange = (item, index, al7, x) => {
      let text = (this.barLabels[item] = buildText3(
        al7,
        15 + 15 * index,
        "mr-c-orange",
        LABELS81[item],
      ));
      layerElement.appendChild(text);
      let bar = getBar2("ui.kungfu.exp.bg", 132, 123, 4, 3);
      a7q(bar.root, x, 17 + 15 * index);
      layerElement.appendChild(bar.root);
      this.bars[item] = bar;
    };
    NUMBERS17.forEach((item, index) => buildCOrange(item, index, 0, 62));
    NUMBERS18.forEach((item, index) => buildCOrange(item, index, 195, 265));
    layerElement.appendChild(buildLine(0, 94, 396));
    this.food = buildText3(0, 98, "mr-c-blue20 mr-wrap", "", 300);
    this.food.addEventListener("click", (event) => {
      let al6 = event.target && event.target.dataset ? event.target.dataset.go : "";
      if (al6 && !record.readOnly) {
        let [sceneId, x, y] = al6.split(",").map(Number);
        record.travel(sceneId, x, y);
      }
    });
    this.upBtn = a7q(
      getClaim2("secondButton", LABELS82.upgrade, () => this.openDrawer()),
      305,
      105,
    );
    buildTip3(this.upBtn, () => this.upTip());
    this.doneImg = buildImg("ui.char.attribute.accomplishment.complete", 335, 93);
    this.doneImg.style.width = "40px";
    this.doneImg.style.height = "37px";
    this.prev = a7q(
      buildIbtn({ skin: "previousButton" }, "", () => this.setView(this.viewRealm() - 1)),
      315,
      130,
    );
    this.next = a7q(
      buildIbtn({ skin: "nextButton" }, "", () => this.setView(this.viewRealm() + 1)),
      370,
      130,
    );
    this.pageNum = buildText3(335, 132, "mr-c-white mr-center", "", 34);
    layerElement.append(this.food, this.doneImg, this.upBtn, this.prev, this.next, this.pageNum);
    root.appendChild(layerElement);
    this.drawer = new Drawer({
      labels: {
        zhufu: LABELS82.zhufu,
        start: LABELS82.start,
        auto: LABELS82.auto,
        stop: LABELS82.stop,
        check: LABELS82.useMagic,
      },
      onStart: () => record.send.lianti(this.magic ? NUMBERS78.UpgradeMagic : NUMBERS78.Upgrade, 0),
      onCheck: (magic) => this.onCheckMagic(magic),
      notify: (al5, al6) => record.notify(al5, al6),
      autoText: { start: LABELS74["已开始自动提升"], stop: LABELS74["已停止自动提升"] },
      beforeAuto: () =>
        this.magic ? (record.notify(0, Wo("使用神奇菩提丹只能手动提升")), false) : true,
    });
    this.drawer.setTip(tip);
    root.appendChild(this.drawer.root);
  }
  setConfig(config) {
    this.cfg = config;
    this.render();
  }
  setState(state) {
    let al2 = this.st && state.realm !== this.st.realm;
    this.st = state;
    if (al2) {
      this.view = 0;
    }
    this.render();
  }
  onResult(al1) {
    if (al1.act === NUMBERS78.Upgrade || al1.act === NUMBERS78.UpgradeMagic) {
      if (al1.status === NUMBERS74.OK) {
        this.cx.notify(0, Wo("炼体提升成功"));
      } else {
        if (al1.status === NUMBERS74.Refused && this.drawer.auto) {
          this.cx.notify(0, Wo("您的包裹中没有足够突破道具已停止自动提升炼体"));
        }
      }
      this.drawer.afterResult(al1.status === NUMBERS74.Fail);
    }
  }
  bagCount(id) {
    let al2 = this.cx.bag ? this.cx.bag() : null;
    return al2 && al2.store ? al2.store.countOf(id) : -1;
  }
  onCheckMagic(magic) {
    this.magic = magic;
    if (magic) {
      this.cx.notify(VALUE_2212, Wo("您选择了使用神奇菩提丹"));
      if ((this.cfg ? this.bagCount(this.cfg.itemMagic) : -1) === 0) {
        this.magic = false;
        this.drawer.setChecked(false);
        this.cx.notify(VALUE_2212, Wo("您的背包中没有神奇菩提丹"));
      }
    }
    this.renderDrawer();
  }
  closePanels() {
    this.drawer.close();
  }
  viewRealm() {
    return this.view || (this.st ? this.st.realm : 1);
  }
  setView(view) {
    if (!(!this.cfg || this.cx.readOnly || view < 1 || view > this.cfg.top)) {
      this.view = view;
      this.drawer.close();
      this.render();
    }
  }
  openDrawer() {
    if (this.drawer.visible) {
      this.drawer.close();
    } else {
      this.drawer.open();
      this.renderDrawer();
    }
  }
  render() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2) {
      return;
    }
    let al3 = this.viewRealm(),
      level = cfg.levels[al3 - 1];
    if (!level) {
      return;
    }
    this.dragon.src = getSrc7(LABELS122.UI, "ui.duanzaoroushen.long", { frame: al2.realm });
    this.realmBtns.forEach((realmBtn, index) => {
      if (!realmBtn.dataset.tip) {
        realmBtn.dataset.tip = "1";
        buildTip3(realmBtn, () => this.realmTip(index + 1));
      }
      realmBtn.classList.toggle("mr-gray", index + 1 > al2.realm);
      realmBtn.style.pointerEvents = this.cx.readOnly ? "none" : "";
    });
    buildLine3(
      this.head,
      afD(
        afC(LABELS74["SmithingBody#肉身境界提升简介"], [
          LABELS114.ORANGE,
          LABELS114.BLUE,
          level.name,
          LABELS114.ORANGE,
        ]),
        LABELS114.BLUE20,
      ),
      0,
    );
    for (let index = 0; index < 10; index++) {
      let al8 = level.values[index],
        al9 = al3 < al2.realm ? al8 : al3 === al2.realm ? Math.min(al2.values[index], al8) : 0;
      this.bars[index].set(al9, al8, getTextContent5(index, al9, al8));
      a7C(this.bars[index].root, al8 <= 0);
      a7C(this.barLabels[index], al8 <= 0);
    }
    let al5 = al3 === al2.realm;
    this.renderFood(level);
    let chanLong =
      al3 < al2.realm ||
      (al5 &&
        al2.realm >= cfg.top &&
        level.values.every((item, index) => al2.values[index] >= item));
    a7C(this.doneImg, !chanLong);
    a7C(this.upBtn, chanLong);
    this.upBtn.disabled =
      !!this.cx.readOnly || !(al5 && al2.realm < cfg.top && al2.used >= level.foodCount);
    this.prev.disabled = !!this.cx.readOnly || al3 <= 1;
    this.next.disabled = !!this.cx.readOnly || al3 >= cfg.top;
    this.pageNum.textContent = al3 + "/" + cfg.top;
    if (this.drawer.visible) {
      if (this.upBtn.disabled) {
        this.drawer.close();
      } else {
        this.renderDrawer();
      }
    }
  }
  renderFood(level) {
    let al2 = "<u><font color='" + LABELS114.GREEN + "'>【" + level.foodName + "】</font></u>",
      al3 = "【" + level.foodMap + "】【" + level.foodMonster + "】",
      joined = afC(LABELS74["LiantiResManager#当前炼体境界描述"], [
        al2,
        al2,
        "<u><font color='" + LABELS114.GREEN + "\x27>" + al3 + "</font></u>",
        al2,
      ]);
    buildLine3(this.food, afD(joined, LABELS114.BLUE20), undefined, true);
    for (let al5 of a7n(this.food)) {
      if (al5.textContent === al3 && level.location) {
        al5.dataset.go = level.location;
        al5.style.cursor = "pointer";
      }
    }
  }
  realmTip(al1) {
    let cfg = this.cfg,
      al3 = this.st,
      level = cfg ? cfg.levels[al1 - 1] : null;
    if (!level || !al3) {
      return null;
    }
    let joined = afC(Wo("肉身境界"), [LABELS114.BLUE, level.name]);
    if (al1 < al3.realm) {
      joined += afC(Wo("铸造状态"), [LABELS114.GREEN]);
    } else {
      if (al1 === al3.realm) {
        joined += afC(Wo("铸造状态1"), [LABELS114.ORANGE]);
      } else {
        joined += afC(Wo("铸造状态2"), [LABELS114.RED]);
      }
    }
    joined += afC(Wo("境界描述"), [LABELS114.GREEN, level.desc]);
    let level2 = cfg.levels[al1];
    if (level2) {
      let item = cfg.items.get(level.itemId);
      joined += afC(Wo("境界提升"), [
        LABELS114.ORANGE,
        LABELS114.BLUE,
        item ? item.name : LABELS82.item,
        LABELS114.BLUE,
        level2.name,
      ]);
    }
    return a7o(joined, LABELS114.WHITE);
  }
  upTip() {
    let cfg = this.cfg;
    if (!cfg) {
      return null;
    }
    let al2 = this.viewRealm(),
      level = cfg.levels[al2 - 1],
      level2 = cfg.levels[al2];
    if (!level || !level2) {
      return null;
    }
    let item = cfg.items.get(level.itemId),
      text = afC(
        LABELS74["Lianti_MaincharLiantiPanelMediator#提升肉身境界以便能够获得更多的属性加成"],
        [item ? item.name : LABELS82.item, level2.name],
      ),
      list = [
        ["生命", 0],
        ["内力", 1],
        ["体力", 2],
        ["攻击", 3],
        ["防御", 4],
        ["暴击", 5],
        ["闪避", 6],
        ["抵抗暗器", 7],
        ["抵抗弓箭", 8],
      ];
    for (let [first, second] of list) {
      if (level2.values[second] > 0) {
        text += lJ + (LABELS74[first] + "\x20+" + level2.values[second]);
      }
    }
    return [{ text: text, color: LABELS114.WHITE }];
  }
  renderDrawer() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2) {
      return;
    }
    let level = cfg.levels[al2.realm - 1];
    if (!level) {
      return;
    }
    let al4 = al2.realm >= cfg.magicMinRealm;
    this.drawer.showCheck(al4);
    let magic = al4 && this.magic,
      itemMagic = magic ? cfg.itemMagic : level.itemId,
      itemCount = magic ? 1 : level.itemCount,
      item = cfg.items.get(itemMagic);
    this.drawer.setItem(item, item ? item.name : LABELS82.item);
    this.drawer.setZhufu(al2.lucky, cfg.luckyGoal);
    let al9 = this.cx.countItem(itemMagic);
    this.drawer.setNeed(
      buildCWhite2(
        item ? item.name : LABELS82.item,
        itemCount,
        al9 < 0 || al9 >= itemCount,
        level.prob,
      ),
    );
    this.drawer.setEnabled(al2.realm < cfg.top);
  }
};
var STAND4 = "stand";
var onLost4 = 30;
var cJ = -18;
var VALUE_50005 = 5000;
var VALUE_303 = 30;
var VALUE_602 = 60;
var dJ = -110;
var VALUE_0_082 = 0.08;
var VALUE_0_07 = 0.07;
var pJ = 1000 / 30;
var mJ = [0, 72, 144, 216, 288].map((item) => (item * Math.PI) / 180);
var NUMBERS19 = [0, 0, 144, 216, 288];
var VALUE_4005 = 400;
function b4(look) {
  for (let index = 0; index < look.length; index++) {
    let kind = look[index].kind;
    if (kind === VALUE_4013 || kind === VALUE_418 || kind === VALUE_422 || kind === VALUE_433) {
      return true;
    }
  }
  return false;
}
function wb(look, al2) {
  for (let index = 0; index < look.length; index++) {
    if (look[index].kind === al2) {
      return look[index].avatar;
    }
  }
  return 0;
}
function k4(al1) {
  let { scene, game, bus, socket } = al1;
  if (!scene || !al1.avatars) {
    return { orbCenter: () => null, tracked: new Map() };
  }
  let effects = new Effects(
      scene,
      al1.avatars,
      () => (game.jump && game.jump.trail ? game.jump.trail : null),
      al(game),
    ),
    map = new Map(),
    al8 = 0;
  function al9(record) {
    if (record.jmRes) {
      al1.avatars.release(record.jmRes);
      record.jmRes = null;
    }
    for (let orb of record.orbs) {
      if (orb.res) {
        al1.avatars.release(orb.res);
      }
    }
    record.orbs.length = 0;
  }
  function ala(char, nowMs) {
    let alh = char.kind === kind5 && b4(char.look),
      record = map.get(char.id);
    if (!alh) {
      if (record) {
        al9(record);
        map.delete(char.id);
      }
      return;
    }
    if (!record) {
      record = { jm: 0, jmRes: null, jmAt: 0, orbs: [] };
      map.set(char.id, record);
    }
    let alj = wb(char.look, VALUE_4013);
    if (alj !== record.jm) {
      if (record.jmRes) {
        al1.avatars.release(record.jmRes);
      }
      record.jm = alj;
      record.jmRes = alj > 0 ? al1.avatars.acquire("effect", "eid" + alj, onLost4) : null;
      record.jmAt = 0;
    }
    let alk = [wb(char.look, VALUE_418), wb(char.look, VALUE_422), wb(char.look, VALUE_433)].filter(
        (item) => item > 0,
      ),
      all = false;
    for (let index = 0; index < Math.max(alk.length, record.orbs.length); index++) {
      let orb = record.orbs[index],
        avatar = alk[index] || 0;
      if (!(orb && orb.avatar === avatar)) {
        if (orb && orb.res) {
          al1.avatars.release(orb.res);
        }
        if (avatar > 0) {
          record.orbs[index] = {
            avatar: avatar,
            res: al1.avatars.acquire("effect", "eid" + avatar, onLost4),
            an: mJ[index] || 0,
            x: 0,
            y: 0,
            init: false,
            fr: null,
          };
          all = all || index === 1;
        } else {
          record.orbs[index] = null;
        }
      }
    }
    record.orbs = record.orbs.filter(Boolean);
    if (all) {
      record.orbs.forEach((orb, index) => {
        if (index !== 1) {
          orb.an = NUMBERS19[index];
          orb.init = false;
        }
      });
    }
    if (record.jm === 0 && record.orbs.length === 0) {
      map.delete(char.id);
    }
  }
  bus.on("entity:look", ({ id }) => {
    let char = scene.chars.get(id);
    if (char) {
      ala(char, game.nowMs);
    }
  });
  bus.on("scene:loading", ({ progress }) => {
    if (progress < 0.1) {
      for (let record of map.values()) {
        al9(record);
      }
      map.clear();
      effects.clear();
    }
  });
  function alb(char) {
    return char.py - (char.lift || 0) + (char.onMount && !char.dead ? cJ : 0);
  }
  scene.hooks.update.push(function (nowMs, alg) {
    if (nowMs >= al8) {
      al8 = nowMs + VALUE_4005;
      for (let [first, second] of map) {
        if (!scene.chars.get(first)) {
          al9(second);
          map.delete(first);
        }
      }
      let list = scene.list;
      for (let index = 0; index < list.length; index++) {
        let char = list[index];
        if (char.kind === kind5 && (map.has(char.id) || b4(char.look))) {
          ala(char, nowMs);
        }
      }
    }
    effects.update(nowMs, alg);
    if (map.size === 0) {
      return;
    }
    let alh = Math.min((alg * 1000) / pJ, 30),
      ali = Math.pow(1 - VALUE_0_082, alh);
    for (let [first, second] of map) {
      if (second.orbs.length === 0) {
        continue;
      }
      let char = scene.chars.get(first);
      if (!char) {
        continue;
      }
      let y = alb(char);
      for (let orb of second.orbs) {
        if (!orb.init) {
          orb.init = true;
          orb.x = char.px;
          orb.y = y;
          continue;
        }
        let alu = char.px + (char.dir <= 3 ? VALUE_602 : -VALUE_602),
          alv = y + dJ;
        alu += VALUE_303 * Math.cos(orb.an);
        alv += VALUE_303 * Math.sin(orb.an);
        orb.an += VALUE_0_07 * alh;
        orb.x = alu + (orb.x - alu) * ali;
        orb.y = alv + (orb.y - alv) * ali;
      }
    }
  });
  scene.hooks.drawOver.push(function (alf, jmAt) {
    if (map.size > 0) {
      let hideMask = scene.hideMask;
      for (let [first, second] of map) {
        let char = scene.chars.get(first);
        if (!(!char || (hideMask !== null && (hideMask(char) & 1) !== 0))) {
          alc(alf, char, second, jmAt);
          for (let orb of second.orbs) {
            ald(alf, char, orb, jmAt);
          }
        }
      }
    }
    effects.draw(alf);
  });
  function alc(alf, char, second, jmAt) {
    let jmRes = second.jmRes;
    if (!jmRes || !jmRes.ready) {
      return;
    }
    let alk = jmRes.status(STAND4);
    if (!alk || alk.frames <= 0) {
      return;
    }
    if (second.jmAt === 0) {
      second.jmAt = jmAt;
    }
    let all = alk.frames * Math.max(alk.time, 16),
      alm = (jmAt - second.jmAt) % (all + VALUE_50005);
    if (alm >= all) {
      return;
    }
    let aln = jmRes.frame(STAND4, 0, Math.floor(alm / Math.max(alk.time, 16)));
    if (aln && aln.tex) {
      alf.draw(
        aln.tex,
        aln.sx,
        aln.sy,
        aln.w,
        aln.h,
        Math.round(char.px) - aln.tx,
        Math.round(alb(char)) - aln.ty,
        aln.w,
        aln.h,
        char.alpha,
        false,
        0,
        16777215,
      );
    }
  }
  function ald(alf, char, orb, jmAt) {
    let res = orb.res;
    if (!res || !res.ready || !orb.init) {
      orb.fr = null;
      return;
    }
    let alk = res.status(STAND4);
    if (!alk || alk.frames <= 0) {
      orb.fr = null;
      return;
    }
    let all = res.frame(STAND4, 0, Math.floor(jmAt / Math.max(alk.time, 16)) % alk.frames);
    orb.fr = all;
    if (all && all.tex) {
      alf.draw(
        all.tex,
        all.sx,
        all.sy,
        all.w,
        all.h,
        Math.round(orb.x) - all.tx,
        Math.round(orb.y) - all.ty,
        all.w,
        all.h,
        char.alpha,
        false,
        0,
        16777215,
      );
    }
  }
  function orbCenter(char) {
    let alg = map.get(char.id);
    if (!alg) {
      return null;
    }
    let alh = 0,
      ali = 0,
      alj = 0;
    for (let orb of alg.orbs.slice(0, 2)) {
      let all = orb.fr;
      if (!(!all || !orb.init)) {
        ali += orb.x - all.tx + all.w / 2;
        alj += orb.y - all.ty + all.h / 2;
        alh++;
      }
    }
    return alh > 0 ? { x: ali / alh, y: alj / alh } : null;
  }
  socket.on(VALUE_747, (reader) => {
    let alg = reader.u32();
    reader.i32();
    let text = reader.str(),
      ali = reader.i32(),
      alj = reader.i32(),
      list = [];
    for (let alq = reader.u8(); alq > 0 && !reader.bad; alq--) {
      list.push(reader.u32());
    }
    let char = scene.chars.get(alg);
    if (reader.bad || !char) {
      return;
    }
    let nowMs = game.nowMs;
    if (text) {
      scene.float(char, text, "lookBow", nowMs);
    }
    let aln = orbCenter(char);
    if (!aln) {
      return;
    }
    let alo = aln.x - char.px,
      alp = aln.y - (char.py - (char.lift || 0));
    if (ali > 0) {
      effects.attach("eid" + ali, char, nowMs, alo, alp);
    }
    if (alj > 0) {
      for (let alr of list) {
        let char2 = scene.chars.get(alr);
        if (char2) {
          effects.fly("eid" + alj, char, char2, "", alo, alp);
        }
      }
    }
  });
  return { orbCenter: orbCenter, tracked: map };
}
export { PageView2, k4 };
