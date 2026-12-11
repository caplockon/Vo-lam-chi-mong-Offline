import "./120-may-view.js";
import { a as PACKET27, c as NUMBERS71 } from "../war-mount/war-mount-window.js";
import { l as agb } from "../items/item-store.js";
import { v as VALUE_374 } from "../core/core-packets.js";
import { a as akH, b as akI, d as khe } from "../core/environment.js";
import { qk } from "./090-build-window.js";
import {
  DRUG_TYPE_16,
  ID_1019,
  LABELS57,
  NUMBERS64,
  VALUE_07,
  VALUE_1110,
  VALUE_150005,
  VALUE_165,
  VALUE_180000,
  VALUE_20008,
  VALUE_25006,
  VALUE_284,
  VALUE_3000004,
  VALUE_300018,
  VALUE_31000,
  VALUE_337,
  VALUE_338,
  VALUE_362,
  VALUE_414,
  VALUE_415,
  VALUE_462,
  VALUE_500010,
  VALUE_50008,
  VALUE_50009,
  VALUE_600002,
  VALUE_618,
  VALUE_619,
  VALUE_620,
  VALUE_7,
  VALUE_80009,
  VALUE_817,
  VALUE_818,
  Xdt,
  aut,
  d7,
  out,
  set13,
  sut,
  zdt,
} from "./120-may-view.js";
var ChienView = class {
  constructor(env) {
    this.env = env;
    this.tc = akH(null);
    this.khoaTc = JSON.stringify(this.tc);
    this.vaoLuc = -1;
    this.daGui = {};
    this.luuTreoLuc = -1 / 0;
    this.veThanhLuc = -1 / 0;
    this.nghiDen = 0;
    this.danhLuc = -1;
    this.phuTruoc = -1;
    this.thuVeLuc = -1 / 0;
    this.lanVe = 0;
    this.danhDau = -1;
    this.quaiLuc = -1 / 0;
    this.quaiDu = new Set();
    this.hien = new Set();
    this.nha = new WeakMap();
    this.donDau = -1;
    this.taDanhQ = new WeakSet();
    this.vet = new WeakMap();
    this.lanDoi = 0;
    this.timLuc = -1 / 0;
    this.lanTim = 0;
    this.dangDi = false;
    this.goc = null;
    this.banDo = 0;
    this.doiBanDo = null;
    this.dung = "";
    this.coThuoc = false;
    this.ta = 0;
    this.taChay = false;
    this.lan = 0;
    this.thuLuc = 0;
    this.xongDong = "";
    this.bai = null;
    this.chu = "";
    this.nghe = false;
  }
  dat(al1) {
    let al2 = akH(al1),
      json = JSON.stringify(al2);
    if (json !== this.khoaTc) {
      this.tc = al2;
      this.khoaTc = json;
      this.dung = "";
      this.lan = 0;
      this.thuLuc = 0;
      this.luuTreoLuc = -1 / 0;
      if (!al2.bat) {
        this.nghiDen = 0;
        this.danhLuc = -1;
      }
    }
  }
  vaoGame(vaoLuc) {
    if (this.vaoLuc < 0) {
      this.vaoLuc = vaoLuc;
      this.env.send(PACKET27.Save, (writer) => writer.u8(VALUE_165).i32(1));
      this.mucBanDaTab = true;
    }
  }
  roiGame() {
    this.vaoLuc = -1;
    this.daGui = {};
    this.ta = 0;
    this.taChay = false;
    this.dung = "";
    this.coThuoc = false;
    this.nghiDen = 0;
    this.danhLuc = -1;
    this.quaiDu.clear();
    this.hien.clear();
    this.bai = null;
    this.env.bo.tamNghi(false);
  }
  coTrain(payload, spotLevel) {
    if (!(!this.bai || !payload || !Array.isArray(payload.spots))) {
      this.bai = {
        ds: qk(payload, spotLevel, this.env.khe === undefined ? khe : this.env.khe),
        xin: false,
      };
    }
  }
  biDanh(now) {
    let al2 = this.tc.v;
    if (!(!this.tc.bat || al2.biDanh !== 3 || this.vaoLuc < 0 || now < this.nghiDen || this.dung)) {
      if (this.danhLuc < 0) {
        if (!this.demPhu().n) {
          this.env.alarm("tro-chien", { cach: "ve", chu: "Không có Hồi Thành Phù để về thành" });
          return;
        }
        this.phuTruoc = -1;
        this.thuVeLuc = -1 / 0;
        this.lanVe = 0;
        this.danhDau = now;
        this.quaiLuc = -1 / 0;
        this.lanDoi = 0;
        this.timLuc = -1 / 0;
        this.donDau = -1;
        this.dangDi = false;
        let main = this.env.game.scene && this.env.game.scene.main;
        this.goc = main ? [main.tx, main.ty] : null;
        this.banDo = this.env.game.sceneId;
        this.doiBanDo = null;
        this.thoiHet();
        this.env.alarm("tro-chien", {
          chu: "Bị người chơi đánh: thôi đánh quái, ra chỗ vắng quái chờ thoát chiến đấu rồi về thành",
        });
      }
      this.danhLuc = now;
    }
  }
  quaiDanh(now, char) {
    if (char) {
      let main = this.env.game.scene && this.env.game.scene.main,
        al4 = main ? [main.tx, main.ty] : null,
        al5 = this.vet.get(char);
      if (!al5 || al5.luc < this.danhDau - 5000) {
        this.vet.set(char, { luc: now, p0: al4, p1: al4 });
      } else {
        al5.luc = now;
        al5.p1 = al4 || al5.p1;
      }
      if (char.cfgId) {
        (this.taDanhQ.has(char) ? this.hien : this.quaiDu).add(char.cfgId);
      }
    }
    if (this.danhLuc >= 0) {
      this.danhLuc = Math.max(this.danhLuc, now);
      this.quaiLuc = now;
      this.donDau = this.donDau < 0 ? now : this.donDau;
    }
  }
  taDanh(char, al2) {
    if (char) {
      this.taDanhQ.add(char);
    }
    if (al2 && this.danhLuc >= 0) {
      this.danhLuc = Math.max(this.danhLuc, al2);
    }
  }
  ghiNha() {
    let scene = this.env.game.scene;
    if (scene && scene.chars) {
      for (let char of scene.chars.values()) {
        if (char && char.kind === VALUE_374 && !this.nha.has(char)) {
          this.nha.set(char, [char.tx, char.ty]);
        }
      }
    }
  }
  vungQuai(scene) {
    let cung = [],
      mem = [];
    for (let char of scene.chars.values()) {
      if (!char || char.kind !== VALUE_374 || char.dead) {
        continue;
      }
      let al5 = this.nha.get(char) || [char.tx, char.ty],
        al6 = this.vet.get(char);
      if (al6 && al6.luc >= this.danhDau - 5000) {
        mem.push(...this.nhaCo(al6, al5));
      } else {
        if (this.quaiDu.has(char.cfgId) || !this.hien.has(char.cfgId)) {
          cung.push(
            [char.tx, char.ty, VALUE_284 * VALUE_284],
            [al5[0], al5[1], VALUE_284 * VALUE_284],
          );
        }
      }
    }
    return { cung: cung, mem: mem };
  }
  nhaCo(al1, al2) {
    let al3 = VALUE_362 - 1,
      list = [];
    if (al1.p1) {
      let [first, second] = al1.p1,
        [first2, second2] = al1.p0 || al1.p1;
      for (let al9 = second - al3; al9 <= second + al3; al9 += 5) {
        for (let ala = first - al3; ala <= first + al3; ala += 5) {
          if (
            (ala - first) ** 2 + (al9 - second) ** 2 <= al3 * al3 &&
            (ala - first2) ** 2 + (al9 - second2) ** 2 <= al3 * al3
          ) {
            list.push([ala, al9, VALUE_362 * VALUE_362]);
          }
        }
      }
    }
    return list.length ? list : [[...(al1.p1 || al2), VALUE_362 * VALUE_362]];
  }
  diChoVang(scene, { cung, mem }) {
    let game = this.env.game,
      main = scene.main,
      trans = (scene.info && scene.info.trans) || [],
      al7 = (ali, alj) =>
        trans.some((tran) => Math.max(Math.abs(ali - tran.x), Math.abs(alj - tran.y)) <= VALUE_414),
      al8 = (route) => {
        for (let alj = 0; alj < route.length; alj += 2) {
          if (al7(route[alj], route[alj + 1])) {
            return true;
          }
        }
        return false;
      },
      goc = this.goc || (this.goc = [main.tx, main.ty]),
      ala = (cung, alj, alk) =>
        cung.reduce(
          (total, [first, second, third]) =>
            Math.min(total, (alj - first) ** 2 + (alk - second) ** 2 - third),
          1 / 0,
        ),
      list = [];
    for (let ali of NUMBERS64) {
      for (let index = 0; index < 16; index++) {
        let alk = scene.grid.nearestWalkable(
          Math.round(main.tx + ali * Math.cos((index * Math.PI) / 8)),
          Math.round(main.ty + ali * Math.sin((index * Math.PI) / 8)),
        );
        if (
          alk &&
          !al7(alk[0], alk[1]) &&
          (alk[0] - goc[0]) ** 2 + (alk[1] - goc[1]) ** 2 <= VALUE_462 * VALUE_462
        ) {
          list.push({ d: alk, c: ala(cung, alk[0], alk[1]), m: ala(mem, alk[0], alk[1]) });
        }
      }
    }
    let list2 = list.filter((item) => item.c >= 0),
      list3 = list2.filter((item) => item.m >= 0),
      ale = ala(cung, main.tx, main.ty),
      list4 = [
        ...list3,
        ...list2.filter((item) => item.m < 0).sort((left, right) => right.m - left.m),
        ...list
          .filter((item) => item.c < 0 && item.c > ale)
          .sort((left, right) => right.c - left.c),
      ],
      alg = list4.length ? (this.lanTim * VALUE_619) % list4.length : 0,
      alh = [...list4.slice(alg), ...list4.slice(0, alg)].slice(0, VALUE_619).some(({ d: all }) => {
        let route = game.findRoute(all[0], all[1], VALUE_80009);
        return (
          !!route &&
          route.length >= 4 &&
          route.length <= 2 * zdt &&
          !al8(route) &&
          game.moveTo(all[0], all[1])
        );
      });
    this.lanTim = alh ? 0 : this.lanTim + 1;
    return alh;
  }
  tranhQuai(thuVeLuc) {
    let game = this.env.game,
      scene = game.scene,
      main = scene && scene.main;
    if (this.banDo !== game.sceneId) {
      this.doiBanDo = this.doiBanDo || { tu: this.banDo, den: game.sceneId, luc: thuVeLuc };
      this.dangDi = false;
      return;
    }
    if (!main || main.path || !scene.chars || !scene.grid || typeof game.moveTo != "function") {
      return;
    }
    if (this.dangDi) {
      this.dangDi = false;
      this.donDau = -1;
    }
    if (thuVeLuc - this.quaiLuc >= VALUE_25006) {
      this.donDau = -1;
    }
    let al5 = this.vungQuai(scene),
      al6 = al5.cung.every(
        ([first, second, third]) => (main.tx - first) ** 2 + (main.ty - second) ** 2 >= third,
      ),
      al7 = thuVeLuc - this.quaiLuc < VALUE_25006,
      al8 = al7 && this.donDau >= 0 && thuVeLuc - this.donDau >= VALUE_500010;
    if (!(
      !al7 ||
      (al6 && !al8) ||
      (al6 && this.lanDoi >= VALUE_817) ||
      thuVeLuc - this.timLuc < VALUE_20008
    )) {
      this.timLuc = thuVeLuc;
      if (this.diChoVang(scene, al5)) {
        this.lanDoi += al6 ? 1 : 0;
        this.dangDi = true;
      }
    }
  }
  thongBao(text, now) {
    let match = this.danhLuc >= 0 && Xdt.exec(String(text || ""));
    if (match) {
      this.danhLuc = now - VALUE_31000 + (Number(match[1]) + 1) * 1000;
      this.thuVeLuc = -1 / 0;
    }
  }
  demPhu() {
    let store = this.env.game.items && this.env.game.items.store,
      phu =
        store && store.slots
          ? [...store.slots.values()].filter(
              (slot) => slot && slot.id === ID_1019 && !agb(slot.slot),
            )
          : [];
    return { store: store, phu: phu, n: phu.reduce((total, al4) => total + (al4.count | 0), 0) };
  }
  veKhiBiDanh(thuVeLuc) {
    let al2 = this.tc.v,
      { store, phu, n: phuTruoc } = this.demPhu();
    this.thoiHet();
    if ((this.phuTruoc >= 0 && phuTruoc < this.phuTruoc) || set13.has(this.env.game.sceneId)) {
      this.danhLuc = -1;
      this.nghiDen = thuVeLuc + al2.nghiPhut * 60000;
      this.env.alarm("tro-chien", {
        cach: "ve",
        chu: "Đã về thành, nghỉ " + al2.nghiPhut + " phút",
      });
      return;
    }
    if (thuVeLuc - this.danhDau >= VALUE_180000) {
      this.danhLuc = -1;
      this.env.alarm("tro-chien", {
        cach: "ve",
        chu: "Không về thành được: quá 3 phút vẫn chưa thoát chiến đấu, chơi tiếp",
      });
      return;
    }
    let al6 = VALUE_31000 - (thuVeLuc - this.danhLuc);
    if (al6 > 0) {
      this.tranhQuai(thuVeLuc);
      this.chu =
        (this.dangDi ? "Đang tìm chỗ vắng quái… " : "") +
        ("Đang chờ hết khoá truyền tống: còn " + Math.ceil(al6 / 1000) + " giây");
      return;
    }
    if (!phuTruoc || this.lanVe >= VALUE_618) {
      this.danhLuc = -1;
      this.env.alarm("tro-chien", {
        cach: "ve",
        chu: phuTruoc
          ? "Không về thành được bằng Hồi Thành Phù"
          : "Không có Hồi Thành Phù để về thành",
      });
      return;
    }
    this.chu = "Bị người chơi đánh: đang dùng Hồi Thành Phù về thành";
    if (thuVeLuc - this.thuVeLuc >= VALUE_50009) {
      this.thuVeLuc = thuVeLuc;
      this.phuTruoc = phuTruoc;
      this.lanVe++;
      store.use(phu[0].slot);
    }
  }
  baoBaoVat() {
    return this.tc.bat && this.tc.v.baoVat;
  }
  buoc(now) {
    let { game, bo: al3 } = this.env;
    if (
      !(this.vaoLuc < 0) &&
      (this.tc.bat && this.tc.v.biDanh === 3 && this.ghiNha(), !(now - this.vaoLuc < VALUE_300018))
    ) {
      if (!this.tc.bat) {
        if (this.ta) {
          this.dungTa();
        }
        al3.tamNghi(false);
        this.chu = "";
        return;
      }
      if (game.xserver && game.xserver.onHost) {
        this.chu = "Máy chủ liên thông: Trợ chiến tạm nghỉ";
        return;
      }
      this.apThietLap(now);
      this.anToan(now);
      if (this.dung) {
        al3.tamNghi(true);
        this.chu = "Đã dừng: " + this.dung;
        return;
      }
      if (!(this.danhLuc >= 0 && (this.veKhiBiDanh(now), this.danhLuc >= 0))) {
        if (now < this.nghiDen) {
          al3.tamNghi(true);
          this.chu = "Về thành nghỉ, còn " + Math.ceil((this.nghiDen - now) / 60000) + " phút";
          return;
        }
        this.dieuKhien(now);
      }
    }
  }
  apThietLap(luuTreoLuc) {
    let { game, send } = this.env,
      al4 = this.tc.v,
      auto = game.auto;
    if (
      auto &&
      auto.state &&
      auto.state.ready &&
      typeof auto.saveQuiet == "function" &&
      luuTreoLuc - this.luuTreoLuc >= VALUE_50008
    ) {
      let cfg = aut(auto.state.cfg, al4);
      if (Object.keys(cfg).some((key) => cfg[key] !== auto.state.cfg[key])) {
        this.luuTreoLuc = luuTreoLuc;
        auto.saveQuiet(cfg);
      }
    }
    let general = game.trochien && game.trochien.general;
    if (general && typeof general.set == "function") {
      this.ngheTongQuat(general);
      general.set(VALUE_07, !!al4.moiChieu);
      general.set(VALUE_338, !!al4.lenNgua);
      general.set(VALUE_415, !!al4.daMai);
      general.set(VALUE_1110, !!al4.beQuan);
      for (let al8 of [VALUE_620, VALUE_7, VALUE_818]) {
        general.set(al8, !!al4.chanMoi);
      }
    }
    for (let [key, entry] of Object.entries(out(al4))) {
      if (this.daGui[key] !== entry) {
        this.daGui[key] = entry;
        send(PACKET27.Save, (writer) => writer.u8(Number(key)).i32(entry));
      }
    }
  }
  ngheTongQuat(general) {
    if (!(this.nghe || typeof general.onChange != "function")) {
      this.nghe = true;
      general.onChange((al2) => {
        let moiChieu = !!general.on(VALUE_07);
        if (al2 && this.tc.bat && moiChieu !== !!this.tc.v.moiChieu) {
          this.tc.v.moiChieu = moiChieu;
          this.khoaTc = JSON.stringify(this.tc);
          if (typeof this.env.doiTc == "function") {
            this.env.doiTc({ moiChieu: moiChieu });
          }
        }
      });
    }
  }
  anToan(now) {
    if (this.dung) {
      return;
    }
    let { game } = this.env,
      al3 = this.tc.v,
      al4 = (game.attr && game.attr.level) | 0,
      items = game.items,
      store = items && items.store;
    if (al3.datCap && al4 >= al3.datCapSo) {
      this.dungHan(now, "Đạt cấp " + al3.datCapSo, false);
    } else {
      if (
        al3.tuiDay &&
        store &&
        typeof store.freeSlots == "function" &&
        store.slots &&
        store.slots.size > 0 &&
        store.freeSlots() <= 0
      ) {
        this.dungHan(now, "Túi đầy", true);
      } else {
        if (al3.hetThuoc && store && store.slots) {
          if (this.demThuocMau(store) > 0) {
            this.coThuoc = true;
          } else {
            if (this.coThuoc) {
              this.dungHan(now, "Hết thuốc máu", true);
            }
          }
        }
      }
    }
  }
  demThuocMau(store) {
    let al2 = 0;
    for (let slot of store.slots.values()) {
      let al4 = slot && !agb(slot.slot) ? store.def(slot.id) : null;
      if (al4 && al4.drugType === DRUG_TYPE_16) {
        al2 += slot.count | 0;
      }
    }
    return al2;
  }
  dungHan(veThanhLuc, al2, al3) {
    this.dung = al2 + (al3 ? ", về thành" : "");
    this.thoiHet();
    if (al3) {
      this.veThanh(veThanhLuc);
    }
    this.env.alarm("tro-chien", { chu: "Đã dừng: " + this.dung });
  }
  thoiHet() {
    let { game, send, bo: al3 } = this.env;
    al3.tamNghi(true);
    let status = game.trochien && game.trochien.status;
    if (status && status.isRunning) {
      send(PACKET27.Stop);
    }
    this.ta = 0;
    this.taChay = false;
    if (game.auto && game.auto.state && game.auto.state.isStart) {
      game.auto.stop();
    }
    let selfPlay = game.auto && game.auto.selfPlay;
    if (selfPlay && selfPlay.state && selfPlay.state.on) {
      selfPlay.off();
    }
  }
  veThanh(veThanhLuc) {
    if (veThanhLuc - this.veThanhLuc < VALUE_600002) {
      return;
    }
    this.veThanhLuc = veThanhLuc;
    let store = this.env.game.items && this.env.game.items.store,
      slot =
        store && store.slots
          ? [...store.slots.values()].find((slot) => slot && slot.id === ID_1019 && !agb(slot.slot))
          : null;
    if (slot) {
      store.use(slot.slot);
    } else {
      this.env.alarm("tro-chien", { chu: "Không có Hồi Thành Phù để về thành" });
    }
  }
  muon() {
    let al1 = akI(this.tc.lich, (this.env.clock || Date.now)());
    return al1
      ? al1.tu + al1.den + al1.viec === this.xongDong
        ? ""
        : al1.viec
      : ((this.xongDong = ""), this.tc.v.train && this.env.bo.chiConTreo() ? "train" : "");
  }
  dieuKhien(now) {
    let { game, bo: al3 } = this.env,
      al4 = this.muon(),
      status = (game.trochien && game.trochien.status) || { isRunning: false, mode: 0 };
    if (!al4) {
      if (this.ta) {
        this.dungTa();
      }
      al3.tamNghi(false);
      this.chu = "";
      return;
    }
    al3.tamNghi(true);
    let al6 = sut[al4],
      al7 = LABELS57[al4],
      al8 =
        al6 === NUMBERS71.TRAIN &&
        this.ta === NUMBERS71.TRAIN &&
        status.mode === NUMBERS71.SAN_LUNG;
    if (status.isRunning && (status.mode === al6 || al8)) {
      this.ta = al6;
      this.taChay = true;
      this.lan = 0;
      this.chu = al7 + ":\x20" + (status.statusText || "đang chạy");
      return;
    }
    if (this.ta === al6 && this.taChay && !status.isRunning) {
      this.taChay = false;
      this.ta = 0;
      if (al4 !== "train") {
        let ala = akI(this.tc.lich, (this.env.clock || Date.now)());
        this.xongDong = ala ? ala.tu + ala.den + ala.viec : "";
        this.chu = al7 + ": đã xong";
        return;
      }
      this.thuLuc = now + 60000;
    }
    if (status.isRunning && al4 === "train") {
      this.chu = "Trợ Chiến đang chạy việc khác, Train chờ";
      return;
    }
    if (status.isRunning) {
      if (now >= this.thuLuc) {
        this.thuLuc = now + 5000;
        this.env.send(PACKET27.Stop);
      }
      this.chu = al7 + ": chờ dừng việc đang chạy";
      return;
    }
    let selfPlay = game.auto && game.auto.selfPlay;
    if (selfPlay && selfPlay.state && selfPlay.state.on) {
      selfPlay.off();
    }
    if (!(now < this.thuLuc)) {
      if (this.lan >= VALUE_337) {
        this.lan = 0;
        this.thuLuc = now + VALUE_3000004;
        this.chu = al7 + ": chưa bật được, thử lại sau 5 phút";
        return;
      }
      if (this.batDau(al4, now)) {
        this.lan++;
        this.ta = al6;
        this.taChay = false;
        this.thuLuc = now + VALUE_150005;
        this.chu = al7 + ": đang bật";
      }
    }
  }
  batDau(al1, al2) {
    let { send } = this.env,
      al4 = this.tc.v,
      tuLamNv = this.env.game.auto && this.env.game.auto.tuLamNv;
    if (tuLamNv && tuLamNv.dangChay) {
      this.chu = "Đang chạy Tự chơi nhiệm vụ, hãy dừng trước";
      return false;
    }
    switch (al1) {
      case "sanlung": {
        let al6 = d7(al4);
        return al6 & -9
          ? (send(PACKET27.SanLungStart, (writer) => writer.i32(al6)), true)
          : ((this.chu = "Săn lùng: chưa tick sự kiện nào ở nhóm Hoạt động theo giờ"), false);
      }
      case "nhattrinh":
        send(PACKET27.NhatTrinhStart, (writer) => writer.i32(31));
        return true;
      case "nhiemvu":
        send(PACKET27.NhiemVuStart, (writer) => writer.i32(3));
        return true;
      case "train": {
        if (!this.bai || (this.bai.xin && al2 >= this.bai.han)) {
          this.bai = { ds: null, xin: true, han: al2 + VALUE_150005 };
          send(PACKET27.TrainOpen, (writer) => writer.i32(0));
          this.chu = "Train quái: tìm bãi hợp cấp";
          return false;
        }
        if (!this.bai.ds) {
          return false;
        }
        let al7 = this.bai.ds;
        this.bai = null;
        return al7.length
          ? (send(PACKET27.TrainStart, (writer) => {
              writer.u8(al7.length);
              for (let al9 of al7) {
                writer.i32(al9.sceneID).i32(al9.monsterID).i16(al9.x).i16(al9.y);
              }
            }),
            true)
          : ((this.chu = "Train quái: không có bãi hợp cấp"),
            (this.thuLuc = al2 + VALUE_3000004),
            false);
      }
    }
    return false;
  }
  dungTa() {
    let status = this.env.game.trochien && this.env.game.trochien.status;
    if (status && status.isRunning && status.mode === this.ta) {
      this.env.send(PACKET27.Stop);
    }
    this.ta = 0;
    this.taChay = false;
  }
};
export { ChienView };
