import { a as LABELS, b as LABELS2 } from "./bag-password-labels.js";
import { a as WindowView } from "./bag-window.js";
import { a as I, b as J } from "../ui-kit/item-icon.js";
import { I as Q } from "../core/core-packets.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { C as W } from "../ui-kit/art-cache.js";
var A = [
    ["data-lpignore", "true"],
    ["data-1p-ignore", "true"],
    ["data-bwignore", "true"],
    ["data-form-type", "other"],
  ],
  O = ".lg-portal-form, .pt-form, .lg-account";
function _() {
  try {
    return (
      typeof CSS < "u" &&
      typeof CSS.supports == "function" &&
      CSS.supports("-webkit-text-security", "disc")
    );
  } catch {
    return false;
  }
}
function k(input) {
  if (!input || !input.setAttribute) {
    return input;
  }
  input.setAttribute("autocomplete", "off");
  for (let [first, second] of A) {
    input.setAttribute(first, second);
  }
  return input;
}
function buildMasked(input) {
  k(input);
  if (_()) {
    input.type = "text";
    input.classList.add("vl-masked");
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("autocorrect", "off");
    input.spellcheck = false;
    return input;
  }
  input.type = "password";
  let form = document.createElement("form");
  form.className = "vl-masked-form";
  form.setAttribute("autocomplete", "off");
  form.noValidate = true;
  form.addEventListener("submit", (event) => event.preventDefault());
  form.appendChild(input);
  return form;
}
function buildLpignore(element) {
  if (!element || typeof MutationObserver > "u") {
    return null;
  }
  let buildLpignore = (addedNode) => {
    if (!addedNode || addedNode.nodeType !== 1) {
      return;
    }
    let a2 = addedNode.matches && addedNode.matches("input, textarea") ? [addedNode] : [];
    if (addedNode.querySelectorAll) {
      a2.push(...addedNode.querySelectorAll("input, textarea"));
    }
    for (let input of a2) {
      let lowerCase = (input.type || "").toLowerCase();
      if (!(
        lowerCase === "range" ||
        lowerCase === "checkbox" ||
        lowerCase === "radio" ||
        lowerCase === "button" ||
        lowerCase === "submit" ||
        lowerCase === "file" ||
        (input.closest && input.closest(O))
      )) {
        if (input.getAttribute("autocomplete") !== "off" || !input.hasAttribute("data-lpignore")) {
          k(input);
        }
      }
    }
  };
  buildLpignore(element);
  let mutationObserver = new MutationObserver((a1) => {
    for (let a2 of a1) {
      for (let addedNode of a2.addedNodes) {
        buildLpignore(addedNode);
      }
    }
  });
  mutationObserver.observe(element, { childList: true, subtree: true });
  return mutationObserver;
}
var PACKET = Object.freeze({
    Set: 2240,
    Change: 2241,
    Open: 2242,
    Lock: 2243,
    Forget: 2244,
    Rename: 2245,
  }),
  PACKET2 = Object.freeze({ State: 2260, Forget: 2261, EntityName: 2262 });
for (let [key, entry] of Object.entries(PACKET)) {
  Q[entry] = "C.BagPass" + key;
}
for (let [key, entry] of Object.entries(PACKET2)) {
  Q[entry] = "S.BagPass" + key;
}
var VALUE_0 = 0,
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_12 = 1,
  VALUE_22 = 2,
  VALUE_3 = 3,
  VALUE_4 = 4,
  VALUE_42 = 4,
  VALUE_10 = 10,
  VALUE_1007 = 1007;
function readRecord(reader) {
  let record = { has: reader.u8() === 1, unlocked: reader.u8() === 1, done: reader.u8() };
  return reader.bad ? null : record;
}
function D(Y, Z) {
  return String(Y).replace(/\$(\d)/g, (a0, a1) =>
    Z[Number(a1)] !== undefined ? String(Z[Number(a1)]) : a0,
  );
}
function M(token) {
  let token2 = Math.max(0, Math.floor(token));
  return D(LABELS2["TaskTracker#天时分秒"], [
    Math.floor(token2 / 86400),
    Math.floor((token2 % 86400) / 3600),
    Math.floor((token2 % 3600) / 60),
    token2 % 60,
  ]);
}
function buildAlert(root, text, a0) {
  let buttons = a0 && a0.length ? a0 : [{ label: LABELS2["确定"] }];
  return { close: getBox({ root: root, cls: "bp-alert", text: text, buttons: buttons }).close };
}
function h(Y) {
  return String(Y.tagName).toUpperCase() === "INPUT" ? Y : Y.firstChild;
}
function buildInput(Y, Z) {
  let input = I("input", "bp-input " + Y);
  input.maxLength = 32;
  input.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      Z();
    }
  });
  return buildMasked(input);
}
var d = (trim) => trim.length < VALUE_42 || trim.length > VALUE_10;
function w(trim, trim2) {
  return trim === "" || trim2 === ""
    ? LABELS2["密码不得为空！请重新输入"]
    : d(trim) || d(trim2)
      ? LABELS2["密码长度不得少于4或大于10！请重新输入"]
      : trim !== trim2
        ? LABELS2["两次密码不一致，请重新输入"]
        : "";
}
function F(trim) {
  return trim === ""
    ? LABELS2["密码不得为空！请重新输入"]
    : d(trim)
      ? LABELS2["密码长度不得少于4或大于10！请重新输入"]
      : "";
}
function P(Y, trim, trim2) {
  if (Y === "") {
    return LABELS2["老密码不得为空！请重新输入"];
  }
  if (trim !== "" || trim2 !== "") {
    if (d(trim) || d(trim2)) {
      return LABELS2["更改密码长度不得少于4或大于10！请重新输入"];
    }
    if (trim !== trim2) {
      return LABELS2["两次密码不一致，请重新输入"];
    }
  }
  return "";
}
var SafeView = class extends WindowView {
    constructor(Y, ops) {
      super(Y, {
        className: "bp-safe",
        title: LABELS2["宝箱锁"],
        skin: "panel-btn",
        onClose: () => this.reset(),
      });
      this.ui = Y;
      this.ops = ops;
      this.kind = 1;
      this.desc = this.body.appendChild(I("div", "bp-tf bp-safe-desc"));
      this.label1 = this.body.appendChild(I("div", "bp-tf bp-safe-l1", LABELS2["请输入密码："]));
      this.label2 = this.body.appendChild(
        I("div", "bp-tf bp-safe-l2", LABELS2["请再次输入密码："]),
      );
      this.input1 = h(this.body.appendChild(buildInput("bp-safe-i1", () => this.submit())));
      this.input2 = h(this.body.appendChild(buildInput("bp-safe-i2", () => this.submit())));
      this.body.appendChild(J("bp-btn bp-safe-ok", LABELS2["确定"], "", () => this.submit()));
      this.body.appendChild(J("bp-btn bp-safe-cancel", LABELS2["取消"], "", () => this.close()));
    }
    show(kind) {
      this.kind = kind;
      this.root.classList.toggle("bp-safe-one", kind !== 1);
      this.desc.textContent =
        kind === 1
          ? LABELS2["请您填上正确密码设置宝箱锁。"]
          : LABELS2["为了保证您的账号安全，请先输入您的密码用以解锁您的宝箱锁。"];
      this.reset();
      this.open();
      this.input1.focus();
    }
    reset() {
      this.input1.value = "";
      this.input2.value = "";
    }
    submit() {
      let trim = this.input1.value,
        trim2 = this.input2.value,
        text = this.kind === 1 ? w(trim, trim2) : F(trim);
      if (text) {
        buildAlert(this.ui, text);
      } else {
        if (this.kind === 1) {
          this.ops.onSet(trim, trim2);
        } else {
          this.ops.onOpen(trim);
        }
      }
    }
  },
  UpdateView = class extends WindowView {
    constructor(Y, ops) {
      super(Y, {
        className: "bp-update",
        title: LABELS2["宝箱锁"],
        skin: "panel-btn",
        onClose: () => this.reset(),
      });
      this.ui = Y;
      this.ops = ops;
      this.body.appendChild(
        I(
          "div",
          "bp-tf bp-update-desc",
          LABELS2["经常更改密码，为了保护您的账号安全，建议您一个月更改一次。"],
        ),
      );
      this.body.appendChild(I("div", "bp-tf bp-update-l0", LABELS2["老密码："]));
      this.body.appendChild(I("div", "bp-tf bp-update-l1", LABELS2["更改密码："]));
      this.body.appendChild(I("div", "bp-tf bp-update-l2", LABELS2["确认密码："]));
      this.input0 = h(this.body.appendChild(buildInput("bp-update-i0", () => this.submit())));
      this.input1 = h(this.body.appendChild(buildInput("bp-update-i1", () => this.submit())));
      this.input2 = h(this.body.appendChild(buildInput("bp-update-i2", () => this.submit())));
      this.body.appendChild(
        J("bp-btn bp-update-forget", LABELS2["破锁"], "", () => ops.onForgetAsk()),
      );
      this.body.appendChild(J("bp-btn bp-update-ok", LABELS2["确定"], "", () => this.submit()));
      this.body.appendChild(J("bp-btn bp-update-cancel", LABELS2["消灭"], "", () => this.close()));
    }
    show() {
      this.reset();
      this.open();
      this.input0.focus();
    }
    reset() {
      this.input0.value = "";
      this.input1.value = "";
      this.input2.value = "";
    }
    submit() {
      let Y = this.input0.value,
        trim = this.input1.value,
        trim2 = this.input2.value,
        text = P(Y, trim, trim2);
      if (text) {
        buildAlert(this.ui, text);
        return;
      }
      this.ops.onChange(Y, trim, trim2);
    }
    forget(token) {
      if (token < 0) {
        buildAlert(this.ui, LABELS2["确定破除安全锁，会在三天之后对安全锁进行重置。"], [
          { label: LABELS2["请求破锁"], run: () => this.ops.onForgetStart() },
          { label: LABELS2["取消返回"] },
        ]);
        return;
      }
      buildAlert(this.ui, LABELS2["破锁所需剩余时间："] + M(token), [
        { label: LABELS2["继续破锁"] },
        { label: LABELS2["取消破锁"], run: () => this.ops.onForgetCancel() },
      ]);
    }
  },
  RenameView = class extends WindowView {
    constructor(Y, ops) {
      super(Y, {
        className:
          "bp-rename" +
          (ops.keepOld ? " bp-rename-keep" : "") +
          (ops.className ? "\x20" + ops.className : ""),
        title: ops.title || LABELS2["更名卡"],
        onClose: () => ops.sound && ops.sound(false),
      });
      this.ui = Y;
      this.ops = ops;
      this.body.appendChild(I("div", "bp-tf bp-rename-l0", LABELS2["当前名称："]));
      this.body.appendChild(I("div", "bp-tf bp-rename-l1", LABELS2["新名称："]));
      this.current = this.body.appendChild(I("div", "bp-tf bp-rename-current"));
      this.input = this.body.appendChild(I("input", "bp-input bp-rename-input"));
      this.input.type = "text";
      this.input.autocomplete = "off";
      this.input.addEventListener("keydown", (event) => event.stopPropagation());
      this.body.appendChild(J("it-btn2 bp-rename-ok", LABELS2["确定"], "", () => this.submit()));
      this.body.appendChild(J("it-btn2 bp-rename-cancel", LABELS2["取消"], "", () => this.close()));
      let tip = this.body.appendChild(I("div", "bp-rename-box"));
      W(tip, "box").then((result) => tip.classList.toggle("has-art", result));
      this.note = this.body.appendChild(
        I(
          "div",
          "bp-tf bp-rename-note",
          ops.note || LABELS2["备注：玩家换名成功后，在想换名，要过24小时后才能继续换。"],
        ),
      );
      this.keep = false;
      this.keepBox = null;
      this.keepNote = null;
      if (ops.keepOld) {
        let renameKeeprowElement = this.body.appendChild(I("label", "bp-rename-keeprow"));
        this.keepBox = renameKeeprowElement.appendChild(I("span", "bp-check"));
        renameKeeprowElement.appendChild(I("span", "bp-tf bp-rename-keeplbl", LABELS.tick));
        renameKeeprowElement.addEventListener("click", (event) => {
          event.preventDefault();
          this.setKeep(!this.keep);
        });
        this.keepNote = this.body.appendChild(
          I("div", "bp-tf bp-rename-note bp-rename-keepnote", LABELS.chuY),
        );
      }
    }
    setKeep(keep) {
      this.keep = !!keep;
      if (this.keepBox) {
        this.keepBox.classList.toggle("is-on", this.keep);
      }
    }
    show(Y) {
      if (!this.visible) {
        this.setKeep(false);
        this.open();
        if (this.ops.sound) {
          this.ops.sound(true);
        }
      }
      this.setName(Y);
    }
    setName(name) {
      this.current.textContent = name;
    }
    submit() {
      let trim = this.input.value;
      if (trim === "") {
        getBox({
          root: this.ui,
          cls: "bp-alert",
          title: LABELS2["提示"],
          text: LABELS2["新名称不可为空！"],
        });
        return;
      }
      this.ops.onRename(trim, this.keep);
    }
  };
export {
  buildMasked as a,
  buildLpignore as b,
  PACKET as c,
  PACKET2 as d,
  VALUE_0 as e,
  VALUE_1 as f,
  VALUE_2 as g,
  VALUE_12 as h,
  VALUE_22 as i,
  VALUE_3 as j,
  VALUE_4 as k,
  VALUE_1007 as l,
  readRecord as m,
  M as n,
  buildAlert as o,
  w as p,
  F as q,
  P as r,
  SafeView as s,
  UpdateView as t,
  RenameView as u,
};
