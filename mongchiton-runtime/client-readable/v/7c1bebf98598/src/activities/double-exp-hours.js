import { b as PACKET } from "./activity-packets.js";
var STATE_1 = 1;
function readRecord(reader) {
  let record = { state: reader.u8(), secs: reader.i32(), from: reader.u8(), to: reader.u8() };
  return reader.bad ? null : record;
}
var i = (from) => String(from).padStart(2, "0") + ":00",
  $ = (e) =>
    e >= 3600
      ? Math.floor(e / 3600) + " giờ " + Math.floor((e % 3600) / 60) + " phút"
      : Math.max(1, Math.ceil(e / 60)) + " phút";
function b(record, f) {
  return f <= 0
    ? ""
    : record.state === STATE_1
      ? "Giờ nhân đôi kinh nghiệm đang diễn ra (" +
        i(record.from) +
        " - " +
        i(record.to) +
        "), còn " +
        $(f) +
        "."
      : "Giờ nhân đôi kinh nghiệm bắt đầu lúc " + i(record.from) + ", còn " + $(f) + ".";
}
function M(j, k) {
  let { socket, bus } = j,
    record = null,
    v = 0,
    flag = false,
    text = "",
    timer = 0,
    A = () => record.state + ":" + record.from,
    B = () => {
      if (!record) {
        return;
      }
      let D = b(record, Math.ceil((v - performance.now()) / 1000));
      if (D) {
        if (!flag && text !== A()) {
          k.hien(D);
        }
      } else {
        record = null;
        k.an();
      }
    },
    C = () => {
      clearInterval(timer);
      timer = record ? setInterval(B, 20000) : 0;
    };
  socket.on(PACKET.X2, (reader) => {
    let record2 = readRecord(reader);
    if (record2) {
      k.an();
      record = record2.state === 0 ? null : record2;
      v = performance.now() + record2.secs * 1000;
      C();
      B();
    }
  });
  bus.on("daily:auto", (payload) => {
    flag = !!(payload && payload.busy);
    if (flag) {
      k.an();
    } else {
      B();
    }
  });
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      record = null;
      C();
      k.an();
    }
  });
  return {
    tat: () => {
      if (record) {
        text = A();
      }
      k.an();
    },
  };
}
export { M as a };
