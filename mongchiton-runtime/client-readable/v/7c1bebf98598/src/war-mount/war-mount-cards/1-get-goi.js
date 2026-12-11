import {
  E as c,
  H as LABELS3,
  I as buildText,
  J as buildC,
  M as buildBanner,
  O as k,
  U as n,
} from "../war-mount-window.js";
import {
  c as getRoot,
  d as r,
  i as getWoundFrame,
  k as getClaim2,
  p as v,
} from "../../ui-kit/drawer-controls.js";
import { a as w } from "../../ui-kit/title-tooltip.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import { b as HUY_BO, f as getBox } from "../../ui-kit/alert-dialog.js";
function Ut(desk) {
  let w = desk ? k.W : 584,
    nameX = desk ? 4 : 6,
    nameW = desk ? 168 : 186,
    cardX = nameX + nameW + 4,
    cardW = desk ? 98 : 120,
    cardGap = 3,
    listW = cardX + 3 * cardW + 2 * cardGap - nameX;
  return {
    W: w,
    NAME_X: nameX,
    NAME_W: nameW,
    CARD_X: cardX,
    CARD_W: cardW,
    CARD_GAP: cardGap,
    LIST_W: listW,
    H: desk ? k.H : 440,
    HEAD_H: 56,
    TOP: 62,
    CARD_HEAD: desk ? 164 : 146,
    BTN_H: 28,
    fs: { ten: 16, gia: 16, n: 14, sale: 12, side: 15 },
    now: { x: desk ? 12 : 82, y: 32, w: desk ? 300 : 330 },
    gold: { x: w - 206, y: 8, w: 194 },
    note: { x: w - 206, y: 32, w: 194 },
    side: { tier: 26, today: 46, bar: desk ? 112 : 86, w: nameW - 16 },
    card: {
      ten: 4,
      old: 24,
      oldW: cardW - 44,
      sale: [cardW - 40, 25],
      price: 41,
      days: 61,
      left: 95,
    },
  };
}
var VALUE_8000 = 8000;
var LABELS = ["Miễn phí", "Premium", "VIP"];
function mt(F) {
  let G = Math.max(0, Math.floor(F)),
    H = Math.floor(G / 86400),
    I = Math.floor((G % 86400) / 3600),
    max = Math.floor((G % 3600) / 60);
  return H > 0
    ? I > 0
      ? H + " ngày " + I + " giờ"
      : H + " ngày"
    : I > 0
      ? max > 0
        ? I + " giờ " + max + " phút"
        : I + " giờ"
      : Math.max(max, G > 0 ? 1 : 0) + " phút";
}
function _t(F) {
  let G = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour12: false,
    })
      .formatToParts(new Date(F))
      .map((formatToPart) => [formatToPart.type, formatToPart.value]),
  );
  return G.hour + ":" + G.minute + "\x20" + G.day + "/" + G.month + "/" + G.year;
}
function bt(info, isRunning) {
  let J = (performance.now() - info.at) / 1000,
    premiumLeft = Math.max(0, info.premiumLeft - J),
    vipLeft = Math.max(0, info.vipLeft - J),
    tier = vipLeft > 0 ? 2 : premiumLeft > 0 ? 1 : 0,
    limit = tier === info.tier ? info.limitToday : tier === 0 ? B(info, 0).gioMoiNgay * 3600 : 0,
    used = Math.min(limit > 0 ? limit : 1 / 0, info.usedToday + (isRunning && tier === 0 ? J : 0));
  return {
    tier: tier,
    premiumLeft: premiumLeft,
    vipLeft: vipLeft,
    limit: limit,
    used: used,
    left: tier === 2 ? vipLeft : premiumLeft,
  };
}
function B(info, tier) {
  return (
    (info && info.packs.find((pack) => pack.ma === tier)) || {
      ma: tier,
      ten: LABELS[tier] || "",
      gia: 0,
      giaGach: 0,
      soNgay: 0,
      gioMoiNgay: 0,
    }
  );
}
function Et(info, isRunning) {
  let H = bt(info, isRunning),
    ten = B(info, H.tier).ten;
  return H.tier > 0
    ? "Gói " + ten + " · còn " + mt(H.left)
    : H.limit > 0
      ? ten + " · hôm nay còn " + mt(H.limit - H.used)
      : ten;
}
function buildLock() {
  return getRoot("i", "tc-lock");
}
function buildGoiNhac(onPut) {
  let root = getRoot("div", "tc-goi-nhac hidden"),
    root2 = getRoot("div", "tc-goi-nhac-ten t-bold"),
    root3 = getRoot(
      "div",
      "tc-goi-nhac-loi",
      k.desk
        ? "Xem thử được; chạy / nhận thưởng thì mua gói."
        : "Đang xem thử: thiết lập xem được, muốn chạy / nhận thưởng thì mua gói.",
    ),
    claim2 = getClaim2("button", "XEM GÓI", onPut);
  claim2.classList.add("tc-goi-nhac-nut", "t-bold");
  let root4 = getRoot("div", "tc-goi-nhac-chu");
  root4.append(root2, root3);
  root.append(buildLock(), root4, claim2);
  return {
    root: root,
    set(textContent) {
      root2.textContent = textContent;
      v(root, !textContent);
    },
  };
}
function getGoi(K) {
  let T = Ut(k.desk),
    {
      W: w2,
      H: h,
      HEAD_H: headH,
      TOP: top,
      CARD_HEAD: cardHead,
      BTN_H: btnH,
      fs: a5,
      NAME_X: nameX,
      NAME_W: nameW,
      CARD_X: cardX,
      CARD_W: cardW,
      CARD_GAP: cardGap,
      LIST_W: listW,
    } = T,
    y = top + cardHead,
    height = h - y - 6,
    tabElement = r(getRoot("div", "tc-tab tc-goi"), 0, 0, w2, h);
  tabElement.style.setProperty("--tc-goi-name", nameW + "px");
  tabElement.style.setProperty("--tc-goi-cell", cardW + "px");
  tabElement.appendChild(n(w2, h));
  let banner = buildBanner(w2, headH, "GÓI TRỢ CHIẾN", "", null),
    name = buildText("", a5.n, LABELS3.PAPER, false, { ...T.now });
  name.classList.add("tc-nowrap");
  let text = buildText("", a5.n, LABELS3.GOLD_LIGHT, true, { ...T.gold, align: "right" }),
    text2 = buildText("Gói không tự gia hạn.", a5.n, LABELS3.PAPER, false, {
      ...T.note,
      align: "right",
    });
  banner.root.append(name, text, text2);
  tabElement.appendChild(banner.root);
  let aj = tabElement,
    y2 = top,
    woundFrame = getWoundFrame("backGroud", nameX, y2, nameW, cardHead - 2),
    text3 = buildText("So sánh các gói", a5.side, LABELS3.GOLD_LIGHT, true, { x: 8, y: 5 }),
    name2 = buildText("", a5.n, LABELS3.PAPER, false, { x: 8, y: T.side.tier, w: T.side.w }),
    text4 = buildText("", a5.n, LABELS3.PAPER, false, { x: 8, y: T.side.today, w: T.side.w }),
    progressElement = r(getRoot("div", "tc-progress"), 8, T.side.bar, nameW - 16, 6),
    root = getRoot("div", "tc-progress-fill");
  progressElement.appendChild(root);
  let root2 = getRoot("div", "tc-text tc-fs-" + a5.n + " tc-c-paper tc-goi-legend");
  r(root2, 8, cardHead - 30);
  root2.append(
    getRoot("span", "tc-goi-tick", "✓"),
    document.createTextNode(" có   "),
    buildLock(),
    document.createTextNode(" cần gói cao hơn"),
  );
  woundFrame.append(text3, name2, text4, progressElement, root2);
  aj.appendChild(woundFrame);
  let as = [0, 1, 2].map((tier) => {
      let nameX = cardX + tier * (cardW + cardGap),
        woundFrame = getWoundFrame("backGroud", nameX, y2, cardW, h - top - 4);
      woundFrame.classList.add("tc-goi-card", "tc-goi-card-" + tier);
      let card = T.card,
        ten = buildText(
          LABELS[tier],
          a5.ten,
          tier === 2 ? LABELS3.GOLD_LIGHT : LABELS3.PAPER,
          true,
          { x: 0, y: card.ten, w: cardW, align: "center" },
        ),
        root = getRoot("div", "tc-goi-sale tc-fs-" + a5.sale + " t-bold");
      r(root, card.sale[0], card.sale[1]);
      let old = buildText("", a5.n, LABELS3.PAPER_DIM, false, {
        x: 0,
        y: card.old,
        w: card.oldW,
        align: "right",
      });
      old.classList.add("tc-goi-old");
      let price = buildText("", a5.gia, LABELS3.GOLD_LIGHT, true, {
          x: 0,
          y: card.price,
          w: cardW,
          align: "center",
        }),
        days = buildText("", a5.n, LABELS3.PAPER, false, {
          x: 2,
          y: card.days,
          w: cardW - 4,
          align: "center",
        }),
        left = buildText("", a5.n, LABELS3.JADE, true, {
          x: 0,
          y: card.left,
          w: cardW,
          align: "center",
        }),
        claim2 = getClaim2("button", "MUA", () => buildGoiHop2(tier));
      claim2.classList.add("tc-goi-mua", "tc-fs-" + a5.n, "t-bold");
      r(claim2, 8, cardHead - btnH - 4, cardW - 16, btnH);
      v(claim2, tier === 0);
      woundFrame.append(ten, root, old, price, days, left, claim2);
      woundFrame.addEventListener("click", (event) => {
        if (!(
          event.target instanceof Element &&
          event.target.closest(".tc-goi-mua") === claim2 &&
          !claim2.disabled
        )) {
          buildGoiHop(tier);
        }
      });
      aj.appendChild(woundFrame);
      return {
        card: woundFrame,
        ten: ten,
        sale: root,
        old: old,
        price: price,
        days: days,
        left: left,
        button: claim2,
      };
    }),
    viewport = r(getRoot("div", "tc-view tc-goi-bang"), nameX, y2 + cardHead, listW, height),
    content = r(getRoot("div", "tc-scroll tc-goi-list"), 0, 0, listW);
  viewport.appendChild(content);
  aj.appendChild(viewport);
  let scroll = new Scroll({
      parent: tabElement,
      viewport: viewport,
      content: content,
      x: k.desk ? w2 - 24 : w2 - 19,
      y: y,
      height: height,
    }),
    offsetHeight = 0,
    info = null,
    az = false,
    timer = 0,
    aB = (Date.now() % 1000000000) | 0,
    json = "";
  function buildGoiTr() {
    let json2 = JSON.stringify([info.features, info.packs]);
    if (json2 !== json) {
      json = json2;
      if (K.mobile) {
        buildText2();
        offsetHeight = 0;
        return;
      }
      content.replaceChildren(
        ...info.features.map((feature) => {
          let root = getRoot("div", "tc-goi-tr"),
            root2 = getRoot(
              "div",
              "tc-text tc-fs-15 tc-c-paper tc-goi-row",
              feature.ten.split(":")[0],
            );
          w(root2, feature.ten);
          root.appendChild(root2);
          [0, 1, 2].forEach((tier) => {
            let root2 = getRoot("div", "tc-goi-cell tc-goi-cell-" + tier);
            root2.appendChild(
              feature.goi <= tier ? getRoot("span", "tc-goi-tick", "✓") : buildLock(),
            );
            root2.addEventListener("click", () => buildGoiHop(tier));
            root.appendChild(root2);
          });
          return root;
        }),
      );
      offsetHeight = 0;
    }
  }
  function buildText2() {
    let roots = [];
    [0, 1, 2].forEach((tier) => {
      let features = info.features.filter((feature) => feature.goi === tier);
      if (features.length) {
        let ten = B(info, tier).ten;
        roots.push(
          getRoot(
            "div",
            "tc-text mtc-hd-ten",
            tier === 0 ? "Mọi gói (" + ten + ")" : "Thêm ở " + ten,
          ),
        );
      }
      for (let feature of features) {
        let root = getRoot("div", "tc-goi-tr"),
          root2 = getRoot("div", "tc-text tc-goi-row", feature.ten.split(":")[0]);
        w(root2, feature.ten);
        root.append(root2, getRoot("span", "tc-goi-tick", "✓"));
        root.addEventListener("click", () => buildGoiHop(tier));
        roots.push(root);
      }
    });
    content.replaceChildren(...roots);
  }
  function buildCurrent() {
    if (!info) {
      return;
    }
    buildGoiTr();
    let offsetHeight2 = content.offsetHeight;
    if (offsetHeight2 > 0 && offsetHeight2 !== offsetHeight) {
      scroll.update(offsetHeight2, offsetHeight > 0);
      offsetHeight = offsetHeight2;
    }
    let isRunning = K.running(),
      aK = bt(info, isRunning),
      aL = B(info, aK.tier);
    buildC(name, "Đang dùng: " + Et(info, isRunning), aK.tier > 0 ? LABELS3.JADE : LABELS3.PAPER);
    text.textContent = "Tpoint đang có: " + c(K.gold());
    buildC(
      name2,
      aK.tier > 0
        ? "Gói " + aL.ten + " tới " + _t(Date.now() + aK.left * 1000)
        : "Đang dùng gói Miễn phí",
    );
    let aM = aK.tier === 0 && aK.limit > 0;
    v(text4, !aM);
    v(progressElement, !aM);
    if (aM) {
      text4.textContent =
        "Hôm nay đã chạy " + mt(aK.used) + " / " + mt(aK.limit) + ", 0:00 tính lại.";
      root.style.width = Math.round((nameW - 16) * Math.min(1, aK.used / aK.limit)) + "px";
    }
    as.forEach((item, index) => {
      let aP = B(info, index);
      item.ten.textContent = aP.ten;
      let aQ = aP.giaGach > aP.gia && aP.gia > 0 ? Math.round((1 - aP.gia / aP.giaGach) * 100) : 0;
      item.sale.textContent = aQ > 0 ? "-" + aQ + "%" : "";
      v(item.sale, aQ <= 0);
      item.old.textContent = aP.giaGach > aP.gia ? c(aP.giaGach) : "";
      item.price.textContent = aP.gia > 0 ? c(aP.gia) + " Tpoint" : "0 Tpoint";
      item.days.textContent =
        index === 0
          ? aP.gioMoiNgay > 0
            ? aP.gioMoiNgay + " giờ mỗi ngày"
            : "Không giới hạn giờ"
          : aP.soNgay + " ngày · không giới hạn giờ";
      let premiumLeft = index === 1 ? aK.premiumLeft : index === 2 ? aK.vipLeft : 0;
      item.left.textContent =
        index === 0
          ? aK.tier === 0
            ? "ĐANG DÙNG"
            : ""
          : premiumLeft > 0
            ? "Còn " + mt(premiumLeft)
            : "";
      item.card.classList.toggle("is-current", index === aK.tier);
      let textContent = premiumLeft > 0 ? "GIA HẠN" : "MUA",
        aT = info.on && !az;
      if (index === 1 && aK.vipLeft > 0) {
        textContent = "ĐÃ CÓ VIP";
        aT = false;
      }
      item.button.textContent = textContent;
      item.button.disabled = !aT;
    });
  }
  function buildGoiHop(tier) {
    if (!info) {
      return;
    }
    let aJ = B(info, tier),
      aK = bt(info, K.running()),
      text = "";
    if (tier === 0) {
      text =
        "Gói " +
        aJ.ten +
        " có sẵn, không cần mua" +
        (aJ.gioMoiNgay > 0
          ? ": Trợ Chiến chạy " + aJ.gioMoiNgay + " giờ mỗi ngày, 0:00 tính lại"
          : "") +
        "." +
        (aK.tier > 0
          ? " Đang dùng gói " + B(info, aK.tier).ten + ", hết hạn thì về gói " + aJ.ten + "."
          : "");
    } else {
      if (info.on) {
        if (az) {
          text = "Đang chờ máy chủ trả lời lần mua trước, đại hiệp đợi giây lát.";
        } else {
          if (tier === 1 && aK.vipLeft > 0) {
            text =
              "Đại hiệp đang dùng gói " +
              B(info, 2).ten +
              " (đã gồm mọi chức năng của " +
              aJ.ten +
              ") tới " +
              _t(Date.now() + aK.vipLeft * 1000) +
              ", chưa cần mua " +
              aJ.ten +
              ".";
          }
        }
      } else {
        text = "Gói Trợ Chiến chưa mở bán.";
      }
    }
    if (text) {
      getBox({ cls: "tc-goi-hop", title: "Gói " + aJ.ten, text: text });
      return;
    }
    buildGoiHop2(tier);
  }
  function buildGoiHop2(tier) {
    if (!info || az) {
      return;
    }
    let aJ = B(info, tier),
      aK = bt(info, K.running()),
      premiumLeft = tier === 1 ? aK.premiumLeft : aK.vipLeft,
      aM = K.gold();
    if (aM < aJ.gia) {
      getBox({
        cls: "tc-goi-hop",
        title: "Chưa đủ Tpoint",
        text:
          "Gói " +
          aJ.ten +
          "\x20" +
          aJ.soNgay +
          " ngày cần " +
          c(aJ.gia) +
          " Tpoint, đại hiệp đang có " +
          c(aM) +
          " Tpoint.",
      });
      return;
    }
    let aN = premiumLeft > 0,
      aO = _t(Date.now() + (premiumLeft + aJ.soNgay * 86400) * 1000),
      aP =
        tier === 2 && aK.premiumLeft > aK.vipLeft
          ? "Gói Premium còn hạn được giữ lại: tạm dừng trong lúc dùng VIP, VIP hết thì Premium chạy tiếp (hạn Premium dời tới " +
            _t(Date.now() + (aK.premiumLeft + aJ.soNgay * 86400) * 1000) +
            ")."
          : "";
    getBox({
      cls: "tc-goi-hop",
      title: aN ? "Gia hạn gói" : "Mua gói",
      text: [
        (aN ? "Gia hạn" : "Mua") +
          " gói " +
          aJ.ten +
          " thêm " +
          aJ.soNgay +
          " ngày với giá " +
          c(aJ.gia) +
          " Tpoint?",
        "Hạn dùng mới: tới " + aO + ".",
        "Tpoint còn lại sau khi mua: " + c(aM - aJ.gia) + ".",
        aP,
        "Gói không tự gia hạn khi hết hạn.",
      ].filter(Boolean),
      buttons: [
        {
          label: "Đồng ý",
          cls: "tc-goi-dongy",
          run: () => {
            az = true;
            aB = (aB + 1) | 0;
            K.buy(tier, aJ.gia, aB);
            let aQ = aB;
            clearTimeout(timer);
            timer = setTimeout(() => {
              if (az && aB === aQ) {
                az = false;
                buildCurrent();
                getBox({
                  cls: "tc-goi-hop",
                  title: "Chưa mua được",
                  text: "Máy chủ chưa trả lời lần mua này. Đại hiệp xem lại Tpoint và hạn gói rồi thử lại sau.",
                });
              }
            }, VALUE_8000);
            buildCurrent();
          },
        },
        { label: HUY_BO, cancel: true },
      ],
    });
  }
  return {
    root: tabElement,
    setInfo(info2) {
      info = info2;
      az = false;
      clearTimeout(timer);
      if (info2.message) {
        getBox({
          cls: "tc-goi-hop",
          title: info2.ok ? "Mua gói thành công" : "Chưa mua được",
          text: info2.message,
        });
      }
      buildCurrent();
    },
    tick: buildCurrent,
    onShow: buildCurrent,
    setFree() {},
  };
}
var VALUE_790 = 790;
var VALUE_640 = 640;
var VALUE_469 = 469;
var VALUE_116 = 116;
var VALUE_80 = 80;
var VALUE_22 = 22;
var VALUE_222 = 22;
var y = 6;
var nameX = 8;
var VALUE_25 = 25;
var VALUE_38 = 38;
var VALUE_44 = 44;
var VALUE_48 = 48;
var LABELS2 = Object.freeze({
  HO_PHAP: "Hộ Pháp",
  TONG_QUAT: "Tổng quát",
  NHAT_TRINH: "Nhật Trình",
  PHO_BAN: "Phó bản",
  TRAIN: "Train quái",
  VAN_TIEU: "Vận tiêu",
  NHIEM_VU: "Nhiệm vụ",
  SAT_TRAN: "Sát Trận",
  TRUY_KICH: "Truy kích",
  AN_OAN: "Ân Oán",
  SAN_LUNG: "Săn lùng",
  HANH_TRANG: "Hành Trang",
  HIEN_THI: "Hiển thị",
  GOI: "Gói Trợ Chiến",
});
export {
  B,
  Et,
  LABELS2,
  VALUE_116,
  VALUE_22,
  VALUE_222,
  VALUE_25,
  VALUE_38,
  VALUE_44,
  VALUE_469,
  VALUE_48,
  VALUE_640,
  VALUE_790,
  VALUE_80,
  bt,
  buildGoiNhac,
  buildLock,
  getGoi,
  nameX,
  y,
};
