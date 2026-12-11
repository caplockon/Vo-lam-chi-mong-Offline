// Monster speech bubbles: the server side of the client's MonsterSay packet. See docs/MOBTALK.md.
//
// S825 MonsterSay (0x339, chunk-RULH24N7): u32 entityId, u8 index. The client shows
// mobTalks.get(cfgId)[index - 1] above that monster for 8 s; it has no timer of its own, so without
// this module no monster ever speaks. `table` is the cfgId -> lines map the client holds
// (src/client-files/monster-talk.cjs: the merged table, or the original one with MOBTALK_EXTRA=0).
//
// Rate (local rule, the original server's rate was never captured): every player gets a speech
// attempt every checkMinMs..checkMaxMs. An attempt picks one random visible, living monster within
// rangeTiles of the player (on screen, not just in the AOI) that has lines and is off cooldown, picks a uniform index over its array (the array itself carries the
// poolA / original+cheerful weighting) and sends it to every observer of that monster that has not
// received a bubble in the last playerGapMs. The monster then stays quiet for cooldownMinMs..MaxMs.
// With an 8 s bubble and a 4 s gap, a player never has more than two bubbles on screen.
const MONSTER_SAY = 825;
const DEFAULTS = Object.freeze({
  checkMinMs: 5000,
  checkMaxMs: 10000,
  cooldownMinMs: 25000,
  cooldownMaxMs: 45000,
  playerGapMs: 4000,
  rangeTiles: 12,
});

module.exports = function mobSpeech({
  send,
  world,
  table,
  now = () => Date.now(),
  random = Math.random,
  rules = {},
}) {
  const limits = { ...DEFAULTS, ...rules };
  const between = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const said = (line) => typeof line === 'string' && line !== '';

  function speakable(entity, time) {
    const actor = entity.actor;
    if (
      !actor ||
      !(actor.cfgId > 0) ||
      !(actor.hp > 0) ||
      actor.respawning ||
      (actor.talkAt || 0) > time
    )
      return false;
    const lines = table.get(actor.cfgId);
    return !!lines && lines.slice(0, 255).some(said);
  }
  // 1-based index, uniform over the entries the client would actually show.
  function pickIndex(lines) {
    const ok = [];
    for (let i = 0; i < Math.min(lines.length, 255); i++) if (said(lines[i])) ok.push(i + 1);
    return ok[Math.floor(random() * ok.length)];
  }

  function say(entity, index, mobTalkHeard) {
    const heard = [];
    for (const peer of world.observers(entity)) {
      if (!peer.ready || (peer.mobTalkHeard || 0) + limits.playerGapMs > mobTalkHeard) continue;
      peer.mobTalkHeard = mobTalkHeard;
      send(peer, MONSTER_SAY, (writer) => writer.u32(entity.id).u8(index));
      heard.push(peer);
    }
    return heard;
  }

  function tick(ws) {
    if (!ws.ready || !ws.entity?.visible || (ws.readyState !== undefined && ws.readyState !== 1))
      return;
    const currentTime = now();
    if (ws.mobTalkNext === undefined) {
      ws.mobTalkNext = currentTime + between(limits.checkMinMs, limits.checkMaxMs);
      return;
    }
    if (currentTime < ws.mobTalkNext) return;
    ws.mobTalkNext = currentTime + between(limits.checkMinMs, limits.checkMaxMs);
    if ((ws.mobTalkHeard || 0) + limits.playerGapMs > currentTime) return;
    // AOI reaches far past the screen; only a monster near the player is worth a bubble.
    const near = (entity) =>
      Math.max(Math.abs(entity.x - ws.entity.x), Math.abs(entity.y - ws.entity.y)) <=
      limits.rangeTiles;
    const candidates = [...ws.entity.visible].filter(
      (entity) => near(entity) && speakable(entity, currentTime),
    );
    if (!candidates.length) return;
    const candidate = candidates[Math.floor(random() * candidates.length)];
    candidate.actor.talkAt = currentTime + between(limits.cooldownMinMs, limits.cooldownMaxMs);
    say(candidate, pickIndex(table.get(candidate.actor.cfgId)), currentTime);
  }

  return { tick, rules: limits, MONSTER_SAY };
};
module.exports.DEFAULTS = DEFAULTS;
module.exports.MONSTER_SAY = MONSTER_SAY;
