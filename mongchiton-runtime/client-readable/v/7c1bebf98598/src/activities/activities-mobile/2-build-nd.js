import "./1-send-list.js";
import { a as buildI, b as buildT, c as getCuon, d as f } from "../activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  M as buildLopChuGiai,
  T as buildThanh,
  V as buildAbs,
  p as n,
  q as o,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { a as Retry } from "../../character/achievement-requests.js";
import {
  a as H,
  g as getBoxBtn,
  j as PACKET,
  l as VALUE_1,
  m as VALUE_2,
} from "../../ui-kit/activity-item-slot.js";
import { b as V, d as reward } from "../../rewards/welfare-art.js";
import { Dn, NUMBERS3, NUMBERS4, ot, sendBossInfo, sendList, sn } from "./1-send-list.js";
function buildNd(ctx) {
  let { socket, bus } = ctx;
  ctx.addStyle("css/m/hoat-dong.css");
  let now = () => performance.now(),
    a4 = (ao, ap) => socket.send(ao, ap),
    store = null,
    record = {},
    record2 = {},
    a8 = 0,
    win = null,
    the = null,
    timer = 0,
    index = -1,
    list = [],
    ae = null,
    af = null;
  bus.on("self:info", (payload) => {
    let serverTime = ctx.game && ctx.game.self ? ctx.game.self.serverTime : 0;
    if (payload && serverTime > 0) {
      a8 = serverTime - Date.now();
    }
  });
  function buildNd(vao) {
    let ap = ot.nd,
      retry = new Retry(now);
    buildI(vao, "nen-nd", 78, 130, 1124, 548);
    let ar = f(vao, reward, 88, 140);
    ar.el.classList.add("mhd-xam-anh");
    buildT(vao, ap.hint, "mhd-vang", 191, 157, 300);
    buildT(vao, ap.name, "mhd-ngoc mhd-giua", 98, 234.5, 200);
    buildT(vao, ap.grade, "mhd-ngoc mhd-giua", 310, 234.5, 96);
    buildT(vao, ap.once, "mhd-ngoc mhd-giua", 408, 234.5, 130);
    buildT(vao, ap.update, "mhd-xanh", 263, 641, 200);
    buildT(vao, ap.today, "mhd-vang", 610, 136, 200);
    let soElement = buildT(vao, "0", "mhd-so mhd-so-lon mhd-vang mhd-giua", 626, 163, 100, 34),
      abs = buildAbs({ x: 755, y: 158, tong: 10, sang: 0, buoc: 34, vao: vao }),
      nut = buildNut({
        chu: ap.check,
        kieu: "nho-vang",
        x: 1092,
        y: 150,
        w: 100,
        h: 40,
        onBam: () => a4(PACKET.ActiveCheck),
        vao: vao,
      }),
      aw = (index) => 606 + 83.3 * index,
      list = [];
    for (let index = 0; index < 7; index++) {
      let qua = buildI(vao, "ngay-qua", aw(index), 233, 83.3, 36),
        nay = buildI(vao, "ngay-nay", aw(index), 233, 83.3, 36),
        nhanThu = buildT(vao, ap.week[index], "mhd-ngoc mhd-giua", aw(index) + 10, 237.5, 63.3, 27),
        dau = buildI(vao, "dau", aw(index) + 41.65 - 11, 278, 22, 19),
        aJ = buildI(vao, "x", aw(index) + 41.65 - 9, 278, 18, 18);
      list.push({ qua: qua, nay: nay, nhanThu: nhanThu, dau: dau, xx: aJ });
    }
    let ay = NUMBERS3.map((x) => {
      let nen = n("div", "mhd-moc");
      o(nen, { x: x, y: 325, w: 144.5, h: 191 });
      vao.append(nen);
      let slot = n("div", "mk-abs");
      vao.append(slot);
      buildT(vao, ap.chestNeed, "mhd-vang mhd-giua", x + 12, 402, 120, 27);
      let soElement = buildT(vao, "", "mhd-so mhd-so-vua mhd-vang mhd-giua", x + 22, 428, 100, 27),
        btn = buildNut({
          chu: ap.chest,
          kieu: "nho-vang",
          x: x + 10,
          y: 466,
          w: 124.5,
          h: 40,
          tat: true,
          vao: vao,
        }),
        dau = buildI(vao, "tick-lon", x + 54, 466, 36, 36);
      return { nen: nen, slot: slot, so: soElement, btn: btn, dau: dau, x: x };
    });
    ay.forEach((item, index) =>
      item.btn.addEventListener("click", () =>
        a4(PACKET.ChestClaim, (writer) => writer.u8(index + 1)),
      ),
    );
    buildT(vao, ap.rewardTitle, "mhd-ngoc mhd-giua", 791, 531, 213);
    let motaDaiElement = buildT(vao, "", "mhd-mota-dai", 603, 566, 589, 100);
    ap.rewardNote.forEach((textContent) => motaDaiElement.append(H("div", "", textContent)));
    let cuon = getCuon({ x: 88, y: 270, w: 485, h: 355, vao: vao });
    cuon.el.classList.add("mhd-cuon-phai");
    function buildNv(tasks) {
      cuon.noi.textContent = "";
      tasks.forEach((task) => {
        let aM = task.done >= task.max,
          buff = getBuff(H("div", "mhd-nv" + (aM ? " is-xong" : "")), 450, 40, { y: 4 });
        buff.append(
          H("span", "mhd-nv-ten mhd-cat", task.name),
          H("span", "mhd-nv-so", task.done + "/" + task.max),
          H("span", "mhd-nv-diem", String(task.score)),
          H("i", "mhd-nv-tick"),
        );
        if (task.tip) {
          buff.dataset.vlTap = "1";
          buff.addEventListener("click", () =>
            buildLopChuGiai({ neo: buff, w: 489, dong: [{ chu: task.tip, kieu: "mo-ta" }] }),
          );
        }
        cuon.noi.append(buff);
      });
      cuon.capNhat();
    }
    function aC() {
      return (new Date(Date.now() + a8 + 7 * 3600000).getUTCDay() + 6) % 7;
    }
    function buildXamAnh() {
      let active = store && store.active;
      if (!active) {
        return;
      }
      retry.answered();
      ar.el.classList.toggle("mhd-xam-anh", !active.vip);
      soElement.textContent = String(active.score);
      abs.datSang(Math.round(10 * Math.min(active.max > 0 ? active.score / active.max : 0, 1)));
      nut.datChu(active.checked ? ap.checked : ap.check);
      nut.datTat(active.checked);
      let aL = aC();
      list.forEach((item, index) => {
        let aO = (active.week & (1 << index)) !== 0,
          aP = !aO && index < aL;
        item.qua.classList.toggle("hidden", !aP);
        item.nay.classList.toggle("hidden", index !== aL);
        item.nhanThu.classList.toggle("mhd-do-thu", index === aL);
        item.nhanThu.classList.toggle("mhd-toi", aP);
        item.dau.classList.toggle("hidden", !aO);
        item.xx.classList.toggle("hidden", !aP);
      });
      active.chests.forEach((chest, index) => {
        let aO = ay[index];
        if (aO) {
          aO.nen.className =
            "mhd-moc " +
            (chest.state === VALUE_2 ? "is-xong" : chest.state === VALUE_1 ? "is-nhan" : "is-chua");
          aO.slot.textContent = "";
          f(aO.slot, chest.reward, aO.x + 42, 335);
          aO.so.textContent = String(chest.need);
          aO.btn.classList.toggle("hidden", chest.state === VALUE_2);
          aO.btn.datTat(chest.state !== VALUE_1);
          aO.dau.classList.toggle("hidden", chest.state !== VALUE_2);
        }
      });
      buildNv(active.tasks);
    }
    return {
      ve: buildXamAnh,
      hien: () => {
        retry.ask();
        a4(PACKET.ActiveInfo);
      },
      tick: () => {
        if (retry.due()) {
          a4(PACKET.ActiveInfo);
        }
      },
    };
  }
  function buildOl(pane) {
    let ap = ot.ol,
      retry = new Retry(now);
    buildI(pane, "nen-ol", 79, 129, 1123, 549);
    buildT(pane, ap.dayTitle, "mhd-tieu", 198, 137, 232, 33);
    buildT(pane, ap.loginTitle, "mhd-tieu", 751, 137, 261, 33);
    let list = [],
      as = Dn.map(([x, y]) => {
        let olElement = o(n("div", "mhd-ol"), { x: x, y: y, w: 220, h: 235 });
        pane.append(olElement);
        return olElement;
      }),
      au = NUMBERS4.map((y) => {
        let dnElement = o(n("div", "mhd-dn"), { x: 569, y: y, w: 623, h: 80 });
        pane.append(dnElement);
        return dnElement;
      }),
      list2 = [],
      aw = Dn.map(() => n("div", "mk-abs"));
    aw.forEach((item) => pane.append(item));
    let ax = NUMBERS4.map(() => n("div", "mk-abs"));
    ax.forEach((item) => pane.append(item));
    buildT(pane, ap.weekOnline, "mhd-reu mhd-giua", 817.5, 478, 126);
    let soElement = buildT(pane, ap.days(0), "mhd-so mhd-vang mhd-giua", 760, 521, 240, 27),
      buildMotaDai = (x, w, aM, aN) => {
        buildT(pane, "", "mhd-mota-dai", x, 565, w, 100).append(
          H("span", "mhd-cam", aM + "\x20"),
          document.createTextNode(aN),
        );
      };
    buildMotaDai(569, 306.5, ap.dayNote[0], ap.dayNote[1]);
    buildMotaDai(885.5, 306.5, ap.weekNote[0], ap.weekNote[1]);
    let hopQuaElement = o(n("div", "mhd-hop-qua hidden"), { x: 590, y: 476, w: 190, h: 76 }),
      boxBtn = getBoxBtn(H("button", "dl-giftbox", "Quà tặng"), V.giftBox);
    boxBtn.type = "button";
    getBuff(boxBtn, 58, 62);
    boxBtn.setAttribute("aria-label", "Hộp quà online");
    let hopChuElement = H("div", "mhd-hop-chu mhd-vang"),
      now2 = 0;
    boxBtn.addEventListener("click", () => {
      if (!boxBtn.disabled) {
        now2 = now();
        boxBtn.disabled = true;
        a4(PACKET.BoxClaim);
      }
    });
    hopQuaElement.append(boxBtn, hopChuElement);
    pane.append(hopQuaElement);
    let choNhanElement = o(n("div", "mhd-cho-nhan hidden"), { x: 960, y: 474, w: 232, h: 80 }),
      camElement = H("div", "mhd-cam", ap.pending),
      slot = n("div", "mhd-cho-o");
    choNhanElement.append(camElement, slot);
    pane.append(choNhanElement);
    function veHop() {
      if (!store) {
        return;
      }
      let aK = store.boxLeft(now()) >= 0;
      now2 = 0;
      hopQuaElement.classList.toggle("hidden", !aK);
      let pending = store.pending;
      choNhanElement.classList.toggle("hidden", pending.length === 0);
      slot.textContent = "";
      pending
        .slice(0, 3)
        .forEach((reward, index) =>
          f(
            slot,
            reward,
            index * 50,
            0,
            () => a4(PACKET.PendingTake, (writer) => writer.i32(reward.id)),
            44,
          ),
        );
      tick();
    }
    function buildOl() {
      let online = store && store.online;
      if (!online) {
        return;
      }
      retry.answered();
      let aL = Math.floor(online.seconds / 60);
      list.length = 0;
      list2.length = 0;
      online.tiers.slice(0, 4).forEach((tier, index) => {
        let [first, second] = Dn[index],
          aQ = online.seconds >= tier.minutes * 60;
        as[index].className = "mhd-ol " + (aQ ? "is-xong" : "is-chua");
        let vao = aw[index];
        vao.textContent = "";
        buildT(
          vao,
          ap.tier(tier.minutes),
          "mhd-tieu-nho mhd-giua mhd-cat",
          first + 10,
          second + 15,
          200,
        );
        buildT(vao, ap.progress, "mhd-vang-gd mhd-giua", first + 86, second + 52, 48);
        buildThanh({
          x: first + 10,
          y: second + 84,
          w: 200,
          h: 8,
          giaTri: Math.min(aL, tier.minutes),
          toiDa: tier.minutes,
          mau: aQ ? "xanh" : "do",
          vao: vao,
        });
        if (tier.rewards.length > 0) {
          f(vao, { ...tier.rewards[0], count: 0 }, first + 80, second + 109);
        }
        if (aQ) {
          buildI(vao, "muc-tu-dong", first - 6, second + 179, 249, 42);
          buildT(vao, ap.auto, "mhd-ngoc mhd-giua", first + 34, second + 186, 152);
          list.push(null);
        } else {
          list.push({
            e: buildT(vao, "", "mhd-do-tuoi mhd-giua", first + 10, second + 186, 200),
            tr: tier,
          });
        }
      });
      online.logins.slice(0, 3).forEach((login, index) => {
        let aO = NUMBERS4[index],
          aP = login.state === VALUE_2,
          aQ = online.loginDays >= login.day;
        au[index].className = "mhd-dn " + (aP ? "is-xong" : aQ ? "is-nhan" : "is-chua");
        let vao = ax[index];
        vao.textContent = "";
        buildT(
          vao,
          ap.login(login.day),
          aQ && !aP ? "mhd-tieu-nho" : "mhd-vang",
          589,
          aO + 10,
          200,
        );
        buildT(vao, ap.progress, aQ && !aP ? "mhd-vang-gd" : "mhd-xanh-nhat", 579, aO + 42, 48);
        buildThanh({
          x: 634,
          y: aO + 52,
          w: 165,
          h: 8,
          giaTri: Math.min(online.loginDays, login.day),
          toiDa: login.day,
          chu: "so",
          mau: aQ ? "xanh" : "do",
          vao: vao,
        });
        login.rewards.forEach((reward, index) => {
          let aU = f(vao, reward, 809 + 65 * index, aO + 10);
          aU.el.classList.add("mhd-dn-o");
          aU.el.style.setProperty("--hd-k", String(index));
        });
        if (aP) {
          buildI(vao, "muc-da-nhan", 1009, aO + 21, 201, 42);
          buildT(vao, ap.claimed, "mhd-ngoc mhd-giua", 1051, aO + 28, 105);
        } else {
          buildNut({
            chu: ap.claim,
            kieu: aQ ? "nho-vang" : "nho",
            x: 1033,
            y: aO + 20,
            w: 135,
            h: 40,
            tat: !aQ,
            onBam: aQ ? () => a4(PACKET.LoginClaim, (writer) => writer.i32(login.day)) : undefined,
            vao: vao,
          });
        }
      });
      soElement.textContent = ap.days(online.loginDays);
      tick();
    }
    function tick() {
      if (retry.due()) {
        a4(PACKET.OnlineInfo);
      }
      if (!store) {
        return;
      }
      let now3 = now(),
        aL = store.boxLeft(now3);
      hopChuElement.textContent =
        aL > 0 ? Math.floor(aL / 60) + " phút " + (aL % 60) + " giây" : "";
      let aM = now2 > 0 && now3 - now2 < 3000,
        aN = boxBtn;
      aN.disabled = aL !== 0 || aM;
      aN.classList.toggle("is-ready", aL === 0);
      aN.classList.toggle("is-wait", aL > 0);
      let online = store.online;
      if (online) {
        let aP = Math.max(0, Math.floor((now3 - store.onlineAt) / 1000));
        list.forEach((item) => {
          if (item) {
            item.e.textContent = ap.left(Math.max(0, item.tr.minutes * 60 - online.seconds - aP));
          }
        });
      }
    }
    return {
      ve: buildOl,
      veHop: veHop,
      tick: tick,
      hien: () => {
        retry.ask();
        a4(PACKET.OnlineInfo);
      },
    };
  }
  function buildTheHd() {
    win = getWin({
      tieuDe: "Hoạt động",
      x: 47,
      y: 39,
      w: 1185,
      h: 669,
      tieuDeW: 327,
      onDong: onDong,
    });
    buildBang({ x: 68, y: 120, w: 1144, h: 568, vao: win.el });
    the = getThe({
      ds: sn.map((item) => item.chu),
      x: 67,
      y: 72,
      buoc: 191,
      vao: win.el,
      onChon: (index) => ak(index),
    });
    the.nodes.forEach((node, index) => {
      node.classList.add("mhd-the-hd");
      node.classList.toggle("mhd-the-dai", !!sn[index].dai);
      node.append(n("i", "mhd-cham hidden"));
    });
    sn.forEach((item, index) => {
      let pane = n("div", "mhd-pane hidden");
      win.el.append(pane);
      if (item.tab) {
        list[index] = sendList({
          tab: item.tab,
          pane: pane,
          socket: socket,
          bus: bus,
          now: now,
          dong: () => win.dong(),
        });
        if (record[item.key]) {
          list[index].nap(record[item.key]);
        }
      } else {
        if (item.key === "boss") {
          list[index] = sendBossInfo({ pane: pane, socket: socket, bus: bus, now: now, ctx: ctx });
          if (record.boss) {
            list[index].nap(record.boss);
          }
        } else {
          if (item.key === "active") {
            ae = buildNd(pane);
            list[index] = ae;
            ae.ve();
          } else {
            af = buildOl(pane);
            list[index] = af;
            af.ve();
            af.veHop();
          }
        }
      }
      list[index].pane = pane;
    });
    aj();
  }
  function aj() {
    if (the) {
      the.nodes.forEach((node, index) =>
        node.querySelector(".mhd-cham").classList.toggle("hidden", !record2[sn[index].key]),
      );
    }
  }
  function ak(index2) {
    if (index >= 0 && list[index]) {
      list[index].pane.classList.add("hidden");
    }
    index = index2;
    the.datChon(index2);
    list[index2].pane.classList.remove("hidden");
    list[index2].hien();
  }
  function onDong() {
    ctx.bus.emit("daily:active-closed");
    clearInterval(timer);
    timer = 0;
  }
  function am(panel) {
    if (!win) {
      buildTheHd();
    }
    let index2 = Math.max(
        0,
        sn.findIndex((item) => item.key === panel),
      ),
      aq = win.mo;
    win.hien();
    if (!aq || index !== index2) {
      ak(index2);
    } else {
      list[index2].hien();
    }
    if (!timer) {
      timer = setInterval(
        () => list.forEach((item, index2) => index2 === index && item.tick && item.tick()),
        1000,
      );
    }
  }
  bus.on("daily:open", (payload) => {
    if (payload && sn.some((item) => item.key === payload.panel)) {
      am(payload.panel);
    }
  });
  bus.on("daily:data", (payload) => {
    store = payload.store;
    if (win) {
      if (payload.what === "active" && ae) {
        ae.ve();
      } else {
        if (payload.what === "online" && af) {
          af.ve();
        } else {
          if ((payload.what === "box" || payload.what === "pending") && af) {
            af.veHop();
          }
        }
      }
    }
  });
  bus.on("activity:data", (payload) => {
    if (!payload) {
      return;
    }
    let key =
      payload.kind === "boss"
        ? "boss"
        : (sn.find((item) => item.tab === payload.data.tab) || {}).key;
    if (!key) {
      return;
    }
    record[key] = payload.data;
    let index = sn.findIndex((item) => item.key === key);
    if (win && list[index]) {
      list[index].nap(payload.data);
    }
  });
  bus.on("activity:dot", (payload) => {
    if (payload && payload.dots) {
      Object.assign(record2, payload.dots);
      aj();
    }
  });
  bus.on("daily:hint", (payload) => {
    record2 = {
      ...record2,
      active: !!payload.active,
      online: !!(payload.login || payload.pending || payload.box),
    };
    aj();
  });
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      record2 = {};
      aj();
    }
  });
}
export { buildNd };
