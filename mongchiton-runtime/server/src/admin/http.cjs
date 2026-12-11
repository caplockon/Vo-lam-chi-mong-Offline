// Admin panel: the page at /admin/ and its JSON API at /admin-api/*.
// - Disabled (404) unless ADMIN_TOKEN is set to at least 16 characters, or ADMIN_LOCAL=1.
// - Only loopback clients by default: the site is plain HTTP, so the token must not cross the
//   network. Behind nginx, the client is X-Real-IP. Remote use: SSH tunnel, or ADMIN_REMOTE=1.
// - Requests carry "Authorization: Bearer <ADMIN_TOKEN>"; 10 failures per IP per 15 minutes → 429.
// - ADMIN_LOCAL=1 (run.sh / run.bat): no token. Ignored together with ADMIN_REMOTE=1. Without a
//   secret, the browser is the attack surface, so the Host must be localhost (DNS rebinding).
// - Every API request needs the X-VLCM-Admin header: a cross-site page cannot add it without a
//   CORS preflight, which this server never grants (CSRF).
// Edits run in this process on the live role objects, so they never race the checkpoint writer.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Limiter } = require('../auth/limiter.cjs');
const { hashPassword, validPassword, PASSWORD_MIN, PASSWORD_MAX } = require('../auth/accounts.cjs');
const skills = require('../../data/combat/skills.json');
const { ACTIONS, AdminError, int, HEAD_MIN, HEAD_MAX } = require('./actions.cjs');
const { createAdminCatalog } = require('./http/catalog.cjs');
const { createCharacterView } = require('./http/character-view.cjs');

const PAGE = path.join(__dirname, '../../public/admin.html');
const MIN_TOKEN = 16;
const LOOPBACK = /^(::ffff:)?127\.\d+\.\d+\.\d+$|^::1$/;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/i;
const HEADER = 'x-vlcm-admin';
const RELOGIN_NOTICE = 'Nhân vật vừa được quản trị viên cập nhật. Vui lòng vào lại game.';
const digest = (text) => crypto.createHash('sha256').update(String(text)).digest();
const skillById = new Map(skills.map((skill) => [skill.id, skill]));

module.exports = function createAdmin({
  token,
  allowRemote = false,
  local = false,
  roles,
  save,
  flush,
  init,
  grant,
  online,
  refresh,
  kick,
  notice,
  transfer,
  landing,
  scenes,
  accounts,
  createRole,
  removeRole,
  log = console.log,
}) {
  const open = local === true && !allowRemote;
  const hasToken = typeof token === 'string' && token.length >= MIN_TOKEN;
  const enabled = open || hasToken;
  const expected = hasToken ? digest(token) : null;
  const failures = new Limiter({ limit: 10, windowMs: 15 * 60 * 1000 });
  const { catalog } = createAdminCatalog({ scenes });
  const { summary, detail } = createCharacterView({ skillById, roles, init, online, scenes });

  function bearer(req) {
    const header = String(req.headers.authorization || '');
    return header.startsWith('Bearer ') ? header.slice(7) : '';
  }
  const authorized = (given) => open || crypto.timingSafeEqual(digest(given), expected);

  async function body(req) {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 65536) throw new AdminError('Dữ liệu quá lớn.');
    }
    if (!raw) return {};
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      throw new AdminError('JSON không hợp lệ.');
    }
    if (!input || typeof input !== 'object' || Array.isArray(input))
      throw new AdminError('JSON không hợp lệ.');
    return input;
  }

  // Runs one action on one role, persists it, then refreshes or re-logs the player if online.
  async function act(role, action, input, ip) {
    init(role);
    const ws = online(role),
      ctx = { roles, grant, relogin: false };
    let message;
    if (action === 'teleport') {
      const scene = int(input.scene, 1, 2 ** 31 - 1, 'Bản đồ');
      if (!scenes.has(scene)) throw new AdminError('Không có bản đồ này.');
      if (ws) {
        if (!ws.entity || !transfer(ws, scene))
          throw new AdminError(
            'Không dịch chuyển được lúc này (đang bay, bị khống chế hoặc chưa vào bản đồ).',
          );
      } else {
        const point = landing(scene);
        if (!point) throw new AdminError('Bản đồ này chưa có điểm đứng hợp lệ.');
        Object.assign(role, { scene }, point);
      }
      message = `Đã dịch chuyển tới ${scenes.get(scene).name} (${role.x}, ${role.y}).`;
    } else if (action === 'kick') {
      if (!ws) throw new AdminError('Nhân vật không online.');
      ctx.relogin = true;
      message = 'Đã đưa nhân vật ra khỏi game.';
    } else if (action === 'password') {
      if (!validPassword(input.password))
        throw new AdminError(`Mật khẩu cần ${PASSWORD_MIN}–${PASSWORD_MAX} ký tự.`);
      await accounts().setPassword(role.account, await hashPassword(input.password));
      message = `Đã đặt mật khẩu mới cho tài khoản ${role.account}.`;
    } else if (action === 'account-lock') {
      const store = accounts();
      if (typeof store.setLocked !== 'function')
        throw new AdminError('Kho tài khoản không hỗ trợ khóa.');
      const lock = input.locked !== false;
      if (lock && !(await store.get(role.account)))
        throw new AdminError(
          `Tài khoản ${role.account} chưa có mật khẩu nên chưa đăng nhập được; không cần khóa.`,
        );
      await store.setLocked(role.account, lock);
      // Locking takes a player offline: the session is dead, so the client cannot come back.
      if (lock) ctx.relogin = true;
      message = lock
        ? `Đã khóa tài khoản ${role.account}: không đăng nhập được cho tới khi mở khóa.`
        : `Đã mở khóa tài khoản ${role.account}.`;
    } else {
      const spec = ACTIONS[action];
      if (!spec) throw new AdminError('Thao tác không hợp lệ.');
      message = spec.run(role, input, ctx);
      if (!spec.live) ctx.relogin = true;
    }
    save();
    await flush();
    const safe = { ...input };
    if ('password' in safe) safe.password = '***';
    log(`[admin] ${ip} ${action} role=${role.id} (${role.name}) ${JSON.stringify(safe)}`);
    if (ws && action !== 'password') {
      if (ctx.relogin) {
        notice(ws, RELOGIN_NOTICE);
        kick(ws);
        message += ' Người chơi đang online đã được đưa ra để vào lại game.';
      } else if (action !== 'teleport') {
        refresh(ws);
        notice(ws, 'Nhân vật vừa được quản trị viên cập nhật.');
      }
    }
    return message;
  }

  // Creates a character on an existing account, the same shape /api/role/create builds.
  async function create(input, ip) {
    if (typeof createRole !== 'function')
      throw new AdminError('Máy chủ không hỗ trợ tạo nhân vật từ trang quản trị.');
    const account = String(input.account ?? '')
      .trim()
      .toLowerCase();
    if (!account) throw new AdminError('Cần tên tài khoản sở hữu nhân vật.');
    if (
      !roles().some((role) => String(role.account).toLowerCase() === account) &&
      !(await accounts().get(account))
    )
      throw new AdminError(
        `Tài khoản ${account} không tồn tại. Hãy đăng ký trước ở trang /dang-ky/.`,
      );
    const name = String(input.name ?? '').trim();
    if (
      !name ||
      name.length > 24 ||
      [...name].some((letter) => letter.charCodeAt(0) < 32 || letter.charCodeAt(0) === 127)
    )
      throw new AdminError('Tên: 1–24 ký tự, không chứa ký tự điều khiển.');
    if (roles().some((role) => role.name.toLowerCase() === name.toLowerCase()))
      throw new AdminError(`Tên "${name}" đã có nhân vật khác dùng.`);
    const role = createRole({
      account,
      name,
      party: int(input.party ?? 1, 1, 4, 'Phái'),
      head: int(input.head ?? 10, HEAD_MIN, HEAD_MAX, 'Kiểu đầu'),
      sex: int(input.sex ?? 0, 0, 1, 'Giới tính'),
    });
    init(role);
    save();
    await flush();
    log(`[admin] ${ip} role-create role=${role.id} (${role.name}) account=${account}`);
    return {
      message: `Đã tạo nhân vật ${role.name} (ID ${role.id}) cho tài khoản ${account}.`,
      role: detail(role),
    };
  }

  // Deletes a character for good. The name must be retyped, so a stray click cannot do it.
  async function destroy(role, input, ip) {
    if (typeof removeRole !== 'function')
      throw new AdminError('Máy chủ không hỗ trợ xóa nhân vật từ trang quản trị.');
    if (String(input.confirmName ?? '').trim() !== role.name)
      throw new AdminError(`Hãy nhập đúng tên "${role.name}" để xác nhận xóa.`);
    const ws = online(role);
    if (ws) {
      notice(ws, 'Nhân vật đã bị quản trị viên xóa.');
      kick(ws);
    }
    // A guild lives on its founder's role, so deleting the founder would take the guild with it.
    const own = roles()
      .map((role) => role.guildData)
      .filter(Boolean)
      .find((guild) => guild.members.some((member) => member.id === role.id));
    const founder = !!role.guildData;
    if (own) {
      if (founder) {
        for (const role of roles()) if (role.guildData?.id === own.id) delete role.guildData;
      } else own.members = own.members.filter((member) => member.id !== role.id);
    }
    const { id, name, account } = role;
    removeRole(role);
    save();
    await flush();
    log(`[admin] ${ip} delete role=${id} (${name}) account=${account}`);
    return (
      `Đã xóa vĩnh viễn nhân vật ${name} (ID ${id}) của tài khoản ${account}` +
      (own
        ? founder
          ? `; bang ${own.name} do nhân vật này lập nên đã giải tán`
          : `; đã rút khỏi bang ${own.name}`
        : '') +
      '.'
    );
  }

  async function api(req, res, route, ip) {
    const json = (payload, status = 200) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify(payload));
    };
    if (!allowRemote && !LOOPBACK.test(ip))
      return json(
        { ok: false, error: 'Trang quản trị chỉ mở cho truy cập từ chính máy chủ (localhost).' },
        403,
      );
    if (open && !LOCAL_HOST.test(String(req.headers.host || '')))
      return json({ ok: false, error: 'Hãy mở trang quản trị qua http://localhost.' }, 403);
    if (req.headers[HEADER] !== '1')
      return json({ ok: false, error: 'Thiếu header X-VLCM-Admin.' }, 403);
    const wait = failures.blocked(ip);
    if (wait) {
      res.setHeader('Retry-After', String(wait));
      return json({ ok: false, error: 'Sai mã quá nhiều lần, thử lại sau.' }, 429);
    }
    const given = bearer(req);
    if (!authorized(given)) {
      if (given) failures.hit(ip); // opening the page without a saved token is not a guess
      return json(
        { ok: false, error: given ? 'Mã quản trị không đúng.' : 'Cần mã quản trị.' },
        401,
      );
    }
    try {
      if (req.method === 'GET' && route === 'me') return json({ ok: true, open });
      if (req.method === 'GET' && route === 'catalog') return json({ ok: true, ...catalog });
      if (req.method === 'GET' && route === 'roles') {
        const lowerCase = String(new URL(req.url, 'http://x').searchParams.get('q') || '')
          .trim()
          .toLowerCase();
        const list = roles().filter(
          (role) =>
            !lowerCase ||
            String(role.id) === lowerCase ||
            role.name.toLowerCase().includes(lowerCase) ||
            String(role.account).toLowerCase().includes(lowerCase),
        );
        return json({ ok: true, total: list.length, roles: list.slice(0, 200).map(summary) });
      }
      if (req.method === 'POST' && route === 'role-create') {
        const { message, role } = await create(await body(req), ip);
        return json({ ok: true, message, role });
      }
      const match = /^roles\/(\d+)(?:\/([a-z-]+))?$/.exec(route);
      const role = match && roles().find((role) => role.id === Number(match[1]));
      if (match && !role) return json({ ok: false, error: 'Không tìm thấy nhân vật.' }, 404);
      if (match && req.method === 'GET' && !match[2]) {
        const row = await accounts().get(String(role.account).toLowerCase());
        return json({
          ok: true,
          role: { ...detail(role), accountKnown: !!row, accountLocked: !!row?.lockedAt },
        });
      }
      // Deleting removes the character, so there is no detail to send back afterwards.
      if (match && req.method === 'POST' && match[2] === 'delete') {
        const message = await destroy(role, await body(req), ip);
        return json({ ok: true, message, deleted: true });
      }
      if (match && req.method === 'POST' && match[2]) {
        const message = await act(role, match[2], await body(req), ip);
        const row = await accounts().get(String(role.account).toLowerCase());
        return json({
          ok: true,
          message,
          role: { ...detail(role), accountKnown: !!row, accountLocked: !!row?.lockedAt },
        });
      }
      return json({ ok: false, error: 'Không có API này.' }, 404);
    } catch (error) {
      if (error instanceof AdminError) return json({ ok: false, error: error.message }, 400);
      throw error;
    }
  }

  // Returns true when the request belonged to the admin panel.
  async function handle(req, res, pathname, ip) {
    if (
      pathname !== '/admin' &&
      !pathname.startsWith('/admin/') &&
      !pathname.startsWith('/admin-api/')
    )
      return false;
    if (!enabled) {
      res.writeHead(404);
      res.end('Not found');
      return true;
    }
    if (pathname === '/admin') {
      res.writeHead(301, { Location: '/admin/' });
      res.end();
      return true;
    }
    if (pathname === '/admin/') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Content-Security-Policy':
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'none'",
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      });
      res.end(fs.readFileSync(PAGE));
      return true;
    }
    if (pathname.startsWith('/admin-api/')) {
      await api(req, res, pathname.slice(11), ip);
      return true;
    }
    res.writeHead(404);
    res.end('Not found');
    return true;
  }

  return { enabled, open, handle, detail };
};
