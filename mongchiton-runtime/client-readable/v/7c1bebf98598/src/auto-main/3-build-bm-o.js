import "./2-build-dk-dong.js";
import { f as j } from "../core/api-client.js";
import { m as s, o as id } from "../core/environment.js";
import { VALUE_62, Zt, h2, hopTick } from "./1-build-hidden.js";
import { Me, Mn } from "./2-build-dk-dong.js";
function buildBmO(A) {
  let record = null,
    record2 = { maintenance: "bảo trì", full: "đầy", down: "đang tắt", soon: "sắp mở" };
  function dong() {
    let M = record;
    if (M) {
      record = null;
      M.pw = "";
      M.lop.remove();
      window.removeEventListener("keydown", M.esc, true);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", M.vv);
      }
      if (M.dn && M.dn.moi && !M.daLuu) {
        M.dn.pa.logout(M.dn.session);
        if (M.dn.token) {
          M.dn.pa.forget(M.dn.token);
        }
      }
    }
  }
  function buildBmO(body, textContent, type, name) {
    let body2 = h2("label", "ab-bm-o", body);
    h2("span", "ab-bm-nhan", body2, textContent);
    let bmNhapElement = h2("input", "ab-bm-nhap", body2);
    bmNhapElement.type = type;
    bmNhapElement.name = name;
    return bmNhapElement;
  }
  function buildBmO2(body, textContent) {
    let body2 = h2("label", "ab-bm-o", body);
    h2("span", "ab-bm-nhan", body2, textContent);
    return h2("select", "ab-bm-chon", body2);
  }
  function J(body, id, ten, Q) {
    let S = h2("option", "", body, ten);
    S.value = String(id);
    S.disabled = !!Q;
  }
  function buildBm(N) {
    dong();
    let khe = A.cells.has(N) ? N : 0;
    if (!khe) {
      let cell = [...A.cells.values()]
        .sort((left, right) => left.khe - right.khe)
        .find((cell) => !cell.luu.taiKhoan && !cell.st.taiKhoan && !A.maCuaO(cell.khe));
      khe = cell ? cell.khe : Zt([...A.cells.values()]);
    }
    let cell = A.cells.get(khe) || null,
      a1 = khe ? A.maCuaO(khe) : null,
      taiKhoan = (cell && (cell.st.taiKhoan || cell.luu.taiKhoan || (a1 && a1.account))) || "",
      lop = h2("div", "ab-bm", document.body),
      body = h2("form", "ab-bm-hop", lop);
    body.noValidate = true;
    body.setAttribute("role", "dialog");
    body.setAttribute("aria-modal", "true");
    body.setAttribute("aria-labelledby", "ab-bm-tieu-de");
    h2(
      "h2",
      "ab-bm-tieu-de",
      body,
      (taiKhoan ? "Sửa tài khoản" : "Thêm tài khoản") + (khe ? " (ô " + khe + ")" : ""),
    ).id = "ab-bm-tieu-de";
    let record3 = {
      lop: lop,
      k: khe,
      dn: null,
      daLuu: false,
      dang: false,
      esc: null,
      vv: null,
      pw: "",
    };
    record = record3;
    let body2 = h2("div", "ab-bm-buoc", body),
      body3 = h2("div", "ab-bm-buoc", body),
      body4 = h2("div", "ab-bm-buoc ab-hidden", body),
      bmLoiElement = h2("p", "ab-bm-loi", body);
    bmLoiElement.setAttribute("role", "alert");
    let body5 = h2("div", "ab-bm-nut", body),
      btnElement = h2("button", "ab-btn ab-btn-main ab-bm-gui", body5, "Đăng nhập");
    btnElement.type = "submit";
    let btnElement2 = h2("button", "ab-btn ab-bm-huy", body5, "Huỷ");
    btnElement2.type = "button";
    btnElement2.addEventListener("click", dong);
    record3.esc = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dong();
      }
    };
    window.addEventListener("keydown", record3.esc, true);
    record3.vv = () => {
      let visualViewport = window.visualViewport;
      lop.style.top = visualViewport.offsetTop + "px";
      lop.style.height = visualViewport.height + "px";
      let activeElement = document.activeElement;
      if (activeElement && body.contains(activeElement) && activeElement.scrollIntoView) {
        activeElement.scrollIntoView({ block: "center" });
      }
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", record3.vv);
      record3.vv();
    }
    body.addEventListener("focusin", (event) => {
      let target = event.target;
      setTimeout(() => {
        if (record === record3 && document.activeElement === target && target.scrollIntoView) {
          target.scrollIntoView({ block: "center" });
        }
      }, 300);
    });
    if (!khe) {
      body2.remove();
      body3.remove();
      bmLoiElement.textContent =
        "Bàn đa tab tối đa " +
        VALUE_62 +
        ' ô. Bấm "Sửa" ở một dòng để đổi tài khoản của ô đó, hoặc quên bớt một ô.';
      btnElement.remove();
      btnElement2.textContent = "Đóng";
      return;
    }
    if (taiKhoan) {
      let btnElement = h2("button", "ab-btn ab-bm-quen", body5, "Quên ô này");
      btnElement.type = "button";
      btnElement.addEventListener("click", () => {
        dong();
        A.quen(khe);
      });
    }
    if (!taiKhoan && A.moTrong && !A.dt()) {
      let btnElement = h2(
        "button",
        "ab-btn ab-bm-trong",
        body5,
        cell ? "Đăng nhập trong ô " + khe : "Mở ô trống",
      );
      btnElement.type = "button";
      btnElement.addEventListener("click", () => {
        dong();
        A.moTrong(cell ? khe : 0);
      });
    }
    let bmO = buildBmO(body2, "Tên gợi nhớ (không bắt buộc)", "text", "goi");
    bmO.maxLength = 32;
    bmO.autocomplete = "off";
    bmO.value = (cell && cell.luu.goi) || "";
    let bmO2 = buildBmO(body3, "Tài khoản", "text", "username");
    bmO2.maxLength = 64;
    bmO2.autocomplete = "username";
    bmO2.spellcheck = false;
    bmO2.setAttribute("autocapitalize", "none");
    bmO2.setAttribute("autocorrect", "off");
    bmO2.value = taiKhoan;
    let bmO3 = buildBmO(body3, "Mật khẩu", "password", "password");
    bmO3.maxLength = 128;
    bmO3.autocomplete = "current-password";
    let ai = () => !!a1 && a1.account.toLowerCase() === bmO2.value.trim().toLowerCase(),
      aj = () => {
        bmO3.placeholder = ai() ? "Để trống: dùng đăng nhập đã lưu của ô" : "";
      };
    bmO2.addEventListener("input", aj);
    aj();
    let ak = hopTick(
      body3,
      "Ghi nhớ trên máy này: lưu cả tài khoản lẫn mật khẩu (mã hoá), tự đăng nhập mãi",
      !(cell && cell.luu.taiKhoan && cell.luu.nhoMk === false && a1),
      () => {},
    );
    ak.nut.classList.add("ab-bm-nho");
    h2(
      "p",
      "ab-bm-goi-y",
      body3,
      "Mở bàn là vào game, không hỏi lại. Mật khẩu nằm trên máy này (mã hoá), chỉ bật ở máy của riêng bạn.",
    );
    let bmDaDnElement = h2("p", "ab-bm-da-dn", body4),
      body6 = buildBmO2(body4, "Máy chủ"),
      body7 = buildBmO2(body4, "Kênh"),
      body8 = buildBmO2(body4, "Nhân vật"),
      aq = hopTick(
        body4,
        "Kênh đầy / tạm đóng thì vào kênh khác",
        !!(cell && cell.luu.kenhKhac === true),
        () => {},
      ),
      body9 = h2("div", "ab-bm-viec", body4);
    h2("span", "ab-bm-nhan", body9, "Việc tự làm (làm lần lượt sau khi vào game)");
    let map = new Map();
    for (let aB of s) {
      map.set(
        aB.ma,
        hopTick(body9, aB.ten, ((cell && cell.luu.viec) || []).includes(aB.ma), () => {}),
      );
    }
    let at = () =>
        !!taiKhoan && !!record3.dn && taiKhoan.toLowerCase() !== record3.dn.acc.toLowerCase(),
      au = () => {
        if (!cell || at()) {
          return 0;
        }
        if (cell.luu.sv) {
          return cell.luu.sv;
        }
        let mayChu = cell.st.mayChu || cell.luu.mayChu || 0,
          server =
            record3.dn &&
            (record3.dn.servers.find((server) => server.id === mayChu) ||
              record3.dn.servers.find((server) => server.no === mayChu));
        return server ? server.id : mayChu;
      };
    function av() {
      let server = record3.dn.servers.find((server) => String(server.id) === body6.value) || null,
        flag = !!(cell && server && au() === server.id);
      body7.textContent = "";
      J(body7, id, "Tự chọn kênh ít người");
      J(body7, 0, "Theo lần chơi trước");
      let dsKenh =
        flag && (cell.luu.dsKenh || []).length
          ? cell.luu.dsKenh
          : Array.from(
              { length: Math.min(20, Math.max(0, Number(server && server.channels) | 0)) },
              (aI, aJ) => ({ id: aJ + 1, ten: "Kênh " + (aJ + 1) }),
            );
      for (let aI of dsKenh) {
        J(body7, aI.id, aI.ten || "Kênh " + aI.id);
      }
      let id2 = cell ? cell.luu.kenh | 0 : id;
      body7.value =
        flag && (id2 <= 0 || dsKenh.some((item) => item.id === id2)) ? String(id2) : String(id);
      body8.textContent = "";
      let roles = server && Array.isArray(server.roles) ? server.roles : [];
      J(
        body8,
        "",
        roles.length
          ? "Theo lần chơi trước (hoặc nhân vật đầu)"
          : "Chưa có nhân vật: vào xem để tạo",
      );
      for (let role of roles) {
        J(body8, role.name, role.name + (role.level ? " (cấp " + role.level + ")" : ""));
      }
      let nvTen =
        (flag &&
          (cell.luu.nvTen ||
            ((cell.luu.dsNv || []).find((item) => item.id === cell.luu.nv) || {}).ten)) ||
        "";
      body8.value = roles.some((role) => role.name === nvTen) ? nvTen : "";
    }
    body6.addEventListener("change", av);
    async function buildHidden() {
      let text = bmO2.value.trim(),
        aD = bmO3.value,
        aE = !aD && ai();
      if (!text) {
        bmLoiElement.textContent = "Nhập tài khoản.";
        bmO2.focus();
        return;
      }
      if (!aD && !aE) {
        bmLoiElement.textContent = "Nhập mật khẩu.";
        bmO3.focus();
        return;
      }
      record3.dang = true;
      btnElement.disabled = true;
      btnElement.textContent = "Đang đăng nhập…";
      try {
        let aF = j(await A.apiGoc(), khe),
          aG = aE ? await aF.loginSaved(a1.account, a1.token) : await aF.login(text, aD, true);
        bmO3.value = "";
        record3.pw = aG && aG.ok && !aE ? aD : "";
        if (record !== record3) {
          record3.pw = "";
          if (aG && aG.ok && !aE) {
            aF.logout(aG.session);
          }
          return;
        }
        if (!aG || !aG.ok) {
          bmLoiElement.textContent = (aG && aG.error) || "Đăng nhập không được, thử lại.";
          (aE ? bmO2 : bmO3).focus();
          return;
        }
        let remember = aG.remember || {};
        record3.dn = {
          pa: aF,
          moi: !aE,
          acc: (aG.account && aG.account.name) || text,
          session: aG.session,
          keep: aG.keep === true,
          token: aE
            ? a1.token
            : typeof remember.token == "string" && /^[0-9a-f]{64}$/.test(remember.token)
              ? remember.token
              : "",
          expires: aE ? a1.expires : Number(remember.expires) || 0,
          servers: [],
        };
        let aI = await aF.servers(aG.session);
        if (record !== record3) {
          return;
        }
        record3.dn.servers = aI && aI.ok && Array.isArray(aI.servers) ? aI.servers : [];
        bmDaDnElement.textContent = "Đã đăng nhập: " + record3.dn.acc;
        body6.textContent = "";
        if (!record3.dn.servers.length) {
          J(body6, 0, "Máy chủ chơi lần trước");
          bmLoiElement.textContent =
            (aI && aI.error) || "Chưa lấy được danh sách máy chủ: ô sẽ vào máy chủ chơi lần trước.";
        }
        for (let server of record3.dn.servers) {
          let aM = server.state && server.state !== "open";
          J(
            body6,
            server.id,
            ((server.label || "S" + server.no) + "\x20" + (server.name || "")).trim() +
              (aM ? "\x20(" + (record2[server.state] || "đóng") + ")" : ""),
            aM,
          );
        }
        let servers = record3.dn.servers.filter(
            (server) => !server.state || server.state === "open",
          ),
          server =
            servers.find((server) => server.id === au()) ||
            servers.find((server) => server.id === (Number(aI && aI.last) | 0)) ||
            servers[0];
        if (server) {
          body6.value = String(server.id);
        }
        av();
        body3.classList.add("ab-hidden");
        body4.classList.remove("ab-hidden");
        if (!A.dt()) {
          body6.focus();
        }
      } catch {
        bmLoiElement.textContent = "Không kết nối được máy đăng nhập, thử lại.";
      } finally {
        record3.dang = false;
        btnElement.disabled = false;
        btnElement.textContent = record3.dn ? "Lưu và vào game" : "Đăng nhập";
      }
    }
    function buildGame() {
      let aC = record3.dn,
        aD = Number(body6.value) | 0,
        aE = at(),
        aF = au();
      if (aE) {
        A.xoaKhoaO(khe);
      } else {
        if (aC.moi && a1 && a1.token !== aC.token) {
          aC.pa.forget(a1.token);
        }
      }
      let aG = Mn(A.ls, khe, aC),
        aH = !aE && !!aD && aD === aF;
      if (aD && !aH) {
        aG.removeItem("vlcm_last_play");
        aG.removeItem("vlcm_last_game_server");
      }
      let aI = body8.value,
        aJ = aI && aH ? ((cell.luu.dsNv || []).find((item) => item.ten === aI) || {}).id | 0 : 0,
        record = {
          goi: bmO.value.trim().slice(0, 32),
          taiKhoan: aC.acc,
          mayChu: aD || aF,
          sv: aD,
          kenh: Number(body7.value) | 0,
          kenhKhac: aq.checked,
          nvTen: aI,
          nv: aJ,
          viec: s.map((item) => item.ma).filter((item) => map.get(item).checked),
        };
      record.dnLoi = "";
      if (!ak.checked || aE) {
        A.khoMk.xoa(khe);
        record.nhoMk = false;
      }
      if (ak.checked && record3.pw) {
        let aL = record3.pw;
        record3.pw = "";
        record.nhoMk = A.khoMk.coDuoc;
        A.khoMk.ghi(khe, aC.acc, aL).then((result) => {
          let cell = A.cells.get(khe);
          if (!result && cell) {
            cell.luu.nhoMk = false;
            A.xong();
          }
        });
      }
      record3.daLuu = true;
      dong();
      if (!cell) {
        A.moO({ khe: khe, ten: aI, bat: true, ...record }, true);
      } else {
        let aM =
          aE || !aH || !cell.frame || cell.st.man !== "trong-game" || Me(cell.luu, record, cell.st);
        Object.assign(cell.luu, record, { bat: true });
        if (!aH) {
          cell.luu.dsKenh = [];
          cell.luu.dsNv = [];
        }
        if (aI || !aH) {
          cell.luu.ten = aI;
        }
        if (aM) {
          if (cell.frame) {
            cell.frame.remove();
            cell.frame = null;
          }
          cell.st = {};
          A.xepHang(cell);
        }
      }
      A.xong();
    }
    body.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!(record3.dang || record !== record3)) {
        bmLoiElement.textContent = "";
        if (record3.dn) {
          buildGame();
        } else {
          buildHidden();
        }
      }
    });
    if (!A.dt()) {
      (taiKhoan ? bmO3 : bmO2).focus();
    }
  }
  return { mo: buildBm, dong: dong };
}
var VLCM_BAN_DA_TAB2 = "vlcm-ban-da-tab";
var KHOA = "khoa";
var en = (khe) => "mk@o" + khe;
function ga() {
  if (typeof indexedDB > "u") {
    return null;
  }
  let A = null,
    C = () => {
      A =
        A ||
        new Promise((resolve, reject) => {
          let H = indexedDB.open(VLCM_BAN_DA_TAB2, 1);
          H.onupgradeneeded = () => H.result.createObjectStore("kho");
          H.onsuccess = () => resolve(H.result);
          H.onerror = () => reject(H.error);
        });
      return A;
    },
    D = (E, G) =>
      C().then(
        (result) =>
          new Promise((resolve, reject) => {
            let M = result.transaction("kho", E),
              N = G(M.objectStore("kho"));
            M.oncomplete = () => resolve(N.result);
            M.onerror = () => reject(M.error);
            M.onabort = () => reject(M.error);
          }),
      );
  return {
    get: (E) => D("readonly", (G) => G.get(E)),
    put: (E, G) => D("readwrite", (H) => H.put(G, E)),
    del: (E) => D("readwrite", (G) => G.delete(E)),
  };
}
async function ba(subtle, C, D) {
  let randomValues = globalThis.crypto.getRandomValues(new Uint8Array(12)),
    bytes = new Uint8Array(
      await subtle.encrypt({ name: "AES-GCM", iv: randomValues }, C, new TextEncoder().encode(D)),
    );
  return { iv: randomValues, ct: bytes };
}
async function ka(subtle, C, D) {
  return new TextDecoder().decode(await subtle.decrypt({ name: "AES-GCM", iv: D.iv }, C, D.ct));
}
function _e(A = ga()) {
  let subtle = globalThis.crypto && globalThis.crypto.subtle,
    coDuoc = !!(A && subtle),
    E = null,
    G = () => {
      if (!E) {
        E = (async () => {
          let H = await A.get(KHOA);
          if (!H) {
            H = await subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
              "encrypt",
              "decrypt",
            ]);
            await A.put(KHOA, H);
          }
          return H;
        })();
        E.catch(() => {
          E = null;
        });
      }
      return E;
    };
  return {
    coDuoc: coDuoc,
    async ghi(khe, acc, K) {
      if (!coDuoc || !acc || !K) {
        return false;
      }
      try {
        let { iv: M, ct: N } = await ba(subtle, await G(), K);
        await A.put(en(khe), { acc: String(acc), iv: M, ct: N, luc: Date.now() });
        return true;
      } catch {
        return false;
      }
    },
    async doc(khe) {
      if (!coDuoc) {
        return null;
      }
      try {
        let J = await A.get(en(khe));
        return !J || !J.ct ? null : { acc: J.acc, pw: await ka(subtle, await G(), J) };
      } catch {
        return null;
      }
    },
    async co(khe) {
      if (!coDuoc) {
        return false;
      }
      try {
        return !!(await A.get(en(khe)));
      } catch {
        return false;
      }
    },
    async xoa(khe) {
      if (coDuoc) {
        try {
          await A.del(en(khe));
        } catch {}
      }
    },
  };
}
export { _e, buildBmO };
