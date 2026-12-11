import "./053-build-snoop.js";
import {
  e as LABELS70,
  f as getSrc2,
  g as buildRich,
  i as Z4,
  k as buildSlot,
  l as buildJadeRow,
  m as getOtherButton,
} from "../social/wedding-kit.js";
import {
  a as getImage,
  c as getOkBtn,
  d as buildIconBtn2,
  e as buildOff,
  f as buildWin3,
  g as buildAlert6,
} from "../social/team-window-frame.js";
import { b as getTextContent17, d as buildArt2, g as a9o } from "../social/team-art.js";
import { p as TextureAtlas2 } from "../rendering/texture-atlas.js";
import { b as buildListRow } from "../core/list-row.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { t as kind5 } from "../core/core-packets.js";
import { h as getVeil } from "../ui-kit/alert-dialog.js";
import { i as ajU, v as ak7 } from "../ui-kit/window-placement.js";
import { Effects } from "./005-effects.js";
var VALUE_80003 = 8000;
var VALUE_89 = 8;
function eF(ctx) {
  let { scene, game, socket } = ctx;
  if (!scene || !ctx.avatars) {
    return;
  }
  let effects = new Effects(scene, ctx.avatars),
    list = [];
  function al7(nowMs) {
    for (let al9 = list.length - 1; al9 >= 0; al9--) {
      let ala = list[al9],
        char = scene.chars.get(ala.id);
      if (char) {
        effects.attach(ala.file, char, nowMs);
        list.splice(al9, 1);
      } else {
        if (nowMs > ala.until) {
          list.splice(al9, 1);
        }
      }
    }
  }
  socket.on(899, (reader) => {
    let id = reader.u32(),
      ala = reader.i32();
    if (!(reader.bad || ala <= 0)) {
      if (list.length >= VALUE_89) {
        list.shift();
      }
      list.push({ id: id, file: "eid" + ala, until: game.nowMs + VALUE_80003 });
      al7(game.nowMs);
    }
  });
  scene.hooks.update.push((nowMs, al9) => {
    if (list.length > 0) {
      al7(nowMs);
    }
    effects.update(nowMs, al9);
  });
  scene.hooks.drawOver.push((al8) => {
    if (scene.fxLevel !== 0) {
      effects.draw(al8);
    }
  });
}
var LABELS24 = Object.freeze({
  "[守护]": "[Bảo vệ]",
  "[砍旗非保护中]": "[Nhổ cờ-cho phép PK]",
  "[护旗非保护中]": "[Bảo vệ cờ-cho phép PK]",
});
var ID_6003 = 6003;
var ID_80002 = 80002;
var ID_80003 = 80003;
var zZ = LABELS24["[守护]"];
var YZ = LABELS24["[砍旗非保护中]"];
var XZ = LABELS24["[护旗非保护中]"];
function VZ(list) {
  let al2 = false,
    al3 = false,
    al4 = false;
  for (let al5 of list) {
    if (al5.id === ID_80002) {
      al2 = true;
    } else {
      if (al5.id === ID_80003) {
        al3 = true;
      } else {
        if (al5.id === ID_6003) {
          al4 = true;
        }
      }
    }
  }
  return (al2 ? YZ : "") + (al3 ? XZ : "") + (al4 ? zZ : "");
}
function nF(ctx) {
  let al2 = TextureAtlas2.prototype;
  if (al2.wdGuardLink) {
    al2.wdGuardLink.ctx = ctx;
    return;
  }
  let wdGuardLink = { ctx: ctx };
  al2.wdGuardLink = wdGuardLink;
  Promise.resolve().then(() => jZ(al2, wdGuardLink));
}
function jZ(al1, wdGuardLink) {
  let headName = al1.headName;
  al1.headName = function () {
    let wdNameBase = headName.call(this);
    if (this.kind !== kind5) {
      return wdNameBase;
    }
    let buffStore = wdGuardLink.ctx.game.buffStore,
      al6 = buffStore ? buffStore.holder(this.id) : null,
      wdNameTags = al6 ? VZ(al6.list) : "";
    return wdNameTags === ""
      ? wdNameBase
      : ((this.wdNameBase !== wdNameBase || this.wdNameTags !== wdNameTags) &&
          ((this.wdNameBase = wdNameBase),
          (this.wdNameTags = wdNameTags),
          (this.wdName = wdNameBase + wdNameTags)),
        this.wdName);
  };
}
var NUMBERS22 = [0, 75, 120, 178, 223];
var NUMBERS23 = [0, 67, 109, 159, 201];
function buildWin8(ctx, api) {
  let al3 = api.t,
    list = [],
    record = {};
  function buildWin(alM, textContent) {
    let win = buildWin3("wd-win " + alM, textContent, () => win.close());
    win.close = () => win.win.classList.add("hidden");
    win.open = () => {
      win.win.classList.remove("hidden");
      ajU(win.win);
    };
    win.isOpen = () => !win.win.classList.contains("hidden");
    ctx.ui.append(win.win);
    buildMwCompact(win.win);
    list.push(win);
    return win;
  }
  function buildHead(body) {
    let otherButton = getOtherButton(getImage("div", "wd-head"), 31, 16),
      otherButton2 = getOtherButton(getImage("div", "wd-pair wd-c-blue"), 90, 10),
      otherButton3 = getOtherButton(getImage("div", "wd-pair wd-c-white"), 126, 10),
      otherButton4 = getOtherButton(getImage("div", "wd-pair wd-c-blue"), 239, 10),
      otherButton5 = getOtherButton(getImage("div", "wd-pair wd-c-white"), 294, 10);
    otherButton2.append(
      getImage("div", "", al3("#昵称") + ":"),
      getImage("div", "", al3("#帮派") + ":"),
    );
    otherButton4.append(
      getImage("div", "", al3("#等级") + ":"),
      getImage("div", "", al3("#门派") + ":"),
    );
    let image = getImage("div", "wd-val"),
      image2 = getImage("div", "wd-val"),
      image3 = getImage("div", "wd-val"),
      image4 = getImage("div", "wd-val");
    otherButton3.append(image, image2);
    otherButton5.append(image3, image4);
    body.append(otherButton, otherButton2, otherButton3, otherButton4, otherButton5);
    return (alW) => {
      otherButton.textContent = "";
      otherButton.append(buildArt2("wd-head-img", alW.head, true));
      image.textContent = alW.name;
      image2.textContent = alW.guild;
      image3.textContent = String(alW.level);
      image4.textContent = getTextContent17(alW.party);
    };
  }
  function buildBenefits() {
    let image = getImage("div", "wd-benefits");
    image.append(getImage("div", "wd-line wd-c-yellow", al3("#婚后的你们可以") + ":"));
    for (let alN of ["和合双修", "风雨同舟", "守护", "红颜", "比翼双飞", "并蒂连枝", "定情玉佩"]) {
      image.append(buildRich(al3("LaunchProposalPanel#" + alN), [], LABELS70.green));
    }
    return image;
  }
  let propose = buildWin("wd-propose-win", al3("#发起求婚")),
    ala = null,
    id = 0;
  {
    let body = propose.body;
    body.append(getOtherButton(getImage("div", "wd-bg wd-bg-propose"), 10, 2));
    let head = buildHead(body);
    body.append(
      getOtherButton(
        getImage("div", "wd-text wd-c-red", al3("#请问您是希望向TA发出求婚请求吗？")),
        90,
        49,
      ),
    );
    body.append(
      getOtherButton(
        getImage("div", "wd-text wd-c-red", al3("#您需要先拥有一个定情玉佩以明心意")),
        19,
        77,
      ),
    );
    let jadeRow = buildJadeRow("wd-propose-jade", NUMBERS22);
    body.append(getOtherButton(jadeRow.node, 33, 125));
    body.append(
      getOtherButton(
        getOkBtn("tm-small", "smallButton", al3("#放入定情佩"), () =>
          record.pickJade((id2) => {
            id = id2;
            jadeRow.set(api.jadeParts(id2));
          }),
        ),
        303,
        119,
      ),
    );
    body.append(
      getOtherButton(
        getOkBtn("tm-small", "smallButton", al3("#购买定情佩"), () => record.openShop()),
        303,
        141,
      ),
    );
    body.append(getOtherButton(buildBenefits(), 12, 178));
    let otherButton = getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("#查看资料"), () => {}),
      65,
      428,
    );
    buildOff(otherButton, false);
    body.append(otherButton);
    body.append(
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("#求婚"), () => {
          if (!id) {
            api.notice(al3("WeddingLaunchProposal_Mediator#请先放入玉佩"));
            return;
          }
          api.send(885, (writer) => writer.i32(ala.id).i32(id));
          propose.close();
        }),
        180,
        428,
      ),
    );
    body.append(
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("#关闭"), () => propose.close()),
        280,
        428,
      ),
    );
    propose.show = (alQ) => {
      ala = alQ;
      id = 0;
      jadeRow.set(null);
      head(alQ);
      propose.open();
    };
  }
  let win = buildWin("wd-pick-win", al3("#放入定情佩")),
    image = getImage("div", "wd-pick-list"),
    image2 = getImage("div", "wd-text wd-c-red wd-pick-hint"),
    alf = null,
    id2 = 0,
    alh = () => ctx.game.items || null,
    ali = (id) => {
      let alR = alh();
      return alR && alR.store && typeof alR.store.countOf == "function" ? alR.store.countOf(id) : 0;
    };
  function alj() {
    if (!id2) {
      api.notice(al3("WeddingLaunchProposal_Mediator#请先放入玉佩"));
      return;
    }
    let alQ = alf,
      alR = id2;
    win.close();
    if (alQ) {
      alQ(alR);
    }
  }
  win.body.append(
    getOtherButton(a9o(getImage("div", "wd-pick-box"), "box"), 10, 8),
    getOtherButton(image, 13, 11),
    getOtherButton(image2, 14, 272),
    getOtherButton(
      getOkBtn("tm-btn wd-pick-ok", "secondButton", al3("#确定"), () => alj()),
      60,
      296,
    ),
    getOtherButton(
      getOkBtn("tm-btn wd-pick-cancel", "secondButton", al3("#取消"), () => win.close()),
      175,
      296,
    ),
  );
  function buildPickRow() {
    image.textContent = "";
    let jades = [...api.data.jades].sort((left, right) => left.id - right.id);
    Z4(jades.map((jade) => jade.id));
    let alR = 0;
    for (let jade of jades) {
      let item = api.item(jade.id),
        alU = ali(jade.id);
      alR += alU > 0 ? 1 : 0;
      let image2 = getImage("div", "wd-pick-row" + (alU > 0 ? "" : " is-off"));
      if (alU > 0) {
        buildListRow(image2);
      }
      image2.dataset.jade = String(jade.id);
      let image3 = buildSlot(item, true);
      if (alU > 1) {
        image3.append(getImage("span", "wd-slot-count", String(alU)));
      }
      image2.append(
        getOtherButton(image3, 6, 3),
        getOtherButton(
          getImage("div", "wd-text wd-c-blue wd-pick-name", item ? item.name : String(jade.id)),
          54,
          5,
        ),
        getOtherButton(getImage("div", "wd-text wd-c-orange", al3("#售价：")), 54, 24),
        getOtherButton(getImage("div", "wd-copper"), 87, 22),
        getOtherButton(getImage("div", "wd-text wd-c-white", String(jade.price)), 107, 24),
      );
      if (alU > 0) {
        image2.addEventListener("click", () => {
          id2 = jade.id;
        });
        image2.addEventListener("dblclick", () => {
          id2 = jade.id;
          alj();
        });
      }
      if (jade.id === id2) {
        image2.classList.add("is-selected");
      }
      image.append(image2);
    }
    image2.textContent = alR > 0 ? "" : al3("#您需要先拥有一个定情玉佩以明心意");
  }
  function pickJade(alQ) {
    alf = alQ;
    id2 = 0;
    buildPickRow();
    win.open();
  }
  {
    let alQ = alh();
    if (alQ && typeof alQ.onChange == "function") {
      alQ.onChange((alR) => {
        if (alR !== "defs" && win.isOpen()) {
          buildPickRow();
        }
      });
    }
  }
  let shop = buildWin("wd-shop-win", al3("#玉佩商店")),
    image3 = getImage("div", "wd-shop-list");
  shop.body.append(
    getOtherButton(
      buildRich(al3("#倾城之恋，定情暖玉，一佩两瓣，三世情缘"), [], LABELS70.yellow),
      150,
      5,
    ),
    getOtherButton(a9o(getImage("div", "wd-shop-box"), "box"), 10, 22),
    getOtherButton(image3, 13, 25),
    getOtherButton(buildRich(al3("#定情玉佩仅需购买一件即可"), [], LABELS70.green), 20, 323),
  );
  function openShop() {
    shop.open();
    api.send(882);
  }
  function setShop(alR) {
    image3.textContent = "";
    let alS = [...alR].sort((left, right) => left.id - right.id);
    Z4(alS.flatMap((item) => [item.id, item.good1, item.good2]));
    for (let alT of alS) {
      let alU = api.item(alT.id),
        alt = alU ? alU.name : String(alT.id),
        listRow = buildListRow(getImage("div", "wd-shop-row"));
      listRow.dataset.jade = String(alT.id);
      let image = getImage("div", "wd-slot-big");
      if (alU && alU.iconBig) {
        let image2 = getImage("img", "wd-slot-big-icon");
        image2.alt = alt;
        image2.draggable = false;
        image2.src = getSrc2(alU.iconBig);
        image.append(image2);
      }
      listRow.append(
        getOtherButton(image, 10, 3),
        getOtherButton(getImage("div", "wd-text wd-c-blue wd-shop-name", alt), 87, 20),
        getOtherButton(getImage("div", "wd-text wd-c-orange", al3("#售价：")), 87, 43),
        getOtherButton(getImage("div", "wd-copper"), 120, 41),
        getOtherButton(
          getImage("div", "wd-text wd-c-white wd-shop-price", String(alT.price)),
          140,
          43,
        ),
        getOtherButton(getImage("div", "wd-jade-label wd-jade-nengli"), 225, 11),
        getOtherButton(buildSlot(api.skill(alT.skill1), false), 210, 28),
        getOtherButton(buildSlot(api.skill(alT.skill2), false), 255, 28),
        getOtherButton(getImage("div", "wd-jade-label wd-jade-xiaoguo"), 325, 11),
        getOtherButton(buildSlot(api.item(alT.good1), true), 310, 28),
        getOtherButton(buildSlot(api.item(alT.good2), true), 355, 28),
        getOtherButton(
          getOkBtn("tm-small wd-shop-buy", "smallButton", al3("#购买"), () => alz(alT)),
          436,
          40,
        ),
        getOtherButton(getImage("div", "wd-row-line"), 0, 77),
      );
      image3.append(listRow);
    }
  }
  let image4 = getImage("div", "tm-win wd-win wd-buy-win"),
    bodyElement = a9o(getImage("div", "tm-body"), "canvas_btn"),
    titlebarElement = a9o(getImage("div", "tm-titlebar"), "title");
  titlebarElement.append(
    getImage("span", "tm-title", al3("BuyGoodsPanel#购买道具")),
    buildIconBtn2("tm-close", "closeButton", "Đóng", () => alA()),
  );
  image4.append(titlebarElement, bodyElement);
  let veil = getVeil(ctx.ui, image4),
    image5 = getImage("img", "wd-buy-icon");
  image5.draggable = false;
  let image6 = getImage("div", "wd-text wd-c-blue wd-buy-name"),
    image7 = getImage("div", "wd-text wd-c-white wd-buy-price"),
    id3 = 0;
  {
    let image = getImage("div", "wd-buy-tips");
    image.append(
      getImage("div", "wd-line wd-c-orange", al3("BuyGoodsPanel#2")),
      getImage("div", "wd-line wd-c-orange", al3("BuyGoodsPanel#3")),
      getImage("div", "wd-line wd-c-green", al3("BuyGoodsPanel#4")),
      getImage("div", "wd-line wd-c-green", al3("BuyGoodsPanel#5")),
    );
    bodyElement.append(
      getOtherButton(getImage("div", "wd-bg wd-bg-buy"), 10, 2),
      getOtherButton(image5, 23, 8),
      getOtherButton(image6, 100, 20),
      getOtherButton(getImage("div", "wd-text wd-c-white", al3("#售价：")), 100, 43),
      getOtherButton(getImage("div", "wd-copper"), 133, 41),
      getOtherButton(image7, 153, 43),
      getOtherButton(getImage("div", "wd-text wd-c-red", al3("BuyGoodsPanel#1")), 205, 43),
      getOtherButton(image, 20, 80),
      getOtherButton(
        getOkBtn("tm-btn wd-buy-ok", "secondButton", al3("#购买"), () => {
          if (id3) {
            api.send(884, (writer) => writer.i32(id3));
          }
          alA();
        }),
        85,
        165,
      ),
      getOtherButton(
        getOkBtn("tm-btn wd-buy-cancel", "secondButton", al3("#取消"), () => alA()),
        220,
        165,
      ),
    );
  }
  function alz(alS) {
    let alT = api.item(alS.id);
    id3 = alS.id;
    image5.src = alT && alT.iconBig ? getSrc2(alT.iconBig) : "";
    image5.alt = alT ? alT.name : "";
    image6.textContent = alT ? alT.name : String(alS.id);
    image7.textContent = String(alS.price);
    veil.classList.remove("hidden");
    ak7(image4);
  }
  function alA() {
    id3 = 0;
    veil.classList.add("hidden");
  }
  let affirm = buildWin("wd-affirm-win", al3("#求婚确认")),
    alC = null;
  {
    let body = affirm.body;
    body.append(getOtherButton(getImage("div", "wd-bg wd-bg-propose"), 10, 2));
    let head = buildHead(body);
    body.append(
      getOtherButton(getImage("div", "wd-text wd-c-red", al3("ProposalAffirmPanel#4")), 90, 46),
    );
    body.append(
      getOtherButton(getImage("div", "wd-text wd-c-red", al3("ProposalAffirmPanel#5")), 19, 77),
    );
    let jadeRow = buildJadeRow("wd-propose-jade", NUMBERS22);
    body.append(getOtherButton(jadeRow.node, 33, 125));
    let image = getImage("div", "wd-benefits");
    image.append(getImage("div", "wd-line wd-c-yellow", al3("ProposalAffirmPanel#6")));
    for (let index = 7; index <= 18; index++) {
      image.append(getImage("div", "wd-line wd-c-green", al3("ProposalAffirmPanel#" + index)));
    }
    body.append(getOtherButton(image, 19, 178));
    let otherButton = getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("#查看资料"), () => {}),
      65,
      428,
    );
    buildOff(otherButton, false);
    body.append(otherButton);
    let alX = (alZ) => () => {
      if (alC) {
        api.send(887, (writer) => writer.i32(alC.id).i32(alC.jade.id).u8(alZ));
      }
      alC = null;
      affirm.close();
    };
    body.append(
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("ProposalAffirmPanel#同意求婚"), alX(1)),
        180,
        428,
      ),
    );
    body.append(getOtherButton(getOkBtn("tm-btn", "secondButton", al3("#拒绝"), alX(0)), 280, 428));
    affirm.show = (alZ) => {
      alC = alZ;
      head(alZ);
      jadeRow.set(api.jadeParts(alZ.jade.id));
      affirm.open();
    };
  }
  let success = buildWin("wd-success-win", al3("#结婚成功"));
  {
    let body = success.body;
    body.append(getOtherButton(getImage("div", "wd-bg wd-bg-succe"), 10, 2));
    let otherButton = getOtherButton(getImage("div", "wd-text wd-succ-name wd-c-blue"), 93, 10),
      otherButton2 = getOtherButton(getImage("div", "wd-text wd-succ-name wd-c-blue"), 200, 10),
      otherButton3 = getOtherButton(getImage("div", "wd-head"), 123, 41),
      otherButton4 = getOtherButton(getImage("div", "wd-head"), 230, 41),
      otherButton5 = getOtherButton(getImage("div", "wd-succ-text wd-vow"), 107, 100),
      buildSuccText = (second, am8) => {
        let otherButton = getOtherButton(getImage("div", "wd-succ-text wd-succ-block"), 20, second);
        for (let [textContent, second] of am8) {
          otherButton.append(getImage("div", "wd-line " + second, textContent));
        }
        return otherButton;
      },
      am6 = "        ";
    body.append(
      otherButton,
      otherButton2,
      otherButton3,
      otherButton4,
      otherButton5,
      buildSuccText(145, [
        [al3("#请在【组队】界面【我的配偶】面板中查询更多信息"), LABELS70.green],
      ]),
      buildSuccText(180, [[al3("#接下来您不妨尝试举办一场婚宴") + "：", LABELS70.orange]]),
      buildSuccText(210, [
        [al3("MarriageSuccePanel#普通婚宴", 250), LABELS70.white],
        [am6 + al3("#襄阳城流水席每份酒菜均可以令人增加大量经验与真气"), LABELS70.white],
      ]),
      buildSuccText(260, [
        [al3("MarriageSuccePanel#富贵婚宴", 2500), LABELS70.blue],
        [am6 + al3("#襄阳城流水席每份酒菜均可以令人增加海量经验与真气"), LABELS70.blue],
        [am6 + al3("#席间会有【金钱鼠】前来助兴"), LABELS70.blue],
      ]),
      buildSuccText(326, [
        [al3("MarriageSuccePanel#豪门婚宴", 25000), LABELS70.purple],
        [am6 + al3("#襄阳城流水席每份酒菜均可以令人增加巨量经验与真气"), LABELS70.purple],
        [am6 + al3("#席间会有【金钱鼠】与【寻宝鼠】前来助兴"), LABELS70.purple],
      ]),
      buildSuccText(394, [
        [al3("#在【组队】界面【我的配偶】面板中可以进行婚宴举办"), LABELS70.green],
      ]),
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("#确定"), () => success.close()),
        108,
        430,
      ),
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("#关闭"), () => success.close()),
        228,
        430,
      ),
    );
    success.show = (textContent, head, textContent2, head2) => {
      otherButton.textContent = textContent;
      otherButton2.textContent = textContent2;
      otherButton3.textContent = "";
      otherButton4.textContent = "";
      otherButton3.append(buildArt2("wd-head-img", head, true));
      otherButton4.append(buildArt2("wd-head-img", head2, true));
      otherButton5.textContent = "";
      otherButton5.append(
        getImage("div", "wd-line wd-c-yellow", al3("#在天愿作比翼鸟 在地愿为连理枝")),
        getImage("div", "wd-line wd-c-yellow", al3("MarriageSuccePanel#结婚成功", textContent2)),
      );
      success.open();
    };
  }
  let divorce = buildWin("wd-divorce-win", al3("#离婚休书"));
  {
    let body = divorce.body,
      otherButton = getOtherButton(getImage("div", "wd-canvas wd-divorce-text"), 10, 2);
    otherButton.append(
      buildRich(
        al3("LihunxiushuPanel#您希望解除当前的夫妻关系吗协议休书会向对方发出一纸休书需对方"),
        [
          LABELS70.red,
          LABELS70.yellow,
          LABELS70.white,
          LABELS70.white,
          LABELS70.white,
          LABELS70.yellow,
          LABELS70.white,
          LABELS70.white,
          LABELS70.yellow,
          LABELS70.white,
          LABELS70.white,
        ],
        LABELS70.white,
      ),
    );
    let otherButton2 = getOtherButton(getImage("div", "wd-button-row"), 40, 225);
    otherButton2.append(
      getOkBtn("tm-btn", "secondButton", al3("LihunxiushuPanel#发送协议休书"), () => {
        buildAlert6(
          ctx.ui,
          [buildRich(al3("WeddingTeam_Mediator#您希望向对方发送休书"), [LABELS70.red]).textContent],
          [
            {
              label: al3("#确定"),
              run: () => {
                api.send(895, (writer) => writer.u8(0));
                divorce.close();
              },
            },
            { label: al3("#取消"), run: () => {} },
          ],
        );
      }),
      getOkBtn("tm-btn", "secondButton", al3("LihunxiushuPanel#立即强制离婚"), () => {
        buildAlert6(
          ctx.ui,
          [
            buildRich(al3("WeddingTeam_Mediator#您希望花费200万铜币与对方立即离婚"), [LABELS70.red])
              .textContent,
          ],
          [
            {
              label: al3("#确定"),
              run: () => {
                api.send(895, (writer) => writer.u8(1));
                divorce.close();
              },
            },
            { label: al3("#取消"), run: () => {} },
          ],
        );
      }),
      getOkBtn("tm-btn", "secondButton", al3("#取消"), () => divorce.close()),
    );
    body.append(otherButton, otherButton2);
  }
  let whisper = buildWin("wd-whisper-win", al3("#新增轻语"));
  {
    let body = whisper.body,
      image = getImage("textarea", "wd-whisper-input");
    image.maxLength = 200;
    image.addEventListener("keydown", (event) => event.stopPropagation());
    let otherButton = getOtherButton(getImage("div", "wd-canvas wd-whisper-frame"), 10, 25);
    otherButton.append(image);
    body.append(
      getOtherButton(
        getImage("div", "wd-text wd-c-orange", al3("XinzengxinyuPanel#您要对TA说")),
        15,
        7,
      ),
      otherButton,
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("XinzengxinyuPanel#新增"), () => {
          let trim = image.value.trim().slice(0, 200);
          if (trim) {
            api.send(891, (writer) => writer.u8(1).str(trim));
          }
          image.value = "";
          whisper.close();
        }),
        70,
        100,
      ),
      getOtherButton(
        getOkBtn("tm-btn", "secondButton", al3("#取消"), () => whisper.close()),
        190,
        100,
      ),
    );
    whisper.show = () => {
      image.value = "";
      whisper.open();
    };
  }
  let swap = buildWin("wd-swap-win", al3("#定情玉佩更换")),
    id4 = 0,
    jadeRow = buildJadeRow("wd-swap-jade", NUMBERS23),
    jadeRow2 = buildJadeRow("wd-swap-jade", NUMBERS23);
  swap.body.append(
    getOtherButton(getImage("div", "wd-bg wd-bg-swap"), 10, 2),
    getOtherButton(
      getImage("div", "wd-text wd-c-white", al3("YupeiSwapPanel#当前玉佩的定情佩为")),
      17,
      8,
    ),
    getOtherButton(jadeRow.node, 42, 46),
    getOtherButton(
      getImage("div", "wd-text wd-c-white", al3("YupeiSwapPanel#您希望将定情佩更换为")),
      17,
      85,
    ),
    getOtherButton(jadeRow2.node, 42, 124),
    getOtherButton(
      buildRich(al3("YupeiSwapPanel#原玉佩将一分为二由双方各执一份留作纪念"), [], LABELS70.green),
      12,
      172,
    ),
    getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("YupeiSwapPanel#放入定情佩"), () =>
        record.pickJade((amd) => {
          api.send(893, (writer) => writer.u8(1).i32(amd));
        }),
      ),
      8,
      214,
    ),
    getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("YupeiSwapPanel#购买定情佩"), () => record.openShop()),
      98,
      214,
    ),
    getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("YupeiSwapPanel#开始更换"), () => {
        if (!id4) {
          api.notice(al3("WeddingTeam_Mediator#请先放入高级玉佩"));
          return;
        }
        api.send(893, (writer) => writer.u8(2).i32(id4));
      }),
      174,
      214,
    ),
    getOtherButton(
      getOkBtn("tm-btn", "secondButton", al3("YupeiSwapPanel#取回原配"), () => {
        api.send(893, (writer) => writer.u8(3).i32(0));
      }),
      245,
      214,
    ),
  );
  swap.show = () => {
    id4 = 0;
    jadeRow2.set(null);
    swap.open();
    api.send(893, (writer) => writer.u8(0).i32(0));
  };
  function setSwap(amd, id) {
    if (amd === 0) {
      jadeRow.set(api.jadeParts(id));
    } else {
      if (amd === 1) {
        id4 = id;
        jadeRow2.set(api.jadeParts(id));
      } else {
        if (amd === 2) {
          id4 = 0;
          jadeRow2.set(null);
          if (swap.isOpen()) {
            api.send(893, (writer) => writer.u8(0).i32(0));
          }
        }
      }
    }
  }
  function closeAll() {
    for (let amd of list) {
      amd.close();
    }
    alA();
  }
  return Object.assign(record, {
    propose: propose,
    affirm: affirm,
    success: success,
    divorce: divorce,
    whisper: whisper,
    swap: swap,
    shop: shop,
    openShop: openShop,
    pickJade: pickJade,
    setShop: setShop,
    setSwap: setSwap,
    closeAll: closeAll,
    anyOpen: () => list.some((item) => item.isOpen()),
  });
}
export { buildWin8, eF, nF };
