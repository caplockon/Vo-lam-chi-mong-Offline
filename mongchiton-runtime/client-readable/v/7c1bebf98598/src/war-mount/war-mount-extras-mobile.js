import {
  A as getWin,
  F as buildNut,
  ba as getHead,
  p as i,
  q as k,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { a as life3, b as buildRb, d as o, e as p } from "./war-mount-announcements.js";
import { E as r, F as s, g as getTextContent } from "./war-mount-window.js";
import { q as getSrc } from "../ui-kit/drawer-controls.js";
import "../ui-kit/text-format.js";
import { b as v, c as w, d as x } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_4 = 4,
  life = 4500,
  life2 = 6000,
  VALUE_12 = 12,
  VALUE_6 = 6;
function et(y) {
  y.addStyle("css/lien-tram.css");
  y.addStyle("css/m/tro-chien-phu.css");
  y.bus.on("trochien:m-report", (payload) => {
    if (!payload.out) {
      payload.out = getOut(payload.env);
    }
  });
  y.bus.on("trochien:m-hud", (payload) => {
    if (!payload.out) {
      payload.out = getOut2(payload.env);
    }
  });
}
var b = i,
  c = (vao, C, modeName) => {
    let J = b("div", C, modeName);
    vao.append(J);
    return J;
  };
function getOut(env) {
  let win = getWin({
      tieuDe: "Chiến Báo",
      x: 210,
      y: 25,
      w: 860,
      h: 665,
      tieuDeW: 300,
      ten: "mcb",
    }),
    vao = k(b("div", "mk-abs mcb-nd"), { x: 234, y: 90, w: 812, h: 560 });
  win.el.append(vao);
  let map = new Map(),
    Z = false;
  function a0(itemID, head) {
    let a7 = v();
    if (a7) {
      if (!Z && typeof a7.onChange == "function") {
        Z = true;
        a7.onChange((a8) => {
          if (a8 === "defs") {
            for (let [item, second] of map) {
              let ab = env.itemDef(item);
              if (ab) {
                map.delete(item);
                second.forEach((item) => item.datDo({ ...item.du, hinh: getSrc(ab.icon) }));
              }
            }
          }
        });
      }
      map.set(itemID, [...(map.get(itemID) || []), head]);
      w([itemID], a7);
    }
  }
  function a1(x, y) {
    buildNut({
      chu: "ĐÓNG",
      kieu: "nho",
      x: x,
      y: y,
      w: 140,
      h: 40,
      onBam: () => record.close(),
      vao: vao,
    });
  }
  function buildAbs(index, modeName, second, third, a9) {
    let vao2 = k(b("div", "mk-abs mcb-o" + (a9 ? " is-nguy" : "")), {
      x: (index % 2) * 412,
      y: 60 + Math.floor(index / 2) * 56,
      w: 400,
      h: 50,
    });
    c(vao2, "mcb-o-nhan", modeName);
    let ab = (Array.isArray(third) ? third : third ? [third] : []).filter(Boolean);
    if (ab.length) {
      c(vao2, "mcb-o-phu", ab[0]);
    }
    c(vao2, "mcb-o-so" + (second ? (a9 ? " is-nguy" : "") : " is-khong"), r(second));
    if (ab.length > 1) {
      vao2.classList.add("mcb-o-2");
      c(vao2, "mcb-o-phu mcb-o-phu2", ab[1]);
    }
    vao.append(vao2);
  }
  function buildTrong(a5) {
    map.clear();
    vao.replaceChildren();
    if (!a5 || !a5.hasReport) {
      let trongElement = k(b("div", "mcb-trong", "Chưa có Chiến Báo nào."), {
          x: 0,
          y: 210,
          w: 812,
        }),
        trongPhuElement = k(
          b("div", "mcb-trong-phu", "Khởi hành Trợ Chiến rồi quay lại xem nhé."),
          { x: 0, y: 260, w: 812 },
        );
      vao.append(trongElement, trongPhuElement);
      a1(336, 516);
      return;
    }
    let vao2 = k(b("div", "mk-abs mcb-dau"), { x: 0, y: 0, w: 812, h: 50 });
    c(vao2, "mcb-dau-ten", a5.modeName || getTextContent(a5.mode));
    let list = [];
    if (a5.startText) {
      list.push("bắt đầu " + a5.startText);
    }
    if (a5.durationSec > 0) {
      list.push(s(a5.durationSec));
    }
    c(vao2, "mcb-dau-phu", list.length ? "·\x20" + list.join(" · ") : "");
    if (a5.isNew) {
      c(vao2, "mcb-dau-moi", "VỪA XONG");
    }
    vao.append(vao2);
    let list2 = [];
    if (a5.assists > 0) {
      list2.push("hỗ trợ " + r(a5.assists));
    }
    if (a5.bestStreak >= 2) {
      list2.push("liên trảm " + a5.bestStreak);
    }
    [
      ["Kinh nghiệm", a5.exp, ""],
      ["Đồng nhặt được", a5.copper, ""],
      ["Quái đã hạ", a5.kills, a5.eliteKills > 0 ? "tinh anh " + r(a5.eliteKills) : ""],
      ["Boss · Sóc báu", a5.bossKills, ""],
      ["Hạ người chơi", a5.playerKills, list2.join(" · ")],
      ["Trọng thương", a5.deaths, o(a5)],
      ["Lượt hoàn thành", a5.runs, ""],
      ["Đồng bán đồ", a5.soldCopper, a5.soldItems > 0 ? "đã bán " + r(a5.soldItems) + " món" : ""],
    ].forEach(([modeName, second, third], index) =>
      buildAbs(index, modeName, second, third, index === 5 && second > 0),
    );
    let vao3 = k(b("div", "mk-abs mcb-kho"), { x: 0, y: 290, w: 812, h: 214 }),
      items = a5.items || [];
    c(vao3, "mcb-kho-ten", "Chiến lợi phẩm");
    c(
      vao3,
      "mcb-kho-dem",
      items.length > VALUE_12
        ? "Hiện " + VALUE_12 + "/" + items.length + " món"
        : items.length + " món",
    );
    if (items.length === 0) {
      c(vao3, "mcb-kho-trong", "Không nhặt được vật phẩm nào.");
    }
    items.slice(0, VALUE_12).forEach((item, index) => {
      let x2 = 16 + (index % VALUE_6) * 130,
        y = 44 + Math.floor(index / VALUE_6) * 82,
        ah = env.itemDef(item.itemID),
        record = {
          hinh: ah ? getSrc(ah.icon) : "",
          so: item.count,
          pc: p(item.quality),
          nhan: item.name,
        },
        head = getHead({ x: x2 + 35, y: y, ...record, vao: vao3 });
      head.du = record;
      if (!ah && item.itemID > 0) {
        a0(item.itemID, head);
      }
      x(head.el, () => ({ id: item.itemID, count: item.count, quality: item.quality }));
      let ak = k(
        b("div", "mk-abs mcb-ten mcb-q" + Math.max(0, Math.min(6, item.quality)), item.name),
        { x: x2, y: y + 62, w: 130, h: 20 },
      );
      vao3.append(ak);
    });
    vao.append(vao3);
    vao.append(
      k(b("div", "mk-abs mcb-ly-do", "Dừng vì: " + (a5.stopReason || "")), {
        x: 8,
        y: 516,
        w: 640,
        h: 40,
      }),
    );
    a1(672, 516);
  }
  let record = {
    root: win.el,
    get visible() {
      return win.mo;
    },
    show(a5) {
      buildTrong(a5);
      win.hien();
    },
    close() {
      win.dong();
    },
  };
  return record;
}
function getOut2(env) {
  let frame = buildFrame({ ten: "mtn", full: true, z: 30 });
  frame.dataset.stack = "none";
  let vao = b("div", "mtn-thanh hidden");
  c(vao, "mtn-huy");
  let vao2 = c(vao, "mtn-dong"),
    tenElement = c(vao2, "mtn-ten", "Trợ Chiến"),
    demElement = c(vao2, "mtn-dem"),
    freeElement = c(vao2, "mtn-free hidden", "MIỄN PHÍ"),
    chuElement = c(vao2, "mtn-chu"),
    nut = buildNut({
      chu: "Dừng",
      kieu: "nho",
      x: 0,
      y: 0,
      w: 120,
      h: 68,
      onBam: () => env.stop(),
      vao: vao,
    });
  nut.classList.add("mtn-dung");
  nut.style.position = "";
  nut.addEventListener("click", (event) => event.stopPropagation());
  vao.addEventListener("click", () => env.open());
  frame.append(vao);
  let lopElement = b("div", "mtn-lop");
  frame.append(lopElement);
  let list = [],
    timer = 0,
    now = 0;
  function a8() {
    let now2 = performance.now(),
      ac = Math.min(100, now2 - now);
    now = now2;
    for (let ad = list.length - 1; ad >= 0; ad--) {
      let ae = list[ad];
      if (!ae.hover) {
        ae.life -= ac;
      }
      if (ae.life <= 0) {
        ae.node.remove();
        list.splice(ad, 1);
      }
    }
    if (list.length === 0) {
      clearInterval(timer);
      timer = 0;
    }
  }
  function a9(node, life, key = "") {
    let record = { node: node, life: life, hover: false, key: key };
    node.addEventListener("pointerenter", () => {
      record.hover = true;
    });
    node.addEventListener("pointerleave", () => {
      record.hover = false;
    });
    node.addEventListener("click", () => {
      record.life = 0;
      a8();
    });
    let index = key ? list.findIndex((item) => item.key === key) : -1;
    for (
      index >= 0
        ? (list[index].node.replaceWith(node), (list[index] = record))
        : (lopElement.prepend(node), list.unshift(record));
      list.length > VALUE_4;
    ) {
      list.pop().node.remove();
    }
    if (!timer) {
      now = performance.now();
      timer = setInterval(a8, 100);
    }
  }
  function buildTb(ab, modeName, ad, modeName2, modeName3, ag) {
    let vao = b("div", "mtn-tb " + ab);
    if (ag) {
      let head = getHead({ ...ag });
      head.el.classList.add("mtn-tb-o");
      head.el.style.position = "";
      vao.append(head.el);
    }
    let vao2 = c(vao, "mtn-tb-cot");
    if (modeName) {
      c(vao2, "mtn-tb-ten mtn-t-" + ad, modeName);
    }
    c(vao2, "mtn-tb-chu", modeName2);
    if (modeName3) {
      c(vao2, "mtn-tb-phu", modeName3);
    }
    return vao;
  }
  return {
    update(ab, ac) {
      vao.classList.toggle("hidden", !ab.isRunning);
      if (!ab.isRunning) {
        return;
      }
      tenElement.textContent = getTextContent(ab.mode);
      chuElement.textContent = ab.statusText;
      let runsPlanned = Math.max(ab.runsPlanned, ab.runsDone);
      demElement.textContent = runsPlanned > 0 ? ab.runsDone + "/" + runsPlanned : "";
      freeElement.classList.toggle("hidden", !ac);
    },
    treasure(record) {
      let ac = env.itemDef(record.itemID),
        joined = [
          record.source ? "từ " + record.source : "",
          record.mapName ? "tại " + record.mapName : "",
        ]
          .filter(Boolean)
          .join("\x20"),
        node = buildTb(
          "is-quy",
          "BẢO VẬT HIỆN THẾ!",
          "vang",
          record.name + "\x20x" + Math.max(1, record.count),
          joined ? joined.charAt(0).toUpperCase() + joined.slice(1) : "",
          { hinh: ac ? getSrc(ac.icon) : "", pc: p(record.quality), nhan: record.name },
        );
      node
        .querySelector(".mtn-tb-chu")
        .classList.add("mcb-q" + Math.max(0, Math.min(6, record.quality)));
      a9(node, life2);
    },
    alert(ab) {
      let name = ab.name || "Kẻ lạ mặt",
        modeName = "BỊ TẤN CÔNG!",
        ae = "do",
        modeName2 = name + " đang tấn công hiệp sĩ" + (ab.mapName ? " tại " + ab.mapName : "");
      if (ab.type === 2) {
        modeName = "TRỌNG THƯƠNG";
        ae = "cam";
        modeName2 =
          name +
          " đã hạ hiệp sĩ" +
          (ab.count > 0 ? " (lần thứ " + ab.count + ")" : "") +
          ". Đã ghi vào Sổ Ân Oán.";
      } else {
        if (ab.type === 3) {
          modeName = "BÁO THÙ THÀNH CÔNG!";
          ae = "vang";
          modeName2 = "Đã hạ " + name + (ab.count > 0 ? " (lần báo thù thứ " + ab.count + ")" : "");
        }
      }
      a9(buildTb("is-an-oan-" + ab.type, modeName, ae, modeName2), life);
    },
    streak(record) {
      let node = buildRb(record);
      node.classList.add("is-chuoi-" + record.type);
      a9(node, life3, record.type === 1 ? "chuoi" : "");
    },
    text(modeName, modeName2) {
      a9(buildTb("is-chu", modeName, "vang", modeName2), life);
    },
  };
}
export { et as dung };
