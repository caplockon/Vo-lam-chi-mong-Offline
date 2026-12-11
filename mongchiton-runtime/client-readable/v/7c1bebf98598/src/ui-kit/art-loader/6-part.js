import "./5-build-right.js";
import { s as LABELS4 } from "../art-cache.js";
import { _o, ln } from "./3-build-no-cors.js";
import { Oo } from "./4-build-scroll.js";
var LABELS3 = Object.freeze({ 4: "ui.item.light3", 5: "ui.item.light4", 6: "ui.item.shishi.mc" });
function lc(light, quality) {
  let light2 = LABELS3[quality] || "";
  if (light.dataset.light !== light2) {
    light.dataset.light = light2;
    _o(light);
    light.style.backgroundImage = "";
    if (light2) {
      Oo(LABELS4.UI, light2).then((result) => {
        if (light.dataset.light === light2) {
          if (result) {
            light.style.backgroundImage = 'url("' + result + "\x22)";
          } else {
            ln(light, LABELS4.UI, light2);
          }
        }
      });
    }
  }
}
export { lc };
