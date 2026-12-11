var n = [],
  t = null;
function s(d) {
  let index = n.findIndex((item) => item.key === d.key);
  if (index >= 0) {
    n[index] = d;
  } else {
    n.push(d);
  }
  n.sort((left, right) => left.page - right.page);
  if (t) {
    t.added();
  }
}
function f() {
  return n;
}
function k(key, roleId, record) {
  if (t) {
    t.deliver(key, roleId, record);
  }
}
function a(d) {
  t = d;
}
export { s as a, f as b, k as c, a as d };
