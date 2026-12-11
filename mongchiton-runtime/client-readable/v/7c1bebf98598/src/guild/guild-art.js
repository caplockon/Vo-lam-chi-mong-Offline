import { k as f } from "../ui-kit/art-loader.js";
import { x as getSrc } from "../core/environment.js";
var src = getSrc("/art/program526/skin/skin.tse/"),
  src2 = getSrc("/art/program526/skin/ui.tse/");
function l(j) {
  return src + j + ".png";
}
function c(j) {
  return src2 + j + ".png";
}
var src3 = c("ui.ico.money.copper"),
  PACKET = Object.freeze({ 1209: 3822, 2031: 3890, 2032: 3889, 2033: 3887, 2034: 3888 });
function iconPath(j) {
  return j > 0 ? getSrc("/res/data/ico_jpg/icon_" + j + ".jpg") : "";
}
function I(flag, flagImg) {
  let q = Math.floor(flagImg / 10),
    u = flagImg % 10;
  f(flag, "res/data/mc/flag/lv" + q + "flag.swf", "ui.party.flag.lv" + q + "." + u);
}
function p(src, k) {
  let image = new Image();
  image.onload = () => {
    if (image.naturalWidth > 0) {
      k();
    }
  };
  image.src = src;
}
function buildArt(buff, src) {
  if (src) {
    p(src, () => {
      buff.style.backgroundImage = 'url("' + src + "\x22)";
      buff.classList.add("has-art");
    });
  }
}
export { l as a, src3 as b, PACKET as c, iconPath as d, I as e, p as f, buildArt as g };
