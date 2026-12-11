import "./1-build-hidden.js";
import { h as f } from "../core/saved-login.js";
import { c as h } from "../core/api-client.js";
import { a as l, c as buildDkViec, g as p, m as s, o as id } from "../core/environment.js";
import { B, NUMBERS, VALUE_20000, VALUE_90000, de, h2, ha, hopTick } from "./1-build-hidden.js";
var DANG_NHAP_O_NOI_KHAC = "đăng nhập ở nơi khác";
function ye(lyDo) {
  let C = String(lyDo || "");
  return C.toLowerCase().includes(DANG_NHAP_O_NOI_KHAC)
    ? "Bị đăng nhập ở nơi khác"
    : C
      ? B(C, 60)
      : "Bị ngắt khỏi máy chủ";
}
function buildDa(ketNoi, lyDo) {
  let lowerCase = String(lyDo || "").toLowerCase();
  return ketNoi === "bi-da" && !lowerCase.includes(DANG_NHAP_O_NOI_KHAC) && !h(lowerCase)
    ? "mat"
    : ketNoi;
}
var LABELS2 = ["chon-kenh", "chon-nv", "tu-choi"];
function buildLogin(vaoLai, C, man, matTu, onLine = true, toiDaLan = 0) {
  if (C === "mo" || man === "web-login" || C === "bi-da") {
    vaoLai.matTu = 0;
    vaoLai.dangVao = false;
    if (C === "mo") {
      vaoLai.lan = 0;
      vaoLai.het = false;
    }
    return false;
  }
  if (vaoLai.het) {
    return false;
  }
  if (LABELS2.includes(man)) {
    vaoLai.dangVao = false;
  }
  if (C === "noi-lai" || (C !== "mat" && !vaoLai.dangVao)) {
    vaoLai.matTu = 0;
    return false;
  }
  if (!vaoLai.matTu) {
    vaoLai.matTu = matTu;
    return false;
  }
  let J = Math.min(VALUE_20000 * 2 ** vaoLai.lan, ha);
  return !onLine || matTu - vaoLai.matTu < J
    ? false
    : toiDaLan > 0 && vaoLai.lan >= toiDaLan
      ? ((vaoLai.het = true), (vaoLai.dangVao = false), (vaoLai.matTu = 0), false)
      : ((vaoLai.matTu = 0), vaoLai.lan++, (vaoLai.dangVao = true), true);
}
function Le(vaoLai, C) {
  if (C === "mat" || vaoLai.dangVao) {
    vaoLai.matTu = -1 / 0;
  }
}
function buildVao(A, C) {
  let D = C || {};
  if (!A.bat) {
    return { ma: "tat", chu: "Tắt" };
  }
  if (A.dnLoi) {
    return { ma: "loi", chu: B(A.dnLoi, 100) };
  }
  if (A.hetLan) {
    return { ma: "loi", chu: "Rớt: đã thử " + A.hetLan + " lần" };
  }
  if (A.cho) {
    return { ma: "dang-vao", chu: "Chờ tới lượt vào" };
  }
  let E = buildDa(D.ketNoi, D.lyDo);
  if (E === "bi-da") {
    return {
      ma: "loi",
      chu:
        h(D.lyDo) && /^\s*nhân vật/i.test(String(D.lyDo))
          ? "Nhân vật bị khoá: bấm Sửa, chọn nhân vật khác"
          : ye(D.lyDo),
    };
  }
  if (D.man === "tu-choi") {
    return { ma: "loi", chu: B(D.lyDo, 60) || "Máy chủ từ chối vào game" };
  }
  if (D.man === "trong-game" && E === "mo") {
    return { ma: "trong-game", chu: D.nhac ? "Trong game (" + B(D.nhac, 80) + ")" : "Trong game" };
  }
  if (
    A.dangVaoLai ||
    D.man === "loi-mang" ||
    (D.man === "trong-game" && (E === "mat" || E === "noi-lai"))
  ) {
    let G =
      A.dangVaoLai && A.lan > 0 ? " (lần " + A.lan + (A.toiDa ? "/" + A.toiDa : "") + ")" : "";
    return {
      ma: "mat-ket-noi",
      chu: A.dangVaoLai ? "Rớt, đang vào lại" + G : E === "noi-lai" ? "Rớt, đang nối lại" : "Rớt",
    };
  }
  return D.nhac && (D.man === "chon-kenh" || D.man === "chon-nv")
    ? { ma: "loi", chu: B(D.nhac, 80) }
    : A.quaHan && (!D.man || D.man === "dang-nhap")
      ? { ma: "loi", chu: "Trang game của ô không tải được: bấm Tắt rồi Bật để thử lại" }
      : {
          ma: "dang-vao",
          chu:
            {
              "web-login": "Chờ đăng nhập",
              "chon-kenh": "Ở bảng chọn kênh",
              "chon-nv": "Ở bảng chọn nhân vật",
            }[D.man] || "Đang vào",
        };
}
function buildNhap(man, manLuc, now) {
  return (!man || man === "dang-nhap") && manLuc > 0 && now - manLuc > VALUE_90000;
}
function Me(luu, record, D) {
  let E = D || {},
    G = record.kenh > 0 && record.kenh !== (luu.kenh | 0) && record.kenh !== (E.kenh | 0),
    H =
      !!record.nvTen &&
      record.nvTen !== (luu.nvTen || "") &&
      !(record.nv > 0 && record.nv === (E.nvId | 0));
  return G || H;
}
function buildGame(A, dsKenh) {
  let D = A || {};
  if (D.man !== "trong-game" || !(D.kenh > 0)) {
    return "-";
  }
  let E = (Array.isArray(dsKenh) ? dsKenh : []).find((item) => item && item.id === D.kenh);
  return (E && E.ten) || "Kênh " + D.kenh;
}
function nn(A) {
  let viec = A && Array.isArray(A.viec) ? A.viec : [],
    D =
      viec.find((item) => item && item.tt === "dang" && !item.nen) ||
      viec.find((item) => item && item.tt === "dang");
  if (!D) {
    return viec.length && viec.every((item) => item && item.tt !== "cho")
      ? "Đã xong các việc đã chọn"
      : "";
  }
  let E = s.find((item) => item.ma === D.ma);
  return B((E ? E.ten + ":\x20" : "") + String(D.chu || ""), 100);
}
function buildDkChon(textContent, body, D) {
  let body2 = h2("label", "ab-dk-chon " + D, body);
  h2("span", "ab-dk-nhan", body2, textContent);
  return h2("select", "ab-dk-select", body2);
}
function Ne(kenh, dsKenh, D, E, G = false, H = () => false) {
  let json = JSON.stringify([dsKenh, D]);
  if (kenh.dataset.khoa === json || document.activeElement === kenh) {
    return;
  }
  kenh.dataset.khoa = json;
  kenh.textContent = "";
  let K = h2("option", "", kenh, "Theo lần chơi trước");
  K.value = "0";
  if (G) {
    h2("option", "", kenh, "Tự chọn kênh ít người").value = String(id);
  }
  for (let M of dsKenh) {
    let N = h2("option", "", kenh, E(M));
    N.value = String(M.id);
    N.disabled = H(M) && M.id !== D;
  }
  if (D > 0 && !dsKenh.some((item) => item.id === D)) {
    h2("option", "", kenh, "Mã " + D).value = String(D);
  }
  kenh.value = String(D);
}
function buildDkDong(J, K, body) {
  let body2 = h2("div", "ab-dk-dong", body);
  body2.dataset.khe = String(K.khe);
  let body3 = h2("div", "ab-dk-o", body2);
  h2("span", "ab-key", body3, "Ô\x20" + K.khe);
  let ten = h2("strong", "ab-dk-ten", body3),
    dkTtElement = h2("span", "ab-dk-tt", body3),
    nut = h2("button", "ab-btn", body3);
  nut.addEventListener("click", () => (K.luu.bat ? J.tatO(K.khe) : J.batO(K.khe)));
  h2("button", "ab-btn ab-dk-nut-xem", body3, "Vào xem").addEventListener("click", () =>
    J.vaoXem(K.khe),
  );
  let sua = h2("button", "ab-btn ab-dk-nut-sua", body3);
  sua.addEventListener("click", () => J.moBieuMau(K.khe));
  h2("button", "ab-btn ab-dk-nut-quen", body3, "Quên ô này").addEventListener("click", () =>
    J.quen(K.khe),
  );
  let bao = h2("button", "ab-dk-bao ab-hidden", body2);
  bao.type = "button";
  bao.title = "Vào xem ô này";
  bao.addEventListener("click", () => J.vaoXem(K.khe));
  let body4 = h2("div", "ab-dk-tin", body2),
    dkMucElement = h2("span", "ab-dk-muc", body4),
    dkMucElement2 = h2("span", "ab-dk-muc", body4),
    kenhDang = h2("span", "ab-dk-muc ab-dk-kenh-dang", body4),
    nvDang = h2("span", "ab-dk-muc ab-dk-nv-dang", body4),
    cap = h2("span", "ab-dk-muc", body4),
    dang = h2("span", "ab-dk-muc ab-dk-dang", body4),
    body5 = h2("div", "ab-dk-tu-dn", body2),
    body6 = h2("div", "ab-dk-muc-tieu", body5, "Tự đăng nhập"),
    btnElement = h2("button", "ab-btn ab-sm ab-dk-ap", body6, "Áp cho mọi ô"),
    acct = h2("div", "ab-dk-acct", body5),
    swBat = hopTick(body5, "Mở bàn là tự vào game", K.luu.bat, (aB) =>
      aB ? J.batO(K.khe) : J.tatO(K.khe),
    ),
    swVl = hopTick(body5, "Rớt thì tự vào lại", K.luu.tuVaoLai !== false, (tuVaoLai) => {
      K.luu.tuVaoLai = tuVaoLai;
      J.luu();
    });
  swBat.nut.classList.add("ab-dk-sw");
  swVl.nut.classList.add("ab-dk-sw");
  let lan = buildDkChon("Số lần tối đa", body5, "ab-dk-lan");
  for (let aB of NUMBERS) {
    h2("option", "", lan, aB ? aB + " lần" : "Thử mãi").value = String(aB);
  }
  lan.addEventListener("change", () => {
    K.luu.toiDaLan = Number(lan.value) | 0;
    J.luu();
  });
  h2(
    "p",
    "ab-dk-goi-y-nho",
    body5,
    "Chờ 20 giây, gấp đôi mỗi lần, tối đa 5 phút. Quá số lần thì dừng, ô ghi «Rớt: đã thử n lần» kèm nút Thử lại.",
  );
  btnElement.addEventListener("click", () => {
    for (let cell of J.cells.values()) {
      cell.luu.tuVaoLai = K.luu.tuVaoLai !== false;
      cell.luu.toiDaLan = K.luu.toiDaLan;
    }
    J.luu();
    J.lamMoi();
  });
  let body7 = h2("div", "ab-dk-chon-hang", body2),
    body8 = h2("div", "ab-dk-muc-tieu", body7, "Vào game");
  h2("button", "ab-btn ab-sm ab-dk-ap", body8, "Áp cho mọi ô").addEventListener("click", () => {
    for (let cell of J.cells.values()) {
      cell.luu.kenh = K.luu.kenh;
      cell.luu.kenhKhac = K.luu.kenhKhac === true;
    }
    J.luu();
    J.lamMoi();
  });
  let kenh = buildDkChon("Kênh", body7, "ab-dk-kenh");
  kenh.addEventListener("change", () => {
    K.luu.kenh = Number(kenh.value) | 0;
    J.luu();
  });
  let kenhKhac = hopTick(
      body7,
      "Kênh đầy / tạm đóng thì vào kênh khác",
      K.luu.kenhKhac === true,
      (kenhKhac) => {
        K.luu.kenhKhac = kenhKhac;
        J.luu();
      },
    ),
    dkChon = buildDkChon("Nhân vật", body7, "ab-dk-nv");
  dkChon.addEventListener("change", () => {
    K.luu.nv = Number(dkChon.value) | 0;
    J.luu();
  });
  let viec = h2("details", "ab-dk-viec", body2),
    tom = h2("summary", "", viec),
    body9 = h2("div", "ab-dk-viec-ds", viec),
    map = new Map();
  for (let aC of s) {
    let aD = hopTick(body9, aC.ten, (K.luu.viec || []).includes(aC.ma), (aE) => {
      let set = new Set(K.luu.viec || []);
      if (aE) {
        set.add(aC.ma);
      } else {
        set.delete(aC.ma);
      }
      K.luu.viec = s.map((item) => item.ma).filter((item) => set.has(item));
      J.luu();
      buildDkTt(record, K);
    });
    aD.tienDo = h2("em", "ab-dk-tick-tien-do", aD.nut);
    map.set(aC.ma, aD);
  }
  let tienDo = h2("ol", "ab-dk-tien-do", viec),
    btnElement2 = h2("button", "ab-btn", viec, "Áp việc này cho tất cả ô"),
    menu = buildDkViec({
      h: h2,
      hopTick: hopTick,
      parent: body2,
      tc: K.luu.tc,
      doi: (aE) => {
        K.luu.tc = aE;
        J.luu();
      },
      apHet: () => {
        for (let cell of J.cells.values()) {
          cell.luu.tc = l(K.luu.tc);
        }
        J.luu();
        J.lamMoi();
      },
    }),
    tcDang = h2("span", "ab-dk-muc ab-dk-dang ab-tc-dang", body4);
  btnElement2.addEventListener("click", () => {
    for (let cell of J.cells.values()) {
      cell.luu.viec = [...(K.luu.viec || [])];
    }
    J.luu();
    J.lamMoi();
  });
  let record = {
    node: body2,
    ten: ten,
    tt: dkTtElement,
    nut: nut,
    sua: sua,
    bao: bao,
    tk: dkMucElement,
    sv: dkMucElement2,
    kenhDang: kenhDang,
    nvDang: nvDang,
    cap: cap,
    dang: dang,
    kenh: kenh,
    nv: dkChon,
    viec: viec,
    tom: tom,
    ticks: map,
    tienDo: tienDo,
    tcDang: tcDang,
    menu: menu,
    coTk: false,
    o: J,
    acct: acct,
    swBat: swBat,
    swVl: swVl,
    lan: lan,
    kenhKhac: kenhKhac,
  };
  return record;
}
function buildDkTt(record, E, coTk = record.coTk) {
  let H = E.st || {},
    J = record.o.ttO(E);
  record.node.dataset.tt = J.ma;
  let taiKhoan = H.taiKhoan || E.luu.taiKhoan || "";
  record.ten.textContent =
    E.luu.goi || H.ten || E.luu.ten || taiKhoan || "Ô\x20" + E.khe + ": chưa có tài khoản";
  record.tt.textContent = J.chu;
  record.tt.className = "ab-dk-tt ab-dk-tt-" + J.ma;
  record.nut.textContent = E.luu.bat ? "Tắt" : "Bật";
  record.nut.classList.toggle("ab-btn-main", !E.luu.bat);
  record.coTk = coTk;
  let flag = !!(taiKhoan || coTk);
  record.sua.textContent = flag ? (record.o.dt() ? "Sửa" : "Sửa tài khoản") : "Nhập tài khoản";
  record.sua.classList.toggle("ab-btn-main", !flag);
  record.node.classList.toggle("ab-dk-co-bao", !!E.baoCuoi);
  record.bao.classList.toggle("ab-hidden", !E.baoCuoi);
  record.bao.textContent = E.baoCuoi ? "Báo động " + E.baoCuoi.gio + ":\x20" + E.baoCuoi.chu : "";
  record.tk.textContent = "Tài khoản: " + (taiKhoan || "chưa đăng nhập");
  let mayChu = H.mayChu || E.luu.mayChu;
  record.sv.textContent =
    "Máy chủ: " + (mayChu ? "S" + (mayChu > 999 ? mayChu - 999 : mayChu) : "chưa chọn");
  let ten =
      E.luu.kenh > 0
        ? ((E.luu.dsKenh || []).find((item) => item.id === E.luu.kenh) || {}).ten ||
          "Kênh " + E.luu.kenh
        : E.luu.kenh === id
          ? "tự chọn kênh ít người"
          : "theo lần chơi trước",
    S = mayChu ? "S" + (mayChu > 999 ? mayChu - 999 : mayChu) + " · " : "";
  record.kenhDang.textContent =
    E.frame && H.man === "trong-game"
      ? "Đang ở: " + S + buildGame(H, E.luu.dsKenh)
      : "Kênh: " + ten;
  let nvTen =
    E.luu.nvTen ||
    (E.luu.nv > 0 ? ((E.luu.dsNv || []).find((item) => item.id === E.luu.nv) || {}).ten : "") ||
    "";
  record.nvDang.textContent =
    "Nhân vật: " +
    ((E.frame && H.man === "trong-game" && H.ten) || nvTen || E.luu.ten || "theo lần chơi trước");
  record.cap.textContent = "Cấp: " + (H.cap ? H.cap : "-");
  record.dang.textContent =
    "Đang làm: " + (E.frame ? nn(H) || (H.treoMay ? "Treo máy" : "Không") : "Không");
  let tcChu = E.frame && typeof H.tcChu == "string" ? H.tcChu.slice(0, 100) : "";
  record.tcDang.textContent = tcChu ? "Trợ chiến: " + tcChu : "";
  record.tcDang.hidden = !tcChu;
  Ne(record.kenh, E.luu.dsKenh || [], E.luu.kenh | 0, de, true, (a3) => a3.day);
  record.swBat.checked = E.luu.bat;
  record.swVl.checked = E.luu.tuVaoLai !== false;
  record.kenhKhac.checked = E.luu.kenhKhac === true;
  if (document.activeElement !== record.lan) {
    record.lan.value = String(E.luu.toiDaLan);
  }
  let W = record.o.maCuaO(E.khe),
    a0 = W && W.expires > 0 ? Math.ceil((W.expires * 1000 - Date.now()) / 86400000) : 0;
  record.acct.textContent = "";
  h2("b", "", record.acct, taiKhoan || "Chưa có tài khoản");
  h2(
    "span",
    "",
    record.acct,
    [
      W ? (a0 > 0 ? "đăng nhập đã lưu, còn " + a0 + " ngày" : "đăng nhập đã lưu") : "",
      E.luu.nhoMk ? "mật khẩu đã lưu (mã hoá)" : "",
    ]
      .filter(Boolean)
      .join(" · ") || "chưa lưu đăng nhập",
  );
  Ne(
    record.nv,
    E.luu.dsNv || [],
    E.luu.nv | 0,
    (a3) => (a3.ten || "Nhân vật") + (a3.cap ? " (cấp " + a3.cap + ")" : ""),
  );
  let viec = E.luu.viec || [];
  record.tom.textContent = "Việc tự làm: " + (viec.length ? viec.length + " việc" : "chưa chọn");
  let viec2 = E.frame && Array.isArray(H.viec) ? H.viec : [];
  for (let [first, second] of record.ticks) {
    second.checked = viec.includes(first);
    let a5 = viec2.find((item) => item && item.ma === first);
    second.tienDo.textContent = a5 ? String(a5.chu || "") : "";
    second.tienDo.className = "ab-dk-tick-tien-do" + (a5 ? " ab-dk-buoc-" + a5.tt : "");
  }
  record.tienDo.textContent = "";
  for (let a6 of viec2) {
    let ten = (s.find((item) => item.ma === a6.ma) || {}).ten || a6.ma,
      body = h2("li", "ab-dk-buoc ab-dk-buoc-" + a6.tt, record.tienDo);
    h2("span", "ab-dk-buoc-ten", body, ten);
    h2("span", "ab-dk-buoc-chu", body, String(a6.chu || ""));
  }
}
function Mn(localStorage, khe, D) {
  let local = p(localStorage, khe);
  local.setItem("vlcm_remember", "1");
  local.setItem("vlcm_last_account", D.acc);
  if (D.token) {
    local.setItem(
      "vlcm_saved_login",
      JSON.stringify({ account: D.acc, token: D.token, expires: D.expires }),
    );
  }
  f(local, { session: D.session, account: D.acc }, D.keep);
  return local;
}
export { Le, Me, Mn, buildDa, buildDkDong, buildDkTt, buildLogin, buildNhap, buildVao, nn, ye };
