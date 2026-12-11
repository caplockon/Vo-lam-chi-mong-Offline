import { B as j, C as l, s as LABELS5, t as getSrc } from "../ui-kit/art-cache.js";
import { A as getHref, x as getSrc2 } from "../core/environment.js";
var LABELS = Object.freeze({
    bg: "ui.char.attribute.accomplishment.ui",
    itemBar: "ui.char.attribute.accomplishment.bg.bar",
    barBg: "ui.char.attribute.accomplishment.colorBar.bg",
    slot: "ui.char.attribute.accomplishment.slot.big",
    complete: "ui.char.attribute.accomplishment.complete",
    contrast: "ui.char.attribute.accomplishment.contrast.ui",
    barGreen: "ui.main.color.green",
    barRed: "ui.main.color.red",
    trackUp: "ui.main.tasktrack.button.chengjiu.up",
    trackDown: "ui.main.tasktrack.button.chengjiu.down",
    checkOn: "ui.checkBox.select",
    checkOff: "ui.checkBox.unSelect",
  }),
  p = Object.freeze(
    ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"].map(
      (item) => "ui.char.attribute.accomplishment.number." + item,
    ),
  ),
  LABELS2 = Object.freeze({
    title: "title",
    body: "canvas",
    title2: "sceond_title",
    body2: "second_canvas",
    body2btn: "second_canvas_btn",
    close: "closeButton",
    second: "secondButton",
    small: "smallButton",
    drop: "bottomButton",
    input: "inputBg",
    menu: "backGroud",
    box: "box_transparence",
    tab: "tabBarButton",
    titleRow: "chenghaoDTButton",
    titleToggle: "chenghaoXYButton",
    search: "searchButton",
    prev: "previousButton",
    next: "nextButton",
  }),
  LABELS3 = Object.freeze({
    bg: "res/ui/UIditu/gerenchenghao/putongchenghao.swf",
    owned: "res/ui/UIditu/gerenchenghao/huode.swf",
  }),
  LABELS4 = Object.freeze({ 6: "ma-dau", 990702: "thich-khach", 37: "phu-hao", 38: "tieu-dao" });
function getSrc3(id) {
  let w = LABELS4[id];
  return w ? getHref("img/brand/dh-" + w + ".webp") : getSrc(LABELS5.SCENE, "ui.paihang.ph" + id);
}
function getSrc4(ico) {
  return getSrc2("/res/data/ico_big/ico" + ico + ".png");
}
function getSrc5(v) {
  return getSrc(LABELS5.UI, p[v]);
}
function k(v, w) {
  return l(v, LABELS2[w]);
}
function buildArt(v, w, y = false) {
  return j(v, LABELS2[w]).then((result) => {
    if (result && y) {
      v.classList.add("has-art");
    }
    return result;
  });
}
export { LABELS as a, getSrc3 as b, getSrc4 as c, getSrc5 as d, k as e, buildArt as f };
