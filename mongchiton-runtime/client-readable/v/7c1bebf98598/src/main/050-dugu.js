import "./049-tishi-view.js";
import {
  a as a0X,
  b as buildAbs2,
  c as a0Z,
  d as a10,
  f as getItem,
  g as Movie,
  h as PACKET37,
  j as STATUS_1,
  t as Learn,
  v as HiddenPanel,
} from "../martial-arts/kungfu-window.js";
import { b as a84, s as AbsView4 } from "../activities/treasure-window-frame.js";
import { a as Figure } from "../rendering/avatar-figure.js";
import { f as SIT, j as type4 } from "../rendering/avatar-parts.js";
import { x as getSrc8 } from "../core/environment.js";
var LABELS22 = {
  gainTitle: "Lĩnh ngộ thức này có kỹ năng sau:",
  learned: "Đã ngộ",
  start: "Bắt đầu",
  notYet: "Chưa lĩnh ngộ",
  intro:
    "Dịch Cân Kinh do Đạt Ma lão tổ sáng tạo Công pháp có 12 thức, uy lực cực lớn. Bị trúng Miên Cốt Đại Pháp, chỉ có Dịch Cân Kinh giải được!",
  skill:
    'Sử dụng kỹ năng có thể giải trừ trạng thái Miên Cốt Đại Pháp, đồng thời \nnhận được "Dịch Cân Hoạt Huyết" có thể kháng Miên Cốt Đại Pháp. \nĐưa kỹ năng vào thanh phím tắt để sử dụng',
  atk: "Công: +",
  def: "Thủ: +",
  hp: "Sinh lực: +",
  mp: "Nội lực: +",
  pp: "Thể lực: +",
  cond: "ĐK ngộ: ",
  cost: "Tiêu hao: ",
  unit: " viên",
  rate: "Thành công: ",
};
var dck = class {
  constructor(root, body, data, api) {
    this.data = data;
    this.api = api;
    this.rows = data.dichCanKinh;
    this.max = this.rows.length;
    this.st = {
      grade: 0,
      lucky: 0,
      jiyuan: 0,
      bless: false,
      hoatHuyet: false,
      hoatHuyetSeconds: 0,
      have: -1,
    };
    this.view = 1;
    this.follow = true;
    let root2 = a0X("div", "kf-page hidden");
    this.root = root2;
    root2.appendChild(a0X("div", "kf-dck-bg"));
    this.pose = a0X("img", "kf-dck-pose");
    this.pose.alt = "";
    this.pose.draggable = false;
    root2.appendChild(this.pose);
    let boxClearElement = a0X("div", "kf-box-clear");
    Object.assign(boxClearElement.style, { left: "0", top: "0", width: "402px", height: "212px" });
    let boxElement = a0X("div", "kf-box");
    Object.assign(boxElement.style, { left: "0", top: "305px", width: "403px", height: "63px" });
    root2.append(boxClearElement, boxElement);
    this.prevBtn = a0Z(root2, "kf-dck-arrow kf-dck-prev", "Thức trước", () => this.turn(-1));
    this.nextBtn = a0Z(root2, "kf-dck-arrow kf-dck-next", "Thức sau", () => this.turn(1));
    this.learnBtn = a0Z(root2, "kf-btn kf-btn-small kf-dck-learn", LABELS22.start, () =>
      this.openLearn(),
    );
    buildAbs2(root2, "kf-wrap kf-dck-intro", LABELS22.intro);
    buildAbs2(root2, "kf-dck-gain-title kf-orange", LABELS22.gainTitle);
    this.gain = buildAbs2(root2, "kf-dck-gain kf-sky");
    this.skills = buildAbs2(root2, "kf-dck-skills kf-sky");
    this.skillSlot = getItem(root2, "kf-dck-skill-slot");
    buildAbs2(root2, "kf-dck-skill-text kf-orange", LABELS22.skill);
    body.appendChild(root2);
    this.learn = new Learn(root, "dck", {
      learn: (al8) =>
        api.send(PACKET37.DckLearn, (writer) =>
          writer.u8(Math.min(this.st.grade + 1, 255)).u8(al8 ? 1 : 0),
        ),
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
    this.follow = true;
    this.api.send(PACKET37.DckView, (writer) => writer.u8(0));
    this.render();
  }
  close() {
    this.learn.close();
  }
  turn(al1) {
    if (!this.api.readOnly) {
      this.follow = false;
      this.view = Math.max(1, Math.min(this.max, this.view + al1));
      this.render();
    }
  }
  openLearn() {
    if (!(this.api.readOnly || this.view !== this.st.grade + 1)) {
      this.api.send(PACKET37.DckView, (writer) => writer.u8(1));
      this.learn.open();
      this.render();
    }
  }
  setState(state) {
    let al2 = state.grade !== this.st.grade;
    this.st = state;
    if (this.follow || al2) {
      this.view = Math.max(1, Math.min(this.max, state.grade || 1));
    }
    this.render();
  }
  onResult(al1) {
    this.learn.onResult(al1);
    if (al1.status === STATUS_1) {
      this.follow = true;
      this.learn.close();
    }
  }
  render() {
    let row = this.rows[this.view - 1];
    if (!row) {
      return;
    }
    let grade = this.st.grade;
    this.pose.src = getSrc8("/res/ui/yijinjing/" + row.id + ".png");
    let visible = this.learn.visible;
    this.prevBtn.disabled = visible || this.view <= 1;
    this.nextBtn.disabled = visible || this.view >= this.max;
    a10(this.prevBtn, !!this.api.readOnly);
    a10(this.nextBtn, !!this.api.readOnly);
    if (grade >= this.view) {
      this.learnBtn.textContent = LABELS22.learned;
      this.learnBtn.disabled = true;
    } else {
      if (grade === this.view - 1) {
        this.learnBtn.textContent = LABELS22.start;
        this.learnBtn.disabled = visible;
      } else {
        this.learnBtn.textContent = LABELS22.notYet;
        this.learnBtn.disabled = true;
      }
    }
    a10(this.learnBtn, !!this.api.readOnly);
    this.gain.textContent = [
      LABELS22.atk + row.attack,
      LABELS22.def + row.defence,
      LABELS22.hp + row.hp,
      LABELS22.mp + row.mp,
      LABELS22.pp + row.sp,
    ].join("\x0a");
    let special = this.data.special;
    this.skills.textContent = [
      this.skillInfo(special.skillCachKhong).name + ":+" + row.skillCachKhong,
      this.skillInfo(special.skillTuHang).name + ":+" + row.skillTuHang,
    ].join("\x0a");
    let al5 = this.skillInfo(special.skillHoatHuyet),
      hoatHuyetSeconds = this.st.hoatHuyetSeconds;
    this.skillSlot.set(
      al5.icon,
      hoatHuyetSeconds > 0 ? al5.name + "\x20(" + hoatHuyetSeconds + " giây)" : al5.name,
      !this.st.hoatHuyet,
    );
    let row2 = this.rows[grade];
    if (row2 && this.learn.visible) {
      let al8 = this.itemInfo(row2.item),
        itemEnough = this.st.have >= row2.itemCount;
      this.learn.show({
        lucky: this.st.lucky,
        luckyMax: row2.luckyMax,
        jiyuan: this.st.jiyuan,
        jiyuanMax: this.data.props.dckJiyuanMax,
        itemName: al8.name,
        itemIcon: al8.icon,
        itemEnough: itemEnough,
        itemId: row2.item,
        itemHave: this.st.have,
        lines: [
          [{ text: LABELS22.cond }, { text: row2.desc, tone: "ok" }],
          [
            { text: LABELS22.cost },
            { text: al8.name + row2.itemCount + LABELS22.unit, tone: itemEnough ? "ok" : "bad" },
          ],
          [{ text: LABELS22.rate + row2.rateShow / 100 + "%" }],
        ],
      });
    }
  }
};
var es = {
  title: "Thiên hạ võ học bất phá",
  intro: [
    ["kf-sky", "Độc Cô Cửu Kiếm là tuyệt thế Tâm Quyết với tôn chỉ vô chiêu thắng hữu chiêu."],
    [
      "kf-purple50",
      "Tâm Quyết gồm 9 thức, sau khi luyện thành có thể phá giải tất cả võ công trong thiên hạ.",
    ],
    [
      "kf-yellow",
      "Tâm Quyết này cần nhất là sức lĩnh ngộ, phàm những ai tu luyện thành công đều là người có trí tuệ siêu việt.",
    ],
  ],
  aura: "Hiển thị  ngoài",
  gainTitle: "Lĩnh ngộ sẽ có thuộc tính thêm sau:",
  gainA: "T Công: \nS Lực: \nT Lực: ",
  gainB: "P Thủ: \nN Lực: ",
  learn: "Lĩnh ngộ thức này",
  hidden: "Kích TT ẩn",
  hiddenDone: "TT ẩn đã kích hoạt",
  done: "[Ngộ]",
  notYet: "[Chưa]",
  hard: "Độ khó: ",
  reward: "Cấp thưởng: ",
  skip: "Độc Cô Cửu Kiếm không thể lĩnh ngộ vượt cấp",
  cond: "ĐK ngộ: ",
  cost: "Tiêu hao: ",
  unit: " viên",
  zhenqi: "Chân khí tiêu hao: ",
  rate: "Thành công: ",
  conds: [
    "Đạt cấp 62",
    "Đã ngộ Tổng Quyết",
    "Đã ngộ Phá Kiếm",
    "Đã ngộ Phá Đao",
    "Đã ngộ Phá Thương",
    "Đã ngộ Phá Tiên",
    "Đã ngộ Phá Sách",
    "Đã ngộ Phá Chưởng",
    "Đã ngộ Phá Tiễn",
    "Đã ngộ Phá Khí",
  ],
};
var timing = { hold: 4, fps: 30 };
var NUMBERS21 = { centerX: 300, bottomY: 170 };
var mcId = 1;
var VALUE_59000 = 59000;
var VALUE_80 = 80;
var dugu = class {
  constructor(root, body, data, api) {
    this.data = data;
    this.api = api;
    this.rows = data.dugu;
    this.st = {
      grade: 0,
      lucky: 0,
      hidden: false,
      aura: false,
      canAura: false,
      have: -1,
      zhenqi: -1,
      ticketUp: -1,
      ticketDown: -1,
    };
    this.selected = 1;
    this.shown = false;
    this.touched = false;
    this.mcId = mcId;
    let root2 = a0X("div", "kf-page hidden");
    this.root = root2;
    root2.appendChild(a0X("div", "kf-dugu-bg"));
    this.figure = new Figure({
      ...NUMBERS21,
      status: SIT,
      parts: [type4],
      className: "kf-dugu-figure",
    });
    root2.appendChild(this.figure.node);
    this.movie = new Movie(root2, "kf-dugu-mc hidden", timing);
    buildAbs2(root2, "kf-dugu-title kf-orange", es.title);
    let abs = buildAbs2(root2, "kf-wrap kf-dugu-intro");
    for (let [className, textContent] of es.intro) {
      abs.appendChild(a0X("span", className, textContent));
    }
    this.auraBox = a0Z(root2, "kf-check kf-dugu-aura", es.aura, () => {
      api.send(PACKET37.DuguAura, (writer) => writer.u8(this.st.aura ? 0 : 1));
    });
    buildAbs2(root2, "kf-dugu-aura-label kf-green", es.aura);
    this.list = a0X("div", "kf-dugu-list");
    root2.appendChild(this.list);
    this.items = this.rows.map((row) => this.buildItem(row));
    buildAbs2(root2, "kf-dugu-gain-title kf-orange", es.gainTitle);
    buildAbs2(root2, "kf-dugu-gain-a kf-yellow", es.gainA);
    buildAbs2(root2, "kf-dugu-gain-b kf-yellow", es.gainB);
    this.gainA = buildAbs2(root2, "kf-dugu-gain-a kf-yellow");
    this.gainA.style.left = "250px";
    this.gainB = buildAbs2(root2, "kf-dugu-gain-b kf-yellow");
    this.gainB.style.left = "352px";
    this.desc = buildAbs2(root2, "kf-wrap kf-dugu-desc kf-orange");
    this.learnBtn = a0Z(root2, "kf-btn kf-btn-second kf-dugu-learn", es.learn, () =>
      this.toggleLearn(this.selected),
    );
    this.hiddenBtn = a0Z(root2, "kf-btn kf-btn-second kf-dugu-hidden", es.hidden, () =>
      this.askHidden(),
    );
    this.hiddenDone = buildAbs2(root2, "kf-dugu-hidden-done kf-green hidden", es.hiddenDone);
    this.yanhua = new AbsView4("kf-dugu-yanhua", a84.dig);
    this.yanhua.hide();
    root2.appendChild(this.yanhua.node);
    body.appendChild(root2);
    this.learn = new Learn(root, "dugu", {
      learn: () =>
        api.send(PACKET37.DuguLearn, (writer) => writer.u8(Math.min(this.st.grade + 1, 255))),
      notice: api.notice,
      alertRoot: api.alertRoot,
      onClose: () => {},
    });
  }
  buildItem(row) {
    let node = a0X("div", "kf-dugu-item");
    node.appendChild(a0X("div", "kf-dugu-item-bar"));
    let abs = buildAbs2(node, "kf-dugu-item-name kf-orange"),
      al4 = a0X("span", "", row.name),
      status = a0X("span");
    abs.append(al4, status);
    let item = getItem(node, "kf-dugu-item-slot");
    if (
      this.api.skillTip &&
      this.api.skillTip(item.node, () => ({
        skill: { id: VALUE_59000 + row.id, isLearn: row.id <= this.st.grade ? 1 : 0, level: 0 },
      }))
    ) {
      item.noTitle = true;
    }
    let buildDuguItemLine = (al8, hard, ala) => {
      let abs = buildAbs2(node, "kf-dugu-item-line kf-sky", hard);
      abs.style.top = al8 + "px";
      let alc = a0X("span", "", ala.text);
      alc.style.color = ala.color || "";
      abs.appendChild(alc);
    };
    buildDuguItemLine(25, es.hard, row.degree);
    buildDuguItemLine(43, es.hard, row.degreeXj);
    buildDuguItemLine(61, es.reward, row.richLevel);
    node.addEventListener("click", () => this.select(row.id, true));
    this.list.appendChild(node);
    return { node: node, status: status, icon: item };
  }
  itemInfo(id) {
    return this.data.items.find((item) => item.id === id) || { id: id, name: String(id), icon: 0 };
  }
  open() {
    this.shown = true;
    this.api.send(PACKET37.DuguView, (writer) => writer.u8(0));
    this.updateFigure();
    this.render();
    this.scrollToSelected();
  }
  updateFigure() {
    let al1 = this.api.body ? this.api.body() : "";
    if (al1) {
      this.figure.set(al1, this.api.look ? this.api.look() : [], false);
    }
  }
  scrollToSelected() {
    if (this.shown) {
      this.list.scrollTop = (this.selected - 1) * VALUE_80;
    }
  }
  close() {
    this.shown = false;
    this.learn.close();
    this.movie.stop();
    this.yanhua.hide();
  }
  select(selected, al2) {
    this.selected = selected;
    if (al2) {
      this.mcId = selected;
      if (this.api.readOnly) {
        this.learn.close();
      } else {
        if (selected === this.st.grade + 1) {
          this.toggleLearn(selected);
        } else {
          this.learn.close();
        }
      }
    }
    this.render();
  }
  toggleLearn(selected) {
    if (this.learn.visible) {
      this.learn.close();
      return;
    }
    if (selected !== this.st.grade + 1) {
      this.api.notice(es.skip);
      return;
    }
    this.api.send(PACKET37.DuguView, (writer) => writer.u8(1));
    this.learn.open();
    this.render();
  }
  askHidden() {
    if (this.api.readOnly) {
      return;
    }
    if (!this.hiddenPanel) {
      this.hiddenPanel = new HiddenPanel(this.api.alertRoot, {
        onActive: () => this.api.send(PACKET37.DuguHidden),
      });
    }
    let special = this.data.special;
    this.hiddenPanel.open(
      this.itemInfo(special.ticketUp),
      this.itemInfo(special.ticketDown),
      this.st.ticketUp,
      this.st.ticketDown,
    );
    this.hiddenWait = true;
    this.api.send(PACKET37.DuguView, (writer) => writer.u8(0));
  }
  setState(state) {
    let al2 = state.grade !== this.st.grade;
    this.st = state;
    if (this.hiddenWait && this.hiddenPanel && this.hiddenPanel.visible) {
      let special = this.data.special;
      this.hiddenPanel.setGoods(
        this.itemInfo(special.ticketUp),
        this.itemInfo(special.ticketDown),
        state.ticketUp,
        state.ticketDown,
      );
    }
    this.hiddenWait = false;
    this.mcId = Math.max(state.grade, mcId);
    if (al2 || !this.touched) {
      this.touched = true;
      this.selected = Math.max(
        1,
        Math.min(state.grade + (this.api.readOnly ? 0 : 1), this.rows.length),
      );
      this.scrollToSelected();
    }
    this.render();
  }
  onResult(al1) {
    this.learn.onResult(al1);
    if (al1.status === STATUS_1) {
      this.learn.close();
      this.yanhua.play(() => this.yanhua.hide());
    }
  }
  render() {
    let al1 = this.st;
    this.rows.forEach((row, index) => {
      let item = this.items[index],
        al8 = row.id <= al1.grade;
      item.status.textContent = al8 ? es.done : es.notYet;
      item.status.className = al8 ? "" : "kf-sky";
      item.icon.set(row.icon, row.name, !al8);
      item.node.classList.toggle("is-select", row.id === this.selected);
    });
    let row = this.rows[this.selected - 1];
    if (row) {
      this.gainA.textContent = [row.attack, row.hp, row.sp].join("\x0a");
      this.gainB.textContent = [row.defence, row.mp].join("\x0a");
      this.desc.textContent = row.mainDesc;
      this.learnBtn.disabled = row.id <= al1.grade;
    }
    let disabled = !!this.api.readOnly;
    if (disabled) {
      this.learnBtn.disabled = true;
    }
    this.hiddenBtn.disabled = disabled;
    a10(this.hiddenBtn, al1.hidden);
    a10(this.hiddenDone, !al1.hidden);
    this.auraBox.classList.toggle("is-on", al1.aura);
    this.auraBox.disabled = !al1.canAura || disabled;
    if (this.shown && this.mcId > 0) {
      this.movie.play("res/data/mc/gugu9jian/" + (this.mcId + 1) + ".swf");
    } else {
      this.movie.stop();
      a10(this.movie.img, true);
    }
    let row2 = this.rows[al1.grade];
    if (row2 && this.learn.visible) {
      let al5 = this.itemInfo(row2.item),
        al6 = al1.have >= row2.itemCount;
      this.learn.show({
        desc: row2.subDesc,
        lucky: al1.lucky,
        luckyMax: row2.luckyMax,
        itemName: al5.name,
        itemIcon: al5.icon,
        itemEnough: al1.have >= 1,
        itemId: row2.item,
        itemHave: al1.have,
        lines: [
          [{ text: es.cond }, { text: es.conds[al1.grade] || es.conds[0], tone: "ok" }],
          [
            { text: es.cost },
            { text: al5.name + row2.itemCount + es.unit, tone: al6 ? "ok" : "bad" },
          ],
          [
            { text: es.zhenqi },
            { text: String(row2.zhenqi), tone: al1.zhenqi >= row2.zhenqi ? "ok" : "bad" },
          ],
          [{ text: es.rate + row2.rateShow / 100 + "%" }],
        ],
      });
    }
  }
};
export { dck, dugu };
