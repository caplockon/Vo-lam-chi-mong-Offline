// Season ranking and honour of the Hoa Sơn panel.
const { data, SERVER_PACKET, dayKey } = require('./constants.cjs');

function createHuashanBoards({ send, roles, now, cfg, level, duelRecord }) {
  // Ordering is the one the community-documented final uses: accumulated score, then this season's wins,
  // then total time spent in the battlefield.
  const board = () =>
    roles()
      .map((role) => ({ r: role, a: duelRecord(role) }))
      .sort(
        (x, y) =>
          y.a.score - x.a.score ||
          y.a.wins - x.a.wins ||
          y.a.seasonMs - x.a.seasonMs ||
          x.r.id - y.r.id,
      )
      .map((row, i) => ({ ...row, rank: i + 1 }));
  function rank(ws, filter) {
    const all = board(),
      pick = filter ? all.filter((row) => row.r.name.includes(filter)) : all;
    const rows = pick.slice(0, Math.min(255, cfg.pageSize));
    const rank = all.find((row) => row.r.id === ws.role.id)?.rank || 0;
    send(ws, SERVER_PACKET.rank, (writer) => {
      writer.u8(1).u8(Math.min(255, rank)).u8(rows.length);
      for (const row of rows)
        writer
          .i32(row.r.id)
          .str(row.r.name)
          .str(data.serverName)
          .i16(Math.min(32767, level(row.r)))
          .str(row.a.runs ? Math.floor((row.a.wins / row.a.runs) * 100) + '%' : '0%')
          .i32(row.a.score)
          .u8(Math.min(255, row.a.line || 0))
          .i32(row.a.pulls)
          .i32(row.a.wins);
    });
  }
  const honorFor = (rank) => {
    if (!rank) return 0;
    for (const row of data.honorByRank) if (rank <= row.rank) return row.count;
    return 0;
  };
  function myRank(ws) {
    const row = board().find((x) => x.r.id === ws.role.id),
      state = duelRecord(ws.role);
    const on = !!row && row.a.score > 0 && honorFor(row.rank) > 0;
    const left = on && state.honorDay === dayKey(now()) ? 0 : on ? honorFor(row.rank) : 0;
    send(ws, SERVER_PACKET.myRank, (writer) => writer.u8(on ? 1 : 0).u8(Math.min(255, left)));
  }

  return { board, rank, honorFor, myRank };
}

module.exports = { createHuashanBoards };
