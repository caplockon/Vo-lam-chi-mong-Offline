import "./042-build-window.js";
import { d as buildBox } from "../game/network-and-world.js";
import { a as Drawer } from "../martial-arts/realm-window.js";
import { i as NUMBERS74, l as NUMBERS77 } from "../martial-arts/meridian-packets.js";
import {
  A as LABELS72,
  B as a0v,
  C as LABELS73,
  a as LABELS74,
  c as a0A,
} from "../martial-arts/progress-labels.js";
import {
  a as a7n,
  b as a7o,
  c as getRoot2,
  d as a7q,
  e as buildText3,
  g as buildImg,
  k as getClaim2,
  l as buildIbtn,
  p as a7C,
  q as getSrc3,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS114, c as afC, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { h as VALUE_3016, k as ajl } from "../ui-kit/art-loader.js";
import { s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { a as akC } from "../core/event-bus.js";
var CUA_BAN = "Của bạn";
var CO_THE_MO_KHOA = " có thể mở khóa";
var BAN_DA_MO_KHOA = "Bạn đã mở khóa.";
var VALUE_1122 = 112;
var VALUE_562 = 56;
function gb(al1) {
  buildBox("unlock:" + al1.label, {
    skin: "jie",
    tip: CUA_BAN + "【" + al1.label + "】" + CO_THE_MO_KHOA,
    onClick: () => {
      buildTabGlow(al1).catch(() => {});
    },
  });
}
async function buildTabGlow(al1) {
  akC.emit("attr:open");
  let al2 = null;
  try {
    al2 = await al1.open();
  } catch {
    al2 = null;
  }
  let offsetParent = al2 && al2.offsetParent;
  if (offsetParent) {
    for (let al5 of [...offsetParent.children]) {
      if (al5.classList.contains("nf-tab-glow")) {
        al5.remove();
      }
    }
    let span = document.createElement("span");
    span.className = "nf-tab-glow";
    span.style.left = Math.round(al2.offsetLeft + (al2.offsetWidth - VALUE_1122) / 2) + "px";
    span.style.top = Math.round(al2.offsetTop + (al2.offsetHeight - VALUE_562) / 2) + "px";
    offsetParent.append(span);
    ajl(span, LABELS122.UI, "ui.char.menu.btn.mc", { loop: false, onDone: () => span.remove() });
  }
  akC.emit("notice", { type: 0, text: BAN_DA_MO_KHOA + al1.label });
  akC.emit("feature:announced", { label: al1.label });
}
function bb(al1) {
  let level = 0;
  akC.on("self:info", () => {
    level = 0;
  });
  akC.on("self:attr", (payload) => {
    let level2 = payload && typeof payload.level == "number" ? payload.level : 0;
    if (!(level2 <= 0)) {
      if (level > 0 && level2 > level) {
        al1(level, level2);
      }
      level = level2;
    }
  });
}
var nJ = Math.round(1000 / VALUE_3016);
var VALUE_302 = 30;
var getFrames = (party) => (party > 4 ? 27 : 30);
var VALUE_69 = 6;
var set10 = new Set();
var map2 = new Map();
var srcs = [];
var wx = 0;
function u4() {
  for (; wx < VALUE_69 && srcs.length;) {
    let src = srcs.shift(),
      al2 = map2.get(src);
    if (!al2 || al2.im) {
      continue;
    }
    let image = (al2.im = new Image());
    wx++;
    image.src = src;
    let onerror = () => {
      wx--;
      if (map2.has(src)) {
        set10.add(src);
      }
      u4();
    };
    if (image.decode) {
      image.decode().then(onerror, onerror);
    } else {
      image.onload = image.onerror = onerror;
    }
  }
}
function h4(src, file) {
  return set10.has(src)
    ? true
    : (map2.has(src) || (map2.set(src, { im: null, file: file }), srcs.push(src), u4()), false);
}
function d4(set) {
  for (let [first, second] of map2) {
    if (!set.has(second.file)) {
      map2.delete(first);
      set10.delete(first);
    }
  }
}
function buildImg2(x, y) {
  let img = a7q(getRoot2("img", "mr-img hidden"), x, y);
  img.alt = "";
  img.draggable = false;
  return { img: img, file: "", frames: 30, play: true };
}
var PageView = class {
  constructor(record) {
    this.cx = record;
    this.cfg = null;
    this.st = null;
    this.view = 0;
    this.tick = 0;
    this.timer = 0;
    let root = (this.root = getRoot2("div", "mr-page mr-dantian hidden"));
    root.appendChild(buildImg("ui.char.dantian.ui", 0, 0));
    this.qiLeftWife = buildImg2(52, 50);
    this.qiLeftBox = a7q(getRoot2("div", "mr-layer"), 10, 60, 100, 100);
    this.qiLeft = buildImg2(0, 0);
    this.qiLeftBox.appendChild(this.qiLeft.img);
    this.qiRight = buildImg2(249, 49);
    this.qiRightWife = buildImg2(223, 90);
    this.qi = [this.qiLeftWife, this.qiLeft, this.qiRight, this.qiRightWife];
    root.appendChild(this.qiLeftWife.img);
    this.movie = a7q(getRoot2("img", "mr-img"), 176, 15);
    this.movie.alt = "";
    this.movie.draggable = false;
    let text = buildText3(3, 5, "mr-c-yellow mr-wrap", "", 160);
    buildLine3(text, afD(LABELS74["Dantian#丹田乃大乘武学之基石"], LABELS114.YELLOW), 0, true);
    this.levelName = buildText3(55, 166, "mr-c-white mr-center mr-dt-level", "", 64);
    buildTip3(this.qiLeftBox, () =>
      a7o(afC(a0v, [LABELS114.GREEN, LABELS114.ORANGE, LABELS114.PURPLE]), LABELS114.WHITE),
    );
    this.prev = a7q(
      buildIbtn({ skin: "previousButton" }, "", () => this.setView(this.viewLevel() - 1)),
      34,
      165,
    );
    this.next = a7q(
      buildIbtn({ skin: "nextButton" }, "", () => this.setView(this.viewLevel() + 1)),
      122,
      165,
    );
    this.upBtn = a7q(
      getClaim2("secondButton", LABELS73.upgrade, () => this.openDrawer()),
      26,
      193,
    );
    this.attr = buildText3(3, 241, "mr-c-blue50");
    this.skillAdd = buildText3(3, 280, "");
    this.skills = a7q(getRoot2("div", "mr-layer"), 11, 323, 392, 39);
    this.closed = buildText3(176, 100, "mr-c-red mr-center", LABELS73.closed, 215);
    root.append(
      this.movie,
      text,
      buildText3(3, 145, "mr-c-orange", LABELS74["Dantian#丹田修炼等级："], 160),
      this.prev,
      this.levelName,
      this.next,
      this.upBtn,
      buildText3(3, 222, "mr-c-orange", LABELS74["Dantian#丹田等级带来的人物属性加成："]),
      this.attr,
      buildText3(3, 260, "mr-c-orange", LABELS74["Dantian#丹田等级带来的武学层数加成："]),
      this.skillAdd,
      buildText3(3, 304, "mr-c-orange", LABELS74["Dantian#丹田等级对应可学新武学（需秘籍书）："]),
      this.skills,
      this.closed,
      this.qiLeftBox,
      this.qiRight.img,
      this.qiRightWife.img,
    );
    this.drawer = new Drawer({
      labels: {
        zhufu: LABELS73.zhufu,
        start: LABELS73.start,
        auto: LABELS73.auto,
        stop: LABELS73.stop,
      },
      onStart: () => record.send.dantian(NUMBERS77.Upgrade, 0),
      notify: (al4, al5) => record.notify(al4, al5),
      autoText: { start: LABELS74["已开始自动突破"], stop: LABELS74["已停止自动突破"] },
    });
    this.drawer.setTip([[LABELS73.zhufuTip, ""]]);
    root.appendChild(this.drawer.root);
  }
  setConfig(config) {
    this.cfg = config;
    this.render();
  }
  setState(state) {
    let al2 = this.st && state.level !== this.st.level;
    this.st = state;
    if (al2) {
      this.view = 0;
    }
    this.render();
  }
  onResult(al1) {
    if (al1.act === NUMBERS77.Upgrade) {
      if (al1.status === NUMBERS74.OK) {
        this.cx.notify(0, LABELS74["丹田气旋突破成功"]);
      } else {
        if (al1.status === NUMBERS74.Refused && this.drawer.auto) {
          this.cx.notify(0, LABELS74["已停止自动突破"]);
        }
      }
      this.drawer.afterResult(al1.status === NUMBERS74.Fail);
    }
  }
  closePanels() {
    this.drawer.close();
  }
  setActive(active) {
    clearInterval(this.timer);
    this.timer = 0;
    if (active) {
      this.warmMovie();
      this.timer = setInterval(() => {
        this.tick++;
        this.paintMovie();
      }, nJ);
    } else {
      d4(new Set());
    }
  }
  movies() {
    let list = [[this.movie, "res/data/mc/dantian/" + this.viewLevel() + ".swf", VALUE_302, true]];
    for (let al2 of this.qi) {
      if (al2.file) {
        list.push([al2.img, al2.file, al2.frames, al2.play]);
      }
    }
    return list;
  }
  paintMovie() {
    if (!(!this.st || !this.st.unlocked)) {
      for (let [first, file, third, fourth] of this.movies()) {
        let src = getSrc7(file, 0, { frame: fourth ? (this.tick % third) + 1 : 1 });
        if (first.getAttribute("src") !== src && (h4(src, file) || !first.getAttribute("src"))) {
          first.src = src;
        }
      }
    }
  }
  warmMovie() {
    if (this.st && this.st.unlocked) {
      let al1 = this.movies();
      d4(new Set(al1.map((item) => item[1])));
      for (let index = 0; index < VALUE_302; index++) {
        for (let [, file, third, fourth] of al1) {
          if (fourth ? index < third : index === 0) {
            h4(getSrc7(file, 0, { frame: fourth ? ((this.tick + index) % third) + 1 : 1 }), file);
          }
        }
      }
    }
  }
  setQi(al1, party, level, play) {
    al1.file =
      party >= 1 && level >= 1 ? "res/data/mc/dantian/" + party + "/" + level + ".swf" : "";
    al1.frames = getFrames(party);
    al1.play = play;
    al1.img.classList.toggle("mr-gray", !play);
    a7C(al1.img, !al1.file);
  }
  renderQi(level) {
    let al2 = this.st,
      party = al2.party || 0,
      al4 = (al2.spouseParty || 0) !== 0;
    this.setQi(this.qiRight, party, level, true);
    this.setQi(
      this.qiRightWife,
      al4 ? al2.spouseParty : 0,
      this.cx.readOnly ? al2.wife || 0 : level,
      true,
    );
    let spouseParty = al4 ? al2.spouseParty : party <= 2 ? party + 2 : party - 2,
      play = al4 && al2.wife > 0;
    this.setQi(this.qiLeft, party, al2.level, true);
    this.setQi(this.qiLeftWife, party >= 1 ? spouseParty : 0, play ? al2.wife : 1, play);
  }
  viewLevel() {
    return this.view || (this.st ? Math.max(1, this.st.level) : 1);
  }
  setView(view) {
    if (!(this.cx.readOnly || !this.cfg || view < 1 || view > this.cfg.top)) {
      this.view = view;
      this.render();
    }
  }
  openDrawer() {
    if (this.drawer.visible) {
      this.drawer.close();
    } else {
      this.drawer.open();
      this.renderDrawer();
    }
  }
  render() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2) {
      return;
    }
    let unlocked = al2.open && al2.unlocked;
    a7C(this.closed, unlocked);
    a7C(this.movie, !unlocked);
    a7C(this.qiLeftBox, !unlocked);
    if (al2.open) {
      if (!al2.unlocked) {
        this.closed.textContent = a0A;
      }
    } else {
      this.closed.textContent = LABELS73.closed;
    }
    let level = this.viewLevel(),
      level2 = cfg.levels[level - 1];
    if (!level2) {
      return;
    }
    this.renderQi(level);
    for (let al7 of this.qi) {
      if (!unlocked) {
        a7C(al7.img, true);
      }
    }
    this.warmMovie();
    this.paintMovie();
    this.levelName.textContent = LABELS72[level - 1] || level2.name;
    this.prev.disabled = !!this.cx.readOnly || level <= 1;
    this.next.disabled = !!this.cx.readOnly || level >= cfg.top;
    let list = [
      ["攻击", level2.atk],
      ["防御", level2.def],
      ["暴击", level2.crit],
      ["闪避", level2.dodge],
      ["生命上限", level2.hp],
    ];
    this.attr.textContent = list
      .filter(([, second]) => second > 0)
      .map(([first, second]) => LABELS74[first] + ":+" + second + "\x20")
      .join("");
    this.renderSkillAdd(level2);
    this.skills.replaceChildren();
    cfg.skills.slice(0, Math.max(0, level2.maxSkill)).forEach((skill, index) => {
      let ala = (al2.learned & (1 << index)) !== 0,
        slotElement = a7q(
          getRoot2("button", "mr-slot mr-skill"),
          index * 49 + (index > 3 ? 1 : 0),
          0,
        );
      slotElement.type = "button";
      if (
        !this.cx.skillTip ||
        !this.cx.skillTip(slotElement, () => ({
          skill: { id: skill.id, isDanTian: 1, level: 1, isLearn: ala ? 1 : 0 },
        }))
      ) {
        aif(slotElement, skill.name + "\x0a" + skill.desc);
      }
      slotElement.setAttribute("aria-label", skill.name);
      slotElement.classList.toggle("mr-gray", !ala);
      let src = getSrc3(skill.icon);
      if (src) {
        let root = getRoot2("img", "mr-slot-icon");
        root.alt = "";
        root.draggable = false;
        root.src = src;
        slotElement.appendChild(root);
      }
      if (ala && skill.useway === 1 && this.cx.dragSkill && !this.cx.readOnly) {
        this.cx.dragSkill(slotElement, skill.id);
      }
      this.skills.appendChild(slotElement);
    });
    this.upBtn.disabled =
      !!this.cx.readOnly || !(unlocked && al2.level < cfg.top && level === al2.level);
    if (this.drawer.visible) {
      if (this.upBtn.disabled) {
        this.drawer.close();
      } else {
        this.renderDrawer();
      }
    }
  }
  renderSkillAdd(level) {
    let joined = afC(LABELS74["Dantian#所有门派武学江湖绝学其他绝学"], [
      LABELS114.GREEN,
      LABELS114.GREEN,
      LABELS114.GREEN,
      level.school,
      level.gangster,
      level.others,
    ]);
    buildLine3(this.skillAdd, afD(joined, LABELS114.BLUE50), 0);
    let list = [
      ["门派武学包含：", level.schoolSkills],
      ["江湖绝学包含：", level.gangsterSkills],
      ["其他绝学包含：", level.otherSkills],
    ];
    a7n(this.skillAdd)
      .filter((item) => item.style.textDecoration === "underline")
      .forEach((item, index) => {
        let [first, second] = list[index] || [];
        if (first) {
          buildTip3(item, () => {
            let map = (second || []).map((item) => this.cx.skillName(item)).filter(Boolean),
              text = "";
            map.forEach((item, index) => {
              text += "[" + item + "]";
              if ((index + 1) % 4 === 0) {
                text += "<br>";
              } else {
                if (index !== map.length - 1) {
                  text += "：";
                }
              }
            });
            return a7o(
              "<font color='" +
                LABELS114.ORANGE +
                "\x27>" +
                LABELS74[first] +
                "</font><br><font color='" +
                LABELS114.GREEN_STRONG +
                "\x27>" +
                text +
                "</font>",
              LABELS114.WHITE,
            );
          });
        }
      });
  }
  renderDrawer() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2) {
      return;
    }
    let level = cfg.levels[al2.level - 1];
    if (!level) {
      return;
    }
    let item = cfg.items.get(level.itemId),
      itemName = level.itemName || (item ? item.name : "");
    this.drawer.setItem(item, itemName);
    this.drawer.setZhufu(al2.lucky, level.luckyMax);
    let al6 = this.cx.countItem(level.itemId);
    this.drawer.setNeed([
      [LABELS73.need, "mr-c-white"],
      [
        "" + itemName + level.itemCount + LABELS73.unit + "\x0a",
        al6 < 0 || al6 >= level.itemCount ? "mr-c-green" : "mr-c-red",
      ],
      ["" + LABELS73.odds + level.rate / 100 + "%", "mr-c-white"],
    ]);
    this.drawer.setEnabled(al2.level < cfg.top);
  }
};
function buildLeads2(al1, al2, al3) {
  let root = getRoot2("div", "mr-leads");
  al1.append(root);
  let root2 = null;
  function al6() {
    if (root2) {
      root2.remove();
      root2 = null;
    }
  }
  function drop() {
    let ala = root2 !== null;
    al6();
    if (ala && al3) {
      al3({ on: false });
    }
  }
  function nhan() {
    al2();
    drop();
  }
  function show() {
    al6();
    root2 = getRoot2("div", "mr-lead");
    let root3 = getRoot2("div", "mr-lead-title", LABELS74["【闭关满12小时】"]),
      root4 = getRoot2("div", "mr-lead-text"),
      joined = LABELS74["ImageLeadCanvas#恭喜您闭关已达12小时"];
    for (let [key, entry] of [LABELS114.GREEN, LABELS114.RED].entries()) {
      joined = joined.replace("$" + key, entry);
    }
    buildLine3(root4, afD(joined, LABELS114.WHITE), undefined, true);
    let root5 = getRoot2("div", "mr-lead-buttons");
    root5.append(getClaim2("secondButton", LABELS74["领取闭关收益"], nhan));
    let ibtn = buildIbtn({ skin: "closeButton" }, "Đóng", drop);
    ibtn.classList.add("mr-lead-close");
    root2.append(root3, root4, root5, ibtn);
    root.append(root2);
    if (al3) {
      let loi = LABELS74["ImageLeadCanvas#恭喜您闭关已达12小时"]
        .replace(/<br\s*\/?>/gi, "\x0a")
        .replace(/<[^>]*>/g, "")
        .split("\x0a")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(1)
        .reduce(
          (total, alj) =>
            total === "" ? alj : total + (/[.:!?]$/.test(total) ? "\x20" : ".\x20") + alj,
          "",
        );
      al3({
        on: true,
        tieuDe: LABELS74["【闭关满12小时】"],
        loi: loi,
        nutChu: LABELS74["领取闭关收益"],
        nhan: nhan,
      });
    }
  }
  return {
    show: show,
    drop: drop,
    get visible() {
      return root2 !== null;
    },
  };
}
var oJ = [
  [176, 7],
  [274, 23],
  [331, 79],
  [274, 141],
  [176, 155],
  [75, 141],
  [12, 79],
  [75, 23],
];
export { PageView, bb, buildLeads2, gb, oJ };
