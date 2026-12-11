import { s as VALUE_55 } from "../core/core-packets.js";
function f(look) {
  let g = false;
  for (let h = look.length - 1; h >= 0; h--) {
    if (look[h].kind === VALUE_55) {
      g = look[h].avatar === 1;
      look.splice(h, 1);
    }
  }
  return g;
}
var textContent = "[GM]",
  _ = "【GM】";
export { f as a, textContent as b, _ as c };
