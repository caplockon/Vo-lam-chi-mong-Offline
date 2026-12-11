import "./4-build-card.js";
import { buildLogin3, buildToast, vlcmWl } from "./4-build-card.js";
buildLogin3()
  .catch((error) => {
    console.error("[portal] lỗi khởi động:", error);
    let textContent = "Không mở được trang chọn máy chủ, hãy tải lại trang.";
    if (!vlcmWl.loi(textContent)) {
      buildToast(textContent, "error", 0);
    }
  })
  .finally(() => vlcmWl.xong());
