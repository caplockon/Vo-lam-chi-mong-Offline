// The stores behind login: game sessions, portal sessions, remembered logins and single-use tickets.
// They start in memory; connect() moves them to Redis and the characters to MySQL when configured.
const config = require('./config/index.cjs');
const { Sessions } = require('./persistence/sessions.cjs');
const { createPortal, TICKET_LENGTH } = require('./auth/portal.cjs');
const { SERVER_INFO } = require('./http/game-api.cjs');

const REMEMBER_MS = 30 * 24 * 3600 * 1000;
const TICKET_MS = 120000;

// One mutable object on purpose: whoever holds it sees the stores connect() puts in place.
function createServices() {
  return {
    draining: false,
    sqlStore: undefined,
    accounts: undefined,
    portal: undefined,
    sessions: new Sessions(config.sessionTtlMs),
    // Portal sessions (32 hex), remembered logins (64 hex, 30 days) and single-use game tickets (2 min).
    portalSessions: new Sessions(config.sessionTtlMs, 10000, { tokenLength: 32 }),
    rememberTokens: new Sessions(REMEMBER_MS, 50000, { tokenLength: 64 }),
    tickets: new Sessions(TICKET_MS, 10000, { tokenLength: TICKET_LENGTH }),
  };
}

async function connectServices(services, characters, env = process.env) {
  if (env.MYSQL_URL) {
    const { MysqlStore } = require('./persistence/mysql-store.cjs');
    services.sqlStore = MysqlStore.connect(env.MYSQL_URL);
    await characters.useMysql(services.sqlStore);
  }
  characters.repairLooks();
  if (env.REDIS_URL) {
    const { RedisSessions } = require('./persistence/redis-sessions.cjs');
    const sessions = await RedisSessions.connect(env.REDIS_URL, config.sessionTtlMs);
    Object.assign(services, {
      sessions,
      portalSessions: sessions.scope('mct:portal:', config.sessionTtlMs, 32),
      rememberTokens: sessions.scope('mct:remember:', REMEMBER_MS, 64),
      tickets: sessions.scope('mct:ticket:', TICKET_MS, TICKET_LENGTH),
    });
  }
  const { JsonAccounts, MysqlAccounts } = require('./auth/accounts.cjs');
  services.accounts = services.sqlStore
    ? new MysqlAccounts(services.sqlStore.pool)
    : new JsonAccounts(characters.database, characters.save);
  services.portal = createPortal({
    accounts: services.accounts,
    sessions: services.portalSessions,
    remember: services.rememberTokens,
    tickets: services.tickets,
    server: SERVER_INFO,
    roles: characters.all,
  });
}

async function closeServices(services) {
  await services.sqlStore?.close();
  await services.sessions.close?.();
}

module.exports = { createServices, connectServices, closeServices };
