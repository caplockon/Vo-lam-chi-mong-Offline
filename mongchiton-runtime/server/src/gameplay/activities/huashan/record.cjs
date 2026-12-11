// The saved Hoa Sơn record of a character: season score, wins, ammunition.
const { seasonKey } = require('./constants.cjs');

function createHuashanRecord({ now }) {
  function duelRecord(role) {
    const record = (role.huashan ||= {
      score: 0,
      season: 0,
      wins: 0,
      runs: 0,
      seasonMs: 0,
      line: 0,
      sword: 0,
      pulls: 0,
      prestige: 0,
      honor: 0,
      honorDay: 0,
      champion: 0,
      ammo: {},
    });
    const season = seasonKey(now());
    if (record.season !== season) {
      record.season = season;
      record.score = 0;
      record.wins = 0;
      record.runs = 0;
      record.seasonMs = 0;
      record.pulls = 0;
    }
    record.ammo ||= {};
    return record;
  }

  return { duelRecord };
}

module.exports = { createHuashanRecord };
