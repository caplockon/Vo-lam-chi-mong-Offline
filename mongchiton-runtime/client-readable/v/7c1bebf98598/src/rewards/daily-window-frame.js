import { a as i, d as buildBtn, f as l, k as PACKET } from "../ui-kit/activity-item-slot.js";
import { c as LABELS } from "./welfare-art.js";
import { i as s } from "../ui-kit/window-placement.js";
import { y as t, z as getCancelShow } from "../ui-kit/art-cache.js";
var VALUE_34 = 34,
  Win = class {
    constructor(root, opts) {
      this.opts = opts;
      this.visible = false;
      this.root = i("div", "dl-window " + opts.className + " hidden");
      let style = this.root.style;
      style.width = opts.width + "px";
      style.height = opts.height + "px";
      style.marginLeft = -Math.round(opts.width / 2) + "px";
      style.marginTop = -Math.round(opts.height / 2) + "px";
      this.bar = l(i("div", "dl-title"), LABELS.title);
      this.bar.append(i("span", "dl-title-text", opts.title));
      this.bar.append(buildBtn("dl-close", "Đóng", LABELS.close, () => this.close()));
      this.canvas = l(i("div", "dl-canvas"), opts.canvasSkin || LABELS.canvas);
      this.canvas.style.top = VALUE_34 - 1 + "px";
      this.canvas.style.height = opts.height - VALUE_34 + 1 + "px";
      this.root.append(this.canvas, this.bar);
      root.append(this.root);
      t(this.root);
      this.cancelShow = () => {};
      this.artShown = false;
      this.root.addEventListener("pointerdown", () => this.raise());
      this.enableDrag();
    }
    open() {
      if (!this.visible) {
        this.visible = true;
        if (this.artShown) {
          this.root.classList.remove("hidden");
        } else {
          this.cancelShow = getCancelShow(this.root);
        }
        if (this.opts.onOpen) {
          this.opts.onOpen();
        }
      }
      this.raise();
    }
    close() {
      if (this.visible) {
        this.visible = false;
        this.cancelShow();
        this.artShown = this.artShown || !this.root.classList.contains("hidden");
        this.root.classList.add("hidden");
        if (this.opts.onClose) {
          this.opts.onClose();
        }
      }
    }
    raise() {
      s(this.root);
    }
    enableDrag() {
      let D = false,
        E = 0,
        F = 0;
      this.bar.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
          return;
        }
        let rect = this.root.getBoundingClientRect();
        D = true;
        E = event.clientX - rect.left;
        F = event.clientY - rect.top;
        this.bar.setPointerCapture(event.pointerId);
      });
      this.bar.addEventListener("pointermove", (event) => {
        if (!D) {
          return;
        }
        let style = this.root.style;
        style.marginLeft = "0";
        style.marginTop = "0";
        style.left = Math.max(0, event.clientX - E) + "px";
        style.top = Math.max(0, event.clientY - F) + "px";
      });
      let G = (event) => {
        if (D) {
          D = false;
          this.bar.releasePointerCapture(event.pointerId);
        }
      };
      this.bar.addEventListener("pointerup", G);
      this.bar.addEventListener("pointercancel", G);
    }
  };
function readRecord(reader) {
  let record = { id: reader.i32(), count: reader.i32(), name: reader.str(), icon: reader.i32() };
  return { ...record, bind: record.id > 0 };
}
function readRecord2(reader) {
  let records = [];
  for (let F = reader.u8(); F > 0 && !reader.bad; F--) {
    records.push(readRecord(reader));
  }
  return records;
}
function getSign(reader) {
  if (reader.u8() !== 1) {
    return {
      open: false,
      month: 0,
      days: 0,
      today: 0,
      firstWeekday: 1,
      mask: 0,
      focus: 1,
      tiers: [],
    };
  }
  let record = {
    open: true,
    month: reader.u8(),
    days: reader.u8(),
    today: reader.u8(),
    firstWeekday: reader.u8(),
    mask: reader.u32(),
    focus: reader.u8(),
    tiers: [],
  };
  for (let F = reader.u8(); F > 0 && !reader.bad; F--) {
    record.tiers.push({ day: reader.u8(), state: reader.u8(), rewards: readRecord2(reader) });
  }
  return record;
}
function M(data) {
  let E = 0;
  for (let index = 1; index <= 31; index++) {
    if (data.mask & (1 << index)) {
      E++;
    }
  }
  return E;
}
function getOnline(reader) {
  let record = { seconds: reader.i32(), tiers: [], loginDays: 0, logins: [] };
  for (let F = reader.u8(); F > 0 && !reader.bad; F--) {
    record.tiers.push({ minutes: reader.u16(), rewards: readRecord2(reader) });
  }
  record.loginDays = reader.u8();
  for (let G = reader.u8(); G > 0 && !reader.bad; G--) {
    record.logins.push({ day: reader.u8(), state: reader.u8(), rewards: readRecord2(reader) });
  }
  return record;
}
function readRecord3(reader) {
  return { has: reader.u8() === 1, cd: reader.i32() };
}
function getActive(reader) {
  let record = {
    score: reader.i32(),
    max: reader.i32(),
    vip: reader.u8() === 1,
    checked: reader.u8() === 1,
    week: reader.u8(),
    tasks: [],
    chests: [],
  };
  for (let F = reader.u16(); F > 0 && !reader.bad; F--) {
    record.tasks.push({
      name: reader.str(),
      tip: reader.str(),
      done: reader.u16(),
      max: reader.u16(),
      score: reader.u16(),
    });
  }
  for (let G = reader.u8(); G > 0 && !reader.bad; G--) {
    record.chests.push({ reward: readRecord(reader), need: reader.i32(), state: reader.u8() });
  }
  return record;
}
function getBenefit(reader) {
  let record = {
      exp: reader.f64(),
      monsters: reader.i32(),
      pve: reader.i32(),
      chanKhi: reader.i32(),
      boss: reader.i32(),
      tasks: reader.i32(),
      advice: 9,
    },
    F = reader.u8();
  if (!reader.bad) {
    record.advice = F > 127 ? F - 256 : F;
  }
  return record;
}
function getAffiche(reader) {
  let list = [];
  for (let F = reader.u8(); F > 0 && !reader.bad; F--) {
    list.push({ at: reader.f64(), text: reader.str() });
  }
  return list;
}
function getCode(reader) {
  return {
    copper: reader.i32(),
    locked: reader.i32(),
    gold: reader.i32(),
    items: readRecord2(reader),
  };
}
function getPending(reader) {
  let records = [];
  for (let F = reader.u16(); F > 0 && !reader.bad; F--) {
    records.push(readRecord(reader));
  }
  return records;
}
var DailyWindowFrame = class {
  constructor() {
    this.sign = null;
    this.online = null;
    this.box = null;
    this.active = null;
    this.benefit = null;
    this.code = null;
    this.pending = [];
    this.hint = 0;
    this.affiche = [];
    this.openPanel = 0;
    this.onlineAt = 0;
  }
  apply(D, reader, F) {
    switch (D) {
      case PACKET.Sign:
        this.sign = getSign(reader);
        return "sign";
      case PACKET.Online:
        this.online = getOnline(reader);
        this.onlineAt = F;
        return "online";
      case PACKET.Box:
        this.box = { ...readRecord3(reader), at: F };
        return "box";
      case PACKET.Active:
        this.active = getActive(reader);
        return "active";
      case PACKET.Benefit:
        this.benefit = getBenefit(reader);
        return "benefit";
      case PACKET.Code:
        this.code = getCode(reader);
        return "code";
      case PACKET.CodeDone:
        this.code = null;
        return "codeDone";
      case PACKET.Pending:
        this.pending = getPending(reader);
        return "pending";
      case PACKET.Hint:
        this.hint = reader.u8();
        return "hint";
      case PACKET.Affiche:
        this.affiche = getAffiche(reader);
        return reader.bad ? "" : "affiche";
      case PACKET.Open:
        this.openPanel = reader.u8();
        return reader.bad ? "" : "open";
      default:
        return "";
    }
  }
  boxLeft(now) {
    return !this.box || !this.box.has
      ? -1
      : Math.max(0, Math.ceil(this.box.cd - (now - this.box.at) / 1000));
  }
};
export { Win as a, M as b, DailyWindowFrame as c };
