var NUMBERS = [9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 36],
  set = new Set(["left", "center", "right"]),
  LABELS = { lt: "<", gt: ">", amp: "&", quot: "\x22", apos: "\x27", nbsp: "\u00a0" };
function d(e) {
  return e.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (f, i) => {
    let lowerCase = i.toLowerCase();
    if (lowerCase[0] === "#") {
      let int =
        lowerCase[1] === "x" ? parseInt(lowerCase.slice(2), 16) : parseInt(lowerCase.slice(1), 10);
      return Number.isFinite(int) && int > 0 && int <= 1114111 ? String.fromCodePoint(int) : "";
    }
    return Object.prototype.hasOwnProperty.call(LABELS, lowerCase) ? LABELS[lowerCase] : f;
  });
}
function h(e) {
  let record = {};
  for (let i of e.matchAll(/([a-zA-Z]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    record[i[1].toLowerCase()] = i[2] !== undefined ? i[2] : i[3];
  }
  return record;
}
function getSizeClass(e) {
  let f = NUMBERS[0];
  for (let i of NUMBERS) {
    if (i <= e) {
      f = i;
    }
  }
  return f;
}
function y(text) {
  let list = [],
    record = null,
    list2 = [
      {
        tag: "",
        style: {
          color: "",
          sizeClass: 0,
          sans: false,
          bold: false,
          italic: false,
          underline: false,
        },
      },
    ],
    v = () => list2[list2.length - 1].style,
    w = (lowerCase) => {
      record = { align: set.has(lowerCase) ? lowerCase : "left", runs: [] };
      list.push(record);
    },
    B = () => {
      record = null;
    },
    D = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)|</g,
    match;
  for (; (match = D.exec(String(text || ""))) !== null;) {
    if (match[4] !== undefined) {
      let text = d(match[4]);
      if (text === "") {
        continue;
      }
      if (!record) {
        w("left");
      }
      record.runs.push({ text: text, ...v() });
      continue;
    }
    if (match[2] === undefined) {
      continue;
    }
    let lowerCase = match[2].toLowerCase(),
      G = match[1] === "/";
    if (lowerCase === "p") {
      if (G) {
        B();
      } else {
        w(String(h(match[3]).align || "left").toLowerCase());
      }
      continue;
    }
    if (lowerCase === "br") {
      let lowerCase = record ? record.align : "left";
      if (!record) {
        w(lowerCase);
      }
      w(lowerCase);
      continue;
    }
    if (lowerCase !== "font" && lowerCase !== "b" && lowerCase !== "i" && lowerCase !== "u") {
      continue;
    }
    if (G) {
      for (let K = list2.length - 1; K > 0; K--) {
        if (list2[K].tag === lowerCase) {
          list2.length = K;
          break;
        }
      }
      continue;
    }
    let style = { ...v() };
    if (lowerCase === "b") {
      style.bold = true;
    } else {
      if (lowerCase === "i") {
        style.italic = true;
      } else {
        if (lowerCase === "u") {
          style.underline = true;
        } else {
          let L = h(match[3]);
          if (typeof L.color == "string" && /^#[0-9a-fA-F]{6}$/.test(L.color)) {
            style.color = L.color.toLowerCase();
          }
          if (typeof L.size == "string" && /^[0-9]{1,3}$/.test(L.size)) {
            style.sizeClass = getSizeClass(Number(L.size));
          }
          if (typeof L.face == "string") {
            style.sans = /^(arial|arialmt|_sans)$/i.test(L.face.trim());
          }
        }
      }
    }
    list2.push({ tag: lowerCase, style: style });
  }
  return list;
}
function buildLine(descText, text) {
  descText.textContent = "";
  for (let i of y(text)) {
    let element = document.createElement("div");
    element.className = "fh-line";
    if (i.align !== "left") {
      element.style.textAlign = i.align;
    }
    for (let run of i.runs) {
      let span = document.createElement("span"),
        list = [];
      if (run.sizeClass > 0) {
        list.push("t-" + run.sizeClass);
      }
      if (run.sans) {
        list.push("t-sans");
      }
      if (run.bold) {
        list.push("t-bold");
      }
      if (list.length > 0) {
        span.className = list.join("\x20");
      }
      if (run.color) {
        span.style.color = run.color;
      }
      if (run.italic) {
        span.style.fontStyle = "italic";
      }
      if (run.underline) {
        span.style.textDecoration = "underline";
      }
      span.textContent = run.text;
      element.append(span);
    }
    descText.append(element);
  }
  return descText;
}
function z(e) {
  return d(String(e || "").replace(/<[^>]*>/g, ""));
}
function getColor(name) {
  let match = /COLOR="#([0-9a-fA-F]{6})"/i.exec(String(name || ""));
  return match ? "#" + match[1].toLowerCase() : "#ffffff";
}
var LABELS2 = Object.freeze({
  限时大奖兑换: "Thời hạn đổi thưởng",
  武功升级丹: "Võ Công Nâng Cấp Đan",
  确定: "Đồng ý",
  取消: "Hủy",
  当前层数: "Cấp hiện tại",
  "Gift_HuodongMediator#领取成功": "Nhận thành công",
  "WugongShengjiDanpanel#武功升级丹可以用来提":
    "<font color='$0'>Võ Công Nâng Cấp Đan: </font><font color='$1'>Đạo cụ quý dùng tăng cấp võ công, mỗi hạt Đan sẽ tăng một bậc cho bất cứ võ công nào, không cần tiêu hao Chân Khí và đồng,</font><font color='$2'>Võ Công Nâng Cấp Đan chỉ dành cho người chơi t",
  "WugongShengjiDanpanel#请在本处选择一种武功": "Hãy chọn một loại Võ công<br>tại đây",
});
export { d as a, buildLine as b, z as c, getColor as d, LABELS2 as e };
