import { c as getCuon } from "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  ba as getHead,
  p as i,
  q as j,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { g as buildRich, i as o, k as buildSlot } from "./wedding-kit.js";
import { g as buildAlert } from "./team-window-frame.js";
import { b as getTextContent, d as buildArt } from "./team-art.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import "../rewards/welfare-art.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var p = (fifth) =>
  String(fifth || "")
    .replace(/<br\s*\/?>/gi, "\x20")
    .replace(/\s+/g, "\x20")
    .trim();
function buildT(vao, first, C, x, y, w, h) {
  let H = j(i("div", "hn-t " + (C || ""), first), { x: x, y: y, w: w, h: h });
  vao.append(H);
  return H;
}
function buildI(vao, z, x, y, w, h) {
  let F = j(i("div", "hn-i hn-i-" + z), { x: x, y: y, w: w, h: h });
  vao.append(F);
  return F;
}
function buildT2(vao, z, x, y, w) {
  let tElement = j(i("div", "hn-t hn-giua hn-chu-18"), { x: x, y: y, w: w, h: 27 });
  tElement.append(buildChu(z, "the-chon"));
  vao.append(tElement);
  return tElement;
}
function buildO(y) {
  let weddingM = y.game && y.game.weddingM;
  if (!weddingM) {
    return;
  }
  y.addStyle("css/m/hon-nhan.css");
  weddingM.gan({ noi: noi });
  function noi(K) {
    let api = weddingM.api,
      a1 = api.t,
      record = { closeAll: K.closeAll, anyOpen: K.anyOpen },
      wins = [],
      a4 = (win) => {
        win.hien();
      };
    function buildO(vao, list, y, aG = false) {
      let aH = list.map((x) => {
        let aJ = aG
          ? getHead({ x: x, y: y, khe: 5, vao: vao }).el
          : j(i("div", "hn-o"), { x: x, y: y, w: 60, h: 60 });
        if (aG) {
          aJ.classList.add("hn-o");
        } else {
          vao.append(aJ);
        }
        return aJ;
      });
      return {
        dat(aI) {
          aH.forEach((item) => {
            item.querySelectorAll(".wd-slot").forEach((item) => item.remove());
          });
          if (aI) {
            [aI.jade, aI.skill1, aI.skill2, aI.good1, aI.good2].forEach((item, index) => {
              aH[index].append(buildSlot(item, index === 0 || index >= 3));
            });
          }
        },
      };
    }
    function buildDau(vao) {
      let dauElement = j(i("div", "hn-dau"), { x: 77, y: 104, w: 52, h: 52 });
      vao.append(dauElement);
      let list = [
          ["Tên", 159, 100],
          ["Bang", 159, 127],
          ["Cấp", 359, 100],
          ["Phái", 359, 127],
        ],
        list2 = [a1("#昵称"), a1("#帮派"), a1("#等级"), a1("#门派")];
      list.forEach(([first, x, y], index) =>
        buildT(vao, p(list2[index]) || first, "hn-nhan-nho", x, y, 46, 27),
      );
      let list3 = [
        buildT(vao, "", "hn-gtri hn-cat", 205, 100, 150, 27),
        buildT(vao, "", "hn-gtri hn-cat", 205, 127, 150, 27),
        buildT(vao, "", "hn-gtri hn-so", 405, 100, 150, 27),
        buildT(vao, "", "hn-gtri hn-cat", 405, 127, 150, 27),
      ];
      return (aI) => {
        dauElement.textContent = "";
        dauElement.append(buildArt("hn-dau-hinh", aI.head, false));
        list3[0].textContent = ":\x20" + aI.name;
        list3[1].textContent = ":\x20" + (aI.guild || "");
        list3[2].textContent = ":\x20" + aI.level;
        list3[3].textContent = ":\x20" + getTextContent(aI.party);
      };
    }
    function buildSlab(vao, aE, aF) {
      let cuon = getCuon({
        x: 62,
        y: 373,
        w: 535,
        h: 202,
        thanh: { x: 510, y: -5, w: 25, h: 210 },
        vao: vao,
      });
      cuon.noi.classList.add("hn-slab");
      let doanElement = i("div", "hn-doan hn-vang", aE);
      cuon.noi.append(doanElement);
      for (let [first, second] of aF) {
        cuon.noi.append(i("div", "hn-doan " + second, first));
      }
      return cuon;
    }
    let a8 = null,
      id = 0,
      win = getWin({
        tieuDe: a1("#发起求婚"),
        x: 22,
        y: 38,
        w: 610,
        h: 650,
        tieuDeW: 300,
        ten: "hn-win",
      });
    wins.push(win);
    {
      let vao = win.el;
      buildBang({ x: 42, y: 77, w: 570, h: 516, vao: vao });
      buildI(vao, "cb-nen", 52, 90, 550, 493);
      let dau = buildDau(vao),
        aF = buildO(vao, [63, 148, 218, 303, 373], 284);
      buildT(
        vao,
        p(a1("#请问您是希望向TA发出求婚请求吗？")),
        "hn-vang hn-giua hn-nhieu",
        178,
        187,
        298,
        27,
      );
      buildT(
        vao,
        p(a1("#您需要先拥有一个定情玉佩以明心意")),
        "hn-xanh hn-giua hn-nhieu",
        153,
        214,
        348,
        27,
      );
      buildT2(vao, "Ngọc bội", 63, 251, 58);
      buildT2(vao, "Năng lực", 85.5, 251, 253);
      buildT2(vao, "Hiệu quả", 240.5, 251, 253);
      buildNut({
        chu: a1("#放入定情佩"),
        kieu: "nho",
        x: 452,
        y: 253,
        w: 140,
        h: 40,
        khe: { y: 10 },
        vao: vao,
        onBam: () =>
          K.pickJade((id2) => {
            id = id2;
            aF.dat(api.jadeParts(id2));
          }),
      });
      buildNut({
        chu: a1("#购买定情佩"),
        kieu: "nho",
        x: 452,
        y: 303,
        w: 140,
        h: 40,
        khe: { y: 10 },
        vao: vao,
        onBam: () => K.openShop(),
      });
      let list = ["和合双修", "风雨同舟", "守护", "红颜", "比翼双飞", "并蒂连枝", "定情玉佩"],
        list2 = ["hn-xanh", "hn-xanh", "hn-cam", "hn-cam", "hn-lam", "hn-lam", "hn-lam"],
        slab = buildSlab(
          vao,
          a1("#婚后的你们可以") + ":",
          list.map((item, index) => [p(a1("LaunchProposalPanel#" + item)), list2[index]]),
        ),
        nut = buildNut({
          chu: a1("#查看资料"),
          kieu: "to",
          x: 62,
          y: 603,
          w: 150,
          h: 65,
          vao: vao,
          khe: { x: 40 },
          onBam: () => {
            if (a8 && y.game.look) {
              y.game.look.open(a8.id);
            }
          },
        });
      buildNut({
        chu: a1("#求婚"),
        kieu: "vang",
        x: 252,
        y: 603,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 40 },
        onBam: () => {
          if (!id) {
            api.notice(a1("WeddingLaunchProposal_Mediator#请先放入玉佩"));
            return;
          }
          api.send(885, (writer) => writer.i32(a8.id).i32(id));
          win.an();
        },
      });
      buildNut({
        chu: a1("#关闭"),
        kieu: "to",
        x: 442,
        y: 603,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 40 },
        onBam: () => win.an(),
      });
      K.propose.show = (aK) => {
        a8 = aK;
        id = 0;
        aF.dat(null);
        dau(aK);
        nut.datTat(!y.game.look);
        a4(win);
        slab.capNhat(true);
      };
      K.propose.close = () => win.an();
      K.propose.isOpen = () => win.mo;
    }
    let ab = null,
      win2 = getWin({
        tieuDe: a1("#求婚确认"),
        x: 22,
        y: 38,
        w: 610,
        h: 650,
        tieuDeW: 300,
        ten: "hn-win",
      });
    wins.push(win2);
    {
      let vao = win2.el;
      buildBang({ x: 42, y: 77, w: 570, h: 516, vao: vao });
      buildI(vao, "xn-nen", 52, 90, 550, 493);
      let dau = buildDau(vao),
        aM = buildO(vao, [112, 227, 297, 412, 482], 284);
      buildT(vao, p(a1("ProposalAffirmPanel#4")), "hn-vang hn-giua hn-nhieu", 153, 187, 348, 27);
      buildT(vao, p(a1("ProposalAffirmPanel#5")), "hn-xanh hn-giua hn-nhieu", 153, 214, 348, 27);
      buildT2(vao, "Ngọc bội", 113, 251, 58);
      buildT2(vao, "Năng lực", 165.5, 251, 253);
      buildT2(vao, "Hiệu quả", 350.5, 251, 253);
      let aN = (...aR) => aR.map((item) => p(a1("ProposalAffirmPanel#" + item))).join("\x20"),
        slab = buildSlab(vao, p(a1("ProposalAffirmPanel#6")), [
          [aN(7, 8), "hn-xanh"],
          [aN(9, 10), "hn-xanh"],
          [aN(11, 12, 13), "hn-cam"],
          [aN(14, 15), "hn-cam"],
          [aN(16), "hn-lam"],
          [aN(17), "hn-lam"],
          [aN(18), "hn-lam"],
        ]),
        nut = buildNut({
          chu: a1("#查看资料"),
          kieu: "to",
          x: 62,
          y: 603,
          w: 150,
          h: 65,
          vao: vao,
          khe: { x: 40 },
          onBam: () => {
            if (ab && y.game.look) {
              y.game.look.open(ab.id);
            }
          },
        }),
        aQ = (aR) => () => {
          if (ab) {
            api.send(887, (writer) => writer.i32(ab.id).i32(ab.jade.id).u8(aR));
          }
          ab = null;
          win2.an();
        };
      buildNut({
        chu: a1("ProposalAffirmPanel#同意求婚"),
        kieu: "vang",
        x: 252,
        y: 603,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 40 },
        onBam: aQ(1),
      });
      buildNut({
        chu: a1("#拒绝"),
        kieu: "to",
        x: 442,
        y: 603,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 40 },
        onBam: aQ(0),
      });
      K.affirm.show = (aR) => {
        ab = aR;
        dau(aR);
        aM.dat(api.jadeParts(aR.jade.id));
        nut.datTat(!y.game.look);
        a4(win2);
        slab.capNhat(true);
      };
      K.affirm.close = () => win2.an();
      K.affirm.isOpen = () => win2.mo;
    }
    let win3 = getWin({
      tieuDe: a1("#结婚成功"),
      x: 22,
      y: 38,
      w: 610,
      h: 650,
      tieuDeW: 300,
      ten: "hn-win",
    });
    wins.push(win3);
    {
      let vao = win3.el;
      buildBang({ x: 42, y: 77, w: 570, h: 591, vao: vao });
      buildI(vao, "kd-nen", 52, 87, 550, 571);
      let ngocElement = buildT(vao, "", "hn-ngoc hn-giua hn-cat", 181.5, 97, 96),
        ngocElement2 = buildT(vao, "", "hn-ngoc hn-giua hn-cat", 376.5, 97, 96),
        dauElement = j(i("div", "hn-dau"), { x: 203.5, y: 120, w: 54, h: 54 }),
        dauElement2 = j(i("div", "hn-dau"), { x: 398.5, y: 120, w: 54, h: 54 });
      vao.append(dauElement, dauElement2);
      let vangElement = buildT(vao, "", "hn-vang hn-giua hn-nhieu", 186, 193, 283, 54);
      vangElement.style.whiteSpace = "pre-line";
      buildT(
        vao,
        p(a1("#请在【组队】界面【我的配偶】面板中查询更多信息")) +
          "\x20" +
          p(a1("#在【组队】界面【我的配偶】面板中可以进行婚宴举办")),
        "hn-slab hn-ngoc hn-giua hn-nhieu",
        62,
        277,
        530,
        50,
      );
      let list = [
        [
          "Tiệc thường",
          333,
          366,
          50,
          a1("MarriageSuccePanel#普通婚宴", 250),
          ["襄阳城流水席每份酒菜均可以令人增加大量经验与真气"],
        ],
        [
          "Tiệc phú quý",
          422,
          455,
          75,
          a1("MarriageSuccePanel#富贵婚宴", 2500),
          ["襄阳城流水席每份酒菜均可以令人增加海量经验与真气", "席间会有【金钱鼠】前来助兴"],
        ],
        [
          "Tiệc quyền thế",
          536,
          569,
          75,
          a1("MarriageSuccePanel#豪门婚宴", 25000),
          [
            "襄阳城流水席每份酒菜均可以令人增加巨量经验与真气",
            "席间会有【金钱鼠】与【寻宝鼠】前来助兴",
          ],
        ],
      ];
      for (let [first, y, y2, h, fifth, sixth] of list) {
        buildT(vao, first, "hn-pill hn-giua", 62, y, 530);
        let slabElement = buildT(vao, "", "hn-slab hn-nhieu", 62, y2, 530, h),
          span = document.createElement("span");
        span.className = "hn-cam";
        span.textContent = p(fifth).replace(/^[^:]*:\s*/, "") + "\x20";
        slabElement.append(span, sixth.map((item) => p(a1("#" + item))).join("\x20"));
      }
      win3.fill = (textContent, head, textContent2, head2) => {
        ngocElement.textContent = textContent;
        ngocElement2.textContent = textContent2;
        dauElement.textContent = "";
        dauElement2.textContent = "";
        dauElement.append(buildArt("hn-dau-hinh", head, false));
        dauElement2.append(buildArt("hn-dau-hinh", head2, false));
        vangElement.textContent =
          p(a1("#在天愿作比翼鸟 在地愿为连理枝")) +
          "\x0a" +
          p(a1("MarriageSuccePanel#结婚成功", textContent2));
      };
      K.success.show = (min, b7, b8, b9) => {
        win3.fill(min, b7, b8, b9);
        a4(win3);
      };
      K.success.close = () => win3.an();
      K.success.isOpen = () => win3.mo;
    }
    let id2 = 0,
      win4 = getWin({
        tieuDe: a1("BuyGoodsPanel#购买道具"),
        x: 421,
        y: 188,
        w: 444,
        h: 355,
        tieuDeW: 268,
        ten: "hn-win",
      });
    wins.push(win4);
    let ag = () => {
        id2 = 0;
        win4.an();
      },
      oElement = null,
      vangElement = null,
      vangElement2 = null;
    {
      let vao = win4.el;
      buildI(vao, "mh-nen", 441, 228, 408, 210);
      oElement = j(i("div", "hn-o"), { x: 451, y: 238, w: 60, h: 60 });
      vao.append(oElement);
      vangElement = buildT(vao, "", "hn-vang hn-cat", 565, 238, 270, 27);
      buildT2(vao, "Đồng", 565, 273, 45).classList.add("hn-trai");
      vao.append(j(i("div", "hn-xu"), { x: 615, y: 279.5, w: 20.1, h: 14 }));
      vangElement2 = buildT(vao, "", "hn-vang hn-so", 640, 275.5, 150, 22);
      let cuon = getCuon({
        x: 454.5,
        y: 320,
        w: 405,
        h: 108,
        thanh: { x: 381, y: 0, w: 25, h: 108 },
        vao: vao,
      });
      cuon.noi.classList.add("hn-slab", "hn-giua");
      let list = [
        [a1("BuyGoodsPanel#1"), "hn-do"],
        [a1("BuyGoodsPanel#2"), "hn-xanh"],
        [a1("BuyGoodsPanel#3"), "hn-vang"],
        [a1("BuyGoodsPanel#4"), "hn-vang"],
        [a1("BuyGoodsPanel#5"), "hn-vang"],
      ];
      for (let [first, second] of list) {
        cuon.noi.append(i("div", "hn-doan " + second, p(first)));
      }
      win4.ds = cuon;
      buildNut({
        chu: a1("#购买"),
        kieu: "to",
        x: 437,
        y: 458,
        vao: vao,
        khe: { x: 10 },
        onBam: () => {
          if (id2) {
            api.send(884, (writer) => writer.i32(id2));
          }
          ag();
        },
      });
      buildNut({
        chu: a1("#取消"),
        kieu: "to",
        x: 647,
        y: 458,
        vao: vao,
        khe: { x: 10 },
        onBam: ag,
      });
      win4.onDongKit = ag;
    }
    function ak(item) {
      let item2 = api.item(item.id);
      id2 = item.id;
      oElement.textContent = "";
      oElement.append(buildSlot(item2, true));
      vangElement.textContent = item2 ? item2.name : String(item.id);
      vangElement2.textContent = String(item.price);
      a4(win4);
      win4.ds.capNhat(true);
    }
    let win5 = getWin({
      tieuDe: a1("#玉佩商店"),
      x: 132,
      y: 34,
      w: 1018,
      h: 646,
      tieuDeW: 385,
      ten: "hn-win",
    });
    wins.push(win5);
    let cuon = null;
    {
      let vao = win5.el;
      buildBang({ x: 152, y: 72, w: 978, h: 551, vao: vao });
      buildT(
        vao,
        p(a1("#倾城之恋，定情暖玉，一佩两瓣，三世情缘")),
        "hn-vang hn-giua hn-nhe",
        512,
        82,
        267,
      );
      buildI(vao, "cs-bar", 381, 633, 529, 27);
      buildT(vao, p(a1("#定情玉佩仅需购买一件即可")), "hn-xanh hn-giua hn-nhe", 391, 633, 509);
      cuon = getCuon({
        x: 161,
        y: 119,
        w: 958,
        h: 494,
        thanh: { x: 933, y: 0, w: 25, h: 494 },
        vao: vao,
      });
      cuon.noi.classList.add("hn-luoi");
    }
    function buildThe(item, x, y) {
      let item2 = api.item(item.id),
        vao = j(i("div", "hn-the"), { x: x, y: y, w: 301, h: 242 }),
        buildO = (item, bj, x, y) => {
          let oElement = j(i("div", "hn-o"), { x: x, y: y, w: 60, h: 60 });
          if (item) {
            oElement.append(buildSlot(item, bj));
          }
          vao.append(oElement);
        };
      buildO(item2, true, 10, 10);
      vao.append(j(i("div", "hn-ten"), { x: 80, y: 10, w: 211, h: 27 }));
      buildT(vao, item2 ? item2.name : String(item.id), "hn-vang hn-cat", 90, 10, 195, 27);
      vao.append(j(i("div", "hn-gia"), { x: 80, y: 47, w: 211, h: 23 }));
      buildT2(vao, "Đồng", 90, 45, 45).classList.add("hn-trai");
      vao.append(j(i("div", "hn-xu"), { x: 140, y: 51.5, w: 20.1, h: 14 }));
      buildT(vao, String(item.price), "hn-vang hn-so", 165, 47.5, 120, 22);
      vao.append(j(i("div", "hn-ke"), { x: 10, y: 79.5, w: 281, h: 1 }));
      buildT2(vao, "Năng lực", 10, 90, 130);
      buildT2(vao, "Hiệu quả", 160, 90, 130);
      buildO(api.skill(item.skill1), false, 10, 122);
      buildO(api.skill(item.skill2), false, 80, 122);
      buildO(api.item(item.good1), true, 160, 122);
      buildO(api.item(item.good2), true, 230, 122);
      buildNut({
        chu: a1("#购买"),
        kieu: "nho",
        x: 10,
        y: 192,
        w: 281,
        h: 40,
        vao: vao,
        khe: { y: 10 },
        onBam: () => ak(item),
      });
      return vao;
    }
    K.setShop = (bc) => {
      let bd = [...bc].sort((left, right) => left.id - right.id);
      o(bd.flatMap((item) => [item.id, item.good1, item.good2]));
      cuon.noi.textContent = "";
      cuon.noi.style.height = Math.max(494, Math.ceil(bd.length / 3) * 252 - 10) + "px";
      bd.forEach((item, index) =>
        cuon.noi.append(buildThe(item, 311 * (index % 3), 252 * Math.floor(index / 3))),
      );
      cuon.capNhat(true);
    };
    K.openShop = () => {
      a4(win5);
      api.send(882);
    };
    let ap = null,
      id3 = 0,
      win6 = getWin({
        tieuDe: a1("#放入定情佩"),
        x: 421,
        y: 98,
        w: 444,
        h: 520,
        tieuDeW: 268,
        ten: "hn-win",
      });
    wins.push(win6);
    let cuon2 = getCuon({
      x: 441,
      y: 138,
      w: 404,
      h: 330,
      thanh: { x: 379, y: 0, w: 25, h: 330 },
      vao: win6.el,
    });
    cuon2.noi.classList.add("hn-luoi");
    let doElement = buildT(win6.el, "", "hn-do hn-giua hn-nhieu", 441, 470, 404, 27),
      au = (id) => {
        let items = y.game.items;
        return items && items.store && typeof items.store.countOf == "function"
          ? items.store.countOf(id)
          : 0;
      };
    function buildDong() {
      cuon2.noi.textContent = "";
      let jades = [...api.data.jades].sort((left, right) => left.id - right.id);
      o(jades.map((jade) => jade.id));
      cuon2.noi.style.height = Math.max(330, jades.length * 62) + "px";
      let bd = 0;
      jades.forEach((jade, index) => {
        let bg = au(jade.id);
        bd += bg > 0 ? 1 : 0;
        let item = api.item(jade.id),
          bi = j(
            i("div", "hn-dong" + (bg > 0 ? "" : " is-tat") + (jade.id === id3 ? " is-chon" : "")),
            { x: 0, y: 62 * index, w: 370, h: 56 },
          ),
          oElement = j(i("div", "hn-o"), { x: 8, y: 0, w: 56, h: 56 });
        oElement.append(buildSlot(item, true));
        bi.append(oElement);
        bi.append(
          j(i("div", "hn-t hn-vang hn-cat", item ? item.name : String(jade.id)), {
            x: 76,
            y: 2,
            w: 200,
            h: 27,
          }),
        );
        bi.append(
          j(i("div", "hn-t hn-cam hn-so", String(jade.price)), { x: 76, y: 28, w: 200, h: 22 }),
        );
        bi.append(j(i("div", "hn-t hn-ngoc hn-phai", "x" + bg), { x: 270, y: 14, w: 90, h: 27 }));
        if (bg > 0) {
          bi.dataset.vlTap = "1";
          bi.addEventListener("click", () => {
            id3 = jade.id;
            buildDong();
          });
        }
        cuon2.noi.append(bi);
      });
      doElement.textContent = bd > 0 ? "" : p(a1("#您需要先拥有一个定情玉佩以明心意"));
      cuon2.capNhat(true);
    }
    buildNut({
      chu: a1("#确定"),
      kieu: "nho-vang",
      x: 441,
      y: 553,
      w: 190,
      h: 40,
      vao: win6.el,
      khe: { x: 10 },
      onBam: () => {
        if (!id3) {
          api.notice(a1("WeddingLaunchProposal_Mediator#请先放入玉佩"));
          return;
        }
        let bc = ap,
          bd = id3;
        win6.an();
        if (bc) {
          bc(bd);
        }
      },
    });
    buildNut({
      chu: a1("#取消"),
      kieu: "nho",
      x: 655,
      y: 553,
      w: 190,
      h: 40,
      vao: win6.el,
      khe: { x: 10 },
      onBam: () => win6.an(),
    });
    K.pickJade = (bc) => {
      ap = bc;
      id3 = 0;
      buildDong();
      a4(win6);
    };
    {
      let items = y.game.items;
      if (items && typeof items.onChange == "function") {
        items.onChange((bd) => {
          if (bd !== "defs" && win6.mo) {
            buildDong();
          }
        });
      }
    }
    let win7 = getWin({
      tieuDe: a1("#离婚休书"),
      x: 321,
      y: 98,
      w: 644,
      h: 520,
      tieuDeW: 300,
      ten: "hn-win",
    });
    wins.push(win7);
    {
      let vao = win7.el;
      buildBang({ x: 341, y: 136, w: 604, h: 380, vao: vao });
      let cuon = getCuon({
        x: 361,
        y: 150,
        w: 584,
        h: 250,
        thanh: { x: 559, y: 0, w: 25, h: 250 },
        vao: vao,
      });
      cuon.noi.classList.add("hn-slab");
      cuon.noi.append(
        buildRich(
          a1("LihunxiushuPanel#您希望解除当前的夫妻关系吗协议休书会向对方发出一纸休书需对方"),
          ["hn-c-do", "hn-c-vang", "", "", "", "hn-c-vang", "", "", "hn-c-vang", "", ""],
          "",
        ),
      );
      let buildCRed = (bg, run) =>
        buildAlert(
          y.ui,
          [buildRich(a1(bg), ["wd-c-red"]).textContent],
          [
            { label: a1("#确定"), run: run },
            { label: a1("#取消"), run: () => {} },
          ],
        );
      buildNut({
        chu: a1("LihunxiushuPanel#发送协议休书"),
        kieu: "to",
        x: 351,
        y: 432,
        w: 190,
        h: 65,
        vao: vao,
        khe: { x: 10 },
        onBam: () =>
          buildCRed("WeddingTeam_Mediator#您希望向对方发送休书", () => {
            api.send(895, (writer) => writer.u8(0));
            win7.an();
          }),
      });
      buildNut({
        chu: a1("LihunxiushuPanel#立即强制离婚"),
        kieu: "vang",
        x: 551,
        y: 432,
        w: 190,
        h: 65,
        vao: vao,
        khe: { x: 10 },
        onBam: () =>
          buildCRed("WeddingTeam_Mediator#您希望花费200万铜币与对方立即离婚", () => {
            api.send(895, (writer) => writer.u8(1));
            win7.an();
          }),
      });
      buildNut({
        chu: a1("#取消"),
        kieu: "to",
        x: 751,
        y: 432,
        w: 190,
        h: 65,
        vao: vao,
        khe: { x: 10 },
        onBam: () => win7.an(),
      });
      K.divorce.open = () => {
        a4(win7);
        cuon.capNhat(true);
      };
      K.divorce.close = () => win7.an();
      K.divorce.isOpen = () => win7.mo;
    }
    let win8 = getWin({
      tieuDe: a1("#新增轻语"),
      x: 381,
      y: 148,
      w: 524,
      h: 400,
      tieuDeW: 300,
      ten: "hn-win",
    });
    wins.push(win8);
    {
      let vao = win8.el;
      buildT(vao, p(a1("XinzengxinyuPanel#您要对TA说")), "hn-cam", 411, 215, 464, 27);
      let nhapElement = i("textarea", "hn-nhap");
      j(nhapElement, { x: 411, y: 250, w: 464, h: 150 });
      nhapElement.maxLength = 200;
      nhapElement.addEventListener("keydown", (event) => event.stopPropagation());
      vao.append(nhapElement);
      buildNut({
        chu: a1("XinzengxinyuPanel#新增"),
        kieu: "vang",
        x: 441,
        y: 460,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 20 },
        onBam: () => {
          let trim = nhapElement.value.trim().slice(0, 200);
          if (trim) {
            api.send(891, (writer) => writer.u8(1).str(trim));
          }
          nhapElement.value = "";
          win8.an();
        },
      });
      buildNut({
        chu: a1("#取消"),
        kieu: "to",
        x: 691,
        y: 460,
        w: 150,
        h: 65,
        vao: vao,
        khe: { x: 20 },
        onBam: () => win8.an(),
      });
      K.whisper.show = () => {
        nhapElement.value = "";
        a4(win8);
      };
      K.whisper.close = () => win8.an();
      K.whisper.isOpen = () => win8.mo;
    }
    let id4 = 0,
      win9 = getWin({
        tieuDe: a1("#定情玉佩更换"),
        x: 321,
        y: 58,
        w: 644,
        h: 600,
        tieuDeW: 327,
        ten: "hn-win",
      });
    wins.push(win9);
    let list = [361, 446, 516, 616, 686],
      aB = null,
      aC = null;
    {
      let vao = win9.el;
      buildBang({ x: 341, y: 96, w: 604, h: 460, vao: vao });
      buildT(vao, p(a1("YupeiSwapPanel#当前玉佩的定情佩为")), "hn-vang", 361, 112, 584, 27);
      aB = buildO(vao, list, 148, true);
      buildT(vao, p(a1("YupeiSwapPanel#您希望将定情佩更换为")), "hn-vang", 361, 232, 584, 27);
      aC = buildO(vao, list, 268, true);
      buildT(
        vao,
        p(a1("YupeiSwapPanel#原玉佩将一分为二由双方各执一份留作纪念")),
        "hn-slab hn-xanh hn-nhieu",
        361,
        354,
        584,
        100,
      );
      let bj = (chu, x, onBam) =>
        buildNut({
          chu: chu,
          kieu: "nho",
          x: x,
          y: 500,
          w: 140,
          h: 40,
          vao: vao,
          khe: { x: 8 },
          onBam: onBam,
        });
      bj(a1("YupeiSwapPanel#放入定情佩"), 361, () =>
        K.pickJade((bk) => api.send(893, (writer) => writer.u8(1).i32(bk))),
      );
      bj(a1("YupeiSwapPanel#购买定情佩"), 513, () => K.openShop());
      bj(a1("YupeiSwapPanel#开始更换"), 665, () => {
        if (!id4) {
          api.notice(a1("WeddingTeam_Mediator#请先放入高级玉佩"));
          return;
        }
        api.send(893, (writer) => writer.u8(2).i32(id4));
      });
      bj(a1("YupeiSwapPanel#取回原配"), 817, () => api.send(893, (writer) => writer.u8(3).i32(0)));
      K.swap.show = () => {
        id4 = 0;
        aC.dat(null);
        a4(win9);
        api.send(893, (writer) => writer.u8(0).i32(0));
      };
      K.swap.close = () => win9.an();
      K.swap.isOpen = () => win9.mo;
    }
    K.setSwap = (bk, id) => {
      if (bk === 0) {
        aB.dat(api.jadeParts(id));
      } else {
        if (bk === 1) {
          id4 = id;
          aC.dat(api.jadeParts(id));
        } else {
          if (bk === 2) {
            id4 = 0;
            aC.dat(null);
            if (win9.mo) {
              api.send(893, (writer) => writer.u8(0).i32(0));
            }
          }
        }
      }
    };
    K.closeAll = () => {
      record.closeAll();
      for (let win of wins) {
        win.an();
      }
      id2 = 0;
    };
    K.anyOpen = () => record.anyOpen() || wins.some((win) => win.mo);
  }
}
export { buildO as dung };
