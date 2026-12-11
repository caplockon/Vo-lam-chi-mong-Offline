var W = Object.freeze([
  { ma: "sanlung", ten: "Săn lùng (sự kiện đã tick ở dưới)" },
  { ma: "nhattrinh", ten: "Nhật Trình (Thu Lộc, phó bản, vận tiêu, nhiệm vụ vòng)" },
  { ma: "nhiemvu", ten: "Nhiệm vụ vòng ngày + tuần" },
  { ma: "train", ten: "Train quái bãi hợp cấp" },
]);
var VALUE_4 = 4;
var D = Object.freeze([
  {
    nhom: "chien",
    ten: "Chiến đấu",
    ds: [
      {
        ma: "train",
        loai: "tick",
        mac: false,
        moi: true,
        ten: "Xong việc tự làm thì Train quái Trợ Chiến ở bãi hợp cấp (thay treo máy cuối cùng)",
      },
      {
        ma: "phamVi",
        loai: "so",
        mac: 20,
        min: 1,
        max: 99,
        ten: "Phạm vi đánh quái quanh chỗ đứng (ô)",
      },
      { ma: "moiChieu", loai: "tick", mac: true, ten: "Dùng mọi võ công trên thanh phím tắt" },
      {
        ma: "hoTro",
        loai: "tick",
        mac: true,
        ten: "Tự dùng võ công hỗ trợ (Võ Thần, Chiến Ý, Cách Không, Từ Hàng)",
      },
      { ma: "danX2", loai: "tick", mac: false, ten: "Tự dùng đan nhân đôi kinh nghiệm, chân khí" },
      { ma: "neBoss", loai: "tick", mac: true, ten: "Né BOSS khi treo máy" },
    ],
  },
  {
    nhom: "hoi",
    ten: "Hồi phục",
    ds: [
      {
        ma: "mau",
        loai: "tick",
        mac: true,
        ten: "Uống thuốc máu khi máu dưới",
        so: { ma: "mauPt", mac: 60, min: 1, max: 99, don: "%" },
      },
      {
        ma: "noiLuc",
        loai: "tick",
        mac: true,
        ten: "Uống thuốc nội lực khi dưới",
        so: { ma: "noiLucPt", mac: 30, min: 1, max: 99, don: "%" },
      },
      {
        ma: "theLuc",
        loai: "tick",
        mac: false,
        ten: "Uống thuốc thể lực khi dưới",
        so: { ma: "theLucPt", mac: 30, min: 1, max: 99, don: "%" },
      },
      { ma: "hoaHong", loai: "tick", mac: false, ten: "Chết thì hồi sinh tại chỗ bằng Hoa Hồng" },
      { ma: "lenNgua", loai: "tick", mac: false, ten: "Hồi sinh xong tự lên ngựa" },
      { ma: "daMai", loai: "tick", mac: true, ten: "Tự sửa đồ bằng Đá Mài khi đồ hết độ bền" },
      { ma: "beQuan", loai: "tick", mac: true, ten: "Tự nhận thưởng Bế Quan" },
    ],
  },
  {
    nhom: "nhat",
    ten: "Nhặt đồ",
    ds: [
      {
        ma: "trangBi",
        loai: "chon",
        mac: 1,
        ten: "Nhặt trang bị",
        ds: [
          { v: -1, ten: "Không nhặt" },
          { v: 0, ten: "Mọi phẩm chất" },
          { v: 1, ten: "Đồ trắng trở lên" },
          { v: 2, ten: "Đồ lam trở lên" },
          { v: 3, ten: "Đồ lục trở lên" },
          { v: 4, ten: "Đồ tím trở lên" },
        ],
      },
      { ma: "nhatNv", loai: "tick", mac: true, ten: "Nhặt vật phẩm nhiệm vụ" },
      { ma: "nhatThuoc", loai: "tick", mac: true, ten: "Nhặt thuốc" },
      { ma: "nhatNl", loai: "tick", mac: true, ten: "Nhặt nguyên liệu" },
      { ma: "nhatKhac", loai: "tick", mac: true, ten: "Nhặt đồ khác" },
      { ma: "nhatDong", loai: "tick", mac: true, ten: "Nhặt đồng" },
      {
        ma: "donTui",
        loai: "tick",
        mac: true,
        ten: "Túi còn ít ô thì về tiệm bán đồ phẩm thấp, rồi quay lại (khi Trợ Chiến chạy)",
        so: { ma: "donTuiO", mac: 3, min: 1, max: 20, don: "ô" },
      },
      {
        ma: "donPham",
        loai: "chon",
        mac: 2,
        ten: "Bán tới phẩm",
        ds: [
          { v: 1, ten: "Trắng" },
          { v: 2, ten: "Lục" },
          { v: 3, ten: "Lam" },
        ],
      },
    ],
  },
  {
    nhom: "gio",
    ten: "Hoạt động theo giờ",
    ds: [
      {
        ma: "lich",
        loai: "lich",
        moi: true,
        ten: "Lịch: giờ nào làm việc gì (ngoài giờ trong lịch thì làm việc tự làm như thường)",
      },
      { ma: "slSocTd", loai: "tick", mac: true, ten: "Săn: Sóc báu Tương Dương" },
      { ma: "slSocBd", loai: "tick", mac: true, ten: "Săn: Sóc báu bản đồ" },
      { ma: "slBoss", loai: "tick", mac: true, ten: "Săn: BOSS" },
      { ma: "slMongCo", loai: "tick", mac: false, ten: "Săn: Mông Cổ" },
      { ma: "slTuLinh", loai: "tick", mac: false, ten: "Săn: Tứ linh thú" },
      {
        ma: "slChen",
        loai: "tick",
        mac: true,
        ten: "Đang Train mà sự kiện săn xuất hiện thì đi săn rồi quay lại",
      },
      {
        ma: "thuLoc",
        loai: "tick",
        mac: true,
        ten: "Tự nhận quà Thu Lộc mỗi phút (điểm danh, đăng nhập, hộp quà, năng động)",
      },
    ],
  },
  {
    nhom: "an",
    ten: "An toàn",
    ds: [
      {
        ma: "biDanh",
        loai: "chon",
        mac: 0,
        ten: "Bị người chơi đánh",
        ds: [
          { v: 0, ten: "Mặc kệ" },
          { v: 1, ten: "Đánh trả" },
          { v: 2, ten: "Đổi bãi (khi Train)" },
          { v: 3, ten: "Về thành rồi nghỉ" },
        ],
      },
      {
        ma: "nghiPhut",
        loai: "so",
        mac: 10,
        min: 1,
        max: 120,
        moi: true,
        ten: "Về thành vì bị đánh thì nghỉ (phút) rồi làm tiếp",
      },
      {
        ma: "tuiDay",
        loai: "tick",
        mac: false,
        moi: true,
        ten: "Túi đầy: về thành (Hồi Thành Phù) và dừng",
      },
      {
        ma: "hetThuoc",
        loai: "tick",
        mac: false,
        moi: true,
        ten: "Hết thuốc máu: về thành và dừng",
      },
      {
        ma: "datCap",
        loai: "tick",
        mac: false,
        moi: true,
        ten: "Đạt cấp thì dừng",
        so: { ma: "datCapSo", mac: 60, min: 2, max: 200, don: "" },
      },
      { ma: "baoVat", loai: "tick", mac: true, moi: true, ten: "Báo lên dòng ô khi nhặt Bảo Vật" },
      {
        ma: "chanMoi",
        loai: "tick",
        mac: true,
        ten: "Chặn lời mời tổ đội, song tu, sư đồ liên tục",
      },
    ],
  },
]);
var flatMap = D.flatMap((item) =>
  item.ds.flatMap((item) => (item.so ? [item, { ...item.so, loai: "so" }] : [item])),
).filter((flat) => flat.loai !== "lich");
function it() {
  let record = {};
  for (let flat of flatMap) {
    record[flat.ma] = flat.mac;
  }
  return { bat: false, v: record, lich: [] };
}
var ct = /^([01]\d|2[0-3]):([0-5]\d)$/;
function R(den) {
  let match = ct.exec(typeof den == "string" ? den : "");
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1;
}
function U(d) {
  let f = d && typeof d == "object" ? d : {},
    g = f.v && typeof f.v == "object" ? f.v : {},
    l = it();
  l.bat = f.bat === true;
  for (let flat of flatMap) {
    let p = g[flat.ma];
    if (flat.loai === "tick") {
      l.v[flat.ma] = typeof p == "boolean" ? p : flat.mac;
    } else {
      if (flat.loai === "so") {
        l.v[flat.ma] = Number.isInteger(p) ? Math.min(flat.max, Math.max(flat.min, p)) : flat.mac;
      } else {
        if (flat.loai === "chon") {
          l.v[flat.ma] = flat.ds.some((item) => item.v === p) ? p : flat.mac;
        }
      }
    }
  }
  for (let r of Array.isArray(f.lich) ? f.lich.slice(0, 16) : []) {
    if (
      l.lich.length < VALUE_4 &&
      r &&
      R(r.tu) >= 0 &&
      R(r.den) >= 0 &&
      r.tu !== r.den &&
      W.some((item) => item.ma === r.viec)
    ) {
      l.lich.push({ tu: r.tu, den: r.den, viec: r.viec });
    }
  }
  return l;
}
function xt(lich, f) {
  let g = Math.floor(f / 60000 + 420) % 1440;
  for (let l of lich || []) {
    let m = R(l.tu),
      p = R(l.den);
    if (!(m < 0 || p < 0) && (m < p ? g >= m && g < p : g >= m || g < p)) {
      return l;
    }
  }
  return null;
}
function at(d) {
  let count = d.lich.length;
  for (let g of D) {
    for (let i of g.ds) {
      if ((i.loai === "tick" && d.v[i.ma]) || (i.loai === "chon" && d.v[i.ma] > 0)) {
        count++;
      }
    }
  }
  return count;
}
function buildDkViec(A) {
  let { h, hopTick } = A,
    T = U(A.tc),
    goc = h("details", "ab-dk-viec ab-tc", A.parent),
    tom = h("summary", "", goc),
    a1 = () => {
      T = U(T);
      A.doi(T);
      buildTcTat();
    },
    buildTcTat = () => {
      tom.textContent =
        "Trợ chiến: " +
        (T.bat ? "đang bật, " + at(T) + " chức năng" : "tắt") +
        " (theo gói Trợ Chiến)";
      goc.classList.toggle("ab-tc-tat", !T.bat);
    },
    tcDauElement = h("div", "ab-tc-dau", goc);
  hopTick(
    tcDauElement,
    "Bật Trợ chiến cho ô này (vào game thì áp các thiết lập dưới; đổi lúc đang chạy thì áp ở nhịp sau)",
    T.bat,
    (bat) => {
      T.bat = bat;
      a1();
    },
  );
  let tcLuoiElement = h("div", "ab-tc-luoi", goc),
    map = new Map();
  for (let a8 of D) {
    let tcNhomElement = h("fieldset", "ab-tc-nhom", tcLuoiElement);
    h("legend", "ab-tc-nhom-ten", tcNhomElement, a8.ten);
    for (let aa of a8.ds) {
      let ab = h(
        "div",
        "ab-tc-hang" + (aa.loai === "lich" ? " ab-tc-hang-lich" : ""),
        tcNhomElement,
      );
      if (aa.loai === "tick") {
        map.set(
          aa.ma,
          hopTick(ab, aa.ten, !!T.v[aa.ma], (ac) => {
            T.v[aa.ma] = ac;
            a1();
          }),
        );
        if (aa.so) {
          buildDkSelect(ab, aa.so);
        }
      } else {
        if (aa.loai === "so") {
          h("span", "ab-dk-nhan ab-tc-nhan", ab, aa.ten);
          buildDkSelect(ab, aa);
        } else {
          if (aa.loai === "chon") {
            h("span", "ab-dk-nhan ab-tc-nhan", ab, aa.ten);
            let dkSelectElement = h("select", "ab-dk-select ab-tc-chon", ab);
            dkSelectElement.setAttribute("aria-label", aa.ten);
            for (let ad of aa.ds) {
              h("option", "", dkSelectElement, ad.ten).value = String(ad.v);
            }
            dkSelectElement.value = String(T.v[aa.ma]);
            dkSelectElement.addEventListener("change", () => {
              T.v[aa.ma] = Number(dkSelectElement.value);
              a1();
            });
          } else {
            if (aa.loai === "lich") {
              h("span", "ab-dk-nhan ab-tc-nhan", ab, aa.ten);
              let tcLichElement = h("div", "ab-tc-lich", ab);
              buildTcLichDong(tcLichElement);
            }
          }
        }
      }
      if (aa.moi) {
        h("span", "ab-tc-moi", ab, "Mới");
      }
    }
  }
  h("button", "ab-btn", goc, "Áp trợ chiến này cho tất cả ô").addEventListener("click", () =>
    A.apHet(),
  );
  function buildDkSelect(af, ag) {
    let dkSelectElement = h("input", "ab-dk-select ab-tc-so", af);
    dkSelectElement.type = "number";
    dkSelectElement.min = String(ag.min);
    dkSelectElement.max = String(ag.max);
    dkSelectElement.step = "1";
    dkSelectElement.inputMode = "numeric";
    dkSelectElement.value = String(T.v[ag.ma]);
    dkSelectElement.setAttribute(
      "aria-label",
      ag.don ? (ag.ten || "") + "\x20(" + ag.don + ")" : ag.ten || "Số",
    );
    dkSelectElement.addEventListener("change", () => {
      let int = parseInt(dkSelectElement.value, 10);
      T.v[ag.ma] = Number.isInteger(int) ? int : ag.mac;
      a1();
      dkSelectElement.value = String(T.v[ag.ma]);
    });
    if (ag.don) {
      h("span", "ab-dk-nhan", af, ag.don);
    }
  }
  function buildTcLichDong(tcLichElement) {
    tcLichElement.textContent = "";
    let lich = T.lich.slice();
    for (let index = 0; index < VALUE_4; index++) {
      let ai = lich[index] || { tu: "", den: "", viec: "" },
        tcLichDongElement = h("div", "ab-tc-lich-dong", tcLichElement),
        dkSelectElement = h("input", "ab-dk-select ab-tc-gio", tcLichDongElement);
      dkSelectElement.type = "time";
      dkSelectElement.value = ai.tu;
      dkSelectElement.setAttribute("aria-label", "Dòng lịch " + (index + 1) + ": từ giờ");
      h("span", "ab-dk-nhan", tcLichDongElement, "đến");
      let dkSelectElement2 = h("input", "ab-dk-select ab-tc-gio", tcLichDongElement);
      dkSelectElement2.type = "time";
      dkSelectElement2.value = ai.den;
      dkSelectElement2.setAttribute("aria-label", "Dòng lịch " + (index + 1) + ": đến giờ");
      let dkSelectElement3 = h("select", "ab-dk-select ab-tc-chon", tcLichDongElement);
      dkSelectElement3.setAttribute("aria-label", "Dòng lịch " + (index + 1) + ": việc");
      h("option", "", dkSelectElement3, "Không dùng dòng này").value = "";
      for (let ao of W) {
        h("option", "", dkSelectElement3, ao.ten).value = ao.ma;
      }
      dkSelectElement3.value = ai.viec;
      let an = () => {
        let lich = [];
        for (let aq of tcLichElement.children) {
          let [first, , third, fourth] = [...aq.children];
          lich.push({ tu: first.value, den: third.value, viec: fourth.value });
        }
        T.lich = lich;
        a1();
      };
      for (let ap of [dkSelectElement, dkSelectElement2, dkSelectElement3]) {
        ap.addEventListener("change", an);
      }
    }
  }
  buildTcTat();
  return {
    goc: goc,
    tom: tom,
    datTick: (af, checked) => {
      let ah = map.get(af);
      if (ah && T.v[af] !== checked) {
        T.v[af] = checked;
        ah.checked = checked;
        a1();
      }
    },
  };
}
var VALUE_12 = 12;
function st(d) {
  let match = /[?&]o=(\d{1,2})(?:&|$)/.exec(typeof d == "string" ? d : ""),
    g = match ? Number(match[1]) : 0;
  return g >= 1 && g <= VALUE_12 ? g : 0;
}
var khe = st(typeof location < "u" ? location.search : "");
function q(d, khe2 = khe) {
  return khe2 ? d + "@o" + khe2 : d;
}
function Lt(vlcmWlAcct, khe2 = khe) {
  return khe2 ? vlcmWlAcct + "_o" + khe2 : vlcmWlAcct;
}
function St(localStorage, khe2 = khe) {
  return !localStorage || !khe2
    ? localStorage
    : {
        getItem: (f) => localStorage.getItem(q(f, khe2)),
        setItem: (f, g) => localStorage.setItem(q(f, khe2), g),
        removeItem: (slot) => localStorage.removeItem(q(slot, khe2)),
      };
}
function wt(d, f = khe) {
  if (!f || typeof d != "string" || d === "") {
    return d;
  }
  let index = d.indexOf("#"),
    l = index < 0 ? d : d.slice(0, index),
    m = index < 0 ? "" : d.slice(index),
    p = l.replace(/([?&])o=\d*(&|$)/, (r, u, v) => (v ? u : "")).replace(/[?&]$/, "");
  return p + (p.includes("?") ? "&" : "?") + "o=" + f + m;
}
var VLCM_O = "vlcm-o";
function Q(origin, frameOrigins) {
  let g = origin ? [origin] : [];
  for (let i of Array.isArray(frameOrigins) ? frameOrigins : []) {
    if (
      typeof i == "string" &&
      /^https?:\/\/[A-Za-z0-9.-]+(:\d{1,5})?$/.test(i) &&
      !g.includes(i)
    ) {
      g.push(i);
    }
  }
  return g.slice(0, 9);
}
function At(parent, f, g) {
  if (!parent) {
    return;
  }
  let record = { vlcm: VLCM_O, khe: khe, ...g };
  for (let m of f) {
    try {
      parent.postMessage(record, m);
    } catch {}
  }
}
function It(win = typeof window < "u" ? window : null, e = khe) {
  try {
    return !!(e && win && win.parent && win.parent !== win);
  } catch {
    return false;
  }
}
var ht = Object.freeze([
  { ma: "diem-danh", ten: "Điểm danh tháng, nhận quà mốc" },
  { ma: "nang-dong", ten: "Báo danh năng động, mở rương" },
  { ma: "qua-dang-nhap", ten: "Quà đăng nhập tuần, quà chưa nhận" },
  { ma: "hop-online", ten: "Hộp quà online (tới giờ thì nhận)", nen: true },
  { ma: "nv-chinh", ten: "Nhiệm vụ chính" },
  { ma: "nv-ngay", ten: "Nhiệm vụ ngày" },
  { ma: "treo-may", ten: "Cuối cùng treo máy bãi quái hợp cấp" },
]);
var VLCM_O_CHON = "vlcm_o_chon";
var id = -1;
function Nt(origin, origin2) {
  if (origin === origin2) {
    return true;
  }
  let g = (origin) => /^(https?):\/\/([A-Za-z0-9.-]+)(?::\d{1,5})?$/.exec(String(origin || "")),
    l = g(origin),
    m = g(origin2);
  if (!l || !m || l[1] !== m[1] || /^[0-9.]+$/.test(l[2]) || /^[0-9.]+$/.test(m[2])) {
    return false;
  }
  let p = (r) => r.toLowerCase().split(".").slice(-2).join(".");
  return l[2].includes(".") && m[2].includes(".") && p(l[2]) === p(m[2]);
}
function G(parsed) {
  let parsed2 = parsed && typeof parsed == "object" ? parsed : {},
    g = (kenh, m) => (Number.isInteger(kenh) && kenh >= 0 && kenh <= m ? kenh : 0),
    viec = Array.isArray(parsed2.viec)
      ? ht.map((item) => item.ma).filter((item) => parsed2.viec.includes(item))
      : [];
  return {
    kenh: parsed2.kenh === id ? id : g(parsed2.kenh, 255),
    kenhKhac: parsed2.kenhKhac === true,
    nv: g(parsed2.nv, 2147483647),
    viec: viec,
    sv: g(parsed2.sv, 99999),
    nvTen: typeof parsed2.nvTen == "string" ? parsed2.nvTen.slice(0, 32) : "",
    tc: U(parsed2.tc),
  };
}
export { At, G, It, Lt, Nt, Q, St, U, VLCM_O, VLCM_O_CHON, buildDkViec, ht, id, khe, q, wt, xt };
