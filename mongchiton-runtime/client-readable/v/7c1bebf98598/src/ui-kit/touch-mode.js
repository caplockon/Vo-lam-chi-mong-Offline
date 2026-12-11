function buildTouch() {
  let documentElement = typeof document < "u" && document.documentElement;
  return !!documentElement && documentElement.classList.contains("vl-touch");
}
export { buildTouch as a };
