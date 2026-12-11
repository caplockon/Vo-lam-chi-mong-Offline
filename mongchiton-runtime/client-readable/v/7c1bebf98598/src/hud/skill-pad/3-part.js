import "./2-emit-notice.js";
var Pn = Object.freeze([Object.freeze([88001, 88002, 88003])]);
function q(id, f) {
  for (let g of Pn) {
    if (g.includes(id)) {
      for (let h = g.length - 1; h >= 0; h--) {
        if (f(g[h])) {
          return g[h];
        }
      }
    }
  }
  return id;
}
function Tn(d, f) {
  let set = new Set();
  return d.map((id) => {
    if (!(id > 0) || !f(id)) {
      return id;
    }
    let i = q(id, f);
    return set.has(i) ? 0 : (set.add(i), i);
  });
}
function jt(skillBar, opt) {
  let list = [];
  for (let index = 0; index < 10; index++) {
    let i = skillBar.bar[index];
    list.push(i && i.known ? i.known.def.id : 0);
  }
  for (let index = 0; index < 10; index++) {
    list.push(opt("padX" + index) | 0);
  }
  return list;
}
var Dt = (skillBar) => (id) => !!skillBar.known(id);
var Gt = (skillBar) =>
  !!(
    skillBar &&
    skillBar.bar &&
    typeof skillBar.known == "function" &&
    typeof skillBar.place == "function"
  );
function se(skillBar, opt, setOpt) {
  if (!Gt(skillBar)) {
    return 0;
  }
  let h = jt(skillBar, opt),
    j = Tn(h, Dt(skillBar)),
    k = 0;
  for (let index = 0; index < 10; index++) {
    if (h[index] > 0 && j[index] === 0) {
      skillBar.clear(index + 1);
      k++;
    }
  }
  for (let index = 0; index < 10; index++) {
    let o = j[index] > 0 && j[index] !== h[index] ? skillBar.known(j[index]) : null;
    if (o && !(o.slot >= 1 && o.slot <= 10)) {
      skillBar.place(j[index], index + 1);
      k++;
    }
  }
  for (let index = 0; index < 10; index++) {
    if (j[10 + index] !== h[10 + index]) {
      setOpt("padX" + index, j[10 + index]);
      k++;
    }
  }
  return k;
}
function fe(skillBar, opt, setOpt, j, id) {
  if (!Gt(skillBar)) {
    return;
  }
  let l = Dt(skillBar),
    m = id > 0 ? q(id, l) : 0,
    w = (id) => m > 0 && id > 0 && l(id) && q(id, l) === m,
    x = jt(skillBar, opt),
    y = id > 0 ? skillBar.known(id) : null;
  for (let index = 0; index < 20; index++) {
    if (!(index === j || !w(x[index]) || (j < 10 && index < 10 && y && y.slot === index + 1))) {
      if (index < 10) {
        skillBar.clear(index + 1);
      } else {
        setOpt("padX" + (index - 10), 0);
      }
    }
  }
  if (j >= 10) {
    setOpt("padX" + (j - 10), id);
  } else {
    if (id > 0) {
      skillBar.place(id, j + 1);
    } else {
      skillBar.clear(j + 1);
    }
  }
}
function ue(d) {
  let set = new Set(d.map((item) => item.def.id));
  return d.filter((item) => q(item.def.id, (g) => set.has(g)) === item.def.id);
}
export { fe, se, ue };
