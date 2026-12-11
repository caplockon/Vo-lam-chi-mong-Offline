import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  K as getInput,
  R as buildHopHoi,
  p as i,
  q as j,
} from "../ui-kit/mobile-window.js";
import {
  a as buildMasked,
  c as PACKET,
  e as VALUE_0,
  f as VALUE_1,
  g as VALUE_2,
  n as u,
  p as v,
  q as w,
  r as x,
} from "./bag-password-window.js";
import { b as LABELS2 } from "./bag-password-labels.js";
import "./bag-window.js";
import "../ui-kit/item-icon.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = {
  theKhoa: "Khóa/ Mở khóa rương",
  moKhoa: "Mở khóa rương",
  hoiKhoa: "Xác nhận khóa rương?",
  hoiDoi: "Xác nhận đổi mật mã khóa rương?",
  huyKhoa: "Hủy khóa rương",
  nhapHienTai: "Nhập mã rương hiện tại để xác nhận.",
  hoiHuy: "Xác nhận hủy khóa rương?",
  huyMa: "Hủy mật mã",
  doiMa: "Đổi mật mã",
};
function buildKhoa(z) {
  let { bus, socket } = z;
  z.addStyle("css/m/hanh-ly.css");
  let record = { has: false, unlocked: false },
    U = "dat",
    win = null,
    the = null,
    vao = null,
    a2 = null,
    a3 = (ae, af) => socket.send(ae, af),
    a4 = (chu) => buildHopHoi({ tieuDe: LABELS2["提示"], chu: chu, huy: null });
  function buildKhoa() {
    win = getWin({
      tieuDe: LABELS2["宝箱锁"],
      x: 340,
      y: 168,
      w: 600,
      h: 334,
      tieuDeW: 327,
      ten: "mhl-khoa",
      onDong: () => aa(),
    });
    vao = i("div", "mk-abs");
    win.them(vao);
    the = getThe({
      ds: [LABELS.theKhoa, LABELS2["设置和更改密码"]],
      x: 419.5,
      y: 201,
      buoc: 221,
      kieu: "ngang",
      vao: win.el,
      onChon: (ae) => {
        U = ae === 0 ? "mo" : "doi";
        buildKe();
      },
    });
    the.nodes.forEach((node) => (node.style.width = "220px"));
    win.hien();
  }
  function buildNhan(ae, y, onXong) {
    vao.append(j(i("div", "mhl-nhan", ae), { x: 445.5, y: y + 1.5, w: 130, h: 27 }));
    let input = getInput({
      x: 585.5,
      y: y,
      w: 209,
      h: 30,
      toiDa: 32,
      khe: { y: 5 },
      onXong: onXong,
      vao: vao,
    });
    input.input.addEventListener("keydown", (event) => event.stopPropagation());
    let masked = buildMasked(input.input);
    if (masked !== input.input) {
      input.el.append(masked);
    }
    return input.input;
  }
  function buildChu(ae, af, y, h = 33) {
    let ai = j(i("div", "mhl-chu " + af, ae), { x: 380, y: y, w: 520, h: h });
    vao.append(ai);
    return ai;
  }
  function buildVang(ae) {
    let af = ae.length === 3 ? [385, 565, 745] : [475, 655];
    a2 = ae.map(([chu, onBam], index) =>
      buildNut({
        kieu: index === ae.length - 1 ? "nho" : "nho-vang",
        chu: chu,
        x: af[index],
        y: 422,
        w: 150,
        h: 40,
        khe: { x: 30 },
        vao: vao,
        onBam: onBam,
      }),
    );
  }
  function buildKe() {
    if (!win) {
      buildKhoa();
    }
    vao.textContent = "";
    a2 = null;
    let has = record.has;
    the.nodes.forEach((node) => node.classList.toggle("hidden", !has));
    if (has) {
      the.datChon(U === "mo" ? 0 : 1);
      buildBang({ x: 360, y: 249, w: 560, h: 233, vao: vao });
    }
    let keElement = j(i("div", "mhl-ke is-sang"), { x: 370, y: 401.5, w: 540, h: 1 });
    vao.append(keElement);
    if (U === "dat") {
      buildChu(LABELS2["请您填上正确密码设置宝箱锁。"], "mhl-chu-vang mhl-chu-to", 269);
      let nhan = buildNhan(LABELS2["请输入密码："], 312, () => ai()),
        nhan2 = buildNhan(LABELS2["请再次输入密码："], 352, () => ai()),
        ai = () => {
          let chu = v(nhan.value, nhan2.value);
          if (chu) {
            a4(chu);
          } else {
            a3(PACKET.Set, (writer) => writer.str(nhan.value).str(nhan2.value));
          }
        };
      buildVang([
        [LABELS2["确定"], ai],
        [LABELS2["取消"], () => ab()],
      ]);
    } else {
      if (U === "mo" && !record.unlocked) {
        buildChu(LABELS.moKhoa, "mhl-chu-cam mhl-chu-to", 256);
        buildChu(
          LABELS2["为了保证您的账号安全，请先输入您的密码用以解锁您的宝箱锁。"],
          "mhl-chu-vang",
          292,
          46,
        );
        let nhan = buildNhan(LABELS2["请输入密码："], 342, () => ak()),
          ak = () => {
            let chu = w(nhan.value);
            if (chu) {
              a4(chu);
            } else {
              a3(PACKET.Open, (writer) => writer.str(nhan.value));
            }
          };
        buildVang([
          [LABELS2["破锁"], () => a3(PACKET.Forget, (writer) => writer.u8(VALUE_0))],
          [LABELS2["确定"], ak],
          [LABELS2["取消"], () => ab()],
        ]);
      } else {
        if (U === "mo") {
          buildChu(LABELS.hoiKhoa, "mhl-chu-vang mhl-chu-to", 309);
          buildVang([
            [LABELS2["确定"], () => a3(PACKET.Lock)],
            [LABELS2["取消"], () => ab()],
          ]);
        } else {
          if (U === "doi") {
            buildChu(LABELS.doiMa, "mhl-chu-cam mhl-chu-to", 256);
            let nhan = buildNhan(LABELS2["老密码："], 294, () => ao()),
              nhan2 = buildNhan(LABELS2["更改密码："], 329, () => ao()),
              nhan3 = buildNhan(LABELS2["确认密码："], 364, () => ao()),
              ao = () => {
                let chu = x(nhan.value, nhan2.value, nhan3.value);
                if (chu) {
                  a4(chu);
                  return;
                }
                let list = [nhan.value, nhan2.value, nhan3.value];
                buildHopHoi({
                  tieuDe: LABELS2["宝箱锁"],
                  chu: nhan2.value === "" ? LABELS.hoiHuy : LABELS.hoiDoi,
                }).then((result) => {
                  if (result) {
                    a3(PACKET.Change, (writer) => writer.str(list[0]).str(list[1]).str(list[2]));
                  }
                });
              };
            buildVang([
              [
                LABELS.huyMa,
                () => {
                  U = "huy";
                  buildKe();
                },
              ],
              [LABELS2["确定"], ao],
              [LABELS2["取消"], () => ab()],
            ]);
          } else {
            buildChu(LABELS.huyKhoa, "mhl-chu-cam mhl-chu-to", 256);
            buildChu(LABELS.nhapHienTai, "mhl-chu-vang mhl-chu-to", 299);
            let nhan = buildNhan(LABELS2["老密码："], 342, () => aq()),
              aq = () => {
                let chu = x(nhan.value, "", "");
                if (chu) {
                  a4(chu);
                  return;
                }
                let trim = nhan.value;
                buildHopHoi({ tieuDe: LABELS2["宝箱锁"], chu: LABELS.hoiHuy }).then((result) => {
                  if (result) {
                    a3(PACKET.Change, (writer) => writer.str(trim).str("").str(""));
                  }
                });
              };
            buildVang([
              [LABELS2["确定"], aq],
              [
                LABELS2["取消"],
                () => {
                  U = "doi";
                  buildKe();
                },
              ],
            ]);
          }
        }
      }
    }
    win.hien();
  }
  function aa() {
    if (vao) {
      vao.querySelectorAll("input").forEach((item) => (item.value = ""));
    }
  }
  function ab() {
    aa();
    if (win) {
      win.an();
    }
  }
  function ac(ae) {
    if (z.game && z.game.self) {
      U = record.has ? ae || "mo" : "dat";
      buildKe();
    }
  }
  bus.on("bagpass:state", (payload) => {
    record.has = !!(payload && payload.has);
    record.unlocked = !!(payload && payload.unlocked);
    if (win && win.mo) {
      if (!record.has && U !== "dat") {
        U = "dat";
      } else {
        if (record.has && U === "dat") {
          U = "mo";
        }
      }
      buildKe();
    }
  });
  bus.on("bagpass:m", (payload) => {
    let what = payload && payload.what;
    if (what === "mo") {
      if (record.has && record.unlocked) {
        a3(PACKET.Lock);
        return;
      }
      ac("mo");
    } else {
      if (what === "safe") {
        ac(payload.arg === 1 ? "dat" : "mo");
      } else {
        if (what === "update") {
          ac("doi");
        } else {
          if (what === "close") {
            ab();
          } else {
            if (what === "forget") {
              ad(Number(payload.arg));
            }
          }
        }
      }
    }
  });
  bus.on("self:info", () => ab());
  function ad(token) {
    if (token < 0) {
      buildHopHoi({
        tieuDe: LABELS2["提示"],
        chu: LABELS2["确定破除安全锁，会在三天之后对安全锁进行重置。"],
        dongY: LABELS2["请求破锁"],
        huy: LABELS2["取消返回"],
      }).then((result) => result && a3(PACKET.Forget, (writer) => writer.u8(VALUE_1)));
      return;
    }
    buildHopHoi({
      tieuDe: LABELS2["提示"],
      chu: LABELS2["破锁所需剩余时间："] + u(token),
      dongY: LABELS2["取消破锁"],
      huy: LABELS2["继续破锁"],
    }).then((result) => result && a3(PACKET.Forget, (writer) => writer.u8(VALUE_2)));
  }
}
export { buildKhoa as dung };
