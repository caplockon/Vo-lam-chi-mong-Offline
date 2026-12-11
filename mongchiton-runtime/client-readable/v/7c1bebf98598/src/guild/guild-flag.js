import {
  $a as KHAC,
  Ja as CO_BANG,
  Ka as LABELS,
  La as CAM_CO_BANG,
  Na as DOI_TEN_CO,
  Oa as DOI_CO,
  Pa as TEN_CO,
  Qa as CAP_CO_BANG,
  R as DONG_Y,
  Ra as NHAP_TEN_CO_MOI,
  S as HUY,
  Sa as r,
  Ta as TEN_CO_BANG_KHONG_DUOC_DE_TRONG,
  Ua as TEN_CO_BANG_IT_NHAT_2_CHU,
  Va as GIUP_DO,
  Wa as THANG_CAP,
  Xa as BANG_DA_CAM_CO,
  Ya as TOI_DA_CO_THE_CAM_0_CO,
  Za as z,
  _a as TRONG,
  a as C,
  ab as CAP,
  b as F,
  bb as G,
  c as H,
  cb as VAO_GIAO_DIEN_CO_BANG,
  d as K,
  db as THANG_CAP_BANG,
  e as M,
  eb as NANG_CAP,
  f as O,
  fb as NANG_CAP_CO_DINH_CO,
  gb as MAU_CU,
  hb as R,
  i as buildPanel,
  ib as DO_VANG_XANH,
  jb as U,
  kb as DOI,
  lb as R_G_B,
  mb as DO_VANG_XANH2,
  nb as a2,
  rb as a3,
} from "../quests/escort-labels.js";
import { e as a4 } from "./guild-art.js";
import { a as a5 } from "../ui-kit/title-tooltip.js";
import { l as a6 } from "../ui-kit/art-loader.js";
import { x as getSrc } from "../core/environment.js";
var VALUE_16 = 16;
function getSrc2(a8) {
  let a9 = Math.floor(a8 / 10),
    aa = a8 % 10;
  return getSrc(
    "/art/res/data/mc/flag/lv" + a9 + "flag.swf/ui.party.flag.lv" + a9 + "." + aa + ".png",
  );
}
function buildFlag(a8, store, flagEnv) {
  let panel = buildPanel(a8, {
      cls: "pt-flag",
      width: 680,
      height: 378,
      title: CO_BANG,
      onClose: () => az(),
    }),
    body = panel.body;
  body.append(F(C("div", "pt-flag-bg"), 10, 2));
  let ad = () => (flagEnv.guild ? flagEnv.guild() : null),
    buildLabel = (x, y, w, aF = "") => F(C("div", "pt-label pt-flag-center " + aF), x, y, w, 20);
  body.append(F(C("span", "pt-label c-white", TEN_CO + ":"), 26, 30));
  let label = buildLabel(18, 45, 127, "c-green");
  body.append(label);
  body.append(F(C("span", "pt-label c-white", CAP_CO_BANG + ":"), 26, 68));
  let label2 = buildLabel(18, 85, 127, "c-green");
  body.append(label2);
  let flag = F(C("img", "pt-flag-img hidden"), 29, 115);
  flag.alt = "";
  body.append(flag);
  body.append(F(C("span", "pt-label c-white", BANG_DA_CAM_CO), 25, 243));
  let label3 = buildLabel(18, 256, 127, "c-green");
  body.append(label3);
  let labelElement = F(C("span", "pt-label c-white"), 25, 280);
  body.append(labelElement);
  let list = buildLabel(245, 33, 423),
    labelElement2 = F(C("span", "pt-label c-white"), 194, 57),
    am = ["purple", "green", "blue"].map((item) =>
      F(C("div", "pt-flag-power is-" + item), 248, 57),
    );
  body.append(list, labelElement2, ...am);
  let list2 = [196, 283, 350, 430, 483, 583];
  LABELS.forEach((textContent, index) =>
    body.append(F(C("span", "pt-label c-blue50", textContent), list2[index], 100)),
  );
  let list3 = F(C("div", "pt-flag-list"), 176, 122, 491, 180);
  body.append(list3);
  let id = 0,
    btn2Element = F(
      H("pt-btn2", GIUP_DO, () => flagHelp.show()),
      135,
      315,
    ),
    btn2Element2 = F(
      H("pt-btn2", DOI_TEN_CO, () => flagRename.show()),
      208,
      315,
    ),
    btn2Element3 = F(
      H("pt-btn2", DOI_CO, () => flagChange.show()),
      285,
      315,
    ),
    btn2Element4 = F(
      H("pt-btn2", THANG_CAP, () => {
        let flagInfo = store.flagInfo,
          aD = ad(),
          upgrade = aD && aD.store.info ? aD.store.info.upgrade : null;
        if (flagInfo && flagInfo.level < 3 && upgrade && upgrade.length > 0) {
          flagUpgrade.show(flagInfo, upgrade);
        } else {
          if (flagEnv.notice) {
            flagEnv.notice(G);
          }
        }
      }),
      360,
      315,
    ),
    btn2Element5 = F(
      H("pt-btn2", CAM_CO_BANG, () => {
        if (id > 0) {
          store.putFlag(id);
        }
      }),
      438,
      315,
    );
  body.append(btn2Element, btn2Element2, btn2Element3, btn2Element4, btn2Element5);
  let flagRename = buildFlagRename(a8, store, flagEnv),
    flagChange = buildFlagChange(a8, store),
    flagUpgrade = buildFlagUpgrade(a8, ad),
    flagHelp = buildFlagHelp(a8, ad, () => {
      if (!panel.visible) {
        open();
      }
    });
  function az() {
    flagRename.close();
    flagChange.close();
    flagUpgrade.close();
  }
  function render() {
    let flags = store.flags,
      flagInfo = store.flagInfo;
    K(flag, !flagInfo);
    label.textContent = flagInfo ? flagInfo.name : "";
    label2.textContent = flagInfo ? flagInfo.level + CAP : "";
    if (flagInfo) {
      a4(flag, flagInfo.img);
    }
    M(list3);
    if (!flags) {
      return;
    }
    let pointCount = flags.points.length;
    label3.textContent = flags.mine + z;
    labelElement.textContent = TOI_DA_CO_THE_CAM_0_CO.replace("$0", String(pointCount));
    let [first, second] = flags.top;
    M(list);
    let aH = (className, aR, name, count) =>
        list.append(
          C(
            "span",
            className,
            aR + ":" + (count > 0 || aR === 3 ? name : TRONG) + "(" + count + z + ")",
          ),
        ),
      count = VALUE_16 - first.count - second.count;
    aH("c-purple", 1, first.name, first.count);
    aH("c-green", 2, second.name, second.count);
    aH("c-blue", 3, KHAC, count);
    labelElement2.textContent = VALUE_16 + z;
    let aJ = (count) => (count === 0 ? 0 : Math.trunc((count / VALUE_16) * 100) / 100),
      aK = aJ(first.count),
      aL = aJ(second.count),
      list2 = [
        first.count === 0 ? 1 : 400 * aK,
        second.count === 0 ? 1 : 400 * aL,
        400 * (1 - aK - aL),
      ],
      aN = 248;
    list2.forEach((item, index) => {
      let aS = Math.max(0, Math.round(item * 100) / 100);
      am[index].style.left = aN + "px";
      am[index].style.width = aS + "px";
      aN += aS;
    });
    let points = flags.points;
    if (!points.some((point) => point.id === id)) {
      id = points.length > 0 ? points[0].id : 0;
    }
    for (let point of points) {
      let aR = H("pt-flag-row" + (point.id === id ? " is-on" : ""), "", () => {
        id = point.id;
        render();
      });
      aR.append(
        F(C("span", "pt-cell pt-flag-cell c-green", point.sceneName), 0, 2, 90),
        F(C("span", "pt-cell pt-flag-cell c-white", point.x + "," + point.y), 90, 2, 60),
      );
      if (point.taken) {
        aR.append(
          F(C("span", "pt-cell pt-flag-cell c-white", point.flagName), 155, 2, 90),
          F(C("span", "pt-cell pt-flag-cell c-white", String(point.level)), 246, 2, 45),
          F(C("span", "pt-cell pt-flag-cell c-white", point.guildName), 289, 2, 87),
        );
        aR.append(F(C("div", "pt-flag-bar-bg"), 377, 5));
        let flagBarElement = F(C("div", "pt-flag-bar"), 381, 8),
          flagBarFillElement = C("div", "pt-flag-bar-fill"),
          aU = Math.max(0, Math.min(1, point.maxHp > 0 ? point.hp / point.maxHp : 0));
        flagBarFillElement.style.width = Math.round(aU * 100) + "%";
        flagBarElement.append(
          flagBarFillElement,
          C("span", "pt-flag-bar-num", Math.floor(aU * 100) + "%"),
        );
        aR.append(flagBarElement);
        a5(aR, point.guildName);
      }
      list3.append(aR);
    }
    let point = points.find((point) => point.id === id);
    btn2Element5.disabled = !point || point.taken;
  }
  function open() {
    panel.open();
    store.needFlags(true);
    let aC = ad();
    if (aC && aC.store && typeof aC.store.ask == "function") {
      aC.store.ask("info", true);
    }
    render();
  }
  store.on("flags", () => panel.visible && render());
  store.on("flagInfo", () => panel.visible && render());
  return {
    get visible() {
      return panel.visible;
    },
    open: open,
    enter() {
      let aC = ad(),
        aD = aC && aC.store ? aC.store.more.get(aC.store.self.id) : null;
      if (!aC || (aD && aD.skipHelp)) {
        if (panel.visible) {
          panel.close();
        } else {
          open();
        }
      } else {
        flagHelp.show();
      }
    },
    close() {
      panel.close();
      flagHelp.close();
    },
    closeDialogs() {
      az();
    },
    render: render,
  };
}
function buildFlagHelp(a8, a9, aa) {
  let flagHelpElement = C("div", "pt-flag-help hidden");
  flagHelpElement.append(F(C("div", "pt-flag-help-bg"), 3, 3));
  let flagHelp = false,
    checkElement = F(
      H("pt-check", "", () => {
        flagHelp = !flagHelp;
        checkElement.classList.toggle("is-on", flagHelp);
        let af = a9();
        if (af && af.actions) {
          af.actions.setFlagHelp(flagHelp);
        }
      }),
      13,
      356,
    ),
    btn2Element = H("pt-btn2 pt-flag-help-ok", VAO_GIAO_DIEN_CO_BANG, () => {
      flagHelpElement.classList.add("hidden");
      aa();
    });
  btn2Element.style.top = "354px";
  flagHelpElement.append(checkElement, btn2Element);
  a8.appendChild(flagHelpElement);
  return {
    show() {
      let af = a9(),
        ag = af && af.store ? af.store.more.get(af.store.self.id) : null;
      flagHelp = !!(ag && ag.skipHelp);
      checkElement.classList.toggle("is-on", flagHelp);
      flagHelpElement.classList.remove("hidden");
    },
    close: () => flagHelpElement.classList.add("hidden"),
  };
}
function buildFlagUpgrade(a8, a9) {
  let panel = buildPanel(a8, {
      cls: "pt-flag-upgrade",
      width: 469,
      height: 264,
      title: THANG_CAP_BANG,
    }),
    body = panel.body;
  body.append(F(C("div", "pt-flag-upgrade-bg"), 10, 2));
  let flag = F(C("img", "pt-flag-img"), 10, 28);
  flag.alt = "";
  let list = F(C("div", "pt-text c-green pt-lead4"), 318, 129, 136),
    list2 = F(C("div", "pt-text c-white pt-lead4"), 178, 27);
  O(list2, "R：\nG：\nB：");
  let list3 = F(C("div", "pt-text c-white pt-lead4"), 180, 88);
  O(list3, DO_VANG_XANH);
  let textElement = F(C("div", "pt-text pt-flag-up-costs"), 318, 32),
    ah = R.split("\x0a").map((textContent) => {
      let whiteElement = C("span", "c-white", "0");
      textElement.append(C("span", "c-orange", textContent), whiteElement);
      return whiteElement;
    });
  body.append(flag, list, list2, list3, textElement);
  let ai = 2,
    aj = 1,
    img = 0,
    pageBtnElement = F(
      H("pt-page-btn is-prev", "", () => at(aj - 1)),
      53,
      162,
    ),
    labelElement = F(C("span", "pt-label c-white pt-flag-center"), 73, 164, 36, 20),
    pageBtnElement2 = F(
      H("pt-page-btn is-next", "", () => at(aj + 1)),
      108,
      162,
    ),
    btnElement = F(
      H("pt-btn", MAU_CU, () => {}),
      197,
      162,
    );
  btnElement.disabled = true;
  let ap = (au) => () => {
      panel.close();
      let av = a9();
      if (av && av.actions) {
        av.actions.flagUp(au());
      }
    },
    btn2Element = F(
      H(
        "pt-btn2",
        NANG_CAP,
        ap(() => ai * 10 + aj),
      ),
      60,
      200,
    ),
    btn2Element2 = H(
      "pt-btn2 pt-flag-up-keep",
      NANG_CAP_CO_DINH_CO,
      ap(() => img),
    );
  btn2Element2.style.top = "200px";
  let btn2Element3 = H("pt-btn2 pt-flag-up-cancel", HUY, () => panel.close());
  btn2Element3.style.top = "200px";
  body.append(
    pageBtnElement,
    labelElement,
    pageBtnElement2,
    btnElement,
    btn2Element,
    btn2Element2,
    btn2Element3,
  );
  function at(au) {
    aj = Math.min(4, Math.max(1, au));
    a4(flag, ai * 10 + aj);
    pageBtnElement.disabled = aj === 1;
    pageBtnElement2.disabled = aj === 4;
    labelElement.textContent = aj + "/4";
  }
  return {
    show(au, av) {
      ai = au.level + 1;
      img = au.img;
      O(list, U.replace("$0", String(ai)));
      [-1, 2031, 2032, 2033, 2034].forEach((item, index) => {
        let ay = av.find((item2) => item2.item === item);
        ah[index].textContent = ay ? String(ay.count) : "0";
      });
      at(1);
      panel.open();
    },
    close: () => panel.close(),
  };
}
function buildFlagRename(a8, store, flagEnv) {
  let panel = buildPanel(a8, {
      cls: "pt-flag-rename pt-second",
      width: 210,
      height: 165,
      title: DOI_TEN_CO,
    }),
    body = panel.body;
  body.append(F(C("div", "pt-flag-rename-bg"), 6, 2));
  body.append(F(C("span", "pt-label c-white", NHAP_TEN_CO_MOI), 16, 6));
  body.append(F(C("div", "pt-input-bg"), 44, 28, 118, 20));
  let inputElement = F(C("input", "pt-input"), 46, 28, 114, 20);
  inputElement.type = "text";
  inputElement.maxLength = 12;
  inputElement.setAttribute("aria-label", TEN_CO);
  body.append(inputElement);
  let list = F(C("div", "pt-text c-orange pt-lead6"), 16, 60, 180);
  body.append(list);
  body.append(
    F(
      H("pt-btn2", DONG_Y, () => {
        let trim = inputElement.value.normalize("NFC");
        if (trim === "") {
          flagEnv.alert([{ text: TEN_CO_BANG_KHONG_DUOC_DE_TRONG }]);
        } else {
          if ([...trim].length < 2) {
            flagEnv.alert([{ text: TEN_CO_BANG_IT_NHAT_2_CHU }]);
          } else {
            panel.close();
            store.renameFlag(trim);
          }
        }
      }),
      30,
      110,
    ),
  );
  body.append(
    F(
      H("pt-btn2", HUY, () => panel.close()),
      120,
      110,
    ),
  );
  return {
    show() {
      inputElement.value = "";
      let flagInfo = store.flagInfo;
      O(list, r.replace("10000000", String(flagInfo ? Math.round(flagInfo.renameCost) : 10000000)));
      panel.open();
    },
    close: () => panel.close(),
  };
}
function et(list, doVangXanh) {
  M(list);
  for (let aa of String(doVangXanh).split("\x0a")) {
    list.append(C("div", "", aa === "" ? "\u00a0" : aa));
  }
}
function buildFlagChange(a8, store) {
  let panel = buildPanel(a8, {
      cls: "pt-flag-change",
      width: 471,
      height: 428,
      title: DOI_CO,
      onClose: () => ar(),
    }),
    body = panel.body;
  body.append(F(C("div", "pt-flag-change-bg"), 10, 2));
  let list = F(C("div", "pt-text c-white pt-lead3"), 188, 35);
  et(list, R_G_B);
  let list2 = F(C("div", "pt-text c-white pt-lead8"), 188, 95);
  et(list2, DO_VANG_XANH2);
  let list3 = F(C("div", "pt-text c-orange pt-lead8 pt-flag-change-tip"), 325, 54);
  body.append(list, list2, list3);
  let flag = F(C("img", "pt-flag-img hidden"), 6, 34);
  flag.alt = "";
  body.append(flag);
  let level = 1,
    list4 = [1, 1, 1],
    ai = [15, 164, 313].map((x, index) => {
      let box = F(
        H("pt-flag-level", "", () => ap(index + 1)),
        x,
        194,
      );
      box.dataset.level = String(index + 1);
      let img = F(C("img", "pt-flag-img"), 0, 0);
      img.alt = "";
      box.append(img);
      body.append(box);
      return { box: box, img: img };
    }),
    aj = [50, 203, 354].map((x, index) => {
      let prev = F(
          H("pt-page-btn is-prev", "", () => aq(index + 1, -1)),
          x,
          324,
        ),
        page = F(C("span", "pt-label c-white pt-flag-center"), x + 20, 324, 36, 20),
        pageBtnElement = F(
          H("pt-page-btn is-next", "", () => aq(index + 1, 1)),
          x + 55,
          324,
        );
      body.append(prev, page, pageBtnElement);
      return { prev: prev, page: page, next: pageBtnElement };
    }),
    btn2Element = F(
      H("pt-btn2", DOI, () => {
        if (level >= 1 && level <= 3 && store.flagInfo) {
          store.setFlagImage(level * 10 + list4[level - 1]);
        }
        panel.close();
      }),
      100,
      365,
    ),
    btn2Element2 = H("pt-btn2 pt-flag-change-cancel", HUY, () => panel.close());
  btn2Element2.style.top = "365px";
  body.append(btn2Element, btn2Element2);
  function am(index) {
    let at = list4[index - 1];
    a4(ai[index - 1].img, index * 10 + at);
    let au = aj[index - 1];
    au.prev.disabled = at === 1;
    au.next.disabled = at === 4;
    au.page.textContent = at + "/4";
  }
  function buildOn() {
    ai.forEach((item, index) => item.box.classList.toggle("is-on", index + 1 === level));
  }
  function ao() {
    a4(flag, level * 10 + list4[level - 1]);
    flag.classList.remove("hidden");
  }
  function ap(as) {
    level = as;
    buildOn();
    ao();
  }
  function aq(index, at) {
    list4[index - 1] = Math.min(4, Math.max(1, list4[index - 1] + at));
    am(index);
    if (index === level && !flag.classList.contains("hidden")) {
      ao();
    }
  }
  function ar() {
    for (let as of [flag, ...ai.map((item) => item.img)]) {
      a6(as);
    }
  }
  return {
    show() {
      let flagInfo = store.flagInfo;
      if (!flagInfo) {
        return;
      }
      level = Math.min(3, Math.max(1, flagInfo.level));
      list4.fill(1);
      let at = flagInfo.imageCost > 0 ? String(Math.round(flagInfo.imageCost)) : "20000000";
      et(list3, a3(a2, [level, level]).replace("20000000", at));
      a6(flag);
      flag.classList.add("hidden");
      flag.removeAttribute("src");
      for (let index = 1; index <= 3; index++) {
        am(index);
      }
      buildOn();
      panel.open();
    },
    close: () => panel.close(),
  };
}
export { getSrc2 as a, buildFlag as b };
