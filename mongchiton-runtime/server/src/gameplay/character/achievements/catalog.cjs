// Achievement conditions and the catalog they are checked against.

const fs = require('node:fs');
const path = require('node:path');

// Flag bits (client: Kt/$t for Catalog, At/Ft for Info/Done).
const SAME = 1;
const LAST = 2;
const PENDING = 1;
const MAILED = 2;

// --- condition evaluators, keyed by the catalog's REAL childKind codes (see the 157-row publisher
// catalog resolved-data/publisher/achievements.json; childKind→meaning is documented in
// docs/PROTOCOL-THANH-TUU.md). Each returns the current numeric progress toward `count`; completion is
// value >= count; booleans return 0/1 against a count of 1. A childKind absent from this map is INERT —
// always 0, never auto-completes — which is how rows needing counters the engine does not track yet
// (first-kill tutorials, escort/treasure/siege counts, equipment-set bonuses, mount bone tiers)
// stay dormant. Those are still obtainable by the admin "grant achievement" action.
const equipped = (role) =>
  (role.equipment?.slots || role.equip?.slots || role.inventory?.slots || []).filter(
    (item) => item && item.slot !== undefined,
  );
const maxStars = (role) =>
  equipped(role).reduce(
    (best, item) =>
      Math.max(
        best,
        Array.isArray(item.stars)
          ? item.stars.reduce((total, star) => Math.max(total, star || 0), 0)
          : 0,
      ),
    0,
  );
const CONDITIONS = {
  // kind 0 — online / login (approximate from welfare + tracked online seconds).
  1: (role) => Math.floor((role.achievements?.onlineSeconds || 0) / 60), // phút online
  2: (role) => role.welfare?.online?.loginTotal || 0, // ngày đăng nhập
  3: (role) => Math.floor((role.achievements?.onlineSeconds || 0) / 3600), // giờ online
  // kind 1 — social / wealth / quest-count milestones with real backing state.
  8: (role) => role.friends?.length || role.social?.friends?.length || 0, // số hảo hữu
  10: (role) => (role.guildData ? 1 : 0), // lập/gia nhập bang
  26: (role) => role.guildData?.members?.find((member) => member.id === role.id)?.gong || 0, // cống hiến bang
  27: (role) => role.copper || 0, // tài phú (đồng)
  28: (role) => Object.keys(role.tasks?.completed || {}).length, // số nhiệm vụ hoàn thành
  63: (role) => (role.wedding?.spouse ? 1 : 0), // đã kết hôn
  64: (role) => role.wedding?.intimacy || role.wedding?.affinity || 0, // độ thân mật phu thê
  // kind 2 — level & cultivation.
  30: (role) => role.level || 1, // cấp nhân vật
  32: (role) => (role.meridian?.process || []).filter((id, i) => id === (i + 1) * 100 + 1).length, // số mạch thông
  // kind 4 — ám khí kills, counted by gameplay.cjs anqiProc / the ám khí damage-over-time
  // (5135 "Dùng ám khí tiêu diệt 500 con quái", 5137 "Dùng ám khí đánh bại 50 người chơi").
  61: (role) => role.weapon?.hidden?.kills || 0, // quái bị ám khí hạ
  62: (role) => role.weapon?.hidden?.pvpKills || 0, // người chơi bị ám khí hạ
  // kind 3 — equipment strengthening (max stars on an equipped piece).
  33: (role) => maxStars(role), // cường hóa vũ khí/trang bị (sao)
  34: (role) => maxStars(role),
  // Everything else (first-time tutorials 5/6/7/9/11/13/14; escort 16; dungeons 17/18/19/29/69/70;
  // formations 25; treasure 15; jumps 20/21; mounts 22/23/24/45–55/71–74; sets 35/38/41; gems 42/43;
  // reroll 36/37; combine 39/40; kungfu tier 31; true-dragon 65; PvP/war 56/57/58/59/60/66/67)
  // is INERT until the engine tracks that counter — obtainable via the admin grant.
};

// A reward item quantity: an explicit goodNum (local file) or parsed from a trailing "xN" in goodName
// (the publisher file carries only goodName), defaulting to 1.
function rewardQty(row) {
  if (Number.isInteger(row.goodNum) && row.goodNum > 0) return row.goodNum;
  const match = /x\s*(\d+)\s*$/i.exec(row.goodName || '');
  return match ? Number(match[1]) : 1;
}

// FNV-1a over the catalog content so the client's cache invalidates whenever any row changes.
function catalogHash(rows, titleRows) {
  const json = JSON.stringify([
    rows.map((row) => [
      row.id,
      row.kind,
      row.count,
      row.point,
      row.ico,
      row.goodId,
      row.name,
      row.title,
      row.desc,
      row.note,
      row.goodName,
    ]),
    titleRows.map((titleRow) => [titleRow.id, titleRow.name]),
  ]);
  let hash = 0x811c9dc5;
  for (let i = 0; i < json.length; i++) {
    hash ^= json.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// Normalise raw catalog rows to the wire fields plus the server-only childKind/goodNum.
function normalise(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.rows) ? raw.rows : [];
  return list
    .filter((row) => row && Number.isInteger(row.id))
    .map((row) => ({
      id: row.id,
      kind: row.kind | 0,
      childKind: row.childKind | 0,
      count: row.count | 0,
      point: row.point | 0,
      ico: row.ico | 0,
      goodId: row.goodId | 0,
      goodNum: Number.isInteger(row.goodNum) ? row.goodNum : undefined,
      name: String(row.name || ''),
      title: String(row.title || ''),
      desc: String(row.desc || ''),
      note: String(row.note || ''),
      goodName: String(row.goodName || ''),
    }));
}
// Load the catalog: publisher layer first (authoritative), else the local file. Malformed → [].
function loadCatalog() {
  const pubPath = path.resolve(
    __dirname,
    '../../../../../resolved-data/publisher/achievements.json',
  );
  const localPath = path.resolve(__dirname, '../../../../data/character/achievements.json');
  let raw = null,
    source = 'local';
  try {
    if (fs.existsSync(pubPath)) {
      raw = JSON.parse(fs.readFileSync(pubPath, 'utf8'));
      source = 'publisher';
    }
  } catch (error) {
    console.warn(
      '[achievements] publisher catalog unreadable (' + error.message + '); using local',
    );
    raw = null;
  }
  if (!raw) {
    try {
      raw = JSON.parse(fs.readFileSync(localPath, 'utf8'));
    } catch (error) {
      console.warn('[achievements] local catalog unreadable (' + error.message + ')');
      return { rows: [], source };
    }
  }
  return { rows: normalise(raw), source };
}

module.exports = {
  SAME,
  LAST,
  PENDING,
  CONDITIONS,
  rewardQty,
  catalogHash,
  normalise,
  loadCatalog,
};
