// A socket takes a character (C1 hello) and lets it go again.
const { send } = require('./send.cjs');
const { KICK, kick } = require('./kick.cjs');

// body: u16 version | str token | i32 role id
function readHello(body) {
  const length = body.readUInt16BE(2);
  return {
    token: body.toString('utf8', 4, 4 + length),
    roleId: body.readInt32BE(4 + length),
  };
}

// `owners` maps a role id to the socket playing it.
function createLogin({ services, characters, clients, owners, world, gameplay, enterScene }) {
  // Logout work for one socket, run once: on its close event, or at once when a newer login of the same
  // role takes over (then the old socket's late close event must not touch the new session).
  function detach(ws) {
    if (ws.detached) return;
    ws.detached = true;
    clients.delete(ws);
    if (ws.role) {
      gameplay.social.logout(ws);
      for (const system of [gameplay.mentor, gameplay.wedding, gameplay.arena, gameplay.huashan])
        system.logout(ws);
      gameplay.questSpawns.logout(ws);
    }
    gameplay.meditation.stop(ws);
    gameplay.jump.stop(ws);
    gameplay.death.stop(ws);
    if (ws.role && owners.get(ws.role.id) === ws) {
      owners.delete(ws.role.id);
      if (ws.entity) world.remove(ws.entity);
    }
    ws.entity = null;
    ws.ready = false;
    if (ws.role) {
      characters.save();
      characters.flush().catch((error) => console.error('logout save', error.code || 'failed'));
    }
  }

  // The same role logged in again (a second tab, or a reconnect while the old socket is
  // half-open): the newest login wins. The old one is told why (its client then stops
  // reconnecting, so two tabs cannot keep taking the role from each other) and detached now.
  function replaceOldLogin(ws, role) {
    const old = owners.get(role.id);
    if (old && old !== ws) {
      detach(old);
      kick(old, KICK.replaced, 'Replaced by a new login');
    }
    owners.set(role.id, ws);
  }

  function startPlaying(ws, role) {
    send(ws, 101, (writer) =>
      writer.u32(role.id).str(role.name).u8(role.sex).i32(role.body).f64(Date.now()).u8(0),
    );
    delete role.meditating;
    gameplay.init(role);
    gameplay.death.login(role);
    gameplay.instances.login(role);
    gameplay.self(ws);
    gameplay.sheet(ws);
    gameplay.catalog(ws);
    gameplay.inventory.login(ws);
    enterScene(ws);
  }

  // Returns true once the socket plays the character; otherwise it was closed and the rest of the
  // batch must not be processed.
  async function login(ws, body) {
    const { token, roleId } = readHello(body);
    const role = characters.all().find((candidate) => candidate.id === roleId);
    const refuse = (text, reason) => {
      kick(ws, text, reason);
      return false;
    };
    if (!role) return refuse(KICK.noRole, 'Invalid session');
    if ((await services.sessions.get(token)) !== role.account)
      return refuse(KICK.expired, 'Invalid session');
    const expires = await services.sessions.expiresAt(token);
    if (ws.readyState !== 1) return false;
    if (expires <= Date.now()) return refuse(KICK.expired, 'Session expired');
    if (ws.role) return refuse(KICK.inUse, 'Role already connected');
    replaceOldLogin(ws, role);
    ws.sessionToken = token;
    ws.sessionExpires = expires;
    ws.role = role;
    startPlaying(ws, role);
    return true;
  }

  return { login, detach };
}

module.exports = { createLogin };
