// Enemy list and revenge: hatred, engagement and who may attack whom.
const PK_RULES = require('../../../data/combat/pk-rules.json');
const { reward: progress } = require('../../gameplay/character/progression.cjs');

function createEnemies({
  send,
  save,
  notice,
  died,
  refresh,
  onDuelDeath,
  role,
  online,
  exemptKind,
  deathMode,
}) {
  function enemy(writer, id, hate) {
    const player = role(id);
    writer
      .u32(id)
      .str(player?.name || '')
      .i32(hate)
      .u16(player?.level || 0)
      .u8(online(id) ? 1 : 0);
  }
  function enemies(player) {
    player.pkEnemies ||= {};
    return Object.entries(player.pkEnemies)
      .map(([id, hate]) => [+id, hate])
      .filter(([id]) => role(id));
  }
  function hate(role, id, delta) {
    role.pkEnemies ||= {};
    const value = (role.pkEnemies[id] || 0) + delta;
    role.pkEnemies[id] = value;
    const peer = online(role.id);
    if (peer) send(peer, 0x331, (writer) => enemy(writer, id, value));
  }
  // A player died to `ws`'s PK: record the hate swing, fire the right death-notice mode, and run the
  // revenge / assassination / duel aftermath for the kind of kill it was.
  function fell(ws, peer) {
    const role = peer.role,
      kind = exemptKind(ws, role.id);
    hate(role, ws.role.id, 1);
    hate(ws.role, role.id, -1);
    died(peer, { id: ws.role.id, name: ws.role.name }, deathMode(kind));
    if (kind === 'duel') onDuelDeath(peer);
    else if (kind === 'cisha') {
      delete ws.role.cishaTarget;
      grantReward(ws, PK_RULES.cishaReward, `Ám sát thành công! Đã hạ ${role.name}.`);
    } else if (kind === 'revenge') revengeDone(ws, peer);
  }
  function revengeDone(ws, peer) {
    const role = ws.role,
      id = peer.role.id;
    role.pkPursue = (role.pkPursue || []).filter((x) => x !== id);
    role.pkAvenged = (role.pkAvenged || 0) + 1;
    grantReward(
      ws,
      PK_RULES.revengeReward,
      `BÁO THÙ THÀNH CÔNG! Đã báo thù ${peer.role.name} (lần báo thù thứ ${role.pkAvenged}).`,
    );
  }
  // Rewards for a completed Ám sát / Báo thù are LOCAL: the client's reward table is on the cross-server
  // Thích Khách Mật Lệnh backend, which this local server does not host (see docs/PROTOCOL-PK.md).
  function grantReward(ws, reward, text) {
    if (reward.exp || reward.copper) progress(ws.role, reward.exp || 0, reward.copper || 0);
    notice(ws, text);
    refresh(ws);
  }
  // Báo thù (Avenge, C 0x79b): pursue a player who has beaten you, which makes them pkExempt.
  function avenge(ws, targetId) {
    const player = ws.role;
    if (!targetId || targetId === player.id) return;
    player.pkEnemies ||= {};
    if (!((player.pkEnemies[targetId] || 0) > 0)) {
      notice(ws, 'Chỉ có thể truy kích kẻ đã đánh bại bạn.');
      return;
    }
    player.pkPursue ||= [];
    if (!player.pkPursue.includes(targetId)) player.pkPursue.push(targetId);
    save();
    notice(ws, `Đã đưa ${role(targetId)?.name || 'kẻ thù'} vào danh sách Truy kích. Hãy báo thù!`);
  }

  return { enemy, enemies, fell, avenge };
}

module.exports = { createEnemies };
