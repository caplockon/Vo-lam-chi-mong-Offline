// Original client arena protocol — "Đấu trường" / Liên Đấu 3vs3 (client build 7c1bebf98598).
// Opcodes come from the `arena` store in main.js; body layouts from the reader functions it
// imports out of chunk-YGQD45YV.js (Xi/Ui/Wi/Gi/Ki/Ji/Zi/Ot). Panel text and the open hours
// are resolved-data/client-data/arena.json. Full table: docs/PROTOCOL-DAU-TRUONG.md.
const {
  CLIENT_PACKET,
  SERVER_PACKET,
  SIZES,
  KIND,
  YELLOW,
  BLUE,
  LOSE,
  WIN,
  DRAW,
  PENDING,
  AGREED,
  REFUSED,
  ARENA_SCENE,
  MIN_LEVEL,
  CONFIRM_MS,
  HOURS,
  balance,
  openAt,
} = require('./arena/constants.cjs');
const { createArenaRecord } = require('./arena/record.cjs');
const { createArenaBag } = require('./arena/bag.cjs');
const { createArenaBoards } = require('./arena/boards.cjs');

// Solo play (server/data/social/solo-rules.json `arena`, LOCAL): `bots` turns on bot opponents for a queue
// that cannot fill the seats. The rest of the deps only matter when it is on: `place(scene)` is the
// actor map the cast path hits, `hurt(ws,amount,by)` lands a bot's blow, `revive(ws)` stands a fallen
// player up in place, `stats(role)` sizes a bot, `appearance` draws it like the character it copies.
module.exports = ({
  send,
  clients,
  roles,
  save,
  writeItem,
  snapshot = () => {},
  resources = () => {},
  self = () => {},
  sheet = () => {},
  transfer = () => false,
  now = () => Date.now(),
  options = {},
  bots = null,
  place = () => null,
  world = null,
  collision = null,
  stats = () => ({}),
  hurt = () => false,
  revive = () => {},
  appearance = null,
  isStandIn = () => false,
}) => {
  const cfg = { ...balance, ...options };
  const notice = (ws, text, kind = 1) => send(ws, 112, (writer) => writer.u8(kind).str(text));
  let queue = [],
    offer = null,
    match = null,
    stepped = 0,
    matched = 0;
  const { state, level, perMin, caps, earn } = createArenaRecord({ now, cfg });

  const reader = (body) => {
    let offset = 0;
    const take = (count) => {
      if (offset + count > body.length) throw Error('arena length');
      const start = offset;
      offset += count;
      return start;
    };
    return {
      u8: () => body.readUInt8(take(1)),
      i16: () => body.readInt16BE(take(2)),
      u32: () => body.readUInt32BE(take(4)),
    };
  };
  const online = (ws) => (clients.has ? clients.has(ws) : [...clients].includes(ws));
  const seats = (match) => [...match.team.keys()];
  const humans = (match) => seats(match).filter((seat) => !seat.bot);
  const sideOf = (match, team) => seats(match).filter((ws) => match.team.get(ws) === team);
  const { prestige, rank, myRank } = createArenaBoards({ send, roles, cfg, state });

  const status = (ws, on, seconds = 0) =>
    send(ws, SERVER_PACKET.status, (writer) => {
      writer.u8(on ? 1 : 0);
      if (on) writer.i16(Math.max(0, Math.min(32767, seconds)));
    });
  const team = (ws, teamId) => send(ws, SERVER_PACKET.team, (writer) => writer.u8(teamId));
  const countdown = (ws, seconds) =>
    send(ws, SERVER_PACKET.countdown, (writer) => writer.u8(Math.max(0, Math.min(255, seconds))));
  const { bag, move, claim } = createArenaBag({
    send,
    save,
    writeItem,
    snapshot,
    resources,
    self,
    sheet,
    notice,
    state,
    prestige,
  });

  function confirm(ws, offer) {
    const leader = offer.seats[0].ws.role;
    // The guild slot stays empty: guild.cjs keeps membership outside the role object.
    send(ws, SERVER_PACKET.confirm, (writer) => {
      writer
        .u8(KIND)
        .str(leader.name)
        .i32(level(leader))
        .str('')
        .u8(leader.party || 0)
        .u8(leader.head || 0)
        .u8(offer.seats.length);
      for (const seat of offer.seats)
        writer
          .str(seat.ws.role.name)
          .i32(level(seat.ws.role))
          .u8(seat.ws.role.party || 0)
          .u8(offer.replies.get(seat.ws) ?? PENDING);
    });
  }
  // S927 InfoPk: no flag map, so the client renders the kill-count variant of the HUD.
  function info(match) {
    const remain = Math.max(0, Math.round((match.until - now()) / 1000));
    for (const ws of humans(match)) {
      const rate = perMin(ws.role);
      send(ws, SERVER_PACKET.infoPk, (writer) => {
        for (const teamColor of [YELLOW, BLUE]) {
          const side = sideOf(match, teamColor),
            kills = side.reduce((sum, player) => sum + match.stats.get(player).kills, 0);
          writer.i32(match.score[teamColor]).u8(Math.min(255, kills)).u8(side.length);
          for (const player of side) {
            const stat = match.stats.get(player);
            writer
              .str(player.role.name)
              .i32(stat.kills)
              .i32(stat.deaths)
              .u8(player.bot || online(player) ? 1 : 0);
          }
        }
        writer.i16(Math.min(32767, remain)).i32(rate.exp).i32(rate.qi);
      });
    }
  }
  // S928 ResultPk: rows, both sides' points, the winner, then this player's own outcome.
  function result(match, ws, mine, gain) {
    const playerState = state(ws.role),
      lim = caps(ws.role),
      rows = seats(match).sort(
        (x, y) => match.stats.get(y).kills - match.stats.get(x).kills || x.role.id - y.role.id,
      );
    send(ws, SERVER_PACKET.resultPk, (writer) => {
      writer.u8(rows.length);
      for (const row of rows) {
        const stat = match.stats.get(row),
          botRecord = row.bot ? { runs: 0 } : state(row.role);
        writer
          .str(row.role.name)
          .u8(match.team.get(row))
          .i32(botRecord.runs ? Math.floor((botRecord.wins / botRecord.runs) * 10000) : 0) // the client prints rate/100 as a percent
          .i32(stat.kills)
          .i32(stat.deaths)
          .u8(0);
      }
      writer.i32(match.score[YELLOW]).i32(match.score[BLUE]).u8(match.winner).u8(mine);
      writer
        .f64(gain.exp)
        .f64(playerState.today.exp)
        .f64(lim.exp)
        .i32(gain.qi)
        .i32(playerState.today.qi)
        .i32(lim.qi)
        .i32(gain.sw)
        .i32(playerState.today.sw)
        .i32(lim.sw);
    });
  }

  // --- matchmaking ------------------------------------------------------------------
  // Single-process server, no instancing (docs/ARCHITECTURE.md §8): one match at a time,
  // fought in the real scene 20215 rather than in a private copy.
  const queued = (ws) => queue.includes(ws);
  const offered = (ws) => !!offer && offer.seats.some((seat) => seat.ws === ws);
  const playing = (ws) => !!match && match.team.has(ws);
  function dequeue(ws, tell = true) {
    if (!queued(ws)) return;
    queue = queue.filter((player) => player !== ws);
    ws.arenaWait = undefined;
    if (tell && online(ws)) status(ws, false);
  }
  // Standing conditions: level, the forced-exit lockout and the open hours.
  function gate(ws) {
    const playerState = state(ws.role);
    if (level(ws.role) < MIN_LEVEL) return `Cần đạt cấp ${MIN_LEVEL} mới tham gia Liên Đấu 3vs3.`;
    if (playerState.lockedUntil > now())
      return `Bạn đã tự ý thoát trận, hãy chờ ${Math.ceil((playerState.lockedUntil - now()) / 60000)} phút.`;
    // A dungeon copy (instances.cjs) is no home to come back to after the match.
    if (ws.place) return 'Hãy rời phó bản trước khi báo danh Liên Đấu.';
    if (!openAt(now()))
      return 'Chưa tới giờ Liên Đấu: 01:00-02:00, 09:00-12:00, 14:00-17:00 và 22:30-23:30.';
    return null;
  }
  function why(ws) {
    if (playing(ws)) return 'Bạn đang ở trong đấu trường.';
    if (offered(ws)) return 'Đang chờ bạn trả lời lời mời thi đấu.';
    return gate(ws);
  }
  function cancelOffer(refusers) {
    if (!offer) return;
    const seats = offer.seats;
    offer = null;
    for (const seat of seats) {
      if (!online(seat.ws)) {
        dequeue(seat.ws, false);
        continue;
      }
      if (refusers.includes(seat.ws)) {
        dequeue(seat.ws);
        notice(seat.ws, 'Bạn đã huỷ báo danh Liên Đấu.', 0);
      } else notice(seat.ws, 'Ghép đối thủ thất bại, bạn vẫn đang trong hàng chờ.');
    }
  }
  function makeOffer() {
    const take = queue
      .filter((ws) => online(ws) && !gate(ws) && !playing(ws))
      .slice(0, cfg.perSide * 2);
    if (take.length < cfg.perSide * 2) {
      // Solo play (LOCAL): nobody else came within botWaitMs, so bots take the empty seats.
      if (bots?.bots && take.length && firstQueued(take) <= now() - bots.botWaitMs) botOffer(take);
      return;
    }
    offer = {
      seats: take.map((ws, i) => ({ ws, team: i % 2 ? BLUE : YELLOW })),
      replies: new Map(),
      until: now() + CONFIRM_MS,
    };
    for (const seat of offer.seats) confirm(seat.ws, offer);
  }
  const firstQueued = (list) => Math.min(...list.map((ws) => ws.arenaQueuedAt ?? now()));

  // --- bots (solo play, server/data/social/solo-rules.json `arena`, LOCAL) ------------------------
  let botSeq = 0;
  // A bot copies a saved character: closest in level, then the most DV Luận Kiếm; never the player,
  // never someone online, never a stand-in. With nobody suitable it mirrors the player.
  function template(ws, taken) {
    const playerLevel = level(ws.role),
      busy = new Set([...clients].map((client) => client.role?.id));
    const pool = roles()
      .filter(
        (role) =>
          role.id !== ws.role.id &&
          !busy.has(role.id) &&
          !taken.has(role.id) &&
          !isStandIn(role) &&
          Math.abs(level(role) - playerLevel) <= bots.botLevelRange,
      )
      .sort(
        (left, right) =>
          Math.abs(level(left) - playerLevel) - Math.abs(level(right) - playerLevel) ||
          (right.arena?.prestige || 0) - (left.arena?.prestige || 0) ||
          left.id - right.id,
      );
    return pool[0] || ws.role;
  }
  function makeBot(ws, taken) {
    const botTemplate = template(ws, taken);
    taken.add(botTemplate.id);
    const totals = stats(botTemplate) || {},
      id = bots.botIdBase + (++botSeq % 1000000);
    return {
      bot: true,
      template: botTemplate,
      role: {
        id,
        name: bots.botName.split('$0').join(botTemplate.name),
        level: level(botTemplate),
        party: botTemplate.party || 0,
        head: botTemplate.head || 0,
      },
      hpMax: Math.max(1, Math.floor((totals.hp || 100) * bots.botHpScale)),
      atk: Math.max(1, totals.atk || 10),
      d: null,
      nextStep: 0,
      nextAttack: 0,
      downAt: 0,
    };
  }
  // Humans alternate yellow/blue as usual; the blue side is topped up with bots so both are even.
  function botOffer(take) {
    const per = Math.max(1, Math.ceil(take.length / 2)),
      taken = new Set();
    const seatList = take.map((ws, i) => ({ ws, team: i % 2 ? BLUE : YELLOW }));
    while (seatList.length < per * 2) seatList.push({ ws: makeBot(take[0], taken), team: BLUE });
    offer = {
      seats: seatList,
      replies: new Map(seatList.filter((seat) => seat.ws.bot).map((seat) => [seat.ws, AGREED])),
      until: now() + CONFIRM_MS,
      bots: true,
    };
    // A ready check with nobody else to wait for passes on its own.
    if (take.length === 1) {
      offer.replies.set(take[0], AGREED);
      start();
      return;
    }
    for (const seat of offer.seats) if (!seat.ws.bot) confirm(seat.ws, offer);
  }
  function spot(origin, away) {
    const grid = collision?.maps?.get(ARENA_SCENE);
    if (!grid) return { x: origin.x, y: origin.y };
    for (let distance = away; distance >= 1; distance--)
      for (let dx = -distance; dx <= distance; dx++)
        for (let dy = -distance; dy <= distance; dy++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== distance) continue;
          const x = origin.x + dx,
            y = origin.y + dy;
          if (x >= 0 && y >= 0 && x < grid.w && y < grid.h && !grid.solid(x, y)) return { x, y };
        }
    return { x: origin.x, y: origin.y };
  }
  function spawnBot(arenaBot, origin) {
    const actors = place(ARENA_SCENE);
    if (!actors || !world) return;
    const template = arenaBot.template,
      at = spot(origin, 5 + (arenaBot.role.id % 3));
    const actor = {
      id: arenaBot.role.id,
      name: arenaBot.role.name,
      cfgId: 0,
      level: arenaBot.role.level,
      hp: arenaBot.hpMax,
      maxHp: arenaBot.hpMax,
      x: at.x,
      y: at.y,
      spawnX: at.x,
      spawnY: at.y,
      direction: 0,
      arenaBot: arenaBot,
    };
    // Drawn as a player (kind 1, the template's own look), so the copy looks like who it copies.
    actor.entity = {
      id: actor.id,
      actor: actor,
      scene: ARENA_SCENE,
      place: ARENA_SCENE,
      x: actor.x,
      y: actor.y,
      write: (writer) => {
        writer
          .u32(actor.id)
          .u8(1)
          .str(actor.name)
          .i32(0)
          .i32(template.body || 158)
          .u8(template.sex || 0)
          .u16(actor.level)
          .i16(actor.x)
          .i16(actor.y)
          .u8(actor.direction || 0)
          .i32(actor.hp)
          .i32(actor.maxHp)
          .u8(actor.hp <= 0 ? 1 : 0);
        if (appearance) appearance.write(writer, template);
        else writer.u8(0);
        writer.u16(0);
      },
    };
    arenaBot.d = actor;
    actors.set(actor.id, actor);
    world.add(actor.entity);
  }
  function removeBots(match) {
    const actors = place(ARENA_SCENE);
    for (const seat of seats(match).filter((seat) => seat.bot))
      if (seat.d) {
        world?.remove(seat.d.entity);
        actors?.delete(seat.d.id);
        seat.d = null;
      }
  }
  const alive = (ws) => (ws.role.combat?.hp ?? 1) > 0;
  const cheb = (left, right) => Math.max(Math.abs(left.x - right.x), Math.abs(left.y - right.y));
  function walk(actor, goal) {
    const options = [
      [-1, 0],
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
      .map(([dx, dy], i) => ({ x: actor.x + dx, y: actor.y + dy, i }))
      .filter(
        (step) => !collision || collision.canStep(ARENA_SCENE, actor.x, actor.y, step.x, step.y),
      );
    options.sort((left, right) => cheb(left, goal) - cheb(right, goal));
    const option = options[0];
    if (!option || cheb(option, goal) >= cheb(actor, goal)) return;
    // Same wire order as monster-ai.cjs: NW,N,NE,E,SE,S,SW,W.
    actor.direction = [7, 1, 3, 5, 0, 2, 4, 6][option.i];
    for (const peer of world.observers(actor.entity))
      send(peer, 105, (writer) =>
        writer
          .u32(actor.id)
          .u16(100)
          .i16(actor.x)
          .i16(actor.y)
          .u8(1)
          .u8(actor.direction << 4),
      );
    world.move(actor.entity, option.x, option.y);
    actor.x = option.x;
    actor.y = option.y;
  }
  // A side scores when the other side falls; the fallen stand up again after reviveSecs.
  function scored(killer, victim) {
    const killerTeam = match.team.get(killer);
    match.stats.get(killer).kills++;
    match.stats.get(victim).deaths++;
    match.score[killerTeam] += cfg.killScore;
    if (!killer.bot) {
      const add = earn(killer, { sw: cfg.killPrestige });
      match.gain.get(killer).sw += add.sw;
    }
    if (!victim.bot) match.down.set(victim, now());
    info(match);
    save();
  }
  function botDown(bot, killerId) {
    if (!match?.live || !match.team.has(bot)) return;
    bot.downAt = now();
    const killer = humans(match).find((ws) => ws.role.id === killerId);
    if (killer && match.team.get(killer) !== match.team.get(bot)) scored(killer, bot);
  }
  function botStep(timestamp) {
    const revive = (bots?.reviveSecs ?? 5) * 1000;
    for (const seat of seats(match).filter((seat) => seat.bot)) {
      const actor = seat.d;
      if (!actor) continue;
      if (actor.hp <= 0 || actor.respawning) {
        if (seat.downAt && timestamp - seat.downAt >= revive) {
          world.remove(actor.entity);
          actor.hp = actor.maxHp;
          actor.respawning = false;
          seat.downAt = 0;
          actor.x = actor.spawnX;
          actor.y = actor.spawnY;
          actor.entity.x = actor.x;
          actor.entity.y = actor.y;
          world.add(actor.entity);
        }
        continue;
      }
      const foes = humans(match)
        .filter(
          (ws) =>
            match.team.get(ws) !== match.team.get(seat) &&
            online(ws) &&
            ws.entity &&
            ws.role.scene === ARENA_SCENE &&
            alive(ws),
        )
        .sort((x, y) => cheb(actor, x.role) - cheb(actor, y.role));
      const target = foes[0];
      if (!target) continue;
      if (cheb(actor, target.role) > 1) {
        if (timestamp >= seat.nextStep) {
          seat.nextStep = timestamp + bots.botStepMs;
          walk(actor, target.role);
        }
        continue;
      }
      if (timestamp < seat.nextAttack) continue;
      seat.nextAttack = timestamp + bots.botAttackMs;
      for (const peer of world.observers(actor.entity))
        send(peer, 214, (writer) =>
          writer.u32(actor.id).i32(50000).u8(1).u32(target.role.id).u16(200),
        );
      const def = (stats(target.role) || {}).def || 0;
      const damage = Math.max(1, Math.floor((seat.atk + 10 - def * 0.2) * bots.botDamageScale));
      if (hurt(target, damage, { id: actor.id, name: actor.name })) scored(seat, target);
    }
  }
  // ---------------------------------------------------------------------------------------

  function start() {
    const seats = offer.seats,
      withBots = !!offer.bots;
    offer = null;
    match = {
      team: new Map(),
      score: { [YELLOW]: 0, [BLUE]: 0 },
      stats: new Map(),
      gain: new Map(),
      home: new Map(),
      until: now() + (withBots ? bots.matchMs : cfg.matchMs),
      minute: now(),
      winner: 0,
      over: 0,
      pk: new Map(),
      down: new Map(),
    };
    for (const { ws, team: team } of seats) {
      match.team.set(ws, team);
      match.stats.set(ws, { kills: 0, deaths: 0 });
      match.gain.set(ws, { exp: 0, qi: 0, sw: 0 });
      if (ws.bot) continue;
      match.home.set(ws, { scene: ws.role.scene, x: ws.role.x, y: ws.role.y });
      dequeue(ws, false);
      status(ws, false);
      countdown(ws, cfg.warmup);
    }
    match.enterAt = now() + cfg.warmup * 1000;
  }
  function enter() {
    for (const ws of humans(match)) {
      if (!match || match.over) return;
      if (!online(ws)) {
        drop(ws, false);
        continue;
      }
      transfer(ws, ARENA_SCENE);
      team(ws, match.team.get(ws));
      // The arena fixes PK on "Tổ đội" (S810 locked), so the client lets you hit the other side.
      match.pk.set(ws, ws.role.pkMode || 0);
      ws.role.pkMode = 1;
      send(ws, 0x32a, (writer) => writer.u8(1).u8(1));
      notice(ws, 'Vào Liên Đấu 3vs3 — hạ đối thủ nhiều hơn để thắng!', 0);
    }
    if (!match || match.over) return;
    const first = humans(match)[0];
    for (const seat of seats(match).filter((seat) => seat.bot))
      spawnBot(seat, first ? first.role : { x: 60, y: 40 });
    if (seats(match).some((seat) => seat.bot) && first)
      for (const ws of humans(match))
        notice(ws, 'Không đủ người chơi — đối thủ là bản sao do máy điều khiển.', 0);
    match.live = true;
    info(match);
  }
  // Leaving before the match is decided costs the 1 h lockout the client warns about.
  function drop(ws, forced = true) {
    if (!playing(ws) || ws.bot) return;
    const playerState = state(ws.role);
    if (forced && !match.over) {
      playerState.lockedUntil = now() + cfg.lockoutMs;
      save();
    }
    goHome(ws);
    match.team.delete(ws);
    match.stats.delete(ws);
    match.gain.delete(ws);
    match.home.delete(ws);
    match.down.delete(ws);
    if (!humans(match).length) {
      removeBots(match);
      match = null;
      return;
    }
    if (match.over) return;
    if (!sideOf(match, YELLOW).length || !sideOf(match, BLUE).length) finish();
  }
  function goHome(ws) {
    const back = match?.home.get(ws);
    if (online(ws)) {
      if (!alive(ws)) revive(ws);
      if (back && back.scene !== ws.role.scene) transfer(ws, back.scene);
      team(ws, 0);
      if (match?.pk.has(ws)) {
        ws.role.pkMode = match.pk.get(ws);
        match.pk.delete(ws);
        send(ws, 0x32a, (writer) => writer.u8(ws.role.pkMode).u8(0));
      }
    }
  }
  function finish() {
    const current = match;
    current.over = now();
    current.live = false;
    current.winner =
      current.score[YELLOW] === current.score[BLUE]
        ? 0
        : current.score[YELLOW] > current.score[BLUE]
          ? YELLOW
          : BLUE;
    for (const ws of humans(current)) {
      const playerState = state(ws.role),
        mine = !current.winner ? DRAW : current.team.get(ws) === current.winner ? WIN : LOSE;
      playerState.runs++;
      if (mine === WIN) playerState.wins++;
      const extra = earn(ws, { sw: mine === WIN ? cfg.winPrestige : cfg.consolePrestige });
      const gain = current.gain.get(ws);
      gain.sw += extra.sw;
      if (online(ws)) {
        result(current, ws, mine, gain);
        bag(ws);
        prestige(ws);
      }
      // Nobody reads the result panel from under a death prompt: stand the fallen up where they are.
      current.down?.delete(ws);
      if (online(ws)) revive(ws);
    }
    removeBots(current);
    save();
  }
  // One global step, not per socket: gameplay's tick calls this for every client.
  function step() {
    const currentTime = now();
    if (currentTime - stepped < 250) return;
    stepped = currentTime;
    if (offer && offer.until <= currentTime)
      cancelOffer(
        offer.seats
          .filter((seat) => (offer.replies.get(seat.ws) ?? PENDING) !== AGREED)
          .map((seat) => seat.ws),
      );
    queue = queue.filter((ws) => online(ws));
    for (const ws of [...queue]) {
      const bad = offered(ws) ? null : gate(ws);
      if (bad) {
        dequeue(ws);
        notice(ws, bad);
      }
    }
    if (!match && !offer && currentTime - matched >= cfg.matchEvery) {
      matched = currentTime;
      makeOffer();
    }
    const left = Math.max(0, Math.ceil((matched + cfg.matchEvery - currentTime) / 1000));
    for (const ws of queue)
      if (ws.arenaWait !== left) {
        ws.arenaWait = left;
        status(ws, true, left);
      }
    if (!match) return;
    if (!match.live) {
      if (!match.over && match.enterAt <= currentTime) enter();
    } else {
      // Pay whole arena minutes only, and never past the final whistle.
      const paid = Math.min(currentTime, match.until);
      while (paid - match.minute >= 60000) {
        match.minute += 60000;
        for (const ws of humans(match)) {
          const rate = perMin(ws.role),
            add = earn(ws, { exp: rate.exp, qi: rate.qi }),
            gain = match.gain.get(ws);
          gain.exp += add.exp;
          gain.qi += add.qi;
        }
        save();
      }
      // Fallen players stand up in place after reviveSecs (solo-rules.json, LOCAL), instead of walking home.
      const reviveMs = (bots?.reviveSecs ?? 5) * 1000;
      for (const [ws, at] of [...match.down])
        if (currentTime - at >= reviveMs) {
          match.down.delete(ws);
          if (online(ws) && !alive(ws) && ws.role.scene === ARENA_SCENE) revive(ws);
        }
      if (bots) botStep(currentTime);
      if (match.until <= currentTime) finish();
      else if (currentTime - (match.shown || 0) >= 2000) {
        match.shown = currentTime;
        info(match);
      }
    }
    if (match?.over && now() - match.over >= cfg.resultMs)
      for (const ws of humans(match)) drop(ws, false);
  }

  // --- inbound ----------------------------------------------------------------------
  function handle(ws, id, body) {
    if (id === CLIENT_PACKET.top10) return true; // declared by the client, never sent by this build
    if (SIZES[id] === undefined) return false;
    if (!ws.ready || !ws.role) return true;
    if (body.length !== SIZES[id]) throw Error('arena packet length');
    const packetReader = reader(body);
    if (id === CLIENT_PACKET.rank) {
      rank(ws, packetReader.u8());
      return true;
    }
    if (id === CLIENT_PACKET.myRank) {
      myRank(ws);
      return true;
    }
    if (id === CLIENT_PACKET.bag) {
      bag(ws);
      prestige(ws);
      return true;
    }
    if (id === CLIENT_PACKET.claim) {
      claim(ws);
      return true;
    }
    if (id === CLIENT_PACKET.bagMove) {
      const from = packetReader.i16(),
        where = packetReader.u8(),
        to = packetReader.i16();
      move(ws, from, where, to);
      return true;
    }
    if (id === CLIENT_PACKET.register) {
      if (packetReader.u8() !== KIND) return true;
      if (queued(ws)) {
        dequeue(ws);
        notice(ws, 'Đã huỷ báo danh Liên Đấu.', 0);
        return true;
      }
      const bad = why(ws);
      if (bad) {
        notice(ws, bad);
        return true;
      }
      queue.push(ws);
      ws.arenaQueuedAt = now();
      ws.arenaWait = Math.max(0, Math.ceil((matched + cfg.matchEvery - now()) / 1000));
      status(ws, true, ws.arenaWait);
      notice(ws, 'Đã báo danh Liên Đấu 3vs3, đang tìm đối thủ…', 0);
      return true;
    }
    if (id === CLIENT_PACKET.reply) {
      const kind = packetReader.u8(),
        agree = packetReader.u8();
      if (kind !== KIND || !offer || !offered(ws)) return true;
      offer.replies.set(ws, agree ? AGREED : REFUSED);
      if (!agree) {
        cancelOffer([ws]);
        return true;
      }
      for (const seat of offer.seats) if (online(seat.ws)) confirm(seat.ws, offer);
      if (offer.seats.every((seat) => offer.replies.get(seat.ws) === AGREED)) start();
      return true;
    }
    if (id === CLIENT_PACKET.exit) {
      if (playing(ws)) drop(ws, !match.over);
      else if (offered(ws)) cancelOffer([ws]);
      else dequeue(ws);
      return true;
    }
    // Flags and charms only exist on the cross-server flag battlefield (S924/S926, scene 20222),
    // which this server does not host; answer the client's progress bar with a refusal.
    if (id === CLIENT_PACKET.capture || id === CLIENT_PACKET.charm) {
      packetReader.u32();
      send(ws, SERVER_PACKET.captureResult, (writer) =>
        writer.u8(0).str('Chiến trường chiếm cờ liên server chưa có trên server local.'),
      );
      return true;
    }
    return false;
  }

  return {
    handle,
    login(ws) {
      state(ws.role);
      prestige(ws);
    },
    tick: step,
    logout(ws) {
      dequeue(ws, false);
      if (offered(ws)) cancelOffer([ws]);
      if (playing(ws)) drop(ws);
    },
    // The coordinator calls this from gameplay's PvP death path.
    kill(killer, victim) {
      if (!match?.live || !playing(killer) || !playing(victim)) return false;
      const killerTeam = match.team.get(killer),
        victimTeam = match.team.get(victim);
      if (killerTeam === victimTeam) return false;
      scored(killer, victim);
      return true;
    },
    // gameplay.killed() hands a fallen bot back here instead of scheduling a monster respawn.
    botDown: (actor, killerId) => botDown(actor.arenaBot, killerId),
    bots: () => (match ? seats(match).filter((seat) => seat.bot) : []),
    state: state,
    inArena: (ws) => !!match?.live && match.team.has(ws),
    pkLocked: (ws) => !!match?.pk?.has(ws),
    opcodes: { C: CLIENT_PACKET, S: SERVER_PACKET, SIZES },
  };
};
module.exports.SIZES = SIZES;
module.exports.HOURS = HOURS;
module.exports.balance = balance;
