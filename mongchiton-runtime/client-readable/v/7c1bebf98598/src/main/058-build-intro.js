import "./057-build-gray.js";
import {
  B as VALUE_235,
  C as VALUE_340,
  D as VALUE_417,
  E as l,
  G as n,
  I as q,
  J as r,
} from "../game/network-and-world.js";
import {
  c as getRoot2,
  d as a7q,
  e as buildText3,
  g as buildImg,
  i as getWoundFrame,
  j as buildLine,
  k as getClaim2,
  l as buildIbtn,
  p as a7C,
} from "../ui-kit/drawer-controls.js";
import { g as buildAlert6 } from "../social/team-window-frame.js";
import { b as getTextContent17, d as buildArt2 } from "../social/team-art.js";
import { a as aft, b as afu } from "../social/friend-panels.js";
import { t as kind5 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { g as ajJ, h as getVeil } from "../ui-kit/alert-dialog.js";
import { i as ajU, s as buildMwBack, v as ak7 } from "../ui-kit/window-placement.js";
import { LABELS28, buildInput, buildRich3, buildWindow4 } from "./057-build-gray.js";
var w3 = 284;
var h3 = 267;
var VALUE_252 = 25;
var maxLength = 12;
var VALUE_2010 = 20;
var jet = {
  1: {
    hintX: 20,
    hintTone: "mr-c-orange",
    hintKey: "#本处支持模糊玩家名搜索",
    lookX: 15,
    okKey: "#开始双修",
    okInset: 15,
    intro: true,
    introY: -26,
  },
  2: {
    hintX: 10,
    hintTone: "mr-c-red",
    hintKey: "#本处只会返回受伤玩家搜索结果",
    lookX: 50,
    okKey: "#开始治疗",
    okInset: 50,
    intro: false,
    introY: -25,
  },
};
function Qet(target) {
  return (
    !!target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable === true)
  );
}
function RF(claim2, okInset, al3) {
  claim2.style.position = "absolute";
  claim2.style.right = okInset + "px";
  claim2.style.top = al3 + "px";
  return claim2;
}
function buildCenterX(claim2, al2) {
  claim2.style.position = "absolute";
  claim2.style.top = al2 + "px";
  claim2.classList.add("mr-center-x");
  return claim2;
}
function buildIntro(al1, record) {
  let al3 = record.t,
    emitLookOpen = (id) => {
      if (id > 0) {
        al1.bus.emit("look:open", { id: id });
      }
    };
  function buildIntro(root, kind) {
    let closeButton = kind === 1,
      alh = buildWindow4(root, {
        kind: "sceondPanel",
        title: al3(closeButton ? "#双修简介" : "#疗伤说明"),
        w: w3,
        h: h3,
        child: true,
        className: "dz-intro",
        closeButton: closeButton,
      }),
      body = alh.body;
    body.append(buildLine(6, 58, 272));
    if (closeButton) {
      body.append(getWoundFrame("box", 6, 110, 272, 125));
      let rich = buildRich3(35, 12, 225, LABELS28.orange);
      rich.set(al3("ShuangXiuIntroPanel#进入打坐双修模式"));
      let rich2 = buildRich3(35, 68, 225, LABELS28.green);
      rich2.set(al3("ShuangXiuIntroPanel#双休真气与经验的提成"));
      let rich3 = buildRich3(20, 126, 250, LABELS28.white);
      rich3.set(al3("ShuangXiuIntroPanel#双休的注意条件"));
      body.append(rich.node, rich2.node, rich3.node);
    } else {
      body.append(getWoundFrame("box", 6, 95, 272, 110));
      let alm = (alq) => "<textformat leading='4'>" + alq + "</textformat>",
        rich = buildRich3(35, 16, 225, LABELS28.orange);
      rich.set(alm(al3("LiaoshangIntroPanel#请输入您希望治疗的玩家们")));
      let rich2 = buildRich3(0, 70, 282, LABELS28.green);
      rich2.set(alm(al3("LiaoshangIntroPanel#治疗完成后")));
      rich2.node.classList.add("dz-nowrap");
      let rich3 = buildRich3(10, 98, 270, LABELS28.white);
      rich3.set(alm(al3("LiaoshangIntroPanel#注意")));
      body.append(rich.node, rich2.node, rich3.node);
    }
    return alh;
  }
  function al6(ale) {
    let texts = [];
    for (let line of q(al3(ale)).lines) {
      let text = line
        .map((item) => item.text)
        .join("")
        .trim();
      if (text !== "") {
        if (texts.length === 0 || /^\d+\s*[.:]/.test(text)) {
          texts.push(text);
        } else {
          texts[texts.length - 1] += "\x20" + text;
        }
      }
    }
    return texts;
  }
  function al7(kind) {
    let alf = kind === 1,
      alg = al6(alf ? "ShuangXiuIntroPanel#双休的注意条件" : "LiaoshangIntroPanel#注意");
    return {
      tieuDe: al3(alf ? "#双修简介" : "#疗伤说明"),
      y1: r(
        al3(
          alf
            ? "ShuangXiuIntroPanel#进入打坐双修模式"
            : "LiaoshangIntroPanel#请输入您希望治疗的玩家们",
        ),
      ),
      y2: r(
        al3(alf ? "ShuangXiuIntroPanel#双休真气与经验的提成" : "LiaoshangIntroPanel#治疗完成后"),
      ),
      chuY: alg[0] || "",
      muc: alg.slice(1).map((item) => item.replace(/^\d+\s*[.:]\s*/, "").replace(/\/$/, "")),
    };
  }
  function buildSearch(kind) {
    let alf = jet[kind],
      state = { page: 1, name: "", rows: [], selected: -1 },
      touch = buildTouch3(),
      ali = false,
      flag = false,
      alk = () => {
        if (ali && afu.dazuo) {
          afu.dazuo.ve(kind, record2);
        }
      },
      panel = buildWindow4(al1.ui, {
        kind: "sceondPanel_btn",
        title: al3("#查询玩家"),
        w: w3,
        h: h3,
        className: "dz-search",
        onClose() {
          buildRow(state.page, []);
          intro.close();
          record.sound(false);
        },
      }),
      body = panel.body;
    body.append(buildImg("ui.friend.player.search.ui", 6, 2));
    body.append(buildText3(30, 8, "mr-c-white", al3("#玩家名字")));
    let input = buildInput(90, 8, 120, maxLength);
    body.append(input);
    body.append(
      a7q(
        getClaim2("smallButton", al3("#查询"), () => alw()),
        216,
        8,
      ),
    );
    body.append(buildText3(20, 30, "mr-c-white", al3("#查找结果")));
    body.append(
      buildText3(57, 54, "mr-c-white", al3("#名字")),
      buildText3(158, 54, "mr-c-white", al3("#等级")),
      buildText3(220, 54, "mr-c-white", al3("#门派")),
    );
    let listElement = a7q(getRoot2("div", "dz-list"), 9, 74, 266, 100);
    body.append(listElement);
    body.append(buildText3(alf.hintX, 180, alf.hintTone, al3(alf.hintKey)));
    body.append(
      a7q(
        buildIbtn({ skin: "previousButton" }, "", () => alx(-1)),
        186,
        180,
        19,
        18,
      ),
    );
    let countElement = a7q(getRoot2("div", "dz-count t-label mr-c-white", "0"), 206, 182, 25);
    body.append(countElement);
    body.append(
      a7q(
        buildIbtn({ skin: "nextButton" }, "", () => alx(1)),
        234,
        180,
        19,
        18,
      ),
    );
    let alq = a7q(
      getClaim2("secondButton", al3("#查看资料"), () => {
        let row = state.rows[state.selected];
        if (row) {
          emitLookOpen(row.id);
        }
      }),
      alf.lookX,
      212,
    );
    alq.disabled = true;
    body.append(alq);
    if (alf.intro) {
      body.append(
        buildCenterX(
          getClaim2("secondButton", al3("#双修简介"), () =>
            intro.visible ? intro.close() : intro.open(),
          ),
          212,
        ),
      );
    }
    let alr = RF(
      getClaim2("secondButton", al3(alf.okKey), () => {
        let row = state.rows[state.selected];
        if (row) {
          if (kind === 2) {
            record.send(1001, (writer) => writer.u8(2).u32(row.id));
          } else {
            record.requestPair(kind, row.id);
          }
        }
      }),
      alf.okInset,
      212,
    );
    alr.disabled = true;
    body.append(alr);
    let intro = buildIntro(panel.root, kind);
    intro.root.style.left = -w3 + "px";
    intro.root.style.top = VALUE_252 - 1 + alf.introY + "px";
    function alu() {
      if (ali) {
        ali = false;
        buildRow(state.page, []);
        flag = false;
        record.sound(false);
        afu.dazuo.dong(kind);
      }
    }
    function alv() {
      record.send(1000, (writer) => writer.u8(kind).i16(state.page).str(state.name));
    }
    function alw() {
      let text = input.value.trim();
      if (text === "") {
        buildAlert6(al1.ui, [al3("#请输入名字")], [{ label: al3("#确定"), run() {} }]);
        return;
      }
      state.name = text;
      state.page = 1;
      alv();
    }
    function alx(second) {
      if (second < 0 && state.page <= 1) {
        state.page = 1;
      } else {
        state.page += second;
      }
      if (state.name !== "") {
        alv();
      }
    }
    function buildSelected(selected) {
      state.selected = selected;
      for (let index = 0; index < listElement.children.length; index++) {
        listElement.children[index].classList.toggle("is-selected", index === selected);
      }
      alk();
    }
    function buildRow(page, rows) {
      state.rows = rows;
      state.selected = -1;
      listElement.replaceChildren();
      rows.forEach((row, index) => {
        let root = getRoot2("div", "dz-row t-label");
        root.style.height = VALUE_2010 + "px";
        root.append(
          getRoot2("span", "dz-col dz-col-name mr-c-blue", row.name),
          getRoot2("span", "dz-col dz-col-level mr-c-white", String(row.level)),
          getRoot2("span", "dz-col dz-col-party mr-c-white", getTextContent17(row.party)),
        );
        root.addEventListener("click", () => buildSelected(index));
        listElement.append(root);
      });
      alr.disabled = rows.length === 0;
      alq.disabled = rows.length === 0;
      if (rows.length > 0) {
        buildSelected(0);
      }
      countElement.textContent = String(page);
      alk();
    }
    let record2 = {
      kind: kind,
      tieuDe: al3("#查询玩家"),
      nhan: {
        ten: al3("#玩家名字"),
        goiY: al3(alf.hintKey),
        tra: al3("#查询"),
        cot: [al3("#名字"), al3("#等级"), al3("#门派")],
        xem: al3("#查看资料"),
        gt: alf.intro ? al3("#双修简介") : "",
        batDau: al3(alf.okKey),
      },
      gioiThieu: al7(kind),
      coNutGT: alf.intro,
      get gtMo() {
        return flag;
      },
      get ten() {
        return state.name;
      },
      get rows() {
        return state.rows;
      },
      get selected() {
        return state.selected;
      },
      get page() {
        return state.page;
      },
      tim(alB) {
        input.value = alB;
        alw();
      },
      lat: (second) => alx(second),
      chon: (selected) => buildSelected(selected),
      xem: () => alq.click(),
      batDau: () => alr.click(),
      doiGT() {
        flag = !flag;
        alk();
      },
      dong: () => alu(),
    };
    return {
      panel: panel,
      state: state,
      get visible() {
        return ali || panel.visible;
      },
      open() {
        if (touch && afu.dazuo) {
          ali = true;
          flag = !alf.intro;
          afu.dazuo.mo(kind, record2);
          record.sound(true);
          if (state.name !== "") {
            alv();
          }
          return;
        }
        panel.open();
        record.sound(true);
        if (!alf.intro) {
          intro.open();
        }
        if (state.name !== "") {
          alv();
        }
      },
      close: () => (ali ? alu() : panel.close()),
      toggle() {
        if (ali) {
          let root = afu.dazuo.goc(kind);
          if (root && buildMwBack(root)) {
            ajU(root);
          } else {
            alu();
          }
          return;
        }
        if (panel.visible && buildMwBack(panel.root)) {
          ajU(panel.root);
        } else {
          if (panel.visible) {
            panel.close();
          } else {
            this.open();
          }
        }
      },
      onList(page, rows) {
        if (!(page === 1 && rows.length === 0)) {
          if (rows.length === 0) {
            state.page = Math.max(page - 1, 1);
            return;
          }
          state.page = page;
          buildRow(page, rows);
        }
      },
      intro: intro,
    };
  }
  function buildAsk(ale) {
    let alf = ale === 1,
      alg = null,
      panel = buildWindow4(al1.ui, {
        kind: "sceondPanel_btn",
        title: alf ? al3("#双修打坐") : "",
        w: 258,
        h: 205,
        className: "dz-ask",
        onClose() {
          veil.classList.add("hidden");
          if (alg) {
            let id = alg.id;
            alg = null;
            record.send(1002, (writer) => writer.u8(ale).u32(id).u8(0));
          }
        },
      }),
      veil = getVeil(al1.ui, panel.root),
      body = panel.body;
    body.append(buildImg("ui.shuangxiu.ui", 6, 2));
    let headElement = a7q(getRoot2("div", "dz-head"), 15, 11, 40, 40);
    body.append(headElement);
    body.append(buildText3(62, 14, "mr-c-white", al3(alf ? "ShuangXiuPanel#昵称：" : "#昵称：")));
    let text = buildText3(96, 14, "mr-c-blue"),
      text2 = buildText3(210, 14, "mr-c-white");
    body.append(text, text2);
    let text3 = buildText3(
      62,
      32,
      "mr-c-white",
      al3(alf ? "ShuangXiuPanel#帮派和门派" : "LiaoshangPanel#帮派门派"),
    );
    text3.classList.add("dz-pre");
    let text4 = buildText3(96, 32, "mr-c-white"),
      text5 = buildText3(210, 32, "mr-c-white");
    body.append(text3, text4, text5);
    let rich = buildRich3(14, 63, 235, LABELS28.white, { h: 80, wrap: !alf });
    body.append(rich.node);
    body.append(
      a7q(
        getClaim2("secondButton", al3("#查看资料"), () => {
          if (alg) {
            emitLookOpen(alg.id);
          }
        }),
        20,
        150,
      ),
    );
    body.append(
      buildCenterX(
        getClaim2("secondButton", al3("#同意"), () => {
          if (alg) {
            let id = alg.id;
            alg = null;
            record.send(1002, (writer) => writer.u8(ale).u32(id).u8(1));
          }
          panel.close();
        }),
        150,
      ),
    );
    body.append(
      RF(
        getClaim2("secondButton", al3("#取消"), () => panel.close()),
        20,
        150,
      ),
    );
    return {
      panel: panel,
      get current() {
        return alg;
      },
      show(alr) {
        panel.close();
        alg = alr;
        headElement.replaceChildren(buildArt2("dz-head-img", alr.head, true));
        text.textContent = alr.name;
        text2.textContent = "[" + alr.level + "]";
        text4.textContent = alr.guild;
        text5.textContent = getTextContent17(alr.party);
        if (alf) {
          rich.set(al3("ShuangXiuPanel#该玩家希望与您开始打坐双修"), [
            LABELS28.orange,
            LABELS28.green,
          ]);
        } else {
          rich.set(
            "<textformat leading='4'><font color='$0'>$1" +
              al3("LiaoshangPanel#希望为您治疗您的经脉重伤状态") +
              "</font></textformat>",
            [LABELS28.orange, alr.name],
          );
        }
        let als = (alu) => () => {
          if (alg) {
            let id = alg.id;
            alg = null;
            record.send(1002, (writer) =>
              writer
                .u8(ale)
                .u32(id)
                .u8(alu ? 1 : 0),
            );
          }
        };
        if (!(
          aft.mo &&
          aft.mo({
            loai: alf ? "song-tu" : "tri-lieu",
            tieuDe: alf ? al3("#双修打坐") : "Trị liệu",
            ten: alr.name,
            dong: [
              ["Tên", alr.name],
              ["Cấp", String(alr.level)],
              ["Bang", alr.guild],
              ["Môn phái", text5.textContent],
            ],
            loi: rich.node.textContent,
            loiDoan: [...rich.node.childNodes].map((childNode) =>
              childNode.nodeName === "BR"
                ? ["\x0a", false]
                : [childNode.textContent, childNode.classList.contains(LABELS28.green)],
            ),
            dongY: al3("#同意"),
            huy: al3("#取消"),
            xem: al3("#查看资料"),
            onDongY: als(true),
            onHuy: als(false),
            onXem: () => alg && emitLookOpen(alg.id),
          })
        )) {
          panel.open();
          veil.classList.remove("hidden");
          ak7(panel.root);
        }
      },
      drop() {
        alg = null;
        a7C(panel.root, true);
        veil.classList.add("hidden");
      },
      veil: veil,
    };
  }
  let search = { 1: buildSearch(1), 2: buildSearch(2) },
    ask = { 1: buildAsk(1), 2: buildAsk(2) },
    set = new Set(),
    ald = () => ask[1].panel.visible || ask[2].panel.visible;
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener(
      "keydown",
      (event) => {
        if (ald() && ajJ() === 0 && !Qet(event.target)) {
          event.stopImmediatePropagation();
        }
      },
      true,
    );
  }
  return {
    search: search,
    ask: ask,
    openInvite(record2) {
      if (record2.kind === 1) {
        ask[1].show(record2);
        return;
      }
      let parts = al3("#玩家希望为您治疗您的经脉重伤状态，您同意接受治疗吗？").split("\x5cn");
      parts[0] = record2.name + "\x20" + parts[0];
      let alert = buildAlert6(al1.ui, parts, [
        {
          label: al3("#同意治疗"),
          run: () => {
            set.delete(alert);
            ask[2].show(record2);
          },
        },
        {
          label: al3("#拒绝"),
          run: () => {
            set.delete(alert);
            record.send(1002, (writer) => writer.u8(2).u32(record2.id).u8(0));
          },
        },
      ]);
      set.add(alert);
    },
    closeAll() {
      for (let ale of set) {
        ale.close();
      }
      set.clear();
      search[1].close();
      search[2].close();
      ask[1].drop();
      ask[2].drop();
    },
  };
}
var EID10311 = "eid10311";
var EID10312 = "eid10312";
var EID10117 = "eid10117";
var VALUE_4006 = 400;
function HF(look) {
  for (let index = 0; index < look.length; index++) {
    let kind = look[index].kind;
    if (kind === 20 || kind === 21 || kind === 22) {
      return true;
    }
  }
  return false;
}
function UF(al1) {
  let { scene, game, bus } = al1,
    al5 = al1.avatars.acquire("effect", EID10311, 30),
    al6 = al1.avatars.acquire("effect", EID10312, 30),
    al7 = al1.avatars.acquire("effect", EID10117, 30),
    map = new Map(),
    al9 = 0,
    nowMs = 0,
    alb = null;
  function alc() {
    let alg = alb;
    alb = null;
    if (alg) {
      alg();
    }
  }
  function ald(char, second) {
    if (second.lifted) {
      second.lifted = false;
      if (char.path === null && !char.jumping) {
        char.py = char.ty * 25;
      }
    }
  }
  function ale(char, nowMs) {
    let ali = char.kind === kind5 && HF(char.look) ? l(char.look) : null,
      second = map.get(char.id);
    if (ali === null || ali.mode < VALUE_235) {
      if (second) {
        ald(char, second);
        map.delete(char.id);
      }
      return;
    }
    if (second && second.mode === ali.mode && second.partner === ali.partner) {
      return;
    }
    let alk = map.get(ali.partner),
      since = alk && alk.partner === char.id ? alk.since : nowMs;
    if (second) {
      ald(char, second);
    }
    map.set(char.id, { mode: ali.mode, partner: ali.partner, since: since, lifted: false });
  }
  bus.on("entity:look", ({ id }) => {
    let char = scene.chars.get(id);
    if (char) {
      ale(char, game.nowMs);
    }
  });
  bus.on("scene:loading", ({ progress }) => {
    if (progress < 0.1) {
      map.clear();
      nowMs = 0;
    }
  });
  scene.hooks.update.push(function (nowMs) {
    if (nowMs >= al9) {
      al9 = nowMs + VALUE_4006;
      let list = scene.list;
      for (let index = 0; index < list.length; index++) {
        let char = list[index];
        if (char.kind === kind5 && (map.has(char.id) || HF(char.look))) {
          ale(char, nowMs);
        }
      }
    }
    if (map.size !== 0) {
      for (let [first, second] of map) {
        let char = scene.chars.get(first);
        if (char) {
          ald(char, second);
        } else {
          map.delete(first);
        }
      }
    }
  });
  scene.hooks.drawGround.push(function (alg, alh) {
    if (map.size !== 0) {
      for (let [first, second] of map) {
        if (second.mode !== VALUE_235) {
          continue;
        }
        let char = scene.chars.get(first),
          char2 = scene.chars.get(second.partner);
        if (!(
          !char ||
          !char2 ||
          !char.sitting ||
          char.sitBroken ||
          char.dead ||
          char.path !== null ||
          char.jumping
        )) {
          char.py = char.ty * 25 + n(alh - second.since);
          second.lifted = true;
        }
      }
    }
  });
  function alf(alg, alh, ali, alj, since, all) {
    let alm = alh.status("stand");
    if (!alm) {
      return;
    }
    let aln = alh.frame(
      "stand",
      0,
      Math.floor((alj - since) / Math.max(alm.time, 16)) % Math.max(alm.frames, 1),
    );
    if (aln && aln.tex) {
      alg.draw(
        aln.tex,
        aln.sx,
        aln.sy,
        aln.w,
        aln.h,
        Math.round(ali.px) - aln.tx,
        Math.round(ali.py) - Math.round(ali.lift || 0) - aln.ty,
        aln.w,
        aln.h,
        all,
        false,
        0,
        16777215,
      );
    }
  }
  if (Array.isArray(scene.hooks.drawChar)) {
    scene.hooks.drawChar.push(function (alg, alh, ali, alj) {
      if (map.size === 0 || ali.dead) {
        return;
      }
      let alk = map.get(ali.id);
      if (alk && (alk.mode === VALUE_340 || alk.mode === VALUE_417)) {
        alf(
          alg,
          alk.mode === VALUE_340 ? al5 : al6,
          ali,
          alh,
          alk.since,
          ali.alpha * (alj ? 0.5 : 1),
        );
      }
    });
  }
  scene.hooks.drawOver.push(function (alg, alh) {
    if (nowMs > 0) {
      let main = scene.main,
        alj = al7.status("stand"),
        alk = alj ? Math.floor((alh - nowMs) / Math.max(alj.time, 16)) : 0;
      if (!main || (alj ? alk >= alj.frames : alh - nowMs > 3000)) {
        nowMs = 0;
        alc();
      } else {
        if (alj) {
          let all = al7.frame("stand", 0, alk);
          if (all && all.tex) {
            alg.draw(
              all.tex,
              all.sx,
              all.sy,
              all.w,
              all.h,
              Math.round(main.px) - all.tx,
              Math.round(main.py) - all.ty,
              all.w,
              all.h,
              1,
              false,
              0,
              16777215,
            );
          }
        }
      }
    }
  });
  return {
    charge(alg) {
      nowMs = game.nowMs || 1;
      alb = typeof alg == "function" ? alg : null;
      if (alb) {
        let alh = alb;
        setTimeout(() => {
          if (alb === alh) {
            alc();
          }
        }, 4000);
      }
    },
    modeOf(alg) {
      let alh = map.get(alg);
      return alh ? alh.mode : 0;
    },
    tracked: map,
  };
}
export { UF, buildIntro };
