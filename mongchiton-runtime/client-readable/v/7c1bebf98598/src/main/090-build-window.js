import "./089-draw-view.js";
import { T as VALUE_161, f as VALUE_355 } from "../quests/quest-dialog-text.js";
import { e as buildText3, g as buildImg, k as getClaim2 } from "../ui-kit/drawer-controls.js";
import { I as aiH } from "../core/core-packets.js";
import {
  a as VALUE_10015,
  b as VALUE_99,
  c as VALUE_50022,
  i as aj1,
} from "../character/auto-play-config.js";
import { a as LABELS121 } from "../character/auto-play-labels.js";
import { buildWindow4 } from "./057-build-gray.js";
import {
  AUTO_FIGHT_PANEL,
  buildCheck2,
  buildCheckLabeled,
  buildIbtn2,
  buildInput2,
  h6,
  w4,
} from "./089-draw-view.js";
function buildWindow6(root, handlers) {
  let al3 = buildWindow4(root, {
      kind: "panel_btn",
      title: LABELS121["智能托管打怪设置"],
      w: w4,
      h: h6,
      className: "af-window",
    }),
    body = al3.body;
  body.appendChild(buildImg("ui.autoLine.ui", 10, 0));
  let buildPre = (alG, alH, hintTone, alJ) => {
      let text = buildText3(alG, alH, hintTone, alJ);
      text.classList.add("af-pre");
      text.style.whiteSpace = "pre";
      return text;
    },
    buildCWhite = (alG, alH) => {
      let text = buildText3(alG, alH, "mr-c-white", "");
      text.classList.add("af-plain");
      return text;
    },
    label = buildCWhite(220, 38),
    label2 = buildCWhite(220, 62),
    label3 = buildCWhite(220, 86),
    label4 = buildText3(79, 218, "mr-c-white", LABELS121["全部门派"]),
    label5 = buildText3(162, 218, "mr-c-white", LABELS121["全部等级"]),
    label6 = buildText3(244, 218, "mr-c-white", LABELS121["全部品质"]),
    label7 = buildText3(455, 36, "mr-c-white", LABELS121["普通攻击"], 76),
    label8 = buildText3(455, 60, "mr-c-white", LABELS121["普通攻击"], 76);
  label7.classList.add("af-area");
  label8.classList.add("af-area");
  body.append(
    buildPre(44, 37, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "当生命低于"]),
    label,
    buildPre(44, 61, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "当内力低于"]),
    label2,
    buildPre(44, 85, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "当体力低于"]),
    label3,
    buildText3(44, 112, "mr-c-yellow", LABELS121[AUTO_FIGHT_PANEL + "当人物双倍经验丹状态过期后"]),
    buildText3(44, 132, "mr-c-yellow", LABELS121[AUTO_FIGHT_PANEL + "当人物双倍真气丹状态过期后"]),
    buildText3(44, 152, "mr-c-yellow", LABELS121[AUTO_FIGHT_PANEL + "当坐骑双倍经验丹状态过期后"]),
    buildText3(44, 218, "mr-c-white", LABELS121["拾取"]),
    label4,
    label5,
    label6,
    buildText3(320, 218, "mr-c-white af-equip", LABELS121["装备"]),
    buildText3(44, 245, "mr-c-blue", LABELS121["拾取任务品"]),
    buildText3(44, 265, "mr-c-blue", LABELS121["拾取材料"]),
    buildText3(164, 245, "mr-c-blue", LABELS121["拾取药品"]),
    buildText3(164, 265, "mr-c-blue", LABELS121["拾取其他"]),
    buildText3(288, 245, "mr-c-blue", LABELS121["拾取铜币"]),
    buildPre(372, 36, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "人物自动使用1"]),
    label7,
    buildPre(372, 60, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "坐骑自动使用1"]),
    label8,
    buildPre(372, 163, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "自动战斗范围"]),
    buildPre(372, 183, "mr-c-white", LABELS121[AUTO_FIGHT_PANEL + "自动战斗时间"]),
    buildText3(44, 305, "mr-c-green af-hint af-hint-key", LABELS121["开始挂机打怪操作快捷键"]),
    buildText3(
      422,
      305,
      "mr-c-green af-hint af-hint-stop",
      LABELS121[AUTO_FIGHT_PANEL + "在地图任意空白处点击可中断挂机状态"],
    ),
  );
  let hpValue = buildInput2(116, 38, VALUE_10015),
    mpValue = buildInput2(116, 62, VALUE_10015),
    tlValue = buildInput2(116, 86, VALUE_10015),
    areaValue = buildInput2(488, 165, VALUE_99),
    timeValue = buildInput2(458, 185, VALUE_50022);
  body.append(hpValue, mpValue, tlValue, areaValue, timeValue);
  let record = {
      hp: buildCheck2(20, 37),
      mp: buildCheck2(20, 60),
      tl: buildCheck2(20, 84),
      charExp: buildCheck2(20, 113),
      charZq: buildCheck2(20, 133),
      rideExp: buildCheck2(20, 153),
      pick1: buildCheck2(20, 217),
      pick2: buildCheck2(20, 243),
      pick3: buildCheck2(20, 263),
      pick4: buildCheck2(138, 243),
      pick5: buildCheck2(138, 263),
      pick6: buildCheck2(262, 243),
    },
    skills = [
      buildCheckLabeled(372, 105, LABELS121["武神临体"], "mr-c-blue"),
      buildCheckLabeled(462, 105, LABELS121["战意激昂"], "mr-c-blue"),
      buildCheckLabeled(372, 125, LABELS121["隔空渡气"], "mr-c-blue"),
      buildCheckLabeled(462, 125, LABELS121["普渡慈航"], "mr-c-blue"),
      buildCheckLabeled(372, 145, LABELS121["夫妻守护"], "mr-c-blue"),
      buildCheckLabeled(462, 145, LABELS121["破血狂杀"], "mr-c-blue"),
      buildCheckLabeled(552, 105, LABELS121["凝血离魂"], "mr-c-blue"),
    ],
    skillAll = buildCheckLabeled(
      372,
      85,
      LABELS121["自动续用以下辅助类武功"],
      "mr-c-blue",
      (alG) => {
        for (let skill of skills) {
          skill.set(alG);
        }
      },
    ),
    option1 = buildCheckLabeled(
      372,
      205,
      LABELS121[AUTO_FIGHT_PANEL + "自动战斗结束后"],
      "mr-c-orange",
    ),
    option2 = buildCheckLabeled(
      372,
      225,
      LABELS121[AUTO_FIGHT_PANEL + "自动战斗时"],
      "mr-c-orange",
    ),
    option3 = buildCheckLabeled(
      372,
      245,
      LABELS121[AUTO_FIGHT_PANEL + "人物死亡后"],
      "mr-c-orange",
    ),
    option4 = buildCheckLabeled(
      372,
      265,
      LABELS121[AUTO_FIGHT_PANEL + "装备耐久为零时自动使用打磨石修理"],
      "mr-c-orange",
    );
  for (let key of Object.keys(record)) {
    body.appendChild(record[key].node);
  }
  body.append(
    skillAll.node,
    ...skills.map((skill) => skill.node),
    option1.node,
    option2.node,
    option3.node,
    option4.node,
  );
  let claim2 = getClaim2("secondButton", LABELS121["开始挂机"], () =>
    handlers.onStart(record3.read()),
  );
  claim2.classList.add("af-start");
  let claim22 = getClaim2("secondButton", LABELS121["停止挂机"], () => handlers.onStop());
  claim22.classList.add("af-stop");
  body.append(claim2, claim22);
  let options = [
      { value: 1, show: LABELS121["从小到大"] },
      { value: 2, show: LABELS121["从大到小"] },
    ],
    menus = [
      buildIbtn2(body, { bx: 278, by: 37, mx: 215, my: 55, mw: 81, lw: 60, label: label }),
      buildIbtn2(body, { bx: 278, by: 60, mx: 215, my: 79, mw: 81, lw: 60, label: label2 }),
      buildIbtn2(body, { bx: 278, by: 84, mx: 215, my: 103, mw: 81, lw: 60, label: label3 }),
      buildIbtn2(body, { bx: 137, by: 217, mx: 75, my: 235, mw: 81, lw: 77, label: label4 }),
      buildIbtn2(body, { bx: 219, by: 217, mx: 158, my: 235, mw: 81, lw: 60, label: label5 }),
      buildIbtn2(body, { bx: 301, by: 217, mx: 240, my: 235, mw: 81, lw: 77, label: label6 }),
      buildIbtn2(body, {
        bx: 536,
        by: 37,
        mx: 454,
        my: 55,
        mw: 101,
        lw: 80,
        label: label7,
        wide: true,
      }),
      buildIbtn2(body, {
        bx: 536,
        by: 60,
        mx: 454,
        my: 79,
        mw: 101,
        lw: 80,
        label: label8,
        wide: true,
      }),
    ];
  for (let alH of menus) {
    body.appendChild(alH.box);
  }
  let [first, second, third, fourth, fifth, sixth, seventh, eighth] = menus;
  first.setOptions(options);
  second.setOptions(options);
  third.setOptions(options);
  fourth.setOptions([
    { value: 0, show: LABELS121["全门派"] },
    { value: 1, show: LABELS121["少林派"] },
    { value: 2, show: LABELS121["全真教"] },
    { value: 3, show: LABELS121["古墓派"] },
    { value: 4, show: LABELS121["桃花岛"] },
  ]);
  fifth.setOptions(
    aj1().map((item) => ({
      value: item,
      show: item === 0 ? LABELS121["全部等级"] : item + LABELS121[AUTO_FIGHT_PANEL + "级以上"],
    })),
  );
  sixth.setOptions([
    { value: 0, show: LABELS121["全部品质"] },
    { value: 1, show: LABELS121["白品以上"] },
    { value: 2, show: LABELS121["蓝品以上"] },
    { value: 3, show: LABELS121["绿品以上"] },
    { value: 4, show: LABELS121["紫品以上"] },
  ]);
  let record2 = null,
    record3 = {
      root: al3.root,
      body: body,
      menus: menus,
      checks: {
        ...record,
        skillAll: skillAll,
        skills: skills,
        option1: option1,
        option2: option2,
        option3: option3,
        option4: option4,
      },
      inputs: {
        hpValue: hpValue,
        mpValue: mpValue,
        tlValue: tlValue,
        areaValue: areaValue,
        timeValue: timeValue,
      },
      startBtn: claim2,
      stopBtn: claim22,
      get visible() {
        return al3.visible;
      },
      open() {
        al3.open();
      },
      close() {
        al3.close();
      },
      setCharSkills(charSkills) {
        seventh.setOptions(
          charSkills.map((charSkill) => ({ value: charSkill.id, show: charSkill.name })),
        );
        let charSkill = record2 ? record2.charSkill : 50000;
        if (
          !seventh.selectValue(charSkill) &&
          !seventh.selectValue(50000) &&
          seventh.options.length > 0
        ) {
          seventh.select(0);
        }
      },
      setRideSkills(rideSkills) {
        eighth.setOptions(
          rideSkills.map((rideSkill) => ({ value: rideSkill.id, show: rideSkill.name })),
        );
        if (rideSkills.length === 0 || !record2 || !eighth.selectValue(record2.mountSkill)) {
          label8.textContent = "";
        }
      },
      write(cfg) {
        record2 = { ...cfg };
        record.hp.set(cfg.isSupplyHP);
        record.mp.set(cfg.isSupplyMP);
        record.tl.set(cfg.isSupplySP);
        hpValue.value = String(cfg.hpCount);
        mpValue.value = String(cfg.mpCount);
        tlValue.value = String(cfg.spCount);
        first.selectValue(cfg.hpType);
        second.selectValue(cfg.mpType);
        third.selectValue(cfg.spType);
        record.charExp.set(cfg.isAutoUseCharExp);
        record.charZq.set(cfg.isAutoUseCharZhenqi);
        record.rideExp.set(cfg.isAutoUseMountExp);
        record.pick1.set(cfg.isAutoPickUpEquip);
        record.pick2.set(cfg.isAutoPickUpTask);
        record.pick3.set(cfg.isAutoPickUpCaiLiao);
        record.pick4.set(cfg.isAutoPickUpDrug);
        record.pick5.set(cfg.isAutoPickUpOther);
        record.pick6.set(cfg.isAutoPickUpMoney);
        fourth.selectValue(cfg.equipMenpai);
        fifth.selectValue(cfg.equipLevel);
        sixth.selectValue(cfg.equipPinZhi);
        skillAll.set(cfg.isAutoUseAllSKill);
        skills[0].set(cfg.isAutoUseWuShenLinTi);
        skills[1].set(cfg.isAutoUseZhanYiJiAng);
        skills[2].set(cfg.isAutoUseGeKongDuQi);
        skills[3].set(cfg.isAutoUsePuDuCiHang);
        skills[4].set(cfg.isAutoUseFuQiShouHu);
        skills[5].set(cfg.isAutoUsePoXueKuangSha);
        skills[6].set(cfg.isAutoUseNingXueLiHun);
        areaValue.value = String(cfg.afkRangeCount);
        timeValue.value = String(cfg.afkTime);
        option1.set(cfg.isAfkOverComeback);
        option2.set(cfg.isHideBoss);
        option3.set(cfg.isAutoUseFlower);
        option4.set(cfg.isAutoUseDaMoShi);
      },
      read() {
        let alI = (alL, alM) => (alL.value === null ? alM : alL.value),
          alJ = (alL) => parseInt(alL.value, 10) || 0,
          record3 = { ...(record2 || {}) };
        record3.isSupplyHP = record.hp.get();
        record3.isSupplyMP = record.mp.get();
        record3.isSupplySP = record.tl.get();
        record3.hpCount = alJ(hpValue);
        record3.mpCount = alJ(mpValue);
        record3.spCount = alJ(tlValue);
        record3.hpType = alI(first, record3.hpType || 2);
        record3.mpType = alI(second, record3.mpType || 2);
        record3.spType = alI(third, record3.spType || 2);
        record3.isAutoUseCharExp = record.charExp.get();
        record3.isAutoUseCharZhenqi = record.charZq.get();
        record3.isAutoUseMountExp = record.rideExp.get();
        record3.isAutoPickUpEquip = record.pick1.get();
        record3.isAutoPickUpTask = record.pick2.get();
        record3.isAutoPickUpCaiLiao = record.pick3.get();
        record3.isAutoPickUpDrug = record.pick4.get();
        record3.isAutoPickUpOther = record.pick5.get();
        record3.isAutoPickUpMoney = record.pick6.get();
        record3.equipMenpai = alI(fourth, record3.equipMenpai || 0);
        record3.equipLevel = alI(fifth, record3.equipLevel || 0);
        record3.equipPinZhi = alI(sixth, record3.equipPinZhi || 0);
        record3.charSkill = alI(seventh, record3.charSkill || 50000);
        if (eighth.value !== null) {
          record3.mountSkill = eighth.value;
        }
        record3.isAutoUseAllSKill = skillAll.get();
        record3.isAutoUseWuShenLinTi = skills[0].get();
        record3.isAutoUseZhanYiJiAng = skills[1].get();
        record3.isAutoUseGeKongDuQi = skills[2].get();
        record3.isAutoUsePuDuCiHang = skills[3].get();
        record3.isAutoUseFuQiShouHu = skills[4].get();
        record3.isAutoUsePoXueKuangSha = skills[5].get();
        record3.isAutoUseNingXueLiHun = skills[6].get();
        record3.afkRangeCount = alJ(areaValue);
        record3.afkTime = alJ(timeValue);
        record3.isAfkOverComeback = option1.get();
        record3.isHideBoss = option2.get();
        record3.isAutoUseFlower = option3.get();
        record3.isAutoUseDaMoShi = option4.get();
        return record3;
      },
    };
  return record3;
}
var PACKET11 = Object.freeze({ Save: 1120, Start: 1121, Values: 1122, Spot: 1140 });
var PACKET12 = Object.freeze({
  Config: 1130,
  State: 1131,
  Saved: 1132,
  Time: 1133,
  Target: 1134,
  Move: 1135,
  Spot: 1141,
  SelfPlay: 1142,
});
for (let [key, entry] of Object.entries(PACKET11)) {
  aiH[entry] = "C.Auto" + key;
}
for (let [key, entry] of Object.entries(PACKET12)) {
  aiH[entry] = "S.Auto" + key;
}
function qk(payload, spotLevel, khe = 0) {
  let al4 = (alc) => ({
    sceneID: alc.sceneID,
    monsterID: alc.monsterID,
    x: alc.x | 0,
    y: alc.y | 0,
  });
  if (!payload) {
    return [];
  }
  if (Array.isArray(payload.selected) && payload.selected.length) {
    return payload.selected.map(al4);
  }
  let spots = Array.isArray(payload.spots) ? payload.spots : [],
    al6 = Math.max(1, Math.min(payload.maxSelect | 0 || 5, 5)),
    spots2 = spots.filter((spot) => spot.isSuggested);
  if (!spots2.length) {
    spots2 = spots
      .filter((spot) => spot.level <= spotLevel)
      .sort((left, right) => right.level - left.level);
  }
  let spots3 = spots2.filter((spot) => spot.level <= spotLevel + 2),
    spots4 = spots3.filter((spot) => !(spot.count < 8)),
    spots5 = spots4.length ? spots4 : spots3.length ? spots3 : spots2;
  if (!spots5.length) {
    return [];
  }
  let alb = (Math.max(khe | 0, 1) - 1) % spots5.length;
  return spots5.slice(alb).concat(spots5.slice(0, alb)).slice(0, al6).map(al4);
}
var kinds2 = Object.freeze([VALUE_161]);
var sK = Object.freeze([VALUE_355]);
var iK = Object.freeze([]);
var VALUE_5009 = 500;
var VALUE_812 = 8;
var VALUE_305 = 30;
var VALUE_80004 = 8000;
var VALUE_240000 = 240000;
var VALUE_512 = 5;
var VALUE_300000 = 300000;
var VALUE_60000 = 60000;
var VALUE_15003 = 1500;
var VALUE_3000002 = 300000;
var VALUE_120002 = 12000;
var VALUE_3000003 = 300000;
var text10 = "Đang chạy Tự chơi nhiệm vụ, hãy dừng trước";
var Nat = "Đã bật chế độ tự chơi. Bấm chuột xuống cảnh hoặc phím di chuyển để tắt.";
var DA_TAT_CHE_DO_TU_CHOI = "Đã tắt chế độ tự chơi.";
var Pat = "Người chơi điều khiển: đã tắt chế độ tự chơi.";
var Rat = /^\/tuchoi(?:\s+(\S+))?\s*$/i;
var LABELS38 = ["off", "tat", "tắt", "0"];
var LABELS39 = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyZ", "KeyX", "Space"];
function Kk(al1, al2, x, y) {
  return Math.max(Math.abs(al1 - x), Math.abs(al2 - y));
}
export {
  DA_TAT_CHE_DO_TU_CHOI,
  Kk,
  LABELS38,
  LABELS39,
  Nat,
  PACKET11,
  PACKET12,
  Pat,
  Rat,
  VALUE_120002,
  VALUE_15003,
  VALUE_240000,
  VALUE_300000,
  VALUE_3000002,
  VALUE_3000003,
  VALUE_305,
  VALUE_5009,
  VALUE_512,
  VALUE_60000,
  VALUE_80004,
  VALUE_812,
  buildWindow6,
  iK,
  kinds2,
  qk,
  sK,
  text10,
};
