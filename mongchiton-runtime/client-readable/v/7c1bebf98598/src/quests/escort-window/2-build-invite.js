import "./1-build-window.js";
import {
  Aa as e,
  Ba as g,
  Ca as i,
  Da as VAN_TIEU_CA_NHAN,
  O as VO_LAM_LENH_X2,
  R as DONG_Y,
  S as HUY,
  a as a2,
  b as a4,
  c as a6,
  d as a8,
  da as DONG2,
  e as aa,
  ea as MOI_NHIEM_VU_VAN_TIEU_BANG_HOI,
  fa as NHAN_NHIEM_VU,
  ga as MOI_VAN_TIEU_BANG_HOI_HANG_NGAY,
  h as buildSlot,
  ha as BANG_CHU,
  i as buildPanel,
  ia as DA_NHAN_NV_VAN_TIEU_BH,
  ja as al,
  ka as PHAN_THUONG_HOAN_THANH_NHIEM_VU,
  la as EXP2,
  ma as DONG3,
  na as CHAN_KHI2,
  oa as CHON_1_DAO_CU,
  pa as az,
  qa as GIAY,
  qb as aC,
  r as XEM_LO_TRINH_TIEU,
  ra as QUA,
  rb as aF,
  sa as LABELS,
  ta as LABELS2,
  va as PHAN_THUONG_VAN_TIEU,
  wa as XIN_CHON_1_VAT_PHAM_THUONG,
  xa as THUONG_EXP,
  ya as CONG_HIEN,
  za as HOAN_THANH_NHIEM_VU,
} from "../escort-labels.js";
import { f as getBox } from "../../ui-kit/alert-dialog.js";
import { x as getSrc } from "../../core/environment.js";
import { Pt, STATE_0, STATE_1, STATE_2, VALUE_1, VALUE_3, Z } from "./1-build-window.js";
function buildPath(aZ) {
  let panel = buildPanel(aZ, {
    cls: "pt-path pt-plain",
    width: 590,
    height: 451,
    title: XEM_LO_TRINH_TIEU,
  });
  panel.body.append(a4(a2("div", "pt-path-map"), 10, 3, 569, 403));
  for (let b2 of Pt.slice(0, 14)) {
    let pathPlaceElement = a4(
      a2("div", "pt-path-place"),
      b2.x + VALUE_3,
      b2.y + VALUE_3,
      b2.w,
      b2.h,
    );
    for (let b4 of ["up", "over", "down"]) {
      pathPlaceElement.style.setProperty(
        "--" + b4,
        'url("' +
          getSrc("/art/program526/skin/ui.tse/ui.mpa.world.button." + b2.art + "." + b4 + ".png") +
          "\x22)",
      );
    }
    panel.body.append(pathPlaceElement);
  }
  let b1 = Z.map((item) => {
    let pathRouteElement = a4(a2("img", "pt-path-route"), item.x, item.y);
    pathRouteElement.alt = "";
    pathRouteElement.draggable = false;
    pathRouteElement.src = getSrc("/art/program526/skin/ui.tse/" + item.art + ".png");
    panel.body.append(pathRouteElement);
    return pathRouteElement;
  });
  return {
    show(b5) {
      let index = Z.findIndex((item) => item.scene === b5);
      if (index >= 0) {
        b1.forEach((item, index2) => item.classList.toggle("is-gray", index2 !== index));
      }
      panel.open();
    },
    close: () => panel.close(),
  };
}
var NUMBERS = Object.freeze([2, 1, 3]);
function buildGold(root) {
  let box = null,
    close = () => {
      if (box) {
        box.close();
        box = null;
      }
    },
    buildGold = (b3) => ({ text: b3.text, cls: b3.gold ? "c-gold" : "" });
  return {
    get visible() {
      return box !== null && box.isOpen;
    },
    show(b3) {
      close();
      box = getBox({
        root: root,
        cls: "pt-alert",
        text: b3.map(buildGold),
        buttons: [{ label: DONG_Y, cls: "pt-alert-ok" }],
      });
    },
    ask(b3, b4, b5) {
      close();
      box = getBox({
        root: root,
        cls: "pt-alert",
        text: b3.map(buildGold),
        buttons: [
          { label: DONG_Y, cls: "pt-alert-ok", run: b4 || undefined },
          { label: HUY, cls: "pt-alert-cancel", run: b5 || undefined },
        ],
      });
    },
    close: close,
  };
}
function buildInvite(aZ, store) {
  let panel = buildPanel(aZ, {
      cls: "pt-invite",
      width: 583,
      height: 300,
      title: MOI_NHIEM_VU_VAN_TIEU_BANG_HOI,
      onClose: () => bb(false),
    }),
    body = panel.body;
  body.append(a4(a2("div", "pt-invite-bg"), 9, 3));
  let list = a4(a2("img", "pt-invite-path"), 12, 6);
  list.alt = "";
  list.draggable = false;
  body.append(list);
  let list2 = a4(a2("div", "pt-text c-blue20"), 315, 5, 260);
  body.append(list2);
  body.append(
    a4(a2("div", "pt-text c-green", PHAN_THUONG_HOAN_THANH_NHIEM_VU + "："), 318, 60, 260),
  );
  let list3 = a4(a2("div", "pt-text c-green"), 348, 75, 230);
  body.append(list3);
  let list4 = a4(a2("div", "pt-goods"), 315, 117);
  body.append(list4);
  let textElement = a4(a2("div", "pt-text c-orange"), 318, 205, 260, 20);
  body.append(textElement);
  body.append(
    a4(
      a6("pt-btn2", NHAN_NHIEM_VU, () => bc(true)),
      150,
      235,
    ),
  );
  body.append(
    a4(
      a6("pt-btn2", HUY, () => bc(false)),
      371,
      235,
    ),
  );
  let timer = 0,
    seconds = 0,
    ba = true;
  function bb(bd) {
    clearInterval(timer);
    timer = 0;
    if (bd && !ba) {
      ba = true;
      store.answerInvite(false);
    }
  }
  function bc(guildId) {
    if (!ba) {
      ba = true;
      store.answerInvite(guildId);
    }
    clearInterval(timer);
    timer = 0;
    panel.close();
  }
  return {
    get visible() {
      return panel.visible;
    },
    show(bd) {
      aa(list2);
      list2.append(
        a2("div", "", MOI_VAN_TIEU_BANG_HOI_HANG_NGAY + "："),
        a2("div", "", BANG_CHU + "\x20" + String(bd.leader).trim() + DA_NHAN_NV_VAN_TIEU_BH + "，"),
        a2("div", "", al + "。"),
      );
      aa(list3);
      list3.append(
        a2("div", "", EXP2 + "\x20" + aC(bd.exp) + "   " + DONG3 + "\x20" + aC(bd.copper) + "\x20"),
        a2("div", "", CHAN_KHI2 + "\x20" + bd.qi + "\x20\x20" + CHON_1_DAO_CU),
      );
      aa(list4);
      bd.goods.forEach((good, index) =>
        list4.append(a4(buildSlot(good), (index % 6) * 43 + 2, Math.floor(index / 6) * 42 + 2)),
      );
      let index = Z.findIndex((item) => item.scene === bd.dest);
      a8(list, index < 0);
      if (index >= 0) {
        list.src = getSrc(
          "/art/program526/skin/ui.tse/ui.party.task.yaoqing." + NUMBERS[index] + ".png",
        );
      }
      ba = false;
      seconds = bd.seconds;
      let bg = () => {
        if (seconds <= 0) {
          textElement.textContent = QUA;
          clearInterval(timer);
          timer = 0;
          return;
        }
        textElement.textContent = az + ":" + seconds + GIAY;
        seconds -= 1;
      };
      clearInterval(timer);
      bg();
      timer = setInterval(bg, 1000);
      panel.open();
    },
    dismiss() {
      ba = true;
      clearInterval(timer);
      timer = 0;
      panel.close();
    },
    close() {
      panel.close();
    },
  };
}
function buildPrize(aZ, store) {
  let panel = buildPanel(aZ, {
      cls: "pt-prize",
      width: 326,
      height: 236,
      title: PHAN_THUONG_VAN_TIEU,
    }),
    body = panel.body;
  body.append(a4(a2("div", "pt-prize-bg"), 11, 20));
  body.append(a4(a2("div", "pt-text c-orange", XIN_CHON_1_VAT_PHAM_THUONG + "："), 12, 3, 200, 20));
  let list = a4(a2("div", "pt-goods"), 20, 28);
  body.append(list);
  let list2 = a4(a2("div", "pt-text c-green"), 12, 127, 142, 38),
    list3 = a4(a2("div", "pt-text c-green"), 155, 127, 142, 38);
  body.append(list2, list3);
  let list4 = a4(a2("span", "pt-label c-green", VO_LAM_LENH_X2), 229, 128);
  body.append(list4);
  let id = 0,
    btn2Element = a4(
      a6("pt-btn2", HOAN_THANH_NHIEM_VU, () => {
        if (id > 0) {
          store.deliver(id);
        }
      }),
      60,
      170,
    );
  body.append(
    btn2Element,
    a4(
      a6("pt-btn2", HUY, () => panel.close()),
      197,
      170,
    ),
  );
  return {
    get visible() {
      return panel.visible;
    },
    show(b9) {
      id = 0;
      btn2Element.disabled = true;
      aa(list);
      b9.goods.forEach((good, index) => {
        let bc = a4(buildSlot(good), (index % 6) * 49 + 2, Math.floor(index / 6) * 49 + 2);
        bc.classList.add("is-pick");
        bc.addEventListener("click", () => {
          for (let bd of list.children) {
            bd.classList.remove("is-on");
          }
          bc.classList.add("is-on");
          id = good.id;
          btn2Element.disabled = false;
        });
        list.append(bc);
      });
      a8(list4, !b9.vll);
      aa(list2);
      list2.append(
        a2("div", "", THUONG_EXP + "：" + aC(b9.exp)),
        a2("div", "", DONG2 + "：" + aC(b9.copper)),
      );
      aa(list3);
      list3.append(
        a2("div", "", CONG_HIEN + "：" + b9.gong),
        a2("div", "", CHAN_KHI2 + "：" + b9.qi),
      );
      panel.open();
    },
    close() {
      panel.close();
    },
  };
}
function buildBar(element, b0) {
  let list = a6("pt-bar hidden", "", () => {
    if (state === STATE_2) {
      b0.onCancel();
    }
  });
  list.setAttribute("aria-label", VAN_TIEU_CA_NHAN);
  let state = -1,
    text = "";
  b0.tip(list, () => text);
  element.appendChild(list);
  return {
    el: list,
    tipText: () => text,
    hide() {
      state = -1;
      a8(list, true);
    },
    set(b4) {
      state = b4.state;
      a8(list, false);
      list.dataset.state = String(b4.state);
      list.classList.toggle("is-failed", b4.state === STATE_2);
      if (b4.state === STATE_1) {
        text = e;
      } else {
        if (b4.state === STATE_2) {
          text = g;
        } else {
          if (b4.state === STATE_0) {
            text = aF(i, [
              b4.minutes,
              b4.range,
              "" + b0.sceneName(b4.scene) + b4.x + "," + b4.y,
              b4.seconds,
            ]).replace(/<br>/g, "\x0a");
          }
        }
      }
    },
  };
}
function yn(payload) {
  let LABELS3 = payload === VALUE_1 ? LABELS : LABELS2;
  return [{ text: LABELS3[0] + "，" }, { text: LABELS3[1] + "，" }, { text: LABELS3[2] + "？" }];
}
export { NUMBERS, buildBar, buildGold, buildInvite, buildPath, buildPrize, yn };
