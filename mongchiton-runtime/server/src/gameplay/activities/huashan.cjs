// Original client protocol — "Hoa Sơn Luận Kiếm", the cross-server Luận Kiếm Đài (build 7c1bebf98598).
// Opcodes come from the `To` / `xo` maps in main.js (the `hslk` module registered with a97({name:'hslk'}));
// inbound layouts from the readers next to them (v$ / T$ / x$ / _$ / C$ / E$ / S$ / A$) plus the two cannon
// readers it shares with Bang Chiến (`D` / `g` in chunk-7OQ5SQ62.js). Text is resolved-data/client-data/hslk.json
// and arena.json; numbers that the client never carries are sampled in server/data/activities/huashan.json.
// Full table: docs/PROTOCOL-HOA-SON.md. Sibling system: arena.cjs, which owns 900–937 and the shared
// cross-server bag; this module never touches that range.
const {
  data,
  CLIENT_PACKET,
  SERVER_PACKET,
  SIZES,
  SCENE,
  REGISTRAR,
  MIN_LEVEL,
  ASK_PLAIN,
  ASK_LEADER_ELSEWHERE,
  ASK_LEADER_WENT,
  PULL_RANGE,
  CANNON_RANGE,
  LOCK_GRACE,
  balance,
  DAYS,
  FROM,
  CLOSE_TIME,
  openAt,
  closesAt,
  dayKey,
  cheb,
} = require('./huashan/constants.cjs');

const { reward } = require('../character/progression.cjs');
const { createHuashanRecord } = require('./huashan/record.cjs');
const { createHuashanBoards } = require('./huashan/boards.cjs');

module.exports = ({
  send,
  clients,
  roles,
  save,
  world,
  transfer = () => false,
  guildOf,
  earn,
  hurt,
  maxHp,
  grant,
  now = () => Date.now(),
  random = Math.random,
  options = {},
}) => {
  const cfg = { ...balance, ...options };
  const swords = data.swords,
    cannons = data.cannons;
  const swordOf = (type) => swords.find((sword) => sword.type === type);
  const cannonOf = (npc) => cannons.find((cannon) => cannon.npc === npc);
  const notice = (ws, text, kind = 1) => send(ws, 112, (writer) => writer.u8(kind).str(text));
  const online = (ws) => (clients.has ? clients.has(ws) : [...clients].includes(ws));
  const level = (role) => Math.max(1, role.level || 1);
  // Guild membership lives on the founder's role (guild.cjs keeps it out of the member's own object),
  // so the default accessor scans the roster rather than reaching into that module.
  const guild =
    guildOf ||
    ((role) =>
      roles()
        .map((x) => x.guildData)
        .find((guildRow) => guildRow?.members.some((member) => member.id === role.id)) || null);
  // Everything earned in the Luận Kiếm Đài lands in the shared cross-server package first
  // ("#竞技收益已全部进入跨服包裹，返回原服后可领"); arena.cjs's C909 is what pays it out. Without that dep
  // the EXP is credited straight to the character and the danh vọng is parked on the role.
  const pay =
    earn ||
    ((role, gain) => {
      if (gain.exp > 0) reward(role, gain.exp, 0);
      if (gain.prestige > 0) duelRecord(role).prestige += gain.prestige;
    });
  const hpMax = maxHp || ((ws) => 1000 + (level(ws.role) - 1) * 40);

  let session = null,
    stepped = 0;
  const { duelRecord } = createHuashanRecord({ now });

  const reader = (body) => {
    let offset = 0;
    const take = (count) => {
      if (offset + count > body.length) throw Error('huashan length');
      const start = offset;
      offset += count;
      return start;
    };
    return {
      u8: () => body.readUInt8(take(1)),
      i16: () => body.readInt16BE(take(2)),
      i32: () => body.readInt32BE(take(4)),
      u32: () => body.readUInt32BE(take(4)),
      str: () => {
        const length = body.readUInt16BE(take(2)),
          at = take(length);
        return body.toString('utf8', at, at + length).normalize('NFC');
      },
      end: () => {
        if (offset !== body.length) throw Error('huashan length');
      },
    };
  };

  // --- sword bookkeeping --------------------------------------------------------------
  const inside = (ws) => !!session && session.inside.has(ws);
  const holderOf = (type) => session?.held.get(type) || null;
  const swordHeldBy = (ws) => {
    for (const sword of swords) if (holderOf(sword.type)?.ws === ws) return sword;
    return null;
  };
  // Sampled: a sword lying on the ground is a monster-kind entity the client can target, exactly as the
  // client's own guard expects (`kind === aiO && k$[cfgId] !== undefined`).
  function spawn(sword, x = sword.x, y = sword.y, touched = false) {
    if (!session || session.ground.has(sword.type)) return;
    const groundSword = {
      id: sword.entityId,
      scene: SCENE,
      x,
      y,
      touched,
      write: (writer) =>
        writer
          .u32(sword.entityId)
          .u8(3)
          .str(sword.name)
          .i32(sword.cfgId)
          .i32(sword.model)
          .u8(0)
          .u16(1)
          .i16(groundSword.x)
          .i16(groundSword.y)
          .u8(0)
          .i32(1)
          .i32(1)
          .u8(0)
          .u8(0)
          .u16(0),
    };
    session.ground.set(sword.type, groundSword);
    if (world) world.add(groundSword);
  }
  function despawn(sword) {
    const groundSword = session?.ground.get(sword.type);
    if (!groundSword) return;
    session.ground.delete(sword.type);
    if (world) world.remove(groundSword);
  }
  function drop(sword, x, y) {
    if (!session) return;
    session.held.delete(sword.type);
    const groundX = Math.max(0, Math.min(data.w - 1, x ?? sword.x)),
      groundY = Math.max(0, Math.min(data.h - 1, y ?? sword.y));
    spawn(sword, groundX, groundY, true);
    guilds();
  }
  // The EXP multiplier the HUD shows is the one of the sword *this player's guild* holds
  // ("Số lần Exp của bang đang giữ Hiên Viên Kiếm"); without a guild only a sword in your own hands counts.
  function mine(ws) {
    const guildRow = guild(ws.role);
    let best = null;
    for (const sword of swords) {
      const holder = holderOf(sword.type);
      if (!holder) continue;
      const same = guildRow ? guild(holder.ws.role)?.id === guildRow.id : holder.ws === ws;
      if (same && (!best || sword.expRate > best.s.expRate)) best = { s: sword, h: holder };
    }
    return best;
  }
  // Sampled: concentric rings around the middle of the diamond pay more. Only the *existence* of a
  // position coefficient is captured ("Hệ số EXP vùng"), never its shape or value.
  function zoneRate(role) {
    for (const zone of data.zones)
      if (cheb(role.x, role.y, zone.x, zone.y) <= zone.radius) return zone.rate;
    return data.zoneRateDefault;
  }
  // Captured formula (hslk.json `#等级*等级*所在帮会持有轩辕剑经验倍数*所处论剑台位置经验倍数`):
  // level × level × swordRate × zoneRate, every second in the map. `expScale` is sampled on top, because
  // this server's level curve is a local formula (progression.cjs) and not the original's.
  function perSecond(ws) {
    const best = mine(ws),
      rate = best ? best.s.expRate : 1;
    return Math.max(
      0,
      Math.min(
        cfg.expCap,
        Math.floor(level(ws.role) ** 2 * rate * zoneRate(ws.role) * cfg.expScale),
      ),
    );
  }

  // --- outbound -----------------------------------------------------------------------
  function lines(ws) {
    const pop = session ? session.inside.size : 0;
    send(ws, SERVER_PACKET.lines, (writer) => {
      writer.u8(1).u8(1).str(data.lineName).i32(pop);
    });
  }
  const confirm = (ws, kind, leaderLine) =>
    send(ws, SERVER_PACKET.confirm, (writer) => {
      writer.u8(1).u8(kind);
      if (kind === ASK_LEADER_ELSEWHERE || kind === ASK_LEADER_WENT) writer.str(leaderLine || '');
    });
  function state(ws) {
    const on = inside(ws);
    send(ws, SERVER_PACKET.state, (writer) => {
      writer.u8(on ? 1 : 0);
      if (on) writer.u8(session.line).str(data.lineName).i16(data.portal.x).i16(data.portal.y);
    });
  }
  const lock = (ws, on, seconds = 0, text = '') =>
    send(ws, SERVER_PACKET.lock, (writer) => {
      writer.u8(on ? 1 : 0);
      if (on) writer.i16(Math.max(0, Math.min(32767, seconds))).str(text);
    });
  function hud(ws) {
    const best = mine(ws),
      rate = best ? best.s.expRate : 1,
      role = ws.role;
    const spent = Math.round((now() - (session.joined.get(ws) || now())) / 1000);
    send(ws, SERVER_PACKET.hud, (writer) => {
      writer
        .i16(rate)
        .str(best ? best.h.name : '')
        .i16(zoneRate(role))
        .f64(perSecond(ws))
        .i32(Math.max(0, spent))
        .u8(swords.length);
      for (const sword of swords) {
        const groundSword = session.ground.get(sword.type),
          holder = holderOf(sword.type);
        writer
          .u8(sword.type)
          .i16(holder ? (holder.x ?? sword.x) : groundSword ? groundSword.x : sword.x)
          .i16(holder ? (holder.y ?? sword.y) : groundSword ? groundSword.y : sword.y)
          .u8(holder ? 1 : 0);
      }
    });
  }
  // S2623 is the set of guilds that currently hold a sword; the client paints their members' names as allies.
  function guilds(ws) {
    const rows = [];
    for (const sword of swords) {
      const holder = holderOf(sword.type);
      const guildRow = holder && guild(holder.ws.role);
      if (guildRow && !rows.some((x) => x.id === guildRow.id))
        rows.push({ id: guildRow.id, name: guildRow.name });
    }
    const to = ws ? [ws] : [...(session?.inside || [])];
    for (const peer of to)
      if (online(peer))
        send(peer, SERVER_PACKET.guilds, (writer) => {
          writer.u8(Math.min(255, rows.length));
          for (const row of rows) writer.i32(row.id).str(row.name);
        });
  }
  const { board, rank, honorFor, myRank } = createHuashanBoards({
    send,
    roles,
    now,
    cfg,
    level,
    duelRecord,
  });

  function cannonInfo(ws, cannon) {
    const state = duelRecord(ws.role);
    send(ws, SERVER_PACKET.cannonInfo, (writer) =>
      writer
        .i32(cannon.npc)
        .i32(cannon.ammo)
        .i32(cannon.damage)
        .i16(cannon.miss)
        .i16(cannon.scope)
        .i32(state.ammo[cannon.ammo] || 0)
        .i32(cannon.price),
    );
  }

  // --- the session --------------------------------------------------------------------
  // No instancing (docs/ARCHITECTURE.md §8): one battlefield at a time, fought in the shared scene 20197.
  // The cross-server roster collapses to the single local one, so S2620 always offers exactly one line.
  function open() {
    session = {
      line: 1,
      until: closesAt(now()),
      began: now(),
      inside: new Set(),
      home: new Map(),
      joined: new Map(),
      paid: new Map(),
      held: new Map(),
      ground: new Map(),
      pulls: new Map(),
      shown: 0,
      fired: new Map(),
    };
    for (const sword of swords) spawn(sword);
  }
  function close() {
    const current = session;
    if (!current) return;
    for (const sword of swords) {
      const holder = current.held.get(sword.type);
      if (!holder) continue;
      const state = duelRecord(holder.ws.role);
      // Community-sourced: the sword is kept ("mang về máy chủ thật"), so the type is recorded on the role.
      state.wins++;
      state.sword = sword.type;
      // Captured: whoever holds Thần Kiếm at the whistle becomes "Thiên Hạ Đệ Nhất" until the next session ends.
      if (sword.type === 1) state.champion = now();
      if (online(holder.ws))
        notice(
          holder.ws,
          `Kết thúc Hoa Sơn Luận Kiếm — bạn giữ ${sword.name}` +
            (sword.type === 1 ? ', trở thành Thiên Hạ Đệ Nhất!' : '!'),
          0,
        );
    }
    current.held.clear();
    for (const sword of swords) despawn(sword);
    for (const ws of [...current.inside]) leave(ws);
    session = null;
    save();
  }
  // `home` has to be sampled before the transfer, or the way back would be scene 20197 itself.
  function join(ws, home = { scene: ws.role.scene, x: ws.role.x, y: ws.role.y }, counted = true) {
    const playerState = duelRecord(ws.role);
    if (counted) playerState.runs++;
    playerState.line = 1;
    session.inside.add(ws);
    session.home.set(ws, home);
    session.joined.set(ws, now());
    session.paid.set(ws, now());
    state(ws);
    guilds(ws);
    hud(ws);
    save();
  }
  function leave(ws, home = true) {
    if (!session || !session.inside.has(ws)) return;
    const held = swordHeldBy(ws);
    if (held) drop(held, ws.role.x, ws.role.y);
    const back = session.home.get(ws);
    const playerState = duelRecord(ws.role);
    playerState.seasonMs += Math.max(0, now() - (session.joined.get(ws) || now()));
    session.inside.delete(ws);
    session.home.delete(ws);
    session.joined.delete(ws);
    session.paid.delete(ws);
    session.pulls.delete(ws);
    session.fired.delete(ws);
    if (online(ws)) {
      if (home && back && ws.role.scene === SCENE) transfer(ws, back.scene);
      lock(ws, false);
      state(ws);
    }
    guilds();
    save();
  }
  // Standing conditions. No quest or dungeon gate (owner rule); the level gate and the open hours are captured,
  // the mount gate is community-sourced and therefore off by default.
  function gate(ws) {
    if (level(ws.role) < MIN_LEVEL)
      return `Cần đạt cấp ${MIN_LEVEL} mới vào Luận Kiếm Đài liên server.`;
    if (!openAt(now())) return 'Chưa tới giờ Hoa Sơn Luận Kiếm: 21:00-22:00 thứ Hai và thứ Năm.';
    if (cfg.requireMount ?? data.requireMount) {
      const owned = (ws.role.mounts?.list || []).some(
        (mount) => (mount.horseId || 0) >= (cfg.minMountModel ?? data.minMountModel),
      );
      if (!owned) return 'Cần có thú cưỡi Viêm Báo trở lên mới vào Luận Kiếm Đài.';
    }
    return null;
  }
  function pull(ws, objectId) {
    if (!inside(ws)) return;
    const sword = swords.find((sword) => sword.entityId === objectId);
    const groundSword = sword && session.ground.get(sword.type);
    if (!sword || !groundSword) {
      notice(ws, 'Hiên Viên Kiếm này đang có người giữ.');
      return;
    }
    if (cheb(ws.role.x, ws.role.y, groundSword.x, groundSword.y) > PULL_RANGE) {
      notice(ws, 'Hãy tới gần Hiên Viên Kiếm hơn.');
      return;
    }
    if (swordHeldBy(ws)) {
      notice(ws, 'Bạn đang giữ một thanh Hiên Viên Kiếm khác.');
      return;
    }
    const already = session.pulls.get(ws);
    if (already && already.until > now()) return;
    // Sampled: taking a sword someone has already carried this session is slower than lifting a fresh one.
    // Capped at the client's own 15 s auto-hide for the lock bar, or it would close before the pull lands.
    const ms = Math.min(LOCK_GRACE, groundSword.touched ? cfg.pullStealMs : cfg.pullMs);
    session.pulls.set(ws, { type: sword.type, until: now() + ms });
    lock(ws, true, Math.ceil(ms / 1000), 'Đang rút ' + sword.name);
  }
  function take(ws, sword) {
    const groundSword = session.ground.get(sword.type);
    if (!groundSword) return;
    despawn(sword);
    const state = duelRecord(ws.role);
    state.pulls++;
    session.held.set(sword.type, {
      ws,
      name: ws.role.name,
      x: ws.role.x,
      y: ws.role.y,
      since: now(),
    });
    lock(ws, false);
    notice(ws, `Bạn đã rút được ${sword.name}!`, 0);
    for (const peer of session.inside)
      if (peer !== ws && online(peer)) notice(peer, `${ws.role.name} đã rút được ${sword.name}.`);
    guilds();
    hud(ws);
    save();
  }

  // --- cannons -----------------------------------------------------------------------
  function buy(ws, cannon, count) {
    const state = duelRecord(ws.role);
    if (ws.role.scene !== SCENE) {
      notice(ws, 'Chỉ mua được đạn ngay tại pháo trong Luận Kiếm Đài.');
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > cfg.cannonMaxBuy) return;
    const have = state.ammo[cannon.ammo] || 0;
    if (have + count > cfg.ammoCap) {
      notice(ws, `Chỉ mang được tối đa ${cfg.ammoCap} viên đạn.`);
      return;
    }
    const cost = cannon.price * count;
    if ((ws.role.copper || 0) < cost) {
      notice(ws, `Không đủ đồng: cần ${cost}.`);
      return;
    }
    ws.role.copper -= cost;
    state.ammo[cannon.ammo] = have + count;
    save();
    send(ws, SERVER_PACKET.cannonBuy, (writer) => writer);
  }
  function fire(ws, cannon, x, y) {
    const refuse = (text) =>
      send(ws, SERVER_PACKET.cannonResult, (writer) => writer.u8(0).str(text));
    if (!inside(ws)) return refuse('Chỉ dùng được pháo trong Luận Kiếm Đài.');
    if (cheb(ws.role.x, ws.role.y, cannon.x, cannon.y) > CANNON_RANGE)
      return refuse('Hãy đứng cạnh pháo rồi khai hoả.');
    const state = duelRecord(ws.role);
    if ((state.ammo[cannon.ammo] || 0) < 1) return refuse('Hết đạn, hãy mua thêm.');
    const last = session.fired.get(ws) || 0;
    if (now() - last < cfg.cannonCooldownMs)
      return refuse(
        `Pháo còn hồi ${Math.ceil((cfg.cannonCooldownMs - (now() - last)) / 1000)} giây.`,
      );
    if (
      !Number.isInteger(x) ||
      !Number.isInteger(y) ||
      x < 0 ||
      y < 0 ||
      x >= data.w ||
      y >= data.h
    )
      return refuse('Toạ độ bắn không hợp lệ.');
    state.ammo[cannon.ammo]--;
    session.fired.set(ws, now());
    // Sampled: `miss` is the scatter radius, `scope` the blast radius, `damage` a percentage of max HP —
    // the percentage reading is captured from the panel's own wording ("Giảm $0% SL tối đa").
    const off = (count) => Math.round((random() * 2 - 1) * count);
    const targetX = Math.max(0, Math.min(data.w - 1, x + off(cannon.miss))),
      targetY = Math.max(0, Math.min(data.h - 1, y + off(cannon.miss)));
    const hits = [],
      dead = [];
    for (const peer of session.inside) {
      if (peer === ws || !online(peer)) continue;
      if (cheb(peer.role.x, peer.role.y, targetX, targetY) > cannon.scope) continue;
      const amount = Math.max(1, Math.floor((hpMax(peer) * cannon.damage) / 100));
      const died = hurt ? hurt(ws, peer, amount) : false;
      hits.push(peer.role.name);
      if (died) dead.push(peer.role.name);
    }
    send(ws, SERVER_PACKET.cannonResult, (writer) => {
      writer.u8(1).i32(cannon.ammo).i16(targetX).i16(targetY).i16(0).u16(hits.length);
      for (const name of hits) writer.str(name);
      writer.u16(dead.length);
      for (const name of dead) writer.str(name);
    });
    save();
  }

  // --- tick --------------------------------------------------------------------------
  // One global step, not per socket: gameplay's tick calls this for every client.
  function step() {
    const currentTime = now();
    if (currentTime - stepped < cfg.stepMs) return;
    stepped = currentTime;
    if (!session && openAt(currentTime)) open();
    if (!session) return;
    if (!openAt(currentTime) || session.until <= currentTime) {
      close();
      return;
    }
    // Anyone who walked, warped or died out of the scene stops counting.
    for (const ws of [...session.inside])
      if (!online(ws) || !ws.role || ws.role.scene !== SCENE) leave(ws, false);
    for (const [ws, pull] of [...session.pulls]) {
      if (!session.inside.has(ws)) {
        session.pulls.delete(ws);
        continue;
      }
      if (pull.until > currentTime) continue;
      session.pulls.delete(ws);
      const sword = swordOf(pull.type),
        groundSword = sword && session.ground.get(sword.type);
      if (!groundSword || cheb(ws.role.x, ws.role.y, groundSword.x, groundSword.y) > PULL_RANGE) {
        lock(ws, false);
        continue;
      }
      take(ws, sword);
    }
    // Holders carry their sword, so the HUD marker follows them.
    for (const [, holder] of session.held) {
      holder.x = holder.ws.role.x;
      holder.y = holder.ws.role.y;
    }
    let dirty = false;
    for (const ws of session.inside) {
      const paid = session.paid.get(ws) || currentTime;
      const seconds = Math.floor((currentTime - paid) / 1000);
      if (seconds <= 0) continue;
      session.paid.set(ws, paid + seconds * 1000);
      const own = swordHeldBy(ws);
      const exp = perSecond(ws) * seconds;
      const gain = {
        exp,
        prestige: own ? Math.floor((cfg.holdPrestigePerMinute * seconds) / 60) : 0,
      };
      pay(ws.role, gain);
      // Community-sourced: holding a sword, not killing, is what accrues the accumulated score.
      if (own) duelRecord(ws.role).score += own.score * seconds;
      dirty = true;
    }
    if (currentTime - session.shown >= cfg.hudEveryMs) {
      session.shown = currentTime;
      for (const ws of session.inside) if (online(ws)) hud(ws);
    }
    if (dirty) save();
  }

  // --- inbound -----------------------------------------------------------------------
  function handle(ws, id, body) {
    if (id === CLIENT_PACKET.honor) {
      // declared by the client, never sent by this build
      if (!ws.ready || !ws.role) return true;
      const row = board().find((x) => x.r.id === ws.role.id),
        state = duelRecord(ws.role);
      const count = row ? honorFor(row.rank) : 0;
      if (count > 0 && state.honorDay !== dayKey(now())) {
        state.honorDay = dayKey(now());
        state.honor += count;
        if (cfg.honorItem && grant) grant(ws.role, cfg.honorItem, count);
        notice(ws, `Nhận ${count} Lệnh Bài Vinh Dự.`, 0);
        save();
      } else notice(ws, 'Hôm nay không còn Lệnh Bài Vinh Dự để nhận.');
      myRank(ws);
      return true;
    }
    if (id === CLIENT_PACKET.rank) {
      if (!ws.ready || !ws.role) return true;
      if (body.length < 2 || body.readUInt16BE(0) + 2 !== body.length)
        throw Error('huashan rank length');
      rank(ws, reader(body).str().slice(0, 32));
      return true;
    }
    if (SIZES[id] === undefined) return false;
    if (!ws.ready || !ws.role) return true;
    if (body.length !== SIZES[id]) throw Error('huashan packet length');
    const packetReader = reader(body);
    if (id === CLIENT_PACKET.lines) {
      lines(ws);
      return true;
    }
    if (id === CLIENT_PACKET.myRank) {
      myRank(ws);
      return true;
    }
    if (id === CLIENT_PACKET.ask) {
      packetReader.u8();
      packetReader.end();
      const bad = gate(ws);
      if (bad) {
        notice(ws, bad);
        return true;
      }
      if (inside(ws)) {
        notice(ws, 'Bạn đang ở trong Luận Kiếm Đài.');
        return true;
      }
      // kind 2/3 need a guild leader already on another line; with one line there is never another one.
      confirm(ws, ASK_PLAIN);
      return true;
    }
    if (id === CLIENT_PACKET.enter) {
      packetReader.u8();
      packetReader.end();
      if (inside(ws)) {
        state(ws);
        return true;
      }
      const bad = gate(ws);
      if (bad) {
        notice(ws, bad);
        return true;
      }
      if (!session) open();
      const home = { scene: ws.role.scene, x: ws.role.x, y: ws.role.y };
      if (ws.role.scene !== SCENE && !transfer(ws, SCENE)) {
        notice(ws, 'Chưa thể truyền tống lúc này.');
        return true;
      }
      join(ws, home);
      notice(ws, 'Vào Luận Kiếm Đài — giữ Hiên Viên Kiếm để tích điểm!', 0);
      return true;
    }
    if (id === CLIENT_PACKET.leave) {
      packetReader.end();
      leave(ws);
      return true;
    }
    if (id === CLIENT_PACKET.pull) {
      const object = packetReader.u32();
      packetReader.end();
      pull(ws, object);
      return true;
    }
    if (id === CLIENT_PACKET.cannonInfo) {
      const cannon = cannonOf(packetReader.i32());
      packetReader.end();
      if (cannon) cannonInfo(ws, cannon);
      return true;
    }
    if (id === CLIENT_PACKET.cannonBuy) {
      const cannon = cannonOf(packetReader.i32()),
        count = packetReader.i32();
      packetReader.end();
      if (cannon) buy(ws, cannon, count);
      return true;
    }
    if (id === CLIENT_PACKET.cannonFire) {
      const cannon = cannonOf(packetReader.i32()),
        x = packetReader.i16(),
        y = packetReader.i16();
      packetReader.end();
      if (cannon) fire(ws, cannon, x, y);
      return true;
    }
    return false;
  }

  return {
    handle,
    // A player who disconnected inside the battlefield logs back in there, so put them on the roster again
    // rather than leaving them standing in a scene that pays nothing.
    login(ws) {
      duelRecord(ws.role);
      if (session && ws.role.scene === SCENE && !inside(ws) && !gate(ws)) {
        join(ws, { scene: data.portal.target, x: 0, y: 0 }, false); // the scene's only portal leads to 20002
        return;
      }
      state(ws);
    },
    tick: step,
    logout(ws) {
      leave(ws, false);
    },
    // The coordinator calls this from gameplay's PvP death path, like arena.kill.
    kill(killer, victim) {
      if (!session || !inside(killer) || !inside(victim) || killer === victim) return false;
      const state = duelRecord(killer.role);
      // Captured: "Đánh bại người chơi khác được điểm Danh vọng" (hslk.json rules canvas).
      state.score += cfg.killScore;
      pay(killer.role, { exp: 0, prestige: cfg.killPrestige });
      const held = swordHeldBy(victim);
      if (held) {
        drop(held, victim.role.x, victim.role.y);
        for (const ws of session.inside)
          if (online(ws)) notice(ws, `${held.name} đã rơi xuống đất!`);
      }
      if (online(killer)) hud(killer);
      save();
      return true;
    },
    state: duelRecord,
    inLine: (ws) => inside(ws),
    lines,
    // NPC 1680 "Ngự Sứ" in Tương Dương, function 29: the client turns that click into C2600.
    registrar: REGISTRAR,
    scene: SCENE,
    opcodes: { C: CLIENT_PACKET, S: SERVER_PACKET, SIZES },
  };
};
module.exports.SIZES = SIZES;
module.exports.balance = balance;
module.exports.data = data;
module.exports.schedule = { days: DAYS, from: FROM, to: CLOSE_TIME };
