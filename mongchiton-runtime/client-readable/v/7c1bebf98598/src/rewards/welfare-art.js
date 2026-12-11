import { s as LABELS2 } from "../ui-kit/art-cache.js";
import { x as getSrc } from "../core/environment.js";
var o = "res/ui/UIditu/monthSignIn/",
  a = Object.freeze({
    signBg: [o + "ui.qiandao.bg.swf", "每月签到界面"],
    dayOpen: [o + "bg1.swf", "bg1"],
    daySigned: [o + "bg_yqd.swf", "bg_yqd"],
    dayEmpty: [o + "bg_null.swf", "bg_null"],
    today: [o + "today.swf", "today"],
    activeBg: [LABELS2.UI, "ui.huodong.huoyuedu.ui"],
    onlineBg: [LABELS2.UI, "ui.huodong.zaixian.jiangli.ui"],
    weekMark: [LABELS2.UI, "ui.huodong.huoyuedu.qiandao.img"],
    starOff: [LABELS2.SCENE, "itemtip.s1"],
    starOn: [LABELS2.SCENE, "itemtip.s2"],
    barBg: [LABELS2.UI, "ui.char.attribute.accomplishment.colorBar.bg"],
    barRun: [LABELS2.UI, "ui.main.color.red"],
    barFull: [LABELS2.UI, "ui.main.color.green"],
    slot: [LABELS2.UI, "ui.tiem.slot"],
  }),
  u = Object.freeze({
    giftBox: {
      file: LABELS2.UI,
      up: "ui.main.button.gift.up",
      over: "ui.main.button.gift.over",
      down: "ui.main.button.gift.down",
    },
  }),
  LABELS = Object.freeze({
    title: "title",
    canvas: "canvas",
    canvasBtn: "canvas_btn",
    close: "closeButton",
    second: "secondButton",
    small: "smallButton",
    tab: "tabBarButton",
    box: "box",
  }),
  reward = Object.freeze({ id: 80000, count: 0, name: "Võ Lâm Lệnh (Tuần)", icon: 5337 }),
  src = getSrc("/res/data/ico_jpg/icon_");
export { a, u as b, LABELS as c, reward as d, src as e };
