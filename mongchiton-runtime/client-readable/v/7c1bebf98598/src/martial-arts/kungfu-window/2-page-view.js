import "./1-learn.js";
import { a as g } from "../../ui-kit/title-tooltip.js";
import { Learn, Movie, OP_1, PACKET, STATUS_1, buildAbs, f, getSrc3, h, y } from "./1-learn.js";
var LABELS2 = {
  title: "GL 18 Chưởng",
  intro:
    "Giáng Long Thập Bát Chưởng là võ học chấn bang của Cái Bang. Chưởng pháp gồm 18 thức, là võ công cương mãnh nhất trong thiên hạ. Tu luyện tuyệt học này cần ý chí kiên cường, khi luyện thành công tăng khả năng công thủ. Có thể hòa hợp với các võ học khác,",
  propTitle: "    Thuộc tính thêm: ",
  skillTitle: "    Tầng võ học cộng thêm: ",
  learn: "Chiêu thức lĩnh ngộ",
  learned: "Đã ngộ",
  notYet: "Chưa lĩnh ngộ",
  party: "Võ học môn phái",
  gangster: "Võ học giang hồ",
  other: "Võ học khác",
  layer: "Tầng",
  dup: "Kỹ năng này đã có trong ô tổ hợp",
  combo:
    "Tổ hợp kỹ năng:                                   đặt vào phím tắt, khi dùng + thêm uy lực",
  special: "Võ học đặc biệt",
  skip: "Không thể lĩnh ngộ vượt cấp thức này",
  already: "Đã lĩnh ngộ thức này",
  level70: "Nhân vật đạt cấp 70",
  atk: "Công: +",
  def: "Thủ: +",
  hp: "Sinh lực: +",
  mp: "Nội lực: +",
  pp: "Thể lực: +",
  crit: "Bạo Kích: +",
  dodge: "Né Tránh: +",
  cond: "ĐK ngộ: ",
  cost: "Tiêu hao: ",
  unit: " Quyển",
  copper: "Đồng:",
  rate: "Thành công: ",
};
var timing = { hold: 3, fps: 24 };
var NUMBERS = [75, 123, 171, 216];
var VALUE_18 = 18;
var PageView = class {
  constructor(root, body, data, api) {
    this.data = data;
    this.api = api;
    this.rows = data.gl18;
    this.st = {
      grade: 0,
      lucky: 0,
      unlock: 0,
      mainSkill: 0,
      mix: [0, 0, 0, 0],
      ready: false,
      have: -1,
    };
    this.view = 1;
    this.follow = true;
    this.shown = false;
    this.dragFrom = -1;
    this.dropped = false;
    let root2 = h("div", "kf-page hidden");
    this.root = root2;
    let boxClearElement = h("div", "kf-box-clear");
    Object.assign(boxClearElement.style, {
      left: "0",
      top: "1px",
      width: "403px",
      height: "366px",
    });
    let boxElement = h("div", "kf-box");
    Object.assign(boxElement.style, { left: "3px", top: "302px", width: "398px", height: "64px" });
    root2.append(h("div", "kf-gl-frame"), boxClearElement, boxElement);
    for (let a9 of [206, 262]) {
      let glStripElement = h("div", "kf-gl-strip");
      glStripElement.style.top = a9 + "px";
      root2.appendChild(glStripElement);
    }
    this.movie = new Movie(root2, "kf-gl-mc", timing);
    buildAbs(root2, "kf-gl-name-title kf-orange", LABELS2.title);
    buildAbs(root2, "kf-wrap kf-gl-intro", LABELS2.intro);
    this.level = buildAbs(root2, "kf-gl-level");
    this.prevBtn = y(root2, "kf-gl-arrow kf-gl-prev", "Thức trước", () => this.turn(-1));
    this.nextBtn = y(root2, "kf-gl-arrow kf-gl-next", "Thức sau", () => this.turn(1));
    this.learnBtn = y(root2, "kf-btn kf-btn-small kf-gl-learn", LABELS2.learn, () =>
      this.openLearn(),
    );
    buildAbs(root2, "kf-gl-prop-title kf-orange", LABELS2.propTitle).style.whiteSpace = "pre";
    this.prop = buildAbs(root2, "kf-gl-prop");
    buildAbs(root2, "kf-gl-skill-title kf-orange", LABELS2.skillTitle).style.whiteSpace = "pre";
    this.skillAdd = buildAbs(root2, "kf-gl-skill-add");
    buildAbs(root2, "kf-gl-combo-text kf-orange", LABELS2.combo).style.whiteSpace = "pre";
    let abs = buildAbs(root2, "kf-gl-combo-link", LABELS2.special);
    g(abs, data.special.mixSkills.map((mixSkill) => this.skillInfo(mixSkill).name).join(",\x20"));
    let glSlotsElement = h("div", "kf-gl-slots");
    this.mainIcon = h("img", "kf-gl-main");
    this.mainIcon.alt = "";
    this.mainIcon.draggable = false;
    glSlotsElement.appendChild(this.mainIcon);
    this.mixButtons = NUMBERS.map((item, index) => {
      let node = h("div", "kf-gl-mix");
      node.setAttribute("role", "button");
      node.style.left = item + "px";
      node.addEventListener("click", () => this.clickMix(index));
      let img = h("img", "hidden");
      img.alt = "";
      img.draggable = false;
      let lvElement = h("span", "skill-lv");
      node.append(img, lvElement);
      glSlotsElement.appendChild(node);
      let record = { node: node, img: img, lv: lvElement };
      this.bindMixDrag(record, index);
      return record;
    });
    root2.appendChild(glSlotsElement);
    let a7 = api.readOnly ? { level: 0 } : {},
      getMainTip = (mainIcon, ac) =>
        !!(
          api.skillTip &&
          api.skillTip(mainIcon, () => {
            let id = ac();
            return id ? { skill: { id: id, isLearn: 1, ...a7 } } : null;
          })
        );
    this.mainTip = getMainTip(this.mainIcon, () => this.st.mainSkill);
    this.mixTip = this.mixButtons.map((mixButton, index) =>
      getMainTip(mixButton.node, () => (index < this.st.unlock ? this.st.mix[index] : 0)),
    );
    this.pick = h("div", "kf-gl-pick hidden");
    root2.appendChild(this.pick);
    body.appendChild(root2);
    this.learn = new Learn(root, "gl18", {
      learn: () => {
        let row = this.rows[this.st.grade];
        api.send(PACKET.Gl18Learn, (writer) => writer.u8(row ? row.show : 0));
      },
      notice: api.notice,
      alertRoot: api.alertRoot,
      onClose: () => this.render(),
    });
  }
  skillInfo(id) {
    return (
      this.data.skills.find((skill) => skill.id === id) || { id: id, name: String(id), icon: 0 }
    );
  }
  itemInfo(id) {
    return this.data.items.find((item) => item.id === id) || { id: id, name: String(id), icon: 0 };
  }
  open() {
    this.shown = true;
    this.follow = true;
    this.api.send(PACKET.Gl18View, (writer) => writer.u8(0));
    this.render();
  }
  close() {
    this.shown = false;
    this.learn.close();
    this.movie.stop();
    f(this.pick, true);
  }
  turn(p) {
    if (!this.api.readOnly) {
      this.follow = false;
      this.view = Math.max(1, Math.min(VALUE_18, this.view + p));
      this.render();
    }
  }
  openLearn() {
    if (this.api.readOnly) {
      return;
    }
    let p = this.st.grade + 1;
    if (this.view > p) {
      this.api.notice(LABELS2.skip);
      return;
    }
    if (this.view < p) {
      this.api.notice(LABELS2.already);
      return;
    }
    this.api.send(PACKET.Gl18View, (writer) => writer.u8(1));
    this.learn.open();
    this.render();
  }
  mixOpen(dragFrom) {
    return dragFrom >= 0 && dragFrom < this.st.unlock && !this.api.readOnly;
  }
  sendMix(dragFrom, mixSkill) {
    this.api.send(PACKET.Gl18Mix, (writer) => writer.u8(dragFrom + 1).i32(mixSkill));
  }
  placeMix(dragFrom, mixSkill) {
    if (!(!mixSkill || !this.mixOpen(dragFrom) || this.st.mix[dragFrom] === mixSkill)) {
      if (this.st.mix.includes(mixSkill)) {
        this.api.notice(LABELS2.dup);
        return;
      }
      this.sendMix(dragFrom, mixSkill);
    }
  }
  bindMixDrag(record, dragFrom) {
    let node = record.node;
    node.addEventListener("dragstart", (event) => {
      let x = this.st.mix[dragFrom];
      if (!this.mixOpen(dragFrom) || !x) {
        event.preventDefault();
        return;
      }
      this.dragFrom = dragFrom;
      this.dropped = false;
      f(this.pick, true);
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(x));
      }
    });
    node.addEventListener("dragover", (event) => {
      if (
        this.mixOpen(dragFrom) &&
        (this.dragFrom >= 0 || (this.api.dragSkill && this.api.dragSkill() !== 0))
      ) {
        event.preventDefault();
      }
    });
    node.addEventListener("drop", (event) => {
      event.preventDefault();
      this.dropMix(dragFrom);
    });
    node.addEventListener("dragend", () => {
      let dragFrom2 = this.dragFrom,
        dropped = this.dropped;
      this.dragFrom = -1;
      this.dropped = false;
      if (dragFrom2 === dragFrom && !dropped && this.mixOpen(dragFrom) && this.st.mix[dragFrom]) {
        this.sendMix(dragFrom, 0);
      }
    });
  }
  dropMix(dragFrom) {
    let dragFrom2 = this.dragFrom;
    if (dragFrom2 >= 0) {
      this.dropped = true;
      if (dragFrom2 === dragFrom || !this.mixOpen(dragFrom)) {
        return;
      }
      let mixSkill = this.st.mix[dragFrom2],
        mixSkill2 = this.st.mix[dragFrom];
      this.sendMix(dragFrom, mixSkill);
      if (mixSkill2) {
        this.sendMix(dragFrom2, mixSkill2);
      }
      return;
    }
    let mixSkill = this.api.takeDrop ? this.api.takeDrop() : 0;
    if (mixSkill) {
      this.placeMix(dragFrom, mixSkill);
    }
  }
  clickMix(index) {
    if (!this.mixOpen(index)) {
      return;
    }
    let mixSkill = this.armed();
    if (mixSkill) {
      f(this.pick, true);
      if (this.api.clearPick) {
        this.api.clearPick();
      }
      this.placeMix(index, mixSkill);
      return;
    }
    if (this.st.mix[index]) {
      this.sendMix(index, 0);
      return;
    }
    this.pick.textContent = "";
    for (let mixSkill of this.data.special.mixSkills) {
      let glPickRowElement = y(this.pick, "kf-gl-pick-row", this.skillInfo(mixSkill).name, () => {
        f(this.pick, true);
        this.placeMix(index, mixSkill);
      });
      glPickRowElement.type = "button";
    }
    f(this.pick, false);
  }
  armed() {
    return this.api.readOnly || !this.api.picked || !(this.api.touch && this.api.touch())
      ? 0
      : this.api.picked() || 0;
  }
  setState(state) {
    let r = state.grade !== this.st.grade;
    this.st = state;
    if (this.follow || r) {
      this.view = Math.max(1, Math.min(VALUE_18, state.grade + (this.api.readOnly ? 0 : 1)));
    }
    this.render();
  }
  onResult(p) {
    if (p.op === OP_1) {
      this.learn.onResult(p);
      if (p.status === STATUS_1) {
        this.follow = true;
        this.learn.close();
      }
    }
  }
  render() {
    let E = this.st,
      row = this.rows.find((row) => row.show === this.view);
    if (!row) {
      return;
    }
    if (this.shown) {
      this.movie.play("res/data/mc/18zhang/long" + this.view + ".swf");
    }
    this.level.textContent = "Thức " + row.show + ":\x20" + row.name;
    let visible = this.learn.visible,
      a1 = E.grade + 1;
    this.prevBtn.disabled = visible || this.view <= 1;
    this.nextBtn.disabled = visible || this.view >= VALUE_18 || !!this.api.readOnly;
    this.prevBtn.disabled = this.prevBtn.disabled || !!this.api.readOnly;
    let a2 = E.grade >= this.rows[this.rows.length - 1].grade;
    if (this.view === a1) {
      this.learnBtn.textContent = LABELS2.learn;
      this.learnBtn.disabled = visible || a2;
    } else {
      if (this.view < a1) {
        this.learnBtn.textContent = LABELS2.learned;
        this.learnBtn.disabled = true;
      } else {
        this.learnBtn.textContent = LABELS2.notYet;
        this.learnBtn.disabled = true;
      }
    }
    f(this.learnBtn, !!this.api.readOnly);
    let a3 = [
      [LABELS2.atk, row.attack],
      [LABELS2.def, row.defence],
      [LABELS2.hp, row.hp],
      [LABELS2.mp, row.mp],
      [LABELS2.pp, row.sp],
      [LABELS2.crit, row.crit],
      [LABELS2.dodge, row.dodge],
    ].filter((item) => item[1]);
    this.prop.textContent = "";
    let list = [h("div", "kf-gl-prop-row"), h("div", "kf-gl-prop-row")];
    a3.forEach(([first, second], index) =>
      list[index >= 4 ? 1 : 0].appendChild(h("span", "", first + second)),
    );
    this.prop.append(...list);
    this.skillAdd.textContent = "";
    for (let textContent of [LABELS2.party, LABELS2.gangster, LABELS2.other]) {
      this.skillAdd.append(
        h("b", "", textContent),
        h("span", "kf-green", "："),
        h("i", "", "+" + row.skillGrade + LABELS2.layer + "\x20\x20"),
      );
    }
    let a5 = this.skillInfo(E.mainSkill);
    if (a5.icon > 0) {
      this.mainIcon.src = getSrc3(a5.icon);
    } else {
      this.mainIcon.removeAttribute("src");
    }
    g(this.mainIcon, this.mainTip ? "" : a5.name);
    this.mainIcon.classList.toggle("kf-gray", E.grade < 6);
    let a6 = this.armed() !== 0;
    this.mixButtons.forEach((mixButton, index) => {
      let ab = index >= E.unlock,
        id = E.mix[index];
      mixButton.node.classList.toggle("is-locked", ab);
      mixButton.node.setAttribute("aria-disabled", String(ab));
      mixButton.node.draggable = !ab && !!id && !this.api.readOnly;
      mixButton.node.classList.toggle("is-armed", a6 && !ab);
      f(mixButton.img, ab || !id);
      mixButton.lv.textContent = !ab && id && this.api.levelText ? this.api.levelText(id) : "";
      if (!ab && id) {
        let ad = this.skillInfo(id);
        mixButton.img.src = getSrc3(ad.icon);
        g(mixButton.node, this.mixTip[index] ? "" : ad.name);
      } else {
        g(mixButton.node, "");
      }
    });
    let row2 = this.rows[E.grade];
    if (row2 && this.learn.visible) {
      let a9 = this.itemInfo(row2.item),
        itemEnough = E.have >= row2.itemCount,
        text = row2.grade ? "Thức " + row2.grade + ":\x20" + row2.name : LABELS2.level70;
      this.learn.show({
        desc: row2.desc,
        lucky: E.lucky,
        luckyMax: row2.luckyMax,
        itemName: a9.name,
        itemIcon: a9.icon,
        itemEnough: itemEnough,
        itemId: row2.item,
        itemHave: E.have,
        lines: [
          [{ text: LABELS2.cond }, { text: text, tone: "ok" }],
          [
            { text: LABELS2.cost },
            { text: a9.name + row2.itemCount + LABELS2.unit, tone: itemEnough ? "ok" : "bad" },
          ],
          [
            {
              text:
                LABELS2.copper +
                "\x20" +
                row2.copper +
                "\x20" +
                LABELS2.rate +
                row2.rateShow / 100 +
                "%",
            },
          ],
        ],
      });
    }
  }
};
export { LABELS2, PageView };
