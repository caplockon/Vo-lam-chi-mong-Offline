function buildSelected(image) {
  image.addEventListener("click", () => {
    for (let d of image.parentNode ? image.parentNode.children : []) {
      d.classList.toggle("is-selected", d === image);
    }
  });
  return image;
}
function buildListRow(image) {
  image.classList.add("vl-list-row");
  return buildSelected(image);
}
export { buildSelected as a, buildListRow as b };
