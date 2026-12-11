import {
  E as d,
  F as e,
  H as LABELS,
  I as buildText,
  g as getTextContent,
} from "./war-mount-window.js";
import {
  c as getRoot,
  d as m,
  i as getWoundFrame,
  k as getClaim2,
  l as buildIbtn,
  p as s,
  q as getSrc,
} from "../ui-kit/drawer-controls.js";
import { b as v, c as w, d as B } from "../ui-kit/item-tooltip-bindings.js";
import { i as C } from "../ui-kit/window-placement.js";
import { C as D, s as LABELS2, t as getSrc2 } from "../ui-kit/art-cache.js";
var life = 5100,
  T = (className, textContent) => {
    let element = document.createElement("div");
    element.className = className;
    if (textContent !== undefined) {
      element.textContent = textContent;
    }
    return element;
  };
function buildRb(record) {
  let name = record.name || "Kẻ lạ mặt",
    textContent = "LIÊN TRẢM",
    textContent2,
    streak = record.streak,
    a3;
  if (record.type === 2) {
    textContent = "CHẶN ĐỨNG LIÊN TRẢM!";
    textContent2 = "Đã chặn đứng chuỗi " + record.streak + " người của " + name + ".";
    a3 = "l1";
  } else {
    if (record.type === 3) {
      textContent = "CHUỖI LIÊN TRẢM BỊ CHẶN";
      textContent2 =
        name +
        " đã chặn đứng chuỗi " +
        record.streak +
        " người của hiệp sĩ" +
        (record.best > 0 ? " · kỷ lục " + record.best : "") +
        ".";
      a3 = "bi";
    } else {
      if (record.streak < 2) {
        textContent = "HẠ GỤC!";
        streak = 0;
      }
      textContent2 =
        "Đã hạ " +
        name +
        " · tuần này " +
        record.weekKills +
        " người" +
        (record.best > record.streak ? " · kỷ lục " + record.best : "");
      a3 =
        record.streak < 10 ? "l1" : record.streak < 100 ? "l2" : record.streak < 1000 ? "l3" : "l4";
    }
  }
  let a4 = streak > 0 ? String(streak) : "",
    a5 = T("lt " + a3 + (a4.length >= 7 ? " lt-n7" : a4.length >= 5 ? " lt-n5" : "")),
    rbElement = T("lt-rb");
  rbElement.append(T("lt-sh"));
  a5.append(rbElement, T("lt-fl"));
  if (a4) {
    let noElement = T("lt-no");
    for (let a9 of a4) {
      let image = document.createElement("img");
      image.alt = "";
      image.draggable = false;
      image.src = getSrc2(LABELS2.UI, "ui.combo.no." + a9);
      noElement.append(image);
    }
    a5.append(noElement);
  }
  let txElement = T("lt-tx");
  txElement.append(T("lt-ti", textContent), T("lt-ms", textContent2));
  a5.append(txElement);
  return a5;
}
var w2 = 480,
  head = 392,
  head2 = 25,
  nameX = 22,
  y = 39,
  head3 = 26,
  VALUE_71 = 71,
  head4 = 34,
  VALUE_8 = 8,
  VALUE_4 = 4,
  w3 = (w2 - nameX * 2 - VALUE_8) / 2,
  y2 = 224,
  head5 = 125,
  VALUE_6 = 6,
  VALUE_12 = 12,
  VALUE_36 = 36,
  head6 = 48,
  y3 = 356,
  w4 = 92,
  head7 = 26;
function buildQ0(quality) {
  return (
    ["tc-q0", "tc-q0", "tc-q2", "tc-q3", "tc-q4", "tc-q5", "tc-q6"][
      Math.max(0, Math.min(6, quality))
    ] || "tc-q0"
  );
}
function Lt(G) {
  let list = [];
  if (G.repairs > 0) {
    list.push("tự sửa " + d(G.repairs) + " lần · " + d(G.repairCost) + " đồng");
  }
  if (G.repairPoor > 0) {
    list.push("thiếu đồng sửa " + d(G.repairPoor) + " lần");
  }
  return list;
}
var xt = (name) => [...name].reduce((total, I) => total + (I === "." ? 5 : 10), 0);
function kt(quality) {
  return { 2: "Lục", 3: "Lam", 4: "Tím", 5: "Cam", 6: "Đỏ" }[quality] || "Trắng";
}
function buildReport(H, M) {
  let root = getRoot("div", "tc-report hidden");
  root.style.width = w2 + "px";
  root.style.height = head + "px";
  let tip = m(getRoot("div", "tc-window-head"), 0, 0, w2, head2);
  D(tip, "sceond_title", { mode: "slice" });
  let root2 = getRoot("div", "t-title tc-window-title", "CHIẾN BÁO");
  root2.style.top = "4px";
  tip.appendChild(root2);
  let tip2 = m(getRoot("div", "tc-window-body"), 0, head2 - 1, w2, head - head2 + 1);
  D(tip2, "second_canvas", { mode: "slice" });
  let reportContentElement = m(getRoot("div", "tc-report-content"), 0, 0, w2, head),
    a5 = m(
      buildIbtn({ skin: "closeButton" }, "Đóng", () => record.close()),
      w2 - 19 - 3,
      3,
      19,
      18,
    );
  a5.classList.add("tc-close");
  let claim2 = getClaim2("secondButton", "ĐÓNG", () => record.close());
  claim2.classList.add("tc-fs-14", "t-bold");
  root.append(tip2, tip, reportContentElement, a5, claim2);
  H.appendChild(root);
  function buildDanger(index, name, second, third, ah) {
    let woundFrame = getWoundFrame(
      "backGroud",
      nameX + (index % 2) * (w3 + VALUE_8),
      VALUE_71 + Math.floor(index / 2) * (head4 + VALUE_4),
      w3,
      head4,
    );
    woundFrame.classList.toggle("is-danger", ah);
    let aj = (Array.isArray(third) ? third : third ? [third] : []).filter(Boolean),
      ak = aj.length > 1;
    woundFrame.appendChild(
      buildText(name, 12, LABELS.PAPER_DIM, false, { x: 34, y: ak ? -1 : aj.length ? 0 : 9 }),
    );
    let name2 = d(second);
    if (Array.isArray(third)) {
      let w = w3 - 34 - xt(name2) - 14;
      aj.forEach((name, index) => {
        let text = buildText(name, 10, LABELS.GOLD, false, {
          x: 34,
          y: ak ? 11 + index * 10 : 16,
          w: w,
        });
        text.classList.add("tc-clip");
        woundFrame.appendChild(text);
      });
    } else {
      if (aj.length) {
        woundFrame.appendChild(buildText(aj[0], 10, LABELS.GOLD, false, { x: 34, y: 16 }));
      }
    }
    let flag = !second;
    woundFrame.appendChild(
      buildText(name2, 18, ah ? LABELS.DANGER : flag ? "tc-c-zero" : LABELS.GOLD_LIGHT, true, {
        x: w3 - 150,
        y: 6,
        w: 140,
        align: "right",
      }),
    );
    reportContentElement.appendChild(woundFrame);
  }
  let map = new Map(),
    a9 = false;
  function aa(itemID, root) {
    let af = v();
    if (af) {
      if (!a9 && typeof af.onChange == "function") {
        a9 = true;
        af.onChange((ag) => {
          if (ag === "defs") {
            for (let [item, second] of map) {
              let aj = M.itemDef(item);
              if (aj) {
                map.delete(item);
                for (let ak of second) {
                  ak.src = getSrc(aj.icon);
                  ak.classList.remove("hidden");
                }
              }
            }
          }
        });
      }
      map.set(itemID, [...(map.get(itemID) || []), root]);
      w([itemID], af);
    }
  }
  function buildStamp(ad) {
    map.clear();
    reportContentElement.replaceChildren();
    if (!ad || !ad.hasReport) {
      reportContentElement.append(
        buildText("Chưa có Chiến Báo nào.", 18, LABELS.GOLD_LIGHT, true, {
          x: 0,
          y: 160,
          w: w2,
          align: "center",
        }),
        buildText("Khởi hành Trợ Chiến rồi quay lại xem nhé.", 13, LABELS.PAPER, false, {
          x: 0,
          y: 186,
          w: w2,
          align: "center",
        }),
      );
      m(claim2, (w2 - w4) / 2, y3, w4, head7);
      return;
    }
    let woundFrame = getWoundFrame("backGroud", nameX, y, w2 - nameX * 2, head3),
      text = buildText(ad.modeName || getTextContent(ad.mode), 14, LABELS.GOLD_LIGHT, true, {
        x: 11,
        y: 4,
      }),
      list = [];
    if (ad.startText) {
      list.push("bắt đầu " + ad.startText);
    }
    if (ad.durationSec > 0) {
      list.push(e(ad.durationSec));
    }
    let text2 = buildText(list.length ? "·\x20" + list.join(" · ") : "", 12, LABELS.PAPER, false, {
      x: 140,
      y: 6,
    });
    woundFrame.append(text, text2);
    if (ad.isNew) {
      let text = buildText("VỪA XONG", 10, LABELS.PAPER, true, { x: w2 - nameX * 2 - 76, y: 5 });
      text.classList.add("tc-stamp");
      woundFrame.appendChild(text);
    }
    reportContentElement.appendChild(woundFrame);
    let list2 = [];
    if (ad.assists > 0) {
      list2.push("hỗ trợ " + d(ad.assists));
    }
    if (ad.bestStreak >= 2) {
      list2.push("liên trảm " + ad.bestStreak);
    }
    [
      ["Kinh nghiệm", ad.exp, ""],
      ["Đồng nhặt được", ad.copper, ""],
      ["Quái đã hạ", ad.kills, ad.eliteKills > 0 ? "tinh anh " + d(ad.eliteKills) : ""],
      ["Boss · Sóc báu", ad.bossKills, ""],
      ["Hạ người chơi", ad.playerKills, list2.join(" · ")],
      ["Trọng thương", ad.deaths, Lt(ad)],
      ["Lượt hoàn thành", ad.runs, ""],
      ["Đồng bán đồ", ad.soldCopper, ad.soldItems > 0 ? "đã bán " + d(ad.soldItems) + " món" : ""],
    ].forEach(([name, second, third], index) =>
      buildDanger(index, name, second, third, index === 5 && second > 0),
    );
    let woundFrame2 = getWoundFrame("box", nameX, y2, w2 - nameX * 2, head5);
    woundFrame2.appendChild(
      buildText("Chiến lợi phẩm", 12, LABELS.GOLD_LIGHT, true, { x: 20, y: 4 }),
    );
    let items = ad.items || [];
    woundFrame2.appendChild(
      buildText(
        items.length > VALUE_12
          ? "Hiện " + VALUE_12 + "/" + items.length + " món"
          : items.length + " món",
        11,
        LABELS.PAPER_DIM,
        false,
        { x: w2 - nameX * 2 - 120, y: 5, w: 100, align: "right" },
      ),
    );
    if (items.length === 0) {
      woundFrame2.appendChild(
        buildText("Không nhặt được vật phẩm nào.", 12, LABELS.PAPER_DIM, false, {
          x: 0,
          y: 60,
          w: w2 - nameX * 2,
          align: "center",
        }),
      );
    }
    let w = Math.floor((w2 - nameX * 2 - 8) / VALUE_6);
    items.slice(0, VALUE_12).forEach((item, index) => {
      let lootElement = m(
          getRoot("div", "tc-loot"),
          4 + (index % VALUE_6) * w,
          24 + Math.floor(index / VALUE_6) * head6,
          w,
          head6,
        ),
        node = m(getRoot("div", "mr-slot tc-loot-slot"), Math.round((w - 39) / 2), 0),
        ar = M.itemDef(item.itemID),
        src = ar ? getSrc(ar.icon) : "",
        root = getRoot("img", "mr-slot-icon" + (src ? "" : " hidden"));
      root.alt = "";
      if (src) {
        root.src = src;
      } else {
        if (item.itemID > 0) {
          aa(item.itemID, root);
        }
      }
      node.appendChild(root);
      if (item.count > 1) {
        node.appendChild(getRoot("div", "tc-loot-count tc-fs-10 t-bold", String(item.count)));
      }
      B(node, () => ({ id: item.itemID, count: item.count, quality: item.quality }));
      let text = buildText(item.name, 10, buildQ0(item.quality), item.quality >= 4, {
        x: 0,
        y: VALUE_36 + 2,
        w: w,
        align: "center",
      });
      text.classList.add("tc-nowrap");
      lootElement.append(node, text);
      woundFrame2.appendChild(lootElement);
    });
    reportContentElement.appendChild(woundFrame2);
    reportContentElement.appendChild(
      buildText("Dừng vì: " + (ad.stopReason || ""), 12, LABELS.PAPER_DIM, false, {
        x: nameX + 11,
        y: y3 + 5,
        w: w2 - nameX * 2 - w4 - 20,
      }),
    );
    m(claim2, w2 - nameX - w4, y3, w4, head7);
  }
  let record = {
    root: root,
    get visible() {
      return !root.classList.contains("hidden");
    },
    show(ad) {
      buildStamp(ad);
      s(root, false);
      C(root);
    },
    close() {
      s(root, true);
    },
  };
  return record;
}
export { life as a, buildRb as b, buildQ0 as c, Lt as d, kt as e, buildReport as f };
