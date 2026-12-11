import { a as Scroll } from "../ui-kit/scrollbar.js";
import {
  a as e,
  b as f,
  c as g,
  d as h,
  e as buildBtn,
  f as getButton,
} from "../ui-kit/login-buttons.js";
import { J as o, K as p, p as r, s, u as t, w as u } from "./character-creation.js";
var maxLength = 64,
  maxLength2 = 128;
function buildPortalPanel(node, w, textContent) {
  let node2 = e("div", "lg-portal-panel " + w, node),
    headFrame = e("div", "lg-portal-title", node2);
  h(headFrame, o.title.url, o.title.slice);
  e("span", "lg-portal-title-text", headFrame).textContent = textContent;
  let headFrame2 = e("div", "lg-portal-canvas", node2);
  h(headFrame2, o.canvas.url, o.canvas.slice);
  let body = e("div", "lg-portal-body", node2);
  return { node: node2, body: body };
}
var V = "••••••••",
  VALUE_1500 = 1500,
  PortalLoginView = class {
    constructor(element, account, J, U) {
      if (typeof account == "string") {
        account = { account: account };
      }
      let { node, body } = buildPortalPanel(element, "lg-portal-login", "Đăng Nhập");
      this.node = node;
      this.savedAccount = (account && account.savedAccount) || "";
      let form = e("form", "lg-portal-form", body);
      form.setAttribute("autocomplete", "on");
      form.noValidate = true;
      this.form = form;
      let getAccount = (textContent, type, name, autocomplete, maxLength) => {
        let node = e("label", "lg-portal-field", form);
        e("span", "lg-portal-label", node).textContent = textContent;
        let portalInputElement = e("input", "lg-portal-input", node);
        portalInputElement.style.borderImage =
          'url("' +
          o.input.url +
          '") ' +
          o.input.slice.join("\x20") +
          " fill / " +
          o.input.slice.map((item) => item + "px").join("\x20") +
          " / 0 stretch";
        portalInputElement.type = type;
        portalInputElement.name = name;
        portalInputElement.maxLength = maxLength;
        portalInputElement.autocomplete = autocomplete;
        portalInputElement.spellcheck = false;
        portalInputElement.setAttribute("autocapitalize", "none");
        portalInputElement.setAttribute("autocorrect", "off");
        return portalInputElement;
      };
      this.account = getAccount("Tài khoản", "text", "username", "username", maxLength);
      this.password = getAccount(
        "Mật khẩu",
        "password",
        "password",
        "current-password",
        maxLength2,
      );
      this.account.value = (account && account.account) || "";
      let node2 = e("div", "lg-portal-actions lg-portal-footer", form);
      this.button = getButton("Đăng nhập", r, node2, () => {});
      this.button.type = "submit";
      this.rememberBtn = e("button", "lg-portal-remember", form);
      this.rememberBtn.type = "button";
      this.rememberBtn.setAttribute("role", "checkbox");
      this.remember = !!(account && account.remember);
      this.rememberArt = e("span", "lg-portal-check", this.rememberBtn);
      this.rememberArt.setAttribute("aria-hidden", "true");
      e("span", "lg-portal-remember-text", this.rememberBtn).textContent = "Lưu mật khẩu";
      this.paintRemember();
      this.rememberBtn.addEventListener("click", () => {
        this.remember = !this.remember;
        this.paintRemember();
        if (!this.remember) {
          this.savedAccount = "";
        }
        this.paintSaved();
        if (U) {
          U(this.remember);
        }
      });
      this.error = e("div", "lg-portal-error", form);
      this.error.setAttribute("role", "alert");
      let a4 = () => {
        let text = this.account.value.trim(),
          a6 = this.password.value,
          saved = a6 === "" && this.usesSaved();
        if (text === "") {
          this.setError("Vui lòng nhập tên đăng nhập");
          this.account.focus();
        } else {
          if (a6 === "" && !saved) {
            this.setError("Vui lòng nhập mật khẩu");
            this.password.focus();
          } else {
            if (!this.busy) {
              this.setError("");
              J(text, a6, { remember: this.remember, saved: saved });
            }
          }
        }
      };
      this.busy = false;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        a4();
      });
      this.account.addEventListener("input", () => this.paintSaved());
      this.password.addEventListener("input", () => this.paintSaved());
      this.paintSaved();
    }
    usesSaved() {
      return (
        this.remember &&
        this.savedAccount !== "" &&
        this.password.value === "" &&
        this.account.value.trim().toLowerCase() === this.savedAccount.toLowerCase()
      );
    }
    paintRemember() {
      let remember = this.remember;
      this.rememberArt.style.backgroundImage =
        'url("' + (remember ? o.check.on : o.check.off) + "\x22)";
      this.rememberBtn.setAttribute("aria-checked", remember ? "true" : "false");
    }
    paintSaved() {
      let v = this.usesSaved();
      this.password.placeholder = v ? V : "";
      this.password.setAttribute("aria-label", v ? "Mật khẩu (đã lưu trên máy này)" : "Mật khẩu");
      this.node.classList.toggle("lg-portal-saved", v);
    }
    forgetSaved() {
      this.savedAccount = "";
      this.paintSaved();
    }
    setError(error) {
      this.error.textContent = error;
    }
    setBusy(busy) {
      this.busy = busy;
      this.button.disabled = busy;
    }
    clearPassword() {
      this.password.value = "";
      this.paintSaved();
    }
    focus() {
      (this.account.value === "" ? this.account : this.password).focus();
    }
    destroy() {
      this.node.remove();
      let password = this.password;
      setTimeout(() => {
        password.value = "";
      }, VALUE_1500);
    }
  },
  SAP_LEN_H5 = "Sắp lên H5",
  K =
    "Máy chủ đang được chuyển sang phiên bản H5, dữ liệu nhân vật được giữ nguyên. Trong lúc chờ, đại hiệp vẫn hành tẩu bình thường ở bản PC, hoặc ghé S13 trước.";
function et(picked, w = 46) {
  let text = String((picked && picked.message) || K)
      .replace(/\s+/g, "\x20")
      .trim(),
    texts = [];
  for (let U of text.replace(/([.!?]) /g, "$1\n").split("\x0a")) {
    let text = U;
    for (; text.length > w;) {
      let index = text.lastIndexOf(",\x20", w);
      index = index > w / 3 ? index + 1 : text.lastIndexOf("\x20", w);
      if (index <= 0) {
        index = w;
      }
      texts.push(text.slice(0, index).trim());
      text = text.slice(index).trim();
    }
    if (text) {
      texts.push(text);
    }
  }
  return texts;
}
function z(server) {
  return server.state === "open" &&
    (server.ipBypass === "maintenance" || server.ipBypass === "full")
    ? {
        text: server.ipBypass === "full" ? t[4].text : "Bảo Trì",
        color: o.status.bypass,
        open: true,
        bypass: true,
      }
    : server.state === "soon"
      ? { text: server.stateText || SAP_LEN_H5, color: o.status.soon, open: false, soon: true }
      : server.state === "maintenance" || server.state === "down"
        ? { text: "Bảo Trì", color: o.status.closed, open: false }
        : server.state === "full"
          ? { text: t[4].text, color: t[4].color, open: false }
          : server.load === 3
            ? { text: t[3].text, color: t[3].color, open: true }
            : server.load === 2
              ? { text: t[2].text, color: t[2].color, open: true }
              : { text: t[1].text, color: t[1].color, open: true };
}
function O(servers, last) {
  let x = (U) =>
      U.id === last ? 0 : U.roles && U.roles.length > 0 ? 1 : U.recommended ? 2 : U.new ? 3 : 4,
    J = (U) =>
      U.roles && U.roles.length > 0 ? Math.max(...U.roles.map((role) => role.lastLogin || 0)) : 0;
  return servers
    .map((server, index) => ({ sv: server, i: index }))
    .sort((left, right) => x(left.sv) - x(right.sv) || J(right.sv) - J(left.sv) || left.i - right.i)
    .map((item) => item.sv);
}
function getTextContent(picked) {
  return picked.label ? picked.label + "\x20" + picked.name : picked.name;
}
function X(server) {
  let roles = server.roles || [];
  if (roles.length > 0) {
    let role = roles[0],
      J = roles.length > 1 ? "  (+" + (roles.length - 1) + ")" : "";
    return "Lv" + role.level + "\x20\x20" + role.name + "\x20\x20" + u(role.party).name + J;
  }
  return server.note || "";
}
var height = 292,
  VALUE_336 = 336;
function F(servers, last) {
  let servers2 = O(servers, last).filter(
      (item) => item.id === last || (item.roles && item.roles.length > 0),
    ),
    set = new Set(servers2.map((server) => server.id)),
    servers3 = O(servers, last).filter(
      (item) => (item.recommended || item.new) && !set.has(item.id),
    );
  return [
    { title: "Vừa chơi", servers: servers2 },
    { title: "Đề cử", servers: servers3 },
    { title: "Tất cả máy chủ", servers: servers.slice() },
  ].filter((item) => item.servers.length > 0);
}
function Z(server) {
  let roles = (server.roles || [])
    .slice()
    .sort((left, right) => (right.lastLogin || 0) - (left.lastLogin || 0));
  return roles.length > 0 ? { role: roles[0], more: roles.length - 1 } : null;
}
function buildPortalSmall(textContent, node, x) {
  let button = getButton(textContent, r, node, x);
  button.classList.add("lg-portal-small");
  button.style.width = o.small.w + "px";
  button.style.height = o.small.h + "px";
  button.children[0].style.lineHeight = o.small.h + "px";
  return button;
}
var PortalServersView = class {
    constructor(element, x, handlers) {
      this.handlers = handlers;
      let { node, body } = buildPortalPanel(element, "lg-portal-servers", "Chọn Máy Chủ");
      this.node = node;
      this.node.tabIndex = -1;
      let node2 = e("div", "lg-portal-head", body);
      e("span", "lg-portal-head-label", node2).textContent = "Tài khoản";
      e("span", "lg-portal-account", node2).textContent = x.account;
      if (x.notice) {
        let headFrame = e("div", "lg-portal-notice", body);
        h(headFrame, o.notice.url, o.notice.slice);
        e("div", "lg-portal-notice-text", headFrame).textContent = x.notice;
      }
      let node3 = e("div", "lg-portal-listframe", body);
      node3.style.height = height + "px";
      this.viewport = e("div", "lg-portal-list", node3);
      this.viewport.setAttribute("role", "listbox");
      this.viewport.setAttribute("aria-label", "Danh sách máy chủ");
      this.list = e("div", "lg-portal-list-content", this.viewport);
      this.rows = [];
      this.selected = null;
      let w = VALUE_336 - s.width - 4,
        y = 0;
      for (let a7 of F(x.servers, x.last)) {
        let headFrame = f(e("div", "lg-abs lg-portal-section", this.list), 0, y, w, o.section.h);
        headFrame.setAttribute("role", "presentation");
        h(headFrame, o.section.url, o.section.slice);
        e("span", "lg-portal-section-text", headFrame).textContent = a7.title;
        y += o.section.h + o.rowGap;
        for (let server of a7.servers) {
          this.addRow(server, server.id === x.last, y, w);
          y += o.rowH + o.rowGap;
        }
        y += 2;
      }
      if (this.rows.length === 0) {
        e("div", "lg-portal-empty", this.list).textContent = "Chưa có máy chủ nào mở";
      }
      this.contentH = Math.max(0, y - o.rowGap - 2);
      this.list.style.height = this.contentH + "px";
      this.scroll = new Scroll(node3, this.viewport, this.list, {
        x: VALUE_336 - s.width,
        y: 0,
        height: height,
      });
      this.scroll.update(this.contentH);
      this.scroll.enableDrag(this.viewport);
      let node4 = e("div", "lg-portal-actions lg-portal-actions-row", body);
      buildPortalSmall("Làm mới", node4, () => handlers.onRefresh());
      this.enterBtn = buildBtn(o.enter, "lg-portal-enter", node4, () => this.enter());
      buildPortalSmall("Đổi tài khoản", node4, () => handlers.onLogout());
      this.node.addEventListener("keydown", (event) => this.onKey(event));
      let row = this.rows.find((row) => row.status.open) || this.rows[0];
      if (row) {
        this.select(row, false);
      }
    }
    addRow(server, U, y, w) {
      let status = z(server),
        row = e("button", "lg-abs lg-portal-row", this.list);
      f(row, 0, y, w, o.rowH);
      row.type = "button";
      row.setAttribute("role", "option");
      let headFrame = e("div", "lg-portal-row-bg", row);
      h(headFrame, o.row.tile, o.row.slice);
      e("div", "lg-portal-row-name", row).textContent = getTextContent(server);
      let portalRowStatusElement = e("div", "lg-portal-row-status", row);
      portalRowStatusElement.textContent = status.text;
      portalRowStatusElement.style.color = status.color;
      if (!status.open) {
        row.classList.add("lg-portal-row-closed");
      }
      let node = e("div", "lg-portal-row-sub", row),
        a6 = Z(server);
      if (a6) {
        let ab = u(a6.role.party),
          portalRowIconElement = g(p(ab.key), "lg-portal-row-icon", row, ab.name);
        portalRowIconElement.style.width = o.icon.w + "px";
        portalRowIconElement.style.height = o.icon.h + "px";
        row.classList.add("lg-portal-row-hasrole");
        e("span", "lg-portal-row-role", node).textContent = a6.role.name + "  Lv" + a6.role.level;
        if (a6.more > 0) {
          e("span", "lg-portal-row-more", node).textContent = "+" + a6.more;
        }
      } else {
        if (server.note) {
          e("span", "lg-portal-row-note", node).textContent = server.note;
        }
      }
      let node2 = e("div", "lg-portal-row-tags", row),
        textContents = [],
        buildPortalBadge = (textContent, color) => {
          let portalBadgeElement = e("span", "lg-portal-badge", node2);
          portalBadgeElement.textContent = textContent;
          portalBadgeElement.style.color = color;
          textContents.push(textContent);
        };
      if (status.bypass) {
        buildPortalBadge("IP được vào", o.status.bypass);
      }
      if (U) {
        buildPortalBadge("Vừa chơi", o.badge.last);
      }
      if (server.recommended) {
        buildPortalBadge("Đề cử", o.badge.recommended);
      }
      if (server.new) {
        buildPortalBadge("Mới", o.badge.new);
      }
      row.setAttribute(
        "aria-label",
        [getTextContent(server), status.text, ...textContents, X(server)]
          .filter(Boolean)
          .join(",\x20"),
      );
      let record = { sv: server, row: row, bg: headFrame, status: status, hover: false, y: y };
      this.rows.push(record);
      row.addEventListener("mouseenter", () => {
        record.hover = true;
        this.paint(record);
      });
      row.addEventListener("mouseleave", () => {
        record.hover = false;
        this.paint(record);
      });
      row.addEventListener("click", () => {
        if (!this.scroll.dragged()) {
          if (status.soon) {
            this.select(record, true);
            this.enter();
          } else {
            if (this.selected && this.selected.sv.id === server.id) {
              this.enter();
            } else {
              this.select(record, true);
            }
          }
        }
      });
    }
    paint(v) {
      let w = !!this.selected && v.sv.id === this.selected.sv.id,
        select = w ? o.row.select : v.hover ? o.row.over : o.row.tile;
      v.bg.style.borderImageSource = 'url("' + select + "\x22)";
      v.row.classList.toggle("selected", w);
      v.row.setAttribute("aria-selected", w ? "true" : "false");
    }
    select(selected, w) {
      this.selected = selected;
      for (let row of this.rows) {
        this.paint(row);
      }
      let offset = this.scroll.offset;
      if (selected.y < offset) {
        this.scroll.setOffset(selected.y - o.section.h - o.rowGap);
      } else {
        if (selected.y + o.rowH > offset + height) {
          this.scroll.setOffset(selected.y + o.rowH - height);
        }
      }
      if (w && this.handlers.onSelect) {
        this.handlers.onSelect(selected.sv);
      }
    }
    selectById(v) {
      let row = this.rows.find((row) => row.sv.id === v);
      if (row) {
        this.select(row, false);
      }
      return !!row;
    }
    onKey(event) {
      let index = this.rows.indexOf(this.selected);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        let x = event.key === "ArrowDown" ? 1 : -1,
          J = index + x;
        for (
          ;
          J >= 0 &&
          J < this.rows.length &&
          this.selected &&
          this.rows[J].sv.id === this.selected.sv.id;
        ) {
          J += x;
        }
        let row = this.rows[Math.max(0, Math.min(this.rows.length - 1, J))];
        if (row && row.sv.id !== (this.selected && this.selected.sv.id)) {
          this.select(row, true);
        }
        event.preventDefault();
      } else {
        if (event.key === "Enter") {
          this.enter();
          event.preventDefault();
        }
      }
    }
    enter() {
      if (this.selected) {
        this.handlers.onEnter(this.selected.sv);
      }
    }
    focus() {
      this.node.focus();
    }
    destroy() {
      this.scroll.destroy();
      this.node.remove();
    }
  },
  q = /^v1\.[0-9a-f]{16}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/,
  LABELS = {
    reload: "tai-lai",
    gone: "ve-het",
    none: "chua-chon",
    expired: "het-han",
    logout: "dang-xuat",
  };
function rt(server) {
  if (!server) {
    return "";
  }
  let text = typeof server.page == "string" ? server.page.trim() : "";
  if (/^https?:\/\/[^\s/?#]+/i.test(text)) {
    return text.replace(/#.*$/, "");
  }
  let x = typeof server.http == "string" ? server.http.trim().replace(/\/+$/, "") : "";
  return /^https?:\/\/[^\s/?#]+$/i.test(x) || /^https?:\/\/[^\s/?#]+\/[^\s?#]*$/i.test(x)
    ? x + "/"
    : "";
}
function nt(v, w) {
  let list = ["t=" + encodeURIComponent(w.ticket), "s=" + Math.trunc(Number(w.server) || 0)];
  if (Number.isInteger(w.no) && w.no > 0) {
    list.push("n=" + w.no);
  }
  if (Number.isFinite(w.wallet) && w.wallet > 0) {
    list.push("w=" + Math.trunc(w.wallet));
  }
  return v.replace(/#.*$/, "") + "#" + list.join("&");
}
function it(v) {
  if (typeof v != "string" || v.length < 4 || v.length > 2400) {
    return null;
  }
  let searchParams = new URLSearchParams(v.replace(/^#/, "")),
    searchParam = searchParams.get("t") || "";
  if (searchParam.length > 1024 || !q.test(searchParam)) {
    return null;
  }
  let J = Number(searchParams.get("s")),
    U = Number(searchParams.get("w")),
    Y = Number(searchParams.get("n"));
  return {
    ticket: searchParam,
    server: Number.isInteger(J) && J >= 0 ? J : -1,
    no: Number.isInteger(Y) && Y > 0 && Y < 1000000 ? Y : 0,
    wallet: Number.isInteger(U) && U > 0 && U < 1000000000000 ? U : 0,
  };
}
function lt(v, none = "", x = "") {
  let href = v;
  try {
    href = new URL(v, x || undefined).href;
  } catch {
    href = v;
  }
  href = href.replace(/#.*$/, "");
  return none ? href + "#" + none : href;
}
var Q = /[\u0000-\u001f\u007f]/;
function at(account, w) {
  return (
    "?username=" + encodeURIComponent(String(account || "")) + "&srv=" + Math.trunc(Number(w) || 0)
  );
}
function ct(pathname, search) {
  let searchParams = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  searchParams.delete("username");
  searchParams.delete("srv");
  let text = searchParams.toString();
  return String(pathname || "/") + (text ? "?" + text : "");
}
function ht(item) {
  if (typeof item != "string" || item.length < 10 || item.length > 400) {
    return null;
  }
  let searchParams = new URLSearchParams(item.replace(/^\?/, "")),
    searchParam = searchParams.get("username") || "",
    srv = Number(searchParams.get("srv"));
  return searchParam === "" ||
    searchParam.length > 64 ||
    Q.test(searchParam) ||
    !Number.isInteger(srv) ||
    srv < 1 ||
    srv > 999999
    ? null
    : { username: searchParam, srv: srv };
}
export {
  PortalLoginView as a,
  et as b,
  z as c,
  O as d,
  getTextContent as e,
  X as f,
  PortalServersView as g,
  LABELS as h,
  rt as i,
  nt as j,
  it as k,
  lt as l,
  at as m,
  ct as n,
  ht as o,
};
