import { i as NUMBERS3, m as NUMBERS4 } from "./meridian-packets.js";
import { D as o, a as LABELS } from "./progress-labels.js";
import { a as getWin } from "../settings/canvas-window.js";
import {
  b as s,
  c as getRoot,
  d as w,
  e as buildText,
  f as K,
  g as buildImg,
  h as getDragonImg,
  i as getWoundFrame,
  k as getClaim2,
  l as buildIbtn,
  m as getBar,
  n as buildCheck,
  p as a2,
  r as getSlot,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS2, c as a5, d as a6, e as a7, f as buildLine } from "../ui-kit/text-format.js";
import { f as buildTip } from "../hud/hud-frame.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { x as getSrc } from "../core/environment.js";
var VALUE_400 = 400,
  VALUE_1000 = 1000,
  Drawer = class {
    constructor(opts) {
      this.opts = opts;
      this.auto = false;
      this.busy = false;
      this.timer = 0;
      this.busyTimer = 0;
      this.root = w(
        getRoot("div", "mr-drawer hidden"),
        opts.left ?? -10,
        opts.top ?? 273,
        425,
        107,
      );
      this.root.append(
        getWoundFrame("backGroud", 0, 0, 425, 107),
        getWoundFrame("canvas1", 0, 0, 425, 107),
      );
      let layout = opts.layout || {},
        ae = (aj, ak, al) => layout[aj] || [ak, al];
      this.itemName = buildText(...ae("name", 17, 15), "mr-c-orange");
      this.slot = getSlot();
      w(this.slot.root, 17, 32);
      let drawerZhufuElement = w(getRoot("div", "mr-drawer-zhufu"), ...ae("zhufu", 65, 19)),
        root = getRoot("span", "t-label mr-c-orange", opts.labels.zhufu);
      if (layout.zhufuPre) {
        root.style.whiteSpace = "pre";
      }
      drawerZhufuElement.appendChild(root);
      this.bar = getBar("ui.kungfu.exp.bg", 120, 110, 4, 3);
      drawerZhufuElement.appendChild(this.bar.root);
      this.tip = buildText(...ae("tip", 63, 31), "mr-c-red mr-lead-1", "", 205);
      this.need = buildText(...ae("need", 270, 30), "mr-c-white mr-lead-6", "", 150);
      let skin = layout.skin || "smallButton";
      this.startBtn = w(
        getClaim2(skin, opts.labels.start, () => this.start(false)),
        ...ae("start", 310, 70),
      );
      this.autoBtn = w(
        getClaim2(skin, opts.labels.auto, () => this.toggleAuto()),
        ...ae("auto", 365, 70),
      );
      let ai = w(
        buildIbtn({ skin: "closeButton" }, "Đóng", () =>
          opts.closeAsk ? opts.closeAsk(() => this.close()) : this.close(),
        ),
        404,
        2,
        19,
        18,
      );
      this.root.append(
        this.itemName,
        this.slot.root,
        drawerZhufuElement,
        this.tip,
        this.need,
        this.startBtn,
        this.autoBtn,
        ai,
      );
      if (opts.labels.check) {
        this.check = w(
          buildCheck(false, (magic) => {
            this.stopAuto();
            if (opts.onCheck) {
              opts.onCheck(magic);
            }
          }),
          270,
          10,
        );
        this.checkLabel = buildText(291, 9, "mr-c-yellow", opts.labels.check);
        this.root.append(this.check, this.checkLabel);
      }
    }
    get visible() {
      return !this.root.classList.contains("hidden");
    }
    open() {
      this.setBusy(false);
      a2(this.root, false);
    }
    close() {
      this.stopAuto();
      this.setBusy(false);
      this.stopAuto();
      a2(this.root, true);
    }
    setChecked(checked) {
      if (this.check) {
        this.check.dataset.on = checked ? "1" : "0";
        this.check.classList.toggle("is-on", checked);
        this.check.setAttribute("aria-checked", checked ? "true" : "false");
      }
    }
    showCheck(ac) {
      if (this.check) {
        a2(this.check, !ac);
        a2(this.checkLabel, !ac);
      }
    }
    setItem(ac, ad) {
      this.itemName.textContent = ad || (ac ? ac.name : "");
      this.slot.set(ac);
    }
    setZhufu(lucky, ad) {
      this.bar.set(lucky, ad);
    }
    setTip(tip) {
      K(this.tip, tip);
    }
    setNeed(need) {
      K(this.need, need);
    }
    setBusy(busy) {
      this.busy = busy;
      this.startBtn.disabled = busy || this.auto;
      clearTimeout(this.busyTimer);
      this.busyTimer = busy ? setTimeout(() => this.afterResult(true), VALUE_1000) : 0;
    }
    setEnabled(enabled) {
      this.enabled = enabled;
      this.startBtn.disabled = !enabled || this.busy || this.auto;
      this.autoBtn.disabled = !enabled;
      if (!enabled) {
        this.stopAuto();
      }
    }
    start(ac) {
      if (!ac) {
        if (!this.auto) {
          this.opts.onStart();
        }
        return;
      }
      if (!this.busy) {
        this.setBusy(true);
        if (this.opts.onStart() === false) {
          this.afterResult(true);
        }
      }
    }
    say(ac) {
      if (this.opts.notify && ac) {
        this.opts.notify(0, ac);
      }
    }
    toggleAuto() {
      if (this.auto) {
        this.stopAuto();
        if (!this.opts.sayOnStop) {
          this.say(this.opts.autoText && this.opts.autoText.stop);
        }
        return;
      }
      if (!(this.opts.beforeAuto && !this.opts.beforeAuto())) {
        if (this.opts.askAuto) {
          this.opts.askAuto(() => {
            if (!this.auto && this.visible && this.enabled !== false) {
              this.beginAuto();
            }
          });
          return;
        }
        this.beginAuto();
      }
    }
    beginAuto() {
      this.say(this.opts.autoText && this.opts.autoText.start);
      this.auto = true;
      this.autoBtn.textContent = this.opts.labels.stop;
      this.startBtn.disabled = true;
      this.start(true);
    }
    stopAuto() {
      clearTimeout(this.timer);
      this.timer = 0;
      if (this.auto) {
        this.auto = false;
        this.autoBtn.textContent = this.opts.labels.auto;
        if (this.opts.sayOnStop) {
          this.say(this.opts.autoText && this.opts.autoText.stop);
        }
      }
      this.startBtn.disabled = this.busy || this.enabled === false;
    }
    afterResult(ac) {
      this.setBusy(false);
      clearTimeout(this.timer);
      if (!!this.auto) {
        if (!ac || !this.visible) {
          this.stopAuto();
          return;
        }
        this.timer = setTimeout(() => {
          if (this.auto && this.visible) {
            this.start(true);
          }
        }, VALUE_400);
      }
    }
  },
  NUMBERS = [115, 35, 100, 28, 110, 63, 115, 33, 65, 76],
  NUMBERS2 = [305, 270, 225, 195, 165, 135, 102, 78, 46, 2],
  u = (ac, name) => "<font color='" + ac + "\x27>" + name + "</font>";
function U() {
  let ac = LABELS["JingJieshuoming#朝廷积弱铁骑犯境大侠郭靖为救百姓于水火邀天下英雄于少林寺商讨"]
    .normalize("NFC")
    .replace(/Tàng Kinh (Bí|Mật) Quyển/g, "Tàng Kinh Quyển");
  return "<textformat leading='3'>" + a6(a5(ac, [LABELS2.ORANGE, LABELS2.WHITE])) + "</textformat>";
}
var PageView = class {
  constructor(record) {
    this.cx = record;
    this.cfg = null;
    this.st = null;
    this.view = 0;
    this.levelBtns = [];
    this.helpWin = null;
    let root = (this.root = getRoot("div", "mr-page mr-jingjie hidden"));
    root.append(
      getWoundFrame("box_transparence", 0, 0, 184, 365),
      getWoundFrame("box_transparence", 183, 0, 221, 365),
      buildImg("ui.char.jingjie.bg1", 1, 2),
      buildImg("ui.char.jingjie.bg2", 184, 2),
    );
    this.btns = w(getRoot("div", "mr-layer"), 0, 0);
    this.picture = getDragonImg(getSrc("/res/ui/jingjie/1.png"), 205, 10);
    this.helpBtn = w(
      getClaim2("smallButton", LABELS["境界说明"], () => this.openHelp()),
      105,
      8,
    );
    this.actBtn = w(
      getClaim2("smallButton", LABELS["开始领悟"], () => this.openDrawer()),
      310,
      222,
    );
    this.attrMain = buildText(205, 280, "");
    this.attrSkill = buildText(300, 280, "");
    this.weilie = buildText(228, 7, "mr-c-red", LABELS["境界-位列仙班已激活"], 170);
    buildTip(this.weilie, () =>
      s(
        "<textformat leading='6'>" +
          u(
            LABELS2.WHITE,
            LABELS["境界-位列仙班已激活"] +
              "<br>" +
              o.weilieGain +
              "<br>" +
              LABELS[
                "境界-位列仙班特技:10%的几率触发无敌状态效果3秒；人物防御属性提升20%、生命属性提升50%"
              ],
          ) +
          "</textformat>",
        LABELS2.WHITE,
      ),
    );
    root.append(
      this.btns,
      this.picture,
      this.helpBtn,
      this.actBtn,
      buildText(205, 260, "mr-c-green", LABELS["本境界获得属性提升："]),
      this.attrMain,
      this.attrSkill,
      this.weilie,
    );
    this.drawer = new Drawer({
      labels: {
        zhufu: LABELS["突破祝福值："],
        start: LABELS["开始突破"],
        auto: LABELS["自动突破"],
        stop: LABELS["停止突破"],
      },
      onStart: () => record.send.jingjie(NUMBERS4.Upgrade, this.st ? this.st.level + 1 : 1),
      left: -15,
      top: 266,
      layout: {
        name: [12, 3],
        zhufu: [63, 18],
        zhufuPre: true,
        tip: [63, 33],
        need: [265, 34],
        skin: "secondButton",
        start: [270, 70],
        auto: [343, 70],
      },
      notify: (af, ag) => record.notify(af, ag),
      autoText: { start: LABELS["已开始自动领悟！"], stop: LABELS["已停止自动领悟！"] },
      sayOnStop: true,
      askAuto: (run) => this.askAuto(run),
      closeAsk: (af) => this.askClose(af),
    });
    buildLine(
      this.drawer.tip,
      a7(
        a5(
          a6(
            LABELS[
              "JingJieTuPoCanvas#突破失败将会增加一定幅度的祝福值祝福值越高则下次突破成功几率"
            ],
          ),
          [LABELS2.RED],
        ),
      ),
      0,
      true,
    );
    this.drawer.need.style.width = "";
    this.drawer.need.style.whiteSpace = "nowrap";
    root.appendChild(this.drawer.root);
    let ae = record.bag ? record.bag() : null;
    if (ae && ae.onChange) {
      ae.onChange((af) => {
        if (af === "bag" && this.drawer.visible) {
          this.renderDrawer();
        }
      });
    }
  }
  setConfig(config) {
    this.cfg = config;
    this.render();
  }
  setState(state) {
    let ad = this.st && state.level !== this.st.level;
    this.st = state;
    if (ad) {
      this.view = 0;
    }
    this.render();
  }
  onResult(ac) {
    if (ac.act === NUMBERS4.Upgrade) {
      this.drawer.afterResult(ac.status === NUMBERS3.Fail);
      if (ac.status === NUMBERS3.OK) {
        this.drawer.close();
        this.render();
      }
    }
  }
  closePanels() {
    this.drawer.close();
    if (this.helpWin) {
      this.helpWin.close();
    }
  }
  viewLevel() {
    if (this.view) {
      return this.view;
    }
    let top = this.cfg ? this.cfg.top : 10;
    return Math.min((this.st ? this.st.level : 0) + 1, top);
  }
  setView(view) {
    if (!this.cx.readOnly) {
      this.view = view;
      this.drawer.close();
      this.render();
    }
  }
  openDrawer() {
    if (!(this.actBtn.disabled || this.drawer.visible)) {
      this.drawer.open();
      this.renderDrawer();
      this.render();
    }
  }
  askAuto(run) {
    getBox({
      root: this.cx.ui,
      cls: "mr-alert mr-jj-auto",
      text: buildLine(
        getRoot("div"),
        a7(
          a5(
            LABELS["Dugujiujian_LingwuPanelMediator#您希望自动使用背包中的领悟道具领悟本阶招式1"],
            [LABELS2.RED, LABELS2.GREEN],
          ),
        ),
        undefined,
        true,
      ),
      buttons: [{ label: LABELS["开始自动领悟"], run: run }, { label: LABELS["取消"] }],
    });
  }
  askClose(ac) {
    let run = () => {
        ac();
        this.render();
      },
      zhufu = this.st ? this.st.zhufu : 0;
    if (zhufu <= 0) {
      run();
      return;
    }
    let joined =
      a5(LABELS["JingJieTuPoCanvas#境界突破祝福值重要提示境界突破失败将会增加一定幅度的祝福值祝"], [
        LABELS2.RED,
        LABELS2.GREEN,
        LABELS2.GREEN,
        LABELS2.RED,
        zhufu,
      ]).replace(/<s*$/, "") + "</textformat>";
    getBox({
      root: this.cx.ui,
      cls: "mr-alert mr-jj-close",
      text: buildLine(getRoot("div"), a7(joined), undefined, true),
      buttons: [{ label: LABELS["关闭面板"], run: run }, { label: LABELS["继续提升"] }],
    });
  }
  openHelp() {
    if (!this.helpWin) {
      let win = (this.helpWin = getWin(this.cx.ui, {
          kind: "panel_btn",
          title: LABELS["境界说明"],
          w: 530,
          h: 257,
          className: "mr-jj-help",
        })),
        text = buildText(20, 15, "");
      buildLine(text, a7(U()));
      win.body.append(
        text,
        w(
          getClaim2("secondButton", LABELS["关闭"], () => win.close()),
          227,
          189,
        ),
      );
    }
    this.helpWin.open();
  }
  levelTip(level) {
    let level2 = this.cfg && this.cfg.levels[level],
      ae = this.st;
    if (!level2 || !ae) {
      return "";
    }
    let level3 = ae.level,
      floor = ae.floor,
      ah =
        "" + LABELS["境界名称："] + u(LABELS2.GREEN, level2.name) + "<br>" + LABELS["境界状态："];
    ah +=
      level < level3
        ? u(LABELS2.GREEN, LABELS["已突破"])
        : level < floor
          ? u(LABELS2.YELLOW, LABELS["尚未突破"])
          : u(LABELS2.RED, LABELS["不可突破"]);
    ah +=
      "<br>" +
      LABELS["突破前提（副本）："] +
      (level < floor
        ? u(LABELS2.GREEN, LABELS["已达成"])
        : u(LABELS2.RED, "" + LABELS["通过藏经阁第"] + (level + 1) + LABELS["层"]));
    ah +=
      "<br>" +
      LABELS["突破前提（境界）："] +
      (level < level3 + 1 || level === 0
        ? u(LABELS2.GREEN, LABELS["已达成"])
        : u(LABELS2.RED, LABELS["领悟上一境界"]));
    ah += "<br>" + u(LABELS2.BLUE50, LABELS["突破方法："] + level2.desc);
    return ah;
  }
  actState(ac) {
    let ad = this.st,
      floor = ad.floor,
      af = ad.level + 1;
    return floor >= ac && (floor >= af || af - floor === 1)
      ? af > ac
        ? { label: LABELS["已领悟"], enabled: false }
        : { label: LABELS["开始领悟"], enabled: af === ac }
      : { label: LABELS["未领悟"], enabled: false };
  }
  render() {
    let cfg = this.cfg,
      ad = this.st;
    if (!cfg || !ad) {
      return;
    }
    let ae = this.viewLevel(),
      level = cfg.levels[ae - 1];
    if (!level) {
      return;
    }
    let flag = !!this.cx.readOnly;
    this.btns.replaceChildren();
    this.levelBtns = [];
    for (let index = 0; index < cfg.top && index < NUMBERS.length; index++) {
      let kind = ad.floor >= index + 1 ? (index < ad.level ? "a" : "b") : "c",
        ak = w(
          buildIbtn({ button: "ui.char.jingjie.btn." + kind }, "", () => this.setView(index + 1)),
          NUMBERS[index],
          NUMBERS2[index],
        );
      ak.dataset.level = String(index + 1);
      ak.dataset.kind = kind;
      if (flag) {
        ak.style.pointerEvents = "none";
      } else {
        buildTip(ak, () => s(this.levelTip(index), LABELS2.WHITE));
      }
      this.btns.appendChild(ak);
      this.levelBtns.push(ak);
    }
    this.picture.src = getSrc("/res/ui/jingjie/" + ae + ".png");
    this.renderAttrs(level);
    a2(this.weilie, !ad.weilie);
    let ah = flag ? { label: LABELS["开始领悟"], enabled: false } : this.actState(ae);
    this.actBtn.textContent = ah.label;
    this.actBtn.disabled = !(ad.open && ah.enabled) || this.drawer.visible;
    if (this.drawer.visible) {
      if (ad.open && ah.enabled) {
        this.renderDrawer();
      } else {
        this.drawer.close();
        this.actBtn.disabled = true;
      }
    }
  }
  renderAttrs(level) {
    let ad = (joined) =>
      "<textformat leading='1'><font color='#00ffff'>" + joined + "</font></textformat>";
    buildLine(
      this.attrMain,
      a7(
        ad(
          [
            LABELS["攻击："] + "+" + level.atk,
            LABELS["防御："] + "+" + level.def,
            LABELS["生命："] + "+" + level.hp,
            LABELS["内力："] + "+" + level.mp,
            LABELS["体力："] + "+" + level.sp,
          ]
            .map((item) => item + "<br>")
            .join(""),
        ),
      ),
    );
    let joined = [
      [LABELS["门派绝学："], level.attPhai],
      [LABELS["江湖绝学："], level.attGiangHo],
      [LABELS["其他绝学："], level.attOther],
    ]
      .filter(([, second]) => second !== 0)
      .map(([first, second]) => first + "+" + second + LABELS["层"] + "<br>")
      .join("");
    buildLine(this.attrSkill, a7(ad(joined)));
  }
  itemOf(id) {
    let item = this.cfg && this.cfg.items && this.cfg.items.get(id);
    if (item) {
      return item;
    }
    let ae = this.cx.bag ? this.cx.bag() : null,
      af = ae && ae.def ? ae.def(id) : null;
    return af ? { id: id, name: af.name, icon: af.icon } : undefined;
  }
  countOf(ac) {
    let ad = this.cx.bag ? this.cx.bag() : null;
    return ad && ad.store ? ad.store.countOf(ac) : this.cx.countItem(ac);
  }
  renderDrawer() {
    let cfg = this.cfg,
      ad = this.st;
    if (!cfg || !ad) {
      return;
    }
    let level = cfg.levels[ad.level];
    if (!level) {
      this.drawer.setEnabled(false);
      return;
    }
    let item = this.itemOf(level.itemId),
      name = item ? item.name : "",
      count = this.countOf(level.itemId),
      ai = count >= 0 && count < level.itemCount;
    this.drawer.setItem(item, name);
    this.drawer.slot.root.classList.toggle("mr-gray", ai);
    this.drawer.setZhufu(ad.zhufu, level.zhufuMax);
    buildLine(
      this.drawer.need,
      a7(
        "<textformat leading='3'>" +
          u(LABELS2.WHITE, LABELS["本次提升需要："] + "\x20") +
          u(ai ? LABELS2.RED : LABELS2.GREEN, name + "\x20" + level.itemCount + LABELS["本"]) +
          "<br>" +
          u(LABELS2.WHITE, "" + LABELS["本次提升成功率："] + level.prob / 100 + "%") +
          "</textformat>",
      ),
    );
    this.drawer.setEnabled(true);
  }
};
export { Drawer as a, U as b, PageView as c };
