import "./102-get-truy-kich.js";
import {
  a as tt,
  e as getGoi,
  f as LABELS63,
  i as uu,
  j as buildMw,
} from "../war-mount/war-mount-cards.js";
import { f as buildReport } from "../war-mount/war-mount-announcements.js";
import {
  A as readRecord20,
  B as readRecord21,
  L as buildWindow,
  R as Aq,
  a as PACKET27,
  b as PACKET28,
  c as NUMBERS71,
  h as getStatus,
  i as CF,
  j as readRecord22,
  k as readRecord23,
  l as readRecord24,
  m as readRecord25,
  n as readRecord26,
  o as readRecord27,
  p as readRecord28,
  q as readRecord29,
  r as readRecord30,
  s as readRecord31,
  t as readRecord32,
  u as readRecord33,
  v as readRecord34,
  w as readRecord35,
  x as readRecord36,
  y as readRecord37,
  z as readRecord38,
} from "../war-mount/war-mount-window.js";
import { a as a97 } from "../core/feature-registry.js";
import { e as aiz, f as aiA, h as aiC, i as aiD } from "../core/hotkeys-and-open-events.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { NUMBERS41, buildKien, buildOff4 } from "./093-build-kien.js";
import { buildHud2, buildWrap } from "./094-build-wrap.js";
import { getAnOan, getHanhTrang } from "./095-get-hanh-trang.js";
import { getHoPhap, getNhatTrinh } from "./096-get-nhat-trinh.js";
import { getNhiemVu, getPhoBan } from "./097-get-pho-ban.js";
import { getSanLung } from "./098-get-san-lung.js";
import { getSatTran } from "./099-get-sat-tran.js";
import { buildSatask, getHienThi, getTongQuat } from "./100-get-tong-quat.js";
import { getTrain } from "./101-get-train.js";
import { getTruyKich, getVanTieu } from "./102-get-truy-kich.js";
var VALUE_25004 = 2500;
var LABELS47 = [
  "Nhật Trình",
  "Phó bản",
  "Train quái",
  "Vận tiêu",
  "Nhiệm vụ",
  "Sát Trận",
  "Truy kích",
  "Săn lùng",
];
var VALUE_50011 = 500;
a97({
  name: "trochien",
  init(al1) {
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/trochien.css");
    al1.addStyle("css/lien-tram.css");
    al1.addStyle("css/trochien-intro.css");
    let { socket, bus, game } = al1,
      level = () => (game.attr ? game.attr.level : 1),
      itemDef = (alP) => (game.items ? game.items.def(alP) : undefined),
      status = CF(),
      isFree = false,
      levelRate = 0,
      ala = false,
      record = { hash: 0, maps: [], spots: [] },
      map = new Map(),
      map2 = new Map(),
      baoVat = 1,
      record2 = null,
      record3 = null,
      text = "",
      timer = 0;
    function alj(alP, alQ) {
      socket.send(alP, alQ);
    }
    function emitNotice() {
      return game.xserver && game.xserver.onHost
        ? (bus.emit("notice", {
            type: 5,
            text: "Máy chủ liên thông không thể dùng chức năng này.",
          }),
          true)
        : false;
    }
    function emitNotice2() {
      return emitNotice()
        ? true
        : game.auto && game.auto.tuLamNv && game.auto.tuLamNv.dangChay
          ? (bus.emit("notice", { type: 5, text: "Đang chạy Tự chơi nhiệm vụ, hãy dừng trước" }),
            true)
          : false;
    }
    function stop() {
      if (typeof game.haltRoute == "function") {
        game.haltRoute();
      }
      alj(PACKET27.Stop);
    }
    function aln(section, alQ) {
      let alR = map2.get(section);
      if (alR) {
        clearTimeout(alR.timer);
      }
      let timer = setTimeout(() => {
        map2.delete(section);
        alj(PACKET27.Save, (writer) => {
          writer.u8(section);
          alQ(writer);
        });
      }, VALUE_50011);
      map2.set(section, { timer: timer });
    }
    function writeRecord(writer, alQ) {
      writer
        .u8(alQ.useFlower ? 1 : 0)
        .u8(alQ.autoAcceptTeam ? 1 : 0)
        .u8(alQ.ids.length);
      for (let id of alQ.ids) {
        writer.i32(id);
      }
      writer.u8(alQ.muc | 0);
    }
    function writeRecord2(writer, points) {
      writer.u8(points.length);
      for (let point of points) {
        writer.i32(point.sceneID).i32(point.monsterID).i16(point.x).i16(point.y);
      }
    }
    function writeRecord3(writer, alQ) {
      writer.i32(alQ.transportID).i32(alQ.sceneID).i32(alQ.rewardItemID);
    }
    function writeRecord4(writer, alQ) {
      writer.u8(alQ.priority).u8(alQ.windows.length);
      for (let alR of alQ.windows) {
        writer.i16(alR.start).i16(alR.end);
      }
    }
    function writeRecord5(writer, alQ) {
      writer
        .i32(alQ.flags | 0)
        .i16(alQ.radius | 0)
        .str(alQ.leader || "");
    }
    function save(alP) {
      switch (alP.section) {
        case 0:
          aln(0, (writer) => {
            writer.i32(alP.flags | 0).u8(alP.buffs.length);
            for (let buff of alP.buffs) {
              writer.i32(buff);
            }
          });
          break;
        case 6:
          aln(6, (writer) => writer.i32(alP.flags | 0));
          break;
        case NUMBERS71.PHO_BAN:
          aln(alP.section, (writer) => writeRecord(writer, alP));
          break;
        case NUMBERS71.TRAIN:
          aln(alP.section, (writer) => writeRecord2(writer, alP.points));
          break;
        case NUMBERS71.VAN_TIEU:
          aln(alP.section, (writer) => writeRecord3(writer, alP));
          break;
        case NUMBERS71.TRUY_KICH:
          aln(alP.section, (writer) => writeRecord4(writer, alP));
          break;
        case NUMBERS71.SAN_LUNG:
          aln(alP.section, (writer) => writer.i32(alP.flags | 0));
          break;
        case 14:
          aln(alP.section, (writer) => writeRecord5(writer, alP));
          break;
        default:
          if (alP.section === 13) {
            baoVat = alP.flags;
          }
          if (alP.section >= 7 && alP.section <= 13) {
            aln(alP.section, (writer) => writer.i32(alP.flags | 0));
          }
      }
    }
    function onTabOpen(alP) {
      let now = performance.now();
      if (!(map.has(alP) && now - map.get(alP) < VALUE_25004)) {
        switch ((map.set(alP, now), alP)) {
          case LABELS63.PHO_BAN:
            alj(PACKET27.PhoBanOpen);
            break;
          case LABELS63.TRAIN:
            alj(PACKET27.TrainOpen, (writer) => writer.i32(record.hash));
            break;
          case LABELS63.HO_PHAP:
            alj(PACKET27.HoPhapOpen);
            break;
          case LABELS63.VAN_TIEU:
            alj(PACKET27.VanTieuOpen);
            break;
          case LABELS63.TRUY_KICH:
            alj(PACKET27.TruyKichOpen);
            break;
          case LABELS63.SAN_LUNG:
            alj(PACKET27.SanLungOpen);
            break;
          case LABELS63.HANH_TRANG:
            alj(PACKET27.HanhTrangOpen);
            break;
          case LABELS63.AN_OAN:
            alj(PACKET27.AnOanOpen);
            break;
          case LABELS63.NHAT_TRINH:
            alj(PACKET27.NhatTrinhOpen);
            break;
          case LABELS63.NHIEM_VU:
            alj(PACKET27.NhiemVuOpen);
            break;
          case LABELS63.SAT_TRAN:
            alj(PACKET27.SatTranOpen);
            break;
          case LABELS63.GOI:
            alj(PACKET27.GoiOpen);
            break;
        }
      }
    }
    let general = buildKien(al1, {
        save: (flags, buffs) => save({ section: 0, flags: flags, buffs: buffs }),
        isPhoBanRunning: () => status.isRunning && status.mode === NUMBERS71.PHO_BAN,
        isRunning: () => status.isRunning,
      }),
      display = buildOff4(al1),
      aly = (alP, env, alR) => {
        let out = null,
          alT = null;
        return new Proxy(
          {},
          {
            get:
              (alU, alV) =>
              (...alW) => {
                if (!out && buildTouch3()) {
                  let record = { env: env, out: null };
                  bus.emit(alP, record);
                  out = record.out;
                }
                return (out || alT || (alT = alR()))[alV](...alW);
              },
          },
        );
      },
      env = { open: () => alH(uu(status.mode)), stop: stop, itemDef: itemDef },
      alA = aly("trochien:m-hud", env, () => buildHud2(al1.ui, env)),
      alB = aly("trochien:m-report", { itemDef: itemDef }, () =>
        buildReport(al1.ui, { itemDef: itemDef }),
      ),
      intro = buildWrap(al1.ui, {
        isOpen: () => !!panel && panel.visible,
        open: (alP) => alH(alP),
        rowOf: (anchor) => (panel ? panel.rowOf(anchor) : null),
        helpButton: () => (panel ? panel.helpButton : null),
        currentTab: () => (panel ? panel.currentTab : ""),
        seen: () => alj(PACKET27.Save, (writer) => writer.u8(15).i32(1)),
        blocked: () => aiC(),
      });
    aiA((alP) => {
      if (alP) {
        intro.abort();
      }
    });
    let panel = null,
      record4 = {};
    function emitTrochienM() {
      let opts = { onTabOpen: onTabOpen, onHelp: () => intro.replay() };
      if (buildTouch3()) {
        let record = { opts: opts, panel: null };
        bus.emit("trochien:m", record);
        panel = record.panel;
      }
      let mobile = !!panel;
      if (!panel) {
        panel = buildMw(al1.ui, opts);
      }
      record4.phoBan = getPhoBan({
        save: save,
        stop: stop,
        level: level,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.PhoBanStart, (writer) => writeRecord(writer, alS));
          }
        },
      });
      record4.train = getTrain({
        save: save,
        stop: stop,
        level: level,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.TrainStart, (writer) => writeRecord2(writer, alS.points));
          }
        },
        mark: (id) =>
          alj(PACKET27.TrainMark, (writer) => {
            writer.u8(id.action);
            if (id.action === 2) {
              writer.i32(id.sceneID).i16(id.x).i16(id.y);
            }
          }),
      });
      record4.vanTieu = getVanTieu({
        save: save,
        stop: stop,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.VanTieuStart, (writer) => writeRecord3(writer, alS));
          }
        },
      });
      record4.truyKich = getTruyKich({
        save: save,
        stop: stop,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.TruyKichStart, (writer) => writeRecord4(writer, alS));
          }
        },
        edit: (alS) =>
          alj(PACKET27.TruyKichTarget, (writer) => {
            writer.u8(alS.action);
            if (alS.action === 1) {
              writer.str(alS.name);
            } else {
              writer.i32(alS.roleID);
            }
          }),
      });
      record4.sanLung = getSanLung({
        save: save,
        stop: stop,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.SanLungStart, (writer) => writer.i32(alS.flags | 0));
          }
        },
      });
      record4.hanhTrang = getHanhTrang({
        save: save,
        itemDef: itemDef,
        keep: (index) => alj(PACKET27.HanhTrangKeep, (writer) => writer.u8(1).i32(index)),
      });
      record4.anOan = getAnOan({
        save: save,
        action: (alS, alT) => alj(PACKET27.AnOanAction, (writer) => writer.u8(alS).i32(alT)),
      });
      record4.nhatTrinh = getNhatTrinh({
        save: save,
        stop: stop,
        itemDef: itemDef,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.NhatTrinhStart, (writer) => writer.i32(alS.flags | 0));
          }
        },
        claim: () => {
          if (!emitNotice()) {
            alj(PACKET27.ThuLocClaim);
          }
        },
      });
      record4.nhiemVu = getNhiemVu({
        save: save,
        stop: stop,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.NhiemVuStart, (writer) => writer.i32(alS.flags | 0));
          }
        },
      });
      record4.satTran = getSatTran({
        save: save,
        stop: stop,
        start: (alS) => {
          if (!emitNotice2()) {
            alj(PACKET27.SatTranStart, (writer) => writeRecord5(writer, alS));
          }
        },
        edit: (alS) =>
          alj(PACKET27.SatTranName, (writer) => {
            writer.u8(alS.action);
            if (alS.action === 1 || alS.action === 2) {
              writer.str(alS.name);
            } else {
              if (alS.action === 3) {
                writer.i32(alS.roleID);
              }
            }
          }),
      });
      record4.tongQuat = getTongQuat({
        general: general,
        save: save,
        showReport: () => game.trochien.showReport(),
      });
      record4.tongQuat.setBaoVat(baoVat);
      if (record2) {
        record4.phoBan.setFlags(record2.ghepDoi, record2.muaHoa);
      }
      record4.hienThi = getHienThi({
        display: display,
        save: save,
        fpsTarget: () => (game.settings && game.settings.get("fpsCap")) || 60,
      });
      record4.hoPhap = getHoPhap({
        claim: (alS) => alj(PACKET27.HoPhapClaim, (writer) => writer.u8(alS)),
        itemDef: itemDef,
      });
      record4.goi = getGoi({
        buy: (alS, alT, alU) => alj(PACKET27.GoiMua, (writer) => writer.u8(alS).i32(alU).i32(alT)),
        gold: () => (game.wallet ? game.wallet.gold : 0),
        running: () => status.isRunning,
        mobile: mobile,
      });
      panel.addTab(LABELS63.GOI, record4.goi);
      panel.addTab(LABELS63.HO_PHAP, record4.hoPhap);
      panel.addTab(LABELS63.PHO_BAN, record4.phoBan);
      panel.addTab(LABELS63.TRAIN, record4.train);
      panel.addTab(LABELS63.VAN_TIEU, record4.vanTieu);
      panel.addTab(LABELS63.TRUY_KICH, record4.truyKich);
      panel.addTab(LABELS63.SAN_LUNG, record4.sanLung);
      panel.addTab(LABELS63.HANH_TRANG, record4.hanhTrang);
      panel.addTab(LABELS63.AN_OAN, record4.anOan);
      panel.addTab(LABELS63.NHAT_TRINH, record4.nhatTrinh);
      panel.addTab(LABELS63.NHIEM_VU, record4.nhiemVu);
      panel.addTab(LABELS63.SAT_TRAN, record4.satTran);
      panel.addTab(LABELS63.TONG_QUAT, record4.tongQuat);
      panel.addTab(LABELS63.HIEN_THI, record4.hienThi);
      panel.showTab(LABELS63.TONG_QUAT);
      if (panel.showSanh) {
        panel.showSanh();
        setInterval(() => {
          if (panel.visible) {
            panel.refreshSanh();
          }
        }, 700);
      }
      panel.setStatus(status);
      alL();
      alG();
    }
    function alG() {
      if (!(!panel || !record3)) {
        panel.setGoi(record3, tt(record3, status.isRunning).tier);
        record4.goi.setInfo(record3);
        if (text && panel.visible) {
          let alP = text;
          text = "";
          if (record3.on && panel.currentTab === alP) {
            panel.showTab(LABELS63.GOI);
          }
        }
        record3.message = "";
        clearInterval(timer);
        timer = record3.on
          ? setInterval(() => {
              if (!panel.visible) {
                return;
              }
              let tier = tt(record3, status.isRunning).tier;
              if (tier !== panel.goiTier) {
                panel.setGoi(record3, tier);
              }
              panel.tickGoi();
              record4.goi.tick();
            }, 1000)
          : 0;
      }
    }
    function alH(alP, alQ) {
      if ((!(panel && panel.visible) && aiD()) || (!(panel && panel.visible) && aiz())) {
        return;
      }
      if (!panel) {
        emitTrochienM();
      }
      let visible = panel.visible;
      if (alQ) {
        intro.hold();
      }
      panel.open();
      if (alP) {
        text = "";
        panel.showTab(alP);
        if (alP === LABELS63.GOI && panel.currentTab !== LABELS63.GOI) {
          text = panel.currentTab;
        }
      } else {
        if (!visible) {
          if (panel.showSanh) {
            panel.showSanh();
            text = "";
          } else {
            panel.showTab(LABELS63.TONG_QUAT);
            text = panel.currentTab;
          }
          if (record3) {
            alG();
          }
        }
      }
      if (!visible) {
        if (panel.inSanh) {
          LABELS47.forEach(onTabOpen);
        } else {
          if (panel.currentTab === LABELS63.HIEN_THI) {
            record4.hienThi.onShow();
          }
          onTabOpen(panel.currentTab);
        }
        onTabOpen(LABELS63.HO_PHAP);
        onTabOpen(LABELS63.GOI);
        if (!alQ) {
          intro.release();
        }
      }
    }
    function alI() {
      if (panel && panel.visible && !buildMwBack(panel.win.root)) {
        panel.close();
      } else {
        if (panel && panel.visible) {
          ajU(panel.win.root);
        } else {
          alH();
        }
      }
    }
    let freeEnd = "",
      freeMessage = "";
    function alL() {
      Aq(isFree ? "MIỄN PHÍ" : "");
      if (panel) {
        panel.setFree(isFree, freeEnd, freeMessage);
      }
      for (let alP of [record4.phoBan, record4.train, record4.vanTieu, record4.sanLung]) {
        if (alP) {
          alP.setFree(isFree);
        }
      }
    }
    function emitTrochienStatus(status2) {
      status = status2;
      if (panel) {
        panel.setStatus(status2);
      }
      alA.update(status2, isFree);
      bus.emit("trochien:status", { status: status2 });
    }
    socket.on(PACKET28.Status, (reader) => {
      let status = getStatus(reader);
      if (!reader.bad) {
        emitTrochienStatus(status);
      }
    });
    socket.on(PACKET28.PhoBan, (reader) => {
      let record = readRecord22(reader);
      if (!reader.bad) {
        if (panel) {
          record4.phoBan.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.Train, (reader) => {
      let record2 = readRecord23(reader, record);
      if (!reader.bad) {
        if (panel) {
          record4.train.setInfo(record2);
        }
        bus.emit("trochien:train", record2);
        emitTrochienStatus(record2.status);
      }
    });
    socket.on(PACKET28.VanTieu, (reader) => {
      let record = readRecord24(reader);
      if (!reader.bad) {
        if (panel) {
          record4.vanTieu.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.TruyKich, (reader) => {
      let record = readRecord25(reader);
      if (!reader.bad) {
        if (panel) {
          record4.truyKich.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.SanLung, (reader) => {
      let record = readRecord26(reader);
      if (!reader.bad) {
        if (panel) {
          record4.sanLung.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.HanhTrang, (reader) => {
      let record = readRecord27(reader);
      if (!reader.bad && panel) {
        record4.hanhTrang.setInfo(record);
      }
    });
    socket.on(PACKET28.AnOan, (reader) => {
      let record = readRecord28(reader);
      if (!reader.bad && panel) {
        record4.anOan.setInfo(record);
      }
    });
    socket.on(PACKET28.Alert, (reader) => {
      let record = readRecord29(reader);
      if (!reader.bad) {
        alA.alert(record);
      }
    });
    socket.on(PACKET28.NhatTrinh, (reader) => {
      let record = readRecord31(reader);
      if (!reader.bad) {
        if (panel) {
          record4.nhatTrinh.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.NhiemVu, (reader) => {
      let record = readRecord32(reader);
      if (!reader.bad) {
        if (panel) {
          record4.nhiemVu.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.ThuLoc, (reader) => {
      let thuLoc = readRecord30(reader);
      if (reader.bad) {
        return;
      }
      if (panel) {
        record4.nhatTrinh.setThuLoc(thuLoc);
      }
      let claimed = thuLoc.claimed.filter((item) => item.itemID !== 0);
      if (thuLoc.claimed.length > 0) {
        let joined = claimed
          .slice(0, 4)
          .map((item) => item.name + "\x20x" + Math.max(1, item.count))
          .join(",\x20");
        alA.text(
          "THU LỘC",
          claimed.length > 0
            ? "Nhận " + claimed.length + " phần quà: " + joined + (claimed.length > 4 ? "…" : "")
            : "Đã báo danh hôm nay.",
        );
      }
    });
    socket.on(PACKET28.SatTran, (reader) => {
      let record = readRecord33(reader);
      if (!reader.bad) {
        if (panel) {
          record4.satTran.setInfo(record);
        }
        emitTrochienStatus(record.status);
      }
    });
    socket.on(PACKET28.Streak, (reader) => {
      let record = readRecord34(reader);
      if (!reader.bad) {
        alA.streak(record);
      }
    });
    let satask = null;
    socket.on(PACKET28.SatAsk, (reader) => {
      let record = readRecord35(reader);
      if (!reader.bad) {
        if (!satask) {
          satask = buildSatask(al1.ui, {
            makeWindow: buildWindow,
            confirm: () => alj(PACKET27.SatTranConfirm),
            stop: stop,
          });
        }
        satask.show(record.seconds, record.message);
      }
    });
    socket.on(PACKET28.Setting, (reader) => {
      let record = readRecord36(reader);
      if (!reader.bad) {
        general.apply(record.flags, record.buffs);
        if (record.display !== undefined) {
          display.apply(record.display);
          if (panel) {
            record4.hienThi.refresh();
          }
        }
        if (record.baoVat !== undefined) {
          baoVat = record.baoVat;
          if (panel) {
            record4.tongQuat.setBaoVat(record.baoVat);
          }
        }
        if (record.intro) {
          intro.onServer(record.intro);
        }
        if (record.isFree !== undefined) {
          isFree = record.isFree;
          freeEnd = record.freeEnd || "";
          freeMessage = record.freeMessage || "";
          alL();
          alA.update(status, isFree);
        }
        if (record.ghepDoi !== undefined) {
          record2 = { ghepDoi: record.ghepDoi, muaHoa: record.muaHoa };
        }
        if (panel) {
          if (record.ghepDoi !== undefined) {
            record4.phoBan.setFlags(record.ghepDoi, record.muaHoa);
          }
          if (record.hoPhapLevel !== undefined) {
            panel.setHoPhap(record.hoPhapLevel, record.hoPhapTitle, levelRate);
          }
        }
      }
    });
    socket.on(PACKET28.HoPhap, (reader) => {
      let record = readRecord20(reader);
      if (!(reader.bad || !panel)) {
        levelRate = record.levelRate;
        record4.hoPhap.setInfo(record);
        panel.setHoPhap(record.level, record.title, record.levelRate);
      }
    });
    socket.on(PACKET28.Goi, (reader) => {
      let record = readRecord21(reader);
      if (!reader.bad) {
        record3 = record;
        alG();
      }
    });
    socket.on(PACKET28.Report, (reader) => {
      let record = readRecord37(reader);
      if (!reader.bad) {
        if (record.isNew || ala) {
          ala = false;
          alB.show(record);
        }
      }
    });
    socket.on(PACKET28.Treasure, (reader) => {
      let record = readRecord38(reader);
      if (!reader.bad) {
        alA.treasure(record);
        bus.emit("trochien:treasure", record);
      }
    });
    bus.on("hud:button", (payload) => {
      if (payload.name === "trochien") {
        payload.handled = true;
        alI();
      }
    });
    let alO = false;
    bus.on("scene:enter", () => {
      if (!alO) {
        alO = true;
        if (!(game.xserver && game.xserver.onHost)) {
          alj(PACKET27.SettingGet);
          alj(PACKET27.GoiOpen);
        }
      }
    });
    bus.on("self:info", () => {
      alO = false;
      intro.reset();
      map.clear();
      emitTrochienStatus(CF());
    });
    game.trochien = {
      get status() {
        return status;
      },
      get isFree() {
        return isFree;
      },
      open: (alP, alQ) => alH(alP, alQ),
      general: general,
      get blockTeamSpam() {
        return general.on(NUMBERS41.BLOCK_TEAM_SPAM);
      },
      get blockShuangXiuSpam() {
        return general.on(NUMBERS41.BLOCK_SHUANG_XIU_SPAM);
      },
      get blockShiTuIntroSpam() {
        return general.on(NUMBERS41.BLOCK_SHI_TU_INTRO_SPAM);
      },
      autoSkillsForTabSelect: () => general.autoSkillsForTabSelect(),
      shouldSkipProtectedPkTarget: (alP) => general.shouldSkipProtectedPkTarget(alP),
      duLongDao: general.duLongDao,
      intro: intro,
      showReport() {
        ala = true;
        alj(PACKET27.ReportGet);
      },
    };
  },
});
