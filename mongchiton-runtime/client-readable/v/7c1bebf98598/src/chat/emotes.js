import { A as getHref, x as getSrc } from "../core/environment.js";
var src = getSrc("/art/program526/skin/skin.tse/"),
  src2 = getSrc("/art/program526/skin/ui.tse/"),
  f = src + "ui.button.close",
  x = src + "ui.button.hide",
  N = src2 + "ui.main.button.send",
  _ = src2 + "ui.main.button.biaoqing",
  LABELS = [
    "Ôm quyền chào",
    "Cầm kiếm múa",
    "Uống rượu say",
    "Cười lăn",
    "Ngủ zzz",
    "Vỗ tay",
    "Cờ trắng đầu hàng",
    "Ngất xỉu sao quay",
    "Cười nham hiểm",
    "Nhếch mép đắc ý",
    "Nháy mắt",
    "Ngáp dài",
    "Run sợ",
    "Suy nghĩ",
    "Nghi ngờ",
    "Cảm động rưng rưng",
    "Thở dài",
    "Bực bội",
    "Choáng váng",
    "Tức hộc máu",
    "Sợ tái mặt",
    "Mắt long lanh",
    "Cảm ơn",
    "Xin lỗi",
    "Xin chào",
    "Tạm biệt",
    "Gật đầu đồng ý",
    "Lắc đầu từ chối",
    "Xin đồ",
    "Tìm tổ đội",
    "Chờ chút",
    "Cố lên",
    "PK thắng",
    "PK thua",
    "Bị đánh bay",
    "Tung chưởng",
    "Đá liên hoàn",
    "Thiền định",
    "Luyện công",
    "Nhận nhiệm vụ",
    "Vận tiêu",
    "Đào khoáng",
    "Đếm tiền",
    "Ăn bánh bao",
    "Uống trà",
    "Câu cá",
    "Thổi sáo",
    "Nhận quà",
    "Mở rương",
    "Nhặt đồ rơi",
    "Lên cấp",
    "Đột phá",
    "Hồi sinh",
    "Ôm tiền bỏ chạy",
    "Khóc nghèo",
    "Đại hiệp ra mắt",
  ],
  VALUE_28 = 28,
  g = (() => {
    let list = [],
      face28Path = (index, z, B) =>
        list.push({
          code: "[#" + index + "]",
          url: getHref("img/brand/bc-" + z + ".webp"),
          url2: getHref("img/brand/bc-" + z + "@2x.webp"),
          jpg: B ? getSrc("/res/ui/face28/" + z + ".jpg") : "",
        });
    for (let index = 11, z = 1; index <= 39; index++) {
      if (index !== 35) {
        face28Path(index, z, true);
        z++;
      }
    }
    for (let index = 0; index < LABELS.length; index++) {
      face28Path(41 + index, 29 + index, false);
    }
    return list;
  })(),
  map = new Map(g.map((item) => [item.code, item])),
  map2 = new Map(g.map((item) => [item.code, item.url]));
function getSrc2(alt) {
  return map2.get(alt);
}
function E(o, className = "sx-face") {
  let image = document.createElement("img");
  image.className = className;
  image.alt = o.code;
  image.src = o.url;
  image.srcset = o.url2 + " 2x";
  if (o.jpg) {
    image.addEventListener(
      "error",
      () => {
        image.removeAttribute("srcset");
        image.src = o.jpg;
      },
      { once: true },
    );
  }
  return image;
}
var VALUE_3 = 3,
  pattern = /\[#\d+\]/g;
function I() {
  let o = 0;
  return {
    pattern: pattern,
    node: (q) => {
      let r = map.get(q[0]);
      return !r || o >= VALUE_3 ? null : (o++, E(r));
    },
  };
}
function getSayParts(q) {
  let list = [],
    z = 0,
    B = 0;
  for (let D of q.matchAll(pattern)) {
    let src = getSrc2(D[0]);
    if (!(!src || B >= VALUE_3)) {
      if (D.index > z) {
        list.push(q.slice(z, D.index));
      }
      list.push({ url: src });
      B++;
      z = D.index + D[0].length;
    }
  }
  return B === 0 ? null : (z < q.length && list.push(q.slice(z)), list);
}
function buildArt(iconBtnElement, q) {
  let getBackgroundImage = (B) => 'url("' + q + "." + B + '.png")',
    image = new Image();
  image.onload = () => {
    iconBtnElement.classList.add("has-art");
    iconBtnElement.style.backgroundImage = getBackgroundImage("up");
    iconBtnElement.addEventListener("mouseenter", () => {
      iconBtnElement.style.backgroundImage = getBackgroundImage("over");
    });
    iconBtnElement.addEventListener("mouseleave", () => {
      iconBtnElement.style.backgroundImage = getBackgroundImage("up");
    });
    iconBtnElement.addEventListener("mousedown", () => {
      iconBtnElement.style.backgroundImage = getBackgroundImage("down");
    });
    iconBtnElement.addEventListener("mouseup", () => {
      iconBtnElement.style.backgroundImage = getBackgroundImage("over");
    });
  };
  image.src = q + ".up.png";
}
var T = ["xi", "shuai", "ku", "nu"].map((item) => src2 + ("ui.friend.face." + item + ".png")),
  k = src2 + "ui.scene.addfriend.tip.png",
  v = src2 + "ui.friend.ico.tan.png",
  F = src2 + "ui.friend.ico.yan.png";
export {
  f as a,
  x as b,
  N as c,
  _ as d,
  LABELS as e,
  VALUE_28 as f,
  g,
  getSrc2 as h,
  E as i,
  VALUE_3 as j,
  pattern as k,
  I as l,
  getSayParts as m,
  buildArt as n,
  T as o,
  k as p,
  v as q,
  F as r,
};
