import "./054-build-win.js";
import { o as buildConsort } from "../character/other-player-window.js";
import {
  a as readRecord57,
  b as readRecord58,
  c as readRecord59,
  d as getInfo,
  e as LABELS70,
  g as buildRich,
  h as YV,
} from "../social/wedding-kit.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as getImage, b as getNode, g as buildAlert6 } from "../social/team-window-frame.js";
import { a as CENTER, c as buildTipsM } from "../guild/guild-window.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { a as akc, s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { buildWin8, eF, nF } from "./054-build-win.js";
var itt = "/art/res/data/higheffect/flower.tse/";
var ott = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 16].map(
  (item) => "higheffect.flower.f" + item,
);
var VALUE_504 = 50;
var att = 1 / 3000;
var VALUE_05 = 0;
var VALUE_115 = 1;
var VALUE_116 = 1;
var VALUE_59 = 5;
var Wx = 1000 / 30;
var VALUE_153 = 15;
function getArea2(camX, camY, pixelW, pixelH) {
  let width = pixelW + VALUE_504;
  return {
    left: camX - VALUE_504,
    top: camY - VALUE_504,
    width: width,
    height: pixelH + VALUE_504,
    right: camX + pixelW,
    bottom: camY + pixelH,
    each: width * att,
  };
}
function dtt(area, imageCount, al3 = Math.random) {
  let img = imageCount > 0 ? Math.min(imageCount - 1, Math.floor(al3() * imageCount)) : -1,
    al5 = al3(),
    x = area.left + al3() * area.width,
    al7 = VALUE_05 + (VALUE_115 - VALUE_05) * al5;
  if (al3() > 0.5) {
    al7 = -al7;
  }
  let al8 = VALUE_116 + (VALUE_59 - VALUE_116) * al5;
  return { img: img, x: x, y: area.top, vx: al7, vy: al8 };
}
var zx = class {
  constructor(scene) {
    this.scene = scene;
    this.images = null;
    this.loaded = 0;
    this.flakes = [];
    this.area = null;
    this.running = false;
    this.wait = 0;
    this.stopAt = 0;
    this.lastAt = 0;
    this.acc = 0;
    this.index = 0;
    this.pendingSeconds = -1;
    this.hooked = false;
    this.drawFn = (al2, al3) => this.draw(al2, al3);
    Object.defineProperty(this.drawFn, "name", { value: "snowBox" });
  }
  start(al1, al2) {
    this.stop();
    this.index++;
    let index = this.index;
    this.load(() => {
      if (index !== this.index) {
        return;
      }
      let scene = this.scene,
        grid = scene.grid;
      if (!grid) {
        return;
      }
      this.area = getArea2(scene.camX, scene.camY, grid.pixelW, grid.pixelH);
      this.running = true;
      this.wait = 0;
      let now = this.now(al2);
      this.stopAt = al1 > 0 ? now + al1 * 1000 : 0;
      this.lastAt = now;
      this.acc = 0;
      this.hook();
    });
  }
  stop() {
    this.index++;
    this.running = false;
    this.stopAt = 0;
  }
  now(al1) {
    return typeof performance < "u" && performance.now ? performance.now() : al1;
  }
  load(al1) {
    if (this.images !== null) {
      if (this.loaded >= this.images.length) {
        al1();
      } else {
        this.waiters.push(al1);
      }
      return;
    }
    this.waiters = [al1];
    this.images = [];
    if (typeof Image != "function") {
      return;
    }
    let al2 = this.scene.r,
      al3 = () => {
        this.loaded++;
        if (this.loaded === this.images.length) {
          let waiters = this.waiters;
          this.waiters = [];
          for (let waiter of waiters) {
            waiter();
          }
        }
      };
    for (let al4 of ott) {
      let record = { img: new Image(), tex: null, ok: false };
      this.images.push(record);
      record.img.onload = () => {
        try {
          record.tex = al2.createTexture(record.img, { premultiplied: false });
          record.ok = true;
        } catch (error) {
          akc.warn("scene", "không dựng được hình " + al4 + ":", error && error.message);
        }
        al3();
      };
      record.img.onerror = () => {
        akc.warn("scene", "không tải được hình hoa rơi " + al4);
        al3();
      };
      record.img.src = getSrc8(itt + encodeURIComponent(al4) + ".png");
    }
    if (al2 && typeof al2.onRestored == "function") {
      al2.onRestored(() => {
        for (let image of this.images) {
          if (image.ok) {
            try {
              image.tex = al2.createTexture(image.img, { premultiplied: false });
            } catch {
              image.ok = false;
            }
          }
        }
      });
    }
  }
  hook() {
    let hooks = this.scene.hooks;
    if (!(this.hooked || !hooks || !hooks.drawTop)) {
      hooks.drawTop.push(this.drawFn);
      this.hooked = true;
    }
  }
  unhook() {
    let drawTop = this.scene.hooks && this.scene.hooks.drawTop,
      index = drawTop ? drawTop.indexOf(this.drawFn) : -1;
    if (index >= 0) {
      drawTop.splice(index, 1);
    }
    this.hooked = false;
  }
  step() {
    let area = this.area;
    if (this.running && area) {
      this.wait += area.each;
      let imageCount = this.images ? this.images.length : 0;
      for (; this.wait >= 1;) {
        this.flakes.push(dtt(area, imageCount));
        this.wait--;
      }
    }
    let flakes = this.flakes;
    for (let al4 = flakes.length - 1; al4 >= 0; al4--) {
      let flake = flakes[al4];
      flake.x += flake.vx;
      flake.y += flake.vy;
      if (flake.x < area.left || flake.x > area.right || flake.y > area.bottom) {
        flakes[al4] = flakes[flakes.length - 1];
        flakes.pop();
      }
    }
  }
  draw(al1, al2) {
    let now = this.now(al2);
    if (this.running && this.stopAt > 0 && now >= this.stopAt) {
      this.running = false;
    }
    this.acc += Math.max(0, now - this.lastAt);
    this.lastAt = now;
    let al4 = 0;
    for (; this.acc >= Wx && al4 < VALUE_153;) {
      this.step();
      this.acc -= Wx;
      al4++;
    }
    if (this.acc >= Wx) {
      this.acc = 0;
    }
    if (!this.running && this.flakes.length === 0) {
      this.unhook();
      return;
    }
    let scene = this.scene,
      al6 = scene.camX - 64,
      al7 = scene.camY - 64,
      al8 = scene.camX + al1.width + 16,
      al9 = scene.camY + al1.height + 16,
      images = this.images;
    for (let flake of this.flakes) {
      if (flake.x < al6 || flake.x > al8 || flake.y < al7 || flake.y > al9 || flake.img < 0) {
        continue;
      }
      let image = images[flake.img],
        tex = image && image.tex;
      if (tex) {
        al1.draw(
          tex,
          0,
          0,
          tex.width,
          tex.height,
          Math.round(flake.x),
          Math.round(flake.y),
          tex.width,
          tex.height,
          1,
          false,
          0,
          16777215,
        );
      }
    }
  }
};
var map3 = new WeakMap();
function dF(scene, value30, nowMs) {
  if (!scene || !scene.r) {
    return null;
  }
  let al4 = map3.get(scene);
  if (!al4) {
    al4 = new zx(scene);
    map3.set(scene, al4);
  }
  al4.start(value30, nowMs);
  return al4;
}
var DATA_WEDDING_JSON = "data/wedding.json";
var VALUE_6101 = 6101;
var VALUE_6107 = 6107;
var LABELS25 = ["chat", "friend"];
var VALUE_304 = 30;
var shake = 4;
var shakePower = 50;
var WED_DIVORCE = "wed-divorce";
var WED_JADE = "wed-jade";
var WED_WHISPER = "wed-whisper";
var UI_SCENE_COURTSHIP_TIP = "ui.scene.courtship.tip";
function kF() {
  return {
    self: {
      spouseId: 0,
      spouseName: "",
      jade: 0,
      showJade: 0,
      favor: 0,
      flags: 0,
      cooldownMs: 0,
      skills: [],
    },
    whispers: [],
    info: null,
  };
}
function Htt(al1, id, couple = null) {
  let al4 = al1.jadeOfItem(id);
  if (!al4) {
    return [];
  }
  let list = [al1.t("ItemTipData#特殊能力")];
  for (let al6 of [al4.skill1, al4.skill2]) {
    let al7 = al1.skill(al6);
    if (!al7) {
      continue;
    }
    let joined = String(al7.descr || "")
      .split("\x0a")
      .map((item) => item.trimEnd())
      .filter((item) => item !== "")
      .join("\x0a");
    list.push(al7.name + ":" + joined);
  }
  if (couple && couple.husband !== "") {
    list.push(al1.t("ItemTipData#神仙眷侣") + ":" + couple.husband + "\x20\x20" + couple.wife);
    list.push(al1.t("ItemTipData#定情日期") + ":" + Utt(couple.at));
  }
  return list;
}
function Utt(al1) {
  let date = new Date(al1),
    seconds = date.getSeconds();
  return (
    date.getDate() +
    "-" +
    (date.getMonth() + 1) +
    "-" +
    date.getFullYear() +
    "\x20\x20" +
    date.getHours() +
    ":" +
    date.getMinutes() +
    ":" +
    (seconds < 10 ? "0" + seconds : seconds)
  );
}
function yF(data) {
  let map = new Map(data.items.map((item) => [item.id, item])),
    map2 = new Map(data.skills.map((skill) => [skill.id, skill])),
    map3 = new Map(data.jades.map((jade) => [jade.id, jade]));
  return {
    item: (al5) => map.get(al5) || null,
    skill: (al5) => map2.get(al5) || null,
    jadeOfItem(id) {
      return (
        data.jades.find((jade) => jade.id === id || jade.good1 === id || jade.good2 === id) || null
      );
    },
    jadeParts(id) {
      let al6 = map3.get(id);
      return al6
        ? {
            jade: map.get(al6.id) || null,
            skill1: map2.get(al6.skill1) || null,
            skill2: map2.get(al6.skill2) || null,
            good1: map.get(al6.good1) || null,
            good2: map.get(al6.good2) || null,
          }
        : null;
    },
    t(al5, ...al6) {
      let joined = data.text[al5] || "";
      al6.forEach((item, index) => {
        joined = joined.split("$" + index).join(String(item));
      });
      return joined;
    },
  };
}
a97({
  name: "wedding",
  init(ctx) {
    ctx.addStyle("css/vscroll.css");
    ctx.addStyle("css/wedding.css");
    let state = kF(),
      al3 = 0,
      data = { jades: [], items: [], skills: [], text: {}, divorceFee: 0 },
      al5 = yF(data),
      panels = null,
      consort = null,
      al8 = () => (ctx.game.self ? ctx.game.self.id : 0),
      al9 = () => (ctx.game.self ? ctx.game.self.name : ""),
      ala = buildTouch3()
        ? (ctx.game.weddingM = {
            api: null,
            panels: null,
            consort: null,
            impl: null,
            thePhoiNgau: null,
            done: false,
            gan(impl) {
              this.impl = impl;
              this.noi();
            },
            noi() {
              if (this.impl && this.panels && !this.done) {
                this.done = true;
                this.impl.noi(this.panels);
              }
            },
          })
        : null,
      api = {
        data: data,
        state: state,
        t: (alo, ...alp) => al5.t(alo, ...alp),
        item: (alo) => al5.item(alo),
        skill: (alo) => al5.skill(alo),
        jadeParts: (id) => al5.jadeParts(id),
        send: (alo, alp) => ctx.socket.send(alo, alp),
        notice: (text) => ctx.bus.emit("notice", { type: 1, text: text }),
      };
    if (ala) {
      ala.api = api;
    }
    YV({
      items: () => ctx.game.items || null,
      skill: (alo, id) => {
        let skillBar = ctx.game.skillBar;
        return !skillBar || !skillBar.bindTip
          ? false
          : (skillBar.bindTip(alo, () => ({ skill: { id: id } })), true);
      },
    });
    let alc = false;
    function ald() {
      let items = ctx.game.items;
      if (!(alc || !items || !items.tipHooks)) {
        alc = true;
        items.tipHooks.push((alp, alq, alr, als) => {
          let couple = alq && alq.couple ? alq.couple : null,
            alv = Htt(al5, alp.id, couple),
            alw = alv.length > 0 && couple && couple.husband !== "" ? 2 : 0;
          alv.forEach((item, index) => als(item, index >= alv.length - alw ? "couple" : "gem"));
        });
      }
    }
    ald();
    let map = new Map();
    function alf(key) {
      let alp = map.get(key);
      if (alp) {
        clearTimeout(alp.timer);
        alp.node.remove();
        map.delete(key);
      }
    }
    function alg(alo, alp) {
      let leads = ctx.game.feast && ctx.game.feast.leads;
      if (leads) {
        leads.show(alo, alp);
      }
    }
    function alh(alo) {
      let leads = ctx.game.feast && ctx.game.feast.leads;
      if (leads) {
        leads.drop(alo);
      }
    }
    function run() {
      api.send(893, (writer) => writer.u8(3).i32(0));
    }
    function buildTip(key, name, alq, alr) {
      alf(key);
      let node = getNode("tm-tip wd-tip" + (ala ? " hn-tip" : ""), "", () => {
        alf(key);
        alr();
      });
      aif(node, name);
      let image = getImage("span", "tm-art tm-tip-img", name);
      akr(image, LABELS122.UI, UI_SCENE_COURTSHIP_TIP).then(
        (result) => result && image.classList.add("has-art"),
      );
      node.append(image);
      buildTipsM(CENTER, node, ctx.ui);
      map.set(key, { node: node, timer: alq > 0 ? setTimeout(() => alf(key), alq) : null });
    }
    function emitWeddingSelf() {
      let alo = state.self;
      ctx.bus.emit("wedding:self", {
        spouseId: alo.spouseId,
        spouseName: alo.spouseName,
        jade: alo.jade,
        showJade: alo.showJade,
        favor: alo.favor,
        head: alo.head | 0,
        online: (alo.flags & 1) !== 0,
        dongChu: (alo.flags & 2) !== 0,
        skills: alo.skills,
        songPhiMs: alo.cooldownMs,
        husbandName: alo.husbandName,
        wifeName: alo.wifeName,
        marriedAt: alo.marriedAt,
      });
    }
    function all() {
      let teamPanel = ctx.game.teamPanel;
      return !!(teamPanel && teamPanel.isOpen() && teamPanel.currentTab() === "consort");
    }
    eF(ctx);
    nF(ctx);
    function emitWeddingReady() {
      panels = buildWin8(ctx, api);
      if (ala) {
        ala.panels = panels;
        ala.noi();
      }
      let teamPanel = ctx.game.teamPanel;
      if (teamPanel) {
        let alp = teamPanel.addTab({
          key: "consort",
          label: api.t("#我的配偶"),
          onShow() {
            consort.render();
            consort.request();
          },
        });
        consort = buildConsort(ctx, api, panels, alp);
        if (ala) {
          let consort2 = consort;
          ala.consort = consort2;
          consort = {
            request: consort2.request,
            render() {
              consort2.render();
              if (ala.thePhoiNgau) {
                ala.thePhoiNgau.render();
              }
            },
            renderWhispers() {
              consort2.renderWhispers();
              if (ala.thePhoiNgau) {
                ala.thePhoiNgau.renderWhispers();
              }
            },
            onInfo() {
              consort2.onInfo();
              if (ala.thePhoiNgau) {
                ala.thePhoiNgau.render();
              }
            },
          };
        }
      }
      ctx.bus.emit("wedding:ready");
    }
    aiv(DATA_WEDDING_JSON)
      .then((result) => {
        Object.assign(data, result);
        al5 = yF(data);
        ald();
        emitWeddingReady();
      })
      .catch((error) => {
        ctx.bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu kết hôn" });
        console.error("wedding: không nạp được " + DATA_WEDDING_JSON, error);
      });
    ctx.socket.on(898, (reader) => {
      let spouseId = state.self.spouseId;
      state.self = readRecord59(reader);
      al3 = state.self.cooldownMs > 0 ? ctx.game.nowMs + state.self.cooldownMs : 0;
      if (state.self.spouseId === 0) {
        state.whispers = [];
        state.info = null;
      }
      emitWeddingSelf();
      if (consort && all()) {
        if (spouseId !== state.self.spouseId) {
          consort.request();
        }
        consort.render();
      }
    });
    ctx.socket.on(881, (reader) => {
      let record = {
        id: reader.i32(),
        head: reader.u8(),
        name: reader.str(),
        level: reader.u16(),
        guild: reader.str(),
        party: reader.u8(),
      };
      if (panels) {
        panels.propose.show(record);
      }
    });
    ctx.socket.on(883, (reader) => {
      let list = [];
      for (let alq = reader.u8(); alq > 0; alq--) {
        let id = reader.i32(),
          price = reader.i32();
        list.push({
          id: id,
          price: price,
          skill1: reader.i32(),
          skill2: reader.i32(),
          good1: reader.i32(),
          good2: reader.i32(),
        });
      }
      if (panels) {
        panels.setShop(list);
      }
    });
    ctx.socket.on(886, (reader) => {
      let record = {
          id: reader.i32(),
          head: reader.u8(),
          name: reader.str(),
          level: reader.u16(),
          guild: reader.str(),
          party: reader.u8(),
          jade: readRecord57(reader),
        },
        alq = reader.u16();
      buildTip(
        "propose:" + record.id,
        record.name,
        alq * 1000,
        () => panels && panels.affirm.show(record),
      );
    });
    ctx.socket.on(888, (reader) => {
      let alp = reader.u8(),
        alq = reader.str(),
        alr = reader.u8();
      if (reader.bad) {
        return;
      }
      let scene = ctx.scene,
        nowMs = ctx.game && Number.isFinite(ctx.game.nowMs) ? ctx.game.nowMs : 0;
      dF(scene, VALUE_304, nowMs);
      if (scene && typeof scene.shake == "function") {
        scene.shake(shake, shakePower, nowMs);
      }
      if (!!panels) {
        panels.propose.close();
        panels.affirm.close();
        for (let key of [...map.keys()]) {
          if (key.startsWith("propose:")) {
            alf(key);
          }
        }
        panels.success.show(al9(), alr, alq, alp);
        ctx.bus.emit("notice", {
          type: 0,
          text: api.t("WeddingMarriageSuccess_Mediator#成功结为夫妻", alq),
        });
      }
    });
    ctx.socket.on(890, (reader) => {
      state.info = getInfo(reader);
      if (consort) {
        consort.onInfo();
      }
      if (consort && all()) {
        consort.render();
      }
    });
    ctx.socket.on(892, (reader) => {
      let alp = reader.u8();
      if (alp === 0) {
        if (panels) {
          panels.whisper.show();
        }
        return;
      }
      if (alp === 3) {
        state.whispers = [];
        for (let alq = reader.u8(); alq > 0; alq--) {
          state.whispers.push(readRecord58(reader));
        }
      } else {
        if (alp === 1) {
          let record = readRecord58(reader);
          state.whispers.push(record);
          if (record.who === 2) {
            alg(WED_WHISPER, {
              title: api.t("#【新的耳边轻语】"),
              text:
                "<textformat leading='6'><font color='$0'>" +
                api.t("#您收到了一条来自于TA的新的耳边轻语。") +
                "</font></textformat>",
              button: api.t("#打开查看"),
              run: () => ctx.game.teamPanel && ctx.game.teamPanel.open("consort"),
            });
          }
        } else {
          if (alp === 2) {
            let als = reader.i32();
            state.whispers = state.whispers.filter((whisper) => whisper.id !== als);
          }
        }
      }
      if (consort && all()) {
        consort.renderWhispers();
      }
    });
    ctx.socket.on(894, (reader) => {
      let alp = reader.u8();
      if (alp === 2) {
        reader.i32();
        if (panels) {
          panels.setSwap(alp, 0);
        }
        if (state.self.flags & 4) {
          alg(WED_JADE, {
            title: api.t("#【定情玉佩升级】"),
            text: api.t("ImageLeadCanvas#恭喜您，您的定情玉佩已升级"),
            button: api.t("#取回1/2定情玉佩"),
            run: run,
          });
        }
        return;
      }
      let record = readRecord57(reader);
      if (panels) {
        panels.setSwap(alp, record.id);
      }
    });
    let alert = null;
    ctx.socket.on(896, (reader) => {
      let alp = reader.u8();
      if (alp === 1) {
        buildTip("divorce", api.t("WeddingTeam_Mediator#协议离婚"), 0, () => {
          let alq = (als) => () => {
              alert = null;
              api.send(895, (writer) => writer.u8(2).u8(als));
            },
            text = [];
          for (let als of buildRich(api.t("WeddingTeam_Mediator#TA提出了离婚分手请求"), [
            LABELS70.red,
            LABELS70.yellow,
          ]).children) {
            text.push(als.textContent);
          }
          alert = buildAlert6(ctx.ui, text, [
            { label: api.t("WeddingTeam_Mediator#同意离婚"), run: alq(1) },
            { label: api.t("WeddingTeam_Mediator#拒绝离婚"), run: alq(0) },
          ]);
        });
      } else {
        if (alp === 0) {
          alf("divorce");
          alh(WED_WHISPER);
          alh(WED_JADE);
          if (panels) {
            panels.closeAll();
          }
          if (state.self.flags & 4) {
            alg(WED_DIVORCE, {
              title: api.t("#【分手一样是朋友】"),
              text: api.t("ImageLeadCanvas#您的夫妻关系已经解散"),
              button: api.t("#取回1/2定情玉佩"),
              run: run,
            });
          } else {
            alh(WED_DIVORCE);
          }
        }
      }
    });
    ctx.bus.on("social:name-menu", ({ id, items, source }) => {
      if (!(!panels || id <= 0 || id === al8() || !LABELS25.includes(source))) {
        items.push({
          label: api.t("#求婚"),
          order: 9,
          run: () => api.send(880, (writer) => writer.i32(id)),
        });
      }
    });
    ctx.bus.on("wedding:propose", (payload) => {
      if (!(!payload || !panels || !(payload.id > 0) || payload.id === al8())) {
        payload.handled = true;
        api.send(880, (writer) => writer.i32(payload.id));
      }
    });
    ctx.bus.on("self:info", () => {
      for (let key of [...map.keys()]) {
        alf(key);
      }
      if (alert) {
        alert.close();
        alert = null;
      }
      Object.assign(state, kF());
      if (panels) {
        panels.closeAll();
      }
    });
    ctx.onKey("Escape", () => panels && panels.closeAll());
    ctx.game.wedding = {
      state: state,
      refresh: () => api.send(889),
      skill: (alo) => al5.skill(alo),
      songPhi: (id) => api.send(897, (writer) => writer.i32(id)),
      songPhiLeft: () => Math.max(0, al3 - ctx.game.nowMs),
      songPhiSkill: () =>
        state.self.spouseId === 0
          ? 0
          : state.self.skills.find((skill) => skill >= VALUE_6101 && skill <= VALUE_6107) || 0,
    };
  },
});
