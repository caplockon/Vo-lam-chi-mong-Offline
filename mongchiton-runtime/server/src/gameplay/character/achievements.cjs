// Thành tựu / Accomplishment — the achievement half of the unified "Thành tựu và danh hiệu" panel.
//
// Protocol (decoded from the mirrored client build 7c1bebf98598, chunk-OZKQYQFC.js — see
// docs/PROTOCOL-THANH-TUU.md). The panel shares its opcode block with the danh-hiệu/title system in
// titles.cjs: titles.cjs owns the title side (UseTitle 572, TitleList 576->586, TitleToggle 577,
// TitleToggleAll 578, HeadTitles 587); this module owns the achievement side and the two *shared*
// catalog/info packets, which carry BOTH achievements and titles:
//
//   C 570 Catalog  u32 cachedHash                         -> S 580 Catalog
//        S 580: u32 hash, u8 flags(1=same,2=last); if !same: u16 n, n×achieveRow, u16 m, m×titleRow.
//               achieveRow = i32 id,u8 kind,i32 count,i32 point,i32 ico,i32 goodId,
//                            str name,str title,str desc,str note,str goodName
//               titleRow   = i32 id,str name,i32 valid,i32 atk,i32 def,i32 crit,i32 eva,
//                            i32 moveSpeed,i32 atkSpeed   (title stats are 0, as titles.cjs always sent)
//   C 571 Info     (empty)                                -> S 581 Info
//        S 581: i32 points,i32 maxPoints,i32 titleCount,f64 owed,
//               u16 d, d×{i32 id,u8 flags(1=rewardPending)},  (the "done" set: completed achievements)
//               u16 p, p×{i32 id,f64 value}                   (the "prog" map: in-progress values)
//   C 573 Claim    i32 achieveId                          -> S 583 Claim  {i32 id,u8 ok}
//   C 574 Search   u16 page, str name                     -> S 584 Search {u16 page,u8 n,n×{i32 id,str name,u16 level,u8 party}}
//   C 575 Compare  i32 playerId                           -> S 585 Compare{i32 id,str name,i32 points,u16 d,d×i32 id,u16 p,p×{i32 id,f64 value}}
//   S 582 Done (server push on a NEW completion): i32 id, u8 flags(1=rewardPending,2=mailed), i32 points
//
// The catalog itself is server-authored data (resolved-data/publisher/achievements.json when the
// publisher layer ships it, otherwise the LOCAL server/data/character/achievements.json). The client caches it
// in localStorage keyed "vlcm.achieve.catalog.v1" and sends back its cached hash so an unchanged
// catalog can be answered with flags=same (no body). No CDN resource is involved.
//
// childKind is NOT on the wire: it is a server-only condition code. Each row's progress is evaluated
// from state the engine already tracks. Rows whose childKind has no backing state (PvP kills, siege)
// are INERT: they never complete and report 0 progress, as marked in the catalog's `note`.
const {
  SAME,
  LAST,
  PENDING,
  CONDITIONS,
  rewardQty,
  catalogHash,
  normalise,
  loadCatalog,
} = require('./achievements/catalog.cjs');

const titleModule = require('./titles.cjs');

// `catalog` may be injected (an array of raw rows) to run over a fixed catalog in tests; otherwise the
// shipped catalog is loaded from disk.
module.exports = ({ send, roles, clients, save, grant, notice, catalog: injected }) => {
  const { rows: catalog, source } = injected
    ? { rows: normalise(injected), source: 'injected' }
    : loadCatalog();
  const byId = new Map(catalog.map((row) => [row.id, row]));
  const maxPoints = catalog.reduce((sum, row) => sum + row.point, 0);
  const titleDefs = titleModule.definitions;
  const hash = catalogHash(catalog, titleDefs);
  const ctx = { roles };

  function state(role) {
    const state = (role.achievements ||= {
      points: 0,
      completed: [],
      claimed: [],
      titles: [],
      onlineSeconds: 0,
    });
    state.completed ||= [];
    state.claimed ||= [];
    state.titles ||= [];
    state.onlineSeconds ||= 0;
    state.points ||= 0;
    return state;
  }
  const hasEvaluator = (row) => typeof CONDITIONS[row.childKind] === 'function';
  function progress(role, row) {
    const callback = CONDITIONS[row.childKind];
    if (!callback) return 0;
    try {
      return Math.max(0, Number(callback(role, ctx)) || 0);
    } catch {
      return 0;
    }
  }
  const complete = (role, row) =>
    hasEvaluator(row) && row.count > 0 && progress(role, row) >= row.count;
  const claimable = (role, row, state) =>
    row.goodId > 0 && state.completed.includes(row.id) && !state.claimed.includes(row.id);

  // Fold any newly-satisfied achievements into role state: award points, record the reward title, and
  // (unless silent, e.g. the first catch-up after a login) push S582 so the client toasts "thành tựu
  // mới". Returns the list of rows that newly completed.
  function evaluate(ws, { silent = false } = {}) {
    const role = ws.role;
    if (!role) return [];
    const playerState = state(role);
    const fresh = [];
    for (const row of catalog) {
      if (playerState.completed.includes(row.id)) continue;
      if (!complete(role, row)) continue;
      playerState.completed.push(row.id);
      playerState.points += row.point;
      if (row.title && !playerState.titles.includes(row.title)) {
        playerState.titles.push(row.title);
        // If a danh-hiệu definition shares this name, grant it outright so it shows on the head.
        const def = titleDefs.find((titleDefinition) => titleDefinition.name === row.title);
        if (def) {
          role.titlesGranted ||= [];
          if (!role.titlesGranted.includes(def.id)) role.titlesGranted.push(def.id);
        }
      }
      fresh.push(row);
    }
    if (fresh.length) {
      save();
      if (!silent && ws.ready)
        for (const row of fresh) {
          notice(ws, `Đạt được thành tựu mới: ${row.name} (+${row.point} điểm thành tựu)`);
          send(ws, 582, (writer) =>
            writer
              .i32(row.id)
              .u8(claimable(role, row, playerState) ? PENDING : 0)
              .i32(playerState.points),
          );
        }
    }
    return fresh;
  }

  function sendCatalog(ws, cachedHash) {
    if (cachedHash === hash) {
      send(ws, 580, (writer) => writer.u32(hash).u8(SAME | LAST));
      return;
    }
    send(ws, 580, (writer) => {
      writer.u32(hash).u8(LAST);
      writer.u16(catalog.length);
      for (const row of catalog)
        writer
          .i32(row.id)
          .u8(row.kind & 0xff)
          .i32(row.count)
          .i32(row.point)
          .i32(row.ico)
          .i32(row.goodId)
          .str(row.name)
          .str(row.title)
          .str(row.desc)
          .str(row.note)
          .str(row.goodName);
      writer.u16(titleDefs.length);
      for (const titleDefinition of titleDefs)
        writer
          .i32(titleDefinition.id)
          .str(titleDefinition.name)
          .i32(0)
          .i32(0)
          .i32(0)
          .i32(0)
          .i32(0)
          .i32(0)
          .i32(0);
    });
  }

  function sendInfo(ws) {
    const role = ws.role,
      playerState = state(role);
    const done = catalog.filter((row) => playerState.completed.includes(row.id));
    const prog = catalog.filter((row) => !playerState.completed.includes(row.id));
    const titleCount = done.filter((row) => row.title).length;
    send(ws, 581, (writer) => {
      writer.i32(playerState.points).i32(maxPoints).i32(titleCount).f64(0); // owed stays 0 (point->HP/lễ kim bonus not implemented)
      writer.u16(done.length);
      for (const row of done)
        writer.i32(row.id).u8(claimable(role, row, playerState) ? PENDING : 0);
      writer.u16(prog.length);
      for (const row of prog) writer.i32(row.id).f64(progress(role, row));
    });
  }

  function claim(ws, achieveId) {
    const role = ws.role,
      playerState = state(role);
    const row = byId.get(achieveId);
    const ok =
      !!row && claimable(role, row, playerState) && grant(role, row.goodId, rewardQty(row));
    if (ok) {
      playerState.claimed.push(achieveId);
      save();
      notice(ws, `Đã nhận thưởng thành tựu: ${row.goodName || row.name}`);
    } else if (
      row &&
      playerState.completed.includes(achieveId) &&
      playerState.claimed.includes(achieveId)
    ) {
      notice(ws, 'Phần thưởng thành tựu này đã được nhận.');
    } else if (row && !playerState.completed.includes(achieveId)) {
      notice(ws, 'Bạn chưa hoàn thành thành tựu này.');
    }
    send(ws, 583, (writer) => writer.i32(achieveId).u8(ok ? 1 : 0));
  }

  // Search (574) / Compare (575): the "thành tựu so sánh" social tab. Both read from the live roster.
  function search(ws, name) {
    const needle = String(name || '').toLocaleLowerCase('vi');
    const hits = roles()
      .filter((role) => role.name && role.name.toLocaleLowerCase('vi').includes(needle))
      .slice(0, 50);
    send(ws, 584, (writer) => {
      writer.u16(0).u8(hits.length);
      for (const hit of hits)
        writer
          .i32(hit.id)
          .str(hit.name)
          .u16(hit.level || 1)
          .u8(hit.party || 0);
    });
  }
  function compare(ws, playerId) {
    const role = roles().find((x) => x.id === playerId);
    if (!role) {
      send(ws, 585, (writer) => writer.i32(playerId).str('').i32(0).u16(0).u16(0));
      return;
    }
    const playerState = state(role);
    const done = catalog.filter((row) => playerState.completed.includes(row.id));
    const prog = catalog.filter((row) => !playerState.completed.includes(row.id));
    send(ws, 585, (writer) => {
      writer
        .i32(role.id)
        .str(role.name || '')
        .i32(playerState.points);
      writer.u16(done.length);
      for (const row of done) writer.i32(row.id);
      writer.u16(prog.length);
      for (const row of prog) writer.i32(row.id).f64(progress(role, row));
    });
  }

  function login(ws) {
    if (!ws.role) return;
    state(ws.role);
    ws._achStamp = Date.now();
    ws._achNext = 0;
    // Silent catch-up: fold in anything already satisfied (e.g. a high-level character's first login
    // after this module shipped) without a toast storm. Later completions push normally.
    evaluate(ws, { silent: true });
  }

  function tick(ws) {
    if (!ws.ready || !ws.role) return;
    const playerState = state(ws.role);
    const now = Date.now();
    if (ws._achStamp) {
      const delta = (now - ws._achStamp) / 1000;
      if (delta > 0 && delta < 60) playerState.onlineSeconds += delta; // cap guards against clock jumps/long gaps
    }
    ws._achStamp = now;
    if (now >= (ws._achNext || 0)) {
      ws._achNext = now + 5000;
      evaluate(ws);
    }
  }

  function handle(ws, id, body) {
    if (id === 570) {
      sendCatalog(ws, body.length >= 4 ? body.readUInt32BE(0) : 0);
      return true;
    }
    if (id === 571) {
      evaluate(ws);
      sendInfo(ws);
      return true;
    }
    if (id === 573) {
      claim(ws, body.readInt32BE(0));
      return true;
    }
    if (id === 574) {
      // body: u16 page, str name (u16 len + bytes). Variable, so validate here (codec leaves it alone).
      if (body.length < 4 || 4 + body.readUInt16BE(2) !== body.length) {
        notice(ws, 'Yêu cầu tìm kiếm không hợp lệ.');
        return true;
      }
      search(ws, body.subarray(4).toString('utf8'));
      return true;
    }
    if (id === 575) {
      compare(ws, body.readInt32BE(0));
      return true;
    }
    return false;
  }

  return {
    handle,
    login,
    tick,
    evaluate,
    catalog,
    hash,
    source,
    maxPoints,
    state,
    _test: {
      progress,
      complete,
      claimable,
      sendCatalog,
      sendInfo,
      claim,
      search,
      compare,
      rewardQty,
    },
  };
};

// Fixed inbound body sizes for codec.cjs validate(). 570/571/572/576/577/578 are already registered
// there (shared with titles/ranking); only the achievement-specific fixed packets are added here.
// 574 Search is variable (u16 page + str) and is length-checked inside handle().
module.exports.SIZES = { 573: 4, 575: 4 };
module.exports.CONDITIONS = CONDITIONS;
module.exports.loadCatalog = loadCatalog;
