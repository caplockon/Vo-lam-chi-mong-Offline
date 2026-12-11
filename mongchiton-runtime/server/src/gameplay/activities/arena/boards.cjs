// Ranking boards and the prestige line of the arena panel.
const { SERVER_PACKET } = require('./constants.cjs');

function createArenaBoards({ send, roles, cfg, state }) {
  // --- outbound ---------------------------------------------------------------------
  const prestige = (ws) =>
    send(ws, SERVER_PACKET.prestige, (writer) => writer.i32(state(ws.role).prestige));

  const board = () =>
    roles()
      .map((role) => ({ r: role, score: state(role).prestige }))
      .sort((left, right) => right.score - left.score || left.r.id - right.r.id)
      .map((row, i) => ({ ...row, rank: i + 1 }));
  function rank(ws, page) {
    const all = board(),
      pages = Math.max(1, Math.ceil(all.length / cfg.pageSize));
    const at = Math.max(1, Math.min(page || 1, pages)),
      rows = all.slice((at - 1) * cfg.pageSize, at * cfg.pageSize);
    const mine = all.find((row) => row.r.id === ws.role.id)?.rank || 0;
    send(ws, SERVER_PACKET.rank, (writer) => {
      writer.u8(Math.min(255, pages)).u8(Math.min(255, mine)).u8(rows.length);
      for (const row of rows)
        writer.i32(row.r.id).str(row.r.name).i32(row.score).i16(Math.min(32767, row.rank));
    });
  }
  function myRank(ws) {
    const mine = board().find((row) => row.r.id === ws.role.id);
    const on = !!mine && mine.score > 0 && mine.rank <= cfg.topRank;
    send(ws, SERVER_PACKET.myRank, (writer) => writer.u8(on ? 1 : 0).u8(on ? cfg.topReward : 0));
  }

  return { prestige, rank, myRank };
}

module.exports = { createArenaBoards };
