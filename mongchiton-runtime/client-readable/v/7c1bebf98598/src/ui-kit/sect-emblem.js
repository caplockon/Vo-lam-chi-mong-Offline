import { A as getHref } from "../core/environment.js";
var s =
    '<img src="' +
    getHref("img/brand/xem-tran-trong.webp") +
    '" alt="" aria-hidden="true" draggable="false" onerror="this.style.display=\'none\'">',
  n =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke-linecap="round" fill="none"><path d="M10 38 L36 12" stroke="#cfe6e0" stroke-width="4"/>\n<path d="M38 38 L12 12" stroke="#ffd23f" stroke-width="4"/><path d="M6 34 l8 8 M42 34 l-8 8" stroke="#a8691c" stroke-width="5"/></g>\n<circle cx="24" cy="25" r="3" fill="#ff5a48"/></svg>',
  VALUE_56_5 = 56.5;
function getInnerHTML(f) {
  let fixed = (VALUE_56_5 * (1 - Math.min(1, Math.max(0, f)))).toFixed(1);
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#2c4a46" stroke-width="3"/>\n<circle cx="12" cy="12" r="9" fill="none" stroke="#7fe0c4" stroke-width="3" stroke-dasharray="' +
    VALUE_56_5 +
    '" stroke-dashoffset="' +
    fixed +
    '"\nstroke-linecap="round" transform="rotate(-90 12 12)"/></svg>'
  );
}
var LABELS = Object.freeze({ 1: "shaolin", 2: "quanzhen", 3: "gumu", 4: "taohua" });
export { s as a, n as b, getInnerHTML as c, LABELS as d };
