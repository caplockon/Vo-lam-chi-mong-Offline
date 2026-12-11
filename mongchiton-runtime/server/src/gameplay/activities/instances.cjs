// Private dungeon copies (phó bản). Protocol read out of the client's `instance` module (main.js,
// build 7c1bebf98598): opcode tables `qo` (C→S) and `bo` (S→C), readers CU/EU/SU/LU.
//   C650 List    i32 npcId                                  → S670 List
//   C651 Enter   i32 npcId, i32 mapId, u8 mode (1 thường, 3 Phó Bản Lệnh), u8 muc
//   C652 Reply   i32 askId, u8 1 đồng ý / 2 từ chối
//   C654 Portal  i16 x, i16 y   (sent by the client next to a port announced in S678 without flag 2)
//   S670 List    i32 npcId, u8 n × {i32 id, i32 mapId, str name, str tag, u32 tagColor, u16 levelMin,
//                u16 levelMax, u8 team, u8 rewardGrade, u16 entered, u16 max, u8 lenh, u8 flags
//                (1 vào được, 2 đã mở), str openTime, str des, u8 n × {i32 id, i32 count, str name}}
//   S671 Ask     i32 id, str name, u16 levelMin, u8 rewardGrade, u8 seconds, i32 leader, u8 head,
//                str guild, u16 max, u8 n × {i32 id, str name, u16 level, u8 party, u8 status}
//   S672 Status  i32 roleId, u8 status (1 đồng ý, 2 từ chối, 3 chưa trả lời)
//   S673 Countdown i32 askId, u8 seconds      S674 Fail str
//   S675 State   i32 id (0 = rời phó bản), str name, i32 elapsedMs, i32 lifeMs, u8 flags (1 dừng giờ,
//                4 đếm BOSS), u16 round, u16 rounds, i32 killed, i32 total, str goal, str hint
//   S678 Ports   i32 sceneId, u8 n × {i32 id, i16 x, i16 y, str name, u8 flags (1 mở, 2 không tự vào)}
// The NPC menu (S320, chunk-2VQ6R7QO `pe`) carries function 16 (`vU`), which opens the list panel.
// The protocol scene id never changes; each copy is a world place key `<scene>#<run>` (world.cjs).
// Catalog and every number in it: server/data/activities/instances.json (local rules are marked there).
const catalog = require('../../../data/activities/instances.json');
const { OPERATION, SERVER_PACKET, MODE_LENH, GUARDS } = require('./instances/constants.cjs');
const { createBorrowedMonsters } = require('./instances/borrowed-monsters.cjs');

module.exports = function instances({
  send,
  clients,
  save,
  world,
  scenes,
  collision,
  team = () => null,
  actors = () => null,
  drop = () => {},
  reward = () => 0,
  stop = () => {},
  alive = () => true,
  data = catalog,
  now = () => Date.now(),
}) {
  // Only offer dungeons whose every floor scene is actually loaded, so a chain that lives in an
  // optional scene layer (e.g. Tàng Kinh Các, build 29ee050459b0) is dropped cleanly when absent.
  const npc = data.npc,
    defs = data.dungeons.filter((dungeon) => dungeon.floors.every((floor) => scenes.has(floor)));
  const byMap = new Map(defs.map((definition) => [definition.floors[0], definition]));
  const floorScenes = new Set(defs.flatMap((definition) => definition.floors));
  const runs = new Map(),
    asks = new Map();
  let nextRun = 1,
    nextAsk = 1,
    swept = 0;
  const notice = (ws, text) => send(ws, SERVER_PACKET.notice, (writer) => writer.u8(1).str(text));
  const fail = (ws, text) => send(ws, SERVER_PACKET.fail, (writer) => writer.str(text));
  const online = (id) =>
    [...clients].find((client) => client.readyState === 1 && client.role?.id === id);
  const near = (role, x, y, distance) =>
    Math.max(Math.abs(role.x - x), Math.abs(role.y - y)) <= distance;
  const day = () => {
    const date = new Date(now());
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  };
  function daily(role) {
    // The client: "Số lượng tiêu hao sẽ bắt đầu tính lại vào 24:00" — counts reset at local midnight.
    if (role.instanceDaily?.day !== day()) role.instanceDaily = { day: day(), counts: {} };
    return role.instanceDaily.counts;
  }
  function walkable(sceneId, origin, avoid, min) {
    const grid = collision?.maps?.get(sceneId),
      scene = scenes.get(sceneId);
    if (!grid || !scene) return { x: origin.x, y: origin.y };
    for (let radius = 0; radius <= 30; radius++)
      for (let dx = -radius; dx <= radius; dx++)
        for (let dy = -radius; dy <= radius; dy++) {
          const x = origin.x + dx,
            y = origin.y + dy;
          if (x < 0 || y < 0 || x >= scene.w || y >= scene.h || grid.solid(x, y)) continue;
          if (avoid.some((place) => near({ x, y }, place.x, place.y, min - 1))) continue;
          return { x, y };
        }
    return { x: origin.x, y: origin.y };
  }
  const exits = (def, sceneId) =>
    (scenes.get(sceneId)?.trans || []).filter((portal) => !def.floors.includes(portal.target));
  // The closed gate to the next floor for floor index `i`. `nexts` (one [x,y] per floor, null on the
  // last) wins over a single uniform `next`; both are the enable:false next-floor portals from
  // volamcm/scenes.json. Thiên Quan uses a uniform next; Doanh Trại/Tàng Kinh Các vary by floor.
  const nextAt = (def, i) =>
    def.nexts
      ? Array.isArray(def.nexts[i])
        ? { x: def.nexts[i][0], y: def.nexts[i][1] }
        : null
      : def.next || null;
  // Players arrive two tiles clear of the floor's portals, next to the way out.
  function arrival(def, sceneId, nextPoint) {
    const portals = [...(scenes.get(sceneId)?.trans || []), ...(nextPoint ? [nextPoint] : [])];
    const scene = scenes.get(sceneId),
      origin = exits(def, sceneId)[0] || {
        x: Math.floor((scene?.w || 2) / 2),
        y: Math.floor((scene?.h || 2) / 2),
      };
    return walkable(sceneId, origin, portals, 2);
  }
  const npcHome = () => ({
    scene: npc.scene,
    ...walkable(
      npc.scene,
      scenes.get(npc.scene)?.npcs?.find((candidate) => candidate.id === npc.id) || { x: 0, y: 0 },
      [],
      0,
    ),
  });
  const { borrowSpecs, spawns } = createBorrowedMonsters({
    scenes,
    collision,
    data,
    near,
    nextAt,
    arrival,
  });

  for (const definition of defs)
    for (const [scene, spec] of Object.entries(definition.floorMonsters || {}))
      if (spec?.source === 'local-borrowed' && definition.floors.includes(Number(scene)))
        borrowSpecs.set(Number(scene), { def: definition, spec });

  function warp(ws, scene, point, place) {
    stop(ws);
    if (ws.entity) world.remove(ws.entity);
    ws.entity = null;
    ws.itemShop = null;
    ws.place = place;
    ws.placeAnnounced = false;
    Object.assign(ws.role, { scene, x: point.x, y: point.y });
    ws.ready = false;
    send(ws, 102, (writer) => writer.i32(scene).i16(point.x).i16(point.y).u8(0));
    save();
  }
  function floor(run, index) {
    let floor = run.floors[index];
    if (!floor) {
      const scene = run.def.floors[index];
      floor = run.floors[index] = {
        index,
        scene,
        place: { scene, key: `${scene}#${run.id}`, run: run.id, floor: index },
        total: null,
        killed: 0,
        cleared: false,
      };
    }
    return floor;
  }
  function total(floorState) {
    if (floorState.total === null) {
      const list = actors(floorState.place.key);
      if (!list) return 0;
      floorState.total = [...list.values()].filter(
        (monster) => monster.cfgId && !GUARDS.has(monster.cfgId),
      ).length;
      if (!floorState.total) floorState.cleared = true;
    }
    return floorState.total;
  }
  function state(ws) {
    const run = runs.get(ws.place?.run);
    if (!run) {
      send(ws, SERVER_PACKET.state, (writer) => writer.i32(0));
      return;
    }
    const floorState = floor(run, ws.place.floor),
      last = floorState.index === run.def.floors.length - 1;
    const goal = run.done
      ? 'Đã vượt ải! Ra cổng để rời phó bản.'
      : floorState.cleared
        ? last
          ? 'Đã vượt ải!'
          : 'Tầng đã sạch quái, đi vào cổng để sang tầng sau.'
        : 'Tiêu diệt toàn bộ quái trong phó bản.';
    const multi = run.def.floors.length > 1;
    send(ws, SERVER_PACKET.state, (writer) =>
      writer
        .i32(run.def.id)
        .str(run.def.name)
        .i32(Math.min(now() - run.start, run.life))
        .i32(run.life)
        .u8(run.done ? 1 : 0)
        .u16(multi ? floorState.index + 1 : 0)
        .u16(multi ? run.def.floors.length : 0)
        .i32(floorState.killed)
        .i32(total(floorState))
        .str(goal)
        .str(''),
    );
  }
  function ports(ws) {
    const run = runs.get(ws.place?.run);
    if (!run || ws.place.floor >= run.def.floors.length - 1) return;
    const floorState = floor(run, ws.place.floor),
      next = nextAt(run.def, floorState.index);
    if (!next) return;
    const to = scenes.get(run.def.floors[floorState.index + 1]);
    send(ws, SERVER_PACKET.ports, (writer) =>
      writer
        .i32(floorState.scene)
        .u8(1)
        .i32(floorState.scene * 10 + 1)
        .i16(next.x)
        .i16(next.y)
        .str(to?.name || '')
        .u8(floorState.cleared ? 1 : 0),
    );
  }
  const inside = (run) => [...run.members].map(online).filter((ws) => ws?.place?.run === run.id);
  const onFloor = (run, index) => inside(run).filter((ws) => ws.place.floor === index);

  function leave(ws, home = true, text) {
    const role = ws.role,
      record = role.dungeon,
      run = runs.get(ws.place?.run);
    run?.members.delete(role.id);
    delete role.dungeon;
    send(ws, SERVER_PACKET.state, (writer) => writer.i32(0));
    if (text) notice(ws, text);
    if (home) {
      const to = record?.home || npcHome();
      warp(ws, to.scene, to, null);
    } else ws.place = null;
    save();
  }
  function destroy(run) {
    runs.delete(run.id);
    for (const ws of inside(run)) leave(ws, true);
    for (const floor of run.floors) if (floor) drop(floor.place.key);
  }
  function problem(ws, def) {
    const role = ws.role;
    if (ws.place || role.dungeon) return 'đang ở trong phó bản.';
    if (!alive(ws)) return 'đã tử vong.';
    if ((role.level || 1) < def.levelMin) return `cần đạt cấp ${def.levelMin}.`;
    if ((daily(role)[def.id] || 0) >= def.daily) return 'đã hết lượt vào hôm nay.';
    return null;
  }
  function join(run, ws, index = 0) {
    const role = ws.role,
      counts = daily(role);
    counts[run.def.id] = (counts[run.def.id] || 0) + 1;
    role.dungeon = {
      run: run.id,
      id: run.def.id,
      home: { scene: role.scene, x: role.x, y: role.y },
    };
    run.members.add(role.id);
    const floorState = floor(run, index);
    warp(
      ws,
      floorState.scene,
      arrival(run.def, floorState.scene, nextAt(run.def, index)),
      floorState.place,
    );
  }
  function start(def, members, teamId) {
    const run = {
      id: nextRun++,
      def,
      team: teamId ?? null,
      start: now(),
      life: def.lifeMinutes * 60000,
      floors: [],
      members: new Set(),
      done: false,
      closeAt: 0,
    };
    runs.set(run.id, run);
    for (const ws of members) join(run, ws);
    return run;
  }

  function list(ws, npcId) {
    const counts = daily(ws.role);
    send(ws, SERVER_PACKET.list, (writer) => {
      writer.i32(npcId).u8(defs.length);
      for (const definition of defs)
        writer
          .i32(definition.id)
          .i32(definition.floors[0])
          .str(definition.name)
          .str('')
          .u32(0)
          .u16(definition.levelMin)
          .u16(0)
          .u8(0)
          .u8(0)
          .u16(counts[definition.id] || 0)
          .u16(definition.daily)
          .u8(0)
          .u8(3)
          .str(definition.openTime || 'Cả ngày')
          .str(definition.des || '')
          .u8(0);
    });
  }
  function enter(ws, npcId, mapId, mode) {
    const role = ws.role,
      def = byMap.get(mapId),
      npcRow = scenes.get(npc.scene)?.npcs?.find((candidate) => candidate.id === npc.id);
    if (
      !def ||
      npcId !== npc.id ||
      role.scene !== npc.scene ||
      !npcRow ||
      !near(role, npcRow.x, npcRow.y, 8)
    )
      return fail(ws, 'Hãy đến gặp Truyền Tống ở Tương Dương để vào phó bản.');
    if (mode === MODE_LENH) return fail(ws, 'Phó bản này không thể dùng Phó Bản Lệnh để vào');
    if ([...asks.values()].some((ask) => ask.members.includes(role.id)))
      return fail(ws, 'Đang chờ đội xác nhận vào phó bản.');
    const partyTeam = team(ws);
    // A teammate already inside: join that copy on the floor the team has reached.
    const running =
      partyTeam &&
      [...runs.values()].find(
        (run) => run.team === partyTeam.id && run.def === def && !run.done && run.members.size,
      );
    if (running) {
      const issue = problem(ws, def);
      if (issue) return fail(ws, `${role.name} ${issue}`);
      return join(running, ws, Math.max(...inside(running).map((peer) => peer.place.floor), 0));
    }
    const party = partyTeam
      ? partyTeam.members
          .map(online)
          .filter((peer) => peer?.ready && peer.role.scene === role.scene)
      : [ws];
    if (partyTeam && partyTeam.leader !== role.id && party.length > 1)
      return fail(ws, 'Ngươi không phải đội trưởng, không thể truyền tống phó bản');
    const members = [ws, ...party.filter((peer) => peer !== ws)];
    for (const member of members) {
      const issue = problem(member, def);
      if (issue) return fail(ws, `${member.role.name} ${issue}`);
    }
    if (members.length === 1) return start(def, members, partyTeam?.id);
    const ask = {
      id: nextAsk++,
      def,
      team: partyTeam.id,
      leader: role.id,
      members: members.map((member) => member.role.id),
      status: new Map(members.map((member) => [member.role.id, member === ws ? 1 : 3])),
      until: now() + data.askSecs * 1000,
      go: 0,
    };
    asks.set(ask.id, ask);
    for (const member of members)
      send(member, SERVER_PACKET.ask, (writer) => {
        writer
          .i32(ask.id)
          .str(def.name)
          .u16(def.levelMin)
          .u8(0)
          .u8(data.askSecs)
          .i32(role.id)
          .u8(role.head || 0)
          .str('')
          .u16(def.daily)
          .u8(members.length);
        for (const member of members)
          writer
            .i32(member.role.id)
            .str(member.role.name)
            .u16(member.role.level || 1)
            .u8(member.role.party || 0)
            .u8(ask.status.get(member.role.id));
      });
  }
  function cancelAsk(ask, text) {
    asks.delete(ask.id);
    for (const id of ask.members) {
      const peer = online(id);
      if (peer) fail(peer, text);
    }
  }
  function reply(ws, askId, yes) {
    const ask = asks.get(askId),
      id = ws.role.id;
    if (!ask || !ask.members.includes(id) || ask.go || ask.status.get(id) !== 3) return;
    ask.status.set(id, yes ? 1 : 2);
    for (const member of ask.members) {
      const peer = online(member);
      if (peer) send(peer, SERVER_PACKET.status, (writer) => writer.i32(id).u8(yes ? 1 : 2));
    }
    if (!yes) return cancelAsk(ask, `${ws.role.name} từ chối vào phó bản.`);
    if ([...ask.status.values()].every((value) => value === 1)) {
      ask.go = now() + data.countdownSecs * 1000;
      for (const member of ask.members) {
        const peer = online(member);
        if (peer)
          send(peer, SERVER_PACKET.countdown, (writer) =>
            writer.i32(ask.id).u8(data.countdownSecs),
          );
      }
    }
  }
  function launch(ask) {
    asks.delete(ask.id);
    const leader = online(ask.leader);
    if (!leader?.ready) return cancelAsk(ask, 'Đội trưởng đã rời đi, hủy vào phó bản.');
    const members = ask.members
      .map(online)
      .filter(
        (peer) => peer?.ready && peer.role.scene === leader.role.scene && !problem(peer, ask.def),
      );
    if (!members.includes(leader))
      return cancelAsk(ask, 'Đội trưởng không thể vào phó bản lúc này.');
    for (const id of ask.members)
      if (!members.some((member) => member.role.id === id)) {
        const peer = online(id);
        if (peer) fail(peer, 'Không thể vào phó bản lúc này.');
      }
    start(ask.def, members, ask.team);
  }

  function advance(ws, run) {
    const floorState = floor(run, ws.place.floor);
    if (!floorState.cleared) {
      notice(ws, 'Cổng chưa mở. Hãy tiêu diệt hết quái trên tầng này.');
      return;
    }
    const next = floor(run, floorState.index + 1);
    warp(ws, next.scene, arrival(run.def, next.scene, nextAt(run.def, next.index)), next.place);
  }
  function portal(ws, x, y) {
    const run = runs.get(ws.place.run),
      role = ws.role;
    if (!run || !ws.ready) return;
    const last = ws.place.floor >= run.def.floors.length - 1,
      next = last ? null : nextAt(run.def, ws.place.floor);
    if (next && near({ x, y }, next.x, next.y, 1) && near(role, next.x, next.y, 1))
      return advance(ws, run);
    const exit = exits(run.def, role.scene).find(
      (exit) => near({ x, y }, exit.x, exit.y, 1) && near(role, exit.x, exit.y, 1),
    );
    if (exit) leave(ws, true, 'Đã rời phó bản.');
  }
  function complete(run) {
    run.done = true;
    run.closeAt = now() + data.closeAfterClearSecs * 1000;
    for (const ws of inside(run)) {
      const levels = reward(ws.role, run.def.reward?.exp || 0, run.def.reward?.copper || 0);
      notice(
        ws,
        `Vượt phó bản ${run.def.name}: +${run.def.reward?.exp || 0} EXP, +${run.def.reward?.copper || 0} đồng.${levels ? ` Đạt cấp ${ws.role.level}!` : ''} Phó bản đóng sau ${data.closeAfterClearSecs} giây.`,
      );
    }
    save();
  }
  function clear(run, floorState) {
    floorState.cleared = true;
    if (floorState.index === run.def.floors.length - 1) complete(run);
    for (const ws of run.done ? inside(run) : onFloor(run, floorState.index)) {
      state(ws);
      ports(ws);
    }
  }
  // gameplay calls this instead of scheduling a respawn: dungeon monsters stay dead.
  function killed(monster) {
    const [, id] = String(monster.dungeon).split('#'),
      run = runs.get(Number(id));
    const floor = run?.floors.find((x) => x?.place.key === monster.dungeon);
    if (floor && !floor.cleared && monster.cfgId && !GUARDS.has(monster.cfgId)) {
      floor.killed++;
      if (floor.killed >= total(floor)) clear(run, floor);
      else for (const ws of onFloor(run, floor.index)) state(ws);
    }
    // The client drops corpses after 3 s; leave the world the same way.
    const timer = setTimeout(() => world.remove(monster.entity), 3000);
    timer.unref?.();
  }

  function sweep() {
    const currentTime = now();
    for (const ask of [...asks.values()]) {
      if (ask.go && currentTime >= ask.go) launch(ask);
      else if (!ask.go && currentTime >= ask.until)
        cancelAsk(ask, 'Hết thời gian xác nhận vào phó bản.');
    }
    for (const run of [...runs.values()]) {
      for (const id of [...run.members]) {
        const ws = online(id);
        if (!ws) {
          run.members.delete(id);
          continue;
        } // logged out: login() relocates
        if (ws.place?.run !== run.id) {
          run.members.delete(id);
          continue;
        }
        // Left by another route (town revive, travel, admin): drop the membership, keep them where they are.
        if (ws.role.scene !== ws.place.scene) leave(ws, false);
      }
      if (!run.members.size) destroy(run);
      else if (currentTime >= run.start + run.life) {
        for (const ws of inside(run)) leave(ws, true, 'Hết thời gian phó bản.');
        destroy(run);
      } else if (run.done && currentTime >= run.closeAt) {
        for (const ws of inside(run)) leave(ws, true, 'Phó bản đã đóng.');
        destroy(run);
      }
    }
  }
  function tick(ws) {
    if (now() - swept >= 250) {
      swept = now();
      sweep();
    }
    if (ws?.ready && ws.place && !ws.placeAnnounced && runs.has(ws.place.run)) {
      ws.placeAnnounced = true;
      const run = runs.get(ws.place.run),
        floorState = floor(run, ws.place.floor);
      // Every catalogued floor now spawns monsters (verified or borrowed), so its gate opens only when
      // they are all dead. Fallback only: a floor that still ends up with none (terrain missing,
      // placement found no ground) is clear on arrival, and on the final floor finishes the run.
      total(floorState);
      if (!floorState.resolved && floorState.total === 0) {
        floorState.resolved = true;
        clear(run, floorState);
      }
      state(ws);
      ports(ws);
    }
  }
  // Before the first S102 of a login: nobody wakes up inside a dungeon copy.
  function login(role) {
    const home = role.dungeon?.home || (floorScenes.has(role.scene) ? npcHome() : null);
    delete role.dungeon;
    if (home) Object.assign(role, { scene: home.scene, x: home.x, y: home.y });
  }
  function handle(ws, id, body) {
    const role = ws.role;
    if (id === OPERATION.talk) {
      if (body.length !== 4 || body.readInt32BE(0) !== npc.id || role.scene !== npc.scene)
        return false;
      const row = scenes.get(npc.scene)?.npcs?.find((candidate) => candidate.id === npc.id);
      if (!ws.ready || !row || !near(role, row.x, row.y, 8)) return false;
      send(ws, SERVER_PACKET.menu, (writer) =>
        writer
          .i32(npc.id)
          .i32(row.icon || 0)
          .i32(0)
          .u8(1)
          .i32(npc.func)
          .str(npc.funcName)
          .u8(0)
          .u8(0)
          .u8(0)
          .u8(1)
          .u8(0),
      );
      return true;
    }
    if (id === OPERATION.list) {
      if (ws.ready) list(ws, body.readInt32BE(0));
      return true;
    }
    if (id === OPERATION.enter) {
      if (ws.ready) enter(ws, body.readInt32BE(0), body.readInt32BE(4), body[8]);
      return true;
    }
    if (id === OPERATION.reply) {
      reply(ws, body.readInt32BE(0), body[4] === 1);
      return true;
    }
    const here = ws.place && ws.place.scene === role.scene;
    if (id === OPERATION.portal || (id === OPERATION.portalCore && here)) {
      if (here) portal(ws, body.readInt16BE(0), body.readInt16BE(2));
      return true;
    }
    if (id === OPERATION.travel && floorScenes.has(body.readInt32BE(0))) {
      notice(ws, 'Hãy vào phó bản qua Truyền Tống ở Tương Dương.');
      return true;
    }
    return false;
  }
  return { handle, tick, sweep, login, killed, spawns, runs, asks, floorScenes, catalog: data };
};
