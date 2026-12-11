import "./028-contribute.js";
import {
  $ as buildDialog,
  V as text17,
  W as getPlaceholder,
  X as aej,
  Z as ael,
  aa as buildAbs6,
  ba as buildAbs7,
  ca as getMax,
  da as buildAbs8,
  e as aev,
  ea as getPageText,
  f as aex,
  fa as buildAbs9,
  ga as getAuto,
  ha as buildAbs10,
  i as aeC,
  ia as getPrev,
  j as aeE,
  ja as buildAbs11,
  k as aeG,
  ka as getFilterDrop,
  ma as aeL,
  n as VALUE_018,
  na as aeN,
  o as VALUE_1103,
  p as VALUE_2107,
  q as VALUE_371,
  r as VALUE_435,
  ra as getArea,
  s as VALUE_527,
  sa as buildCell,
  t as aeY,
  ta as aeZ,
  ua as af1,
  v as VALUE_019,
  w as VALUE_1104,
  x as VALUE_2108,
} from "../guild/guild-window.js";
import { e as afd } from "../guild/guild-art.js";
var TAO_BANG_NHANH = "Tạo bang nhanh";
var THEM_10_BOT = "Thêm 10 bot";
var xV = [
  ["帮会名称", 30, "name", 82, false],
  ["现任帮主", 124, "leader", 175, false],
  ["门派", 203, "leaderPartyId", 238, true],
  ["帮中人数", 272, "members", 320, true],
  ["等级总和", 352, "totalLevel", 404, true],
  ["帮旗等级", 448, "level", 512, true],
  ["本周击杀BOSS数", 546, "bossWeek", 635, true],
];
var List = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.sortKey = "";
    this.per = 10;
    this.filter = VALUE_019;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("帮会"),
      width: 680,
      height: 380,
      cls: "gd-list-win",
      onOpen: () => {
        this.query(1);
        env.watch();
        this.render();
      },
      onClose: () => {
        env.menu.close();
        env.watch();
      },
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-list", 10, 2, 660, 301);
    for (let [nav, x, sortKey, listX, fifth] of xV) {
      canvas.appendChild(buildAbs8(getPlaceholder(nav), x, 12, "c-blue50"));
      canvas.appendChild(
        buildAbs11(listX, 16, fifth, () => {
          this.sortKey = sortKey;
          this.selected = 0;
          this.render();
        }),
      );
    }
    this.area = getArea(canvas, "gd-list", 13, 33, 637, 240, 650);
    this.create = buildAbs7(getPlaceholder("创建帮会"), () => {
      if (store.self.id) {
        env.say(getPlaceholder("Banghui_BanghuiListPanelMediator#您已经在帮会内"));
      } else {
        env.toggle("create");
      }
    });
    canvas.appendChild(aex(this.create, 138, 315));
    this.gmBtn = buildAbs7(TAO_BANG_NHANH, () =>
      env.actions.gm(store.self.id ? "guild bot 10" : "guild tao"),
    );
    canvas.appendChild(aex(this.gmBtn, 34, 315));
    aeE(this.gmBtn, true);
    this.prev = buildAbs7(getPlaceholder("上一页"), () => this.query(Math.max(1, this.page() - 1)));
    canvas.appendChild(aex(this.prev, 226, 315));
    this.pageText = getPageText("1/1", 278, 318, 42, 20);
    canvas.appendChild(this.pageText);
    this.next = buildAbs7(getPlaceholder("下一页"), () =>
      this.query(Math.min(this.pages(), this.page() + 1)),
    );
    canvas.appendChild(aex(this.next, 320, 315));
    this.apply = buildAbs7(getPlaceholder("申请入帮"), () => {
      let ala = this.row();
      if (ala) {
        this.applyTo(ala.id);
      }
    });
    canvas.appendChild(aex(this.apply, 396, 315));
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("襄阳归属"), () => env.actions.openPanel("xiangyang")),
        484,
        315,
      ),
    );
    canvas.appendChild(buildAbs8(getPlaceholder("每页"), 24, 283));
    this.perDrop = getFilterDrop(canvas, {
      x: 56,
      y: 281,
      w: 44,
      btnY: 282,
      listX: 55,
      listY: 299,
      listW: 64,
      listH: 85,
      rowW: 56,
      items: af1(),
      onPick: (per) => {
        this.per = per;
        this.query(1);
      },
    });
    canvas.appendChild(buildAbs8(getPlaceholder("显示"), 123, 283));
    this.filterDrop = getFilterDrop(canvas, {
      x: 154,
      y: 281,
      w: 80,
      btnY: 282,
      listX: 154,
      listY: 299,
      listW: 99,
      listH: 65,
      rowW: 89,
      items: [
        { id: VALUE_019, text: getPlaceholder("所有帮会") },
        { id: VALUE_1104, text: getPlaceholder("自动招人帮会") },
        { id: VALUE_2108, text: getPlaceholder("招人验证帮会") },
      ],
      onPick: (filter) => {
        this.filter = filter;
        this.query(1);
      },
    });
    this.auto = getAuto((autoInvite) => env.actions.setAutoInvite(autoInvite));
    canvas.appendChild(aex(this.auto.root, 260, 282));
    canvas.appendChild(
      buildAbs8(getPlaceholder("自动同意任意帮主向本人发出的入帮邀请"), 283, 283, "c-orange"),
    );
    store.on("list", () => this.p.visible && this.render());
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["list"];
  }
  page() {
    return this.env.store.list ? this.env.store.list.page : 1;
  }
  pages() {
    return this.env.store.list ? Math.max(1, this.env.store.list.pages) : 1;
  }
  query(al1) {
    this.selected = 0;
    this.env.store.queryList(this.filter, this.per, al1);
  }
  rows() {
    let list = this.env.store.list,
      rows = list ? list.rows.slice() : [];
    if (this.sortKey) {
      let sortKey = this.sortKey;
      rows.sort((left, right) => (Number(right[sortKey]) || 0) - (Number(left[sortKey]) || 0));
    }
    return rows;
  }
  row() {
    let al1 = this.rows();
    return al1.find((item) => item.id === this.selected) || al1[0] || null;
  }
  applyTo(id) {
    if (this.env.store.self.id) {
      this.env.say(getPlaceholder("Banghui_BanghuiListPanelMediator#不能申请入帮"));
    } else {
      this.env.actions.apply(id);
    }
  }
  openMenu(al1, event) {
    let env = this.env,
      al4 = "Banghui_BanghuiListPanelMediator#";
    env.menu.openAt(
      [
        {
          text: getPlaceholder(al4 + "查看帮主"),
          onPick: () => env.actions.lookPlayer(al1.leaderId),
        },
        { text: getPlaceholder(al4 + "查看帮会"), onPick: () => env.actions.lookGuild(al1.id) },
        { text: getPlaceholder(al4 + "加为好友"), onPick: () => env.actions.addFriend(al1.leader) },
        { text: getPlaceholder(al4 + "申请入帮"), onPick: () => this.applyTo(al1.id) },
      ],
      event,
    );
  }
  render() {
    let store = this.env.store;
    this.auto.set(store.self.autoInvite);
    aeE(this.gmBtn, !this.env.gm);
    if (this.gmBtn.textContent !== (store.self.id ? THEM_10_BOT : TAO_BANG_NHANH)) {
      this.gmBtn.textContent = store.self.id ? THEM_10_BOT : TAO_BANG_NHANH;
    }
    let content = this.area.content;
    aeG(content);
    let al3 = this.rows();
    if (al3.length > 0 && !al3.some((item) => item.id === this.selected)) {
      this.selected = al3[0].id;
    }
    for (let al4 of al3) {
      let tabChat = aev("div", "gd-row gd-row-24");
      aeC(tabChat, "is-selected", al4.id === this.selected);
      buildCell(tabChat, ael(al4.name), 0, 96, "c-blue");
      buildCell(tabChat, ael(al4.leader), 96, 90, al4.leaderOnline ? "c-green" : "c-gray");
      buildCell(tabChat, al4.leaderParty || "", 186, 58);
      buildCell(tabChat, al4.members + "/" + al4.max, 244, 82);
      buildCell(tabChat, String(al4.totalLevel), 328, 83);
      buildCell(
        tabChat,
        "" + al4.level + getPlaceholder("级") + "\x20" + (al4.flagName || ""),
        412,
        112,
        "c-purple",
      );
      buildCell(
        tabChat,
        String(al4.bossWeek || 0),
        527,
        107,
        (al4.bossWeek || 0) === 0 ? "gd-cell-bg" : "",
      );
      aeN(tabChat, al4.name);
      tabChat.addEventListener("click", (event) => {
        this.selected = al4.id;
        this.render();
        this.openMenu(al4, event);
      });
      content.appendChild(tabChat);
    }
    this.area.fit(al3.length * 24);
    this.apply.disabled = al3.length === 0;
    aeZ(this.prev, this.next, this.pageText, this.page(), this.pages());
  }
};
var Create = class {
  constructor(env) {
    this.env = env;
    this.flagId = 1;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("帮会创建"),
      width: 471,
      height: 428,
      cls: "gd-create",
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-create", 10, 2, 451, 350);
    canvas.appendChild(
      buildAbs9(
        [getPlaceholder("输入帮会名称") + "：", getPlaceholder("输入帮会公告") + "："],
        20,
        15,
        "c-orange",
      ),
    );
    canvas.appendChild(buildAbs8(getPlaceholder("输入帮旗名称") + "：", 32, 207, "c-orange"));
    canvas.appendChild(
      buildAbs9(
        [
          getPlaceholder("初始帮旗为一级"),
          "【" + getPlaceholder("可不断升级") + "】",
          ...getPlaceholder("Party_createPanel#帮旗加成").split("\x0a"),
        ],
        15,
        268,
      ),
    );
    let al4 = aej("Party_createPanel#帮旗颜色");
    al4[al4.length - 1] += "：";
    canvas.appendChild(buildAbs9(al4, 334, 254, "gd-lead5"));
    canvas.appendChild(
      buildAbs8(getPlaceholder("Party_createPanel#建立帮会条件"), 12, 366, "c-green"),
    );
    this.name = buildAbs10({
      maxLength: 12,
      placeholder: getPlaceholder("帮会名称2-6个字"),
      onEnter: () => this.submit(),
      onEscape: () => dialog.close(),
    });
    this.name.root.classList.add("gd-bare");
    canvas.appendChild(aex(this.name.root, 115, 13, 240, 20));
    canvas.appendChild(
      aex(
        getMax(getPlaceholder("检测重名"), () => {
          let name = this.name.input.value;
          if (name.length < 2) {
            env.alert.tell(getPlaceholder("帮会名字最少两个字"));
          } else {
            env.actions.checkName(name);
          }
        }),
        365,
        13,
      ),
    );
    this.notice = buildAbs10({
      multiline: true,
      maxLength: 400,
      placeholder: getPlaceholder("在此输入公告"),
      onEscape: () => dialog.close(),
    });
    this.notice.root.classList.add("gd-bare");
    canvas.appendChild(aex(this.notice.root, 23, 53, 427, 113));
    this.flagName = buildAbs10({
      maxLength: 12,
      placeholder: getPlaceholder("帮旗名字2-6字"),
      onEnter: () => this.submit(),
      onEscape: () => dialog.close(),
    });
    this.flagName.root.classList.add("gd-bare");
    canvas.appendChild(aex(this.flagName.root, 37, 228, 103, 20));
    this.flag = aex(aev("img", "gd-abs gd-flag"), 176, 200);
    this.flag.alt = "";
    this.flag.draggable = false;
    canvas.appendChild(this.flag);
    this.prev = getPrev("prev", 195, 326, () => this.pickFlag(this.flagId - 1));
    canvas.appendChild(this.prev);
    this.pageText = getPageText("1/4", 215, 328, 36, 20);
    canvas.appendChild(this.pageText);
    this.next = getPrev("next", 250, 326, () => this.pickFlag(this.flagId + 1));
    canvas.appendChild(this.next);
    let max = getMax(getPlaceholder("颜色还原"), () => {});
    max.disabled = true;
    canvas.appendChild(aex(max, 350, 326));
    let abs = buildAbs7(getPlaceholder("创建"), () => this.submit());
    abs.classList.add("gd-centered");
    canvas.appendChild(aex(abs, 415.5, 364));
    this.pickFlag(1);
    env.store.on("nameok", (payload) => {
      if (this.p.visible && payload.ok) {
        env.say(
          getPlaceholder("Banghui_BanghuiCreatPanelMediator#帮会名可以使用", payload.name),
          0,
        );
      }
    });
  }
  pickFlag(al1) {
    this.flagId = Math.min(4, Math.max(1, al1));
    afd(this.flag, 10 + this.flagId);
    this.prev.disabled = this.flagId === 1;
    this.next.disabled = this.flagId === 4;
    this.pageText.textContent = this.flagId + "/4";
  }
  submit() {
    let env = this.env,
      al2 = this.name.input.value,
      al3 = this.notice.input.value,
      al4 = this.flagName.input.value;
    if (al2.length > 6 || al2.length < 2) {
      env.alert.tell(getPlaceholder("帮会名字不符合"));
      return;
    }
    if (al3.length === 0) {
      env.alert.tell(getPlaceholder("请输入公告"));
      return;
    }
    if (al4.length > 6 || al4.length < 2) {
      env.alert.tell(getPlaceholder("帮旗名字不符合"));
      return;
    }
    env.actions.create(al2, al3, al4, this.flagId);
  }
  done() {
    this.name.input.value = "";
    this.notice.input.value = "";
    this.flagName.input.value = "";
    this.pickFlag(1);
    this.p.close();
  }
};
var _V = [
  ["成员名称", 49, "name", 88, false],
  ["等级", 117, "level", 138, true],
  ["职务", 155, "rank", 182, false],
  ["帮中昵称", 216, "title", 266, false],
  ["武功层数", 306, "kungfu", 338, true],
  ["经脉进度", 364, "jingmai", 413, true],
  ["成就进度", 438, "chengjiu", 486, true],
  ["城战声望", 507, "shengwang", 557, true],
  ["本周BOSS", 580, "boss", 630, true],
];
var NUMBERS9 = { level: 1, kungfu: 2, jingmai: 3, chengjiu: 4, shengwang: 5, boss: 6 };
var hl = (al1) => Number(al1) || 0;
var Members = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.sortKey = "";
    this.per = 10;
    this.filter = 2;
    this.pageNo = 1;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("成员信息管理"),
      width: 680,
      height: 380,
      cls: "gd-members",
      onOpen: () => {
        this.pageNo = 1;
        this.selected = 0;
        env.watch();
        this.render();
      },
      onClose: () => {
        env.menu.close();
        env.watch();
      },
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-members", 10, 2, 660, 301);
    for (let [nav, x, sortKey, listX, fifth] of _V) {
      canvas.appendChild(buildAbs8(getPlaceholder(nav), x, 12, "c-blue50"));
      canvas.appendChild(
        buildAbs11(listX, 16, fifth, () => {
          this.sortKey = sortKey;
          this.selected = 0;
          this.render();
        }),
      );
    }
    this.area = getArea(canvas, "gd-list", 13, 33, 637, 240, 650);
    this.gmBots = buildAbs7("Thêm 10 bot", () => env.actions.gm("guild bot 10"));
    canvas.appendChild(aex(this.gmBots, 20, 315));
    aeE(this.gmBots, true);
    this.add = buildAbs7(getPlaceholder("添加成员"), () => env.open("search"));
    aeL(this.add, () => getPlaceholder("只有帮主和副帮主可以添加成员"));
    canvas.appendChild(aex(this.add, 117, 315));
    this.remove = buildAbs7(getPlaceholder("开除出帮"), () => {
      let alb = this.row();
      if (alb) {
        env.alert.ask(
          getPlaceholder("您确认开除玩家") + "：" + alb.name + "?",
          () => env.actions.kick(alb.id),
          getPlaceholder("开除"),
          getPlaceholder("取消"),
        );
      }
    });
    aeL(this.remove, () => getPlaceholder("只有帮主和副帮主可以开除成员"));
    canvas.appendChild(aex(this.remove, 193, 315));
    this.prev = buildAbs7(getPlaceholder("上一页"), () => this.turn(-1));
    canvas.appendChild(aex(this.prev, 269, 315));
    this.pageText = getPageText("1/1", 322, 319, 42, 20);
    canvas.appendChild(this.pageText);
    this.next = buildAbs7(getPlaceholder("下一页"), () => this.turn(1));
    canvas.appendChild(aex(this.next, 364, 315));
    let abs = buildAbs7(getPlaceholder("解散帮会"), () => {
      env.alert.ask(
        [
          getPlaceholder("您确认要解散帮会吗？"),
          { text: getPlaceholder("解散后，将无法恢复!"), cls: "c-red" },
        ],
        () => env.actions.disband(),
        getPlaceholder("解散"),
        getPlaceholder("取消"),
      );
    });
    aeL(abs, () => getPlaceholder("只有帮主有限解散帮会"));
    canvas.appendChild(aex(abs, 440, 315));
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("退出本帮"), () => {
          env.alert.ask(
            [
              getPlaceholder("您确认要退出帮会吗？"),
              getPlaceholder("退出帮会后将不再享受帮旗带来的属性加成"),
            ],
            () => env.actions.leave(),
            getPlaceholder("退出"),
            getPlaceholder("取消"),
          );
        }),
        540,
        315,
      ),
    );
    canvas.appendChild(buildAbs8("\u3000\u3000" + getPlaceholder("每页"), 0, 281));
    getFilterDrop(canvas, {
      x: 58,
      y: 281,
      w: 44,
      btnY: 281,
      listX: 57,
      listY: 299,
      listW: 64,
      listH: 85,
      rowW: 56,
      items: af1(),
      onPick: (per) => {
        this.per = per;
        this.pageNo = 1;
        this.render();
      },
    });
    canvas.appendChild(buildAbs8(getPlaceholder("显示"), 125, 281));
    getFilterDrop(canvas, {
      x: 157,
      y: 281,
      w: 46,
      btnX: 202,
      btnY: 281,
      listX: 152,
      listY: 299,
      listW: 69,
      listH: 65,
      rowW: 61,
      items: [
        { id: 2, text: getPlaceholder("所有") },
        { id: 1, text: getPlaceholder("在线") },
        { id: 0, text: getPlaceholder("离线") },
      ],
      onPick: (filter) => {
        this.filter = filter;
        this.pageNo = 1;
        this.render();
      },
    });
    this.auto = getAuto((autoJoin) => env.actions.setAutoJoin(autoJoin));
    canvas.appendChild(aex(this.auto.root, 260, 282));
    canvas.appendChild(
      buildAbs8(getPlaceholder("自动同意任意玩家向本帮发出的入帮申请"), 283, 283, "c-orange"),
    );
    canvas.appendChild(getPageText(text17, 445, 283, 220, 20, "gd-500 c-red"));
    store.on("members", () => this.p.visible && this.render());
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["members"];
  }
  all() {
    let members = this.env.store.members,
      al2 = (members ? members.list : []).filter(
        (item) => this.filter === 2 || (this.filter === 1) === item.online,
      );
    if (this.sortKey) {
      let sortKey = this.sortKey;
      al2.sort((left, right) => hl(right[sortKey]) - hl(left[sortKey]));
    }
    return al2;
  }
  pages() {
    return Math.max(1, Math.ceil(this.all().length / this.per));
  }
  turn(al1) {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo + al1));
    this.selected = 0;
    this.render();
  }
  rows() {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo));
    return this.all().slice((this.pageNo - 1) * this.per, this.pageNo * this.per);
  }
  row() {
    let al1 = this.rows();
    return al1.find((item) => item.id === this.selected) || al1[0] || null;
  }
  openMenu(al1, event) {
    let env = this.env,
      al4 = "Banghui_BanghuiMemberListPanelMediator#",
      al5 = (al6) => () => env.actions.setRank(al1.id, al6);
    env.menu.openAt(
      [
        { text: getPlaceholder(al4 + "查看资料"), onPick: () => env.actions.lookPlayer(al1.id) },
        { text: getPlaceholder(al4 + "加为好友"), onPick: () => env.actions.addFriend(al1.name) },
        {
          text: getPlaceholder(al4 + "更改职务"),
          onPick: () => {
            if (env.store.self.rank !== VALUE_1103) {
              env.say(getPlaceholder(al4 + "只有帮主有权限更改职务"));
              return;
            }
            env.menu.openAt(
              [
                {
                  text: getPlaceholder(al4 + "禅让帮主"),
                  onPick: () =>
                    env.alert.ask(
                      getPlaceholder(al4 + "确认将帮主禅让给", al1.name),
                      al5(VALUE_1103),
                    ),
                },
                { text: getPlaceholder(al4 + "任命副帮主"), onPick: al5(VALUE_2107) },
                { text: getPlaceholder(al4 + "任命大长老"), onPick: al5(VALUE_371) },
                { text: getPlaceholder(al4 + "任命大师兄"), onPick: al5(VALUE_435) },
                { text: getPlaceholder(al4 + "任命大师姐"), onPick: al5(VALUE_527) },
                { text: getPlaceholder(al4 + "任命帮众"), onPick: al5(VALUE_018) },
              ],
              event,
            );
          },
        },
        {
          text: getPlaceholder(al4 + "更改称号"),
          onPick: () => {
            if (env.store.self.rank !== VALUE_018) {
              env.panels.title.show(al1);
            } else {
              env.say(getPlaceholder(al4 + "您的权限不足"));
            }
          },
        },
      ],
      event,
    );
  }
  render() {
    let store = this.env.store,
      members = store.members;
    aeE(this.gmBots, !this.env.gm);
    this.auto.set(members ? members.autoJoin : false);
    this.auto.enable(store.self.rank === VALUE_1103);
    let content = this.area.content;
    aeG(content);
    let al4 = this.rows();
    if (al4.length > 0 && !al4.some((item) => item.id === this.selected)) {
      this.selected = al4[0].id;
    }
    for (let al5 of al4) {
      let tabChat = aev("div", "gd-row gd-row-24");
      aeC(tabChat, "is-selected", al5.id === this.selected);
      let buildGray = (al9) => (al5.online ? al9 : "c-gray"),
        al8 = (al9) => (hl(al5[al9]) === NUMBERS9[al9] ? " gd-cell-bg" : "");
      buildCell(tabChat, ael(al5.name), 0, 92, buildGray("c-green"));
      buildCell(tabChat, String(al5.level), 92, 47, buildGray("") + al8("level"));
      buildCell(tabChat, aeY(al5.rank), 140, 52, buildGray("c-purple"));
      buildCell(tabChat, ael(al5.title), 192, 82, buildGray("c-blue"));
      buildCell(tabChat, String(hl(al5.kungfu)), 275, 71, buildGray("") + al8("kungfu"));
      buildCell(tabChat, String(hl(al5.jingmai)), 345, 73, buildGray("") + al8("jingmai"));
      buildCell(tabChat, String(hl(al5.chengjiu)), 418, 73, buildGray("") + al8("chengjiu"));
      buildCell(tabChat, String(hl(al5.shengwang)), 492, 73, buildGray("") + al8("shengwang"));
      buildCell(tabChat, String(hl(al5.boss)), 565, 73, buildGray("c-red") + al8("boss"));
      aeN(tabChat, al5.name);
      tabChat.addEventListener("click", (event) => {
        this.selected = al5.id;
        this.render();
        this.openMenu(al5, event);
      });
      content.appendChild(tabChat);
    }
    this.area.fit(al4.length * 24);
    this.remove.disabled = al4.length === 0;
    aeZ(this.prev, this.next, this.pageText, this.pageNo, this.pages());
  }
};
export { Create, List, Members };
