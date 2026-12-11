import { a as PACKET, b as PACKET2, o as readRecord } from "./mall-packets.js";
var LABELS = Object.freeze({
    取出金币: "Rút Tpoint",
    取出金币1: "Hiện tại bạn có $0 TPoint có thể rút.",
    取出金币2: "Nhập Tpoint cần rút:",
    取出金币3: "Xác nhận rút Tpoint?",
    取出金币5: "Làm mới",
    输入元宝: "Nhập tpoint",
    "您输入的数量超过您拥有的数量，请重新输入！":
      "Bạn đã nhập quá số lượng hiện bạn đang có, hãy nhập lại!",
    确定: "Đồng ý",
    取消: "Hủy",
  }),
  VALUE_1 = 1,
  RUT_TPOINT = "Rút TPoint",
  HUONG_DAN = "Hướng dẫn",
  NHAP_TPOINT_CAN_RUT = "Nhập TPoint cần rút:",
  XAC_NHAN_RUT_TPOINT = "Xác nhận rút TPoint?",
  VUI_LONG_NHAP_SO_TPOINT_CAN_RUT = "Vui lòng nhập số TPoint cần rút",
  VALUE_10 = 10,
  u = 2 ** 31 - 1;
function getTextContent(min) {
  let parts = String(Math.abs(Number(min) || 0)).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return parts.join(",");
}
function L(text, o = []) {
  let q = String(text).replace(/\bTpoint\b/g, "TPoint"),
    w = o
      .filter((item) => item && q.includes(item))
      .map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return (w.length ? q.split(new RegExp("(" + w.join("|") + ")")) : [q])
    .map((item, index) =>
      index % 2 ? item : item.replace(/\d{4,}/g, (min) => getTextContent(min)),
    )
    .join("");
}
function getTextContent2(tpoint) {
  return LABELS["取出金币1"].replace("$0", getTextContent(Math.floor(Math.max(0, tpoint))));
}
function f(min) {
  return "Thứ lỗi, số TPoint tối thiểu có thể rút là " + getTextContent(min);
}
function D(min) {
  let n = f(min).replace(/^Thứ lỗi, /, "");
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function S(m, tpoint) {
  let replace = String(m || "")
      .replace(/[^0-9]/g, "")
      .slice(0, VALUE_10),
    tpoint2 = replace === "" ? 0 : Number.parseInt(replace, 10);
  if (!Number.isFinite(tpoint2) || tpoint2 < 0) {
    tpoint2 = 0;
  }
  if (tpoint2 > tpoint) {
    tpoint2 = Math.max(0, Math.floor(tpoint));
  }
  return String(Math.min(tpoint2, u));
}
function v(m, tpoint, min) {
  let int = Number.parseInt(String(m || "0"), 10) || 0;
  return int <= 0
    ? { error: VUI_LONG_NHAP_SO_TPOINT_CAN_RUT }
    : tpoint > 0 && int > tpoint
      ? { error: LABELS["您输入的数量超过您拥有的数量，请重新输入！"] }
      : min > 0 && int < min
        ? { error: f(min) }
        : { confirm: XAC_NHAN_RUT_TPOINT, amount: int };
}
var WithdrawTpoint = class {
  constructor(socket, now = () => Date.now()) {
    this.socket = socket;
    this.now = now;
    this.state = { available: false, tpoint: 0, open: false, min: 0 };
    this.askedAt = -1 / 0;
    this.listeners = [];
    socket.on(PACKET2.WalletBalance, (reader) => {
      let record = readRecord(reader);
      if (reader.bad) {
        return;
      }
      let tpoint = Number.isFinite(record.tpoint) ? Math.max(0, Math.floor(record.tpoint)) : 0;
      this.state = {
        available: true,
        tpoint: tpoint,
        open: record.open,
        min: Math.max(0, record.min),
      };
      this.emit("balance");
    });
  }
  onChange(m) {
    this.listeners.push(m);
  }
  emit(m) {
    for (let listener of this.listeners) {
      listener(m);
    }
  }
  reset() {
    this.state = { available: false, tpoint: 0, open: false, min: 0 };
    this.askedAt = -1 / 0;
    this.emit("reset");
  }
  refresh() {
    return this.state.available ? (this.socket.send(PACKET.WalletBalance), true) : false;
  }
  withdraw(amount) {
    return !this.state.available || !Number.isInteger(amount) || amount <= 0 || amount > u
      ? false
      : (this.socket.send(PACKET.Withdraw, (writer) => writer.i32(amount).u8(VALUE_1).i32(0)),
        true);
  }
};
export {
  LABELS as a,
  RUT_TPOINT as b,
  HUONG_DAN as c,
  NHAP_TPOINT_CAN_RUT as d,
  VALUE_10 as e,
  getTextContent as f,
  L as g,
  getTextContent2 as h,
  D as i,
  S as j,
  v as k,
  WithdrawTpoint as l,
};
