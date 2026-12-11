import { a as buildI, b as buildT, d as m, h as getArea } from "../guild-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  M as buildLopChuGiai,
  ba as getHead,
  p as ab,
  q as ac,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { a as af } from "../guild-info-page.js";
import { W as getPlaceholder, X as ai, Z as ak, o as VALUE_1, t as ar } from "../guild-window.js";
import "../../core/list-row.js";
import "../../ui-kit/window-bands.js";
import { d as iconPath, e as av } from "../guild-art.js";
import { c as aw, d as ax } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import { l as ay } from "../../chat/emotes.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../hud/hud-frame.js";
import "../../core/data-fetch.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import { q as aA } from "../../ui-kit/art-loader.js";
import "../../login/character-creation.js";
import "../../character/avatar-head-url.js";
import "../../ui-kit/touch-mode.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var TAB_4 = 4;
function Mt(buff, aC) {
  buff.style.backgroundImage = aC ? 'url("' + aC + "\x22)" : "";
}
var Info = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.lookId = 0;
    this.editing = false;
    let win = getWin({
      tieuDe: getPlaceholder("帮会"),
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mbh-info",
      onDong: () => this.onClose(),
    });
    this.win = win;
    this.p = m(win, { onOpen: () => this.refresh(), onClose: () => this.onClose() });
    let vao = win.el;
    buildBang({ x: 94, y: 87, w: 1088, h: 579, vao: vao });
    buildI(vao, "nen-info", 294, 97, 900, 559);
    let aF = (placeholder, aK) => () => (this.isOwn() ? aK() : env.say(placeholder)),
      list = [
        ["帮会列表", () => env.toggle("list")],
        [
          "帮会旗帜",
          aF(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的旗帜信息"), () =>
            env.actions.openFlag(),
          ),
        ],
        [
          "帮会武学",
          aF(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会武学"), () =>
            env.toggle("kungfu"),
          ),
        ],
        [
          "帮会任务",
          aF(getPlaceholder("您不能查看其他帮会的帮会任务"), () => env.actions.openPanel("task")),
        ],
        [
          "帮会贡献",
          aF(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会贡献"), () =>
            env.toggle("contribute"),
          ),
        ],
        ["襄阳归属", () => env.actions.openPanel("xiangyang")],
        [
          "帮会见闻",
          aF(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会见闻"), () =>
            env.toggle("news"),
          ),
        ],
        [
          "成员信息",
          aF(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的成员信息"), () =>
            env.toggle("members"),
          ),
        ],
      ],
      the = getThe({
        ds: list.map((item) => getPlaceholder(item[0])),
        x: 104,
        y: 97,
        kieu: "trai",
        chon: -1,
        vao: vao,
        onChon: (aJ) => {
          the.datChon(-1);
          list[aJ][1]();
        },
      });
    the.nodes[3].dataset.nav = "帮会任务";
    this.flag = ab("img", "mbh-co hidden");
    ac(this.flag, { x: 370.5, y: 117, w: 122, h: 122 });
    this.flag.alt = "";
    this.flag.draggable = false;
    vao.append(this.flag);
    buildT(vao, getPlaceholder("帮旗名称"), "mbh-ngoc", 324, 244.5, 90, 27);
    this.flagName = buildT(vao, "", "mbh-so mbh-vang mbh-giua mbh-cat", 419, 247, 120, 22);
    buildT(vao, getPlaceholder("帮旗等级"), "mbh-ngoc", 324, 272.5, 90, 27);
    this.flagLv = buildT(vao, "", "mbh-so mbh-vang mbh-giua", 419, 275, 120, 22);
    buildT(vao, getPlaceholder("加成属性"), "mbh-ngoc", 324, 312.5, 90, 27);
    this.buff = getBuff(ac(ab("div", "mbh-buff hidden"), { x: 502, y: 308, w: 36, h: 36 }), 36, 36);
    this.buff.dataset.vlTap = "1";
    this.buff.addEventListener("click", () => {
      let aJ = this.more();
      if (aJ && aJ.buffName) {
        buildLopChuGiai({
          neo: this.buff,
          dong: [
            { chu: aJ.buffName, mau: "var(--mk-cam)" },
            ...String(aJ.buffDesc || "")
              .split("\x0a")
              .map((chu) => ({ chu: chu, kieu: "mo-ta" })),
          ],
        });
      }
    });
    vao.append(this.buff);
    buildT(vao, "Thông tin bang hội", "mbh-ngoc mbh-giua", 369.5, 376, 124, 27);
    ai("PartyPanel#帮会信息").forEach((item, index) =>
      buildT(vao, item.replace(/[:：]\s*$/, ""), "mbh-ngoc", 324, 414.9 + 32.7 * index, 90, 27),
    );
    this.facts = Array.from({ length: 7 }, (aJ, aK) =>
      buildT(vao, "", "mbh-so mbh-vang mbh-giua mbh-cat", 419, 417.4 + 32.7 * aK, 120, 22),
    );
    buildT(vao, "Thông tin bang hội", "mbh-vang", 589, 122, 585, 27);
    this.noticeArea = getArea({ x: 590, y: 160, w: 553, h: 152, vao: vao });
    this.notice = ab("div", "mbh-thong-bao");
    this.noticeArea.noi.append(this.notice);
    this.editor = ab("textarea", "mbh-o-go mbh-thong-bao hidden");
    this.editor.maxLength = 800;
    ac(this.editor, { x: 590, y: 160, w: 553, h: 152 });
    vao.append(this.editor);
    this.modify = buildNut({
      kieu: "nho",
      chu: getPlaceholder("修改"),
      x: 1020,
      y: 317,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => {
        if (this.editing) {
          this.stopEdit(true);
        } else {
          this.editing = true;
          this.editor.value = this.notice.textContent;
          this.render();
          this.editor.focus();
        }
      },
    });
    this.rongyu = buildNut({
      kieu: "nho",
      chu: getPlaceholder("帮派荣誉"),
      x: 589,
      y: 317,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => env.actions.openPanel("rongyu"),
    });
    buildT(vao, "Xếp hạng thành viên", "mbh-vang", 589, 372, 553, 27);
    let list2 = [
      [589, 153, "角色名"],
      [742, 70, "等级"],
      [812, 110, "帮中职务"],
      [922, 110, "帮中称号"],
      [1032, 110, "本帮贡献"],
    ];
    list2.forEach(([x, w, nav]) =>
      buildT(vao, getPlaceholder(nav), "mbh-ngoc mbh-giua", x, 413.5, w, 27),
    );
    this.officers = [];
    for (let index = 0; index < 5; index++) {
      let y = 445 + 36 * index,
        aL = index === 4 ? "-cuoi" : "";
      if (index === 0) {
        buildI(vao, "sq-dau", 589, y, 553, 36);
      } else {
        buildI(vao, "o-ten" + aL, 589, y, 153, 36);
        buildI(vao, "o-cap", 742, y, 70, 36);
        buildI(vao, "o-chuc" + aL, 812, y, 110, 36);
        buildI(vao, "o-so" + aL, 922, y, 110, 36);
        buildI(vao, "o-so" + aL, 1032, y, 110, 36);
      }
      this.officers.push(
        list2.map(([first, second]) =>
          buildT(vao, "", "mbh-vang mbh-giua mbh-cat", first + 4, y + 4.5, second - 8, 27),
        ),
      );
    }
    store.on("info", () => this.visible && this.render());
    store.on("peek", () => this.visible && this.render());
    store.on("self", () => this.visible && this.render());
  }
  get visible() {
    return this.p.visible;
  }
  get needs() {
    return this.isOwn() ? ["info"] : [];
  }
  isOwn() {
    let aB = this.env.store.self;
    return aB.id !== 0 && (this.lookId === 0 || this.lookId === aB.id);
  }
  data() {
    let store = this.env.store;
    return this.isOwn()
      ? store.info
      : store.peek && store.peek.found && store.peek.id === this.lookId
        ? store.peek
        : null;
  }
  more() {
    let store = this.env.store;
    return store.more.get(this.isOwn() ? store.self.id : this.lookId) || null;
  }
  look(lookId) {
    this.lookId = lookId;
    this.editing = false;
    if (this.p.visible) {
      this.refresh();
    }
    this.p.open();
  }
  close() {
    this.p.close();
  }
  onClose() {
    this.editing = false;
    this.env.watch();
  }
  refresh() {
    let store = this.env.store;
    if (this.isOwn()) {
      this.lookId = store.self.id;
      this.env.watch();
    } else {
      store.askPeek(this.lookId);
      let lookId = this.lookId;
      setTimeout(() => {
        if (this.p.visible && this.lookId === lookId && !this.data()) {
          store.askPeek(lookId);
        }
      }, 700);
    }
    this.render();
  }
  stopEdit(aB) {
    this.editing = false;
    if (aB) {
      if (this.isOwn()) {
        this.env.actions.setNotice(this.editor.value);
      } else {
        this.env.say(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能修改其他公会的公告"));
      }
    }
    this.render();
  }
  render() {
    let store = this.env.store,
      aC = this.data(),
      aD = this.more(),
      aE = this.isOwn(),
      level = aC ? aC.level : 0;
    this.flagName.textContent = aD ? aD.flagName : aC ? aC.name : "";
    this.flagLv.textContent = aC ? level + "\x20" + getPlaceholder("等级") : "";
    this.flag.classList.toggle("hidden", !(aD && aD.flagImg > 0));
    if (aD && aD.flagImg > 0) {
      av(this.flag, aD.flagImg);
    }
    this.buff.classList.toggle("hidden", !(aD && aD.buffIcon > 0));
    Mt(this.buff, aD && aD.buffIcon > 0 ? iconPath(aD.buffIcon) : "");
    this.modify.datTat(!(aE && store.self.rank === VALUE_1));
    this.modify.datChu(this.editing ? getPlaceholder("确定") : getPlaceholder("修改"));
    this.editor.classList.toggle("hidden", !this.editing);
    this.noticeArea.el.classList.toggle("hidden", this.editing);
    this.notice.textContent =
      aC && aC.notice ? aC.notice : getPlaceholder("帮主很懒，什么话都没写，大家一起鄙视他");
    this.noticeArea.capNhat();
    let aG = aC
      ? [
          ak(aC.name),
          af(aC.createdAt),
          ak(aC.leader),
          String(level),
          String(aC.members),
          String(aC.totalLevel),
          String(aD ? aD.bossWeek : 0),
        ]
      : [];
    this.facts.forEach((fact, index) => (fact.textContent = aG[index] || ""));
    let officers = aC ? aC.officers : [];
    this.officers.forEach((officer, index) => {
      let officer2 = officers[index],
        aL = officer2
          ? [
              ak(officer2.name),
              String(officer2.level),
              ar(officer2.rank),
              officer2.title,
              String(officer2.contrib),
            ]
          : ["", "", "", "", ""];
      officer.forEach((item, index) => (item.textContent = aL[index]));
    });
    this.rongyu.classList.toggle("hidden", aE || !aC);
  }
};
var News = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.tab = "log";
    let win = getWin({
      tieuDe: getPlaceholder("帮会见闻"),
      x: 152,
      y: 32,
      w: 939,
      h: 680,
      tieuDeW: 385,
      ten: "mbh-news",
      onDong: () => env.watch(),
    });
    this.p = m(win, {
      onOpen: () => {
        env.watch();
        this.render();
      },
      onClose: () => env.watch(),
    });
    let vao = win.el;
    buildI(vao, "nen-tt", 172, 72, 899, 620);
    this.tabLog = buildNut({
      kieu: "nho",
      chu: getPlaceholder("帮会见闻"),
      x: 195,
      y: 92.5,
      w: 126,
      h: 40,
      vao: vao,
      onBam: () => this.pick("log"),
    });
    this.tabChat = buildNut({
      kieu: "nho",
      chu: getPlaceholder("帮聊查询"),
      x: 922,
      y: 92.5,
      w: 126,
      h: 40,
      vao: vao,
      onBam: () => this.pick("chat"),
    });
    this.area = getArea({ x: 194, y: 177, w: 850, h: 482, vao: vao });
    store.on("log", () => this.p.visible && this.render());
    store.on("chat", () => this.p.visible && this.render());
  }
  get needs() {
    return ["log"];
  }
  pick(tab) {
    this.tab = tab;
    this.render();
  }
  render() {
    let store = this.env.store;
    this.tabLog.classList.toggle("mbh-the-chon", this.tab === "log");
    this.tabChat.classList.toggle("mbh-the-chon", this.tab === "chat");
    let noi = this.area.noi;
    noi.textContent = "";
    let aD = (aF) => {
        let date = new Date(aF);
        return date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds();
      },
      buildTtDong = (aF, aG) => {
        let ttDongElement = ab("div", "mbh-tt-dong");
        ttDongElement.append(ab("div", "mbh-tt-gio", aF ? aD(aF) : ""));
        let ttChuElement = ab("div", "mbh-tt-chu");
        for (let [className, chu, third] of aG) {
          let span = ab("span", className, third ? "" : chu);
          if (third) {
            aA(span, chu, [ay()]);
          }
          ttChuElement.append(span);
        }
        ttDongElement.append(ttChuElement);
        noi.append(ttDongElement);
      };
    if (this.tab === "log") {
      let lines = store.log ? [...store.log.lines].reverse() : [];
      for (let line of lines) {
        buildTtDong(line.at, [["mbh-xanh-la", line.text]]);
      }
    } else {
      for (let aH of store.chat) {
        buildTtDong(aH.at, [
          ["mbh-vang", aH.name],
          ["mbh-xanh-la", getPlaceholder("说：") + aH.text, true],
        ]);
      }
    }
    this.area.capNhat();
  }
};
var Kungfu = class {
  constructor(env) {
    this.env = env;
    let win = getWin({
      tieuDe: getPlaceholder("帮会武学"),
      x: 161,
      y: 25,
      w: 939,
      h: 680,
      tieuDeW: 385,
      ten: "mbh-kf",
    });
    this.p = m(win, { onOpen: () => this.render() });
    let vao = win.el;
    buildBang({ x: 181, y: 65, w: 899, h: 620, vao: vao });
    getXem({ x: 191, y: 74, w: 880, h: 601, kieu: "toi", vao: vao });
    this.area = getArea({
      x: 201,
      y: 84,
      w: 868,
      h: 576,
      thanhY: 10,
      thanhH: 560,
      thanh: true,
      vao: vao,
    });
    env.store.on("self", () => this.p.visible && this.render());
    env.bus.on("skill:learned", () => this.p.visible && this.render());
  }
  skills() {
    let skills = this.env.game.skills;
    return !skills || !skills.model
      ? []
      : [...skills.model.defs.values()]
          .filter((def) => def.tab === TAB_4)
          .sort((left, right) => left.id - right.id);
  }
  render() {
    let env = this.env,
      model = env.game.skills ? env.game.skills.model : null,
      items = env.game.items,
      level = env.game.attr ? env.game.attr.level : 1,
      aF = this.skills();
    aw(aF.map((item) => item.book));
    let noi = this.area.noi;
    noi.textContent = "";
    aF.forEach((item) => {
      let kfDongElement = ab("div", "mbh-kf-dong"),
        flag = !!(model && model.known.has(item.id)),
        head = getHead({ x: 10, y: 10, hinh: iconPath(item.icon), nhan: item.name });
      head.el.classList.toggle("mbh-xam-anh", !flag);
      kfDongElement.append(head.el);
      let kfChuElement = ac(ab("div", "mbh-kf-chu"), { x: 80, y: 10, w: 350, h: 108 });
      kfChuElement.append(ab("div", "mbh-vang", "[" + item.name + "]"));
      let aM = ab("div", "");
      aM.append(
        ab("span", "mbh-xanh", getPlaceholder("效果说明") + ":\x20"),
        ab("span", "mbh-trang", item.desc || ""),
      );
      kfChuElement.append(aM);
      kfDongElement.append(kfChuElement);
      if (flag) {
        kfDongElement.append(
          ac(ab("div", "mbh-kf-dk mbh-cam", getPlaceholder("可在主操作栏的武功面板中提升或使用")), {
            x: 445,
            y: 26.5,
            w: 238,
            h: 50,
          }),
        );
        kfDongElement.append(ac(ab("div", "mbh-kf-ok"), { x: 726, y: 22, w: 74, h: 53 }));
      } else {
        let max = items && items.store ? items.store.countOf(item.book) : 0,
          aO =
            items && items.store && typeof items.store.def == "function"
              ? items.store.def(item.book)
              : null,
          buildKfO = (y, nav, bangGong, aV, aW) => {
            let kfOElement = ac(ab("div", "mbh-kf-o"), { x: 440, y: y, w: 252, h: 25 });
            kfOElement.append(
              ab("span", "mbh-cam", getPlaceholder(nav)),
              ab("span", "mbh-so " + (aV ? "mbh-xanh" : "mbh-do"), String(bangGong)),
            );
            kfOElement.lastChild.style.maxWidth = aW + "px";
            kfDongElement.append(kfOElement);
          };
        buildKfO(10, "需要等级", item.needLevel, level >= item.needLevel, 55);
        buildKfO(50, "需要秘籍", aO ? aO.name : "", max > 0, 145);
        buildKfO(90, "需要帮贡", item.bangGong, item.bangGong <= env.store.self.gong, 55);
        let head = getHead({
          x: 734,
          y: 10,
          hinh: iconPath(item.bookIcon || (aO ? aO.icon : 0)),
          nhan: aO ? aO.name : "",
        });
        head.el.classList.add("mbh-kf-sach");
        head.el.classList.toggle("mbh-xam-anh", max === 0);
        ax(head.el, () => (item.book > 0 ? { id: item.book, count: Math.max(max, 1) } : null));
        kfDongElement.append(head.el);
        let nut = buildNut({
          kieu: "nho",
          chu: getPlaceholder("学习"),
          x: 702,
          y: 75,
          w: 124,
          h: 40,
          onBam: () => env.actions.learnSkill(item),
        });
        nut.classList.add("mbh-kf-hoc");
        kfDongElement.append(nut);
      }
      noi.append(kfDongElement);
    });
    this.area.capNhat();
  }
};
var cols = [
  ["成员名称", 110, 120, "name", false],
  ["等级", 230, 50, "level", true],
  ["职务", 280, 120, "rank", false],
  ["帮中昵称", 400, 120, "title", false],
  ["武功层数", 520, 80, "kungfu", true],
  ["经脉进度", 600, 140, "jingmai", true],
  ["成就进度", 740, 140, "chengjiu", true],
  ["城战声望", 880, 140, "shengwang", true],
  ["本周BOSS", 1020, 143, "boss", true],
];
export { Info, Kungfu, News, cols };
