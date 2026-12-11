import "./018-parts.js";
import {
  G as a26,
  I as a28,
  P as LABELS84,
  R as getTextContent7,
  S as a2g,
  _ as a2n,
} from "../quests/assassin-quest.js";
import { b as src37, d as buildImage } from "../quests/quest-tracker-art.js";
import {
  M as VALUE_158,
  N as VALUE_274,
  O as VALUE_353,
  p as VALUE_168,
  q as VALUE_278,
  r as VALUE_011,
  t as VALUE_279,
  u as VALUE_356,
} from "../quests/quest-dialog-text.js";
import { a as LABELS114, c as afC, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { h as aiC } from "../core/hotkeys-and-open-events.js";
import { m as ajm } from "../ui-kit/art-loader.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import { B as aka } from "../ui-kit/art-cache.js";
import { ID_37, LABELS4, LABELS5, LABELS6, Tf, Zn, eX, tX } from "./018-parts.js";
var DialogView = class {
  constructor(al1, env, al3) {
    this.env = env;
    this.on = al3;
    this.menu = null;
    this.npc = null;
    this.greeting = "";
    this.next = null;
    this.box = Zn("div", "npc-dialog hidden");
    this.portrait = Zn("div", "npc-portrait");
    let panelElement = Zn("div", "npc-panel npc-top"),
      topInElement = Zn("div", "npc-top-in"),
      headElement = Zn("div", "npc-head");
    this.nameEl = Zn("span", "npc-name");
    headElement.append(this.nameEl);
    this.textEl = Zn("div", "npc-text");
    this.extraEl = Zn("div", "npc-extra");
    topInElement.append(headElement, this.textEl, this.extraEl);
    panelElement.append(topInElement);
    this.underEl = Zn("div", "npc-panel npc-under");
    this.listEl = Zn("div", "npc-list");
    this.underEl.append(this.listEl);
    this.underEl.addEventListener("click", () => {
      if (this.next) {
        this.next();
      }
    });
    let closeElement = Zn("button", "npc-close hidden");
    closeElement.type = "button";
    closeElement.addEventListener("click", () => this.close());
    this.box.append(this.portrait, panelElement, this.underEl, closeElement);
    al1.appendChild(this.box);
  }
  get isOpen() {
    return this.menu !== null;
  }
  get npcId() {
    return this.menu ? this.menu.npcId : 0;
  }
  open(menu, npc, taskId = null) {
    if (!this.npc || this.npc.id !== npc.id || !this.greeting) {
      let split = String(npc.talk || "")
        .split("#")
        .filter((item) => item.trim() !== "");
      this.greeting = split.length > 0 ? split[Math.floor(Math.random() * split.length)] : "";
    }
    this.menu = menu;
    this.npc = npc;
    this.box.classList.remove("hidden");
    ajU(this.box);
    if (taskId) {
      this.showTask(taskId);
    } else {
      this.showMenu();
      this.guide("menu", {
        able: menu.tasks.some((task) => task.state === VALUE_011),
        handin: menu.tasks.some((task) => task.state === VALUE_279),
        talk: menu.tasks.some((task) => task.state === VALUE_356),
        shopNeed: !!menu.shopNeed,
      });
    }
  }
  guide(kind, al2) {
    if (this.on.guide) {
      this.on.guide(kind, al2);
    }
  }
  close() {
    if (this.menu) {
      this.menu = null;
      this.setNext(null);
      this.box.classList.add("hidden");
    }
  }
  setNext(al1) {
    this.next = al1;
    this.underEl.classList.toggle("npc-under-next", al1 !== null);
  }
  setSpeaker(textContent, bigIcon) {
    this.nameEl.textContent = textContent;
    let src = bigIcon > 0 ? "" + src37 + bigIcon + ".png" : "";
    if (!(src !== "" && this.portrait.dataset.src === src)) {
      this.portrait.classList.remove("has-image");
      this.portrait.replaceChildren();
      this.portrait.dataset.src = src;
      if (src !== "") {
        buildImage(this.portrait, src, "npc-portrait-img");
      }
    }
  }
  button(className, textContent, al3) {
    let al4 = Zn("button", className);
    al4.type = "button";
    if (textContent !== "") {
      al4.append(Zn("span", "npc-btn-text", textContent));
    }
    al4.addEventListener("click", (event) => {
      if (event && typeof event.stopPropagation == "function") {
        event.stopPropagation();
      }
      al3();
    });
    return al4;
  }
  setList(al1, al2) {
    this.setNext(null);
    this.listEl.classList.toggle("npc-list-menu", al1);
    this.listEl.replaceChildren(...al2);
  }
  showMenu() {
    let menu = this.menu;
    this.setSpeaker(this.npc.name, menu.bigIcon);
    this.textEl.textContent = getTextContent7(this.greeting, this.env.sex());
    this.extraEl.replaceChildren();
    let colElement = Zn("div", "npc-col npc-col-func");
    for (let func of menu.funcs) {
      colElement.append(
        this.button("npc-row npc-func", Tf + func.name, () => this.pickFunction(func)),
      );
    }
    colElement.append(
      this.button("npc-row npc-leave", Tf + LABELS84.LEAVE, () => {
        this.guide("func");
        this.close();
      }),
    );
    let colElement2 = Zn("div", "npc-col npc-col-task");
    for (let al6 of tX) {
      for (let task of menu.tasks) {
        let al8 = this.env.info(task.id);
        if (task.state !== al6 || !al8) {
          continue;
        }
        let al9 = a26(al8.type) && this.env.loop ? a28(this.env.loop(al8.id)) : "",
          ala = this.button(
            "npc-row npc-task npc-task-" + LABELS5[al6],
            "[" + a2n(al8.type) + "]" + al8.name + al9 + "(" + eX[al6] + ")",
            () => this.showTask(task),
          );
        ala.dataset.loai = String(al8.type);
        colElement2.append(ala);
      }
    }
    let al4 = this.on.extraRows ? this.on.extraRows(menu) : [];
    for (let alb of al4) {
      if (alb.tip) {
        colElement2.prepend(Zn("div", "npc-row npc-task npc-task-doing npc-tip", String(alb.tip)));
        continue;
      }
      if (alb.link) {
        let alc = Zn("div", "npc-row npc-task npc-task-" + (LABELS6[alb.tone] || LABELS6.able)),
          taskLinkElement = this.button("npc-task-link", String(alb.link), () => {
            this.close();
            alb.run();
          });
        alc.append(Zn("span", "npc-btn-text", String(alb.label) + "\x20"), taskLinkElement);
        colElement2.append(alc);
        continue;
      }
      colElement2.append(
        this.button(
          "npc-row npc-task npc-task-" + (LABELS6[alb.tone] || LABELS6.able),
          String(alb.label),
          () => {
            this.close();
            alb.run();
          },
        ),
      );
    }
    this.setList(true, [colElement, colElement2]);
  }
  pickFunction(func) {
    let menu = this.menu;
    if (menu) {
      this.guide("func");
      if (func.kind === VALUE_278 && func.id !== ID_37) {
        let trans = menu.trans.filter((tran) => tran.func === func.id);
        if (trans.length === 1 && trans[0].cost === 0 && trans[0].levelMin === 0) {
          this.close();
          this.on.transfer(menu.npcId, trans[0].sceneId);
          return;
        }
        this.showTransfers(func, trans);
        return;
      }
      if (this.on.func(menu, func) || func.kind === VALUE_168) {
        this.close();
      }
    }
  }
  showTransfers(func, trans) {
    let al3 = this.env.level();
    this.setSpeaker(this.npc.name, this.menu.bigIcon);
    this.textEl.textContent =
      func.name +
      ":\x20" +
      getTextContent7("{thiếu hiệp/cô nương}", this.env.sex()) +
      " muốn tới nơi nào?";
    this.extraEl.replaceChildren();
    let list = [];
    for (let tran of trans) {
      let rowElement = this.button("npc-row npc-dest", Tf + tran.name, () =>
          this.confirmTransfer(func, trans, tran),
        ),
        list2 = [];
      if (tran.levelMin > 0) {
        list2.push(
          tran.levelMax > 0
            ? "Cấp " + tran.levelMin + "–" + tran.levelMax
            : "Từ cấp " + tran.levelMin,
        );
      }
      list2.push(tran.cost > 0 ? "Phí " + a2g(tran.cost) + " đồng" : "Miễn phí");
      if (!tran.open) {
        list2.push("chưa mở");
      }
      rowElement.append(Zn("span", "npc-dest-meta", "(" + list2.join(",\x20") + ")"));
      if (!tran.open || al3 < tran.levelMin) {
        rowElement.classList.add("npc-row-dim");
      }
      list.push(rowElement);
    }
    list.push(this.button("npc-row npc-leave", Tf + "Quay lại", () => this.showMenu()));
    this.setList(false, list);
  }
  confirmTransfer(func, trans, tran) {
    let npcId = this.menu.npcId;
    this.textEl.textContent =
      tran.des ||
      "Ta sẽ đưa " +
        getTextContent7("{thiếu hiệp/cô nương}", this.env.sex()) +
        " tới " +
        tran.name +
        ".";
    let list = [];
    if (tran.levelMin > 0) {
      list.push(
        Zn(
          "div",
          this.env.level() < tran.levelMin ? "npc-warn" : "npc-note",
          tran.levelMax > 0
            ? "Cấp thích hợp: " + tran.levelMin + "–" + tran.levelMax
            : "Cần đạt cấp " + tran.levelMin,
        ),
      );
    }
    if (tran.cost > 0) {
      list.push(
        Zn(
          "div",
          this.env.copper() < tran.cost ? "npc-warn" : "npc-note",
          "Phí vào: " + a2g(tran.cost) + " đồng",
        ),
      );
    }
    if (!tran.open) {
      list.push(Zn("div", "npc-warn", "Nơi này hiện chưa mở"));
    }
    this.extraEl.replaceChildren(...list);
    this.setList(false, [
      this.button("npc-row npc-go", "Xuất phát tới " + tran.name, () => {
        this.close();
        this.on.transfer(npcId, tran.sceneId);
      }),
      this.button("npc-row npc-leave", Tf + "Để sau", () => this.showTransfers(func, trans)),
    ]);
  }
  showTask(taskId) {
    let al2 = this.env.info(taskId.id);
    if (!al2) {
      this.showMenu();
      return;
    }
    let npcId = this.menu.npcId,
      al4 = (al5) => {
        let dialog = al2.dialogs.find((dialog) => dialog.type === al5 && dialog.npcId === npcId);
        return dialog ? dialog.pages : [];
      };
    switch (
      (this.guide("task", { state: taskId.state }), (this.pageState = taskId.state), taskId.state)
    ) {
      case VALUE_011:
        this.showPage(al4(VALUE_158), 0, () => this.on.accept(npcId, al2.id));
        break;
      case VALUE_279:
        this.showPage(al4(VALUE_274), 0, () => this.on.complete(npcId, al2.id));
        break;
      case VALUE_356:
        this.showPage(al4(VALUE_353), 0, () => this.on.talk(npcId, al2.id));
        break;
      default: {
        let record = {
          speakerId: npcId,
          speakerName: this.npc.name,
          speakerIcon: this.menu.bigIcon,
          text: LABELS84.NOT_DONE_TEXT,
          reply: LABELS84.NOT_DONE_REPLY,
        };
        this.showPage([record], 0, () => this.on.notice(LABELS84.HANDIN_FAIL));
      }
    }
  }
  showPage(al1, al2, al3) {
    if (al2 >= al1.length) {
      this.close();
      al3();
      return;
    }
    let al4 = al1[al2],
      al5 = this.env.sex(),
      al6 = al2 === 0;
    this.setSpeaker(al4.speakerName || this.npc.name, al4.speakerIcon);
    this.textEl.textContent = getTextContent7(al4.text, al5);
    this.extraEl.replaceChildren();
    this.setList(false, [Zn("div", "npc-reply", getTextContent7(al4.reply, al5))]);
    this.setNext(() => this.showPage(al1, al2 + 1, al3));
    if (al6) {
      this.guide("page", { state: this.pageState });
    }
  }
};
function ll(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildLeads(al1) {
  let element = al1.querySelector(".img-leads");
  if (!element) {
    element = ll("div", "img-leads");
    al1.append(element);
  }
  return element;
}
function buildLead(al1, al2) {
  let leadElement = ll("div", "npc-lead"),
    goButtons = [ll("div", "npc-lead-title", al2.title)];
  if (al2.icons && al2.icons.length > 0) {
    let leadIconsElement = ll("div", "npc-lead-icons");
    leadIconsElement.append(...al2.icons);
    goButtons.push(leadIconsElement);
  }
  let leadTextElement = ll("div", "npc-lead-text");
  al2.text(leadTextElement);
  goButtons.push(leadTextElement);
  let al6 = ll(
    "div",
    "npc-lead-buttons" +
      (al2.buttons.some((button) => button.at !== "center") ? " npc-lead-buttons-3" : ""),
  );
  for (let button of al2.buttons) {
    let goButton = ll(
      "button",
      "npc-lead-btn t-btn npc-lead-" + button.at + (al2.inset ? " npc-lead-inset" : ""),
      button.label,
    );
    goButton.type = "button";
    aka(goButton, "secondButton");
    goButton.addEventListener("click", (event) => {
      event.stopPropagation();
      goButton.blur();
      button.run();
      al2.onClose();
    });
    al6.append(goButton);
  }
  goButtons.push(al6);
  let goButton = ll("button", "npc-lead-close");
  goButton.type = "button";
  goButton.setAttribute("aria-label", "Đóng");
  aka(goButton, "closeButton");
  goButton.addEventListener("click", (event) => {
    event.stopPropagation();
    al2.onClose();
  });
  goButtons.push(goButton);
  leadElement.append(...goButtons);
  if (!ajm.on) {
    buildLeads(al1).append(leadElement);
  }
  return leadElement;
}
function w0(al1) {
  let element = al1.querySelector(".img-leads"),
    al3 =
      element && element.children.length > 0 ? element.children[element.children.length - 1] : null,
    element2 = al3 ? al3.querySelector(".npc-lead-close") : null;
  return element2 ? (element2.click(), true) : false;
}
function buildTouch5() {
  return (
    typeof document < "u" &&
    !!document.documentElement &&
    document.documentElement.classList.contains("vl-touch")
  );
}
function v0(al1) {
  let al2 = String(al1);
  return buildTouch5()
    ? al2
        .replace("Nhấn B mở túi,<br>", "Mở giao diện Túi Đồ,<br>")
        .replace("Nhấn B mở túi", "Chạm nút Túi Đồ để mở túi")
        .replace("nhấp đôi vào vật phẩm", "chạm vào vật phẩm")
        .replace(
          "Nhấn [spacebar] để tăng tốc nhặt vật phẩm.",
          "Bấm button Nhặt đồ để nhặt nhanh vật phẩm.",
        )
        .replace("nhấn C mở giao diện nhiệm vụ", "mở bảng nhiệm vụ để nhận")
        .replace("Mở giao diện nhân vật (C) xem ám khí", "Mở giao diện nhân vật xem ám khí")
        .replace("Nhấn chữ gạch dưới", "Chạm chữ gạch dưới")
        .replace("Nhấp vào vật phẩm để nhặt", "Chạm vào vật phẩm để nhặt")
        .replace(
          "tối đa<br>Hãy sử dụng hết chân khí này để tránh lãng phí<br>Cách dùng:<br>",
          "tối đa, hãy dùng hết: ",
        )
    : al2;
}
var key = 6;
var key2 = 13;
var key3 = 14;
function u6(al1, goNext, run) {
  let map = new Map(),
    list = [];
  function al6(key) {
    let alb = map.get(key);
    if (alb) {
      alb.node.remove();
      map.delete(key);
    }
  }
  function drop() {
    for (let key of [...map.keys()]) {
      al6(key);
    }
  }
  function al8(key, taskId, title, ald, label, run) {
    al6(key);
    if (aiC()) {
      return;
    }
    let node = buildLead(al1, {
      title: title,
      text: (alh) => buildLine3(alh, afD(v0(ald), LABELS114.WHITE), undefined, true),
      buttons: [{ label: label, at: "center", run: run }],
      onClose: () => al6(key),
    });
    map.set(key, { node: node, taskId: taskId });
  }
  let al9 = () =>
    afC(LABELS4["ImageLeadCanvas#点任务追踪"], [LABELS114.BLUE, LABELS114.GREEN, LABELS114.BLUE]);
  return {
    accepted(taskId, name) {
      al6(key3);
      al6(key);
      al8(
        key2,
        taskId,
        afC(LABELS4["ImageLeadCanvas#接受任务"], [name]),
        al9(),
        LABELS4["前往任务地点"],
        () => goNext(taskId),
      );
    },
    track(ala) {
      if (ala.length === 0) {
        return;
      }
      al6(key2);
      al6(key);
      let alb = ala.filter((item) => !list.includes(item.id));
      list = ala.map((item) => item.id);
      if (alb.length > 0) {
        let alc = alb[0];
        al8(
          key3,
          alc.id,
          afC(LABELS4["ImageLeadCanvas#完成任务"], [alc.name]),
          al9(),
          LABELS4["回复任务"],
          () => goNext(alc.id),
        );
      }
    },
    side() {
      al6(key2);
      al6(key3);
      al8(
        key,
        0,
        LABELS4["【支线任务】"],
        LABELS4["ImageLeadCanvas#你有新的支线任务可接"],
        LABELS4["打开任务面板"],
        run,
      );
    },
    reset() {
      drop();
      list = [];
    },
    drop: drop,
    get current() {
      let record = null;
      for (let [type, second] of map) {
        if (
          !record ||
          (second.node.parentNode &&
            [...second.node.parentNode.children].indexOf(second.node) >
              [...record.node.parentNode.children].indexOf(record.node))
        ) {
          record = { type: type, taskId: second.taskId, node: second.node };
        }
      }
      return record ? { type: record.type, taskId: record.taskId } : null;
    },
  };
}
export { DialogView, buildLead, u6, v0, w0 };
