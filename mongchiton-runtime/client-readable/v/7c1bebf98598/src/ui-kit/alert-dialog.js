import { v as e } from "./window-placement.js";
var XAC_NHAN = "Xác nhận",
  HUY_BO = "Hủy bỏ",
  records = [],
  h = false;
function a(i, className, textContent) {
  let element = document.createElement(i);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function f(i, cls, l) {
  return cls
    ? [
        i,
        ...cls
          .split("\x20")
          .filter(Boolean)
          .map((item) => item + l),
      ].join("\x20")
    : i;
}
function C(event) {
  let record = records[records.length - 1];
  if (!record || !record.keys) {
    return;
  }
  let l = event.code === "Enter" || event.code === "NumpadEnter" || event.key === "Enter",
    m = event.code === "Escape" || event.key === "Escape";
  if (!(!l && !m)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!event.repeat) {
      if (event.key) {
        I(event.key);
      }
      if (l) {
        record.answer(0);
      } else {
        if (record.cancelIndex >= 0) {
          record.answer(record.cancelIndex);
        } else {
          record.close();
        }
      }
    }
  }
}
function I(key) {
  if (typeof window > "u" || typeof window.addEventListener != "function") {
    return;
  }
  let k = () => {
      if (typeof window.removeEventListener == "function") {
        window.removeEventListener("keyup", l, true);
      }
    },
    l = (event) => {
      if (event.key === key) {
        event.preventDefault();
        event.stopImmediatePropagation();
        k();
      }
    };
  window.addEventListener("keyup", l, true);
  setTimeout(k, 2000);
}
function b() {
  for (let record of records) {
    if (!record.kit) {
      e(record.node);
    }
  }
}
var v = null;
function P(i) {
  v = i;
}
function N() {
  return v !== null && v.dang();
}
function L(i) {
  if (!(typeof window > "u" || typeof window.addEventListener != "function")) {
    if (i && !h) {
      window.addEventListener("keydown", C, true);
      window.addEventListener("resize", b);
      h = true;
    } else {
      if (!i && h && typeof window.removeEventListener == "function") {
        window.removeEventListener("keydown", C, true);
        window.removeEventListener("resize", b);
        h = false;
      }
    }
  }
}
function K(node) {
  let activeElement = typeof document < "u" ? document.activeElement : null;
  if (
    activeElement &&
    activeElement !== document.body &&
    typeof activeElement.blur == "function" &&
    !(typeof node.contains == "function" && node.contains(activeElement))
  ) {
    activeElement.blur();
  }
}
function getBox(opts) {
  let cls = opts.cls || "",
    root = opts.root || document.getElementById("ui"),
    G = opts.modal !== false,
    list = opts.buttons && opts.buttons.length > 0 ? opts.buttons : [{ label: XAC_NHAN }],
    index = list.findIndex((item) => item.cancel);
  if (index < 0 && list.length > 1) {
    index = list.length - 1;
  }
  let kit = N(),
    node,
    layer,
    T = null;
  if (kit) {
    ({ node, layer } = v.dung({
      opts: opts,
      list: list,
      answer: (index) => V(index),
      cancelIndex: index,
    }));
  } else {
    node = a("div", f("vl-alert", cls, ""));
    if (opts.title) {
      node.classList.add("has-title");
      node.appendChild(a("div", f("vl-alert-title", cls, "-title"), opts.title));
    }
    let W = a("div", f("vl-alert-text", cls, "-text")),
      text = opts.text;
    if (text && typeof text == "object" && !Array.isArray(text)) {
      W.appendChild(text);
    } else {
      if (Array.isArray(text)) {
        for (let text2 of text) {
          let text = typeof text2 == "string" ? { text: text2 } : text2,
            a0 = a("div", f("vl-alert-line", cls, "-line"), text.text);
          if (text.cls) {
            a0.className += "\x20" + text.cls;
          }
          W.appendChild(a0);
        }
      } else {
        W.textContent = text == null ? "" : String(text);
      }
    }
    node.appendChild(W);
    if (opts.extra) {
      node.appendChild(opts.extra);
    }
    T = a("div", f("vl-alert-buttons", cls, "-buttons"));
    node.appendChild(T);
    layer = G ? a("div", f("vl-alert-veil", cls, "-veil")) : node;
    if (G) {
      layer.appendChild(node);
    }
  }
  let record = {
    node: node,
    layer: layer,
    isOpen: true,
    kit: kit,
    keys: opts.keys !== false,
    cancelIndex: index,
    close: () => V(-1),
    answer: (index) => V(index),
  };
  function V(index) {
    if (!record.isOpen) {
      return;
    }
    record.isOpen = false;
    if (layer.parentNode) {
      layer.parentNode.removeChild(layer);
    }
    let index2 = records.indexOf(record);
    if (index2 >= 0) {
      records.splice(index2, 1);
    }
    if (records.length === 0) {
      L(false);
    }
    let a3 = index >= 0 ? list[index] : null;
    if (a3 && a3.run) {
      a3.run();
    }
    if (opts.onClose) {
      opts.onClose(a3 ? index : -1);
    }
  }
  if (T) {
    list.forEach((item, index) => {
      let a3 = a(
        "button",
        f("vl-alert-btn", cls, "-btn") + (item.cls ? "\x20" + item.cls : ""),
        item.label,
      );
      a3.type = "button";
      a3.addEventListener("click", () => V(index));
      T.appendChild(a3);
    });
    root.appendChild(layer);
  }
  records.push(record);
  L(true);
  K(node);
  if (!kit) {
    e(node);
  }
  return record;
}
function z() {
  return records.length;
}
function getVeil(i, root) {
  let popVeilElement = a("div", "vl-pop-veil hidden");
  popVeilElement.appendChild(root);
  i.appendChild(popVeilElement);
  return popVeilElement;
}
function j(i) {
  if (!(typeof window > "u" || typeof window.addEventListener != "function")) {
    window.addEventListener(
      "keydown",
      (event) => {
        let target = event.target,
          m =
            !!target &&
            (target.tagName === "INPUT" ||
              target.tagName === "TEXTAREA" ||
              target.isContentEditable === true);
        if (i() && records.length === 0 && !m) {
          event.stopImmediatePropagation();
        }
      },
      true,
    );
  }
}
export {
  XAC_NHAN as a,
  HUY_BO as b,
  I as c,
  P as d,
  N as e,
  getBox as f,
  z as g,
  getVeil as h,
  j as i,
};
