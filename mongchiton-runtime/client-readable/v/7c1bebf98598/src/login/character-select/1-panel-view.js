import { a as Scroll } from "../../ui-kit/scrollbar.js";
import {
  a as f,
  b as g,
  c as h,
  d as i,
  e as buildBtn,
  f as getButton,
} from "../../ui-kit/login-buttons.js";
import {
  A as getSrc,
  B as s,
  C as getSrc2,
  D as getSrc3,
  E as getSrc4,
  F as getSrc5,
  G as x,
  H as L,
  a as VALUE_1000,
  p as a2,
  r as a4,
  t as a5,
  u as a6,
  v as a7,
  w as a8,
  x as a9,
  y as aa,
  z as ab,
} from "../character-creation.js";
import "../../ui-kit/touch-mode.js";
var Figure = class {
  constructor(cho, cho2) {
    this.stand = g(
      h(s.stand.url, "lg-fig lg-fig-stand", cho),
      s.stand.x,
      s.stand.y,
      s.stand.w,
      s.stand.h,
    );
    this.standMc = g(
      h(getSrc5(0), "lg-fig lg-fig-standmc", cho),
      s.standMc.x,
      s.standMc.y,
      s.standMc.w,
      s.standMc.h,
    );
    this.body = g(
      f("img", "lg-fig lg-fig-body hidden", cho),
      s.body.x,
      s.body.y,
      s.body.w,
      s.body.h,
    );
    this.wenzi = f("img", "lg-fig lg-fig-wenzi hidden", cho2);
    this.effect = g(
      f("img", "lg-fig lg-fig-effect hidden", cho2),
      s.body.x,
      s.body.y,
      s.body.w,
      s.body.h,
    );
    for (let af of [this.body, this.wenzi, this.effect]) {
      af.alt = "";
      af.draggable = false;
    }
    this.party = null;
    this.timer = 0;
    this.tick = 0;
  }
  show(party) {
    let party2 = a8(party);
    this.party = party2;
    this.body.src = getSrc2(party2.key);
    this.body.alt = party2.name;
    this.body.classList.remove("hidden");
    this.wenzi.src = getSrc3(party2.key);
    g(this.wenzi, party2.wenzi.x, party2.wenzi.y, s.wenzi.w, s.wenzi.h);
    this.wenzi.classList.remove("hidden");
    this.tick = 0;
    this.effect.src = getSrc4(party2.key, 0);
    this.effect.classList.remove("hidden");
    this.play();
  }
  play() {
    if (!(this.timer || typeof setInterval != "function")) {
      this.timer = setInterval(() => this.step(), s.frameMs);
    }
  }
  step() {
    this.tick++;
    this.standMc.src = getSrc5(this.tick % s.standMc.frames);
    if (this.party) {
      this.effect.src = getSrc4(this.party.key, this.tick % this.party.effect);
    }
  }
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = 0;
    }
  }
};
function tt(row) {
  return row.full === true || !!(a6[row.status] || {}).full;
}
var DANH_CHO_DIEN_THOAI = " (dành cho điện thoại)";
var ft = (name, phoneWhy = "") =>
  name + " chỉ dành cho người chơi trên điện thoại" + (phoneWhy ? "\x20(" + phoneWhy + ")" : "");
function getTextContent(row) {
  let ae = a6[row.status] || a6[1];
  return "" + row.name + (row.mobile ? DANH_CHO_DIEN_THOAI : "") + "（" + ae.text + "）";
}
function it(row, ae) {
  return row.mobile === true && ae === false;
}
var ot = /^[a-zA-Z0-9_]{2,24}$/;
var AbsView = class {
  constructor(node, item, af) {
    this.node = f("div", "lg-abs lg-account", node);
    this.node.style.width = a4.w + "px";
    this.node.style.height = a4.h + "px";
    let headFrame = f("div", "lg-account-title", this.node);
    headFrame.style.height = a4.title.h + "px";
    i(headFrame, a4.title.url, a4.title.slice);
    let headFrame2 = f("div", "lg-account-canvas", this.node);
    headFrame2.style.top = a4.title.h - 1 + "px";
    headFrame2.style.height = a4.h - a4.title.h + "px";
    i(headFrame2, a4.canvas.url, a4.canvas.slice);
    let node2 = f("div", "lg-account-body", this.node);
    node2.style.top = a4.title.h - 1 + "px";
    g(f("label", "lg-abs lg-account-label", node2), 30, a4.input.y + 2).textContent = "Tài khoản";
    this.input = g(
      f("input", "lg-abs lg-account-input", node2),
      a4.input.x,
      a4.input.y,
      a4.input.w,
      a4.input.h,
    );
    this.input.type = "text";
    this.input.maxLength = 24;
    this.input.autocomplete = "username";
    this.input.value = item || "";
    g(f("div", "lg-abs lg-account-note", node2), 30, 64, 244).textContent =
      "Đăng nhập thử nghiệm (bản phát triển, chưa nối cổng đăng nhập)";
    this.error = g(f("div", "lg-abs lg-account-error", node2), 30, 104, 244);
    let aj = () => {
        let text = this.input.value.trim();
        if (text === "") {
          this.setError("Tên người chơi không thể để trống");
        } else {
          if (ot.test(text)) {
            this.setError("");
            af(text);
          } else {
            this.setError("Tên tài khoản gồm 2 đến 24 chữ cái, chữ số hoặc gạch dưới");
          }
        }
      },
      node3 = g(f("div", "lg-abs lg-account-actions", node2), 0, a4.ok.y, a4.w);
    this.button = getButton("Đồng ý", a2, node3, aj);
    this.input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        aj();
      }
    });
  }
  setError(error) {
    this.error.textContent = error;
  }
  setBusy(busy) {
    this.button.disabled = busy;
  }
  focus() {
    this.input.focus();
  }
  destroy() {
    this.node.remove();
  }
};
var VALUE_800 = 800;
var PanelView = class {
  constructor(node, ae, af, ag = {}) {
    let ah = ag.phoneOK !== false,
      onBlocked = typeof ag.onBlocked == "function" ? ag.onBlocked : () => {};
    this.node = f("div", "lg-panel lg-channel", node);
    let panel = a5.panel,
      headFrame = g(
        f("div", "lg-abs lg-channel-frame", this.node),
        panel.x,
        panel.y,
        panel.w,
        panel.h,
      );
    i(headFrame, panel.url, panel.slice);
    headFrame.setAttribute("aria-label", "Mời Chọn Kênh");
    g(h(a5.seal.url, "lg-abs", this.node), a5.seal.x, a5.seal.y, a5.seal.w, a5.seal.h);
    let list = a5.list;
    this.viewport = g(f("div", "lg-channel-list", this.node), list.x, list.y, list.w, list.h);
    this.list = f("div", "lg-scroll-content", this.viewport);
    this.rows = [];
    this.selected = null;
    for (let row of ae) {
      let row2 = f("div", "lg-channel-row", this.list);
      row2.style.height = list.rowH + "px";
      let headFrame = f("div", "lg-channel-row-bg", row2);
      headFrame.style.width = list.rowImgW + "px";
      headFrame.style.height = list.rowImgH + "px";
      i(headFrame, a5.row.tile, list.slice);
      let channelRowTextElement = f("div", "lg-channel-row-text", row2);
      channelRowTextElement.textContent = getTextContent(row);
      channelRowTextElement.style.color = (a6[row.status] || a6[1]).color;
      let record = {
        ch: row,
        row: row2,
        bg: headFrame,
        hover: false,
        full: tt(row),
        blocked: it(row, ah),
      };
      if (record.full) {
        row2.classList.add("full");
      }
      if (row.mobile) {
        row2.classList.add("mobile");
      }
      if (record.blocked) {
        row2.classList.add("mobile-only");
      }
      this.rows.push(record);
      row2.addEventListener("mouseenter", () => {
        record.hover = !record.full && !record.blocked && !this.touchMouse();
        this.paint(record);
      });
      row2.addEventListener("mouseleave", () => {
        record.hover = false;
        this.paint(record);
      });
      row2.addEventListener("click", () => {
        if (!(record.full || this.scroll.dragged())) {
          if (record.blocked) {
            onBlocked(record.ch);
            return;
          }
          this.select(record);
          af(record.ch);
        }
      });
    }
    this.ok = buildBtn(a5.ok, "lg-abs", this.node, () => {
      if (this.selected && this.selected.blocked) {
        onBlocked(this.selected.ch);
      } else {
        if (this.selected && !this.selected.full) {
          af(this.selected.ch);
        }
      }
    });
    if (this.rows.length > 0) {
      this.select(
        this.rows.find((row) => !row.full && !row.blocked) ||
          this.rows.find((row) => !row.blocked) ||
          this.rows[0],
      );
    }
    let tip = a5.tip;
    this.tip = f("div", "lg-abs lg-channel-tip hidden", this.node);
    i(f("div", "lg-channel-tip-bg", this.tip), tip.url, tip.slice);
    let node2 = f("div", "lg-channel-tip-text", this.tip);
    node2.style.margin = tip.pad + "px";
    node2.style.color = tip.color;
    for (let line of tip.lines) {
      f("div", "", node2).textContent = line;
    }
    this.touchAt = -1000000000;
    this.viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        this.touchAt = Date.now();
        this.tip.classList.add("hidden");
      }
    });
    this.list.addEventListener("mousemove", (event) => {
      if (this.touchMouse(event)) {
        return;
      }
      let rect = this.node.getBoundingClientRect(),
        aw = rect.width / VALUE_1000 || 1;
      g(
        this.tip,
        ((event.clientX || 0) - rect.left) / aw + tip.dx,
        ((event.clientY || 0) - rect.top) / aw + tip.dy,
      );
      if (this.node.lastChild !== this.tip) {
        this.node.appendChild(this.tip);
      }
      this.tip.classList.remove("hidden");
    });
    this.list.addEventListener("mouseleave", () => this.tip.classList.add("hidden"));
    this.scroll = new Scroll(this.node, this.viewport, this.list, {
      x: list.scrollX,
      y: list.y,
      height: list.h,
    });
    this.scroll.update(
      this.rows.length > 0 ? (this.rows.length - 1) * list.rowH + list.rowImgH : 0,
    );
    this.scroll.enableDrag(this.viewport);
  }
  touchMouse(event) {
    let sourceCapabilities = event && event.sourceCapabilities;
    return (
      !!(sourceCapabilities && sourceCapabilities.firesTouchEvents) ||
      Date.now() - this.touchAt < VALUE_800
    );
  }
  select(selected) {
    let selected2 = this.selected;
    this.selected = selected;
    if (selected2) {
      this.paint(selected2);
    }
    this.paint(selected);
  }
  paint(ad) {
    let select = ad === this.selected ? a5.row.select : ad.hover ? a5.row.over : a5.row.tile;
    ad.bg.style.borderImageSource = 'url("' + select + "\x22)";
    ad.row.classList.toggle("selected", ad === this.selected);
  }
  destroy() {
    this.scroll.destroy();
    this.node.remove();
  }
};
function buildRoleRow(node, key, alt, y, list, ai) {
  let node2 = g(f("div", "lg-role-row", node), list.x, y, list.w, list.h),
    absElement = g(
      h(x.selected.url, "lg-abs lg-role-glow hidden", node2),
      x.selected.x,
      x.selected.y,
      x.selected.w,
      x.selected.h,
    ),
    al = a9(key),
    btn = buildBtn({ ...al, alt: alt }, "lg-role-btn", node2, ai);
  return {
    node: node2,
    setSelected(selected) {
      absElement.classList.toggle("hidden", !selected);
      btn.setArt(selected ? { up: al.down, over: al.down, down: al.down } : al);
      node2.classList.toggle("selected", selected);
    },
  };
}
var PanelView2 = class {
  constructor(node, ae, handlers) {
    this.handlers = handlers;
    this.now = handlers.now || (() => Date.now());
    this.node = f("div", "lg-panel lg-select", node);
    this.node.tabIndex = -1;
    let cho = f("div", "lg-layer", this.node),
      node2 = f("div", "lg-layer", this.node),
      cho2 = f("div", "lg-layer lg-layer-pass", this.node),
      node3 = f("div", "lg-layer lg-layer-pass", this.node);
    this.figure = new Figure(cho, cho2);
    let title = x.title;
    g(h(title.url, "lg-abs", node2, title.alt), title.x, title.y, title.w, title.h);
    this.rows = [];
    this.selected = null;
    this.lastClick = { time: 0, x: 0, y: 0 };
    let list = x.list;
    for (let index = 0; index < list.slots; index++) {
      let role = ae[index],
        y = list.y + index * list.rowH;
      if (!role) {
        this.rows.push({
          role: null,
          ...buildRoleRow(node2, "create", "Tạo Nhân Vật", y, list, () => handlers.onCreate()),
        });
        continue;
      }
      let ap = a8(role.party),
        record = { role: role, ...buildRoleRow(node2, ap.key, ap.name, y, list, () => {}) },
        roleTextElement = g(f("div", "lg-role-text", record.node), list.textX, list.textY);
      roleTextElement.textContent = "Lv" + role.level + "   " + role.name;
      record.node.addEventListener("click", (event) => this.onRowClick(record, event));
      this.rows.push(record);
    }
    this.recoverBtn = buildBtn(x.recover, "lg-abs lg-layer-hit", node3, () => handlers.onRecover());
    this.enterBtn = buildBtn(x.enter, "lg-abs lg-layer-hit", node3, () => this.enter());
    this.removeBtn = buildBtn(x.remove, "lg-abs lg-layer-hit", node3, () => {
      if (this.selected) {
        handlers.onDelete(this.selected.role);
      }
    });
    this.node.addEventListener("keyup", (event) => {
      if (event.key === "Enter") {
        this.enter();
      }
    });
    this.select(this.rows[0]);
  }
  onRowClick(record, event) {
    let clientX = event.clientX || 0,
      clientY = event.clientY || 0,
      now = this.now(),
      lastClick = this.lastClick;
    if (
      this.selected === record &&
      now - lastClick.time < x.doubleClickMs &&
      Math.abs(lastClick.x - clientX) < x.doubleClickPx &&
      Math.abs(lastClick.y - clientY) < x.doubleClickPx
    ) {
      this.enter();
      return;
    }
    this.lastClick = { time: now, x: clientX, y: clientY };
    this.select(record);
  }
  select(selected) {
    if (!(!selected || !selected.role)) {
      this.selected = selected;
      for (let row of this.rows) {
        row.setSelected(row === selected);
      }
      this.figure.show(selected.role.party);
    }
  }
  enter() {
    if (this.selected) {
      this.handlers.onEnter(this.selected.role);
    }
  }
  focus() {
    this.node.focus();
  }
  destroy() {
    this.figure.stop();
    this.node.remove();
  }
};
var PanelView3 = class {
  constructor(node, handlers) {
    this.handlers = handlers;
    this.node = f("div", "lg-panel lg-create", node);
    let cho = f("div", "lg-layer", this.node),
      node2 = f("div", "lg-layer", this.node),
      cho2 = f("div", "lg-layer lg-layer-pass", this.node);
    this.figure = new Figure(cho, cho2);
    g(h(L.title.url, "lg-abs", node2, L.title.alt), L.title.x, L.title.y, L.title.w, L.title.h);
    this.rows = a7.map((party, index) => {
      let roleRow = buildRoleRow(
        node2,
        party.key,
        party.name,
        L.list.y + index * L.list.rowH,
        L.list,
        () => this.pickParty(party),
      );
      return { party: party, ...roleRow };
    });
    let headTitle = L.headTitle;
    g(
      h(headTitle.url, "lg-abs", node2, headTitle.alt),
      headTitle.x,
      headTitle.y,
      headTitle.w,
      headTitle.h,
    );
    this.headBox = f("div", "lg-layer", node2);
    let headFrame = L.headFrame;
    this.headFrame = f("div", "lg-abs lg-head-frame", node2);
    i(this.headFrame, headFrame.url, headFrame.slice);
    this.headImgs = [];
    for (let index = 0; index < aa; index++) {
      let heads = L.heads,
        an = index % heads.cols,
        ao = Math.floor(index / heads.cols),
        absElement = g(
          f("img", "lg-abs lg-head", this.headBox),
          heads.x + heads.pad + an * heads.step,
          heads.y + heads.pad + ao * heads.step,
          heads.size,
          heads.size,
        );
      absElement.alt = "";
      absElement.draggable = false;
      absElement.addEventListener("click", () => this.pickHead(index, true));
      this.headImgs.push(absElement);
    }
    let nameBg = L.nameBg;
    g(
      h(nameBg.url, "lg-abs", node2, "Tên nhân vật"),
      nameBg.x,
      nameBg.y,
      nameBg.w,
      nameBg.h,
    ).classList.add("lg-name-bg");
    this.nameInput = g(f("input", "lg-abs lg-name-input", node2), L.name.x, L.name.y, L.name.w);
    this.nameInput.type = "text";
    this.nameInput.maxLength = L.name.maxChars;
    this.nameInput.autocomplete = "off";
    this.nameInput.spellcheck = false;
    this.nameInput.addEventListener("keyup", (event) => {
      if (event.key === "Enter") {
        this.submit();
      }
    });
    buildBtn(L.random, "lg-abs", node2, () => handlers.onRandomName());
    buildBtn(L.ok, "lg-abs", node2, () => this.submit());
    this.backBtn = buildBtn(L.back, "lg-abs", node2, () => handlers.onBack());
    this.backBtn.classList.toggle("hidden", !handlers.canReturn);
    this.party = null;
    this.headIndex = 0;
    this.pickParty(a7[0]);
  }
  pickParty(party) {
    if (this.party !== party) {
      this.party = party;
      for (let row of this.rows) {
        row.setSelected(row.party === party);
      }
      this.headImgs.forEach((headImg, index) => {
        headImg.src = getSrc(party.headSet, index);
      });
      this.pickHead(0, false);
      this.figure.show(party.id);
    }
  }
  pickHead(headIndex, ae) {
    this.headIndex = headIndex;
    let heads = L.heads,
      headFrame = L.headFrame,
      x = headFrame.startX + (headIndex % heads.cols) * heads.step,
      y =
        headFrame.startY +
        Math.floor(headIndex / heads.cols) * heads.step +
        (ae ? headFrame.clickDy : 0);
    g(this.headFrame, x, y, headFrame.w, headFrame.h);
    this.headImgs.forEach((headImg, index) =>
      headImg.classList.toggle("selected", index === headIndex),
    );
  }
  setName(name) {
    this.nameInput.value = name;
  }
  submit() {
    let text = this.nameInput.value.normalize("NFC").trim();
    if (text === "") {
      this.handlers.onAlert("Hãy nhập tên nhân vật!");
      return;
    }
    this.handlers.onCreate({
      name: text,
      party: this.party.id,
      head: ab(this.party.headSet, this.headIndex),
    });
  }
  focus() {
    this.nameInput.focus();
  }
  destroy() {
    this.figure.stop();
    this.node.remove();
  }
};
export { AbsView, Figure, PanelView, PanelView2, PanelView3, ft, it, tt };
