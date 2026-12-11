import { a as LABELS, e, g as f, h as g, i } from "./siege-labels.js";
import {
  $ as buildDialog,
  ba as buildAbs,
  ca as getMax,
  da as buildAbs2,
  e as r,
  f as t,
  ga as getAuto,
} from "./guild-window.js";
import { a as LABELS2, e as x, f as buildLine } from "../ui-kit/text-format.js";
import { d as B } from "../ui-kit/item-tooltip-bindings.js";
import { V as Scroll, k as E, l as G } from "../ui-kit/art-loader.js";
import { i as H } from "../ui-kit/window-placement.js";
import { A as getHref, x as getSrc } from "../core/environment.js";
var src = getSrc("/art/program526/skin/ui.tse/"),
  file = "res/data/mc/youlongziren.swf",
  id = 0,
  id2 = 115101,
  src2 = getSrc("/res/data/ico_jpg/icon_3982.jpg");
function buildAbs3(listX, y, R, S) {
  return t(r("div", "gd-abs gd-l gd-center gd-clip " + S), listX, y, R);
}
function buildAbs4(listX, listY, joined, orange = LABELS2.WHITE, T) {
  let absElement = t(r("div", "gd-abs gd-l sg-html"), listX, listY, T);
  buildLine(absElement, x(joined, orange), undefined, T !== undefined);
  return absElement;
}
function buildLord(O, actions) {
  let dialog = buildDialog(O, {
      title: LABELS["襄阳归属"],
      width: 680,
      height: 380,
      kind: "big",
      cls: "sg-lord",
      onClose: () => ag(),
    }),
    canvas = dialog.canvas,
    absElement = t(r("div", "gd-abs sg-lord-bg"), 10, 2, 659, 301);
  canvas.appendChild(absElement);
  let luck = t(r("img", "gd-abs sg-lord-mc"), 13, 24);
  luck.alt = "";
  luck.draggable = false;
  canvas.appendChild(luck);
  let node = t(r("div", "gd-abs sg-item"), 270, 127);
  B(node, () => ({ id: id2, count: 1 }));
  let itemIconElement = r("img", "sg-item-icon");
  itemIconElement.alt = "";
  itemIconElement.draggable = false;
  itemIconElement.src = src2;
  node.appendChild(itemIconElement);
  canvas.appendChild(node);
  canvas.appendChild(
    buildAbs4(
      20,
      200,
      "<textformat leading='5'>" + LABELS["XiangYangGuiShuPanel#帮主特权"] + "</textformat>",
      LABELS2.ORANGE,
    ),
  );
  let abs = buildAbs3(314, 30, 353, "c-yellow");
  abs.textContent = LABELS["帮会名字"];
  canvas.appendChild(abs);
  let list = [
      { key: "城主", x: 392, y: 74, gift: "每日免费领取金锭", n: 6 },
      { key: "副城主", x: 392, y: 119, gift: "每日免费领取银锭", n: 2 },
      { key: "兵马元帅", x: 387, y: 165, gift: "每日免费领取铁锭", n: 1 },
      { key: "政令大臣", x: 387, y: 212, gift: "每日免费领取铁锭", n: 1 },
      { key: "后勤总管", x: 387, y: 257, gift: "每日免费领取铁锭", n: 1 },
    ],
    list2 = [];
  list.forEach((item) => {
    canvas.appendChild(buildAbs2(LABELS[item.key], item.x, item.y, "c-green"));
    let abs = buildAbs3(456, item.y, 119, "");
    list2.push(abs);
    canvas.appendChild(abs);
    canvas.appendChild(buildAbs2(LABELS[item.gift] + "*" + item.n, 454, item.y + 20, "c-blue"));
  });
  let absElement2 = t(r("div", "gd-abs sg-row"), 64, 314);
  absElement2.append(
    buildAbs(LABELS["税率与税收"], () => revenue.open()),
    buildAbs(LABELS["城战声望商店购物"], () => actions.shop()),
  );
  let absElement3 = t(r("div", "gd-abs sg-row"), 310, 314);
  absElement3.append(
    buildAbs(LABELS["攻城规则查询"], () => help.open()),
    buildAbs(LABELS["攻城日程查询"], () => todo.open()),
    buildAbs(LABELS["提交攻城申请"], () => submit.open()),
  );
  canvas.append(absElement2, absElement3);
  let revenue = (() => {
      let dialog = buildDialog(O, {
          title: LABELS["襄阳城税率与税收"],
          width: 284,
          height: 264,
          kind: "small",
          cls: "sg-revenue",
        }),
        canvas = dialog.canvas;
      canvas.appendChild(t(r("div", "gd-abs sg-revenue-bg"), 6, 2, 272, 199));
      let am = "RevenuePanel#";
      canvas.appendChild(buildAbs2(LABELS[am + "0"], 14, 10, "c-blue50"));
      let abs = buildAbs3(137, 10, 75, "c-orange");
      canvas.appendChild(abs);
      canvas.appendChild(buildAbs2(LABELS[am + "1"], 14, 32, "c-blue50"));
      let abs2 = buildAbs3(137, 32, 75, "c-orange");
      canvas.appendChild(abs2);
      let tax = 0,
        aq = 0,
        ar = () => {
          abs2.textContent = tax + "%";
        },
        absElement = t(r("button", "gd-abs gd-step gd-sub", "-"), 115, 31, 19, 18),
        absElement2 = t(r("button", "gd-abs gd-step gd-sum", "+"), 214, 31, 19, 18);
      absElement.type = "button";
      absElement2.type = "button";
      absElement.addEventListener("click", () => {
        if (tax > 0) {
          tax--;
          ar();
        }
      });
      absElement2.addEventListener("click", () => {
        if (tax < aq) {
          tax++;
          ar();
        }
      });
      canvas.append(absElement, absElement2);
      canvas.appendChild(
        t(
          getMax(LABELS["确定"], () => actions.setTax(tax)),
          233,
          31,
        ),
      );
      canvas.appendChild(buildAbs2(LABELS[am + "2"], 14, 60, "c-blue50"));
      let orangeElement = buildAbs2("", 118, 60, "c-orange");
      canvas.appendChild(orangeElement);
      canvas.appendChild(buildAbs2(LABELS[am + "3"], 14, 82, "c-blue50"));
      let orangeElement2 = buildAbs2("", 118, 82, "c-orange");
      canvas.appendChild(orangeElement2);
      let absElement3 = t(r("div", "gd-abs gd-l sg-html"), 14, 105);
      canvas.appendChild(absElement3);
      canvas.appendChild(
        t(
          buildAbs(LABELS[am + "9"], () => {
            dialog.close();
            actions.takeTax();
          }),
          52,
          211,
        ),
      );
      canvas.appendChild(
        t(
          buildAbs(LABELS["取消"], () => dialog.close()),
          174,
          211,
        ),
      );
      return {
        root: dialog.root,
        open() {
          buildLine(absElement3, x(i()));
          dialog.open();
          actions.askTax();
        },
        close: () => dialog.close(),
        set(ay) {
          tax = Math.trunc((ay.rate / 10000) * 100);
          aq = ay.c;
          abs.textContent = tax + "%";
          ar();
          orangeElement.textContent = String(ay.yesterday);
          orangeElement2.textContent = String(ay.left);
          buildLine(absElement3, x(g(ay.a, ay.b, ay.c)));
        },
      };
    })(),
    submit = (() => {
      let dialog = buildDialog(O, {
          title: LABELS["提交攻城申请"],
          width: 284,
          height: 264,
          kind: "small",
          cls: "sg-submit",
        }),
        canvas = dialog.canvas;
      canvas.appendChild(t(r("div", "gd-abs sg-submit-bg"), 6, 2, 272, 199));
      let am = "SumbitGongChengPanel#";
      canvas.appendChild(
        buildAbs4(
          13,
          4,
          "<textformat leading='0.1'>" +
            LABELS[am + "0"].replace("$0", LABELS2.ORANGE) +
            "</textformat>",
        ),
      );
      canvas.appendChild(
        buildAbs4(
          16,
          64,
          LABELS[am + "1"].replace("$0", LABELS2.ORANGE) +
            LABELS[am + "2"].replace("$0", LABELS2.WHITE),
        ),
      );
      let absElement = t(r("div", "gd-abs gd-l sg-html gd-wrap"), 10, 107, 270);
      canvas.appendChild(absElement);
      let abs = buildAbs(LABELS[am + "3"], () => {
        dialog.close();
        actions.register();
      });
      abs.classList.add("sg-submit-ok");
      canvas.appendChild(t(abs, 0, 212));
      let auto = getAuto((auto) => actions.setAuto(auto));
      auto.root.classList.add("sg-tudk");
      let orangeElement = buildAbs2("Tự động đăng ký Công Thành", 37, 217, "c-orange sg-tudk-chu");
      canvas.append(t(auto.root, 12, 216), orangeElement);
      abs.classList.add("sg-submit-ok-phai");
      let setAuto = (au, blend) => {
        auto.set(au);
        auto.enable(blend);
        orangeElement.classList.toggle("is-off", !blend);
        auto.root.title = orangeElement.title = blend
          ? "Bật thì mỗi kỳ công thành máy chủ tự đăng ký cho bang (trừ 1 Bang Chủ Lệnh)."
          : "Chỉ bang chủ hoặc phó bang đổi được.";
      };
      setAuto(true, false);
      let setTime = (now) => buildLine(absElement, x(f(now)), undefined, true);
      return {
        root: dialog.root,
        open() {
          setTime(Date.now());
          dialog.open();
          actions.askDate();
        },
        close: () => dialog.close(),
        setTime: setTime,
        setAuto: setAuto,
      };
    })(),
    todo = (() => {
      let dialog = buildDialog(O, {
          title: LABELS["攻城日程查询"],
          width: 284,
          height: 264,
          kind: "small",
          cls: "sg-todo sg-plain",
        }),
        viewport = t(r("div", "gd-abs sg-todo-view"), 6, 2, 252, 230),
        content = r("div", "sg-todo-content");
      viewport.appendChild(content);
      dialog.canvas.appendChild(viewport);
      let scroll = new Scroll({
          parent: dialog.canvas,
          viewport: viewport,
          content: content,
          x: 258,
          y: 2,
          height: 230,
        }),
        set = (ap) => {
          content.textContent = "";
          let listY = 5;
          for (let ar of ap) {
            let absElement = t(r("div", "gd-abs gd-l sg-html"), 15, listY);
            buildLine(absElement, x(LABELS["GongChengToDoPanel#0"], LABELS2.ORANGE));
            let absElement2 = t(r("div", "gd-abs gd-l sg-html"), 84, listY),
              av = x(e(ar));
            buildLine(absElement2, av);
            content.append(absElement, absElement2);
            let aw = av.lines.length * (15 + av.leading) + 4,
              absElement3 = t(r("div", "gd-abs sg-line"), 0, listY + aw + 5, 252, 2);
            content.appendChild(absElement3);
            listY += aw + 10;
          }
          content.style.height = listY + "px";
          scroll.update(listY);
        };
      return {
        root: dialog.root,
        open() {
          set([]);
          dialog.open();
          actions.askList();
        },
        close: () => dialog.close(),
        set: set,
      };
    })(),
    help = (() => {
      let root = r("div", "sg-help hidden"),
        helpBgElement = r("img", "sg-help-bg");
      helpBgElement.alt = "";
      helpBgElement.draggable = false;
      let helpCloseElement = r("button", "sg-help-close", "Đóng");
      helpCloseElement.type = "button";
      helpCloseElement.addEventListener("click", () => root.classList.add("hidden"));
      root.append(helpBgElement, helpCloseElement);
      O.appendChild(root);
      return {
        root: root,
        open() {
          helpBgElement.src = getHref("img/brand/gongchengHelpBg.png");
          root.classList.remove("hidden");
          H(root);
        },
        close: () => root.classList.add("hidden"),
      };
    })(),
    af = () => E(luck, file, id, { mode: "tick" }),
    ag = () => G(luck);
  function ah() {
    abs.textContent = "";
    for (let ak of list2) {
      ak.textContent = "";
    }
  }
  function open() {
    if (dialog.visible) {
      close();
      return;
    }
    ah();
    absElement.style.backgroundImage = 'url("' + src + 'ui.xiangyang.adscription.ui.png")';
    dialog.open();
    af();
    actions.askLord();
  }
  function close() {
    ag();
    dialog.close();
  }
  return {
    root: dialog.root,
    open: open,
    close: close,
    isOpen: () => dialog.visible,
    setLord(lord) {
      abs.textContent = lord.guildName;
      list2.forEach((item, index) => {
        item.textContent = lord.names[index + 1] || LABELS["无"];
      });
    },
    refresh() {
      if (dialog.visible) {
        actions.askLord();
      }
    },
    revenue: revenue,
    submit: submit,
    todo: todo,
    help: help,
    closeAll() {
      close();
      revenue.close();
      submit.close();
      todo.close();
      help.close();
    },
  };
}
export { file as a, id as b, id2 as c, buildLord as d };
