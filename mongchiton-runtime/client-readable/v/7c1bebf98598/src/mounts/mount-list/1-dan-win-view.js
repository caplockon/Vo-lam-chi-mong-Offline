import {
  Oa as i,
  Pa as Gear,
  Qa as q,
  Sa as buildRepeat,
  Xa as u,
  ea as KIND_1,
  fa as KIND_2,
  ha as radio,
  ia as VALUE_22,
  ja as VALUE_32,
  ka as VALUE_42,
  pa as PACKET,
} from "../mount-window.js";
import { a as WindowView } from "../../items/bag-window.js";
import {
  a as LABELS5,
  d as a4,
  e as getTextContent,
  f as a6,
  h as buildU,
  i as buildT,
  n as buildArt,
  o as BarView,
  s as buildSkill,
  t as buildSkillsMore,
  v as ag,
  x as buildRow,
  y as RadioView,
} from "../../ui-kit/progress-bar.js";
import { b as buildFit } from "../../ui-kit/text-fit.js";
import { a as ak, b as al } from "../../ui-kit/item-icon.js";
import { a as am } from "../../ui-kit/art-button.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../core/environment.js";
var VALUE_423 = 423;
var VALUE_20 = 20;
var VALUE_63 = 63;
var NUMBERS = [200612, 200613];
var DanWinView = class extends WindowView {
  constructor(av, deps, ax) {
    super(av, {
      className: "zq-dan-win " + ax.cls,
      title: ax.title,
      skin: "panel",
      onClose: () => this.closed(),
    });
    this.deps = deps;
    this.kind = ax.kind;
    this.afterClose = ax.onClose || null;
    this.selected = 0;
    this.data = null;
    this.avatarSeq = 0;
    this.avatarBox = { cx: 296, cy: ax.avatarCy, boxW: 148, boxH: 84 };
    let danElement = ak("div", "zq-dan");
    this.pane = danElement;
    danElement.appendChild(buildArt(ax.bg, 10, 22));
    this.avatar = ak("div", "zq-avatar");
    danElement.appendChild(this.avatar);
    this.count = buildT("zq-white", 50, 28);
    this.listView = a6(ak("div", "zq-dan-list"), 15, 50, 142, 112);
    this.listBody = ak("div", "zq-dan-list-body");
    this.listView.appendChild(this.listBody);
    danElement.append(this.count, this.listView);
    this.scroll = new Scroll({
      parent: danElement,
      viewport: this.listView,
      content: this.listBody,
      x: 158,
      y: 50,
      height: 112,
    });
    this.gear = new Gear({ layout: i, items: deps.items });
    danElement.appendChild(a6(this.gear.root, 185, 45));
    this.dream = ak("div", "zq-dream");
    this.dreamFill = ak("div", "zq-dream-fill");
    this.dream.appendChild(this.dreamFill);
    deps.tip.attach(this.dream, () => u(this.data));
    danElement.appendChild(this.dream);
    danElement.append(
      buildT("zq-blue50", 198, 152, getTextContent("#名称")),
      buildT("zq-blue50", 338, 152, getTextContent("#等级")),
    );
    this.rideName = buildT("zq-white", 230, 152);
    this.rideName.style.width = "108px";
    this.level = buildT("zq-white", 368, 152);
    danElement.append(this.rideName, this.level);
    this.body.appendChild(danElement);
    this.setDream(1);
  }
  label(av, second, y, textContent) {
    let az = buildT(av, second, y, textContent);
    this.pane.appendChild(az);
    return az;
  }
  closed() {
    this.deps.tip.hide();
    this.gear.hideTip();
    if (this.afterClose) {
      this.afterClose();
    }
  }
  setDream(dream) {
    this.dreamFill.style.width = (66 * Math.min(Math.max(dream, 0), 100)) / 100 + "px";
  }
  countText(av) {
    return av;
  }
  defaultPick(list) {
    return list.length > 0 ? list[0].id : 0;
  }
  show() {
    let flag = !this.visible;
    this.open();
    if (flag) {
      this.selected = 0;
      this.added();
    }
  }
  added() {
    this.loadList();
  }
  loadList() {
    let { list, maxSlot } = this.deps.mounts();
    this.reset();
    this.count.textContent = this.countText(list.length + "/" + maxSlot);
    let ax = this.defaultPick(list);
    this.selected = 0;
    this.renderList();
    this.scroll.update(list.length * VALUE_20);
    if (ax > 0) {
      this.pick(ax, false);
    }
  }
  renderList() {
    let { list, rideId } = this.deps.mounts();
    this.listBody.textContent = "";
    for (let ax of list) {
      this.listBody.appendChild(
        buildRow(ax, {
          riding: ax.id === rideId,
          on: ax.id === this.selected,
          onClick: () => this.pick(ax.id, true),
        }),
      );
    }
    this.listBody.style.height = list.length * VALUE_20 + "px";
  }
  pick(selected, aw) {
    if (aw) {
      this.reset();
    }
    this.selected = selected;
    this.data = null;
    this.renderList();
    this.deps.show(this.kind, selected);
  }
  mountsChanged() {
    if (!this.visible) {
      return;
    }
    let { list, maxSlot } = this.deps.mounts();
    this.count.textContent = this.countText(list.length + "/" + maxSlot);
    if (this.selected > 0 && !list.some((item) => item.id === this.selected)) {
      this.loadList();
      return;
    }
    this.renderList();
    this.scroll.update(list.length * VALUE_20, true);
  }
  reselect(selected) {
    let { list } = this.deps.mounts();
    if (list.some((item) => item.id === selected)) {
      this.selected = selected;
      this.renderList();
    }
  }
  reset() {
    this.gear.set([]);
    this.rideName.textContent = "";
    this.level.textContent = "";
    this.data = null;
  }
  onDan(data) {
    if (!this.visible || data.kind !== this.kind || data.id !== this.selected) {
      return false;
    }
    this.data = data;
    buildFit(this.rideName, data.name, { w: 103, h: 20 });
    this.level.textContent = String(data.grade);
    this.gear.set(data.gear);
    this.setDream(data.dream);
    let aw = ++this.avatarSeq;
    buildRepeat(this.avatar, null, this.avatarBox);
    q(data.avatar).then((result) => {
      if (aw === this.avatarSeq) {
        buildRepeat(this.avatar, result, this.avatarBox);
      }
    });
    return true;
  }
};
var List = class extends WindowView {
  constructor(host, tip, onPick) {
    super(host, {
      className: "zq-dan-win zq-skill-list-win",
      title: getTextContent("#坐骑技能大全"),
      skin: "panel",
      onClose: () => tip.hide(),
    });
    this.tip = tip;
    this.onPick = onPick;
    this.host = host;
    this.body.appendChild(a6(ak("div", "zq-box"), 10, 2, 402, 385));
    this.view = a6(ak("div", "zq-skill-list"), 13, 4, 400, 380);
    this.rows = ak("div", "zq-skill-list-body");
    this.view.appendChild(this.rows);
    this.body.appendChild(this.view);
    this.scroll = new Scroll({
      parent: this.body,
      viewport: this.view,
      content: this.rows,
      x: 398,
      y: 4,
      height: 380,
    });
  }
  showSkills(av) {
    this.rows.textContent = "";
    av.forEach((item, index) => {
      let skillRowElement = a6(ak("div", "zq-skill-row"), 3, VALUE_63 * index),
        aA = a6(buildSkill(item.id, this.tip), 15, 13),
        text = "";
      if (item.tuijian === 1) {
        text =
          "<font color='" +
          LABELS5.GREEN +
          "'>【" +
          getTextContent("#推荐骑乘坐骑学习") +
          "】</font>";
      } else {
        if (item.tuijian === 2) {
          text =
            "<font color='" +
            LABELS5.YELLOW +
            "'>【" +
            getTextContent("#推荐出战坐骑学习") +
            "】</font>";
        }
      }
      let textContent = getTextContent(item.useway === 1 ? "#主动技能" : "#被动技能"),
        whiteElement = buildT(
          "zq-white zq-lead2",
          64,
          5,
          "<font color='" +
            LABELS5.BLUE +
            "'>【" +
            item.name +
            "】</font>【" +
            textContent +
            "】" +
            text +
            "<br>" +
            item.desc,
          260,
        ),
        btnElement = a6(
          al("it-btn zq-abs", getTextContent("#选择"), "", () => this.onPick(item.id)),
          340,
          20,
        );
      skillRowElement.append(
        buildArt("slot", 13, 11),
        aA,
        whiteElement,
        btnElement,
        a6(ak("div", "zq-line"), 0, 61, 380),
      );
      this.rows.appendChild(skillRowElement);
    });
    this.rows.style.height = av.length * VALUE_63 + "px";
    this.scroll.update(av.length * VALUE_63);
    let clientWidth =
      this.host && this.host.clientWidth > 0
        ? this.host.clientWidth
        : typeof window < "u"
          ? window.innerWidth
          : 0;
    this.root.style.left = Math.max(0, Math.round((clientWidth - VALUE_423) / 2)) + "px";
    this.root.style.top = "0px";
    this.open();
  }
};
var Skill = class extends DanWinView {
  constructor(host, aw) {
    super(host, aw, {
      kind: KIND_1,
      cls: "zq-dan-skill",
      title: getTextContent("#坐骑技能重置"),
      bg: "ride-skill-reset",
      avatarCy: 85,
      onClose: () => this.list.close(),
    });
    this.skill = 0;
    this.newSkill = 0;
    this.itemId = PACKET.Skill;
    this.count.textContent = getTextContent("#携带数量 0/0");
    this.label("zq-orange", 20, 4, getTextContent("RideSkillResetPanel#0"));
    this.label("zq-orange", 20, 176, getTextContent("RideSkillResetPanel#1"));
    this.label("zq-orange", 20, 254, getTextContent("RideSkillResetPanel#2"));
    this.label(
      "zq-green",
      20,
      363,
      getTextContent("RideSkillResetPanel#技能丹仅限【麒麟】以上坐骑使用"),
    );
    this.skills = a6(ak("div", "zq-skills"), 23, 205);
    this.newFace = a6(ak("div", "zq-skills"), 22, 280);
    this.desc = buildT("zq-white zq-lead8", 78, 286, "", 323);
    this.pane.append(
      this.skills,
      this.newFace,
      this.desc,
      a6(
        al("it-btn zq-abs", getTextContent("RideSkillResetPanel#查阅"), "", () => this.lookUp()),
        21,
        322,
      ),
      a6(
        al("it-btn2 zq-abs", getTextContent("RideSkillResetPanel#确定重置"), "", () =>
          this.confirm(),
        ),
        324,
        359,
      ),
    );
    this.list = new List(host, aw.tip, (newSkill) => this.setNewSkill(newSkill));
  }
  setItem(item) {
    this.itemId = item;
  }
  itemName() {
    let av = this.deps.items(),
      aw = av ? av.def(this.itemId) : undefined;
    return aw ? aw.name : "";
  }
  reset() {
    super.reset();
    this.skills.textContent = "";
    this.skill = 0;
    this.setNewSkill(0);
  }
  onDan(av) {
    return super.onDan(av)
      ? (buildSkillsMore(
          this.skills,
          av.skills.map((skill) => {
            let node = buildSkill(skill, this.deps.tip);
            node.classList.add("zq-skill-pick");
            node.addEventListener("click", () => this.selectSkill(skill, node));
            am(node);
            return node;
          }),
          { cols: 8, dx: 49, dy: 40, rows: 1 },
        ),
        true)
      : false;
  }
  selectSkill(skill, node) {
    this.skill = skill;
    for (let ax of this.skills.children) {
      ax.classList.toggle("is-on", ax === node);
    }
  }
  lookUp() {
    this.list.showSkills(ag().filter((item) => !NUMBERS.includes(item.id)));
  }
  setNewSkill(newSkill) {
    let aw = newSkill > 0 ? a4(newSkill) : undefined;
    this.newSkill = aw ? newSkill : 0;
    this.newFace.textContent = "";
    if (!aw) {
      this.desc.textContent = "";
      return;
    }
    this.newFace.appendChild(buildSkill(newSkill, this.deps.tip));
    buildU(
      this.desc,
      "【" +
        aw.name +
        "】  【" +
        getTextContent(aw.useway === 1 ? "#主动技能" : "#被动技能") +
        "】<br>" +
        aw.desc,
    );
  }
  confirm() {
    let av = a4(this.skill),
      aw = a4(this.newSkill);
    if (!av || !aw || this.selected <= 0) {
      return;
    }
    let selected = this.selected,
      textContent = getTextContent("RideSkillResetPanel#KyNangDon", [
        this.rideName.textContent,
        av.name,
        aw.name,
        this.itemName(),
      ]);
    this.deps.dialogs.alert(
      textContent,
      () => this.deps.resetSkill(selected, av.id, aw.id, this.itemId),
      {
        ok: getTextContent("RideSkillResetPanel#确定重置"),
        cancel: getTextContent("RideSkillResetPanel#我再想想"),
        lead: 6,
      },
    );
  }
};
var It = [
  [radio, "RideQianNengDanPanel#进攻潜力", 213],
  [VALUE_22, "RideQianNengDanPanel#防御潜力", 231],
  [VALUE_42, "RideQianNengDanPanel#轻身潜力", 250],
  [VALUE_32, "RideQianNengDanPanel#健体潜力", 268],
];
var LABELS = { [radio]: "#进攻", [VALUE_22]: "#防御", [VALUE_32]: "#健体", [VALUE_42]: "#轻身" };
var Pot = class extends DanWinView {
  constructor(host, aw) {
    super(host, aw, {
      kind: KIND_2,
      cls: "zq-dan-pot",
      title: getTextContent("#坐骑潜能丹"),
      bg: "ride-qianneng",
      avatarCy: 80,
    });
    this.type = radio;
    this.valueTotal = 0;
    this.count.textContent = getTextContent("RideQianNengDanPanel#0");
    this.pane.append(buildArt("ride-value-title", 29, 194), buildArt("ride-value-title", 29, 311));
    this.label("zq-orange", 20, 4, getTextContent("RideQianNengDanPanel#1"));
    this.label("zq-orange", 20, 176, getTextContent("RideQianNengDanPanel#2"));
    this.label("zq-orange", 20, 292, getTextContent("RideQianNengDanPanel#3"));
    this.label("zq-green", 20, 363, getTextContent("RideQianNengDanPanel#4"));
    this.bars = {};
    this.radios = {};
    for (let [first, tieu, y] of It) {
      let radioView = new RadioView(getTextContent(tieu), () => this.check(first));
      this.pane.appendChild(a6(radioView.root, 29, y));
      this.radios[first] = radioView;
      let barView = new BarView(156, 5);
      this.pane.appendChild(
        a6(barView.root, 108, y + 6 - (first === VALUE_42 || first === VALUE_32 ? 1 : 0)),
      );
      this.bars[first] = barView;
    }
    this.preview = new BarView(156, 5);
    this.pane.appendChild(a6(this.preview.root, 108, 335));
    this.addTitle = this.label(
      "zq-green",
      48,
      328,
      getTextContent("RideQianNengDanPanel#攻击潜力"),
    );
    this.total = a6(ak("div", "zq-total"), 122, 196);
    this.totalNext = a6(ak("div", "zq-total"), 122, 314);
    this.pane.append(
      this.total,
      this.totalNext,
      a6(
        al("it-btn2 zq-abs", getTextContent("RideQianNengDanPanel#增加潜能"), "", () =>
          this.confirm(),
        ),
        328,
        360,
      ),
    );
    this.setRadio(radio);
  }
  countText(av) {
    return getTextContent("RideQianNengDanPanel#携带数量 ") + av;
  }
  setRadio(radio) {
    this.type = radio;
    for (let [key, radio2] of Object.entries(this.radios)) {
      radio2.set(Number(key) === radio);
    }
    this.addTitle.textContent = this.radios[radio].text;
  }
  reset() {
    super.reset();
    if (this.radios) {
      this.setRadio(radio);
    }
    this.avatarSeq++;
    buildRepeat(this.avatar, null, this.avatarBox);
  }
  digits(totalNext, valueTotal, valueTotal2) {
    totalNext.textContent = "";
    let buildDigit = (valueTotal) => {
      for (let aA of String(Math.max(0, Math.trunc(valueTotal)))) {
        totalNext.appendChild(ak("span", "zq-digit zq-art-ride-value-" + aA));
      }
    };
    buildDigit(valueTotal);
    if (valueTotal2 !== null) {
      totalNext.appendChild(ak("span", "zq-digit zq-digit-add zq-art-ride-value-add"));
      buildDigit(valueTotal2);
    }
  }
  onDan(av) {
    if (!super.onDan(av)) {
      return false;
    }
    let valueTotal = 0,
      ax = 0;
    for (let ay of [radio, VALUE_22, VALUE_42, VALUE_32]) {
      let pot = av.pots[ay];
      this.bars[ay].setValue(pot.now, pot.max, pot.extra);
      valueTotal += pot.now;
      ax += pot.extra;
    }
    this.valueTotal = valueTotal;
    this.digits(this.total, valueTotal, ax !== 0 ? ax : null);
    this.digits(this.totalNext, valueTotal, ax !== 0 ? ax : null);
    this.check(this.type);
    return true;
  }
  check(radio) {
    this.setRadio(radio);
    let data = this.data;
    if (!data) {
      return;
    }
    let pot = data.pots[radio],
      ay = 0;
    for (let key of Object.keys(data.pots)) {
      ay += data.pots[key].extra;
    }
    let extra = pot.add + pot.extra;
    this.preview.setValue(pot.now, pot.max, extra);
    if (extra !== 0) {
      this.digits(this.totalNext, this.valueTotal, pot.add + ay);
    }
  }
  confirm() {
    let data = this.data;
    if (this.selected <= 0 || !data) {
      return;
    }
    let selected = this.selected,
      type = this.type,
      add = data.pots[type].add,
      az = this.deps.items(),
      aA = az ? az.def(PACKET.Pot) : undefined,
      { list } = this.deps.mounts(),
      aC = list.find((item) => item.id === selected),
      textContent = getTextContent("Mount_MainCharRideQiannengdanPanelMediator#您确认要将坐骑", [
        aC ? aC.name : data.name,
        getTextContent(LABELS[type]),
        add,
        add,
        aA ? aA.name : "",
      ]);
    this.deps.dialogs.alert(textContent, () => this.deps.potPill(selected, PACKET.Pot, type));
  }
};
export { DanWinView, Pot, Skill };
