import { a as d, d as e } from "../ui-kit/art-cache.js";
var o = [];
function u(f) {
  o.push(f);
}
function h(f) {
  let g = (left) => {
    let index = f.indexOf(left.name);
    return index < 0 ? f.length : index;
  };
  o.sort((left, right) => g(left) - g(right));
}
function p(record) {
  for (let g of o) {
    try {
      g.init(record);
    } catch (error) {
      d.error("feature", "hệ thống " + g.name + " khởi động lỗi:", error);
      e(error, { where: "feature:" + g.name });
    }
  }
  d.info(
    "feature",
    "hệ thống đã nạp: " + (o.map((item) => item.name).join(",\x20") || "(chưa có)"),
  );
}
export { u as a, h as b, p as c };
