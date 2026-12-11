// The JSON API: /lapi/* is the portal (auth/portal.cjs); /api/* is the game's own login, server list
// and character list. Response shapes are dictated by the client.
const fs = require('node:fs');
const crypto = require('node:crypto');
const { RESOURCE_KEY } = require('../paths.cjs');
const { newTicket } = require('../auth/portal.cjs');
const { publicOrigin, clientIp } = require('./request-info.cjs');

const MAX_BODY = 65536;
const MAX_ACCOUNT_LENGTH = 128;
// The one server this process is, as the client's server list describes it.
const SERVER_INFO = {
  state: 'open',
  id: 1000,
  no: 1,
  name: 'Local',
  label: 'S1',
  status: 1,
  load: 1,
  recommended: true,
  url: '/choi/',
  game: '/choi/',
  http: '',
  ws: '/ws',
};

const resourceConfig = () =>
  fs.existsSync(RESOURCE_KEY) ? JSON.parse(fs.readFileSync(RESOURCE_KEY)) : undefined;

// `services` holds the session stores and the portal, which bootstrap may replace.
function createGameApi({ services, characters, createPlayer, openLogin }) {
  const rolesOf = (account) => characters.all().filter((role) => role.account === account);

  async function newSession(account) {
    const token = crypto.randomBytes(24).toString('hex');
    await services.sessions.set(token, account);
    return token;
  }

  // Players arrive with a portal ticket. Name-only login exists for tests and offline dev (OPEN_LOGIN=1).
  async function login(input, json) {
    const { ticket } = input;
    const account =
      typeof ticket === 'string'
        ? await services.tickets.take(ticket)
        : openLogin
          ? input.account
          : undefined;
    if (!account && ticket === undefined && !openLogin)
      return json({ ok: false, error: 'Vui lòng đăng nhập bằng tài khoản và mật khẩu.' }, 401);
    if (typeof account !== 'string' || !account.trim() || account.length > MAX_ACCOUNT_LENGTH)
      return ticket !== undefined
        ? json({ ok: false, error: 'Vé vào máy chủ đã hết hạn, hãy chọn máy chủ lại.' }, 401)
        : json({ ok: false, error: 'account' }, 400);
    const token = await newSession(account);
    return json({
      ok: true,
      res: resourceConfig(),
      token,
      session: token,
      account,
      channels: [SERVER_INFO],
      servers: [SERVER_INFO],
      roles: rolesOf(account),
      channel: 1000,
      server: 1000,
      ws: '/ws',
    });
  }

  async function createCharacter(account, input, json) {
    const role = createPlayer({
      account: account || 'local',
      name: input.name,
      party: input.party,
      head: input.head,
    });
    characters.save();
    await characters.flush();
    return json({ ok: true, role, roles: rolesOf(role.account) });
  }

  async function gameRoute(pathname, input, bearer, json) {
    const account = await services.sessions.get(input.token || bearer);
    if (pathname.endsWith('/login')) return login(input, json);
    if (pathname.endsWith('/servers'))
      return json({ ok: true, servers: [SERVER_INFO], last: 1000 });
    if (!account && !pathname.endsWith('/random-name'))
      return json({ ok: false, error: 'session' }, 401);
    if (pathname.endsWith('/ticket')) {
      const ticket = newTicket();
      await services.tickets.set(ticket, account);
      return json({ ok: true, ticket, server: SERVER_INFO });
    }
    if (pathname.endsWith('/role/list'))
      return json({ ok: true, roles: rolesOf(account || 'local') });
    if (pathname.endsWith('/random-name'))
      return json({ ok: true, name: 'Thiếu Hiệp' + characters.nextId() });
    if (pathname.endsWith('/role/create')) return createCharacter(account, input, json);
    if (pathname.endsWith('/channel/select') || pathname.endsWith('/session/resume'))
      return json({
        ok: true,
        token: input.token,
        channel: SERVER_INFO,
        server: SERVER_INFO,
        ws: '/ws',
        roles: rolesOf(account || 'local'),
      });
    return json({ ok: false, error: 'unknown route' }, 404);
  }

  return async function handleApi(req, res, pathname, json) {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > MAX_BODY) return json({ ok: false }, 413);
    }
    const portalRoute = pathname.startsWith('/lapi/') ? pathname.slice(6) : null;
    if (req.method !== 'POST' && !(portalRoute && req.method === 'GET'))
      return json({ ok: false, error: 'method' }, 405);
    let input;
    try {
      input = raw ? JSON.parse(raw) : {};
    } catch {
      return json({ ok: false, error: 'json' }, 400);
    }
    if (!input || typeof input !== 'object' || Array.isArray(input))
      return json({ ok: false }, 400);
    const bearer = req.headers.authorization?.replace('Bearer ', '');
    if (!portalRoute) return gameRoute(pathname, input, bearer, json);
    const result = await services.portal.handle(
      portalRoute,
      req.method,
      input,
      bearer,
      clientIp(req),
      publicOrigin(req),
    );
    if (result.retryAfter) res.setHeader('Retry-After', String(result.retryAfter));
    return json(result.body, result.status);
  };
}

module.exports = { createGameApi, SERVER_INFO };
