var h =
    '<P ALIGN="left"><FONT FACE="Arial" SIZE="12" COLOR="#9ef802" LETTERSPACING="0" KERNING="1">',
  c = (timeText) =>
    String(timeText).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  o = (timeText, k) =>
    h +
    (timeText && k ? '<FONT COLOR="' + k + "\x22>" + c(timeText) + "</FONT>" : c(timeText || "")) +
    "</FONT></P>",
  i = (desc, k) =>
    String(desc)
      .split(/\r?\n/)
      .map((timeText) => o(timeText, k))
      .join("");
function l(text, code) {
  return "<HTML><BODY>" + p(text, code) + g(code) + "</BODY></HTML>";
}
function p(text, code) {
  return (
    (code.start > 0 && code.end > 0 ? o(code.timeText, "#ff00ff") + o("") : "") +
    o("◆\x20" + text + "\x20◆", "#ff9900")
  );
}
var g = (code) => (!code.desc && code.howTo ? o("") : "") + a(code),
  LABELS = Object.freeze({
    label: "MÃ:",
    fill: "Điền mã",
    copy: "Sao chép",
    tip: "Chạm / bấm để điền mã vào ô Mã số",
  }),
  LABELS2 = Object.freeze({
    stamp: "ĐÃ NHẬN",
    tick: "✓",
    note: "Đã nhận thưởng, không nhận lại được",
  });
function x(claimedAt) {
  if (!(claimedAt > 0)) {
    return "";
  }
  let date = new Date(claimedAt * 1000),
    q = (s) => String(s).padStart(2, "0");
  return (
    "Nhận lúc " +
    q(date.getHours()) +
    ":" +
    q(date.getMinutes()) +
    " ngày " +
    q(date.getDate()) +
    "/" +
    q(date.getMonth() + 1) +
    "/" +
    date.getFullYear()
  );
}
function a(code) {
  let k = code.desc ? i(code.desc, "#ffcc00") : "";
  if (code.howTo) {
    k += (code.desc ? o("") : "") + o("► Cách nhận", "#6699ff") + i(code.howTo, "");
  }
  return k;
}
var O = (award) => award.id === 0,
  hourText =
    "Phần thưởng đang được che để tạo bất ngờ — sẽ hiện khi có người đầu tiên nhập đúng mã.",
  m = Object.freeze([
    { text: "Phần thưởng bí ẩn\n", tone: "is-yellow" },
    {
      text: "Quà được che để tạo bất ngờ. Khi người đầu tiên nhập đúng mã, phần thưởng sẽ hiện cho mọi người.",
    },
  ]),
  N = (code) => code.end > 0 || code.start > code.now,
  LABELS3 = Object.freeze({
    [-1]: "gf-copper",
    [-2]: "gf-tpoint",
    [-3]: "gf-tpoint-locked",
    [-4]: "gf-exp",
  });
function getTextContent(count) {
  let k = (q) => String(q).replace(".", ",");
  return count >= 1000000000 && count % 100000000 === 0
    ? k(count / 1000000000) + "tỷ"
    : count >= 1000000 && count % 10000 === 0
      ? k(count / 1000000) + "tr"
      : String(count);
}
function E(hours, k = false) {
  let q = hours % 24 === 0 ? hours / 24 + " ngày" : hours + " giờ";
  return (k ? "Thú cưỡi có hạn" : "Có hạn") + "\x20" + q + " (tính từ lúc nhận)";
}
function getTextContent2(j) {
  let k = Math.max(0, Math.floor(j)),
    q = Math.floor(k / 86400),
    joined = [Math.floor((k % 86400) / 3600), Math.floor((k % 3600) / 60), k % 60]
      .map((item) => String(item).padStart(2, "0"))
      .join(":");
  return q > 0 ? q + " ngày " + joined : joined;
}
function getTextContent3(code, k) {
  return code.start > k
    ? "Bắt đầu sau: " + getTextContent2(code.start - k)
    : code.end > 0
      ? code.end > k
        ? "Còn lại: " + getTextContent2(code.end - k)
        : "Đã kết thúc"
      : "";
}
export {
  l as a,
  p as b,
  g as c,
  LABELS as d,
  LABELS2 as e,
  x as f,
  a as g,
  O as h,
  hourText as i,
  m as j,
  N as k,
  LABELS3 as l,
  getTextContent as m,
  E as n,
  getTextContent2 as o,
  getTextContent3 as p,
};
