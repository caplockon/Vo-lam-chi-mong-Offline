function u(rect, offsetWidth, offsetHeight, innerWidth, innerHeight) {
  return {
    x: rect.right + offsetWidth > innerWidth ? rect.left - offsetWidth : rect.right + 10,
    y: rect.bottom + offsetHeight > innerHeight ? rect.top - offsetHeight : rect.bottom + 10,
  };
}
function f(clientX, clientY, offsetWidth, offsetHeight, innerWidth, innerHeight) {
  return {
    x: clientX + offsetWidth > innerWidth ? clientX - offsetWidth : clientX + 10,
    y: clientY + offsetHeight > innerHeight ? clientY - offsetHeight : clientY + 10,
  };
}
function d() {
  return {
    sw: typeof window < "u" && window.innerWidth ? window.innerWidth : 1000000,
    sh: typeof window < "u" && window.innerHeight ? window.innerHeight : 1000000,
  };
}
export { u as a, f as b, d as c };
