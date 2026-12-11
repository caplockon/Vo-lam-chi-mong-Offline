import {
  a as c,
  b as d,
  d as buildText,
  e as buildText2,
  f as buildWin,
} from "./feast-window-frame.js";
import { a as getImage, c as getOkBtn, e as buildOff } from "./team-window-frame.js";
import { a as LABELS } from "./friend-labels.js";
import { f as buildMenu } from "../chat/chat-window-frame.js";
import { t as getTouch, u as r } from "../ui-kit/window-placement.js";
function emitSocialAddFriend(items, bus, row, y) {
  if (!Array.isArray(items) || !row || !row.name || (row.id > 0 && row.id === y)) {
    return;
  }
  let z = 0;
  for (; z < items.length && z < 2 && (items[z].label === "Xem tin" || items[z].label === "Mật");) {
    z++;
  }
  items.splice(z, 0, {
    label: LABELS["加友"],
    run: () => bus.emit("social:add-friend", { name: row.name }),
  });
}
function emitDazuoPair(bus, id) {
  return {
    label: LABELS["双修"],
    run: () => bus.emit("dazuo:pair", { kind: "dual", id: id, handled: false }),
  };
}
var C = "：",
  VALUE_10 = 10;
function emitSocialSendFlower(t, row, clientX, clientY) {
  if (row.id <= 0 || row.name === "") {
    return;
  }
  let items = [
    {
      label: LABELS["送花"],
      run: () => t.bus.emit("social:send-flower", { id: row.id, name: row.name }),
    },
  ];
  t.bus.emit("social:name-menu", { id: row.id, name: row.name, items: items });
  emitSocialAddFriend(items, t.bus, row, t.game.self ? t.game.self.id : 0);
  buildMenu(t.ui, clientX, clientY, items);
}
function buildApplyWin(J, api) {
  let Q = api.t,
    apply = buildWin(J.ui, "plain", "fe-apply-win", Q("#举办婚宴")),
    list = [];
  {
    let body = apply.body;
    body.append(getImage("div", "fe-bg fe-bg-apply"));
    body.append(
      c(buildText("fe-glow fe-lead1 fe-c-white", d(Q("MarriageWeddingPanel#婚宴信息"))), 15, 25),
    );
    body.append(
      c(buildText("fe-glow fe-lead1 fe-c-green", d(Q("MarriageWeddingPanel#婚宴信息2"))), 15, 120),
    );
    body.append(
      c(buildText("fe-glow fe-lead1 fe-c-yellow", d(Q("MarriageWeddingPanel#婚宴信息3"))), 15, 233),
    );
    body.append(buildText2("fe-glow fe-c-orange", Q("#婚宴举办说明") + C, 15, 327));
    body.append(
      c(buildText("fe-glow fe-lead1 fe-c-white", d(Q("MarriageWeddingPanel#婚宴信息4"))), 15, 345),
    );
    [75, 185, 300].forEach((item, index) => {
      let btnElement = c(
        getOkBtn("tm-btn fe-apply-btn", "secondButton", Q("#申请举办"), () => {
          api.send(1160, (writer) => writer.u8(index + 1));
        }),
        256,
        item,
      );
      list.push(btnElement);
      body.append(btnElement);
    });
  }
  apply.showButtons = (ar) => {
    for (let as of list) {
      as.classList.toggle("hidden", !ar);
    }
  };
  let gifts = buildWin(J.ui, "btn", "fe-gifts-win", Q("#红包列表")),
    record = { page: 1, pages: 1 },
    image = getImage("div", "fe-gift-list"),
    image2 = getImage("div", "fe-page-count"),
    okBtn = getOkBtn("tm-small", "smallButton", Q("#上一页"), () => ab(-1)),
    okBtn2 = getOkBtn("tm-small", "smallButton", Q("#下一页"), () => ab(1)),
    textElement = c(getImage("div", "fe-text fe-center fe-gift-title"), 6, 264),
    text = buildText2("fe-glow", "", 92, 289),
    text2 = buildText2("fe-glow", "", 92, 310),
    text3 = buildText2("fe-glow", "", 92, 332);
  {
    let body = gifts.body;
    body.append(getImage("div", "fe-bg fe-bg-gifts"));
    body.append(
      buildText2("fe-glow fe-c-blue50", Q("#宾客名称"), 35, 8),
      buildText2("fe-glow fe-c-blue50", Q("#等级"), 135, 8),
      buildText2("fe-glow fe-c-blue50", Q("#红包数额"), 196, 8),
    );
    for (let index = 0; index < VALUE_10; index++) {
      body.append(c(getImage("div", "fe-copper"), 176, 28 + index * 21));
    }
    let image3 = getImage("div", "fe-pager");
    image3.append(okBtn, image2, okBtn2);
    body.append(image, image3, textElement);
    body.append(buildText2("fe-glow", Q("#总参与人次") + C, 12, 288), text);
    body.append(buildText2("fe-glow", Q("#总红包收益") + C, 12, 310), text2);
    body.append(buildText2("fe-glow", Q("#剩余未领取") + C, 12, 332), text3);
    body.append(
      buildText2("fe-glow fe-c-red", Q("#婚宴结束后结婚双方可各自领走一半红包"), 10, 358),
    );
    let btnElement = c(
      getOkBtn("tm-btn fe-mid-btn", "secondButton", Q("#领取"), () => {
        gifts.close();
        api.send(1165);
      }),
      0,
      387,
    );
    btnElement.style.left = "";
    body.append(btnElement);
  }
  function buildGiftRow(av) {
    image2.textContent = record.page + "/" + record.pages;
    buildOff(okBtn, record.page > 1);
    buildOff(okBtn2, record.page < record.pages);
    image.textContent = "";
    for (let row of av.rows) {
      let image2 = getImage("div", "fe-gift-row");
      image2.append(
        getImage("div", "fe-gift-name " + (row.online ? "fe-c-white" : "fe-c-gray"), row.name),
        getImage("div", "fe-gift-level", String(row.level)),
        getImage("div", "fe-gift-copper", String(row.copper)),
      );
      image2.addEventListener("click", (event) =>
        emitSocialSendFlower(J, row, event.clientX, event.clientY),
      );
      image.append(image2);
    }
    textElement.textContent = av.name;
    text.textContent = String(av.count);
    text2.textContent = String(av.sum);
    text3.textContent = String(av.mine);
  }
  function ab(av) {
    let page = record.page + av;
    if (page >= 1 && page <= record.pages) {
      record.page = page;
      api.send(1161, (writer) => writer.u8(page));
    }
  }
  gifts.onOpen = () => {
    record.page = 1;
    record.pages = 1;
    buildGiftRow({ name: "", count: 0, sum: 0, mine: 0, rows: [] });
    api.send(1161, (writer) => writer.u8(1));
  };
  gifts.update = (av) => {
    if (!(!gifts.isOpen() || av.page !== record.page)) {
      record.pages = Math.max(av.pages, 1);
      buildGiftRow(av);
    }
  };
  let give = buildWin(J.ui, "btn", "fe-give-win", Q("#参加婚宴")),
    textElement2 = c(getImage("div", "fe-text fe-glow fe-center fe-c-orange fe-panel-title"), 6, 4),
    image3 = getImage("input", "fe-gift-input"),
    text4 = buildText2("fe-c-orange", "", 93, 230),
    root = buildText("fe-tip fe-lead6 hidden", d(Q("MarriageGiveCashGiftPanel#红包信息1"))),
    feastId = 0;
  {
    let body = give.body;
    image3.type = "text";
    image3.inputMode = "numeric";
    image3.maxLength = 10;
    image3.addEventListener("input", () => {
      image3.value = image3.value.replace(/[^0-9]/g, "");
    });
    body.append(getImage("div", "fe-bg fe-bg-give"), textElement2);
    body.append(
      c(
        buildText("fe-glow fe-lead2 fe-c-red", d(Q("MarriageGiveCashGiftPanel#赠送红包"))),
        10,
        100,
      ),
    );
    body.append(buildText2("fe-glow", Q("#请输入您要赠送的红包铜钱数额") + C, 10, 163));
    body.append(c(getImage("div", "fe-copper"), 68, 182), image3);
    body.append(buildText2("fe-glow", Q("#今日累计赠出红包数") + C, 10, 209), text4);
    body.append(c(getImage("div", "fe-copper"), 68, 229));
    let btnElement = c(
      getOkBtn("tm-btn fe-mid-btn", "secondButton", Q("#送上红包"), () => {
        let ax = Math.min(Number(image3.value) || 0, 900000000);
        if (feastId > 0) {
          api.send(1163, (writer) => writer.i32(feastId).i32(ax));
          api.closeTablePanels();
        }
      }),
      0,
      267,
    );
    btnElement.style.left = "";
    btnElement.addEventListener("pointerenter", () => {
      let rect = btnElement.getBoundingClientRect(),
        rect2 = J.ui.getBoundingClientRect();
      c(root, rect.left - rect2.left, rect.bottom - rect2.top + 2);
      root.classList.remove("hidden");
      r(root, rect);
    });
    btnElement.addEventListener("pointerleave", () => root.classList.add("hidden"));
    body.append(btnElement);
    J.ui.append(root);
  }
  give.show = (ax) => {
    api.closeTablePanels();
    feastId = ax.feastId;
    textElement2.textContent = ax.name;
    text4.textContent = String(ax.gifts);
    image3.value = String(ax.minCopper);
    give.open();
  };
  let close = give.close;
  give.close = () => {
    root.classList.add("hidden");
    close();
  };
  let dine = buildWin(J.ui, "btn", "fe-dine-win", Q("#参加婚宴")),
    textElement3 = c(getImage("div", "fe-text fe-glow fe-center fe-c-orange fe-panel-title"), 6, 6),
    text5 = buildText2("fe-glow", "", 162, 35),
    text6 = buildText2("fe-c-orange", "", 92, 148),
    text7 = buildText2("fe-c-orange", "", 92, 195),
    tableId = 0;
  {
    let body = dine.body;
    body.append(getImage("div", "fe-bg fe-bg-dine"), textElement3);
    body.append(buildText2("fe-glow", Q("#本餐桌上现在食物人数") + C, 10, 35), text5);
    body.append(
      c(
        buildText("fe-glow fe-center fe-lead6 fe-c-red", d(Q("MarriageDinePanel#婚宴信息"))),
        10,
        60,
      ),
    );
    body.append(
      c(buildText("fe-glow fe-lead6 fe-c-green", d(Q("MarriageDinePanel#婚宴信息2"))), 10, 223),
    );
    body.append(
      buildText2("fe-glow", Q("#今日食用婚宴所获得经验"), 10, 127),
      buildText2("fe-glow", Q("#今日食用婚宴所获得真气"), 10, 174),
    );
    body.append(
      c(getImage("div", "fe-copper"), 68, 147),
      c(getImage("div", "fe-copper"), 68, 193),
      text6,
      text7,
    );
    let btnElement = c(
      getOkBtn("tm-btn fe-mid-btn", "secondButton", Q("#食用餐桌上的菜肴"), () => {
        let az = tableId;
        api.closeTablePanels();
        api.send(1164, (writer) => writer.i32(az));
      }),
      0,
      267,
    );
    btnElement.style.left = "";
    body.append(btnElement);
  }
  dine.show = (az) => {
    api.closeTablePanels();
    tableId = az.tableId;
    textElement3.textContent = az.name;
    text5.textContent = String(az.left);
    text6.textContent = String(az.exp);
    text7.textContent = String(az.zhenqi);
    dine.open();
  };
  api.closeTablePanels = () => {
    give.close();
    dine.close();
  };
  return {
    apply: apply,
    gifts: gifts,
    give: give,
    dine: dine,
    openHost() {
      let buildMwCompact = () => {
        if (!(getTouch() && document.documentElement.classList.contains("vl-mw-compact"))) {
          apply.win.dataset.place = "pair-left";
          apply.win.dataset.placePair = ".fe-gifts-win";
        }
        apply.open();
        gifts.open();
        apply.showButtons(true);
      };
      if (apply.isOpen()) {
        apply.close();
        queueMicrotask(buildMwCompact);
      } else {
        buildMwCompact();
      }
    },
    toggleHelp() {
      delete apply.win.dataset.place;
      delete apply.win.dataset.placePair;
      apply.toggle();
      apply.showButtons(false);
    },
    closeAll() {
      apply.close();
      gifts.close();
      give.close();
      dine.close();
    },
  };
}
export { emitDazuoPair as a, emitSocialSendFlower as b, buildApplyWin as c };
