import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  G as getTick,
  ba as getHead,
  p as i,
  q as k,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { a as file, b as id, c as id2 } from "./siege-window.js";
import { a as LABELS, f as x } from "./siege-labels.js";
import "./guild-window.js";
import "../core/list-row.js";
import "../ui-kit/window-bands.js";
import "./guild-art.js";
import "../ui-kit/text-format.js";
import { d as y } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import { V as Scroll, k as C, l as D } from "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { i as E } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var mt = [
    { key: "城主", gift: "每日免费领取金锭", n: 6 },
    { key: "副城主", gift: "每日免费领取银锭", n: 2 },
    { key: "兵马元帅", gift: "每日免费领取铁锭", n: 1 },
    { key: "政令大臣", gift: "每日免费领取铁锭", n: 1 },
    { key: "后勤总管", gift: "每日免费领取铁锭", n: 1 },
  ],
  QUY_TAC_CONG_THANH_TUONG_DUONG = "Quy tắc công thành Tương Dương",
  gt = [
    ["mct-cam", "Báo danh:"],
    ["mct-chu-trang", "Chỉ bang chủ được báo danh"],
    ["mct-chu-trang", "Trong kho phải có 1 [Bang Chủ Lệnh]"],
    ["mct-cam", "Thời gian:"],
    ["mct-chu-trang", "Công Thành Chiến mở vào"],
    ["mct-chu-trang", "20:00-21:00 Chủ Nhật"],
    ["mct-cam", "Địa điểm:"],
    ["mct-chu-trang", "Tìm Ngự Sứ để đến Tàng Long Đàm"],
    ["mct-chu-trang", "Chỉ được vào khi công thành chiến diễn ra"],
    ["", ""],
    ["mct-cam", "Quy tắc phân định thắng bại:"],
    ["mct-xanh", "1,Tại Tàng Long Đàm,rút Du Long Đao từ Chủ Kiếm Đài;"],
    ["mct-xanh", "(Chỉ Bang Chủ đã báo danh mới được rút)"],
    ["mct-xanh", "2,Trong 20 phút Du Long Đao không đổi chủ"],
    ["mct-xanh", "(Phần thắng thuộc về bang có Du Long Đao)"],
    ["mct-xanh", "(Người cầm bị đánh bại,Du Long Đao trở về Chủ Kiếm Đài)"],
    ["mct-xanh", "(Người giữ Đao đổi kênh,bản đồ,rời mạng thì Đao sẽ về Kiếm Đài)"],
    ["mct-xanh", "(Khi Du Long Đao trở về Kiếm Đài,thời gian được tính lại từ đầu)"],
    [
      "mct-xanh",
      "3,Nếu Du Long Đao đổi chủ nhiều lần đúng 16:00 chiến thắng thuộc về ai sở hữ Du Long Đao.Nếu kết thúc mà chưa có người sở hữu,sẽ được tính là không có bên chiến thắng,phe thủ thành xem như thất thủ.",
    ],
    ["", ""],
    ["mct-cam", "Hồi sinh và màu tên của người chơi:"],
    [
      "mct-tim",
      "Bang có Du Long Đao là phe thủ,tên màu xanh đậm.Bang xin công thành là phe công,tên màu đỏ.Bang chưa báo danh và người chưa vào bang là phe Trung Lập,tên màu cam.Nếu bị đánh bại ở Tàng Long Đàm, sẽ được hồi sinh tại điểm hồi sinh Tàng Long Đàm.",
    ],
    [
      "mct-tim",
      "Lưu ý:khi phe công và thủ chuyển đổi,điểm hồi sinh cũng sẽ thay đổi theo.Trong Tàng Long Đàm không thể dùng hoa hồng để hồi sinh.",
    ],
    ["", ""],
    ["mct-cam", "Du Long Đao:"],
    ["mct-chu-trang", "Là vũ khí của thành chủ,duy nhất của máy chủ!"],
    ["mct-chu-trang", "Tự động di chuyển khi đổi thành chủ"],
    ["mct-chu-trang", "Tự về Chú Kiếm Đài khi bắt đầu công thành"],
    ["", ""],
    ["mct-do-nhat", "Phần thưởng:"],
    [
      "mct-lam",
      "Mỗi 10 phút ở Tàng Long Đàm sẽ được điểm danh vọng Số danh vọng +10/20 được dựa theo bang nào có Du Long Đao,Bên thắng được thêm 8,000,000 Kinh Nghiệm Bang đã báo danh được thêm 5,000,000 Kinh Nghiệm Phần thưởng kinh nghiệm được khi kết thúc công thành.",
    ],
    [
      "mct-lam",
      "Lưu ý:Phần thưởng dành cho người chơi trên cấp 60,tích lũy đủ 20 phút tại Tàng Long Đàm trong thời gian công thành.",
    ],
  ],
  h = 475;
function getTextContent(I, ...N) {
  let joined = String(I)
    .replace(/<br\s*\/?>/gi, "\x0a")
    .replace(/<[^>]*>/g, "");
  N.forEach((item, index) => {
    joined = joined.split("$" + (index + 1)).join(String(item));
  });
  return joined;
}
function buildT(vao, part, P, x, y, w, h) {
  let a2 = k(i("div", "mct-t " + (P || ""), part), { x: x, y: y, w: w, h: h });
  vao.append(a2);
  return a2;
}
function buildT2(vao, N, x, y, w, a0) {
  let a1 = k(i("div", "mct-t mct-nhan" + (a0 ? " mct-giua" : "")), { x: x, y: y, w: w, h: 27 });
  a1.append(i("span", "", N));
  vao.append(a1);
  return a1;
}
function buildI(vao, N, x, y, w, h) {
  let a1 = k(i("div", "mct-i mct-i-" + N), { x: x, y: y, w: w, h: h });
  vao.append(a1);
  return a1;
}
function buildVien(vao, quyTacCongThanhTuongDuong, P, y) {
  buildI(vao, "muc", P - 218, y, 436, 27);
  return buildT(vao, quyTacCongThanhTuongDuong, "mct-vien mct-giua", P - 218, y, 436, 27);
}
function buildPop(I) {
  let vao = buildFrame({ ten: "mct-pop mct-" + I.ten, an: true });
  buildI(vao, I.bg, I.x, I.y, I.w, I.h);
  if (I.tb) {
    let csTieuDeElement = i("div", "mk-cs-tieu-de");
    Object.assign(csTieuDeElement.style, {
      left: I.tb.x + I.tb.w / 2 + "px",
      top: I.tb.y - 9 + "px",
      width: I.tb.w + "px",
      padding: "0",
    });
    csTieuDeElement.append(buildChu(I.tieuDe, "tieu-de"));
    vao.append(csTieuDeElement);
  } else {
    if (I.tt) {
      let absElement = k(i("div", "mk-abs"), I.tt);
      Object.assign(absElement.style, {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      });
      absElement.append(buildChu(I.tieuDe, "tieu-de"));
      vao.append(absElement);
    }
  }
  let closeElement = buildAn(getBuff(i("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  Object.assign(closeElement.style, { left: I.dong.x + "px", top: I.dong.y + "px", right: "auto" });
  vao.append(closeElement);
  let record = {
    el: vao,
    get mo() {
      return !vao.classList.contains("hidden");
    },
    hien() {
      vao.classList.remove("hidden");
      E(vao);
    },
    an() {
      vao.classList.add("hidden");
    },
  };
  closeElement.addEventListener("click", () => record.an());
  return record;
}
function buildChinh(N) {
  let siege = N.game && N.game.siege;
  if (!siege || !siege.lord || !siege.actions) {
    return;
  }
  let actions = siege.actions,
    lord = siege.lord;
  N.addStyle("css/m/cong-thanh.css");
  let win = null,
    luck = null,
    vienElement = null,
    list = [];
  function buildChinh() {
    win = getWin({
      tieuDe: LABELS["襄阳归属"],
      x: 86,
      y: 41,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mct-chinh",
      onDong: () => D(luck),
    });
    let vao = win.el;
    buildI(vao, "nen", 94, 77, 1088, 579);
    let tElement = k(i("div", "mct-t mct-giua"), { x: 132, y: 107, w: 373, h: 27 }),
      nhanElement = i("span", "mct-nhan");
    nhanElement.append(i("span", "", "Vũ khí chủ thành: "));
    tElement.append(nhanElement, i("span", "mct-ngoc", LABELS["MainUI_MiniMapMediator#游龙之刃"]));
    vao.append(tElement);
    luck = k(i("img", "mk-abs"), { x: 171, y: 162, w: 296, h: 142 });
    luck.alt = "";
    luck.draggable = false;
    luck.dataset.vlTap = "1";
    y(luck, () => ({ id: id2, count: 1 }));
    vao.append(luck);
    buildT2(vao, "Lợi ích chiếm thành", 199, 341, 224, true);
    let tElement2 = k(i("div", "mct-t mct-mota"), { x: 132, y: 388, w: 373 });
    tElement2.style.whiteSpace = "normal";
    for (let ah of getTextContent(LABELS["XiangYangGuiShuPanel#帮主特权"]).split("\x0a")) {
      let ai = i("div", "", ah.replace(/^\s+/, ""));
      if (/^\s/.test(ah)) {
        ai.style.paddingLeft = "1.2em";
      } else {
        if (tElement2.childNodes.length > 0) {
          ai.style.marginTop = "5px";
        }
      }
      tElement2.append(ai);
    }
    vao.append(tElement2);
    vienElement = buildT(vao, "", "mct-vien mct-giua mct-cat", 736, 97, 220, 27);
    mt.forEach((item, index) => {
      let y = 149 + 84 * index;
      vao.append(k(i("div", "mct-dong"), { x: 550, y: y, w: 592, h: 84 }));
      getHead({ x: 560, y: y + 12, vao: vao });
      vao.append(k(i("div", "mct-o"), { x: 640, y: y + 10, w: 349, h: 27 }));
      buildT2(vao, LABELS[item.key], 660, y + 10);
      list.push(buildT(vao, "", "mct-cam mct-giua mct-cat", 759, y + 10, 230, 27));
      buildT(vao, LABELS[item.gift] + "*" + item.n, "mct-xanh", 640, y + 47);
    });
    let ag = (chu, x, w, onBam) =>
      buildNut({
        chu: chu,
        kieu: "nho",
        x: x,
        y: 599,
        w: w,
        h: 40,
        khe: { x: 24 },
        onBam: onBam,
        vao: vao,
      });
    ag(LABELS["税率与税收"], 115.6, 163.6, () => a6.open());
    ag(LABELS["城战声望商店购物"], 303.2, 296, () => actions.shop());
    ag(LABELS["攻城规则查询"], 623.2, 163.6, () => a9.open());
    ag(LABELS["攻城日程查询"], 810.8, 163.6, () => a8.open());
    ag(LABELS["提交攻城申请"], 998.4, 163.6, () => a7.open());
  }
  let a6 = (() => {
      let pop = null,
        tax = 0,
        ae = 0,
        ngocElement = null,
        soElement = null,
        ngocElement2 = null,
        ngocElement3 = null,
        motaElement = null,
        motaElement2 = null,
        al = "RevenuePanel#",
        buildXanhDam = (ao, ap, aq) => {
          let parts = getTextContent(LABELS[al + "6"], ap).split("\x0a");
          motaElement.textContent = "";
          motaElement.append(
            i("span", "mct-xanh-dam", getTextContent(LABELS[al + "5"], ao)),
            i("span", "mct-do", parts[0]),
          );
          motaElement2.textContent = getTextContent(LABELS[al + "8"], aq);
        },
        buildNgoc = () => {
          pop = buildPop({
            ten: "thue",
            bg: "nho",
            x: 375,
            y: 65,
            w: 503,
            h: 611,
            tieuDe: LABELS["襄阳城税率与税收"],
            tb: { x: 493, y: 51, w: 268 },
            dong: { x: 826, y: 44 },
          });
          let vao = pop.el;
          buildI(vao, "thue", 389, 99, 479, 234);
          let ap = (as) => getTextContent(LABELS[al + as]).replace(/:\s*$/, "");
          buildT2(vao, ap("0"), 409, 120);
          buildT2(vao, ap("1"), 409, 168);
          buildT2(vao, ap("2"), 409, 229);
          buildT2(vao, ap("3"), 409, 278);
          ngocElement = buildT(vao, "", "mct-ngoc mct-giua", 543, 120, 311, 27);
          ngocElement.style.fontWeight = "400";
          let aq = () => {
            soElement.textContent = tax + "%";
          };
          buildNut({
            kieu: "tru",
            x: 544,
            y: 168,
            khe: { x: 10 },
            vao: vao,
            onBam: () => {
              if (tax > 0) {
                tax--;
                aq();
              }
            },
          });
          soElement = buildT(vao, "0%", "mct-so mct-cam mct-giua", 599, 176.5, 55, 22);
          buildNut({
            kieu: "cong",
            x: 664,
            y: 168,
            khe: { x: 10 },
            vao: vao,
            onBam: () => {
              if (tax < ae) {
                tax++;
                aq();
              }
            },
          });
          buildNut({
            chu: LABELS["确定"],
            kieu: "nho",
            x: 724,
            y: 168,
            w: 130,
            h: 40,
            khe: { x: 15 },
            vao: vao,
            onBam: () => actions.setTax(tax),
          });
          ngocElement2 = buildT(vao, "", "mct-ngoc mct-giua", 540, 229, 314, 27);
          vao.append(k(i("div", "mct-o"), { x: 540, y: 276.5, w: 314, h: 30 }));
          ngocElement3 = buildT(vao, "", "mct-ngoc mct-giua", 540, 278, 314, 27);
          ngocElement2.style.fontWeight = "400";
          ngocElement3.style.fontWeight = "400";
          buildBang({ x: 389, y: 345, w: 477, h: 229, vao: vao });
          buildVien(vao, ap("4"), 627.5, 357);
          motaElement = buildT(vao, "", "mct-mota mct-giua", 405, 397, 445, 25);
          buildT(
            vao,
            getTextContent(LABELS[al + "6"], "").split("\x0a")[1] || "",
            "mct-mota mct-chu-trang mct-giua",
            405,
            424,
            445,
            25,
          );
          let parts = getTextContent(LABELS[al + "7"]).split("\x0a");
          buildVien(vao, parts[0].replace(/:\s*$/, ""), 627.5, 464);
          buildT(vao, parts[1] || "", "mct-mota mct-chu-trang mct-giua", 405, 506, 445, 25);
          motaElement2 = buildT(vao, "", "mct-mota mct-xanh-dam mct-giua", 405, 538, 445, 25);
          buildXanhDam("", "", "");
          buildNut({
            chu: LABELS[al + "9"],
            kieu: "to",
            x: 389,
            y: 599,
            w: 200,
            h: 65,
            vao: vao,
            onBam: () => {
              pop.an();
              actions.takeTax();
            },
          });
          buildNut({
            chu: LABELS["取消"],
            kieu: "to",
            x: 670,
            y: 599,
            w: 200,
            h: 65,
            vao: vao,
            onBam: () => pop.an(),
          });
        };
      return {
        open() {
          if (!pop) {
            buildNgoc();
          }
          pop.hien();
          actions.askTax();
        },
        close: () => pop && pop.an(),
        set(ao) {
          if (pop) {
            tax = Math.trunc((ao.rate / 10000) * 100);
            ae = ao.c;
            ngocElement.textContent = tax + "%";
            soElement.textContent = tax + "%";
            ngocElement2.textContent = String(ao.yesterday);
            ngocElement3.textContent = String(ao.left);
            buildXanhDam(ao.b, ao.c, ao.a);
          }
        },
      };
    })(),
    a7 = (() => {
      let pop = null,
        motaElement = null,
        motaElement2 = null,
        af = "SumbitGongChengPanel#",
        buildT2 = () => {
          pop = buildPop({
            ten: "dk",
            bg: "nho",
            x: 401,
            y: 84,
            w: 503,
            h: 512,
            tieuDe: LABELS["提交攻城申请"],
            tb: { x: 543, y: 75, w: 220 },
            dong: { x: 852, y: 71 },
          });
          let vao = pop.el,
            parts = getTextContent(LABELS[af + "0"]).split("\x0a");
          buildVien(vao, parts[0].replace(/:\s*$/, ""), 652.5, 138);
          let joined = parts.slice(1).join("\x20"),
            tElement = k(i("div", "mct-t mct-mota mct-cam mct-giua"), {
              x: 431,
              y: 181,
              w: 445,
              h: 50,
            });
          tElement.style.whiteSpace = "normal";
          let index = joined.lastIndexOf("Đăng Ký");
          if (index >= 0) {
            tElement.append(
              joined.slice(0, index),
              i("span", "mct-xanh", "Đăng Ký"),
              joined.slice(index + 7),
            );
          } else {
            tElement.textContent = joined;
          }
          vao.append(tElement);
          buildVien(vao, getTextContent(LABELS[af + "1"]).replace(/:\s*$/, ""), 652.5, 247);
          let textContent = getTextContent(LABELS[af + "2"]),
            index2 = textContent.indexOf("]");
          buildT(vao, "", "mct-mota mct-cam mct-giua", 431, 289, 445, 25).append(
            i("span", "mct-ngoc", textContent.slice(0, index2 + 1)),
            textContent.slice(index2 + 1),
          );
          motaElement = buildT(vao, "", "mct-mota mct-xanh-dam mct-giua", 431, 327, 445, 50);
          vao.append(k(i("div", "mct-o"), { x: 420, y: 379, w: 465, h: 95 }));
          motaElement2 = buildT(vao, "", "mct-mota mct-do-nhat mct-giua", 430, 389, 445, 75);
          motaElement2.style.whiteSpace = "normal";
          tick = getTick({
            chu: "Tự động đăng ký Công Thành",
            x: 440,
            y: 478,
            vao: vao,
            onDoi: (auto) => actions.setAuto(auto),
          });
          tick.el.classList.add("mct-tudk");
          setAuto(aj, ak);
          buildNut({
            chu: LABELS[af + "3"],
            kieu: "to",
            x: 553.5,
            y: 514,
            w: 200,
            h: 65,
            vao: vao,
            onBam: () => {
              pop.an();
              actions.register();
            },
          });
        },
        setTime = (now) => {
          if (!pop) {
            return;
          }
          let date = new Date(now),
            ao = String(x)
              .replace(/\$3/g, String(date.getDate()))
              .replace(/\$2/g, String(date.getMonth() + 1))
              .replace(/\$1/g, String(date.getFullYear())),
            index = ao.indexOf("</font>");
          motaElement.textContent = getTextContent(ao.slice(0, index));
          motaElement2.textContent = getTextContent(ao.slice(index)).replace(/\n+/g, "\x20").trim();
        },
        tick = null,
        aj = true,
        ak = false,
        setAuto = (am, an) => {
          aj = am;
          ak = an;
          if (tick) {
            tick.datBat(am);
            tick.datTat(!an);
            tick.el.title = an
              ? "Bật thì mỗi kỳ công thành máy chủ tự đăng ký cho bang (trừ 1 Bang Chủ Lệnh)."
              : "Chỉ bang chủ hoặc phó bang đổi được.";
          }
        };
      return {
        open() {
          if (!pop) {
            buildT2();
          }
          setTime(Date.now());
          pop.hien();
          actions.askDate();
        },
        close: () => pop && pop.an(),
        setTime: setTime,
        setAuto: setAuto,
      };
    })(),
    a8 = (() => {
      let pop = null,
        giuaElement = null,
        lamElement = null,
        tElement = null,
        scroll = null,
        content = null,
        ai = getTextContent(LABELS["GongChengToDoPanel#0"])
          .split("\x0a")
          .map((item) => item.trim()),
        buildGiua = () => {
          pop = buildPop({
            ten: "tg",
            bg: "tg",
            x: 356,
            y: 206,
            w: 551.5,
            h: 257,
            tieuDe: LABELS["攻城日程查询"],
            tt: { x: 536, y: 218, w: 192, h: 41 },
            dong: { x: 861, y: 216 },
          });
          let vao = pop.el;
          giuaElement = buildT(vao, "", "mct-giua", 380, 288, 505, 27);
          buildT(vao, ai[1].replace(/:$/, ""), "mct-ngoc", 400, 340, 80, 27);
          let ngocElement = buildT(vao, "", "mct-ngoc mct-cat", 485, 340, 370, 27);
          lamElement = i("span", "mct-lam");
          ngocElement.append(":\x20", lamElement);
          buildT(vao, ai[2].replace(/:$/, ""), "mct-ngoc", 400, 372, 80, 27);
          buildT(vao, ":", "mct-ngoc", 485, 372, 10, 27);
          let parent = k(i("div", "mk-ds"), { x: 495, y: 372, w: 375, h: 64 }),
            viewport = k(i("div", "mct-trang"), { x: 0, y: 0, w: 346, h: 64 });
          content = i("div", "mct-trang-noi");
          tElement = i("div", "mct-t mct-do-nhat");
          Object.assign(tElement.style, {
            position: "relative",
            whiteSpace: "normal",
            paddingLeft: "4px",
          });
          content.append(tElement);
          viewport.append(content);
          parent.append(viewport);
          vao.append(parent);
          scroll = new Scroll({
            parent: parent,
            viewport: viewport,
            content: content,
            x: 350,
            y: 0,
            height: 64,
          });
        },
        set = (al) => {
          if (!pop) {
            return;
          }
          let am = al[0];
          if (!am) {
            giuaElement.textContent = "";
            lamElement.textContent = "";
            tElement.textContent = "";
          } else {
            let date = new Date(am.at);
            giuaElement.textContent =
              ai[0] +
              "\x20" +
              date.getFullYear() +
              "-" +
              (date.getMonth() + 1) +
              "-" +
              date.getDate() +
              "    20:00-21:00";
            lamElement.textContent = am.defend;
            tElement.textContent = am.attack.join(",\x20");
          }
          scroll.update(content.offsetHeight || 0);
        };
      return {
        open() {
          if (!pop) {
            buildGiua();
          }
          set([]);
          pop.hien();
          actions.askList();
        },
        close: () => pop && pop.an(),
        set: set,
      };
    })(),
    a9 = (() => {
      let pop = null,
        trangNoiElement = null,
        soElement = null,
        muiElement = null,
        muiElement2 = null,
        ah = 0,
        ai = 1,
        aj = () => {
          trangNoiElement.style.transform = "translateY(" + -ah * h + "px)";
          soElement.textContent = ah + 1 + "/" + ai;
          muiElement.disabled = ah <= 0;
          muiElement2.disabled = ah >= ai - 1;
        },
        buildTrang = () => {
          pop = buildPop({
            ten: "qt",
            bg: "nho",
            x: 374,
            y: 35,
            w: 503,
            h: 643,
            tieuDe: LABELS["攻城规则查询"],
            tb: { x: 492, y: 21, w: 268 },
            dong: { x: 826, y: 9 },
          });
          let vao = pop.el;
          buildVien(vao, QUY_TAC_CONG_THANH_TUONG_DUONG, 625, 82);
          let trangElement = k(i("div", "mct-trang"), { x: 394, y: 129, w: 463, h: h });
          trangNoiElement = i("div", "mct-trang-noi mct-t mct-mota");
          trangNoiElement.style.whiteSpace = "normal";
          for (let [className, second] of gt) {
            trangNoiElement.append(i("div", className, second));
          }
          trangElement.append(trangNoiElement);
          vao.append(trangElement);
          muiElement = i("button", "mct-mui mct-mui-trai");
          muiElement2 = i("button", "mct-mui mct-mui-phai");
          for (let [buff, x, third] of [
            [muiElement, 545, -1],
            [muiElement2, 702.5, 1],
          ]) {
            buff.type = "button";
            k(buff, { x: x, y: 623, w: 17.5, h: 35 });
            getBuff(buildAn(buff), 17.5, 35, { x: 30 });
            buff.addEventListener("click", () => {
              ah = Math.max(0, Math.min(ai - 1, ah + third));
              aj();
            });
            vao.append(buff);
          }
          vao.append(k(i("div", "mct-trang-o"), { x: 592.5, y: 625.5, w: 80, h: 30 }));
          soElement = buildT(vao, "", "mct-so mct-ngoc mct-giua", 592.5, 629, 80, 22);
        };
      return {
        open() {
          if (!pop) {
            buildTrang();
          }
          pop.hien();
          E(pop.el);
          ai = Math.max(1, Math.ceil((trangNoiElement.offsetHeight || 0) / h));
          ah = Math.min(ah, ai - 1);
          aj();
        },
        close: () => pop && pop.an(),
      };
    })(),
    aa = () => C(luck, file, id, { mode: "tick" });
  function close() {
    if (win) {
      D(luck);
      win.an();
    }
  }
  Object.assign(lord, {
    open() {
      if (win && win.mo) {
        close();
        return;
      }
      if (!win) {
        buildChinh();
      }
      vienElement.textContent = "";
      list.forEach((item) => {
        item.textContent = "";
      });
      win.hien();
      aa();
      actions.askLord();
    },
    close: close,
    isOpen: () => !!(win && win.mo),
    setLord(lord) {
      if (win) {
        vienElement.textContent = lord.guildName;
        list.forEach((item, index) => {
          item.textContent = lord.names[index + 1] || LABELS["无"];
        });
      }
    },
    refresh() {
      if (win && win.mo) {
        actions.askLord();
      }
    },
    closeAll() {
      close();
      a6.close();
      a7.close();
      a8.close();
      a9.close();
    },
  });
  Object.assign(lord.revenue, a6);
  Object.assign(lord.submit, a7);
  Object.assign(lord.todo, a8);
  Object.assign(lord.help, a9);
}
export { buildChinh as dung };
