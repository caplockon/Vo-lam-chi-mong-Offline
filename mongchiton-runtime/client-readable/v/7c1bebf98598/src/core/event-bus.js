var map = new Map(),
  map2 = new Map(),
  a = {
    on(d, g) {
      let set = map.get(d);
      if (!set) {
        set = new Set();
        map.set(d, set);
      }
      set.add(g);
    },
    off(d, buildVlChoCss) {
      let h = map.get(d);
      if (h) {
        h.delete(buildVlChoCss);
      }
    },
    gate(d, g) {
      if (typeof g == "function") {
        map2.set(d, g);
      } else {
        map2.delete(d);
      }
    },
    emit(d, g) {
      let h = map.get(d);
      if (!h || h.size === 0) {
        return;
      }
      let j = map2.get(d);
      if (j) {
        let k = false;
        try {
          k = j(g) === true;
        } catch (error) {
          i("bus", d, error);
        }
        if (k) {
          return;
        }
      }
      for (let m of h) {
        try {
          m(g);
        } catch (error) {
          i("bus", d, error);
        }
      }
    },
  };
function i(d, g, error) {
  try {
    console.error('[bus] Lỗi listener sự kiện "' + g + "\x22:", error);
  } catch {}
}
export { a };
