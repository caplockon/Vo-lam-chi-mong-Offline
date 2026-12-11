import "./3-dung.js";
import { V as Scroll, W as f } from "../art-loader.js";
import { i as m } from "../window-placement.js";
import { B, H, W, buildAn, buildChu, getBuff, h, ht, v } from "./1-build-on.js";
import { J, buildFrame, buildNut, tt } from "./2-get-luck-so.js";
import { buildLopThucDon } from "./3-dung.js";
function buildThanh(s) {
  let thanhElement = v(h("div", "mk-thanh"), { x: s.x, y: s.y, w: s.w || 108, h: s.h || 8 }),
    thanhDayElement = h("div", "mk-thanh-day"),
    thanhChuElement = h("div", "mk-thanh-chu");
  thanhElement.append(thanhDayElement, thanhChuElement);
  if (s.mau && s.mau !== "xanh") {
    thanhDayElement.classList.add(s.mau === "do" ? "is-do" : "is-vang");
  }
  let y = 0,
    C = 1,
    D = () => {
      let N = C > 0 ? Math.max(0, Math.min(1, y / C)) : 0;
      thanhDayElement.style.width = "calc((100% - 2px) * " + N + ")";
      thanhDayElement.style.display = N > 0 ? "" : "none";
      if (s.chu === "so") {
        thanhChuElement.textContent = y + "/" + C;
      } else {
        if (s.chu !== "khong") {
          thanhChuElement.textContent = Math.floor(N * 100) + "%";
        }
      }
    },
    record = {
      el: thanhElement,
      datGiaTri(N, O) {
        y = Number(N) || 0;
        if (O != null) {
          C = Number(O) || 0;
        }
        D();
      },
    };
  record.datGiaTri(s.giaTri || 0, s.toiDa != null ? s.toiDa : 1);
  if (s.vao) {
    s.vao.append(thanhElement);
  }
  return record;
}
function buildSao(s) {
  let w = s.co || 58,
    saoElement = v(h("div", "mk-sao"), { x: s.x, y: s.y, w: w, h: Math.round((w * 57) / 58) }),
    record = {
      el: saoElement,
      datCap(cap) {
        let C = Math.max(1, Math.min(7, Math.round(cap) || 1));
        saoElement.style.backgroundImage = "var(--mk-i-sao-" + C + ")";
      },
    };
  record.datCap(s.cap);
  if (s.vao) {
    s.vao.append(saoElement);
  }
  return record;
}
function buildAbs(s) {
  let buoc = s.buoc || 29.035,
    absElement = v(h("div", "mk-abs"), { x: s.x, y: s.y, w: (s.tong - 1) * buoc + 24, h: 24 }),
    list = [];
  for (let index = 0; index < s.tong; index++) {
    let saoNhoElement = v(h("div", "mk-sao-nho"), { x: index * buoc, y: 0 });
    list.push(saoNhoElement);
    absElement.append(saoNhoElement);
  }
  let record = {
    el: absElement,
    datSang(sang) {
      list.forEach((item, index) => item.classList.toggle("is-bat", index < sang));
    },
  };
  record.datSang(s.sang || 0);
  if (s.vao) {
    s.vao.append(absElement);
  }
  return record;
}
function buildKd(w) {
  let frame = buildFrame({ full: true, an: true, ten: "mk-kd" + (w.ten ? "\x20" + w.ten : "") }),
    vao = h("div", "mk-cs mk-kd-cs");
  vao.append(h("div", "mk-cs-than"), h("div", "mk-cs-top"));
  let csTieuDeElement = h("div", "mk-cs-tieu-de"),
    firstChild = buildChu(w.tieuDe || "", "tieu-de");
  csTieuDeElement.append(firstChild);
  vao.append(csTieuDeElement);
  let noi = h("div", "mk-kd-noi"),
    trai = h("div", "mk-kd-trai");
  if (w.rongThe) {
    trai.style.setProperty("--mk-kd-the-w", String(w.rongThe));
  }
  let kdDayTheElement = h("div", "mk-kd-day-the"),
    duoiTrai = h("div", "mk-kd-duoi-trai");
  trai.append(kdDayTheElement, duoiTrai);
  let than = h("div", "mk-kd-than"),
    phai = w.phai ? h("div", "mk-kd-phai") : null;
  noi.append(trai, than);
  if (phai) {
    noi.append(phai);
  }
  if (!w.the || w.the.length === 0) {
    trai.classList.add("hidden");
  }
  vao.append(noi);
  frame.append(vao);
  let nodes = [],
    a4 = -1,
    the = {
      nodes: nodes,
      get chon() {
        return a4;
      },
      datChon(a8) {
        a4 = a8;
        nodes.forEach((node, index) => {
          node.classList.toggle("is-chon", index === a8);
          node.firstChild.className = "mk-chu mk-chu--the-trai" + (index === a8 ? "-chon" : "");
        });
      },
      datChu(a8, textContent) {
        if (nodes[a8]) {
          B(nodes[a8].firstChild, textContent);
        }
      },
      hien(a8, a9) {
        if (nodes[a8]) {
          nodes[a8].classList.toggle("hidden", !a9);
        }
      },
      them(a8) {
        let nodeCount = nodes.length,
          kdTheElement = buildAn(h("button", "mk-kd-the"));
        kdTheElement.type = "button";
        kdTheElement.append(buildChu(a8, "the-trai"));
        kdTheElement.addEventListener("click", () => {
          if (!(nodeCount === a4 && !w.chamLai)) {
            the.datChon(nodeCount);
            if (w.onChon) {
              w.onChon(nodeCount);
            }
          }
        });
        nodes.push(kdTheElement);
        kdDayTheElement.append(kdTheElement);
        trai.classList.remove("hidden");
        return nodeCount;
      },
    };
  (w.the || []).forEach((item) => the.them(item));
  if (nodes.length) {
    the.datChon(w.chon != null ? w.chon : 0);
  }
  let record = {
      el: frame,
      cs: vao,
      noi: noi,
      trai: trai,
      duoiTrai: duoiTrai,
      than: than,
      phai: phai,
      the: the,
      nutDong: null,
      them(...a8) {
        than.append(...a8);
        return record;
      },
      tieuDe(a8) {
        B(firstChild, a8);
      },
      get mo() {
        return !frame.classList.contains("hidden");
      },
      hien() {
        if (frame.classList.contains("hidden")) {
          J(frame);
        }
        frame.classList.remove("hidden");
        m(frame);
      },
      an() {
        frame.classList.add("hidden");
      },
      dong() {
        if (!frame.classList.contains("hidden")) {
          frame.classList.add("hidden");
          if (w.onDong) {
            w.onDong();
          }
        }
      },
      huy() {
        frame.remove();
      },
    },
    nutDong = buildAn(h("button", "mk-close"));
  nutDong.type = "button";
  nutDong.setAttribute("aria-label", "Đóng");
  nutDong.addEventListener("click", () => record.dong());
  vao.append(nutDong);
  record.nutDong = nutDong;
  tt(frame, vao);
  return record;
}
function buildDs(s = {}) {
  let u = h("div", "mk-ds mk-kd-cuon" + (s.ten ? "\x20" + s.ten : "")),
    viewport = h("div", "mk-kd-cuon-nhin"),
    kdCuonNoiElement = h("div", "mk-kd-cuon-noi");
  viewport.append(kdCuonNoiElement);
  u.append(viewport);
  let scroll = new Scroll({
      parent: u,
      viewport: viewport,
      content: kdCuonNoiElement,
      x: 0,
      y: 0,
      height: 100,
    }),
    record = {
      el: u,
      noi: kdCuonNoiElement,
      vs: scroll,
      capNhat(D = false) {
        scroll.update(kdCuonNoiElement.offsetHeight || 0, D);
      },
    };
  if (s.vao) {
    s.vao.append(u);
  }
  return record;
}
function rn(className, name, noi) {
  let x = h(/^mk-kd-(nhan|so|ten|cam|xanh)\b/.test(className) ? "span" : "div", className, name);
  if (noi) {
    noi.append(x);
  }
  return x;
}
function buildKdRong(s) {
  let nut = buildNut({ kieu: "to", ...s });
  nut.style.removeProperty("width");
  nut.style.removeProperty("height");
  if (s.rong) {
    nut.classList.add("mk-kd-rong");
  }
  if (s.to) {
    nut.classList.add("mk-kd-to");
  }
  return nut;
}
function cn(s = {}) {
  let thanh = buildThanh({
    x: 0,
    y: 0,
    giaTri: s.giaTri,
    toiDa: s.toiDa,
    chu: "khong",
    vao: s.vao,
  });
  thanh.el.style.removeProperty("width");
  thanh.el.style.removeProperty("height");
  thanh.el.style.removeProperty("left");
  thanh.el.style.removeProperty("top");
  return thanh;
}
function buildDien2(s) {
  let dienElement = buildAn(h("button", "mk-dien mk-kd-tha"));
  dienElement.type = "button";
  if (s.nhan) {
    dienElement.setAttribute("aria-label", s.nhan);
  }
  if (s.rong) {
    dienElement.style.width = "calc(" + s.rong + " * var(--r))";
  }
  let w = h("span", "", "");
  dienElement.append(w);
  let x = s.ds || [],
    record = {
      el: dienElement,
      giaTri: s.giaTri,
      datDs(C) {
        x = C;
        record.datChon(record.giaTri);
      },
      datChon(giaTri) {
        record.giaTri = giaTri;
        let D = x.find((item) => item.giaTri === giaTri);
        w.textContent = D ? D.chu : "";
      },
    };
  dienElement.addEventListener("click", () => {
    if (!x.length) {
      return;
    }
    let C = (s.rong || 80) + 12;
    buildLopThucDon({
      neo: dienElement,
      w: Math.round((C * H().hit) / 40),
      to: true,
      chon: x.findIndex((item) => item.giaTri === record.giaTri),
      ds: x.map((item) => ({
        chu: item.chu,
        onBam: () => {
          record.datChon(item.giaTri);
          s.onChon(item.giaTri);
        },
      })),
    });
  });
  record.datChon(s.giaTri);
  if (s.vao) {
    s.vao.append(dienElement);
  }
  return record;
}
var map = new WeakMap();
var pn = [];
function hn(s, nhan) {
  pn.push({ el: s, nhan: nhan });
}
var VALUE_10 = 10;
var NUMBERS = {
  "#ffffff": 1,
  trang: 1,
  trắng: 1,
  1: 1,
  "#1e90ff": 2,
  lam: 2,
  2: 2,
  "#00ff00": 3,
  luc: 3,
  lục: 3,
  3: 3,
  "#9933fa": 4,
  tim: 4,
  tím: 4,
  4: 4,
  "#ffd700": 5,
  cam: 5,
  5: 5,
  đỏ: 6,
  do: 6,
  6: 6,
};
var LABELS5 = ["", "trang", "lam", "luc", "tim", "cam", "cam"];
var En = ["trang", "lam", "luc", "tim", "cam"].map((item) => "pc-" + item);
function Sn(s) {
  return NUMBERS[String(s ?? "").toLowerCase()] || 0;
}
function getHead(u = {}) {
  let h2 = u.co || 60,
    neo = v(h("div", "mk-o"), { x: u.x, y: u.y, w: h2, h: h2 }),
    oHinhElement = h("div", "mk-o-hinh"),
    oSangElement = h("div", "mk-o-sang"),
    light = h("div", "it-light");
  light.style.transform = "scale(" + (h2 - 8) / 35 + ")";
  oSangElement.append(light);
  let oKhoaElement = h("div", "mk-o-khoa"),
    oSoElement = h("div", "mk-o-so");
  neo.append(oHinhElement, oSangElement, oKhoaElement, oSoElement);
  getBuff(neo, h2, h2, u.khe);
  if (u.onBam) {
    neo.dataset.vlTap = "1";
    neo.addEventListener("click", (event) => u.onBam(event));
  }
  if (u.onGiu) {
    neo.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      u.onGiu(event);
    });
  }
  let record = {
    el: neo,
    coDo: false,
    datDo(Y = {}) {
      record.coDo = !!Y.hinh;
      oHinhElement.style.backgroundImage = Y.hinh ? 'url("' + Y.hinh + "\x22)" : "";
      let a0 = Sn(Y.pc),
        a1 = a0 ? "pc-" + LABELS5[a0] : "";
      En.forEach((item) => neo.classList.toggle(item, item === a1));
      let quality = Y.hinh && typeof Y.pc == "number" ? a0 : 0;
      for (let index = 2; index <= 6; index++) {
        oSangElement.classList.toggle("it-q" + index, quality === index);
      }
      f(light, quality);
      oKhoaElement.classList.toggle("is-khoa", !!Y.khoa);
      let a3 = Y.so;
      oSoElement.textContent =
        a3 != null && a3 !== "" && (Y.hienMot || Number(a3) !== 1) ? String(a3) : "";
      neo.classList.toggle("is-chon", !!Y.chon);
      neo.classList.toggle("is-tat", !!Y.tat);
      neo.classList.toggle("is-chua-mo", !!Y.chuaMo);
      neo.classList.toggle("is-het-han", !!Y.hetHan);
      if (Y.nhan) {
        neo.setAttribute("aria-label", Y.nhan);
      } else {
        neo.removeAttribute("aria-label");
      }
    },
    datChon(Y) {
      neo.classList.toggle("is-chon", !!Y);
    },
  };
  record.datDo(u);
  if (u.vao) {
    u.vao.append(neo);
  }
  return record;
}
function buildLuoi(w) {
  let x = w.co || 60,
    buocX = w.buocX || x + 1,
    buocY = w.buocY || x + 1,
    E = w.cot * w.hang,
    luoiElement = v(h("div", "mk-luoi"), {
      x: w.x,
      y: w.y,
      w: (w.cot - 1) * buocX + x,
      h: (w.hang - 1) * buocY + x,
    }),
    page = 0,
    tong = w.tong,
    cells = [];
  for (let index = 0; index < E; index++) {
    let head = getHead({
      x: (index % w.cot) * buocX,
      y: Math.floor(index / w.cot) * buocY,
      co: x,
      khe: Math.min(buocX, buocY) - x,
      onBam: w.onBam ? (ab) => w.onBam(page * E + index, ab) : null,
      onGiu: w.onGiu ? (ab) => w.onGiu(page * E + index, ab) : null,
    });
    cells.push(head);
    luoiElement.append(head.el);
  }
  let dem = null;
  if (w.dem) {
    dem = v(h("div", "mk-luoi-trang"), { x: w.dem.x, y: w.dem.y });
  }
  let luoi = {
    el: luoiElement,
    dem: dem,
    cells: cells,
    get trang() {
      return page;
    },
    get soTrang() {
      return W(tong, E);
    },
    ve() {
      for (let index = 0; index < E; index++) {
        let ac = page * E + index,
          ad = ac < tong ? w.layDo(ac) || {} : { tat: false };
        cells[index].datDo(ad);
        cells[index].el.classList.toggle("hidden", ac >= tong);
      }
    },
    sangTrang(page2) {
      let ac = W(tong, E),
        page3 = Math.max(0, Math.min(ac - 1, page2));
      if (page3 === page) {
        luoi.ve();
        return;
      }
      page = page3;
      luoi.ve();
      if (w.onTrang) {
        w.onTrang(page);
      }
    },
    datTong(count) {
      tong = count;
      luoi.sangTrang(Math.min(page, W(tong, E) - 1));
    },
    datDem(ab, value30) {
      if (dem) {
        dem.textContent = ab + "/" + value30;
      }
    },
  };
  cells.forEach((cell, index) => map.set(cell.el, { luoi: luoi, k: index }));
  luoi.keo = w.keo || null;
  luoi.chiSo = (ab) => page * E + ab;
  let clientX = 0,
    clientY = 0,
    pointerId = -1,
    record = null,
    now = 0,
    a8 = () => {
      if (record && record.ghost) {
        record.ghost.remove();
      }
      record = null;
    };
  luoiElement.addEventListener("pointerdown", (event) => {
    pointerId = event.pointerId;
    clientX = event.clientX;
    clientY = event.clientY;
    a8();
    let ac = w.keo && event.target.closest ? map.get(event.target.closest(".mk-o")) : null;
    if (ac && ac.luoi === luoi && cells[ac.k].coDo && w.keo.duocKeo(luoi.chiSo(ac.k))) {
      record = { id: event.pointerId, k: ac.k, x: event.clientX, y: event.clientY, ghost: null };
    }
  });
  if (w.keo) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!(!record || event.pointerId !== record.id)) {
          if (!record.ghost) {
            if (
              Math.hypot(event.clientX - record.x, event.clientY - record.y) *
                ht(document.documentElement) <
              VALUE_10
            ) {
              return;
            }
            let ac = cells[record.k].el,
              rect = ac.getBoundingClientRect(),
              element = document.createElement("div");
            element.style.cssText =
              "position:fixed;z-index:99999;pointer-events:none;opacity:.85;width:" +
              rect.width +
              "px;height:" +
              rect.height +
              "px;background:" +
              getComputedStyle(ac.querySelector(".mk-o-hinh")).backgroundImage +
              " center/contain no-repeat";
            document.body.append(element);
            record.ghost = element;
            record.w = rect.width;
            record.h = rect.height;
            if (w.keo.batDau) {
              w.keo.batDau(luoi.chiSo(record.k));
            }
          }
          record.ghost.style.left = event.clientX - record.w / 2 + "px";
          record.ghost.style.top = event.clientY - record.h / 2 + "px";
        }
      },
      true,
    );
    window.addEventListener(
      "pointerup",
      (event) => {
        if (!record || event.pointerId !== record.id) {
          return;
        }
        let ac = record;
        a8();
        if (!ac.ghost) {
          return;
        }
        now = Date.now();
        let ad = (event) => {
          event.stopPropagation();
          event.preventDefault();
        };
        window.addEventListener("click", ad, true);
        setTimeout(() => window.removeEventListener("click", ad, true), 400);
        let ae = document.elementFromPoint(event.clientX, event.clientY),
          af = ae && ae.closest ? map.get(ae.closest(".mk-o")) : null;
        if (af && af.luoi.keo && !(af.luoi === luoi && af.k === ac.k)) {
          af.luoi.keo.nhan(
            w.keo.loai,
            w.keo.slotOf(luoi.chiSo(ac.k)),
            af.luoi.keo.slotOf(af.luoi.chiSo(af.k)),
          );
        } else {
          if (!af && ae) {
            let ag = pn.find((item) => item.el.contains(ae));
            if (ag) {
              ag.nhan(w.keo.loai, w.keo.slotOf(luoi.chiSo(ac.k)));
            }
          }
        }
      },
      true,
    );
    window.addEventListener(
      "pointercancel",
      (event) => {
        if (record && event.pointerId === record.id) {
          a8();
        }
      },
      true,
    );
  }
  luoiElement.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointerId || ((pointerId = -1), Date.now() - now < 100)) {
      return;
    }
    let rect = luoiElement.getBoundingClientRect(),
      ad = rect.width > 0 && luoiElement.offsetWidth > 0 ? rect.width / luoiElement.offsetWidth : 1,
      ae = (event.clientX - clientX) / ad,
      af = (event.clientY - clientY) / ad;
    if (Math.abs(ae) > 60 && Math.abs(ae) > Math.abs(af) * 1.5) {
      luoi.sangTrang(page + (ae < 0 ? 1 : -1));
      let ag = (event) => {
        event.stopPropagation();
        event.preventDefault();
      };
      luoiElement.addEventListener("click", ag, true);
      setTimeout(() => luoiElement.removeEventListener("click", ag, true), 400);
    }
  });
  luoi.ve();
  if (w.vao) {
    w.vao.append(luoiElement);
    if (dem) {
      w.vao.append(dem);
    }
  }
  return luoi;
}
export {
  buildAbs,
  buildDien2,
  buildDs,
  buildKd,
  buildKdRong,
  buildLuoi,
  buildSao,
  buildThanh,
  cn,
  getHead,
  hn,
  rn,
};
