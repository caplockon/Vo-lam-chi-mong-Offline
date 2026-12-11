import { a as getImage, b as getNode } from "./team-window-frame.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { a as m, b as getTransform, i as o, s as buildMwBack } from "../ui-kit/window-placement.js";
function _(image, s, item) {
  image.style.left = s + "px";
  image.style.top = item + "px";
  return image;
}
function h(r) {
  return String(r || "")
    .split(/<br\s*\/?>|\\n|\r?\n/i)
    .map((item) => item.replace(/<[^>]*>/g, ""));
}
function w(text, ...s) {
  let joined = String(text || "");
  s.forEach((item, index) => {
    joined = joined.split("$" + index).join(String(item));
  });
  return joined;
}
function buildText(r, s) {
  let image = getImage("div", "fe-text " + r);
  for (let textContent of s) {
    let image2 = getImage("div", "fe-line");
    image2.textContent = textContent;
    image.append(image2);
  }
  return image;
}
function buildText2(r, textContent, x, item) {
  return _(getImage("div", "fe-text " + r, textContent), x, item);
}
function E(win, image) {
  let record = null;
  image.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.tagName === "BUTTON") {
      return;
    }
    let rect = win.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      win.style.transform = getTransform(m(win));
      win.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      win.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
}
function buildWin(z, A, B, textContent) {
  let win = getImage("div", "fe-win fe-win-" + A + " hidden " + B),
    image = getImage("div", "fe-titlebar"),
    record = {
      win: win,
      body: getImage("div", "fe-body"),
      onOpen: null,
      isOpen: () => !win.classList.contains("hidden"),
      open() {
        if (!record.isOpen()) {
          win.classList.remove("hidden");
          if (record.onOpen) {
            record.onOpen();
          }
        }
        o(win);
      },
      close() {
        win.classList.add("hidden");
      },
      toggle() {
        if (record.isOpen() && !buildMwBack(win)) {
          record.close();
        } else {
          record.open();
        }
      },
    },
    node = getNode("fe-close", "", () => record.close());
  image.append(getImage("span", "fe-title", textContent), node);
  win.append(image, record.body);
  E(win, image);
  z.append(win);
  buildMwCompact(win);
  return record;
}
function C(start) {
  let date = new Date(start),
    x = date.getMinutes() < 10 ? "0" + date.getMinutes() : String(date.getMinutes());
  return date.getDate() + "-" + (date.getMonth() + 1) + "\x20\x20" + date.getHours() + ":" + x;
}
function readRecord(reader) {
  let record = {
    name: reader.str(),
    count: reader.i32(),
    sum: reader.f64(),
    mine: reader.f64(),
    page: reader.u8(),
    pages: reader.u8(),
    rows: [],
  };
  for (let x = reader.u8(); x > 0 && !reader.bad; x--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      online: reader.u8() === 1,
      copper: reader.f64(),
    });
  }
  return record;
}
function readRecord2(reader) {
  return {
    feastId: reader.i32(),
    type: reader.u8(),
    tableId: reader.i32(),
    name: reader.str(),
    gave: reader.u8() === 1,
    sceneId: reader.i32(),
    x: reader.i16(),
    y: reader.i16(),
    dis: reader.i16(),
    left: reader.i32(),
    exp: reader.f64(),
    zhenqi: reader.i32(),
    gifts: reader.i32(),
    minCopper: reader.i32(),
  };
}
function readRecord3(reader) {
  let record = { page: reader.u8(), pages: reader.u8(), rows: [] };
  for (let x = reader.u8(); x > 0 && !reader.bad; x--) {
    record.rows.push({
      id: reader.i32(),
      type: reader.u8(),
      start: reader.f64(),
      state: reader.u8(),
      groom: reader.str(),
      bride: reader.str(),
      channel: reader.u8(),
    });
  }
  return record;
}
export {
  _ as a,
  h as b,
  w as c,
  buildText as d,
  buildText2 as e,
  buildWin as f,
  C as g,
  readRecord as h,
  readRecord2 as i,
  readRecord3 as j,
};
