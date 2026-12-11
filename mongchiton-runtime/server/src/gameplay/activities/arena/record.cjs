// The saved arena record of a character: prestige, weekly wins, pending rewards and their caps.
const { weekKey, dayKey } = require('./constants.cjs');

function createArenaRecord({ now, cfg }) {
  function state(role) {
    const record = (role.arena ||= {
      line: 1,
      prestige: 0,
      week: 0,
      day: 0,
      wins: 0,
      runs: 0,
      lockedUntil: 0,
      bag: [],
      pending: { exp: 0, prestige: 0, copper: 0, zhenqi: 0 },
      today: { exp: 0, qi: 0, sw: 0 },
    });
    const week = weekKey(now()),
      day = dayKey(now());
    if (record.week !== week) {
      record.week = week;
      record.prestige = 0;
      record.wins = 0;
      record.runs = 0;
    }
    if (record.day !== day) {
      record.day = day;
      record.today = { exp: 0, qi: 0, sw: 0 };
    }
    return record;
  }
  const level = (role) => Math.max(1, role.level || 1);
  const perMin = (role) => ({
    exp: cfg.expPerLevel * level(role),
    qi: cfg.qiPerLevel * level(role),
  });
  function caps(role) {
    const minutes = (cfg.matchMs / 60000) * cfg.dailyMatches,
      rate = perMin(role);
    return {
      exp: rate.exp * minutes,
      qi: rate.qi * minutes,
      sw: (cfg.winPrestige + cfg.killPrestige * cfg.perSide) * cfg.dailyMatches,
    };
  }
  // Everything earned goes into the cross-server package first; C909 pays it out.
  function earn(ws, gain) {
    const playerState = state(ws.role),
      lim = caps(ws.role),
      add = {};
    for (const key of ['exp', 'qi', 'sw']) {
      const want = Math.max(0, Math.floor(gain[key] || 0));
      add[key] = Math.min(want, Math.max(0, lim[key] - playerState.today[key]));
      playerState.today[key] += add[key];
    }
    playerState.pending.exp += add.exp;
    playerState.pending.zhenqi += add.qi;
    playerState.pending.prestige += add.sw;
    return add;
  }

  return { state, level, perMin, caps, earn };
}

module.exports = { createArenaRecord };
