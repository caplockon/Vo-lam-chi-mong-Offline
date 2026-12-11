import "./1-build-dd.js";
import { a as buildI, b as buildT, d as g } from "../meridian-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  O as p,
  ba as getHead,
  p as u,
} from "../../ui-kit/mobile-window.js";
import { a as LABELS } from "../../social/team-formations.js";
import { A as LABELS2, a as LABELS4 } from "../progress-labels.js";
import { q as getSrc } from "../../ui-kit/drawer-controls.js";
import { d as O } from "../../ui-kit/item-tooltip-bindings.js";
import { RGB_255_186_47, buildTa2 } from "./1-build-dd.js";
function buildDv(wuxuedan, V) {
  let win = getWin({
    tieuDe: "Đan điền võ học đơn",
    x: 37,
    y: 35,
    w: 603,
    h: 677,
    tieuDeW: 300,
    ten: "mkm-dv",
    onDong: () => wuxuedan.close(),
  });
  buildI(win.el, "dv-nen", 53, 76, 569, 597.5);
  buildT(win.el, "Cấp Đan Điền hiện tại", "mkm-ngoc", 81, 87, 250, 27);
  let ngocElement = buildT(win.el, "", "mkm-ngoc", 380, 87, 218, 27);
  ngocElement.style.textAlign = "right";
  buildT(
    win.el,
    "Võ học Đan Điền có thể học với cấp hiện tại",
    "mkm-vang mkm-giua",
    70,
    143.5,
    540,
    27,
  );
  let a2 = Array.from({ length: 8 }, (ac, ad) =>
    getHead({
      x: 82 + 65 * ad,
      y: 182.5,
      vao: win.el,
      khe: 5,
      onBam: () => {
        let ae = wuxuedan.skills.children[ad];
        if (ae) {
          ae.click();
          panelSau();
        }
      },
    }),
  );
  a2.forEach((item, index) =>
    p(item.el, (xuyen) => {
      let skill = wuxuedan.cfg && wuxuedan.cfg.skills[index];
      return skill
        ? buildTa2(
            item.el,
            skill,
            !!wuxuedan.st && (wuxuedan.st.learned & (1 << index)) !== 0,
            xuyen,
          )
        : null;
    }),
  );
  let a3 = (ac) =>
      ac
        .map(([first, second]) => '<span style="color:' + second + "\x22>" + first + "</span>")
        .join(""),
    slabElement = buildT(win.el, "", "mkm-slab mkm-wrap", 72, 292, 539, 50);
  slabElement.innerHTML = a3([
    ["Đan Điền võ học đơn:\n", RGB_255_186_47],
    [
      "Có thể học bất kỳ một võ học Đan Điền nào mà không cần đến sách kỹ năng",
      "rgb(244, 237, 138)",
    ],
  ]).replace(/\n/g, "<br>");
  let slabElement2 = buildT(win.el, "", "mkm-slab mkm-wrap", 81, 364, 495, 150);
  slabElement2.innerHTML = a3([
    ["Các bước:\n", RGB_255_186_47],
    [
      "1: Hãy chọn một trong những loại võ học Đan Điền chưa học\n2: Sau khi chọn, nhấp nút Bắt đầu học, sẽ được học ngay\nTrong quá trình học sẽ không mất bất kỳ sách Kỹ Năng Đan Điền nào, nhưng sẽ mất 1 Đan Điền Võ Học Đơn",
      "rgb(244, 237, 138)",
    ],
  ]).replace(/\n/g, "<br>");
  let head = getHead({ x: 308, y: 540, vao: win.el }),
    id = 0;
  O(head.el, () => (id ? { id: id } : null));
  let slabElement3 = buildT(win.el, "", "mkm-slab mkm-giua", 72, 604, 540, 27),
    nut = buildNut({
      kieu: "to",
      chu: LABELS4["学习"],
      x: 239,
      y: 635,
      onBam: () => wuxuedan.learn(),
      vao: win.el,
    });
  function panelSau() {
    let cfg = wuxuedan.cfg,
      ad = wuxuedan.st;
    if (!cfg || !ad || !win.mo) {
      return;
    }
    ngocElement.textContent = "";
    let ae = LABELS2[Math.max(1, ad.level) - 1] || "",
      [first, second] = /^(Cấp \d+) (\[.*\])$/.exec(ae) ? [RegExp.$1, RegExp.$2] : [ae, ""];
    ngocElement.append(u("span", "mkm-ngoc", first + "\x20"), u("span", "mkm-xanh", second));
    let count = wuxuedan.skills.children.length;
    a2.forEach((item, index) => {
      let skill = index < count ? cfg.skills[index] : null;
      item.el.classList.toggle("hidden", !skill);
      if (skill) {
        item.datDo({
          hinh: getSrc(skill.icon),
          tat: (ad.learned & (1 << index)) === 0,
          chon: wuxuedan.picked === skill,
          nhan: skill.name,
        });
      }
    });
    let item = cfg.items.get(cfg.itemPill);
    id = cfg.itemPill;
    let aj = V.countItem(cfg.itemPill);
    head.datDo({ hinh: item ? getSrc(item.icon) : "", so: aj >= 0 ? aj : "", tat: aj === 0 });
    let picked = wuxuedan.picked,
      index = picked ? cfg.skills.indexOf(picked) : -1,
      am = index >= 0 && (ad.learned & (1 << index)) !== 0;
    slabElement3.textContent = picked
      ? picked.name +
        ":\x20" +
        (am ? LABELS["OrderListRender#已学"] : LABELS["OrderListRender#未学"])
      : "";
    slabElement3.classList.toggle("mkm-xanh", !!picked && am);
    slabElement3.classList.toggle("mkm-do-nhat", !!picked && !am);
    nut.datTat(wuxuedan.learnBtn.disabled);
  }
  g(wuxuedan, "render", panelSau);
  g(wuxuedan, "paintPill", panelSau);
  let buildAnDv = () => {
    wuxuedan.win.root.classList.toggle("mkm-an-dv", wuxuedan.visible);
    if (wuxuedan.visible !== win.mo) {
      if (wuxuedan.visible) {
        win.hien();
        panelSau();
      } else {
        win.an();
      }
    }
  };
  new MutationObserver(buildAnDv).observe(wuxuedan.win.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
}
export { buildDv };
