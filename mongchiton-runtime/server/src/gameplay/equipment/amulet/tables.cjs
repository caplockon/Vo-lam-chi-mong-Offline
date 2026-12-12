// Hộ Thân Phù and Xá Lợi tables, packet ids and catalog rows.

const data = require('../../../../../resolved-data/client-data/amulet.json');
const rules = require('../../../../data/equipment/amulet-rules.json');

// amulets (grade 1-5) + special (grade 6-8) are the eight Hộ Thân Phù grades; relics the ten Xá Lợi.
const AMULETS = [...(data.amulets || []), ...(data.special || [])]
  .slice()
  .sort((left, right) => left.grade - right.grade);
const RELICS = (data.relics || []).slice().sort((left, right) => left.grade - right.grade);
const SKILLS = data.skills || [];
const AMULET_IDS = new Map(AMULETS.map((amulet) => [amulet.id, amulet.grade]));
const RELIC_IDS = new Map(RELICS.map((relic) => [relic.id, relic.grade]));
const AMULET_BY_GRADE = new Map(AMULETS.map((amulet) => [amulet.grade, amulet.id]));
const RELIC_BY_GRADE = new Map(RELICS.map((relic) => [relic.grade, relic.id]));
const MAX_GRADE = AMULETS.length ? AMULETS[AMULETS.length - 1].grade : 8; // 8
const LUCK_PCT = data.luckStonePercent || 3;
const LUCK_MAX = Math.min(9, data.luckStoneMax || 9);
const THANLONG_APPEND = data.thanLongAppend || 15;
const THANLONG_LEGEND = data.thanLongLegendAppend || 20;
// Ghép (refine kind 1) makes only the `amulets` grades; the client's frame (main/065-inlay-view.js
// `ald`) accepts nothing else. Its top one, Thánh Long Phù, goes on only through Thần Long (kind 4),
// which turns it into the first `special` grade, Thần Long Phù. The client tooltip adds
// thanLongLegendAppend for Truyền Thuyết - Thần Long Phù alone, by this id.
const GHEP_IDS = new Map((data.amulets || []).map((amulet) => [amulet.id, amulet.grade]));
const THANH_LONG_PHU = [...GHEP_IDS].sort((left, right) => right[1] - left[1])[0]?.[0]; // 113501
const THAN_LONG_IDS = new Set((data.special || []).map((amulet) => amulet.id));
const THAN_LONG_PHU = (data.special || []).slice().sort((l, r) => l.grade - r.grade)[0]?.id; // 113601
const LEGEND_THAN_LONG = 113701; // Truyền Thuyết - Thần Long Phù
// The Hộ Thân Phù that take gems instead of Xá Lợi: the client's tooltip lists gems for these ids
// alone (main/065-inlay-view.js NUMBERS24).
const GEM_AMULETS = new Set([113601, 113701]);
const MAT = rules.materials;

// Client opcodes. C = client -> server, S = server -> client.
const C_REQ = 1090; // 0x442, u8 op + body
const S_INLAY = 1091; // 0x443 (reader n)
const S_QUERY = 1092; // 0x444 (reader _)
const S_RESULT = 1093; // 0x445 (reader s)
const S_PROGRESS = 1094; // 0x446 (reader c)

// op discriminators on C_REQ, and the `kind` byte of ops 4/5.
const OPERATION = { QUERY: 1, EMBED: 2, REMOVE: 3, PLACE: 4, PERFORM: 5 };
const KIND = { AMULET: 1, RELIC: 2, RESET: 3, THANLONG: 4 };
// Local: a short progress animation so the client's bar has something to show before the result.
const PROGRESS_MS = 300;

// The item definitions the catalog lacks. The ids and grades are real (amulet.json); the client
// capture shipped no name string for them (item-assets.json has only grade/position/kind), so the
// name is built from the grade and the table's own terms "Hộ Thân Phù" / "Xá Lợi Tử" and marked
// local, the same convention the other local defs use. inventory.cjs splices these into its catalog.
const items = [
  // Icons the client capture ships no string for: a "Phù" talisman small/big icon (2245/2271, as
  // Tinh Phù) for the amulet, the Tụ Linh Châu bead (3932/3954) for the Xá Lợi; both files present.
  ...AMULETS.map((amulet) => ({
    id: amulet.id,
    name: `Hộ Thân Phù cấp ${amulet.grade} (local)`,
    kind: 2,
    position: 13,
    stack: 1,
    grade: amulet.grade,
    limitGrade: 0,
    icon: 2245,
    iconBig: 2271,
    flags: 0,
  })),
  ...RELICS.map((relic) => ({
    id: relic.id,
    name: `Xá Lợi Tử cấp ${relic.grade} (local)`,
    kind: 23,
    position: 0,
    stack: 1,
    grade: relic.grade,
    limitGrade: 0,
    icon: 3932,
    iconBig: 3954,
    flags: 0,
  })),
];

module.exports = {
  rules,
  AMULETS,
  RELICS,
  SKILLS,
  AMULET_IDS,
  RELIC_IDS,
  AMULET_BY_GRADE,
  RELIC_BY_GRADE,
  MAX_GRADE,
  LUCK_PCT,
  LUCK_MAX,
  THANLONG_APPEND,
  THANLONG_LEGEND,
  GHEP_IDS,
  THANH_LONG_PHU,
  THAN_LONG_IDS,
  THAN_LONG_PHU,
  LEGEND_THAN_LONG,
  GEM_AMULETS,
  MAT,
  C_REQ,
  S_INLAY,
  S_QUERY,
  S_RESULT,
  S_PROGRESS,
  OPERATION,
  KIND,
  PROGRESS_MS,
  items,
};
