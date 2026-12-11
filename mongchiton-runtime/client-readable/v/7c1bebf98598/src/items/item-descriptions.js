import {
  B as c,
  F as VALUE_1,
  G as VALUE_2,
  H as VALUE_3,
  I as VALUE_4,
  J as VALUE_7,
  K as VALUE_8,
  L as VALUE_9,
  N as VALUE_22,
  a as LABELS13,
  t as VALUE_23,
  u as VALUE_32,
} from "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { a as t, e as buildNoicon } from "../ui-kit/item-icon.js";
import { n as A } from "../rewards/reward-text.js";
import { W as C } from "../ui-kit/art-loader.js";
var LABELS = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#9933fa", "#ffd700", "#ffd700"],
  LABELS2 = [
    "",
    "Vũ Khí",
    "Kỳ Binh",
    "Y Phục",
    "Bao Tay",
    "Dây Lưng",
    "Giày",
    "Trang Sức",
    "Dây Chuyền",
    "Nhẫn",
    "Thủ Trạc",
    "Ngọc Bội",
    "Phi Phong",
    "Đặc Thù",
    "Thần Khí",
  ],
  LABELS3 = ["", "Thiếu Lâm", "Toàn Chân", "Cổ Mộ", "Đào Hoa", "Bạch Thoát Sơn", "Minh Giáo"],
  rt = [
    { attr: VALUE_1, key: "attack", label: "Công", optIndex: 0 },
    { attr: VALUE_2, key: "defence", label: "Phòng", optIndex: 1 },
    { attr: VALUE_3, key: "crit", label: "Bạo", optIndex: 2 },
    { attr: VALUE_4, key: "dodge", label: "Né", optIndex: 3 },
    { attr: VALUE_7, key: "hp", label: "Sinh lực", optIndex: 4 },
    { attr: VALUE_8, key: "mp", label: "Nội lực", optIndex: 5 },
    { attr: VALUE_9, key: "sp", label: "Thể lực", optIndex: 6 },
  ],
  ut = [],
  tt = { nameOf: null, iconOf: null },
  VALUE_5 = 5,
  LABELS4 = {
    [VALUE_1]: "攻击",
    [VALUE_2]: "防御",
    [VALUE_3]: "暴击",
    [VALUE_4]: "闪避",
    [VALUE_7]: "生命值上限",
    [VALUE_5]: "攻击速度",
  },
  ht = [
    null,
    { name: "Thanh Long Chiến", attr: "Tăng lực tấn công", max: 5 },
    { name: "Chu Tước Chiến", attr: "Phản đòn", max: 4 },
    { name: "Bạch Hổ Chiến", attr: "Bỏ qua phòng thủ", max: 5 },
    { name: "Huyền Vũ Chiến", attr: "Giảm sát thương", max: 4 },
  ],
  LABELS5 = { 1: "攻击", 2: "防御", 5: "血量", 6: "体力", 7: "内力" },
  LABELS6 = {
    1: "攻击",
    2: "防御",
    3: "暴击",
    4: "闪避",
    5: "生命值上限",
    6: "体力值上限",
    7: "内力上限",
    8: "攻击速度",
    9: "移动速度",
  },
  VALUE_100 = 100,
  KIND_5 = 5,
  KIND_12 = 12,
  xt = new Intl.NumberFormat("vi-VN");
function getTextContent(copper) {
  return xt.format(Math.floor(copper));
}
function at(party) {
  return party === 1 || party === 2 || party === 6 || party === 7 || party === 8;
}
function Ut(def, level, sex, party = 0) {
  return def.limitGrade > level
    ? false
    : def.party > 0
      ? party > 0
        ? def.party === party
        : at(def.party) === (sex !== 1)
      : true;
}
function qt(def, bind, giaTri) {
  return def.flags & VALUE_22 ? Math.floor(giaTri * def.salePrice * (bind ? 0.5 : 1)) : 0;
}
function At(D) {
  let E = 0;
  for (let star of D.stars) {
    if (star > 0) {
      E++;
    }
  }
  return E;
}
function $t(def, E) {
  let list = [],
    K = E ? At(E) + (E.star11 ? 1 : 0) : 0,
    innate = E ? E.innate : 0;
  for (let M of rt) {
    let base = def[M.key];
    if (!(base > 0)) {
      continue;
    }
    let strengthen = Math.trunc(base * K * 0.291),
      innate2 = Math.ceil((base * innate) / 100);
    list.push({
      key: M.key,
      label: M.label,
      base: base,
      strengthen: strengthen,
      innate: innate2,
      total: base + strengthen + innate2,
    });
  }
  return list;
}
function St(gems, nameOf) {
  return gems.map((gem) => {
    let K = LABELS13[LABELS4[gem.type]];
    return K ? nameOf(gem.id) + "   " + K + "+" + Math.trunc(gem.val) : nameOf(gem.id);
  });
}
function _t(position) {
  return (position >= 1 && position <= 12) || position === 14 || (position >= 21 && position <= 24);
}
var LABELS7 = ["", "dugu_qinglong", "dugu_zhuque", "dugu_baihu", "dugu_xuanwu"];
function yt(D) {
  return /\(loại 7\)/i.test(D);
}
function Lt(desc) {
  let list = [],
    list2 = [],
    K = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    L = 0,
    M = (desc) => {
      if (desc === "") {
        return;
      }
      let text = desc
        .replace(/&nbsp;/g, "\x20")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
      list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
    };
  for (let match = K.exec(desc); match !== null; match = K.exec(desc)) {
    M(desc.slice(L, match.index));
    L = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      M("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*(#[0-9a-fA-F]{6})/i.exec(match[3]);
          list2.push(
            match2 ? match2[1].toLowerCase() : list2.length > 0 ? list2[list2.length - 1] : null,
          );
        }
      }
    }
  }
  M(desc.slice(L));
  return list;
}
function Rt(expire) {
  let date = new Date(expire),
    F = (K) => String(K).padStart(2, "0");
  return (
    F(date.getHours()) +
    ":" +
    F(date.getMinutes()) +
    ":" +
    F(date.getSeconds()) +
    " - " +
    F(date.getDate()) +
    "/" +
    F(date.getMonth() + 1) +
    "/" +
    date.getFullYear()
  );
}
var LABELS8 = Object.freeze({
    WHITE: "#ffffff",
    RED: "#ff0000",
    GREEN: "#00ff00",
    FULL: "#08ff19",
    HEAD: "#FF9A18",
    STAR: "#FF9A16",
    INNATE: "#ff9a16",
    HAMMER: "#ff9912",
    STRENGTHEN: "#3df0f7",
    BIND: "#8ea8d8",
    WORN: "#828282",
    YELLOW: "#ffff00",
    GREEN_STRONG: "#00c957",
    HOLES_NONE: "#00ffff",
    ENGRAVER: "#87ceeb",
  }),
  LABELS9 = [
    "",
    "武器",
    "骑战武器",
    "衣服",
    "护手",
    "护腰",
    "靴子",
    "头饰",
    "项链",
    "戒指",
    "手镯",
    "腰坠",
    "披风",
    "特殊",
    "神器",
    "玉佩",
    "玉佩",
    "游龙之刃",
    "轩辕剑",
    "弓",
    "",
    "鞍具",
    "缰绳",
    "蹬具",
    "蹄铁",
  ];
function Dt(position) {
  let text = "";
  if (position >= 0 && position < LABELS9.length) {
    text = LABELS9[position];
  } else {
    if (position === 50) {
      text = "徽章";
    } else {
      if (position >= 51 && position <= 60) {
        text = "神器";
      } else {
        if (position === 61 || (position >= 65 && position <= 99)) {
          text = "勋章";
        } else {
          if (position >= 2500 && position <= 2504) {
            text = "战旗";
          } else {
            if (position === 2703) {
              text = "神印";
            }
          }
        }
      }
    }
  }
  return (text && LABELS13[text]) || "";
}
var LABELS10 = ["无", "少林派", "全真教", "古墓派", "桃花岛", "白驼山", "明教"],
  LABELS11 = {
    attack: "攻击",
    defence: "防御",
    crit: "暴击",
    dodge: "闪避",
    hp: "生命值上限",
    sp: "体力值上限",
    mp: "内力上限",
  },
  LABELS12 = {
    1: "增加攻击力",
    2: "增加防御力",
    3: "增加暴击",
    4: "增加闪避",
    5: "增加攻击速度",
    6: "增加移动速度",
    7: "增加生命上限值",
    8: "增加内力上限值",
    9: "增加体力上限值",
    10: "增加潜能点个数",
    11: "增加等级",
    12: "增加经验",
    13: "增加坐骑经验",
    14: "增加真气储量",
    15: "增加战场声望",
    16: "恢复生命值",
    17: "恢复内力值",
    18: "恢复体力值",
    19: "恢复坐骑活力",
    20: "解除全部负面状态",
    21: "双倍经验获得",
    22: "双倍真气储量获得",
    23: "双倍坐骑经验获得",
  },
  u = (D) => (D === "天生" ? THIEN_SINH : LABELS13["ItemTipData#" + D]),
  THIEN_SINH = "Thiên Sinh";
function y(D, grade) {
  return String(D).replace("$0", () => String(grade));
}
function Ht(drugType, drugValue, F = "") {
  let K = LABELS12[drugType];
  return K ? LABELS13[K] + "       " + (drugValue >= 0 ? String(drugValue) : -drugValue + "%") : F;
}
function Vt(def, item, a2) {
  let a3 = !!item && item.durMax === undefined,
    quality = item ? (a3 && !(item.quality > 1) ? def.quality || 1 : item.quality) : 1,
    typeTip = a3 ? (item.typeTip ?? -1) : null,
    stars = a3 && typeTip !== 0 ? def.presetStars || [] : [],
    stars2 = typeTip === 1 ? stars : item ? item.stars : [],
    presetOpts = typeTip === 1 ? def.presetOpts || [] : item ? item.opts : [],
    presetHidden = typeTip === -1 ? def.presetHidden || [] : (item && item.hidden) || [],
    lines = [],
    ab = (text, color = LABELS8.WHITE, tone = "") => {
      let record = { text: text, tone: tone, color: color };
      lines.push(record);
      return record;
    },
    ac = def.kind === VALUE_23,
    ad = at(def.party);
  if (ac) {
    ab(u("佩戴部位") + "   " + Dt(def.position));
    if (def.grade !== undefined) {
      ab(y(u("装备阶数"), def.grade));
    }
  }
  let ae = a2.level < def.limitGrade;
  ab(
    y(u("使用等级"), def.limitGrade) + "\x20" + LABELS13["级"],
    ae ? LABELS8.RED : LABELS8.WHITE,
    ae ? "bad" : "",
  );
  if (ac || def.kind === KIND_5) {
    let ag = a2.party > 0 ? a2.party === def.party : ad === (a2.sex !== 1),
      ah = def.party > 0 && !ag;
    ab(
      y(u("门派限制"), LABELS13[LABELS10[def.party]] || ""),
      ah ? LABELS8.RED : LABELS8.WHITE,
      ah ? "bad" : "",
    );
  }
  lines.push({ text: "", tone: "desc", rule: true });
  if (ac && item) {
    let ai = def.durability > 0 ? (a3 ? def.durability : item.durMax) : 0;
    if (!(ai > 0)) {
      ab(u("耐久度1"), LABELS8.FULL, "full");
    } else {
      let dur = a3 ? ai : item.dur,
        ar = dur / ai <= 0.1;
      ab(
        u("耐久度2") + "   " + dur + "/" + ai,
        dur === ai ? LABELS8.FULL : ar ? LABELS8.RED : LABELS8.WHITE,
        dur === ai ? "full" : ar ? "bad" : "stat",
      );
    }
    if (Number.isInteger(item.holes) && item.holes >= 0) {
      ab(
        LABELS13["已打孔数："] + item.holes,
        item.holes === 0 ? LABELS8.HOLES_NONE : LABELS8.FULL,
        item.holes === 0 ? "stat" : "full",
      );
    }
    let starCount = stars2.length,
      ak = starCount > 0 && stars2.every((star) => star > 0),
      color = starCount === 0 ? LABELS8.WHITE : LABELS8.STAR;
    if (ak && starCount === 10) {
      let as = ab(y(u("强化等级1"), starCount), color, "star");
      as.diamond = true;
      if (item.star11) {
        as.parts = [
          { text: as.text, color: color },
          { text: LABELS13["千锤百炼额外加一星"], color: LABELS8.HAMMER },
        ];
        as.text += "\x20\x20" + LABELS13["千锤百炼额外加一星"];
      }
    } else {
      if (def.position !== 13 && def.position !== 18) {
        ab(y(u("强化等级2"), starCount), color, "star").diamond = false;
      }
    }
    if (starCount > 0) {
      lines.push({ text: "", tone: "stars", stars: stars2.slice(), star11: !!item.star11 });
    }
    let am = $t(def, a3 ? { stars: stars, innate: 0 } : item);
    if (am.length > 0 || def.attackSpeed > 0 || def.moveSpeed > 0) {
      let au = ab(u("基本属性"), LABELS8.HEAD, "head");
      for (let av of am) {
        let parts = [
          { text: "\x20\x20" + LABELS13[LABELS11[av.key]] + "  +" + av.base, color: LABELS8.WHITE },
        ];
        if (av.innate > 0) {
          parts.push({ text: "\x20\x20" + u("天生") + "  +" + av.innate, color: LABELS8.INNATE });
          let ax = (av.innate / av.base) * 100;
          if (ax === 100) {
            au.text += "(" + u("满天生") + ")";
          } else {
            if (ax > 0 && ax < 1) {
              ax = 1;
            }
            au.text += "(" + u("天生") + Math.floor(ax) + "% +" + av.innate + ")";
          }
        }
        if (av.strengthen > 0) {
          parts.push({ text: "\x20\x20" + u("强化") + av.strengthen, color: LABELS8.STRENGTHEN });
        }
        lines.push({ text: parts.map((part) => part.text).join(""), tone: "stat", parts: parts });
      }
      if (def.attackSpeed > 0) {
        ab("\x20\x20" + LABELS13["攻击速度"] + "  +" + def.attackSpeed, LABELS8.WHITE, "stat");
      }
      if (def.moveSpeed > 0) {
        ab("\x20\x20" + LABELS13["移动速度"] + "  +" + def.moveSpeed, LABELS8.WHITE, "stat");
      }
    }
    let map = presetOpts
      .map((opt) => ({ opt: opt, row: rt.find((item) => item.attr === opt.type) }))
      .filter((item) => item.row);
    if (map.length > 0) {
      let grade = item.hammer > 0 ? item.hammer : 0,
        az = ab(
          u("附加属性") + (grade > 0 ? y(u("千锤百炼额外追加"), grade) : ""),
          LABELS8.HEAD,
          "head",
        ),
        aA = true;
      for (let { opt, row } of map) {
        let aD = def.optMax[row.optIndex],
          aE = !a3 && aD > 0 && opt.val >= aD;
        aA = aA && aE;
        let color = LABELS[quality] || LABELS[1],
          parts = [
            { text: "\x20\x20" + LABELS13[LABELS11[row.key]] + "  +" + opt.val, color: color },
            { text: "    ", color: color },
          ],
          aH =
            grade > 0 && opt.val > 0
              ? Math.ceil((opt.val * (item.hammerMult || 5) * grade) / (item.hammerMax || 100))
              : 0;
        if (aH > 0) {
          parts[1].text = "\x20\x20";
          parts.push(
            { text: "" + LABELS13["追+"] + aH, color: LABELS8.YELLOW },
            { text: "\x20\x20", color: color },
          );
        }
        parts.push({
          text: aE ? nt(u) : "   " + u("最大可提升至") + aD,
          color: LABELS8.GREEN_STRONG,
        });
        lines.push({
          text: parts.map((part) => part.text).join(""),
          tone: "option",
          parts: parts,
          tight: true,
        });
      }
      if (aA) {
        az.text += "(" + LABELS13["满附加"] + ")";
      }
    }
    if (item.orange && item.orange.val > 0) {
      ab(LABELS13["传说属性"], LABELS8.HEAD, "head");
      ab(
        "\x20\x20" +
          (LABELS13[LABELS5[item.orange.type]] || "") +
          "  +" +
          Math.floor(item.orange.val),
        LABELS[5],
        "option",
      );
    }
    let ao = item.cvType > 0 ? ht[item.cvType] : null;
    if (ao && item.cvVal > 0) {
      let aI = String(a2.owner || "").replace(/^\[[^\]]*\]/, ""),
        aJ = ab(u("图腾属性") + (aI ? "\x20" : ""), LABELS8.HEAD, "gem");
      if (aI) {
        aJ.parts = [
          { text: aJ.text, color: LABELS8.HEAD },
          { text: "(" + aI + u("纹刻") + ")", color: LABELS8.ENGRAVER },
        ];
        aJ.text += aJ.parts[1].text;
      }
      ab(
        "\x20\x20" +
          ao.name +
          "\x20" +
          ao.attr +
          item.cvVal +
          "%" +
          (item.cvVal >= ao.max ? nt(u) : "\x20(" + u("最大") + ao.max + "%)"),
        LABELS8.YELLOW,
        "totem",
      );
      lines.push({
        text: "",
        tone: "zhanwen",
        zhanwen: LABELS7[item.cvType],
        pct: Math.min(1, item.cvVal / ao.max),
      });
    }
    let gems = item.gems || [];
    if (item.chienhon === true) {
      ab("  Đã khảm Chiến Hồn", LABELS8.HEAD, "gem");
    }
    if (_t(def.position)) {
      if (gems.length > 0) {
        let nameOf = tt.nameOf || a2.nameOf || ((aO) => "Bảo thạch " + aO),
          iconOf = tt.iconOf || a2.iconOf,
          aM = ab(
            u("镶嵌属性") + (item.gemTop ? "(" + LABELS13["满镶嵌"] + ")" : ""),
            LABELS8.HEAD,
            "gem",
          );
        aM.goldDiamond = true;
        aM.goldOn = !!item.gemTop;
        St(gems, nameOf).forEach((item, index) => {
          let aQ = ab("           " + item, LABELS8.HEAD, "gem");
          aQ.gemIcon = iconOf ? iconOf(gems[index].id) : 0;
        });
        let gemCount = gems.filter((gem) => yt(nameOf(gem.id))).length;
        if (gemCount > 0) {
          ab("  Tổng đá khảm: sinh lực +" + gemCount * VALUE_100, LABELS8.HEAD, "gem");
        }
      }
      lines.push({ text: "", tone: "gap", gap: true });
    }
    if (presetHidden.length > 0) {
      ab(LABELS13["隐藏属性"], LABELS8.HEAD, "head");
      for (let aO of presetHidden) {
        let text =
          "\x20\x20" +
          (LABELS13[LABELS6[aO.type]] || "") +
          "  +" +
          aO.val +
          "\x20\x20" +
          (aO.on ? "" : LABELS13["(未激活)"]);
        ab(text, aO.on ? LABELS8.FULL : LABELS8.WORN, aO.on ? "full" : "dim");
      }
    }
  } else {
    if (def.kind === VALUE_32) {
      ab("            " + u("使用效果"));
      ab(Ht(def.drugType, def.drugValue), LABELS8.WHITE, "stat");
    }
  }
  for (let aQ of ut) {
    aQ(def, item, a2, (text, tone = "", aT = {}) => lines.push({ text: text, tone: tone, ...aT }));
  }
  if (item && item.bind != null) {
    if (a2.shopOpen) {
      let count = item.count === 0 ? 1 : item.count;
      ab(
        "            " +
          u("出售总价") +
          "    " +
          (item.bind ? Math.floor(def.salePrice * count * 0.5) : def.salePrice * count),
        LABELS8.GREEN,
        "price",
      );
    }
    ab(
      "                    [" + (item.bind ? u("已绑定") : u("未绑定")) + "]",
      LABELS8.BIND,
      "bind",
    );
  }
  if (item && item.expire > (a2.now ?? Date.now())) {
    ab(u("过期失效时间") + "：" + Rt(item.expire), LABELS8.RED, "bad");
  }
  let af = def.kind === KIND_12;
  if (item && af && item.expire > (a2.now ?? Date.now())) {
    ab("Mở ra thú cưỡi có hạn tới lúc trên");
  } else {
    if (item && !(item.expire > 0) && item.hours > 0) {
      ab(A(item.hours, af), LABELS8.RED, "bad");
    }
  }
  return {
    name: def.name,
    nameColor: LABELS[quality] || LABELS[1],
    worn: a2.where === "body",
    icon: def.icon,
    iconBig: def.iconBig,
    expired: c(item, a2.now ?? Date.now()),
    stars: stars2,
    lines: lines,
    foot: [],
    desc: a2.desc ? Lt(a2.desc) : null,
    descPending: a2.desc === null,
  };
}
function nt(D) {
  return "【" + D("梦幻满值").replace(/^\s*\[(.*)\]\s*$/, "$1") + "】";
}
function buildSlot(D) {
  let root = t("div", "it-slot " + D),
    icon = t("div", "it-icon"),
    count = t("span", "it-count"),
    cdElement = t("div", "it-cd"),
    light = t("div", "it-light");
  root.appendChild(icon);
  root.appendChild(light);
  root.appendChild(count);
  root.appendChild(t("div", "it-redmask"));
  root.appendChild(t("div", "it-mark"));
  root.appendChild(cdElement);
  return {
    root: root,
    icon: icon,
    light: light,
    count: count,
    cd: cdElement,
    cdAnim: null,
    slot: 0,
  };
}
function buildFilled(view, def, item, K = {}) {
  let root = view.root,
    flag = !!def;
  root.classList.toggle("it-filled", flag);
  let quality = flag && item ? item.quality : 0;
  for (let index = 2; index <= 6; index++) {
    root.classList.toggle("it-q" + index, quality === index);
  }
  C(view.light, quality);
  let O = K.mark !== false,
    R = O && flag && !!K.unfit;
  root.classList.toggle("it-unfit", R);
  root.classList.toggle("it-bound", !!(O && flag && item && item.bind && !R));
  root.classList.toggle(
    "it-broken",
    !!(
      (K.broken ?? O) &&
      flag &&
      item &&
      def.kind === VALUE_23 &&
      item.durMax > 0 &&
      item.dur <= 0
    ),
  );
  root.classList.toggle("it-expired", flag && c(item));
  root.draggable = flag && !!item;
  buildNoicon(view.icon, flag ? iconPath(def.icon) : "");
  view.count.textContent = flag && item && item.count > 1 ? String(item.count) : "";
  let cooldownLeft = (flag && K.cooldownLeft) || 0;
  if (view.cdAnim) {
    view.cdAnim.cancel();
    view.cdAnim = null;
  }
  if (cooldownLeft > 0 && typeof view.cd.animate == "function") {
    let cooldownTotal = Math.max(K.cooldownTotal || cooldownLeft, cooldownLeft);
    view.cdAnim = view.cd.animate(Ct((1 - cooldownLeft / cooldownTotal) * 360), {
      duration: cooldownLeft,
      easing: "linear",
    });
  }
}
var VALUE_10 = 10;
function buildLv(view, item) {
  let stars = item && Array.isArray(item.stars) ? item.stars : [],
    K = view.lv;
  if (!K) {
    if (stars.length === 0) {
      return;
    }
    let box = t("div", "it-lv"),
      num = t("span", "it-lv-num");
    box.appendChild(num);
    view.root.insertBefore(box, view.cd);
    K = view.lv = { box: box, num: num };
  }
  let L = item && item.star11 ? 1 : 0;
  for (let star of stars) {
    if (star > 0) {
      L++;
    }
  }
  let M = L >= VALUE_10;
  K.box.classList.toggle("hidden", stars.length === 0);
  K.box.classList.toggle("is-full", M);
  K.box.classList.toggle("is-top", M && !!(item && item.gemTop));
  K.num.textContent = M || stars.length === 0 ? "" : String(stars.length);
}
var VALUE_6 = 6;
function lt(max) {
  let max2 = Math.min(Math.max(max, 0), 360),
    F = Math.tan((max2 * Math.PI) / 180),
    K,
    L;
  if (max2 < 45 || max2 >= 315) {
    K = 50 + 50 * F;
    L = 0;
  } else {
    if (max2 < 135) {
      K = 100;
      L = 50 - 50 / F;
    } else {
      if (max2 < 225) {
        K = 50 - 50 * F;
        L = 100;
      } else {
        K = 0;
        L = 50 + 50 / F;
      }
    }
  }
  let M = ct(K) + "%\x20" + ct(L) + "%",
    N = (O, R, S) => (max2 < O ? R + "%\x20" + S + "%" : M);
  return (
    "polygon(50% 50%, " +
    M +
    ",\x20" +
    N(45, 100, 0) +
    ",\x20" +
    N(135, 100, 100) +
    ",\x20" +
    N(225, 0, 100) +
    ",\x20" +
    N(315, 0, 0) +
    ", 50% 0%)"
  );
}
function ct(D) {
  return Math.round(D * 100) / 100;
}
function Ct(max) {
  let max2 = Math.min(Math.max(max, 0), 359),
    list = [];
  for (let max = max2; max < 360; max += VALUE_6) {
    list.push({ clipPath: lt(max), offset: (max - max2) / (360 - max2) });
  }
  list.push({ clipPath: lt(360), offset: 1 });
  return list;
}
export {
  LABELS as a,
  LABELS2 as b,
  LABELS3 as c,
  ut as d,
  tt as e,
  getTextContent as f,
  Ut as g,
  qt as h,
  St as i,
  Vt as j,
  buildSlot as k,
  buildFilled as l,
  buildLv as m,
  Ct as n,
};
