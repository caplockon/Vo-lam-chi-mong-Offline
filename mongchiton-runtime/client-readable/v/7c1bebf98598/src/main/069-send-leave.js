import "./068-send-auto-confirm.js";
import { a as emitDazuoPair } from "../social/red-packets.js";
import { o as Buffer } from "../equipment/amulet-window.js";
import {
  a as VALUE_878,
  b as VALUE_879,
  c as VALUE_2552,
  d as type3,
  e as NUMBERS91,
  f as NUMBERS92,
  g as VALUE_181,
  h as VALUE_297,
  i as VALUE_829,
  j as a8C,
  k as VALUE_1016,
  l as VALUE_014,
  o as readRecord128,
  p as readRecord129,
  q as readRecord130,
  r as readRecord131,
  s as readRecord132,
  t as readRecord133,
  w as sendShopBuy,
} from "../social/mentor-shop.js";
import {
  a as XAC_NHAN,
  b as HUY_BO,
  c as a8R,
  d as buildText4,
  f as a8U,
  g as buildAlert5,
  h as buildArt,
  l as getTextContent16,
} from "../social/mentor-window-frame.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as getImage,
  b as getNode,
  c as getOkBtn,
  d as buildIconBtn2,
  e as buildOff,
} from "../social/team-window-frame.js";
import { a as CENTER, c as buildTipsM } from "../guild/guild-window.js";
import { f as afk } from "../social/friend-search.js";
import { a as LABELS120 } from "../social/friend-labels.js";
import { e as ahF, f as buildMenu } from "../chat/chat-window-frame.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { b as aiv } from "../core/data-fetch.js";
import { t as getTouch } from "../ui-kit/window-placement.js";
import { s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { TipView } from "./010-tip-view.js";
import { sendAutoConfirm, sendRequest, sendRewardList } from "./068-send-auto-confirm.js";
function sendLeave(al1, api, al3) {
  let al4 = api.t,
    image = getImage("div", "mt-tab"),
    text = "";
  image.append(getImage("div", "mt-tab-box"));
  image.append(
    buildText4("mt-c-white", al4("#师徒名称"), 10, 7),
    buildText4("mt-c-white", al4("#等级"), 133, 7),
    buildText4("mt-c-white", al4("#称号"), 172, 7),
  );
  image.append(
    a8R(buildArt("mt-rule mt-tab-line"), 3, 25),
    a8R(buildArt("mt-rule mt-tab-line mt-tab-foot"), 3, 260),
  );
  let tabListElement = a8R(getImage("div", "mt-tab-list"), 3, 29);
  image.append(tabListElement);
  let text2 = buildText4("mt-c-orange mt-plain mt-tab-note", "", 4, 265),
    okBtn = a8R(
      getOkBtn("tm-btn mt-tab-medicine", "secondButton", al4("#发放"), () => {
        api.send(isDisciple() ? NUMBERS91.TakeMedicine : NUMBERS91.CraftMedicine);
      }),
      177,
      262,
    ),
    node = a8R(
      getOkBtn("tm-btn mt-tab-find", "secondButton", al4("#我要拜师"), () => al3.toggleFinder()),
      25,
      298,
    ),
    okBtn2 = a8R(
      getOkBtn("tm-btn mt-tab-leave", "secondButton", al4("#退出师门"), () => {
        buildAlert5(
          al1.ui,
          al4("#提示"),
          [al4("#您确认要退出师门吗？")],
          [
            { label: XAC_NHAN, run: () => api.send(NUMBERS91.Leave) },
            { label: HUY_BO, run: () => {} },
          ],
        );
      }),
      120,
      298,
    );
  image.append(text2, okBtn, node, okBtn2);
  function isDisciple() {
    return api.state.members.type === type3;
  }
  function menuItems(row) {
    let items = [];
    al1.bus.emit("social:name-menu", { id: row.id, name: row.name, items: items });
    let alj = (alm) => {
        let index = items.findIndex((item) => item && item.label === alm);
        return index < 0 ? null : items.splice(index, 1)[0];
      },
      list = [],
      all = (alm) => alm && list.push(alm);
    all(alj("Xem tin"));
    list.push({
      label: "Mật",
      run: () => al1.bus.emit("social:whisper", { name: getTextContent16(row.name) }),
    });
    for (let alm of ["Tổ đội", "Mời", "Giao dịch", "Xem hàng"]) {
      all(alj(alm));
    }
    list.push(emitDazuoPair(al1.bus, row.id));
    list.push({
      label: LABELS120["送花"],
      run: () => al1.bus.emit("social:send-flower", { id: row.id, name: row.name }),
    });
    list.push(...items.filter(Boolean));
    if (!isDisciple() && !row.master) {
      list.push({
        label: al4("#驱逐师门"),
        run: () =>
          buildAlert5(
            al1.ui,
            al4("#提示"),
            [
              al4(
                "Friend_Mediator#解除师徒关系将使您不再获得由带来的收益是否确定将其逐出师门",
                row.name,
              ),
            ],
            [
              {
                label: XAC_NHAN,
                run: () => api.send(NUMBERS91.Kick, (writer) => writer.i32(row.id)),
              },
              { label: HUY_BO, run: () => {} },
            ],
          ),
      });
    }
    return list;
  }
  function ale(row, event) {
    if (row.id !== api.selfId()) {
      buildMenu(al1.ui, event.clientX || 0, event.clientY || 0, menuItems(row));
    }
  }
  function sendSetTitle(row, ali) {
    let image = getImage("div", "mt-tab-row" + (row.online ? "" : " is-off"));
    if (row.master) {
      image.append(buildArt("mt-shi"));
    }
    let image2 = getImage("div", "mt-text mt-tab-name", row.name),
      image3 = getImage("div", "mt-text mt-tab-level", String(row.level)),
      alm = (event) => {
        event.stopPropagation();
        ale(row, event);
      };
    image2.addEventListener("click", alm);
    image3.addEventListener("click", alm);
    let image4 = getImage("input", "mt-tab-title");
    image4.type = "text";
    image4.maxLength = VALUE_829;
    image4.autocomplete = "off";
    image4.spellcheck = false;
    image4.value = row.title;
    let alo = ali && !row.master;
    image4.readOnly = !alo;
    image4.tabIndex = alo ? 0 : -1;
    if (alo) {
      image4.classList.add("is-write");
      image4.addEventListener("focus", () => {
        image4.value = "";
      });
      image4.addEventListener("input", () => {
        let alp = a8C(image4.value);
        if (alp !== image4.value) {
          image4.value = alp;
        }
      });
      image4.addEventListener("blur", () => {
        let trim = a8C(image4.value.trim());
        if (trim === "") {
          image4.value = row.title;
          return;
        }
        api.send(NUMBERS91.SetTitle, (writer) => writer.i32(row.id).str(trim));
      });
      image4.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          image4.blur();
        } else {
          if (event.key === "Escape") {
            image4.value = "";
            image4.blur();
          }
        }
      });
    }
    image.append(image2, image3, image4);
    return image;
  }
  function render() {
    let members = api.state.members,
      ali = isDisciple();
    okBtn.textContent = al4("#发放");
    okBtn.classList.toggle("hidden", ali);
    node.textContent = al4(ali ? "#我要拜师" : "#我要收徒");
    a8R(node, ali ? 25 : 80, 298);
    okBtn2.classList.toggle("hidden", !ali);
    text2.textContent = al4(ali ? "#徒弟每天可领取次强身药剂" : "#师傅每天可发放次强身药剂");
    buildOff(okBtn2, members.rows.length > 0);
    buildOff(okBtn, members.rows.length > 0);
    if (!(
      document.activeElement &&
      tabListElement.contains(document.activeElement) &&
      document.activeElement !== tabListElement
    )) {
      let rows = text ? members.rows.filter((row) => afk(row.name).includes(text)) : members.rows;
      tabListElement.replaceChildren(...rows.map((row) => sendSetTitle(row, !ali)));
    }
  }
  render();
  return {
    view: image,
    render: render,
    menuItems: menuItems,
    isDisciple: isDisciple,
    search(name) {
      text = afk(name);
      render();
      let rows = api.state.members.rows;
      return text ? rows.filter((row) => afk(row.name).includes(text)).length : rows.length;
    },
    request() {
      ahF();
      api.send(NUMBERS91.List);
    },
  };
}
var DATA_MENTOR_JSON = "data/mentor.json";
var UI_SCENE_SHITU_TIP = "ui.scene.shitu.tip";
var VALUE_109 = 10;
var VALUE_154 = 15;
function $G() {
  return {
    self: { prestige: 0, auto: false, usedAnSu: false },
    members: { type: VALUE_2552, rows: [] },
  };
}
function WG(text) {
  return (al2, ...al3) => {
    let joined = text[al2] || "";
    al3.forEach((item, index) => {
      joined = joined.split("$" + index).join(String(item));
    });
    return joined;
  };
}
function Fst(innerWidth, al2, al3) {
  let al4 = Math.round(innerWidth / 2) - al2;
  return Math.max(0, Math.min(al4, innerWidth - al2 - al3));
}
a97({
  name: "mentor",
  init(al1) {
    al1.addStyle("css/mentor.css");
    let state = $G(),
      data = { maxSlot: 0, anSu: { id: 0 }, shop: [], text: {} },
      al4 = WG(data.text),
      selfId = () => (al1.game.self ? al1.game.self.id : 0),
      al6 = () => (al1.game.attr ? al1.game.attr.level : 1),
      api = {
        data: data,
        state: state,
        t: (alv, ...alw) => al4(alv, ...alw),
        send: (alv, alw) =>
          al1.socket.send(VALUE_878, (writer) => {
            writer.u8(alv);
            if (alw) {
              alw(writer);
            }
          }),
        notice: (text) => al1.bus.emit("notice", { type: 1, text: text }),
        selfId: selfId,
        items: () => al1.game.items,
        tooltip: new TipView(al1.ui),
      },
      record = null,
      record2 = null,
      list = [],
      alb = false,
      now = 0,
      map = new Map();
    function ale(key) {
      let alw = map.get(key);
      if (alw) {
        alw.remove();
        map.delete(key);
      }
    }
    function buildTip(key, textContent, alx) {
      ale(key);
      let node = getNode("tm-tip mt-tip", "", () => {
        ale(key);
        alx();
      });
      aif(node, textContent);
      let image = getImage("span", "tm-art tm-tip-img", textContent);
      akr(image, LABELS122.UI, UI_SCENE_SHITU_TIP).then(
        (result) => result && image.classList.add("has-art"),
      );
      node.append(image);
      buildTipsM(CENTER, node, al1.ui);
      map.set(key, node);
    }
    let alg = (alv) => [...map.keys()].filter((key) => key.startsWith(alv)).length,
      set = new Set();
    function emitMentorSelf() {
      al1.bus.emit("mentor:self", { ...state.self });
    }
    let buffer = null;
    function alk(alv) {
      let element = record2 && record2.win ? record2.win.querySelector(".sx-body") : null;
      if (alv && element && !buffer) {
        buffer = new Buffer(element);
      }
      if (buffer) {
        if (alv) {
          buffer.show();
        } else {
          buffer.hide();
        }
      }
    }
    function dock(win) {
      if (!record2 || !record2.win || getTouch()) {
        return;
      }
      if (record2.shown && !record2.shown() && record2.show) {
        record2.show();
      }
      let win2 = record2.win,
        rect = win2.getBoundingClientRect(),
        rect2 = win.getBoundingClientRect(),
        alz = Math.round(window.innerHeight / 2 - rect.height / 2),
        alA = Fst(window.innerWidth, Math.round(rect.width), Math.round(rect2.width));
      a8U(win2, alA, alz);
      a8U(win, alA + Math.round(rect.width), alz);
    }
    let image = null,
      hooks = { lead: null };
    function alo() {
      return image ? (image.remove(), (image = null), true) : false;
    }
    function sendUseAnSu() {
      alo();
      if (hooks.lead) {
        hooks.lead({
          title: al4("#恩师令"),
          tip: al4("#使用恩师令，可获得巨额经验，出师更迅速。"),
          button: al4("#使用恩师令"),
          cancel: al4("#取消"),
          run: () => api.send(NUMBERS91.UseAnSu),
        });
        return;
      }
      image = getImage("div", "mt-lead");
      image.append(
        getImage("div", "mt-text mt-plain mt-c-yellow mt-lead-title", al4("#恩师令")),
        getImage(
          "div",
          "mt-text mt-c-white mt-lead-tip",
          al4("#使用恩师令，可获得巨额经验，出师更迅速。"),
        ),
        getOkBtn("tm-btn mt-lead-btn", "secondButton", al4("#使用恩师令"), () => {
          alo();
          api.send(NUMBERS91.UseAnSu);
        }),
        buildIconBtn2("mt-lead-close", "closeButton", "Đóng", () => alo()),
      );
      al1.ui.append(image);
    }
    function sendCandidates() {
      let finder = sendAutoConfirm(al1, api, { openShop: () => record.shop.open(), dock: dock }),
        tab = sendLeave(al1, api, {
          toggleFinder() {
            if (finder.isOpen()) {
              finder.close();
            } else {
              api.send(NUMBERS91.Candidates, (writer) =>
                writer
                  .u8(state.members.type === type3 ? 0 : 1)
                  .i32(1)
                  .u8(VALUE_1016),
              );
              alk(true);
            }
          },
        });
      record = {
        finder: finder,
        tab: tab,
        rewards: sendRewardList(al1, api),
        recommend: sendRequest(al1, api),
        shop: sendShopBuy(al1, api),
      };
      record2 = {
        label: al4("#师徒"),
        order: 1,
        rows: () => [],
        view: tab.view,
        allow: () => (al6() < VALUE_154 ? (api.notice(al4("#等级不到15级")), false) : true),
        open: () => {
          tab.request();
          alk(true);
        },
        search: (alx) => tab.search(alx),
        refresh: null,
        confirm: null,
        show: null,
        shown: null,
        win: null,
      };
      al1.bus.emit("social:add-tab", record2);
      al1.bus.on("mentor:open", () => {
        if (record2 && typeof record2.show == "function" && al1.game.self) {
          record2.show();
        }
      });
      al1.bus.emit("mentor:built", al1.game.mentor);
      for (let alx of list.splice(0)) {
        alx();
      }
    }
    aiv(DATA_MENTOR_JSON)
      .then((result) => {
        Object.assign(data, result);
        al4 = WG(data.text);
        sendCandidates();
      })
      .catch((error) => {
        al1.bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu sư đồ" });
        console.error("mentor: không nạp được " + DATA_MENTOR_JSON, error);
      });
    function alr(sendUseAnSu) {
      if (record) {
        sendUseAnSu();
      } else {
        list.push(sendUseAnSu);
      }
    }
    al1.socket.on(VALUE_879, (reader) => {
      switch (reader.u8()) {
        case NUMBERS92.Self: {
          let prestige = reader.i32(),
            alx = reader.u8();
          if (reader.bad) {
            return;
          }
          state.self = {
            prestige: prestige,
            auto: (alx & VALUE_181) !== 0,
            usedAnSu: (alx & VALUE_297) !== 0,
          };
          emitMentorSelf();
          alr(() => {
            record.finder.renderSelf();
            record.shop.renderSelf();
          });
          break;
        }
        case NUMBERS92.Members: {
          let members = readRecord128(reader);
          if (reader.bad) {
            return;
          }
          state.members = members;
          alb = true;
          alr(() => {
            record.tab.render();
            alk(false);
          });
          break;
        }
        case NUMBERS92.Candidates: {
          let record2 = readRecord129(reader);
          if (!reader.bad) {
            alr(() => {
              record.finder.show(record2);
              alk(false);
            });
          }
          break;
        }
        case NUMBERS92.Info: {
          let record2 = readRecord132(reader);
          if (!reader.bad) {
            alr(() => record.finder.setInfo(record2));
          }
          break;
        }
        case NUMBERS92.Ask: {
          let record = { kind: reader.u8(), from: reader.i32(), name: reader.str() };
          if (reader.bad || record.kind > 1) {
            return;
          }
          if (al1.game.trochien && al1.game.trochien.blockShiTuIntroSpam) {
            api.send(NUMBERS91.Answer, (writer) => writer.u8(record.kind).i32(record.from).u8(0));
            return;
          }
          alr(() => {
            let key = "ask:" + record.kind + ":" + record.from;
            if (!map.has(key) && alg("ask:") >= VALUE_109) {
              return;
            }
            let title = al4(record.kind === 0 ? "#收徒请求" : "#拜师请求");
            buildTip(key, title, () => {
              let sendAnswer = (alG) => () => {
                  set.delete(alert);
                  api.send(NUMBERS91.Answer, (writer) =>
                    writer.u8(record.kind).i32(record.from).u8(alG),
                  );
                },
                alert = buildAlert5(
                  al1.ui,
                  title,
                  [
                    record.name +
                      al4(
                        record.kind === 0 ? "#想收您为徒，是否同意？" : "#想拜您为师，是否同意？",
                      ),
                  ],
                  [
                    { label: XAC_NHAN, run: sendAnswer(1) },
                    { label: HUY_BO, run: sendAnswer(0) },
                  ],
                );
              set.add(alert);
            });
          });
          break;
        }
        case NUMBERS92.Recommend: {
          let record2 = readRecord131(reader);
          if (al1.game.trochien && al1.game.trochien.blockShiTuIntroSpam) {
            break;
          }
          if (!reader.bad && record2.rows.length > 0) {
            alr(() =>
              buildTip(
                "recommend",
                al4(record2.kind === VALUE_014 ? "#师傅推荐" : "#徒弟推荐"),
                () => record.recommend.show(record2),
              ),
            );
          }
          break;
        }
        case NUMBERS92.Rewards: {
          let record2 = readRecord130(reader);
          if (!reader.bad) {
            alr(() => record.rewards.show(record2));
          }
          break;
        }
        case NUMBERS92.Claimed: {
          let alE = reader.u8() === 1;
          if (!reader.bad) {
            alr(() => record.rewards.claimed(alE));
          }
          break;
        }
        case NUMBERS92.Shop: {
          let record2 = readRecord133(reader);
          if (!reader.bad) {
            alr(() => record.shop.setList(record2));
          }
          break;
        }
        case NUMBERS92.Bought:
          alr(() => record.shop.bought());
          break;
        case NUMBERS92.AnSuTip:
          alr(sendUseAnSu);
          break;
        default:
          break;
      }
    });
    al1.bus.on("self:info", () => {
      for (let key of [...map.keys()]) {
        ale(key);
      }
      for (let alw of set) {
        alw.close();
      }
      set.clear();
      alo();
      list.length = 0;
      alb = false;
      now = 0;
      Object.assign(state, $G());
      if (record) {
        als();
        record.tab.render();
      }
    });
    function als() {
      api.tooltip.hide();
      let alv = false;
      for (let alw of [
        record.shop,
        record.rewards,
        record.recommend.masters,
        record.recommend.disciples,
        record.finder,
      ]) {
        alv = (alw.closeAll ? alw.closeAll() : alw.close()) || alv;
      }
      return alv;
    }
    al1.onKey("Escape", () => {
      if (record) {
        for (let alv of [
          record.shop,
          record.rewards,
          record.recommend.masters,
          record.recommend.disciples,
          record.finder,
        ]) {
          if (alv.close()) {
            api.tooltip.hide();
            return;
          }
        }
      }
    });
    let askMembers = () => {
      let now2 = Date.now();
      if (!(alb || now2 - now < 5000)) {
        now = now2;
        api.send(NUMBERS91.List);
      }
    };
    al1.game.mentor = {
      state: state,
      ui: () => record,
      tab: () => record2,
      pending: map,
      api: api,
      hooks: hooks,
      data: data,
      askMembers: askMembers,
    };
  },
});
