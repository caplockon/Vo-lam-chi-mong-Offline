import {
  $ as buildDialog,
  W as getPlaceholder,
  X as h,
  Z as i,
  aa as buildAbs,
  ba as buildAbs2,
  ca as getMax,
  da as buildAbs3,
  e as t,
  ea as getPageText,
  f as C,
  fa as buildAbs4,
  g as L,
  ha as buildAbs5,
  i as S,
  j as T,
  k as X,
  ma as Z,
  na as a0,
  o as VALUE_1,
  ra as getArea,
  sa as buildCell,
  t as a4,
} from "./guild-window.js";
import { a as buildSelected } from "../core/list-row.js";
import { d as iconPath, e as a7, g as buildArt } from "./guild-art.js";
import { c as a9, d as aa } from "../ui-kit/item-tooltip-bindings.js";
import { l as ab } from "../chat/emotes.js";
import { q as ac } from "../ui-kit/art-loader.js";
var TAB_4 = 4;
function et(createdAt) {
  let date = new Date(createdAt);
  if (!Number.isFinite(date.getTime())) {
    return "";
  }
  let af = (date) => String(date).padStart(2, "0");
  return af(date.getDate()) + "/" + af(date.getMonth() + 1) + "/" + date.getFullYear();
}
var Info = class {
    constructor(env) {
      this.env = env;
      let store = env.store;
      this.lookId = 0;
      this.editing = false;
      let dialog = buildDialog(env.ui, {
        title: getPlaceholder("帮会"),
        width: 680,
        height: 378,
        cls: "gd-info",
        onOpen: () => this.refresh(),
        onClose: () => {
          this.editing = false;
          env.watch();
        },
      });
      this.p = dialog;
      let canvas = dialog.canvas;
      buildAbs(canvas, "gd-bg-home", 10, 2, 660, 301);
      this.flag = C(t("img", "gd-abs gd-flag hidden"), 29, 29);
      this.flag.alt = "";
      this.flag.draggable = false;
      canvas.appendChild(this.flag);
      canvas.appendChild(buildAbs3(getPlaceholder("帮旗名称") + "：", 55, 6));
      this.flagName = getPageText("", 144, 6, 74, 20, "gd-center c-green");
      canvas.appendChild(this.flagName);
      canvas.appendChild(buildAbs3(getPlaceholder("帮旗等级") + "：", 155, 46));
      this.flagLv = buildAbs3("", 168, 64);
      canvas.appendChild(this.flagLv);
      canvas.appendChild(buildAbs3(getPlaceholder("加成属性") + "：", 155, 92));
      this.buff = C(t("div", "gd-abs gd-item hidden"), 166, 116);
      Z(this.buff, () => {
        let aj = this.more();
        return aj && aj.buffName
          ? [{ text: aj.buffName, cls: "c-yellow" }, ...String(aj.buffDesc || "").split("\x0a")]
          : [];
      });
      canvas.appendChild(this.buff);
      this.noticeArea = getArea(canvas, "", 233, 30, 410, 106, 643);
      this.notice = t("div", "gd-notice");
      this.noticeArea.content.appendChild(this.notice);
      this.editor = buildAbs5({
        multiline: true,
        maxLength: 800,
        onEscape: () => this.stopEdit(false),
      });
      this.editor.root.classList.add("gd-bare");
      C(this.editor.root, 233, 30, 410, 106);
      canvas.appendChild(this.editor.root);
      this.modify = getMax(getPlaceholder("修改"), () => {
        if (this.editing) {
          this.stopEdit(true);
        } else {
          this.editing = true;
          this.editor.input.value = this.notice.textContent;
          this.render();
          this.editor.input.focus();
          if (typeof this.editor.input.select == "function") {
            this.editor.input.select();
          }
        }
      });
      Z(this.modify, () => getPlaceholder("只有帮主有权限修改公告"));
      canvas.appendChild(C(this.modify, 635, 140));
      canvas.appendChild(buildAbs4(h("PartyPanel#帮会信息"), 22, 192, "gd-facts"));
      this.facts = C(t("div", "gd-abs gd-l gd-facts"), 88, 192);
      canvas.appendChild(this.facts);
      for (let [nav, x] of [
        ["角色名", 256],
        ["等级", 339],
        ["帮中职务", 388],
        ["帮中称号", 473],
        ["本帮贡献", 570],
      ]) {
        canvas.appendChild(buildAbs3(getPlaceholder(nav), x, 193, "c-blue20"));
      }
      this.officers = C(t("div", "gd-abs gd-list"), 227, 214, 430, 88);
      canvas.appendChild(this.officers);
      let ah = (placeholder, am) => () => {
          if (this.isOwn()) {
            am();
          } else {
            env.say(placeholder);
          }
        },
        list = [
          ["帮会列表", 40, () => env.toggle("list")],
          [
            "帮会旗帜",
            116,
            ah(
              getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的旗帜信息"),
              () => env.actions.openFlag(),
            ),
          ],
          [
            "帮会武学",
            192,
            ah(
              getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会武学"),
              () => env.toggle("kungfu"),
            ),
          ],
          [
            "帮会任务",
            268,
            ah(getPlaceholder("您不能查看其他帮会的帮会任务"), () => env.actions.openPanel("task")),
          ],
          [
            "帮会贡献",
            344,
            ah(
              getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会贡献"),
              () => env.toggle("contribute"),
            ),
          ],
          ["襄阳归属", 420, () => env.actions.openPanel("xiangyang")],
          [
            "帮会见闻",
            496,
            ah(
              getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会见闻"),
              () => env.toggle("news"),
            ),
          ],
          [
            "成员信息",
            572,
            ah(
              getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的成员信息"),
              () => env.toggle("members"),
            ),
          ],
        ];
      for (let [nav, listX, third] of list) {
        let abs = buildAbs2(getPlaceholder(nav), third);
        abs.dataset.nav = nav;
        if (nav === "帮会任务") {
          Z(abs, () => [
            { text: getPlaceholder("本帮派成员可以每日完成的特殊任务"), cls: "c-green" },
            {
              text: getPlaceholder(
                "帮旗等级越高，则可以完成的任务种类就越丰富，完成后的任务奖励也越高",
              ),
              cls: "c-yellow",
            },
          ]);
        }
        canvas.appendChild(C(abs, listX, 315));
      }
      this.rongyu = buildAbs2(getPlaceholder("帮派荣誉"), () => env.actions.openPanel("rongyu"));
      canvas.appendChild(C(this.rongyu, 128, 275));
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
      let ad = this.env.store.self;
      return ad.id !== 0 && (this.lookId === 0 || this.lookId === ad.id);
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
    stopEdit(ad) {
      this.editing = false;
      if (ad) {
        if (this.isOwn()) {
          this.env.actions.setNotice(this.editor.input.value);
        } else {
          this.env.say(getPlaceholder("Banghui_BanghuiInfoPanelMediator#您不能修改其他公会的公告"));
        }
      }
      this.render();
    }
    render() {
      let store = this.env.store,
        ae = this.data(),
        af = this.more(),
        ag = this.isOwn(),
        level = ae ? ae.level : 0;
      this.flagName.textContent = af ? af.flagName : ae ? ae.name : "";
      this.flagLv.textContent = ae ? level + getPlaceholder("等级") : "";
      T(this.flag, !(af && af.flagImg > 0));
      if (af && af.flagImg > 0) {
        a7(this.flag, af.flagImg);
      }
      T(this.buff, !(af && af.buffIcon > 0));
      if (af && af.buffIcon > 0) {
        buildArt(this.buff, iconPath(af.buffIcon));
      }
      this.modify.disabled = !(ag && store.self.rank === VALUE_1);
      this.modify.textContent = this.editing ? getPlaceholder("确定") : getPlaceholder("修改");
      T(this.editor.root, !this.editing);
      T(this.noticeArea.view, this.editing);
      this.notice.textContent =
        ae && ae.notice ? ae.notice : getPlaceholder("帮主很懒，什么话都没写，大家一起鄙视他");
      this.noticeArea.fit();
      X(this.facts);
      let ai = ae
        ? [
            ae.name,
            et(ae.createdAt),
            ae.leader,
            String(level),
            String(ae.members),
            String(ae.totalLevel),
            String(af ? af.bossWeek : 0),
          ]
        : [];
      for (let textContent of ai) {
        this.facts.appendChild(t("div", "gd-fact", textContent));
      }
      X(this.officers);
      for (let ak of ae ? ae.officers : []) {
        let tabChat = t("div", "gd-row gd-row-17");
        buildCell(tabChat, i(ak.name), 0, 98, "c-green");
        buildCell(tabChat, String(ak.level), 98, 53);
        buildCell(tabChat, a4(ak.rank), 150, 70);
        buildCell(tabChat, ak.title, 220, 95);
        buildCell(tabChat, String(ak.contrib), 316, 110);
        a0(tabChat, ak.name);
        buildSelected(tabChat);
        this.officers.appendChild(tabChat);
      }
      T(this.rongyu, ag || !ae);
    }
  },
  News = class {
    constructor(env) {
      this.env = env;
      let store = env.store;
      this.tab = "log";
      let dialog = buildDialog(env.ui, {
        title: getPlaceholder("帮会见闻"),
        width: 680,
        height: 378,
        cls: "gd-news-win",
        onOpen: () => {
          this.tab = "log";
          env.watch();
          this.render(true);
        },
        onClose: () => env.watch(),
      });
      this.p = dialog;
      let canvas = dialog.canvas,
        absElement = C(t("div", "gd-abs gd-tabs"), 10, 2);
      canvas.appendChild(absElement);
      this.tabLog = L("gd-tab gd-skin", getPlaceholder("帮会见闻"), () => this.pick("log"));
      this.tabChat = L("gd-tab gd-skin", getPlaceholder("帮聊查询"), () => this.pick("chat"));
      absElement.appendChild(this.tabLog);
      absElement.appendChild(this.tabChat);
      let canvas2 = C(t("div", "gd-abs gd-box gd-skin"), 10, 22, 660, 280);
      canvas.appendChild(canvas2);
      this.area = getArea(canvas2, "", 6, 4, 640, 274, 643);
      this.content = t("div", "gd-news");
      this.area.content.appendChild(this.content);
      store.on("log", () => this.p.visible && this.render(false));
      store.on("chat", () => this.p.visible && this.render(false));
    }
    get needs() {
      return ["log"];
    }
    pick(tab) {
      this.tab = tab;
      this.render(true);
    }
    render() {
      let store = this.env.store;
      S(this.tabLog, "is-active", this.tab === "log");
      S(this.tabChat, "is-active", this.tab === "chat");
      X(this.content);
      if (this.tab === "log") {
        let lines = store.log ? [...store.log.lines].reverse() : [];
        for (let line of lines) {
          let date = new Date(line.at),
            newsLineElement = t("div", "gd-news-line");
          newsLineElement.appendChild(
            t(
              "span",
              "c-green",
              date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds() + "\x20\x20",
            ),
          );
          newsLineElement.appendChild(t("span", "", line.text));
          this.content.appendChild(newsLineElement);
        }
      } else {
        for (let ai of store.chat) {
          let newsLineElement = t("div", "gd-news-line");
          newsLineElement.appendChild(t("span", "c-blue20", ai.name));
          let span = t("span", "");
          ac(span, getPlaceholder("说：") + ai.text, [ab()]);
          newsLineElement.appendChild(span);
          this.content.appendChild(newsLineElement);
        }
      }
      this.area.fit();
    }
  },
  Kungfu = class {
    constructor(env) {
      this.env = env;
      let dialog = buildDialog(env.ui, {
        title: getPlaceholder("帮会武学"),
        width: 678,
        height: 348,
        kind: "plain",
        cls: "gd-kungfu",
        onOpen: () => this.render(),
      });
      this.p = dialog;
      let canvas = dialog.canvas;
      buildAbs(canvas, "gd-bg-kungfu", 10, 2, 660, 300);
      this.area = getArea(canvas, "", 13, 24, 635, 278, 648);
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
        ah = this.skills();
      a9(ah.map((item) => item.book));
      X(this.area.content);
      ah.forEach((item, index) => {
        let kfRowElement = t("div", "gd-kf-row");
        kfRowElement.style.top = index * 60 + "px";
        kfRowElement.appendChild(t("div", "gd-kf-line"));
        let flag = !!(model && model.known.has(item.id));
        kfRowElement.appendChild(C(t("div", "gd-abs gd-item-slot"), 15, 6));
        let buff = C(t("div", "gd-abs gd-item"), 17, 8);
        buildArt(buff, iconPath(item.icon));
        S(buff, "is-dark", !flag);
        kfRowElement.appendChild(buff);
        let absElement = C(t("div", "gd-abs gd-l gd-kf-text"), 66, 5, 310, 50);
        absElement.appendChild(t("div", "c-green", "【" + item.name + "】"));
        absElement.appendChild(t("div", "", getPlaceholder("效果说明") + "：" + (item.desc || "")));
        kfRowElement.appendChild(absElement);
        if (flag) {
          kfRowElement.appendChild(t("div", "gd-kf-ok"));
          kfRowElement.appendChild(
            buildAbs3(getPlaceholder("可在主操作栏的武功面板中提升或使用"), 400, 20, "c-yellow"),
          );
        } else {
          let max = items && items.store ? items.store.countOf(item.book) : 0,
            ap =
              items && items.store && typeof items.store.def == "function"
                ? items.store.def(item.book)
                : null,
            absElement = C(t("div", "gd-abs gd-l gd-lead1 c-orange"), 370, 5),
            buildLine = (nav, bangGong, av) => {
              let lineElement = t("div", "gd-line", getPlaceholder(nav) + "：");
              lineElement.appendChild(t("span", av ? "c-green" : "c-red", String(bangGong)));
              absElement.appendChild(lineElement);
            };
          buildLine("需要等级", item.needLevel, level >= item.needLevel);
          buildLine("需要秘籍", ap ? ap.name : "", max > 0);
          buildLine("需要帮贡", item.bangGong, item.bangGong <= env.store.self.gong);
          kfRowElement.appendChild(absElement);
          kfRowElement.appendChild(C(t("div", "gd-abs gd-item-slot"), 550, 6));
          let absElement2 = C(t("div", "gd-abs gd-item"), 552, 8);
          buildArt(absElement2, iconPath(item.bookIcon || (ap ? ap.icon : 0)));
          S(absElement2, "is-dark", max === 0);
          aa(absElement2, () =>
            item.book > 0 ? { id: item.book, count: Math.max(max, 1) } : null,
          );
          kfRowElement.appendChild(absElement2);
          kfRowElement.appendChild(
            C(
              getMax(getPlaceholder("学习"), () => env.actions.learnSkill(item)),
              597,
              26,
            ),
          );
        }
        this.area.content.appendChild(kfRowElement);
      });
      this.area.fit(ah.length * 60);
    }
  };
export { et as a, Info as b, News as c, Kungfu as d };
