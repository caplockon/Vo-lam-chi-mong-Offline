// S 109 Attack: the one writer every combat path uses.
//
// Field order is the original client's reader (chunk-RULH24N7, build 7c1bebf98598,
// `on(Attack, r => { attacker = u32, target = u32, skill = i32, dmg = i32, flags = u8, hp = i32 })`),
// which then calls `landHit(attacker, target, char, dmg, flags, hp, skill, now)` or, with the DOT flag,
// `landDot(char, dmg, hp, now)`. landHit sets the target's hp bar from `hp` (0 when DEAD is set), so a
// swapped skill/hp pair shows the skill id as hp until the S 110 that follows corrects it.
//
// The flag bits are the client's own exports of chunk-IHQ6HGSG (z/A/B/C/D/E/F):
//   CRIT 1 "Bạo -N", MISS 2 (Né / Mất / Tránh ám khí), DEAD 4, JUMP 8 (miss while jumping: "Nhảy"),
//   PURE 16 "Sát thương thuần -N", ANQI_SILENT 32 (with MISS: no text), DOT 64 (damage-over-time tick).
// The client labels a hit by its skill id range (Le in chunk-RULH24N7): 2001-2099 ám khí ("Ám khí -N",
// shown only to the attacker and only without CRIT), 55000-55099 mount, 57001-57099 tiễn thuật.
const FLAG = Object.freeze({
  CRIT: 1,
  MISS: 2,
  DEAD: 4,
  JUMP: 8,
  PURE: 16,
  ANQI_SILENT: 32,
  DOT: 64,
});
const S_ATTACK = 109;

// A hit that leaves the target at 0 HP carries DEAD: the client's landHit then plays the death at once
// (entityDied) instead of a hurt pose on a corpse; the S 111 that follows is ignored by an already-dead
// actor. A DOT tick never does: the client reads DOT first (landDot) and has no death path there.
function writeAttack(writer, { attacker, target, skill = 0, dmg = 0, flags = 0, hp = 0 }) {
  hp = Math.max(0, hp | 0);
  if (hp === 0 && !(flags & FLAG.DOT)) flags |= FLAG.DEAD;
  return writer
    .u32(attacker >>> 0)
    .u32(target >>> 0)
    .i32(skill | 0)
    .i32(dmg | 0)
    .u8(flags & 0xff)
    .i32(hp);
}

// Body offsets, for tests and tools that read the packet back.
const OFFSET = Object.freeze({
  attacker: 0,
  target: 4,
  skill: 8,
  dmg: 12,
  flags: 16,
  hp: 17,
  size: 21,
});

function readAttack(body) {
  return {
    attacker: body.readUInt32BE(0),
    target: body.readUInt32BE(4),
    skill: body.readInt32BE(8),
    dmg: body.readInt32BE(12),
    flags: body[16],
    hp: body.readInt32BE(17),
  };
}

module.exports = { FLAG, S_ATTACK, OFFSET, writeAttack, readAttack };
