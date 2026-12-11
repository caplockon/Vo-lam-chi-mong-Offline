import "./1-get-text-content.js";
import {
  B as VALUE_23,
  E as VALUE_13,
  F as VALUE_24,
  G as VALUE_3,
  H as VALUE_8,
  I as VALUE_9,
  J as VALUE_51,
  K as VALUE_52,
  L as VALUE_53,
  T as VALUE_14,
  U as VALUE_25,
  f as VALUE_32,
  g as VALUE_5,
  h as VALUE_6,
  z as VALUE_0,
} from "../quest-dialog-text.js";
import { f as getBox } from "../../ui-kit/alert-dialog.js";
import {
  Et,
  LABELS,
  LABELS3,
  O,
  STATUS_3,
  STATUS_4,
  T,
  VALUE_7,
  Y,
  bt,
  k,
  xt,
} from "./1-get-text-content.js";
var Oe = "    ";
var m = "\u3000\u3000";
function getTextContent4(al, am) {
  return String(al || "")
    .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, am === 1 ? "$2" : "$1")
    .replace(/\{([^{}/]+)\/([^{}/]*)$/, (an, ao, ap) => (am === 1 ? ap : ao));
}
var z =
  /\{\s*link\s*(?:\$\s*findPath\s*)?#\s*scene\s*:\s*(-?\d+)\s*,\s*x\s*:\s*(-?\d+)\s*,\s*y\s*:\s*(-?\d+)\s*,\s*dis\s*:\s*(-?\d+)\s*,\s*npc\s*:\s*(-?\d+)\s*\}([\s\S]*?)\{\s*\/\s*link\s*\}/gi;
var _t = /\{\s*\/?\s*link[^{}]*\}/gi;
var Dt = /\{\s*\/?\s*(?:l(?:i(?:n(?:k[^{}]*)?)?)?)?$/i;
function Pt(publishDes) {
  let am = String(publishDes || ""),
    list = [],
    ao = (aq) => {
      let text = aq
        .replace(_t, "")
        .replace(Dt, "")
        .replace(/\{(?=\s)/g, "");
      if (text) {
        list.push({ text: text, link: null });
      }
    },
    ap = 0;
  z.lastIndex = 0;
  for (let match = z.exec(am); match; match = z.exec(am)) {
    ao(am.slice(ap, match.index));
    ap = match.index + match[0].length;
    let text = match[6].replace(_t, "");
    if (!text) {
      continue;
    }
    let record = {
        sceneId: Number(match[1]),
        x: Number(match[2]),
        y: Number(match[3]),
        dis: Number(match[4]),
        npcId: Number(match[5]),
      },
      au = (record.npcId !== 0 && record.npcId !== -1) || record.sceneId > 0;
    list.push({ text: text, link: au ? record : null });
  }
  ao(am.slice(ap));
  return list;
}
function Se(cost) {
  return Math.round(Number(cost) || 0).toLocaleString("vi-VN");
}
function w(endNpc) {
  return !endNpc || !endNpc.name
    ? "NPC"
    : endNpc.sceneName
      ? "[" + endNpc.sceneName + "]" + endNpc.name
      : endNpc.name;
}
function H(endNpc) {
  return endNpc && endNpc.id > 0
    ? { npcId: endNpc.id, sceneId: endNpc.sceneId, x: endNpc.x, y: endNpc.y }
    : null;
}
function Kt(endNpc) {
  return endNpc.sceneId > 0
    ? { npcId: 0, sceneId: endNpc.sceneId, x: endNpc.x, y: endNpc.y }
    : null;
}
function W(publishDes) {
  let list = [];
  for (let an of Pt(publishDes)) {
    if (!an.link) {
      list.push({ text: an.text });
      continue;
    }
    let ao = an.link.npcId !== 0 && an.link.npcId !== -1;
    list.push({
      text: "\x20" + an.text,
      tone: "link",
      go: { npcId: ao ? an.link.npcId : 0, sceneId: an.link.sceneId, x: an.link.x, y: an.link.y },
    });
    list.push({ text: "\x20" });
  }
  return list;
}
function wt(endNpc, am) {
  let blocked = am < 0,
    ao = Math.max(0, am),
    done = !blocked && ao >= endNpc.need,
    tone = done ? "done" : "todo",
    record = { text: "(" + ao + "/" + endNpc.need + ")", tone: tone },
    as = (text) => {
      let aw = Kt(endNpc);
      return aw ? { text: text, tone: "link", go: aw } : { text: text };
    },
    segs;
  switch (endNpc.kind) {
    case VALUE_13:
      segs = [{ text: LABELS3.KILL, tone: "label" }, { text: "\x20" }, as(endNpc.name), record];
      break;
    case VALUE_3:
      segs = [{ text: LABELS3.COLLECT, tone: "label" }, { text: "\x20" }, as(endNpc.name), record];
      break;
    case VALUE_8:
      segs = [{ text: LABELS3.CATCH, tone: "label" }, { text: "\x20" }, as(endNpc.name), record];
      break;
    case VALUE_24:
      segs = [
        { text: LABELS3.FIND, tone: "label" },
        { text: "\x20" },
        {
          text: w(endNpc),
          tone: "link",
          go: { npcId: endNpc.id, sceneId: endNpc.sceneId, x: endNpc.x, y: endNpc.y },
        },
        { text: "(" + (done ? LABELS3.FOUND : LABELS3.NOT_FOUND) + ")", tone: tone },
      ];
      break;
    case VALUE_9:
      segs = [
        { text: LABELS3.BUY, tone: "label" },
        { text: "\x20" },
        { text: endNpc.name.split("#")[2] || endNpc.name },
        record,
      ];
      break;
    case VALUE_51:
      segs = [
        { text: LABELS3.RECHARGE, tone: "label" },
        { text: "\x20" },
        { text: endNpc.name },
        record,
      ];
      break;
    case VALUE_53:
    case VALUE_52:
      segs = [
        { text: endNpc.name },
        { text: "(" + (done ? LABELS3.DONE : LABELS3.NOT_DONE) + ")", tone: tone },
      ];
      break;
    default:
      segs = [{ text: endNpc.name }, { text: "(" + LABELS3.NOT_DONE + ")", tone: "todo" }];
  }
  return { text: segs.map((seg) => seg.text).join(""), segs: segs, done: done, blocked: blocked };
}
function buildTouch(info, task, an) {
  let list = [];
  if (info.endLevel !== 0 && an < info.endLevel) {
    list.push({
      segs: [
        { text: LABELS3.END_LEVEL, tone: "label" },
        { text: "\x20" },
        { text: "(" + an + "/" + info.endLevel + ")(" + LABELS3.NOT_DONE + ")", tone: "todo" },
      ],
      blocked: false,
    });
  }
  info.objectives.forEach((objective, index) => {
    let ar = wt(objective, index < task.counts.length ? task.counts[index] : 0);
    list.push({ segs: ar.segs, blocked: ar.blocked });
  });
  if (info.targetDes) {
    let ap =
        typeof document < "u" &&
        document.documentElement &&
        document.documentElement.classList.contains("vl-touch"),
      segs = W(
        ap
          ? info.targetDes.replace(/Nhấp chuột/g, "Chạm").replace(/nhấp chuột/g, "chạm")
          : info.targetDes,
      );
    if (segs.length > 0) {
      list.push({ segs: segs, blocked: false });
    }
  }
  return list;
}
function L(task) {
  return task.state === VALUE_23;
}
function Ie(info, task) {
  let an =
    task.state === VALUE_0
      ? { text: "【" + LABELS3.TRACK_ABLE + "】", tone: "able" }
      : L(task)
        ? { text: "【" + LABELS3.TRACK_READY + "】", tone: "ready" }
        : { text: "【" + LABELS3.TRACK_DOING + "】", tone: "todo" };
  return [{ text: "[" + info.level + "]" + info.name, tone: "name" }, an];
}
function Re(key, rowCount) {
  return (
    (key === "main"
      ? LABELS3.GROUP_MAIN
      : key === "loop"
        ? T.GROUP_LOOP
        : key === "cisha"
          ? O.GROUP
          : LABELS3.GROUP_LATERAL) +
    "(" +
    rowCount +
    ")"
  );
}
function Bt(type) {
  return Y(type)
    ? Et(type)
    : k(type)
      ? O.TYPE
      : type === VALUE_14
        ? LABELS3.TYPE_MAIN
        : LABELS3.TYPE_LATERAL;
}
function Lt(type, rowCount) {
  return "" + LABELS3.TASK + Bt(type) + "(" + rowCount + ")";
}
function vt(info, task, loop = null, ao = null) {
  let listAble =
    task.state === VALUE_0 ? LABELS3.LIST_ABLE : L(task) ? LABELS3.LIST_READY : LABELS3.LIST_DOING;
  if (k(info.type)) {
    if (task.state === VALUE_0 || !ao) {
      return "[" + info.level + "]" + info.name + "(" + listAble + ")";
    }
    let aq =
      ao.status === STATUS_3
        ? LABELS["已超时"]
        : ao.status === STATUS_4
          ? LABELS["已失败"]
          : listAble;
    return "[" + info.level + "]" + info.name + xt(ao) + "(" + aq + ")";
  }
  return "[" + info.level + "]" + info.name + (Y(info.type) ? bt(loop) : "") + "(" + listAble + ")";
}
function V(info, loop = null) {
  let list = [];
  if (info.copper > 0) {
    list.push(LABELS3.COPPER + "\x20" + info.copper);
  }
  if (info.exp > 0) {
    list.push(LABELS3.EXP + "\x20" + info.exp);
  }
  if (loop && loop.active && loop.zhenqi > 0) {
    list.push(LABELS3.ZHENQI + "\x20" + loop.zhenqi);
  }
  return list;
}
function Ot(info, am = 0) {
  return info.rewards.filter((reward) => reward.party === 0 || reward.party === am);
}
var Alert = class {
  constructor(root) {
    this.root = root;
    this.box = null;
  }
  get isOpen() {
    return this.box !== null && this.box.isOpen;
  }
  ask(al, run, an = {}) {
    this.close();
    this.box = getBox({
      root: this.root,
      cls: "tp-alert",
      modal: false,
      text: al.map((item) => ({ text: item.text, cls: item.tone ? "q-" + item.tone : "" })),
      buttons: [
        { label: an.ok || LABELS3.ALERT_OK, cls: "tp-alert-ok", run: run },
        { label: an.cancel || LABELS3.ALERT_CANCEL, cls: "tp-alert-cancel" },
      ],
    });
  }
  answer(al) {
    if (this.box) {
      this.box.answer(al ? 0 : 1);
      this.box = null;
    }
  }
  close() {
    if (this.box) {
      this.box.close();
      this.box = null;
    }
  }
};
var ACCEPTED = "accepted";
var ACCEPTABLE = "acceptable";
var LABELS4 = {
  TIEU: "Nên làm ngay",
  RONG: "Hiện chưa có nhiệm vụ nhận được",
  READY: "Đã xong — về trả thưởng",
  MAIN: "Chính tuyến đang làm",
  DOING: "Đang làm",
  ABLE: "Nhận ở",
};
function qe(al, am) {
  let ready =
      al.some((item) => L(item.task)) ||
      !!(am && am.accepted.rows.some((row) => row.tree && row.tree.state === 2)),
    able = al.some((item) => item.task.state === VALUE_0) || !!(am && am.able.rows.length > 0);
  return { ready: ready, able: able };
}
function Gt(entries, tab) {
  let an = (left) => (F.indexOf(left.info.type) + F.length + 1) % (F.length + 1),
    entries2 = entries
      .filter((entry) => entry.task.state === VALUE_0)
      .sort((left, right) => an(left) - an(right) || left.info.level - right.info.level),
    ap = (entry, kind) => ({ entry: entry, kind: kind, able: entries2.length });
  if (tab === ACCEPTED) {
    let entry = entries.find((entry) => L(entry.task));
    if (entry) {
      return ap(entry, "ready");
    }
    let entries2 = entries.filter((entry) => entry.task.state !== VALUE_0),
      entry2 = entries2.find((entry) => entry.info.type === VALUE_14);
    if (entry2 || entries2[0]) {
      return ap(entry2 || entries2[0], entry2 ? "main" : "doing");
    }
  }
  return entries2[0] ? ap(entries2[0], "able") : ap(null, "");
}
var F = [VALUE_14, VALUE_25, VALUE_32, VALUE_5, VALUE_6, VALUE_7];
export {
  ACCEPTABLE,
  ACCEPTED,
  Alert,
  Bt,
  F,
  Gt,
  H,
  Ie,
  L,
  LABELS4,
  Lt,
  Oe,
  Ot,
  Re,
  Se,
  V,
  W,
  buildTouch,
  getTextContent4,
  m,
  qe,
  vt,
  w,
};
