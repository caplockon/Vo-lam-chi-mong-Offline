// Shots in combat: the ám khí that rides an attack, its kill counters, and bow fire.
const { HIDDEN_ATTR_ATK, UNSEAL_SCALE, HIDDEN_NOTICE, HIDDEN_STATE_MS } = require('./tables.cjs');
const { init, buffSpec } = require('./state.cjs');
const {
  hiddenRow,
  bowRow,
  hiddenFull,
  addHiddenProgress,
  hiddenDamage,
} = require('./progress.cjs');

function createWeaponShots({ send, save, world, random, now, notice, hiddenState, levelOk }) {
  // --- combat hooks -------------------------------------------------------------
  // Everyone who sees the owner, the owner included (world.observers lists the entity itself).
  const viewers = (ws) => new Set([ws, ...(ws.entity && world ? world.observers(ws.entity) : [])]);
  // Ám khí proc (intro0 "Ám khí sẽ tự động thi triển."): rolled once per attack the owner lands;
  // gameplay.cjs passes that attack's primary target and the other hostiles around.
  //   gates   owned, "Sử dụng ám khí" ticked, the row's coolMs (1300) since the last shot, and the
  //           row's tribLv / 10000 (the page shows "Tỷ lệ phát ra" = tribLv / 100 %).
  //   targets the primary first, then the nearest others within attackDis tiles, attackTargets in all.
  //   damage  At(atk, coef) = round(atk * coef / 10000), the "N% lực tấn công của nhân vật" the page
  //           promises (+1000 atk once attr is active, x1.1 once unsealed: LOCAL); it ignores defence.
  // Sends S792 (reader Ae: i32 level, u32 owner, u8 n × u32 target) and adds 1 độ luyện (intro1
  // " Mỗi lần phát ra ám khí, độ luyện sẽ tăng 1 điểm."). The hits themselves are S109 with skill =
  // the row's skillId (2001-2028), which the client labels "Ám khí -N" for the attacker only.
  function fire(ws, { atk = 0, primary = null, others = [] } = {}) {
    const role = ws.role,
      state = init(role),
      row = hiddenRow(state);
    if (!row || !state.hidden.use || !levelOk(ws, 'hidden')) return null;
    const currentTime = now();
    if (currentTime < (state.hidden.nextFireAt || 0)) return null;
    const dist = (enemy) => Math.max(Math.abs(enemy.x - role.x), Math.abs(enemy.y - role.y));
    const reach = (enemy) =>
      !!enemy && enemy.hp > 0 && !enemy.respawning && dist(enemy) <= row.attackDis;
    const targets = reach(primary) ? [primary] : [];
    for (const other of others.filter(reach).sort((left, right) => dist(left) - dist(right))) {
      if (targets.length >= row.attackTargets) break;
      if (!targets.some((target) => target.id === other.id)) targets.push(other);
    }
    if (!targets.length) return null;
    if (random() * 10000 >= row.tribLv) return null;
    state.hidden.nextFireAt = currentTime + row.coolMs;
    const base = Math.max(0, atk) + (state.hidden.attr ? HIDDEN_ATTR_ATK : 0);
    const damage = Math.max(
      1,
      Math.round(hiddenDamage(base, row.coef) * (state.hidden.unsealed ? UNSEAL_SCALE : 1)),
    );
    const packet = (writer) => {
      writer.i32(row.id).u32(role.id).u8(targets.length);
      for (const target of targets) writer.u32(target.id);
    };
    for (const peer of viewers(ws)) send(peer, 792, packet);
    const wasFull = hiddenFull(state);
    const step = addHiddenProgress(state, 1);
    if (step.levelUp) notice(ws, HIDDEN_NOTICE.levelUp);
    if (step.full && !wasFull) notice(ws, HIDDEN_NOTICE.bottleneck);
    if (
      step.levelUp ||
      step.full !== wasFull ||
      currentTime - (ws.hiddenStateAt || 0) >= HIDDEN_STATE_MS
    )
      hiddenState(ws);
    save();
    return {
      row,
      skill: row.skillId,
      damage,
      targets,
      buffs: row.buffs.map((id) => buffSpec(id, damage, role.id)).filter(Boolean),
    };
  }
  // An ám khí kill (its hit or its damage-over-time): achievements childKind 61 (monsters) / 62 (players).
  function counted(ws, kind) {
    const state = init(ws.role);
    if (kind === 'pvp') state.hidden.pvpKills++;
    else state.hidden.kills++;
    save();
  }
  // S793: kind 3 targets an entity, anything else a ground point.
  function bowFire(ws, { kind = 3, skill = 0, x = 0, y = 0, target = 0 } = {}) {
    const state = init(ws.role);
    if (!bowRow(state) || !state.bow.use) return false;
    const packet = (writer) => {
      writer.u8(kind).i32(skill).u32(ws.role.id);
      if (kind === 3) writer.u32(target);
      else writer.i16(x).i16(y);
    };
    for (const peer of viewers(ws)) send(peer, 793, packet);
    return true;
  }

  return { fire, counted, bowFire };
}

module.exports = { createWeaponShots };
