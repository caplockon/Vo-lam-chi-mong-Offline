// Original achieve/title packets, including S.HeadTitles (587).
//
// The client keeps no title list of its own: packet 580 sends every name as a string, so the title
// catalog is entirely server-side. There is nothing to recover from the capture, which is why
// "Võ Lâm Chí Tôn" was already a local title. Everything below is therefore local, like the EXP and
// respawn curves, and is grouped by how a character comes to hold it:
//
//   value   — a Top 10 ranking recomputed from the live roster every sync
//   earned  — derived from role state the server already tracks, so it unlocks by playing
//   (none)  — handed out by an operator only
//
// Any title can also be handed over by hand: `role.titlesGranted` is unioned in below, so the admin
// panel can grant a ranking or earned title outright without the character qualifying.
const meridianDone = (role) =>
  role.meridian?.tier === 1 &&
  role.meridian?.hoThe === true &&
  role.meridian.process?.every((id, i) => id === (i + 1) * 100 + 1);
const definitions = [
  { id: 1, name: 'Top 10 Đẳng Cấp', value: (role) => role.level || 1 },
  { id: 2, name: 'Top 10 Tài Phú', value: (role) => role.copper || 0 },
  // `role.vipTitle` predates the rest and is what make-vip.cjs and the VIP package set.
  { id: 3, name: 'Võ Lâm Chí Tôn', flag: 'vipTitle' },
  // Earned from state the server already keeps, so these unlock by playing.
  { id: 4, name: 'Kinh Mạch Đại Thành', earned: meridianDone },
  { id: 5, name: 'Võ Học Tông Sư', earned: (role) => require('./appearance.cjs').realm(role) >= 7 },
  {
    id: 6,
    name: 'Thần Kỵ',
    earned: (role) =>
      (role.mounts?.list || []).some((mount) => mount.grade >= 100 && mount.quality >= 3),
  },
  {
    id: 7,
    name: 'Bang Chủ',
    earned: (role) =>
      role.guildData?.members?.some((member) => member.id === role.id && member.rank === 1) ===
      true,
  },
  { id: 8, name: 'Thần Tiên Quyến Lữ', earned: (role) => !!role.wedding?.spouse },
  { id: 9, name: 'Độc Cô Cầu Bại', earned: (role) => (role.dugu?.learned || []).length >= 9 },
  // Operator-only.
  { id: 10, name: 'Nhất Đại Tông Sư' },
  { id: 11, name: 'Thiên Hạ Đệ Nhất' },
  { id: 12, name: 'Hiệp Khách Hành' },
  { id: 13, name: 'Lão Ngoan Đồng' },
  { id: 14, name: 'Minh Chủ Võ Lâm' },
];
// Who holds one title right now. A thrown error inside an `earned` predicate must not take the sync
// loop down, because those read optional role state written by modules that may not be wired yet.
const safe = (callback, role) => {
  try {
    return callback(role) === true;
  } catch {
    return false;
  }
};
const holders = (title, all) => {
  const own = title.value
    ? [...all]
        .sort((left, right) => title.value(right) - title.value(left) || left.id - right.id)
        .slice(0, 10)
    : title.flag
      ? [...all].filter((role) => role[title.flag] === true)
      : title.earned
        ? [...all].filter((role) => safe(title.earned, role))
        : [];
  return new Set(
    [...own, ...[...all].filter((role) => role.titlesGranted?.includes(title.id))].map(
      (role) => role.id,
    ),
  );
};
module.exports = ({ send, roles, clients, save }) => {
  let winners = new Map();
  const snapshots = new WeakMap();
  function refresh() {
    winners = new Map(
      definitions.map((definition) => [definition.id, holders(definition, roles())]),
    );
  }
  function state(role) {
    return (role.titles ||= { showAll: true, hidden: [] });
  }
  function owned(role) {
    return definitions.filter((definition) => winners.get(definition.id).has(role.id));
  }
  function visible(role) {
    const playerState = state(role);
    return playerState.showAll
      ? owned(role)
          .filter((title) => !playerState.hidden.includes(title.id))
          .map((title) => title.id)
      : [];
  }
  function list(ws) {
    const playerState = state(ws.role);
    send(ws, 586, (writer) => {
      writer.u8(playerState.showAll ? 1 : 0).u16(definitions.length);
      for (const definition of definitions)
        writer
          .i32(definition.id)
          .u8(winners.get(definition.id).has(ws.role.id) ? 1 : 0)
          .u8(!playerState.hidden.includes(definition.id) ? 1 : 0)
          .i32(0);
    });
  }
  function heads(ws) {
    const rows = roles().filter((role) => role.scene === ws.role.scene);
    send(ws, 587, (writer) => {
      writer.u16(rows.length);
      for (const row of rows) {
        const ids = visible(row);
        writer.u32(row.id).i32(0).str('').u8(ids.length);
        for (const id of ids) writer.i32(id);
      }
    });
  }
  function sync() {
    refresh();
    for (const ws of clients)
      if (ws.role && ws.ready) {
        const fingerprint = JSON.stringify([
          definitions.map((definition) => [...winners.get(definition.id)]),
          state(ws.role),
          roles()
            .filter((role) => role.scene === ws.role.scene)
            .map((role) => [role.id, visible(role)]),
        ]);
        if (snapshots.get(ws) !== fingerprint) {
          snapshots.set(ws, fingerprint);
          list(ws);
          heads(ws);
        }
      }
  }
  refresh();
  return {
    sync,
    ready(ws) {
      refresh();
      heads(ws);
    },
    handle(ws, id, body) {
      // 570 Catalog (S580) and 571 Info (S581) are the SHARED achievement+title packets of the unified
      // "Thành tựu và danh hiệu" panel; they are now owned by gameplay/character/achievements.cjs, which writes the
      // full catalog (its achievement rows PLUS the title rows from these definitions) and the real
      // per-player info. This module keeps the pure title opcodes: UseTitle 572, TitleList 576 (S586),
      // TitleToggle 577, TitleToggleAll 578, HeadTitles (S587).
      if (![572, 576, 577, 578].includes(id)) return false;
      refresh();
      const playerState = state(ws.role);
      if (id === 577) {
        const title = body.readInt32BE(0);
        if (!owned(ws.role).some((ownedTitle) => ownedTitle.id === title)) {
          send(ws, 112, (writer) => writer.u8(1).str('Bạn chưa sở hữu danh hiệu này.'));
          return true;
        }
        playerState.hidden = playerState.hidden.filter((id) => id !== title);
        if (!body[4]) playerState.hidden.push(title);
        save();
      }
      if (id === 578) {
        playerState.showAll = body[0] === 1;
        save();
      }
      if (id >= 576) {
        list(ws);
        for (const peer of clients)
          if (
            peer.role &&
            peer.ready &&
            peer.role.scene === ws.role.scene &&
            (peer.entity?.place ?? peer.role.scene) === (ws.entity?.place ?? ws.role.scene)
          )
            heads(peer);
      }
      return true;
    },
  };
};
module.exports.definitions = definitions;
module.exports.holders = holders;
