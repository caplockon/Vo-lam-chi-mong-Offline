import { c } from "./swf-frame-reader.js";
async function R(statuse, part) {
  if (
    !statuse ||
    !statuse.jpeg ||
    !part ||
    !(part.w > 0) ||
    !(part.h > 0) ||
    typeof createImageBitmap != "function" ||
    typeof document > "u"
  ) {
    return "";
  }
  let z = c(statuse.jpeg);
  if (
    !z ||
    part.sx < 0 ||
    part.sy < 0 ||
    part.sx + part.w > z.width ||
    part.sy + part.h > z.height
  ) {
    return "";
  }
  let { sx: A, sy: C, w, h } = part,
    imageBitmap = await createImageBitmap(
      new Blob([statuse.jpeg], { type: "image/jpeg" }),
      A,
      C,
      w,
      h,
      { premultiplyAlpha: "none", colorSpaceConversion: "none" },
    ),
    canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  let context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    imageBitmap.close();
    return "";
  }
  context.drawImage(imageBitmap, 0, 0);
  imageBitmap.close();
  let imageData = context.getImageData(0, 0, w, h),
    data = imageData.data,
    alpha = statuse.alpha;
  if (alpha && alpha.length > 0) {
    let width = z.width;
    for (let index = 0; index < h; index++) {
      let P = (C + index) * width + A;
      for (let index2 = 0; index2 < w; index2++) {
        let S = P + index2;
        if (S >= alpha.length) {
          continue;
        }
        let T = alpha[S],
          U = (index * w + index2) << 2;
        if (T === 0) {
          data[U] = 0;
          data[U + 1] = 0;
          data[U + 2] = 0;
          data[U + 3] = 0;
          continue;
        }
        if (T < 255) {
          let V = T >> 1;
          for (let index = 0; index < 3; index++) {
            let X = ((data[U + index] * 255 + V) / T) | 0;
            data[U + index] = X > 255 ? 255 : X;
          }
        }
        data[U + 3] = T;
      }
    }
  }
  context.putImageData(imageData, 0, 0);
  let promise = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  canvas.width = 0;
  canvas.height = 0;
  return promise ? URL.createObjectURL(promise) : "";
}
export { R as a };
