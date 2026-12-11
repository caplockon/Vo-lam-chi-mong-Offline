import "./1-data.js";
import {
  McNext,
  PACKET,
  Panel,
  anqiPath,
  buildBar,
  buildBtn,
  buildBtn2,
  buildItem,
  buildT,
  g,
  getPrev,
  getTextContent,
  getUseCheck,
  h,
  k,
  p,
} from "./1-data.js";
function getBooks(reader) {
  let list = [];
  for (let P = reader.u8(); P > 0 && !reader.bad; P--) {
    list.push(reader.i32());
  }
  return list;
}
function getSlots(reader) {
  return [
    { item: reader.i32(), count: reader.i32() },
    { item: reader.i32(), count: reader.i32() },
  ];
}
function readRecord4(reader) {
  let record = {
    id: reader.i32(),
    use: reader.u8() === 1,
    visible: reader.u8() === 1,
    lucky: reader.i32(),
    books: [],
    slots: [],
  };
  record.books = getBooks(reader);
  record.slots = getSlots(reader);
  return record;
}
function readRecord5(reader) {
  return { op: reader.u8(), status: reader.u8(), value: reader.i32() };
}
function readRecord6(reader) {
  let record = {
    roleId: reader.u32(),
    name: reader.str(),
    id: reader.i32(),
    use: reader.u8() === 1,
    books: [],
    slots: [],
  };
  record.books = getBooks(reader);
  record.slots = getSlots(reader);
  return record;
}
function readRecord7(reader) {
  return {
    id: reader.u8(),
    progress: reader.i32(),
    luck: reader.i32(),
    use: reader.u8() === 1,
    visible: reader.u8() === 1,
    state: reader.u8(),
    next: reader.u8(),
  };
}
function readRecord8(reader) {
  return {
    roleId: reader.u32(),
    name: reader.str(),
    id: reader.u8(),
    progress: reader.i32(),
    use: reader.u8() === 1,
  };
}
function readRecord9(reader) {
  let record = { level: reader.i32(), owner: reader.u32(), targets: [] };
  for (let P = reader.u8(); P > 0 && !reader.bad; P--) {
    record.targets.push(reader.u32());
  }
  return record;
}
function readRecord10(reader) {
  let record = {
    kind: reader.u8(),
    skill: reader.i32(),
    owner: reader.u32(),
    x: 0,
    y: 0,
    target: 0,
  };
  if (record.kind === 3) {
    record.target = reader.u32();
  } else {
    record.x = reader.i16();
    record.y = reader.i16();
  }
  return record;
}
function readRecord11(reader) {
  return { anqi: reader.u8() === 1, bow: reader.u8() === 1, xiao: reader.u8() === 1 };
}
function readRecord12(reader) {
  let map = new Map();
  for (let P = reader.u8(); P > 0 && !reader.bad; P--) {
    let R = reader.i32();
    map.set(R, reader.i32());
  }
  return map;
}
var VALUE_500 = 500;
var LABELS2 = Object.freeze({
  trainTitle: "Tăng tốc tu luyện",
  trainLabels: "Tên: \nCấp: \nĐộ luyện: ",
  trainHint: "Tăng 50 điểm độ luyện, tiêu hao 1 Đá Ám Khí",
  train: "Tăng tốc",
  useAll: "Dùng tất cả",
  cancel: "Hủy",
  useAllAsk: "Bạn muốn dùng hết Đá Tăng Tốc trong túi không?",
  notice: "Chú ý",
  gradeUnit: "Cấp",
  upTitle: "Nâng cấp",
  name: "Tên:",
  grade: "Cấp:",
  level: "Cấp: ",
  full: "Đã nâng cấp",
  failHint:
    "Nếu nâng cấp thất bại sẽ tăng điểm may mắn, giúp tăng\ntỷ lệ thành công cho lần nâng cấp sau.",
  costTitle: "Lần này tiêu hao:",
  costLabels: "Đồng: \nC.Khí: \nV.Phẩm: ",
  rateTitle: "Tỷ lệ thành công lần này: ",
  luckTitle: "Điểm may mắn: ",
  after: "Sau khi nâng cấp nhận được:",
  start: "Nâng cấp",
  auto: "Tự động",
  stop: "Dừng",
  autoOk: "Mở tự nâng cấp",
  autoOn: "Đã bắt đầu tự động",
  autoOff: "Đã đừng tự động",
  autoOffRight: "Đã ngừng tự động thăng cấp!",
  upOk: "Thăng cấp Ám Khí thành công",
  autoAsk: "Bạn muốn tự động dùng Bia Ám Khí trong túi để thăng cấp Ám Khí?",
  autoRules:
    "\nHệ thống sẽ dừng quá trình tự động thăng cấp trong những trường hợp sau: \n1. Đạo cụ thăng cấp còn trong Túi đã dùng hết\n2. Đồng dùng để thăng cấp t",
  luckKept: "Điểm may mắn tích lũy lần này: $0 điểm",
});
var u = LABELS2;
function Lt(env) {
  let hidden = env.store.hidden;
  return (hidden && hidden.have && env.data.hiddenById.get(hidden.id)) || null;
}
var Train = class {
  constructor(env) {
    this.env = env;
    this.panel = new Panel(env.ui, "wp-anqi-train", u.trainTitle, 320, 170, true);
    let body = this.panel.body;
    body.append(p(h("div", "wp-art wp-anqi-tisu-bg"), 10, 2));
    buildT(body, 90, 11, "wp-c-blue20 wp-lead-6", u.trainLabels);
    this.values = buildT(body, 152, 8, "wp-lead-7");
    this.itemHost = p(h("div", "wp-item-host"), 32, 32);
    body.append(this.itemHost);
    buildT(body, 82, 76, "wp-c-green", u.trainHint);
    buildBtn2(body, 32, 105, u.train, () => {
      env.store.hiddenTrain(1);
      this.panel.setOpen(false);
    });
    buildBtn2(body, 140, 105, u.useAll, () => {
      env.confirm.ask(
        [u.useAllAsk],
        () => {
          env.store.hiddenTrain(2);
          this.panel.setOpen(false);
        },
        { title: u.notice },
      );
    });
    buildBtn2(body, 245, 105, u.cancel, () => this.panel.setOpen(false));
  }
  show() {
    this.panel.setOpen(true);
    this.render();
  }
  render() {
    if (!this.panel.open) {
      return;
    }
    let I = Lt(this.env);
    if (!I) {
      this.panel.setOpen(false);
      return;
    }
    let { store, data } = this.env,
      hidden = store.hidden;
    k(this.values, [
      I.name,
      "\x0a",
      I.grade + u.gradeUnit,
      "\x0a",
      hidden.level + "/" + hidden.levelMax,
    ]);
    let count = store.count(PACKET.hiddenStone);
    this.itemHost.replaceChildren(
      buildItem(data.itemIcon(PACKET.hiddenStone), {
        count: count,
        gray: count <= 0,
        itemId: PACKET.hiddenStone,
      }),
    );
  }
};
var Upgrade = class {
  constructor(env) {
    this.env = env;
    this.auto = false;
    this.timer = 0;
    this.panel = new Panel(env.ui, "wp-anqi-up", u.upTitle, 450, 365, true);
    this.panel.onClose = () => this.closed();
    let body = this.panel.body;
    body.append(p(h("div", "wp-art wp-anqi-tupo-bg"), 10, 2));
    this.mcNow = new McNext("");
    this.mcNext = new McNext("");
    body.append(p(this.mcNow.root, 17, 13), p(this.mcNext.root, 17, 156));
    body.append(
      p(h("div", "wp-art wp-anqi-kuang"), 14, 7),
      p(h("div", "wp-art wp-anqi-kuang"), 14, 150),
    );
    body.append(p(h("div", "wp-art wp-anqi-arrow"), 65, 127));
    buildT(body, 153, 15, "wp-c-blue20", u.name);
    this.name = buildT(body, 206, 13, "wp-center", "", 90);
    buildT(body, 331, 15, "wp-c-blue20", u.grade);
    this.grade = buildT(body, 362, 13, "wp-center", "", 65);
    buildT(body, 153, 37, "wp-c-blue20", u.level);
    this.levelBar = buildBar(body, 230, 40, 95, 12, { number: false });
    buildT(body, 227, 37, "wp-center", u.full, 95);
    buildT(body, 153, 65, "wp-c-orange", u.failHint, 290);
    buildT(body, 153, 150, "wp-c-orange", u.costTitle);
    buildT(body, 153, 167, "wp-lead-4", u.costLabels);
    this.costs = buildT(body, 195, 167, "wp-lead-4");
    buildT(body, 305, 150, "wp-c-orange", u.rateTitle);
    this.rateBar = buildBar(body, 311, 174, 113, 5, { percent: true });
    buildT(body, 305, 198, "wp-c-orange", u.luckTitle);
    this.luckBar = buildBar(body, 311, 222, 113, 5);
    buildT(body, 153, 242, "wp-c-green", u.after);
    buildT(body, 153, 264, "wp-c-green", u.name);
    this.nextName = buildT(body, 207, 262, "wp-center", "", 90);
    buildT(body, 331, 264, "wp-c-green", u.grade);
    this.nextGrade = buildT(body, 350, 262, "wp-center", "", 61);
    this.startBtn = buildBtn2(body, 130, 298, u.start, () => {
      this.stopAuto();
      env.store.hiddenUpgrade();
    });
    this.autoBtn = buildBtn2(body, 225, 298, u.auto, () => this.toggleAuto());
  }
  show() {
    this.panel.setOpen(true);
    this.mcNow.play();
    this.mcNext.play();
    this.render();
  }
  closed() {
    this.stopAuto();
    this.mcNow.stop();
    this.mcNext.stop();
    let hidden = this.env.store.hidden;
    if (hidden && hidden.needUpgrade && hidden.luck > 0) {
      this.env.notice(u.luckKept.replace("$0", String(hidden.luck)));
    }
  }
  render() {
    if (!this.panel.open) {
      return;
    }
    let { store, data } = this.env,
      hidden = store.hidden,
      R = Lt(this.env),
      T = R ? data.hiddenNext(R.id) : null;
    if (!R || !T || !hidden.needUpgrade) {
      this.panel.setOpen(false);
      return;
    }
    this.name.textContent = R.name;
    this.grade.textContent = String(R.grade);
    this.levelBar.set(hidden.progress, R.mastery);
    let Y = store.count(R.upGoodsId) + store.count(PACKET.advanced),
      buildCGreen = (a2) => (a2 ? "wp-c-green" : "wp-c-red");
    k(this.costs, [
      [buildCGreen(store.attr.copper >= R.upCopper), String(R.upCopper)],
      "\x0a",
      [buildCGreen(store.zhenqi < 0 || store.zhenqi >= R.upZhenqi), String(R.upZhenqi)],
      "\x0a",
      [buildCGreen(Y >= R.upGoodsCount), data.itemName(R.upGoodsId) + "×" + R.upGoodsCount],
    ]);
    this.rateBar.set(R.upRate, 10000);
    let a1 = R.upMaxCnt * 5;
    this.luckBar.set(Math.min(hidden.luck, a1), a1);
    this.nextName.textContent = T.name;
    this.nextGrade.textContent = String(T.grade);
    this.mcNow.show(anqiPath(R.grade));
    this.mcNext.show(anqiPath(T.grade));
  }
  toggleAuto() {
    if (this.auto) {
      this.stopAuto();
      return;
    }
    this.env.confirm.ask(
      [
        ["wp-c-red", u.autoAsk],
        ["wp-c-blue", u.autoRules],
      ],
      () => {
        if (this.panel.open) {
          this.auto = true;
          this.autoBtn.textContent = u.stop;
          this.env.notice(u.autoOn);
          this.env.store.hiddenUpgrade();
        }
      },
      { okLabel: u.autoOk },
    );
  }
  stopAuto(I = false) {
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.auto) {
      this.auto = false;
      this.autoBtn.textContent = u.auto;
      if (!I) {
        this.env.notice(u.autoOff, 22);
        this.env.notice(u.autoOffRight, 5);
      }
    }
  }
  onResult(I) {
    if (I.op === 4) {
      if (I.status === 1) {
        this.env.notice(u.upOk);
        this.stopAuto(true);
        return;
      }
      if (this.auto) {
        if (I.next === 2 && this.panel.open) {
          clearTimeout(this.timer);
          this.timer = setTimeout(() => {
            this.timer = 0;
            if (this.auto && this.panel.open) {
              this.env.store.hiddenUpgrade();
            }
          }, VALUE_500);
        } else {
          this.stopAuto();
        }
      }
    }
  }
};
var LABELS3 = Object.freeze({
  intro0: "Ám khí sẽ tự động thi triển.",
  intro1: " Mỗi lần phát ra ám khí, độ luyện sẽ tăng 1 điểm.",
  intro2: " Khi độ luyện đầy cần phải nâng lên cảnh giới cao hơn.",
  topLabels: "Ám khí hiện tại: \nTiến độ luyện:\nCấp luyện:\nTỷ lệ phát ra:",
  none: "Chưa có ám khí",
  levelUnit: " (cấp)",
  use: "Sử dụng ám khí",
  prev: "Trước",
  next: "Sau",
  bottomLabels:
    "Tên:\nTiến độ: \nCấp luyện:\nCách nhận:\nSức tấn công:\nCự ly:\nTỷ lệ phát ra:\nĐặc thù:",
  grade: "Cấp:",
  gradeUnit: "cấp",
  targets: "Số mục tiêu:",
  tile: "ô",
  quest: "Nhiệm vụ tại NPC [Trưởng Lão].",
  train: "Tăng tốc",
  upgrade: "Nâng cấp",
  untrained: "Chưa luyện",
  full: "Đã nâng cấp",
  done: "Đạt",
  attrOk: "Ám khí đã kích hoạt thành công thuộc tính tấn công ẩn +1000",
  grant: "Thử nghiệm",
});
var m = LABELS3;
var PageView = class {
  constructor(env) {
    this.env = env;
    this.active = false;
    this.shown = -1;
    this.lastGrade = 0;
    this.root = h("div", "wp-page wp-anqi hidden");
    let root = this.root;
    this.mc = new McNext("");
    root.append(p(this.mc.root, 16, 186), p(h("div", "wp-art wp-anqi-kuang"), 13, 180));
    k(buildT(root, 11, 10, "wp-c-blue20 wp-lead-4", "", 180), [
      m.intro0,
      ["wp-c-green", m.intro1],
      ["wp-c-red", m.intro2],
    ]);
    buildT(root, 197, 12, "wp-c-orange wp-lead-8", m.topLabels);
    this.topValues = buildT(root, 307, 11, "wp-center wp-lead-8", "", 88);
    this.topProgress = buildT(root, 307, 36, "wp-center", "", 88);
    this.useCheck = getUseCheck(root, 205, 106, 230, 108, m.use, (P) => env.store.hiddenUse(P));
    this.prev = getPrev(root, 204, 135, false, m.prev, () => this.turn(-1));
    this.pageText = p(h("div", "wp-page-num"), 225, 135, 34, 16);
    root.append(this.pageText);
    this.next = getPrev(root, 262, 135, true, m.next, () => this.turn(1));
    this.grantBtn = buildBtn(root, 330, 133, m.grant, () => env.store.hiddenGrant());
    g(this.grantBtn, true);
    buildT(root, 145, 172, "wp-c-blue wp-lead-6h", m.bottomLabels);
    this.info = buildT(root, 213, 170, "wp-lead-7h");
    this.info2 = buildT(root, 213, 260, "wp-lead-5");
    this.progress = buildT(root, 213, 193, "");
    buildT(root, 316, 172, "wp-c-blue", m.grade);
    this.gradeText = buildT(root, 342, 170, "");
    this.targetLabel = buildT(root, 260, 292, "wp-c-blue", m.targets);
    this.targetText = buildT(root, 342, 292, "");
    this.special = buildT(root, 213, 320, "");
    this.slots = p(h("div", "wp-slots"), 214, 322);
    root.append(this.slots);
    this.bar = buildBar(root, 223, 221, 93, 12);
    this.barText = buildT(root, 223, 218, "wp-center", "", 93);
    this.trainBtn = buildBtn(root, 341, 194, m.train, () => this.train.show());
    this.upBtn = buildBtn(root, 341, 218, m.upgrade, () => this.upgrade.show());
    this.train = new Train(env);
    this.upgrade = new Upgrade(env);
  }
  setActive(active) {
    if (this.active !== active) {
      this.active = active;
      g(this.root, !active);
      if (active) {
        this.shown = -1;
        this.mc.play();
        this.env.store.requestHidden();
        this.render();
      } else {
        this.mc.stop();
        this.train.panel.setOpen(false);
        this.upgrade.panel.setOpen(false);
      }
    }
  }
  turn(I) {
    let hiddenGradeCount = this.env.data.hiddenGrades.length;
    this.shown = Math.max(0, Math.min(hiddenGradeCount - 1, this.shown + I));
    this.render();
  }
  onStore(I, N) {
    if (I === "reset") {
      this.lastGrade = 0;
      this.shown = -1;
    }
    if (I === "hiddenResult") {
      if (N.op === 5 && N.status === 1) {
        this.env.notice(m.attrOk);
      }
      this.upgrade.onResult(N);
      return;
    }
    if (I === "hidden") {
      let hidden = N.have ? this.env.data.hiddenById.get(N.id) : null;
      if (hidden && this.lastGrade !== hidden.grade) {
        this.lastGrade = hidden.grade;
        this.shown = -1;
      }
    }
    if (I === "hidden" || I === "bag" || I === "attr" || I === "reset") {
      this.render();
    }
    if (I === "reset") {
      this.lastGrade = 0;
      this.shown = -1;
    }
  }
  render() {
    let { store, data } = this.env;
    if (!this.active || !data.ready) {
      return;
    }
    let hidden = store.hidden,
      flag = !!(hidden && hidden.have),
      hidden2 = (flag && data.hiddenById.get(hidden.id)) || null,
      hiddenGrades = data.hiddenGrades;
    if (this.shown < 0 || this.shown >= hiddenGrades.length) {
      this.shown = hidden2 ? hidden2.grade - 1 : 0;
    }
    if (hidden2) {
      k(this.topValues, [
        ["wp-c-green", hidden2.name],
        "\x0a\x0a",
        Math.min(hidden.level, hidden.levelMax) + "/" + hidden.levelMax + m.levelUnit,
        "\x0a",
        hidden2.tribLv / 100 + "%",
      ]);
      this.topProgress.textContent = hidden.progress + "/" + hidden2.mastery;
    } else {
      k(this.topValues, [m.none]);
      this.topProgress.textContent = "";
    }
    let flag2 = !!this.env.readOnly;
    this.useCheck.set(flag && hidden.use);
    this.useCheck.setEnabled(flag && !flag2);
    g(this.grantBtn, flag || !this.env.gm || flag2);
    let hiddenGrade = hiddenGrades[this.shown],
      list;
    if (hidden2 && hiddenGrade.grade === hidden2.grade) {
      hiddenGrade = hidden2;
      list = [hidden.progress, hidden2.mastery, hidden.level, hidden.levelMax, true];
    } else {
      if (hidden2 && hidden2.grade > hiddenGrade.grade) {
        list = [hiddenGrade.mastery, hiddenGrade.mastery, 2, 1, true];
      } else {
        list = [0, hiddenGrade.mastery, 0, 0, false];
      }
    }
    this.pageText.textContent = this.shown + 1 + "/" + hiddenGrades.length;
    this.prev.disabled = !flag || flag2 || this.shown === 0;
    this.next.disabled = !flag || flag2 || this.shown === hiddenGrades.length - 1;
    this.mc.show(anqiPath(this.shown + 1));
    if (flag) {
      k(this.info, [hiddenGrade.name, "\n\n\n", ["wp-c-green", hiddenGrade.method]]);
      k(this.info2, [
        getTextContent(store.attr.atk, hiddenGrade.coef),
        "\x0a",
        hiddenGrade.attackDis + m.tile,
        "\x0a",
        hiddenGrade.tribLv / 100 + "%",
      ]);
      this.progress.textContent = list[0] + "/" + list[1];
      this.gradeText.textContent = hiddenGrade.grade + m.gradeUnit;
      this.targetText.textContent = String(hiddenGrade.attackTargets);
      this.special.textContent = hiddenGrade.spcialDesc || "";
    } else {
      k(this.info, ["\n\n\n", ["wp-c-green", m.quest]]);
      for (let a3 of [this.info2, this.progress, this.gradeText, this.targetText, this.special]) {
        a3.textContent = "";
      }
    }
    this.renderSlots(flag ? hiddenGrade.buffs : []);
    this.renderLevel(flag, list);
    this.train.render();
    this.upgrade.render();
    this.env.tip.hideIfDetached();
  }
  renderLevel(flag, list) {
    let [first, second, third, fourth, fifth] = list;
    g(this.bar.root, !flag);
    this.trainBtn.textContent = m.train;
    this.upBtn.textContent = m.upgrade;
    this.trainBtn.disabled = !(first < second);
    this.upBtn.disabled = true;
    this.barText.textContent = "";
    this.bar.setColor("red");
    this.bar.showNumber(true);
    if (third < fourth) {
      this.bar.set(third, fourth);
    } else {
      if (third === fourth) {
        this.bar.set(third, fourth);
        if (first === second) {
          this.bar.showNumber(false);
          this.barText.textContent = m.full;
          this.upBtn.disabled = third >= this.env.data.hidden.length;
        }
      } else {
        this.bar.setColor("green");
        this.bar.showNumber(false);
        this.bar.set(fourth, fourth);
        this.barText.textContent = m.done;
      }
    }
    if (!flag || !fifth) {
      this.trainBtn.disabled = true;
      this.upBtn.disabled = true;
      this.trainBtn.textContent = m.untrained;
      this.upBtn.textContent = m.untrained;
    }
    g(this.trainBtn, !!this.env.readOnly);
    g(this.upBtn, !!this.env.readOnly);
  }
  renderSlots(I) {
    let list = [];
    I.forEach((id, index) => {
      let buff = this.env.data.buffById.get(id),
        slotElement = p(h("div", "wp-slot"), 40 * index, 0),
        item = buildItem(buff ? buff.icon : 0);
      slotElement.append(item);
      let a1 = this.env.skills ? this.env.skills() : null;
      if (a1 && a1.bindTip) {
        a1.bindTip(slotElement, () => ({ skill: { id: id, isLearn: 1, isAnqiSkill: 1 } }));
      } else {
        if (buff) {
          this.env.tip.attach(slotElement, () => [["wp-c-orange", buff.name], "\x0a", buff.des]);
        }
      }
      list.push(slotElement);
    });
    this.slots.replaceChildren(...list);
  }
};
export {
  LABELS2,
  LABELS3,
  PageView,
  readRecord10,
  readRecord11,
  readRecord12,
  readRecord4,
  readRecord5,
  readRecord6,
  readRecord7,
  readRecord8,
  readRecord9,
};
