import { d as f, h as LABELS2 } from "./portal-login-panel.js";
import { w as i } from "./character-creation.js";
var ticket = null,
  y = [];
function v(k) {
  ticket = k;
  y.splice(0).forEach((item) => item(k));
}
function D(k) {
  return ticket
    ? Promise.resolve(ticket)
    : new Promise((resolve) => {
        let timer = setTimeout(() => resolve(null), k);
        y.push((o) => {
          clearTimeout(timer);
          resolve(o);
        });
      });
}
var C = "https://id.tpl.vn/register?utm_source=MCT",
  VALUE_5 = 5,
  VALUE_52 = 5,
  _ = VALUE_5 * VALUE_52;
function b(servers) {
  return servers
    .slice()
    .sort(
      (left, right) => (left.no || 1000000000) - (right.no || 1000000000) || left.id - right.id,
    );
}
function O(s, servers = s) {
  let map = new Map(
      servers.filter((server) => !server.mergedInto).map((server) => [server.id, server]),
    ),
    B = (server) =>
      server.mergedInto && map.has(server.mergedInto) ? server.mergedInto : server.id,
    map2 = new Map();
  for (let server of servers) {
    map2.set(B(server), (map2.get(B(server)) || []).concat(server));
  }
  let map3 = new Map();
  for (let server of s) {
    let R = B(server);
    if (!map3.has(R)) {
      let V = map2.get(R) || [server],
        gop = V.length > 1,
        map4 = V.map((item) => item.id - 999)
          .filter((item) => item > 0)
          .sort((left, right) => left - right),
        a0 = map4.length > 2 && map4[map4.length - 1] - map4[0] + 1 === map4.length,
        phu = gop
          ? map4.length === 2 && map4[1] - map4[0] === 1
            ? "S" + map4[0] + " + S" + map4[1] + " đã gộp"
            : a0
              ? "S" + map4[0] + "–S" + map4[map4.length - 1] + " đã gộp, chơi chung một máy"
              : map4.length
                ? map4.map((item) => "S" + item).join(",\x20") + " đã gộp"
                : "đã gộp"
          : "";
      map3.set(R, {
        gop: gop,
        tieuDe: gop ? "Cụm " + ((map.get(R) || server).name || L(R)) : "",
        phu: phu,
        may: [],
      });
    }
    map3.get(R).may.push(server);
  }
  let list = [...map3.values()],
    list2 = list.filter((item) => !item.gop);
  return list2.length === 0 || ![...map2.values()].some((item) => item.length > 1)
    ? list
    : [
        ...list.filter((item) => item.gop),
        {
          gop: false,
          moi: true,
          tieuDe: "Máy chủ mới",
          phu: "chưa gộp",
          may: list2.flatMap((item) => item.may),
        },
      ];
}
function H(servers) {
  let list = [[]],
    m = 0;
  for (let o of O(b(servers))) {
    if (m > 0 && m + o.may.length > _) {
      list.push([]);
      m = 0;
    }
    list[list.length - 1].push(o);
    m += o.may.length;
  }
  return list;
}
var IP_DUOC_VAO = "IP được vào";
function T(picked) {
  return picked.state === "open" &&
    (picked.ipBypass === "maintenance" || picked.ipBypass === "full")
    ? {
        text: picked.ipBypass === "full" ? "Đầy" : "Bảo Trì",
        kind: "bypass",
        open: true,
        bypass: true,
      }
    : picked.state === "soon"
      ? { text: picked.stateText || "Sắp lên H5", kind: "soon", open: false, soon: true }
      : picked.state === "maintenance" || picked.state === "down"
        ? { text: "Bảo Trì", kind: "closed", open: false }
        : picked.state === "full"
          ? { text: "Đầy", kind: "full", open: false }
          : picked.load === 3
            ? { text: "Đông", kind: "busy", open: true }
            : picked.load === 2
              ? { text: "Khá", kind: "mid", open: true }
              : { text: "Nhanh", kind: "fast", open: true };
}
function W(picked) {
  return (picked.roles || [])
    .slice()
    .sort((left, right) => (right.lastLogin || 0) - (left.lastLogin || 0))
    .map((role) => {
      let m = i(role.party);
      return {
        name: String(role.name || ""),
        level: Math.max(1, Number(role.level) || 1),
        party: m.name,
        key: m.key,
        server: Number(role.server) || picked.id,
      };
    });
}
function L(k) {
  return k >= 1000 ? "S" + (k - 999) : "";
}
function K(picked, last) {
  let list = [];
  if (picked.id === last) {
    list.push({ text: "Vừa chơi", kind: "last" });
  }
  if (picked.new) {
    list.push({ text: "Mới", kind: "new" });
  }
  if (picked.recommended) {
    list.push({ text: "Đề cử", kind: "hot" });
  }
  if (picked.internal) {
    list.push({ text: "Nội bộ", kind: "inner" });
  }
  return list;
}
function U(servers, last) {
  let m = f(servers, last);
  return (
    m.find((picked) => picked.id === last && T(picked).open) ||
    m.find((picked) => T(picked).open) ||
    m[0] ||
    null
  );
}
var M = "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.",
  P = "Đã đăng xuất. Nhân vật đã được lưu.";
function j(hash) {
  switch (String(hash || "").replace(/^#/, "")) {
    case LABELS2.reload:
      return "Thẻ game vừa được tải lại nên phải vào lại máy chủ. Hãy chọn máy chủ rồi bấm Vào game.";
    case LABELS2.gone:
      return "Vé vào máy chủ đã hết hạn hoặc đã được dùng. Hãy chọn máy chủ lại.";
    case LABELS2.none:
      return "Hãy đăng nhập và chọn máy chủ để vào game.";
    case LABELS2.expired:
      return M;
    case LABELS2.logout:
      return P;
    default:
      return "";
  }
}
var LABELS = {
  noAccount: "Vui lòng nhập tên đăng nhập",
  noPassword: "Vui lòng nhập mật khẩu",
  success: "Đăng nhập thành công",
};
function Y(k) {
  switch (k.kind) {
    case "closed":
      return "Server đang bảo trì, vui lòng thử lại sau!";
    case "full":
      return "Xin lỗi server quá tải, vui lòng thử lại sau!";
    default:
      return "Server không thể đăng nhập, vui lòng thử lại sau.";
  }
}
export {
  v as a,
  D as b,
  C as c,
  b as d,
  O as e,
  H as f,
  IP_DUOC_VAO as g,
  T as h,
  W as i,
  K as j,
  U as k,
  M as l,
  j as m,
  LABELS as n,
  Y as o,
};
