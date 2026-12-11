import "./1-build-tip.js";
import { T } from "./1-build-tip.js";
function Lt(bar, mp, mpMax) {
  if (typeof mp == "number" && typeof mpMax == "number") {
    bar.set(mp, mpMax);
  } else {
    bar.clear();
  }
}
function getTextContent(name) {
  return String(name || "").replace(/^(.*?)(\(.+\)*)$/, "$1");
}
function ve() {
  T.classList.remove("hidden");
}
export { Lt, getTextContent, ve };
