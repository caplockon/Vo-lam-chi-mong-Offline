import "./081-build-mode-kuafu.js";
import { a as a97 } from "../core/feature-registry.js";
import { g as emitHudButton, h as buildEvent, j as aip } from "../hud/hud-frame.js";
import { b as ajw, c as ajx } from "../login/launcher-download.js";
import { d as ajz } from "../shops/discord-link.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { l as akO, s as akT } from "../core/environment.js";
import { VLCM_BAN_DA_TAB_DA_XEM, Vit } from "./081-build-mode-kuafu.js";
function Tq(localStorage) {
  try {
    return !!localStorage && localStorage.getItem(VLCM_BAN_DA_TAB_DA_XEM) === "1";
  } catch {
    return true;
  }
}
function xq(al1, al2 = window) {
  let al3 = Vit(al1, al2.location.origin);
  al2.open(al3, "_blank", "noopener");
  try {
    al2.localStorage.setItem(VLCM_BAN_DA_TAB_DA_XEM, "1");
  } catch {}
  return al3;
}
var NUMBERS30 = { XIANSHI_MAX: 100, RANK: 2099, QIANZHUANG: 2221, ZHIZHAN: 3004, SIGN: 3005 };
var NUMBERS31 = {
  biguan: 0,
  trochien: 0.5,
  xianshi: 2,
  rank: 3,
  zhizhan: 31,
  qianzhuang: 118,
  discord: 1000,
  banDaTab: 1001,
  camNang: 1002,
  launcher: 1003,
  nap: 1004,
};
function eot(al1) {
  let al2 = Math.max(0, Math.floor(al1)),
    al3 = Math.floor(al2 / 86400),
    al4 = Math.floor((al2 % 86400) / 3600),
    al5 = Math.floor(((al2 % 86400) % 3600) / 60),
    text = "";
  if (al3 > 0) {
    text += al3 + "ngày";
  }
  if (al4 > 0) {
    text += al4 + " giờ ";
  }
  if (al5 > 0) {
    text += al5 + "Phút";
  }
  return "Thời gian kết thúc còn: " + text;
}
a97({
  name: "eventbar",
  init(al1) {
    let { bus, socket } = al1;
    al1.addStyle("css/eventbar.css");
    let map = new Map();
    al1.game.features = map;
    let event = buildEvent({
      key: "biguan",
      order: NUMBERS31.biguan,
      className: "ev-biguan",
      label: "Bế Quan",
      tip: () => "Nhận chân khí và kinh nghiệm bế quan ",
      onClick() {
        let element = al1.ui.querySelector(".mr-biguan-btn");
        if (element) {
          element.click();
        } else {
          emitHudButton("biguan");
        }
      },
    });
    bus.on("biguan:dot", (payload) => event.dot(!!(payload && payload.on)));
    let event2 = buildEvent({
        key: "xianshi",
        order: NUMBERS31.xianshi,
        className: "ev-xianshi",
        label: "Nhận quà",
        tip: () => "Thời hạn túi quà",
        onClick: () => emitHudButton("event-panel"),
      }),
      span = document.createElement("span");
    span.className = "ev-xianshi-text";
    event2.el.append(span);
    let timer = 0,
      al9 = 0,
      ala = () => {
        let alm = (al9 - performance.now()) / 1000;
        span.textContent = alm > 0 ? eot(alm) : "";
        if (alm <= 0) {
          clearInterval(timer);
          timer = 0;
        }
      };
    function alb(open, aln) {
      event2.show(open);
      clearInterval(timer);
      timer = 0;
      span.textContent = "";
      if (open && aln > 0) {
        al9 = performance.now() + aln * 1000;
        ala();
        timer = setInterval(ala, 60000);
      }
    }
    bus.on("gift:dots", (payload) =>
      event2.dot(
        !!(payload && ((Array.isArray(payload.ids) && payload.ids.length > 0) || payload.fresh)),
      ),
    );
    let event3 = buildEvent({
        key: "rank",
        order: NUMBERS31.rank,
        className: "ev-rank",
        label: "Bảng Xếp Hạng",
        tip: () => "Bảng Xêp Hạng",
        onClick: () => emitHudButton("yn-rank"),
      }),
      event4 = buildEvent({
        key: "zhizhan",
        order: NUMBERS31.zhizhan,
        className: "ev-zhizhan",
        label: "Đoạn Chiến Thương",
        dy: -7,
        tip: () => "Đoạn Chiến Thương",
        onClick: () => emitHudButton("zhizhan"),
      }),
      event5 = buildEvent({
        key: "qianzhuang",
        order: NUMBERS31.qianzhuang,
        className: "ev-qianzhuang",
        label: "Tiền Trang Chi Mộng",
        tip: () => "Tiền Trang Chi Mộng",
        onClick: () => emitHudButton("qianzhuang"),
      }),
      link = "",
      event6 = buildEvent({
        key: "discord",
        order: NUMBERS31.discord,
        className: "ev-discord",
        label: "Cộng đồng Discord",
        cross: true,
        tip: () => "Cộng đồng Discord",
        onClick: () => ajz(link, { ui: al1.ui, bus: bus }),
      });
    socket.on(1194, () => {});
    socket.on(1193, (reader) => {
      let aln = reader.str(),
        alo = reader.left > 0 ? reader.u8() : -1;
      if (!reader.bad) {
        link = aln;
        event6.show(aln !== "");
        if (alo >= 0) {
          event6.dot(alo === 1);
        }
      }
    });
    if (!akO()) {
      let event = buildEvent({
        key: "ban-da-tab",
        order: NUMBERS31.banDaTab,
        className: "ev-ban-da-tab",
        label: "Bàn đa tab",
        cross: true,
        tip: () => "Treo nhiều nhân vật cùng lúc trên một trang",
        onClick() {
          xq(akT);
          event.dot(false);
        },
      });
      event.show(true);
      event.dot(!Tq(globalThis.localStorage));
    }
    let event7 = buildEvent({
        key: "tro-chien",
        order: NUMBERS31.trochien,
        className: "ev-tro-chien",
        label: "Trợ Chiến",
        cross: true,
        tip: () => "Mở chức năng trợ chiến",
        onClick: () => emitHudButton("trochien"),
      }),
      event8 = buildEvent({
        key: "tai-launcher",
        order: NUMBERS31.launcher,
        className: "ev-tai-launcher",
        label: "Tải Launcher",
        cross: true,
        tip: () => "Tải launcher cho máy tính",
        onClick: () => ajx(),
      });
    buildEvent({
      key: "nap",
      order: NUMBERS31.nap,
      className: "ev-nap",
      label: "Nạp",
      cross: true,
      tip: () => "Nạp TPoint ở hai nơi chính thức",
      onClick: () => bus.emit("topup:open", { toggle: true }),
    }).show(true);
    let buildOn = () => {
      let aln = !buildTouch3() && !document.documentElement.classList.contains("mk-on");
      event7.show(aln);
      event8.show(aln && ajw());
      event.show(aln);
    };
    bus.on("scene:enter", buildOn);
    buildOn();
    let alk = (aln) => {
        let alo = aip("qiandao");
        if (alo) {
          alo.show(aln);
        }
      },
      set = new Set();
    socket.on(1191, (reader) => {
      let id = reader.u32(),
        head = reader.u8();
      if (!reader.bad) {
        set.delete(id);
        bus.emit("player:head", { id: id, head: head });
      }
    });
    bus.on("ui:player-head", (payload) => {
      let id = payload && payload.id;
      if (Number.isInteger(id) && id > 0 && !set.has(id) && socket.open !== false) {
        set.add(id);
        socket.send(1192, (writer) => writer.u32(id));
      }
    });
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        set.clear();
      }
    });
    socket.on(1190, (reader) => {
      let list = [];
      for (let alq = reader.u16(); alq > 0 && !reader.bad; alq--) {
        let record = { id: reader.i32(), open: reader.u8() !== 0, request: reader.i32() };
        if (!reader.bad) {
          list.push(record);
        }
      }
      if (reader.bad) {
        return;
      }
      map.clear();
      let alp = null;
      for (let als of list) {
        map.set(als.id, als.open);
        if (als.id <= NUMBERS30.XIANSHI_MAX) {
          alp = als;
        }
      }
      alb(alp !== null && alp.open, alp ? alp.request : 0);
      alk(map.get(NUMBERS30.SIGN) === true);
      event3.show(map.get(NUMBERS30.RANK) === true);
      event4.show(map.get(NUMBERS30.ZHIZHAN) === true);
      event5.show(map.get(NUMBERS30.QIANZHUANG) === true);
      bus.emit("game:features", { map: map });
    });
  },
});
var gr = (part) => part === 1 || part === 4;
function readRecord199(reader, part) {
  let record = { order: reader.i32(), need: reader.i32(), status: reader.u8(), items: [] };
  for (let al4 = reader.u16(); al4 > 0 && !reader.bad; al4--) {
    let record2 = { id: reader.i32(), count: reader.i32(), bind: reader.u8() !== 0 };
    if (!reader.bad) {
      record.items.push(record2);
    }
  }
  if (part === 3) {
    record.thr = reader.i32();
    record.got = reader.u16();
  }
  return record;
}
function readRecord200(reader) {
  let record = {
    part: reader.u8(),
    has: reader.u8() !== 0,
    line: 0,
    name: "",
    span: "",
    state: 0,
    left: 0,
    toMidnight: 0,
    paid: 0,
    cur: 0,
    days: [],
    mocs: [],
    desc: "",
  };
  if (!record.has || reader.bad) {
    return record;
  }
  record.line = reader.i32();
  record.name = reader.str();
  record.span = reader.str();
  record.state = reader.u8();
  record.left = reader.i32();
  record.toMidnight = reader.i32();
  record.paid = reader.i32();
  if (gr(record.part)) {
    let al3 = reader.u16();
    record.cur = reader.u16();
    for (let index = 0; index < al3 && !reader.bad; index++) {
      let record2 = { day: reader.u16(), status: reader.u8(), mocs: [] };
      for (let al6 = reader.u16(); al6 > 0 && !reader.bad; al6--) {
        let record3 = readRecord199(reader, record.part);
        if (!reader.bad) {
          record2.mocs.push(record3);
        }
      }
      if (!reader.bad) {
        record.days.push(record2);
      }
    }
  } else {
    for (let al8 = reader.u16(); al8 > 0 && !reader.bad; al8--) {
      let record2 = readRecord199(reader, record.part);
      if (!reader.bad) {
        record.mocs.push(record2);
      }
    }
  }
  if (!reader.bad && reader.left > 0) {
    record.desc = reader.str();
  }
  return record;
}
var NAP_TICH_LUY = "Nạp Tích Luỹ";
var LABELS34 = { 1: "Nạp ngày", 2: "Dài hạn", 3: "Nạp Liên Tục", 4: "Nạp tuần" };
var NUMBERS32 = [1, 2, 3, 4];
var A_ = (part) => (part === 4 ? "Tuần" : "Ngày");
function Sq(day) {
  return day.status === 0 && day.mocs.some((moc) => moc.status === 0 || moc.status === 1);
}
var LABELS35 = { 0: "Chưa mở", 1: "Đang diễn ra", 2: "Đã đóng" };
var textContent2 = "Đợt đã kết thúc — rút TPoint không còn tính vào mốc";
var VALUE_40003 = 4000;
var VALUE_300012 = 3000;
function Ae(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent != null) {
    element.textContent = textContent;
  }
  return element;
}
function getTextContent26(need) {
  return String(Math.max(0, Math.floor(Number(need) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
var L_ = (al1) => String(al1).padStart(2, "0");
function Yc(al1) {
  al1 = Math.max(0, Math.floor(al1));
  return L_(Math.floor(al1 / 3600)) + ":" + L_(Math.floor((al1 % 3600) / 60)) + ":" + L_(al1 % 60);
}
function Vo(al1) {
  al1 = Math.max(0, Math.floor(al1));
  let al2 = Math.floor(al1 / 86400),
    al3 = Math.floor((al1 % 86400) / 3600),
    al4 = Math.floor((al1 % 3600) / 60);
  return al2 > 0
    ? al2 + " ngày " + al3 + " giờ"
    : al3 > 0
      ? al3 + " giờ " + al4 + " phút"
      : al4 + " phút " + (al1 % 60) + " giây";
}
function N_(span) {
  let match =
    /(\d\d):(\d\d)\s+(\d\d)\/(\d\d)\/\d{4}\s*-\s*(\d\d):(\d\d)\s+(\d\d)\/(\d\d)\/\d{4}/.exec(
      span || "",
    );
  return match ? match[3] + "/" + match[4] + " – " + match[7] + "/" + match[8] : String(span || "");
}
function O_(status, index) {
  return status === 1
    ? { kind: "n", text: "Nhận", act: true }
    : status === 2
      ? { kind: "d", text: "Đã nhận", act: false }
      : index
        ? { kind: "h", text: "Hết hạn", act: false }
        : status === 3
          ? { kind: "k", text: "Khoá", act: false }
          : { kind: "c", text: "Chưa đủ", act: false };
}
function Sk(paid, mocs) {
  let mocCount = mocs.length;
  if (mocCount === 0) {
    return 0;
  }
  let al4 = 0;
  for (; al4 < mocCount && paid >= mocs[al4].need;) {
    al4++;
  }
  if (al4 >= mocCount) {
    return 100;
  }
  let need = al4 > 0 ? mocs[al4 - 1].need : 0,
    al6 = mocs[al4].need - need;
  return Math.min(100, ((al4 + (al6 > 0 ? Math.max(0, paid - need) / al6 : 0)) / mocCount) * 100);
}
export {
  A_,
  Ae,
  LABELS34,
  LABELS35,
  NAP_TICH_LUY,
  NUMBERS32,
  N_,
  O_,
  Sk,
  Sq,
  VALUE_300012,
  VALUE_40003,
  Vo,
  Yc,
  getTextContent26,
  gr,
  readRecord200,
  textContent2,
};
