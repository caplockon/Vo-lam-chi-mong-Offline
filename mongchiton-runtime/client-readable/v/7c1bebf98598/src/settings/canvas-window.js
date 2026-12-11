import { c as getRoot, d, l as buildIbtn, p as g } from "../ui-kit/drawer-controls.js";
import { i as h } from "../ui-kit/window-placement.js";
import { C as j } from "../ui-kit/art-cache.js";
var x = {
  panel: { title: "title", body: "canvas", head: 34, textY: 7 },
  panel_btn: { title: "title", body: "canvas_btn", head: 34, textY: 7 },
  sceondPanel: { title: "sceond_title", body: "second_canvas", head: 25, textY: 2 },
};
function getWin(k, q) {
  let u = x[q.kind],
    root = getRoot("div", "mr-window hidden " + (q.className || ""));
  root.style.width = q.w + "px";
  root.style.height = q.h + "px";
  root.style.left = "calc(50% - " + Math.round(q.w / 2) + "px)";
  root.style.top = "calc(50% - " + Math.round(q.h / 2) + "px)";
  let tip = d(getRoot("div", "mr-window-head"), 0, 0, q.w, u.head);
  j(tip, u.title, { mode: "slice" });
  let root2 = getRoot("div", "t-title mr-window-title", q.title);
  root2.style.top = u.textY + 2 + "px";
  tip.appendChild(root2);
  let body = d(getRoot("div", "mr-window-body"), 0, u.head - 1, q.w, q.h - u.head + 1);
  j(body, u.body, { mode: "slice" });
  let record = {
      root: root,
      body: body,
      get visible() {
        return !root.classList.contains("hidden");
      },
      open() {
        g(root, false);
        h(root);
      },
      close() {
        if (record.visible) {
          g(root, true);
          if (q.onClose) {
            q.onClose();
          }
        }
      },
    },
    y = Math.floor((u.head - 18) / 2),
    F = d(
      buildIbtn({ skin: "closeButton" }, "Đóng", () => record.close()),
      q.w - 19 - y,
      y,
      19,
      18,
    );
  F.classList.add("mr-close");
  root.append(body, tip, F);
  k.appendChild(root);
  return record;
}
export { getWin as a };
