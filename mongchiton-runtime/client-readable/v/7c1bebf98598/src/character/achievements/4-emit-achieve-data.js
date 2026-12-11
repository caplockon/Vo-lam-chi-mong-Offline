import "./3-search-view.js";
import { m as t } from "../../ui-kit/art-loader.js";
import { oe, ot } from "./3-search-view.js";
function emitAchieveData(O, store, emitNotice) {
  let { bus } = O;
  oe.store = store;
  let emitAchieveData = (what, data) => bus.emit("achieve:data", { what: what, data: data }),
    ids = [],
    a2 = (achieve) => {
      if (achieve.title) {
        emitNotice(ot(achieve));
        emitAchieveData("toast", achieve);
      }
    };
  store.onCatalog = () => {
    for (let a3 of ids.splice(0)) {
      let achieve = store.achieves.get(a3);
      if (achieve) {
        a2(achieve);
      }
    }
    emitAchieveData("catalog");
  };
  store.onInfo = () => emitAchieveData("info");
  store.onDone = (a3) => {
    let achieve = store.achieves.get(a3.id);
    if (!t.on) {
      if (achieve) {
        a2(achieve);
      } else {
        ids.push(a3.id);
        store.askCatalog();
      }
    }
    emitAchieveData("info");
  };
  store.onClaim = () => emitAchieveData("info");
  store.onSelfHead = () => emitAchieveData("head");
  store.onTitles = () => emitAchieveData("titles");
  store.onSearch = (data) => emitAchieveData("search", data);
  store.onCompare = (data) => emitAchieveData("compare", data);
  O.onKey("KeyD", () => bus.emit("achieve:open"));
  bus.on("self:info", ({ id }) => {
    ids.length = 0;
    store.reset();
    store.selfId = id;
    emitAchieveData("reset");
  });
  bus.on("net:state", ({ state }) => {
    if (state === "closed") {
      store.reset();
      emitAchieveData("reset");
    }
  });
}
export { emitAchieveData };
