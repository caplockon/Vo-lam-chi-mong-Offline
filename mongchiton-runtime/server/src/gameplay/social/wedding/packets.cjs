// Outgoing Kết hôn packets: own state, spouse details, candidate cards and whispers.
const { SERVER_PACKET, FLAG_ONLINE, FLAG_RECLAIM, jadeOf } = require('./constants.cjs');
const progression = require('../../character/progression.cjs');

function createWeddingPackets({
  send,
  scenes,
  stats,
  online,
  role,
  state,
  halfOf,
  guildName,
  coupleSkills,
}) {
  function self(ws) {
    const player = ws.role,
      playerState = state(player),
      spouse = role(playerState.spouse);
    const cooldown = Math.max(0, 40000 - (Date.now() - playerState.songPhiAt)); // Song Phi cooldown: 40 s
    const skills = coupleSkills(player);
    send(ws, SERVER_PACKET.Self, (writer) => {
      writer
        .i32(playerState.spouse)
        .str(spouse?.name || playerState.spouseName || '')
        .i32(playerState.jade)
        .i32(playerState.spouse ? halfOf(player, playerState.jade) : 0)
        .i32(Math.min(playerState.favor, 0x7fffffff))
        .u8(
          (playerState.spouse && online(playerState.spouse) ? FLAG_ONLINE : 0) |
            (playerState.reclaim ? FLAG_RECLAIM : 0),
        )
        .i32(playerState.spouse ? cooldown : 0)
        .u8(Math.min(skills.length, 255));
      for (const id of skills.slice(0, 255)) writer.i32(id);
      writer
        .str(playerState.husband)
        .str(playerState.wife)
        .f64(playerState.at)
        .u8(spouse?.head || 0);
    });
  }
  function info(ws) {
    const player = ws.role,
      playerState = state(player),
      spouse = role(playerState.spouse);
    send(ws, SERVER_PACKET.Info, (writer) => {
      writer.i32(playerState.jade).u8(spouse ? 2 : 0);
      if (!spouse) return;
      const totals = stats(spouse) || {},
        points = spouse.points || [0, 0, 0, 0];
      writer
        .i32(spouse.id)
        .str(spouse.name)
        .u16(spouse.level || 1)
        .u8(spouse.party || 0)
        .u8(spouse.head || 0)
        .str(guildName(spouse))
        .str(player.name)
        .f64(spouse.exp || 0)
        .f64(progression.requiredExp(spouse.level || 1))
        .i32(spouse.combat?.hp ?? totals.hp ?? 0)
        .i32(totals.hp || 0)
        .i32(totals.atk || 0)
        .i32(totals.def || 0)
        .f64(totals.crit || 0)
        .f64(totals.dodge || 0)
        .i32(halfOf(spouse, playerState.jade))
        .i32(spouse.scene || 0)
        .str(scenes.get(spouse.scene)?.name || '');
      for (let i = 0; i < 4; i++) writer.f64(points[i] || 0);
    });
  }
  const card = (writer, person) =>
    writer
      .i32(person.id)
      .u8(person.head || 0)
      .str(person.name)
      .u16(person.level || 1)
      .str(guildName(person))
      .u8(person.party || 0);
  const writeJade = (writer, id) => {
    const j = jadeOf(id) || { id: 0, skill1: 0, skill2: 0, good1: 0, good2: 0 };
    writer.i32(j.id).i32(j.skill1).i32(j.skill2).i32(j.good1).i32(j.good2);
  };
  const whisperRow = (writer, viewer, row) =>
    writer
      .f64(row.at)
      .u8(row.from === viewer ? 1 : 2)
      .i32(row.id)
      .str(row.text);
  function whispers(ws) {
    const playerState = state(ws.role);
    send(ws, SERVER_PACKET.Whisper, (writer) => {
      writer.u8(3).u8(Math.min(playerState.whispers.length, 255));
      for (const row of playerState.whispers.slice(-255)) whisperRow(writer, ws.role.id, row);
    });
  }

  return { self, info, card, writeJade, whisperRow, whispers };
}

module.exports = { createWeddingPackets };
