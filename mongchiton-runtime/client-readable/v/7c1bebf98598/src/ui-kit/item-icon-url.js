import { x as getSrc } from "../core/environment.js";
function iconPath(icon) {
  return icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + icon + ".jpg") : "";
}
function icoPath(iconBig) {
  return iconBig > 0 ? getSrc("/res/data/ico_big/ico" + iconBig + ".png") : "";
}
export { iconPath as a, icoPath as b };
