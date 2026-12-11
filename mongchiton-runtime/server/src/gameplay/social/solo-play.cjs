// Solo play: what the server does when an activity that needs a second person is played alone.
// Every number and name it uses is a LOCAL rule in server/data/social/solo-rules.json; docs/SOLO-PLAY.md
// lists, system by system, the requirement found and the fallback chosen.
//   consent(asker, target)  may the server answer for `target` (offline) on the asker's behalf?
//   standIns(ws)            the stand-in partner/master, created once when no other character exists
//   isStandIn(role)         a stand-in never logs in and is skipped by bot templates
// SOLO_RULES=<path> swaps in another copy of the file (a host's own choices, or a test's short timers).
const catalog = process.env.SOLO_RULES
  ? JSON.parse(require('node:fs').readFileSync(process.env.SOLO_RULES, 'utf8'))
  : require('../../../data/social/solo-rules.json');

module.exports = function solo({
  clients,
  roles,
  save,
  createRole = null,
  init = () => {},
  rules = catalog,
}) {
  const online = (id) => [...clients].some((client) => client.ready && client.role?.id === id);
  const isStandIn = (role) => !!role && role.account === rules.standIns?.account;
  // The asker is the only human playing right now.
  const alone = (ws) =>
    ![...clients].some(
      (client) => client !== ws && client.ready && client.role && client.role.id !== ws.role.id,
    );
  function consent(ws, target) {
    if (!target || target.id === ws.role.id || online(target.id)) return false;
    if (isStandIn(target)) return true;
    const mode = rules.offlineConsent;
    if (mode === 'always') return true;
    if (mode === 'off') return false;
    if (target.account && target.account === ws.role.account) return true;
    return mode === 'alone' && alone(ws);
  }
  // Stand-ins are created at login, once, and only when the save holds no other character at all.
  // They are plain saved characters on a reserved account that never logs in.
  function standIns(ws) {
    const cfg = rules.standIns,
      role = ws.role;
    if (!cfg?.enabled || !createRole || isStandIn(role)) return null;
    const others = roles().filter((player) => player.id !== role.id && !isStandIn(player));
    if (others.length) return null;
    const make = (row, level) => {
      let role = roles().find((x) => isStandIn(x) && x.name === row.name);
      if (!role) {
        role = createRole({
          account: cfg.account,
          name: row.name,
          party: row.party,
          head: row.head,
          sex: row.sex,
        });
        role.level = Math.max(1, level);
        init(role);
        save();
      }
      return role;
    };
    const want = (role.sex || 0) === 1 ? 0 : 1;
    const row = (cfg.partner || []).find((profile) => (profile.sex || 0) === want);
    const partner = row ? make(row, role.level || 1) : null;
    const master = cfg.master ? make(cfg.master, cfg.master.level || 60) : null;
    return { partner, master };
  }
  return { rules, alone, consent, standIns, isStandIn, online };
};
module.exports.rules = catalog;
