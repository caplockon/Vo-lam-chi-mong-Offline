var values = [0, 1],
  values2 = Object.freeze([60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120]),
  def = 85,
  VALUE_10 = 10,
  VALUE_24 = 24,
  VALUE_16 = 16,
  max = 999999,
  max2 = 999999999;
function f(g, j) {
  return Array.isArray(g.values)
    ? g.values.includes(j)
    : Number.isInteger(j) && j >= g.min && j <= g.max;
}
var m = [
    { name: "hidePlayers", key: 0, def: 0, values: values },
    { name: "hideNames", key: 1, def: 0, values: values },
    { name: "noShake", key: 2, def: 1, values: values },
    { name: "noHeart", key: 3, def: 0, values: values },
    { name: "hideTaskTrack", key: 4, def: 0, values: values },
    { name: "hideTeamInfo", key: 5, def: 0, values: values },
    { name: "refuseWhisper", key: 8, def: 0, values: values },
    { name: "refuseFriend", key: 9, def: 0, values: values },
    { name: "refuseTrade", key: 10, def: 0, values: values },
    { name: "refuseGuild", key: 11, def: 0, values: values },
    { name: "refuseTeam", key: 12, def: 0, values: values },
    { name: "hideMonsterNames", key: 100, def: 0, values: values },
    { name: "fpsCap", key: 101, def: 0, values: [0, 30, 60] },
    { name: "renderScale", key: 102, def: 200, values: [75, 100, 150, 200] },
    { name: "effects", key: 103, def: 2, values: [0, 1, 2] },
    { name: "guideOff", key: 104, def: 0, values: values },
    { name: "padMove", key: 110, def: 0, values: values },
    { name: "padStick", key: 111, def: 0, values: values },
    {
      name: "padJump",
      key: 112,
      def: 14,
      values: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    },
    { name: "padHold", key: 113, def: 1, values: values },
    { name: "padHand", key: 114, def: 0, values: values },
    { name: "padPreset", key: 116, def: 0, values: [0, 1, 2] },
    { name: "padPkAfk", key: 117, def: 0, values: [0, 1, 2] },
    { name: "padPkPath", key: 118, def: 1, values: [0, 1, 2] },
    { name: "padPkLock", key: 119, def: 1, values: values },
    { name: "mobText", key: 120, def: 100, values: [100, 115, 130, 150] },
    { name: "mobFocus", key: 121, def: 0, values: values },
    { name: "mobAutoHide", key: 122, def: 1, values: values },
    { name: "mobHideTask", key: 123, def: 0, values: values },
    { name: "mobHideEvents", key: 124, def: 1, values: values },
    { name: "mobHideChat", key: 125, def: 0, values: values },
    { name: "mobHideMap", key: 126, def: 0, values: values },
    { name: "mobHideInfo", key: 127, def: 0, values: values },
    { name: "mobHideTeam", key: 128, def: 0, values: values },
    { name: "padPage", key: 130, def: 0, values: [0, 1, 2, 3] },
    ...Array.from({ length: VALUE_10 }, (g, j) => ({
      name: "padX" + j,
      key: 131 + j,
      def: 0,
      min: 0,
      max: max,
    })),
    { name: "padPot0", key: 141, def: 0, min: 0, max: max2 },
    { name: "padPot1", key: 142, def: 0, min: 0, max: max2 },
    { name: "voiceAuto", key: 143, def: 0, values: values },
    { name: "mobWake", key: 144, def: 1, values: values },
    ...Array.from({ length: VALUE_24 }, (g, j) => ({
      name: "padC" + j,
      key: 150 + j,
      def: 0,
      min: 0,
      max: max,
    })),
    { name: "padChain", key: 174, def: 0, values: [0, 1, 2, 3] },
    { name: "padChainBasic", key: 175, def: 1, values: values },
    { name: "mobZoom", key: 176, def: def, values: values2 },
    ...Array.from({ length: VALUE_16 }, (g, j) => ({
      name: "padCE" + j,
      key: 177 + j,
      def: 0,
      min: 0,
      max: max,
    })),
    ...Array.from({ length: 4 }, (g, j) => ({
      name: "padCG" + j,
      key: 193 + j,
      def: 0,
      min: 0,
      max: 999,
    })),
    ...Array.from({ length: 4 }, (g, j) => ({
      name: "padCU" + j,
      key: 197 + j,
      def: 4,
      min: 0,
      max: 10,
    })),
    { name: "padCP", key: 201, def: 3, min: 3, max: 4 },
  ],
  SettingsStore = class {
    constructor(g = {}) {
      this.onChange = g.onChange || (() => {});
      this.send = g.send || (() => {});
      this.byName = new Map(m.map((item) => [item.name, item]));
      this.byKey = new Map(m.map((item) => [item.key, item]));
      this.values = new Map(m.map((item) => [item.name, item.def]));
    }
    get(g) {
      return this.values.get(g);
    }
    on(g) {
      return (this.values.get(g) || 0) !== 0;
    }
    all() {
      return Object.fromEntries(this.values);
    }
    set(g, j) {
      let q = this.byName.get(g);
      return !q || q.locked || !f(q, j)
        ? false
        : (this.values.get(g) !== j && (this.values.set(g, j), this.onChange(g, j)),
          this.send(q.key, j),
          true);
    }
    toggle(g) {
      let j = this.on(g) ? 0 : 1;
      this.set(g, j);
      return this.on(g);
    }
    applyServer(key, j) {
      let q = this.byKey.get(key);
      return !q || !f(q, j)
        ? false
        : (this.values.get(q.name) !== j && (this.values.set(q.name, j), this.onChange(q.name, j)),
          true);
    }
    reset() {
      for (let g of m) {
        if (this.values.get(g.name) !== g.def) {
          this.values.set(g.name, g.def);
          this.onChange(g.name, g.def);
        }
      }
    }
  },
  VLCM_DUNG_CAN_NHAY = "vlcm_dung_can_nhay";
function p() {
  try {
    return window.localStorage.getItem(VLCM_DUNG_CAN_NHAY) !== "0";
  } catch {
    return true;
  }
}
function c(g) {
  try {
    window.localStorage.setItem(VLCM_DUNG_CAN_NHAY, g ? "1" : "0");
  } catch {}
}
export { values2 as a, def as b, SettingsStore as c, p as d, c as e };
