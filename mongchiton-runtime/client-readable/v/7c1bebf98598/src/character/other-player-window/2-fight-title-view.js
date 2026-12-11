import "./1-build-team-win.js";
import {
  e as LABELS5,
  g as buildRich,
  i as e,
  j as f,
  k as buildSlot,
  m as getOtherButton,
} from "../../social/wedding-kit.js";
import { a as Tip, f as VALUE_16 } from "../../ui-kit/hover-tip.js";
import { a as Flag, b as VALUE_60, c as Other } from "../other-attributes.js";
import {
  a as getImage,
  c as getOkBtn,
  e as buildOff,
  g as buildAlert,
} from "../../social/team-window-frame.js";
import {
  a as type,
  b as type2,
  c as type3,
  d as type4,
  e as type5,
  f as CbarView,
} from "../../ui-kit/stat-bar.js";
import { a as S } from "../../items/worn-equipment.js";
import { a as Figure } from "../../rendering/avatar-figure.js";
import { d as Star } from "../attribute-details.js";
import { a as LABELS8 } from "../../ui-kit/shared-labels.js";
import { a as LABELS9, c as Z, e as a0, f as buildLine } from "../../ui-kit/text-format.js";
import { k as buildSlot2, l as buildFilled, m as buildLv } from "../../items/item-descriptions.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
var VALUE_120 = 120;
var LABELS4 = ["无", "少林派", "全真教", "古墓派", "桃花岛", "白驼山", "明教"];
function nn(item) {
  return item > 99999999 ? Math.trunc(item / 100000000) + "TT" : String(Math.trunc(item));
}
function buildTf(page, ab, ac, second) {
  let otherButton = getOtherButton(getImage("div", "cp-tf " + ab), ac, second);
  page.append(otherButton);
  return otherButton;
}
var FightTitleView = class {
  constructor(pane, env) {
    this.pane = pane;
    this.env = env;
    this.tip = new Tip(env.ui);
    this.worn = new Map();
    let ac = env.t;
    this.flag = new Flag(pane);
    this.figure = new Figure();
    pane.append(this.figure.node);
    pane.append(getOtherButton(getImage("div", "cp-fight-title"), 233, 58));
    this.buildHeader(pane, ac);
    this.buildEquip(pane);
    this.buildBars(pane, ac);
    this.buildCombat(pane);
    this.buildProgress(pane, ac);
    this.buildPoints(pane);
    this.star = new Star(env.ui);
    this.star.node.classList.add("cp-star");
    getOtherButton(this.star.node, 137, 70);
    pane.append(this.star.node);
    this.other = new Other(pane, this.tip, { onShop: () => env.onShop() });
    this.otherButton = getOtherButton(
      this.other.makeButton(
        "wd-sp-other-btn",
        () => VALUE_60,
        (ad) => env.onNotice && env.onNotice(ad),
      ),
      305,
      58,
    );
    pane.append(this.otherButton);
    this.other.root.querySelector(".cp-other-detail").remove();
    getOtherButton(this.other.clip, 384, 3);
    this.clear();
  }
  buildHeader(page, ab) {
    let ac = a0(ab("MyConsort#配偶详细标题"), LABELS9.BLUE20).lines.map((line) =>
        line
          .map((item) => item.t)
          .join("")
          .split(/\s{2,}/)
          .map((item) => item.trim())
          .filter(Boolean),
      ),
      headElement = buildTf(page, "lk-head wd-sp-head", 3, 4),
      buildHl = (an, ao) => getImage("span", "lk-hl " + ao, an || ""),
      buildHv = (an) => getImage("span", "lk-hv " + an),
      buildHrow = (first) => {
        let image = getImage("div", "lk-hrow"),
          image2 = getImage("div", "lk-hab"),
          image3 = getImage("div", "lk-hc lk-hc-a"),
          image4 = getImage("div", "lk-hc lk-hc-b"),
          list = [buildHv("lk-hv1"), buildHv("lk-hv2"), buildHv("lk-hv3")];
        image3.append(buildHl(first[0], "lk-hl1"), list[0], buildHl(first[1], "lk-hl2"));
        image4.append(list[1], buildHl(first[2], "lk-hl3"));
        image2.append(image3, image4);
        image.append(image2, list[2]);
        headElement.append(image);
        return list;
      },
      [first, second, third] = [ac[0] || [], ac[1] || [], ac[2] || []];
    [this.nameValue, this.levelValue, this.partyValue] = buildHrow(first);
    [this.guildValue, this.spouseValue, this.achieveValue] = buildHrow(second);
    this.nameValue.classList.add("cp-name");
    let image = getImage("div", "lk-hrow lk-hrow-bar"),
      buildHbar = (expBar) => {
        let image = getImage("div", "lk-hbar");
        image.append(getImage("div", "cp-bar-bg"), expBar.root);
        return image;
      };
    this.expBar = new CbarView(type5, 99, 5, {
      percent: true,
      curTip: ab("MyConsort#当前经验"),
      maxTip: ab("MyConsort#本级经验"),
      tip: Z(ab("MyConsort#经验获得途径"), [LABELS9.YELLOW, LABELS9.GREEN]),
    });
    this.qiBar = new CbarView(type5, 99, 5, {
      percent: true,
      curTip: ab("MyConsort#当前真气"),
      maxTip: ab("MyConsort#修炼上限"),
      tip: Z(LABELS8["Attribute#真气获得途径"], [LABELS9.YELLOW, LABELS9.GREEN]),
    });
    this.tip.attach(this.expBar.root, "bar", () => this.expBar.tipText());
    this.tip.attach(this.qiBar.root, "bar", () => this.qiBar.tipText());
    image.append(
      buildHl(third[0], "lk-hl1 lk-hc-exp"),
      buildHbar(this.expBar),
      buildHl(third[1], "lk-hl3 lk-hc-qi"),
      buildHbar(this.qiBar),
    );
    headElement.append(image);
  }
  buildEquip(pane) {
    let otherButton = getOtherButton(getImage("div", "wd-sp-equip"), 4, 62);
    this.slotViews = new Map();
    for (let key of Object.keys(S)) {
      let slot = Number(key),
        slot2 = buildSlot2("it-eslot wd-sp-eslot");
      slot2.slot = slot;
      getOtherButton(slot2.root, S[slot][0], S[slot][1]);
      this.bindTip(slot2);
      otherButton.append(slot2.root);
      this.slotViews.set(slot, slot2);
    }
    pane.append(otherButton);
    let slot = buildSlot2("it-eslot wd-sp-eslot wd-sp-jade");
    slot.slot = VALUE_16;
    getOtherButton(slot.root, 125, 267);
    this.bindTip(slot);
    pane.append(slot.root);
    this.slotViews.set(VALUE_16, slot);
  }
  bindTip(aa) {
    let root = aa.root;
    root.addEventListener("pointerenter", (event) => {
      let ad = this.env.items(),
        af = this.worn.get(aa.slot);
      if (ad && af) {
        ad.tooltip.show(
          af.id,
          () => ad.describe(this.worn.get(aa.slot) || af, "other", this.info ? this.info.name : ""),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      }
    });
    root.addEventListener("pointermove", (event) => {
      let ad = this.env.items();
      if (ad) {
        ad.tooltip.move(event.clientX, event.clientY);
      }
    });
    root.addEventListener("pointerleave", () => {
      let ac = this.env.items();
      if (ac && ac.tooltip.anchor === root) {
        ac.tooltip.hide();
      }
    });
    root.addEventListener("dragstart", (event) => event.preventDefault());
  }
  buildBars(page, ab) {
    let otherButton = getOtherButton(getImage("div", "cp-bars wd-sp-bars"), 40, 315);
    for (let index = 0; index < 3; index++) {
      otherButton.append(getImage("div", "cp-bar-bg cp-bar-bg-wide cp-bar-bg" + index));
    }
    this.hpBar = new CbarView(type, 156, 7);
    this.mpBar = new CbarView(type2, 156, 7);
    this.ppBar = new CbarView(type4, 156, 7);
    [this.hpBar, this.mpBar, this.ppBar].forEach((item, index) => {
      getOtherButton(item.root, 6, 3 + 15 * index);
      otherButton.append(item.root);
    });
    buildLine(
      buildTf(otherButton, "cp-hp-title", -30, -5),
      a0(ab("MyConsort#生命"), LABELS9.BLUE20),
    );
    page.append(otherButton);
  }
  buildCombat(page) {
    let joined =
      "<textformat leading='5'>" +
      ["攻　　击", "防　　御", "暴　　击", "闪　　避"].map((item) => LABELS8[item]).join("<br>") +
      "<br><font color='" +
      LABELS9.GREEN +
      "\x27>" +
      LABELS8["攻击速度"] +
      "<br>" +
      LABELS8["移动速度"] +
      "</font></textformat>";
    buildLine(buildTf(page, "wd-sp-skill-title", 239, 79), a0(joined, LABELS9.ORANGE));
    this.skillValue = buildTf(page, "cp-skill-value wd-sp-skill-value", 309, 79);
  }
  buildProgress(pane, ab) {
    buildLine(
      buildTf(pane, "wd-sp-progress", 213, 223),
      a0(ab("MyConsort#武功境界"), LABELS9.ORANGE),
    );
    this.kungfuBar = new CbarView(type5, 99, 5);
    this.meridianBar = new CbarView(type5, 99, 5);
    this.achieveBar = new CbarView(type5, 99, 5);
    [
      [this.kungfuBar, 227],
      [this.meridianBar, 249],
      [this.achieveBar, 271],
    ].forEach(([first, second]) => {
      getOtherButton(first.root, 273, second);
      pane.append(first.root);
    });
  }
  buildPoints(page) {
    let ab = (ac, ad) =>
      "<textformat leading='7'>" + LABELS8[ac] + "<br>" + LABELS8[ad] + "<br></textformat>";
    buildLine(buildTf(page, "wd-sp-point", 216, 315), a0(ab("进攻型", "防御型"), LABELS9.ORANGE));
    buildLine(buildTf(page, "wd-sp-point", 306, 315), a0(ab("轻身型", "健体型"), LABELS9.ORANGE));
    this.point1 = buildTf(page, "wd-sp-point-value", 261, 315);
    this.point2 = buildTf(page, "wd-sp-point-value", 351, 315);
  }
  clear() {
    this.info = null;
    this.worn.clear();
    for (let aa of [
      this.nameValue,
      this.guildValue,
      this.levelValue,
      this.spouseValue,
      this.partyValue,
      this.achieveValue,
      this.skillValue,
      this.point1,
      this.point2,
    ]) {
      aa.textContent = "";
    }
    for (let ab of [
      this.expBar,
      this.qiBar,
      this.hpBar,
      this.mpBar,
      this.ppBar,
      this.kungfuBar,
      this.meridianBar,
      this.achieveBar,
    ]) {
      ab.setValue(0, 0);
    }
    this.expBar.setType(type5);
    this.figure.clear();
    this.flag.set(0);
    this.star.set([]);
    this.renderEquip();
    this.other.hideNow();
    this.other.setDetail([]);
    this.other.setValues(0);
    this.other.setFight([0, 0, 0, 0, 0, 0, 0, 0]);
  }
  setInfo(info, points) {
    this.info = info;
    this.worn.clear();
    for (let item of info.items) {
      this.worn.set(item.slot, item);
    }
    this.nameValue.textContent = info.name;
    this.guildValue.textContent = info.guild;
    this.levelValue.textContent = String(info.level);
    this.spouseValue.textContent = info.spouse;
    this.partyValue.textContent = LABELS8[LABELS4[info.party]] || "";
    this.achieveValue.textContent = String(info.achieve);
    this.flag.set(info.flag);
    if (info.level >= VALUE_120) {
      this.expBar.setType(type3);
      this.expBar.setValue(0, 0);
    } else {
      this.expBar.setType(type5);
      this.expBar.setValue(info.exp, info.expNeed);
    }
    this.qiBar.setValue(info.qi, info.qiMax);
    this.hpBar.setValue(Math.floor(info.hp), Math.floor(info.maxHp));
    this.mpBar.setValue(Math.floor(info.mp), Math.floor(info.mpMax));
    this.ppBar.setValue(Math.floor(info.pp), Math.floor(info.ppMax));
    let list = [info.atk, info.def, info.crit, info.dodge, info.attackSpeed, info.moveSpeed];
    buildLine(this.skillValue, {
      lines: list.map((item, index) => [
        { t: nn(item), c: index >= 4 ? LABELS9.GREEN : LABELS9.WHITE },
      ]),
      leading: 5,
    });
    this.kungfuBar.setValue(info.kungfu, info.kungfuMax);
    this.meridianBar.setValue(info.meridian, info.meridianMax);
    this.achieveBar.setValue(info.achieve, info.achieveMax);
    this.setPoints(points);
    this.other.setValues(info.prestige);
    this.star.set(info.sets || []);
    this.renderEquip();
    this.figure.set("mid" + info.body, info.look);
  }
  setPoints(points) {
    let points2 = Array.isArray(points) ? points : [],
      ac = (ad, af) =>
        points2.length >= 4
          ? a0("<textformat leading='7'>" + ad + "<br>" + af + "<br></textformat>")
          : { lines: [], leading: 7 };
    buildLine(this.point1, ac(Math.trunc(points2[0]), Math.trunc(points2[1])));
    buildLine(this.point2, ac(Math.trunc(points2[2]), Math.trunc(points2[3])));
  }
  setFight(fight) {
    this.other.setFight(fight);
  }
  setDetail(detail) {
    this.other.setDetail(detail);
  }
  renderEquip() {
    let aa = this.env.items();
    for (let [first, view] of this.slotViews) {
      let item = this.worn.get(first) || null,
        def = item && aa ? aa.def(item.id) : undefined;
      buildFilled(view, def, item, { mark: false, broken: first !== VALUE_16 });
      buildLv(view, item);
      view.root.draggable = false;
      if (first === VALUE_16) {
        view.root.classList.toggle("hidden", !item);
      }
    }
  }
  hide() {
    this.tip.hide();
    this.other.hideNow();
  }
};
function Be(ctx, api, skill) {
  let skills = ctx.game.skills;
  if (skills && typeof skills.useSongPhi == "function") {
    skills.useSongPhi(skill);
  } else {
    api.send(897, (writer) => writer.i32(skill));
  }
}
var WUGONG_TYPE_5 = 5;
var WUGONG_TYPE_6 = 6;
var NUMBERS = [0, 63, 103];
function pn(aa) {
  let date = new Date(aa),
    ac = date.getMinutes() < 10 ? "0" + date.getMinutes() : String(date.getMinutes());
  return (
    date.getDate() +
    "-" +
    (date.getMonth() + 1) +
    "-" +
    date.getFullYear() +
    "\x20\x20" +
    date.getHours() +
    ":" +
    ac
  );
}
var mn = "❤";
function buildItem(rich) {
  let ab = null;
  for (let ac of [...rich.children]) {
    let textContent = ac.textContent || "";
    if (ab !== null && !textContent.trimStart().startsWith(mn)) {
      ab.textContent = ab.textContent.trimEnd() + "\x20" + textContent.trim();
      ac.remove();
    } else {
      ab = ac;
      ac.classList.add("wd-item");
    }
  }
  return rich;
}
function buildConsort(ctx, api, panels, ad) {
  let af = api.t;
  ad.classList.add("wd-consort");
  let parent = getImage("div", "wd-pane wd-pane-single"),
    viewport = getOtherButton(getImage("div", "wd-single-view"), 0, 20),
    content = getImage("div", "wd-single-inner");
  content.append(
    buildRich(
      af("MyConsort#选择一个您心仪的另一半"),
      [
        LABELS5.purple,
        LABELS5.purple,
        LABELS5.purple,
        LABELS5.purple,
        LABELS5.purple,
        LABELS5.orange,
        LABELS5.orange,
      ],
      LABELS5.white,
    ),
    buildItem(
      buildRich(
        af("MyConsort#和合双修"),
        [
          LABELS5.green,
          LABELS5.green,
          LABELS5.green,
          LABELS5.green,
          LABELS5.orange,
          LABELS5.orange,
          LABELS5.orange,
          LABELS5.orange,
          LABELS5.orange,
          LABELS5.blue,
          LABELS5.blue,
          LABELS5.blue,
        ],
        LABELS5.white,
      ),
    ),
  );
  viewport.append(content);
  parent.append(viewport);
  let scroll = new Scroll({
    parent: parent,
    viewport: viewport,
    content: content,
    x: 366,
    y: 20,
    height: 338,
  });
  function ak() {
    scroll.update(content.offsetHeight || 0, true);
  }
  let image = getImage("div", "wd-pane wd-pane-detail"),
    sheet = new FightTitleView(image, {
      t: af,
      ui: ctx.ui,
      items: () => ctx.game.items || null,
      onNotice: (text) => ctx.bus.emit("notice", { type: 1, text: text }),
      onShop: () => {
        let record = { sale: 1, handled: false };
        ctx.bus.emit("prestige:open", record);
      },
    }),
    id = 0;
  ctx.bus.on("attr:fight", ({ id: id2, values }) => {
    if (id > 0 && id2 === id && Array.isArray(values)) {
      sheet.setFight(values);
    }
  });
  ctx.bus.on("look:detail", ({ id: id2, lines }) => {
    if (id > 0 && id2 === id) {
      sheet.setDetail(lines);
    }
  });
  let image2 = getImage("div", "wd-pane wd-pane-side"),
    otherButton = getOtherButton(getImage("div", "wd-skills"), 7, 26),
    otherButton2 = getOtherButton(
      getOkBtn("tm-small", "smallButton", af("MyConsort#新增轻语"), () => {
        api.send(891, (writer) => writer.u8(0));
      }),
      115,
      70,
    ),
    otherButton3 = getOtherButton(getImage("div", "wd-whispers"), 5, 95),
    otherButton4 = getOtherButton(getImage("div", "wd-jade-fun"), 19, 243),
    otherButton5 = getOtherButton(
      getOkBtn("tm-btn wd-w70", "secondButton", af("MyConsort#更换玉佩"), () => panels.swap.show()),
      10,
      290,
    ),
    otherButton6 = getOtherButton(
      getOkBtn("tm-btn wd-w75", "secondButton", af("MyConsort#一纸休书"), () =>
        panels.divorce.open(),
      ),
      90,
      290,
    ),
    otherButton7 = getOtherButton(
      getOkBtn("tm-btn", "secondButton", af("#TA的资料"), () => {
        let spouse = api.state.info && api.state.info.spouse;
        if (spouse && ctx.game.look) {
          ctx.game.look.open(spouse.id);
        }
      }),
      10,
      313,
    ),
    otherButton8 = getOtherButton(
      getOkBtn("tm-btn", "secondButton", af("MyConsort#举办婚宴"), () =>
        ctx.bus.emit("feast:open"),
      ),
      90,
      313,
    ),
    otherButton9 = getOtherButton(
      getOkBtn("tm-btn", "secondButton", af("MyConsort#TA的武功"), () => {}),
      10,
      336,
    );
  image2.append(
    otherButton,
    otherButton2,
    otherButton3,
    otherButton4,
    otherButton5,
    otherButton6,
    otherButton7,
    otherButton8,
    otherButton9,
  );
  ad.append(image, parent, image2, sheet.other.clip);
  let now = 0;
  function request() {
    let now2 = Date.now();
    if (now2 - now >= 350) {
      now = now2;
      api.send(889);
    }
  }
  function aA(node, skill) {
    let skillBar = ctx.game.skillBar;
    if (!(!skillBar || typeof skillBar.beginDrag != "function")) {
      node.draggable = true;
      node.addEventListener("dragstart", (event) => skillBar.beginDrag(event, skill));
      node.addEventListener("dragend", () => skillBar.endDrag && skillBar.endDrag());
    }
  }
  function buildUsable() {
    otherButton.textContent = "";
    api.state.self.skills
      .filter((skill) => {
        let aH = api.skill(skill);
        return !aH || aH.wugongType === WUGONG_TYPE_5;
      })
      .forEach((skill, index) => {
        let item = api.skill(skill),
          node = buildSlot(item, false);
        node.style.left = index * 40 + "px";
        node.style.top = "0px";
        if (item && item.useway === 1 && item.wugongType === 6) {
          node.classList.add("is-usable");
          node.addEventListener("dblclick", () => Be(ctx, api, skill));
          aA(node, skill);
        } else {
          if (ctx.game.coupleSkill && ctx.game.coupleSkill.has(skill)) {
            node.classList.add("is-usable");
            node.addEventListener("dblclick", () => ctx.game.coupleSkill.cast(skill));
            aA(node, skill);
          }
        }
        otherButton.append(node);
      });
  }
  function buildUsable2(aG) {
    otherButton4.textContent = "";
    if (!aG) {
      return;
    }
    let aH = api.state.self;
    e([aH.jade]);
    let list = [{ node: buildSlot(api.item(aH.jade), true, f(aH)) }];
    for (let skill of [...aH.skills].sort((left, right) => right - left)) {
      let item = api.skill(skill);
      if (item && item.wugongType === WUGONG_TYPE_6 && list.length < NUMBERS.length) {
        let node = buildSlot(item, false);
        if (item.useway === 1) {
          node.classList.add("is-usable");
          node.addEventListener("dblclick", () => Be(ctx, api, skill));
          aA(node, skill);
        }
        list.push({ node: node });
      }
    }
    list.forEach(({ node }, index) => {
      node.style.left = NUMBERS[index] + "px";
      otherButton4.append(node);
    });
  }
  function onInfo() {
    let info = api.state.info,
      spouse = info && info.tag === 2 ? info.spouse : null;
    if (!spouse) {
      id = 0;
      sheet.clear();
      return;
    }
    if (id !== spouse.id) {
      sheet.clear();
    }
    id = spouse.id;
    sheet.setPoints(spouse.points);
    if (ctx.game.look && ctx.game.look.fetch) {
      ctx.game.look.fetch(spouse.id, (aI) => {
        let info = api.state.info;
        if (id === aI.id && info && info.spouse && info.spouse.id === aI.id) {
          sheet.setInfo(aI, info.spouse.points);
        }
      });
    }
  }
  function renderWhispers() {
    otherButton3.textContent = "";
    for (let whisper of api.state.whispers) {
      let image = getImage("div", "wd-whisper"),
        aI =
          whisper.who === 1
            ? af("XinzengqingyuListRender#您说")
            : af("XinzengqingyuListRender#TA说");
      image.append(
        getImage(
          "div",
          "wd-whisper-head " + (whisper.who === 1 ? LABELS5.green : LABELS5.yellow),
          aI + "\x20" + pn(whisper.at),
        ),
        getImage("div", "wd-whisper-text wd-c-white", whisper.text),
      );
      let aJ = (event) => {
        event.preventDefault();
        buildAlert(
          ctx.ui,
          [
            buildRich(af("WeddingTeam_Mediator#您希望删除轻语"), [LABELS5.red]).textContent,
            whisper.text.slice(0, 30),
          ],
          [
            {
              label: af("#确定"),
              run: () => api.send(891, (writer) => writer.u8(2).i32(whisper.id)),
            },
            { label: af("#取消"), run: () => {} },
          ],
        );
      };
      image.addEventListener("click", aJ);
      image.addEventListener("contextmenu", aJ);
      otherButton3.append(image);
    }
    otherButton3.scrollTop = otherButton3.scrollHeight;
  }
  function render() {
    let aG = api.state.self,
      info = api.state.info,
      aI = aG.spouseId !== 0,
      spouse = aI && info && info.tag === 2 && info.spouse;
    parent.classList.toggle("hidden", aI);
    if (!aI) {
      ak();
    }
    image.classList.toggle("hidden", !aI);
    if (!aI) {
      sheet.hide();
    }
    for (let okBtn of [otherButton2, otherButton5, otherButton6]) {
      buildOff(okBtn, aI);
    }
    buildOff(otherButton7, !!spouse && !!ctx.game.look);
    buildOff(otherButton9, false);
    buildOff(otherButton8, aI && !!ctx.game.feast);
    buildUsable2(aI);
    buildUsable();
    renderWhispers();
  }
  return {
    request: request,
    render: render,
    renderWhispers: renderWhispers,
    onInfo: onInfo,
    sheet: sheet,
  };
}
export { buildConsort, buildItem, pn };
