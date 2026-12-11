import "./7-feed-panel.js";
import { mountDialogs } from "./2-mount-dialogs.js";
import { rideAttrWindow } from "./3-ride-attr-window.js";
import { aohoaWindow, buildFrame2, superPanel } from "./4-aohoa-window.js";
import { rideWindow } from "./6-ride-window.js";
import { danPanels, feedPanel } from "./7-feed-panel.js";
function buildXemAn(b1, b2) {
  let b3 = b2.view("mount");
  if (!b3 || !b3.m) {
    return false;
  }
  let { ride } = b3.m,
    tabs = b2.win.tabs;
  b3.m.datDong(() => tabs.select(null));
  ride.win.tieuDe((tabs.items.get("mount").button.textContent || "").trim() || "Thú cưỡi");
  let root = b2.win.root,
    buildXemAn = () => {
      let b8 = b2.win.visible && !!tabs.active && tabs.active.key === "mount";
      root.classList.toggle("mtc-xem-an", b8);
      if (b8 && !ride.visible) {
        ride.win.hien();
      } else {
        if (!b8 && ride.visible) {
          ride.win.an();
        }
      }
    };
  new MutationObserver(buildXemAn).observe(root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildXemAn();
  return true;
}
function emitMountMLop(b1) {
  b1.addStyle("css/m/thu-cuoi.css");
  b1.bus.on("mount:m-nop", (payload) => {
    if (payload) {
      buildFrame2(payload.list || [], payload.onSubmit, payload.onInfo);
    }
  });
  b1.bus.emit("mount:m-lop", {
    RideWindow: rideWindow,
    FeedPanel: feedPanel,
    MountDialogs: mountDialogs,
    RideAttrWindow: rideAttrWindow,
    DanPanels: danPanels,
    AohoaWindow: aohoaWindow,
    SuperPanel: superPanel,
  });
}
export { buildXemAn, emitMountMLop };
