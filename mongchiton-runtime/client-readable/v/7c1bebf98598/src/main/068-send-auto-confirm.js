import "./067-window-view.js";
import { o as Buffer } from "../equipment/amulet-window.js";
import {
  d as type3,
  e as NUMBERS91,
  k as VALUE_1016,
  m as KIND_12,
  n as VALUE_1610,
} from "../social/mentor-shop.js";
import {
  c as a8R,
  d as buildText4,
  e as buildWin2,
  h as buildArt,
  i as buildSort,
  j as buildPager,
  k as a8Z,
  l as getTextContent16,
  m as buildText5,
} from "../social/mentor-window-frame.js";
import { a as getImage, c as getOkBtn, e as buildOff } from "../social/team-window-frame.js";
import { b as getTextContent17, d as buildArt2 } from "../social/team-art.js";
import { a as adl } from "../items/worn-equipment.js";
import { a as Figure } from "../rendering/avatar-figure.js";
import { d as Star } from "../character/attribute-details.js";
import {
  g as agj,
  k as buildSlot2,
  l as buildFilled,
  m as buildLv,
} from "../items/item-descriptions.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
var VALUE_3206 = 320;
function Bst(rows, al2, descending) {
  let al4 = rows.map((row, index) => ({ r: row, i: index }));
  al4.sort(
    (left, right) =>
      (descending ? al2(right.r) - al2(left.r) : al2(left.r) - al2(right.r)) || left.i - right.i,
  );
  return al4.map((item) => item.r);
}
function sendAutoConfirm(al1, api, al3) {
  let al4 = api.t,
    frame = buildWin2(al1.ui, "mt-finder", al4("#我要拜师"), "panel_btn"),
    body = frame.body,
    type = 1,
    rows = [],
    page = 1,
    pages = 1,
    id = 0,
    descending = true;
  body.append(a8R(buildArt("mt-bg-finder"), 10, 2));
  let figure = new Figure(),
    image = getImage("div", "mt-figure");
  image.append(figure.node);
  let image2 = getImage("div", "mt-figure-clip");
  image2.append(image);
  body.append(image2);
  let equipElement = a8R(getImage("div", "mt-equip"), 17, 9),
    map = new Map(),
    map2 = new Map(),
    alj = (slot) => {
      slot.root.addEventListener("pointerenter", (event) => {
        let alY = map2.get(slot.slot),
          alZ = api.items();
        if (alY && alZ) {
          api.tooltip.show(
            alY.id,
            () =>
              alZ.describe(alY, "other", (rows.find((row) => row.id === id) || { name: "" }).name),
            event.clientX,
            event.clientY,
            { anchor: slot.root },
          );
        }
      });
      slot.root.addEventListener("pointermove", (event) =>
        api.tooltip.move(event.clientX, event.clientY),
      );
      slot.root.addEventListener("pointerleave", () => api.tooltip.hide());
    };
  for (let key of Object.keys(adl)) {
    let slot = buildSlot2("mt-eslot");
    slot.slot = Number(key);
    a8R(slot.root, adl[key][0], adl[key][1]);
    alj(slot);
    equipElement.append(slot.root);
    map.set(slot.slot, slot);
  }
  body.append(equipElement);
  let slot = buildSlot2("mt-eslot mt-jade");
  slot.slot = VALUE_1610;
  a8R(slot.root, 138, 214);
  alj(slot);
  map.set(VALUE_1610, slot);
  body.append(slot.root);
  let text = buildText4("mt-c-green", al4("#亲传弟子数"), 20, 313),
    text2 = buildText4("mt-c-orange", "", 105, 330),
    text3 = buildText4("mt-c-orange", "", 105, 347);
  body.append(
    text,
    buildText4("mt-c-orange", al4("#战斗力"), 20, 330),
    text2,
    buildText4("mt-c-orange", al4("#武功境界"), 20, 347),
    text3,
  );
  let profile = () => {
      if (id) {
        al1.bus.emit("look:open", { id: id });
      }
    },
    okBtn = a8R(getOkBtn("tm-btn", "secondButton", al4("#TA的资料"), profile), 150, 340);
  buildOff(okBtn, false);
  body.append(okBtn);
  let star = new Star(al1.ui);
  body.append(a8R(star.node, 145, 22));
  let buffer = new Buffer(body),
    checkElement = a8R(getImage("button", "mt-check"), 12, 379);
  checkElement.type = "button";
  let image3 = getImage(
    "span",
    "mt-text mt-c-orange mt-check-label",
    al4("#自动同意玩家的收徒请求"),
  );
  checkElement.append(getImage("span", "mt-check-box"), image3);
  let toggleAuto = () =>
    api.send(NUMBERS91.AutoConfirm, (writer) => writer.u8(api.state.self.auto ? 0 : 1));
  checkElement.addEventListener("click", toggleAuto);
  body.append(checkElement);
  let alw = (alY) => () => {
      if (rows.length !== 0) {
        rows = Bst(rows, alY, descending);
        if (rows.length > 1) {
          descending = !descending;
        }
        buildRow();
        select(rows[0].id);
      }
    },
    alx = al4("#点击可排序"),
    text4 = buildText4("mt-c-white", al4("#徒弟数"), 430, 10);
  body.append(
    buildText4("mt-c-white", al4("#姓名"), 285, 10),
    buildText4("mt-c-white", al4("#等级"), 380, 10),
    text4,
    buildText4("mt-c-white", al4("#门派"), 500, 10),
    a8R(
      buildSort(
        alx,
        alw((alY) => alY.level),
      ),
      410,
      16,
    ),
    a8R(
      buildSort(
        alx,
        alw((alY) => (type === 1 ? alY.have : alY.slot)),
      ),
      484,
      16,
    ),
    a8R(
      buildSort(
        alx,
        alw((alY) => alY.party),
      ),
      552,
      16,
    ),
  );
  let listElement = a8R(getImage("div", "mt-list mt-finder-list"), 230, 33);
  body.append(listElement);
  let turn = (alY) => {
      sendCandidates(a8Z(page, pages, alY));
      buffer.show();
    },
    pager = buildPager({ first: al4("#首页"), last: al4("#尾页"), gap: 29 }, turn);
  body.append(a8R(pager.node, 318, 257));
  let explainElement = a8R(getImage("div", "mt-explain"), 230, 280),
    node = buildText4("mt-c-green mt-plain", "【0】", 375, 331),
    node2 = buildText4("mt-c-green mt-plain", "【0】", 391, 347);
  body.append(explainElement, node, node2);
  let claimExp = () => {
      api.send(NUMBERS91.ClaimExp);
      if (type === 1) {
        alL(0);
      }
    },
    claimPrestige = () => {
      api.send(NUMBERS91.ClaimPrestige);
      if (type === 1) {
        alM(0);
      }
    },
    ask = () => {
      if (id) {
        api.send(NUMBERS91.Request, (writer) => writer.u8(type - 1).i32(id));
      }
    };
  body.append(
    a8R(getOkBtn("tm-small", "smallButton", al4("#领取经验奖励"), claimExp), 470, 325),
    a8R(getOkBtn("tm-small", "smallButton", al4("#领取"), claimPrestige), 470, 345),
    a8R(
      getOkBtn("tm-small", "smallButton", al4("#声望商店"), () => al3.openShop()),
      505,
      345,
    ),
  );
  let btnElement = a8R(getOkBtn("tm-btn", "secondButton", al4("#拜师"), ask), 260, 380);
  body.append(btnElement);
  let exp = 0,
    prestige = 0;
  function alL(exp2) {
    exp = exp2;
    node.textContent = "【" + exp2 + "】";
  }
  function alM(prestige2) {
    prestige = prestige2;
    node2.textContent = "【" + prestige2 + "】";
  }
  function buildCOrange(type2) {
    type = type2 === type3 ? 1 : 2;
    let alZ = type === 1;
    frame.setTitle(al4(alZ ? "#我要拜师" : "#我要收徒"));
    text.textContent = al4(alZ ? "#亲传弟子数" : "#上周在线时间");
    image3.textContent = al4(alZ ? "#自动同意玩家的收徒请求" : "#自动同意玩家的拜师请求");
    btnElement.textContent = al4(alZ ? "#拜师" : "#收徒");
    text4.textContent = al4(alZ ? "#徒弟数" : "#活跃度");
    explainElement.replaceChildren(
      buildText5(
        "mt-c-orange mt-lead2",
        al4(
          alZ
            ? "ShiTuSystemPanel#拜师后，徒弟等级每提升级，都可获得经验和声望奖励。徒弟每天可向师父领取强身药剂，临时提升各项属性。您目前可领取的经验值奖励为您目前获得的师徒声望为"
            : "ShiTuSystemPanel#徒弟升级、出师、出师后每升级，师父都可获经验和声望奖励。师父每天可向徒弟发放强身药剂，增加自己声望。您目前可领取的经验值奖励为您目前获得的师徒声望为",
        ),
      ),
    );
    a8R(node, 375, alZ ? 331 : 313);
    a8R(node2, 391, alZ ? 347 : 330);
  }
  function alO() {
    figure.clear();
    map2.clear();
    for (let view of map.values()) {
      buildFilled(view, undefined, null);
      buildLv(view, null);
    }
    text2.textContent = "";
    text3.textContent = "";
    star.set([]);
    api.tooltip.hide();
  }
  let now = 0,
    timer = null;
  function sendInfo() {
    clearTimeout(timer);
    timer = null;
    if (!id || !frame.isOpen()) {
      return;
    }
    let alY = now + VALUE_3206 - Date.now();
    if (alY > 0) {
      timer = setTimeout(sendInfo, alY);
      return;
    }
    now = Date.now();
    let alZ = id;
    api.send(NUMBERS91.Info, (writer) => writer.i32(alZ));
  }
  function select(id2) {
    id = id2;
    for (let alZ of listElement.children) {
      alZ.classList.toggle("is-selected", Number(alZ.dataset.id) === id2);
    }
    alO();
    sendInfo();
  }
  function buildRow() {
    listElement.replaceChildren(
      ...rows.map((row) => {
        let image = getImage("div", "mt-row mt-finder-row");
        image.dataset.id = String(row.id);
        aif(image, row.name);
        image.append(
          getImage("div", "mt-text mt-col mt-f-name", getTextContent16(row.name)),
          getImage("div", "mt-text mt-col mt-f-level", String(row.level)),
          getImage(
            "div",
            "mt-text mt-col mt-f-count",
            type === 1 ? row.have + "/" + row.slot : String(row.slot),
          ),
          getImage("div", "mt-text mt-col mt-f-party", getTextContent17(row.party)),
        );
        image.addEventListener("click", () => select(row.id));
        return image;
      }),
    );
  }
  function sendCandidates(page) {
    api.send(NUMBERS91.Candidates, (writer) =>
      writer
        .u8(type - 1)
        .i32(page)
        .u8(VALUE_1016),
    );
  }
  function renderSelf() {
    checkElement.classList.toggle("is-on", api.state.self.auto);
  }
  frame.onClose = () => {
    clearTimeout(timer);
    timer = null;
    api.tooltip.hide();
    buffer.hide();
    al1.bus.emit("audio:play", { id: "ui.close" });
  };
  buildCOrange(type3);
  renderSelf();
  return {
    win: frame.win,
    isOpen: () => frame.isOpen(),
    close: () => frame.close(),
    frame: frame,
    slots: map,
    figure: figure,
    star: star,
    select: select,
    turn: turn,
    ask: ask,
    claimExp: claimExp,
    claimPrestige: claimPrestige,
    toggleAuto: toggleAuto,
    profile: profile,
    sortBy: (text) =>
      alw(
        {
          level: (alZ) => alZ.level,
          count: (alZ) => (type === 1 ? alZ.have : alZ.slot),
          party: (alZ) => alZ.party,
        }[text],
      )(),
    state: () => ({
      type: type,
      rows: rows,
      page: page,
      pages: pages,
      selected: id,
      exp: exp,
      prestige: prestige,
      descending: descending,
    }),
    renderSelf: renderSelf,
    panelType: () => type,
    selected: () => id,
    refresh() {
      if (frame.isOpen()) {
        sendCandidates(page);
      }
    },
    show(alY) {
      page = alY.page;
      pages = alY.pages;
      rows = alY.rows.slice();
      let flag = !frame.isOpen();
      buildCOrange(alY.type);
      buffer.hide();
      if (flag) {
        frame.open();
        al3.dock(frame.win);
        al1.bus.emit("audio:play", { id: "ui.open" });
      }
      buildRow();
      pager.set(page, pages);
      alL(alY.exp);
      alM(alY.prestige);
      if (rows.length > 0) {
        select(rows[0].id);
      } else {
        id = 0;
        alO();
      }
      buildOff(okBtn, id !== 0);
    },
    setInfo(info) {
      if (!frame.isOpen() || info.id !== id) {
        return;
      }
      let alZ = api.items();
      map2.clear();
      for (let view of map.values()) {
        buildFilled(view, undefined, null);
        buildLv(view, null);
      }
      let store = alZ && alZ.store ? alZ.store : { level: 0, sex: 0, party: 0 };
      for (let item of info.items) {
        let view = map.get(item.slot),
          def = alZ ? alZ.def(item.id) : undefined;
        if (view && def) {
          map2.set(item.slot, item);
          if (item.slot === VALUE_1610) {
            buildFilled(view, def, item, { mark: false });
          } else {
            buildFilled(view, def, item, { unfit: !agj(def, store.level, store.sex, store.party) });
            buildLv(view, item);
          }
        }
      }
      text2.textContent = info.power >= 0 ? String(Math.round(info.power)) : "";
      text3.textContent = String(Math.round(info.kungfu));
      star.set(info.sets);
      figure.set("mid" + info.body, info.look);
    },
  };
}
function sendRequest(al1, api) {
  let al3 = api.t;
  function sendRequest(disciple) {
    let frame = buildWin2(
        al1.ui,
        "mt-recommend " + (disciple ? "mt-recommend-d" : "mt-recommend-m"),
        al3(disciple ? "#徒弟推荐" : "#师傅推荐"),
        "panel_btn",
      ),
      body = frame.body,
      selected = 0,
      recommendIntroElement = a8R(getImage("div", "mt-recommend-intro"), disciple ? 20 : 11, 8);
    body.append(recommendIntroElement, a8R(getImage("div", "mt-box mt-recommend-box"), 10, 65));
    let listElement = a8R(getImage("div", "mt-list mt-scroll mt-recommend-list"), 11, 70);
    body.append(listElement);
    let recommendButtonsElement = a8R(
        getImage("div", "mt-recommend-buttons"),
        disciple ? 72 : 92,
        244,
      ),
      ask = () => {
        if (selected) {
          api.send(NUMBERS91.Request, (writer) => writer.u8(disciple ? 1 : 0).i32(selected));
        }
      },
      last = null;
    recommendButtonsElement.append(
      getOkBtn("tm-btn", "secondButton", al3(disciple ? "#收徒" : "#拜师"), ask),
      getOkBtn("tm-btn", "secondButton", al3("#取消"), () => frame.close()),
    );
    body.append(recommendButtonsElement);
    function select(id) {
      selected = id;
      for (let ali of listElement.children) {
        ali.classList.toggle("is-selected", Number(ali.dataset.id) === id);
      }
    }
    return {
      win: frame.win,
      isOpen: () => frame.isOpen(),
      close: () => frame.close(),
      frame: frame,
      select: select,
      ask: ask,
      state: () => ({ disciple: disciple, last: last, selected: selected }),
      intro: (last) =>
        disciple
          ? al3(
              "TuDiTuiJianPanel#您目前的带徒数量为向您推荐几位很有潜力的新徒弟在您的带领下他",
              last.have,
              last.max,
            )
          : al3(
              "ShifuTuiJianPanel#恭喜您的等级又提升了！根据您目前的升级情况，向您推荐几位名师。有师父的带领，您将获得更快的成长。",
            ),
      show(alh) {
        last = alh;
        recommendIntroElement.replaceChildren(
          buildText5(
            "mt-c-white mt-plain",
            disciple
              ? al3(
                  "TuDiTuiJianPanel#您目前的带徒数量为向您推荐几位很有潜力的新徒弟在您的带领下他",
                  alh.have,
                  alh.max,
                )
              : al3(
                  "ShifuTuiJianPanel#恭喜您的等级又提升了！根据您目前的升级情况，向您推荐几位名师。有师父的带领，您将获得更快的成长。",
                ),
          ),
        );
        listElement.replaceChildren(
          ...alh.rows.map((row) => {
            let image = getImage("div", "mt-row mt-pick-row");
            image.dataset.id = String(row.id);
            let textElement = a8R(
              getImage("div", "mt-text mt-c-orange mt-plain mt-pick-info"),
              50,
              15,
            );
            textElement.append(
              getImage("div", "mt-line", row.name),
              getImage("div", "mt-line", "" + row.level + al3("#级") + getTextContent17(row.party)),
            );
            let smallElement = a8R(
              getOkBtn("tm-small", "smallButton", al3("#查看"), () =>
                al1.bus.emit("look:open", { id: row.id }),
              ),
              220,
              27,
            );
            image.append(
              a8R(buildArt("mt-head-frame"), 2, 3),
              a8R(buildArt2("mt-head", row.head, true), 5, 6),
              textElement,
              smallElement,
              a8R(buildArt("mt-rule mt-pick-line"), 8, 52),
            );
            image.addEventListener("click", () => select(row.id));
            return image;
          }),
        );
        select(alh.rows.length > 0 ? alh.rows[0].id : 0);
        frame.open();
      },
    };
  }
  let masters = sendRequest(false),
    disciples = sendRequest(true);
  return {
    masters: masters,
    disciples: disciples,
    show(al7) {
      (al7.kind === KIND_12 ? disciples : masters).show(al7);
    },
    closeAll() {
      let al7 = masters.close(),
        al8 = disciples.close();
      return al7 || al8;
    },
  };
}
function sendRewardList(al1, api) {
  let al3 = api.t,
    frame = buildWin2(al1.ui, "mt-rewards", al3("#领取奖励"), "panel"),
    body = frame.body,
    page = 1,
    pages = 1;
  body.append(a8R(buildArt("mt-bg-rewards"), 10, 34));
  body.append(
    buildText4("mt-c-orange", al3("#徒弟升级、出师、出师后每升级，您都将获得经验奖励。"), 20, 10),
  );
  body.append(
    a8R(
      buildText5(
        "mt-c-orange",
        al3(
          "getExpJiangLiPanel#温馨提示：请与徒弟们保持密切联系，您的关心不仅能给予他们升级的动力，也能给自己带来丰厚的收益。",
        ),
      ),
      18,
      322,
    ),
  );
  body.append(
    buildText4("mt-c-blue50", al3("#姓名"), 65, 44),
    buildText4("mt-c-blue50", al3("#等级"), 145, 44),
    buildText4("mt-c-blue50", al3("#经验奖励"), 200, 44),
    buildText4("mt-c-blue50", al3("#声望奖励"), 282, 44),
    a8R(buildArt("mt-rule mt-vline"), 140, 42),
    a8R(buildArt("mt-rule mt-vline"), 180, 42),
    a8R(buildArt("mt-rule mt-vline"), 270, 42),
  );
  let listElement = a8R(getImage("div", "mt-list mt-rewards-list"), 13, 64);
  body.append(listElement);
  let buffer = new Buffer(body),
    turn = (ale) => {
      api.send(NUMBERS91.RewardList, (writer) => writer.u8(a8Z(page, pages, ale)));
      buffer.show();
    },
    pager = buildPager({ first: al3("#首页"), last: al3("#尾页"), gap: 27, countDy: 1 }, turn),
    rows = [],
    claim = (id) => {
      api.send(NUMBERS91.MasterClaim, (writer) => writer.i32(id));
      buffer.show();
    };
  body.append(a8R(pager.node, 100, 289));
  frame.onClose = () => {
    buffer.hide();
    al1.bus.emit("audio:play", { id: "ui.close" });
  };
  return {
    win: frame.win,
    isOpen: () => frame.isOpen(),
    close: () => frame.close(),
    frame: frame,
    state: () => ({ page: page, pages: pages, rows: rows }),
    turn: turn,
    claim: claim,
    show(ale) {
      page = ale.page;
      pages = ale.pages;
      rows = ale.rows;
      listElement.replaceChildren(
        ...ale.rows.map((row) => {
          let image = getImage("div", "mt-row mt-rewards-row");
          image.append(
            getImage("div", "mt-text mt-col mt-r-name", getTextContent16(row.name)),
            getImage("div", "mt-text mt-col mt-r-level", String(row.level)),
            getImage("div", "mt-text mt-col mt-r-exp", String(row.exp)),
            getImage("div", "mt-text mt-col mt-r-prestige", String(row.prestige)),
            a8R(
              getOkBtn("tm-small mt-r-claim", "smallButton", al3("#领取"), () => claim(row.id)),
              302,
              2,
            ),
          );
          return image;
        }),
      );
      pager.set(page, pages);
      buffer.hide();
      if (!frame.isOpen()) {
        al1.bus.emit("audio:play", { id: "ui.open" });
      }
      frame.open();
    },
    claimed(ale) {
      if (ale && frame.isOpen()) {
        api.send(NUMBERS91.RewardList, (writer) => writer.u8(page));
        buffer.show();
      } else {
        buffer.hide();
      }
    },
  };
}
export { sendAutoConfirm, sendRequest, sendRewardList };
