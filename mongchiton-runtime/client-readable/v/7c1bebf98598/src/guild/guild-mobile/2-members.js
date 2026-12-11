import "./1-info.js";
import {
  a as buildI,
  b as buildT,
  c as getAuto,
  d as m,
  e as buildChe,
  f as buildLopMenu,
  g as getAlert,
  i as buildAbs,
  j as buildTha,
  k as getPager,
  l as getBang,
  m as buildO,
  n as G,
  o as List,
  p as Create,
  t as Contribute,
  u as Copper,
  v as Token,
} from "../guild-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  K as getInput,
  ba as getHead,
  ea as getArea2,
  p as ab,
  q as ac,
  r as buildChu,
} from "../../ui-kit/mobile-window.js";
import {
  V as text,
  W as getPlaceholder,
  Y as getTextContent,
  Z as ak,
  n as VALUE_0,
  o as VALUE_1,
  p as VALUE_2,
  q as VALUE_3,
  r as VALUE_4,
  s as VALUE_5,
  t as ar,
  ua as as,
} from "../guild-window.js";
import { c as getSrc } from "../../hud/hud-frame.js";
import { Info, Kungfu, News, cols } from "./1-info.js";
var y = (aB) => Number(aB) || 0;
var Members = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.sortKey = "";
    this.per = 10;
    this.filter = 2;
    this.pageNo = 1;
    let win = getWin({
      tieuDe: getPlaceholder("成员信息管理"),
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mbh-tv",
      onDong: () => env.watch(),
    });
    this.p = m(win, {
      onOpen: () => {
        this.pageNo = 1;
        env.watch();
        this.render();
      },
      onClose: () => env.watch(),
    });
    let vao = win.el;
    buildI(vao, "nen-tv", 94, 87, 1088, 579);
    this.bang = getBang({
      vao: vao,
      cols: cols,
      x0: 110,
      onSort: (sortKey) => {
        this.sortKey = sortKey;
        this.selected = 0;
        this.render();
      },
    });
    this.area = getArea2({
      x: 110,
      y: 143,
      w: this.bang.w,
      h: 405,
      dongCao: 36,
      khe: 5,
      vao: vao,
      veDong: (aF, aG, aH) => this.veDong(aF, aH),
    });
    this.area.el.classList.add("mbh-vuot");
    buildT(vao, getPlaceholder("每页"), "mbh-nhan", 113, 571.5, 40, 27);
    buildTha({
      vao: vao,
      x: 155,
      y: 570,
      w: 90,
      ds: as().map((item) => ({ id: item.id, text: String(item.id) })),
      chon: 10,
      onChon: (per) => {
        this.per = per;
        this.pageNo = 1;
        this.render();
      },
    });
    buildT(vao, getPlaceholder("显示"), "mbh-nhan", 306, 571.5, 40, 27);
    buildTha({
      vao: vao,
      x: 348,
      y: 570,
      w: 128,
      chon: 2,
      ds: [
        { id: 2, text: getPlaceholder("所有") },
        { id: 1, text: getPlaceholder("在线") },
        { id: 0, text: getPlaceholder("离线") },
      ],
      onChon: (filter) => {
        this.filter = filter;
        this.pageNo = 1;
        this.render();
      },
    });
    this.auto = getAuto({
      chu: getPlaceholder("自动同意任意玩家向本帮发出的入帮申请"),
      x: 957,
      y: 569,
      phai: true,
      vao: vao,
      onDoi: (autoJoin) => env.actions.setAutoJoin(autoJoin),
    });
    buildT(vao, text, "mbh-500", 490, 571.5, 330, 27);
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("添加成员"),
      x: 113,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => env.open("search"),
    });
    this.remove = buildNut({
      kieu: "nho",
      chu: getPlaceholder("开除出帮"),
      x: 294,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => {
        let aF = this.row();
        if (aF) {
          env.alert.ask(
            getPlaceholder("您确认开除玩家") + ":\x20" + aF.name + "?",
            () => env.actions.kick(aF.id),
            getPlaceholder("开除"),
            getPlaceholder("取消"),
          );
        }
      },
    });
    this.pager = getPager(
      vao,
      475,
      613.5,
      () => this.turn(-1),
      () => this.turn(1),
      127.5,
      true,
    );
    this.gmBots = buildNut({
      kieu: "nho",
      chu: "Thêm 10 bot",
      x: 679,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () => env.actions.gm("guild bot 10"),
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("解散帮会"),
      x: 860,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () =>
        env.alert.ask(
          [
            getPlaceholder("您确认要解散帮会吗？"),
            { text: getPlaceholder("解散后，将无法恢复!"), cls: "c-red" },
          ],
          () => env.actions.disband(),
          getPlaceholder("解散"),
          getPlaceholder("取消"),
        ),
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("退出本帮"),
      x: 1041,
      y: 611,
      w: 122,
      h: 40,
      vao: vao,
      onBam: () =>
        env.alert.ask(
          [
            getPlaceholder("您确认要退出帮会吗？"),
            getPlaceholder("退出帮会后将不再享受帮旗带来的属性加成"),
          ],
          () => env.actions.leave(),
          getPlaceholder("退出"),
          getPlaceholder("取消"),
        ),
    });
    store.on("members", () => this.p.visible && this.render());
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["members"];
  }
  all() {
    let members = this.env.store.members,
      aC = (members ? members.list : []).filter(
        (item) => this.filter === 2 || (this.filter === 1) === item.online,
      );
    if (this.sortKey) {
      let sortKey = this.sortKey;
      aC.sort((left, right) => y(right[sortKey]) - y(left[sortKey]));
    }
    return aC;
  }
  pages() {
    return Math.max(1, Math.ceil(this.all().length / this.per));
  }
  turn(aB) {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo + aB));
    this.selected = 0;
    this.render();
  }
  rows() {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo));
    return this.all().slice((this.pageNo - 1) * this.per, this.pageNo * this.per);
  }
  row() {
    let aB = this.rows();
    return aB.find((item) => item.id === this.selected) || aB[0] || null;
  }
  openMenu(aB, event) {
    let env = this.env,
      aE = "Banghui_BanghuiMemberListPanelMediator#",
      aF = (aH) => () => env.actions.setRank(aB.id, aH),
      neo = G(event);
    buildLopMenu({
      neo: neo,
      w: 128,
      ds: [
        { chu: getPlaceholder(aE + "查看资料"), onBam: () => env.actions.lookPlayer(aB.id) },
        { chu: getPlaceholder(aE + "加为好友"), onBam: () => env.actions.addFriend(aB.name) },
        {
          chu: getPlaceholder(aE + "更改职务"),
          onBam: () => {
            if (env.store.self.rank !== VALUE_1) {
              env.say(getPlaceholder(aE + "只有帮主有权限更改职务"));
              return;
            }
            buildLopMenu({
              neo: { x: neo.x + 134, y: neo.y, w: 1, h: 1 },
              w: 128,
              ds: [
                {
                  chu: getPlaceholder(aE + "禅让帮主"),
                  onBam: () =>
                    env.alert.ask(getPlaceholder(aE + "确认将帮主禅让给", aB.name), aF(VALUE_1)),
                },
                { chu: getPlaceholder(aE + "任命副帮主"), onBam: aF(VALUE_2) },
                { chu: getPlaceholder(aE + "任命大长老"), onBam: aF(VALUE_3) },
                { chu: getPlaceholder(aE + "任命大师兄"), onBam: aF(VALUE_4) },
                { chu: getPlaceholder(aE + "任命大师姐"), onBam: aF(VALUE_5) },
                { chu: getPlaceholder(aE + "任命帮众"), onBam: aF(VALUE_0) },
              ],
            });
          },
        },
        {
          chu: getPlaceholder(aE + "更改称号"),
          onBam: () =>
            env.store.self.rank !== VALUE_0
              ? env.panels.title.show(aB)
              : env.say(getPlaceholder(aE + "您的权限不足")),
        },
      ],
    });
  }
  veDong(aB, aC) {
    aC.classList.add("mbh-dong");
    aC.classList.toggle("mbh-chon", aB.id === this.selected);
    aC.classList.toggle("mbh-roi-mang", !aB.online);
    let aD = "mbh-so mbh-vang-to";
    buildO(aC, cols, 110, [
      [ak(aB.name), "mbh-vang"],
      [String(aB.level), "mbh-so mbh-ngoc"],
      [ar(aB.rank), "mbh-vang"],
      [ak(aB.title), "mbh-vang"],
      [String(y(aB.kungfu)), aD],
      [String(y(aB.jingmai)), aD],
      [String(y(aB.chengjiu)), aD],
      [String(y(aB.shengwang)), aD],
      [String(y(aB.boss)), aD],
    ]);
    aC.dataset.vlTap = "1";
    aC.onclick = (aE) => {
      this.selected = aB.id;
      this.render();
      this.openMenu(aB, aE);
    };
  }
  render() {
    let store = this.env.store,
      members = store.members;
    this.gmBots.classList.toggle("hidden", !this.env.gm);
    this.auto.datBat(members ? !!members.autoJoin : false);
    this.auto.datTat(store.self.rank !== VALUE_1);
    let aD = this.rows();
    if (aD.length > 0 && !aD.some((item) => item.id === this.selected)) {
      this.selected = aD[0].id;
    }
    this.bang.datSort(this.sortKey);
    this.area.datDs(aD, true);
    this.remove.datTat(aD.length === 0);
    this.pager.dat(this.pageNo, this.pages());
  }
};
var Search = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.key = "";
    let win = buildChe({
      x: 353,
      y: 55,
      w: 536,
      h: 592,
      nen: "nen-xt",
      dong: { x: 845, y: 60 },
      onDong: () => this.reset(),
    });
    this.p = m(win, { onClose: () => this.reset() });
    let vao = win.el,
      tieuDeElement = ac(ab("div", "mbh-tieu-de"), { x: 353, y: 67.5, w: 536, h: 45 });
    tieuDeElement.append(buildChu(getPlaceholder("查询玩家"), "tieu-de"));
    vao.append(tieuDeElement);
    buildT(vao, getPlaceholder("SearchPlayerPanel#玩家名"), "mbh-nhan", 400, 155.5, 100, 27);
    this.input = ab("input", "mbh-o-go");
    this.input.type = "text";
    this.input.maxLength = 12;
    this.input.autocomplete = "off";
    this.input.addEventListener("keydown", (event) => event.key === "Enter" && this.search(1));
    buildAbs(vao, this.input, 507, 154, 208, 30);
    buildNut({
      kieu: "nho",
      chu: "Tìm",
      x: 725,
      y: 149,
      w: 96,
      h: 40,
      vao: vao,
      onBam: () => this.search(1),
    });
    buildI(vao, "xt-dau-1", 385, 222, 200, 36);
    buildI(vao, "xt-dau-2", 585, 222, 100, 36);
    buildI(vao, "xt-dau-3", 685, 222, 173, 36);
    buildT(vao, getPlaceholder("名字"), "mbh-ngoc mbh-giua", 395, 226.5, 180, 27);
    buildT(vao, getPlaceholder("等级"), "mbh-ngoc mbh-giua", 595, 226.5, 80, 27);
    buildT(vao, getPlaceholder("门派"), "mbh-ngoc mbh-giua", 685, 226.5, 173, 27);
    this.rows = [];
    for (let index = 0; index < 5; index++) {
      let y = 269 + 48 * index,
        vao2 = ab("button", "mbh-xt-dong mbh-i mbh-i-xt-dong");
      vao2.type = "button";
      ac(vao2, { x: 385, y: y, w: 473, h: 43 });
      let ten = buildT(vao2, "", "mbh-giua mbh-cat", 0, 8, 200, 27),
        cap = buildT(vao2, "", "mbh-so mbh-giua", 200, 10.5, 100, 22),
        phai = buildT(vao2, "", "mbh-giua mbh-cat", 300, 8, 173, 27);
      vao2.addEventListener("click", () => {
        let aM = this.result();
        if (aM[index]) {
          this.selected = aM[index].id;
          this.render();
        }
      });
      vao.append(vao2);
      this.rows.push({ r: vao2, ten: ten, cap: cap, phai: phai });
    }
    this.pager = getPager(
      vao,
      549,
      524,
      () => this.search(Math.max(1, this.page() - 1)),
      () => this.search(this.page() + 1),
    );
    this.look = buildNut({
      kieu: "nho",
      chu: getPlaceholder("AddFriendPanel#查看资料"),
      x: 374,
      y: 599,
      w: 148,
      h: 40,
      khe: { x: 24 },
      vao: vao,
      onBam: () => this.selected && env.actions.lookPlayer(this.selected),
    });
    this.invite = buildNut({
      kieu: "nho-vang",
      chu: getPlaceholder("SearchPlayerPanel#邀请入帮"),
      x: 546,
      y: 599,
      w: 149,
      h: 40,
      khe: { x: 24 },
      vao: vao,
      onBam: () => {
        let aM = this.row();
        if (aM) {
          env.actions.invite(aM.name);
        }
      },
    });
    buildNut({
      kieu: "nho",
      chu: getPlaceholder("取消"),
      x: 719,
      y: 599,
      w: 149,
      h: 40,
      khe: { x: 24 },
      vao: vao,
      onBam: () => this.p.close(),
    });
    store.on("search", (payload) => {
      if (this.p.visible && payload.name === this.key) {
        this.render();
      }
    });
    this.render();
  }
  result() {
    let search = this.env.store.search;
    return search && this.key !== "" && search.name === this.key ? search.rows : [];
  }
  page() {
    let search = this.env.store.search;
    return search && search.name === this.key ? search.page : 1;
  }
  row() {
    let aB = this.result();
    return aB.find((item) => item.id === this.selected) || aB[0] || null;
  }
  search(aB) {
    let aC = this.input.value;
    if (aC === "") {
      this.env.alert.tell(getPlaceholder("SearchPlayerPanel#请输入名字"));
      return;
    }
    this.key = aC.trim();
    this.selected = 0;
    this.env.store.askSearch(this.key, aB);
  }
  reset() {
    this.key = "";
    this.selected = 0;
    this.input.value = "";
    this.render();
  }
  render() {
    let aB = this.result();
    if (aB.length > 0 && !aB.some((item) => item.id === this.selected)) {
      this.selected = aB[0].id;
    }
    this.rows.forEach((row, index) => {
      let aE = aB[index];
      row.r.classList.toggle("hidden", !aE);
      row.r.classList.toggle("mbh-i-xt-dong-chon", !!aE && aE.id === this.selected);
      row.ten.textContent = aE ? aE.name : "";
      row.cap.textContent = aE ? String(aE.level) : "";
      row.phai.textContent = aE ? getTextContent(aE.party) : "";
    });
    this.look.datTat(aB.length === 0);
    this.invite.datTat(aB.length === 0);
    this.pager.dat(this.page(), 1 / 0);
    this.pager.so.textContent = String(aB.length === 0 && this.key === "" ? 1 : this.page());
  }
};
var Title = class {
  constructor(env) {
    this.env = env;
    this.id = 0;
    let win = buildChe({
      x: 413,
      y: 196.6,
      w: 454,
      h: 338,
      nen: "pop-nho",
      tieuDe: getPlaceholder("更改称号"),
      tieuDeW: 268,
      dong: { x: 822, y: 162 },
    });
    this.p = m(win);
    let vao = win.el;
    buildBang({ x: 434.7, y: 245, w: 414, h: 182, vao: vao });
    this.head = getHead({ x: 450.4, y: 278.9 });
    vao.append(this.head.el);
    let match = getPlaceholder("Party_changeChenghaoPanel#昵称等级门派")
      .replace(/<[^>]*>/g, "")
      .match(/\S+[:：]/g) || ["Tên:", "Cấp:", "Phái:"];
    buildT(vao, match[0], "mbh-ngoc", 546.4, 262.4, 40, 27);
    this.name = buildT(vao, "", "mbh-xanh mbh-cat", 583.4, 262.4, 250, 27);
    buildT(vao, match[1], "mbh-ngoc", 546.4, 300.9, 40, 27);
    this.level = buildT(vao, "", "mbh-xanh", 580.4, 300.9, 30, 27);
    buildT(vao, match[2], "mbh-ngoc", 611.4, 300.9, 49, 27);
    this.party = buildT(vao, "", "mbh-xanh mbh-cat", 652, 300.9, 180, 27);
    buildT(
      vao,
      getPlaceholder("Party_changeChenghaoPanel#称号更改为").trim(),
      "mbh-ngoc",
      546.4,
      340.9,
      64,
      27,
    );
    this.input = getInput({
      x: 610.4,
      y: 339.4,
      w: 228,
      h: 30,
      toiDa: 12,
      vao: vao,
      onXong: () => this.submit(),
    });
    buildT(
      vao,
      getPlaceholder("Party_changeChenghaoPanel#帮中昵称最多六个字"),
      "mbh-do-tuoi mbh-giua",
      440,
      391,
      400,
      26,
    );
    buildNut({
      kieu: "to",
      chu: getPlaceholder("ApplicationJoinPartyPanel#查看资料"),
      x: 434.6,
      y: 453.5,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => env.actions.lookPlayer(this.id),
    });
    buildNut({
      kieu: "to",
      chu: getPlaceholder("Party_changeChenghaoPanel#变更称号"),
      x: 644.6,
      y: 453.5,
      w: 200,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => this.submit(),
    });
  }
  show(aB) {
    this.id = aB.id;
    this.head.datDo({ hinh: getSrc(aB.head) || "" });
    this.name.textContent = aB.name;
    this.level.textContent = String(aB.level);
    this.party.textContent = getTextContent(aB.party);
    this.input.datGiaTri(aB.title || "");
    this.p.open();
  }
  submit() {
    this.env.actions.setTitle(this.id, this.input.giaTri);
    this.p.close();
  }
};
function ee(aB) {
  let guild = aB.game && aB.game.guild,
    env = guild && guild.env;
  if (env) {
    aB.addStyle("css/m/bang-hoi.css");
    aB.addStyle("css/m/co-bang.css");
    for (let aE of [
      "info",
      "list",
      "create",
      "members",
      "search",
      "title",
      "kungfu",
      "news",
      "contribute",
      "copper",
      "token",
    ]) {
      let panel = env.panels[aE];
      if (panel && panel.p && panel.p.visible) {
        panel.p.close();
      }
    }
    env.alert = getAlert();
    env.panels.info = new Info(env);
    env.panels.list = new List(env);
    env.panels.create = new Create(env);
    env.panels.members = new Members(env);
    env.panels.search = new Search(env);
    env.panels.title = new Title(env);
    env.panels.kungfu = new Kungfu(env);
    env.panels.news = new News(env);
    env.panels.contribute = new Contribute(env);
    env.panels.copper = new Copper(env);
    env.panels.token = new Token(env);
    env.panels.list.render();
  }
}
export { ee };
