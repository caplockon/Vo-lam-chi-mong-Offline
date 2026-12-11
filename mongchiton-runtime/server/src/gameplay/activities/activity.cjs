// Activity panel (Hoạt động), main.js `activity` module + chunk-JPJB2LUO (opcodes) + chunk-R7R6YKHH
// (readers), build 7c1bebf98598:
//   C950 BossInfo (no body)            → S970 Boss: str next, i32 secs, u8 n × {i32 id, str name,
//        u16 level, i32 model, str map, i32 sceneId, i16 x, i16 y, u8 percent (0 = chưa hiện),
//        str killer, i32 killerId, u8 killerOnline, str des, str skill}
//   C951 List u8 tab (1 ngày, 2 phó bản, 3 PK), u16 page → S971 List: u8 tab, u16 page, u16 pages,
//        u8 n × card (layout in chunk-R7R6YKHH `c`)
// Only the BOSS tab is filled: every row comes from verified data. The boss, its home map and its
// schedule are world.json `info` (bossId/bossName/time); the lair, grid point and portrait model
// (avatarId) are the play.volamcm.com reference tables. Percent is the live HP of the lair's boss.
// The card tabs answer with an empty page: the client ships no activity catalog and the card art ids
// (`res/ui/huodong/<activeId>.swf`) have no verified mapping to activities.
const worldScenes = require('../../../../resolved-data/world.json').scenes;
const points = require('../../../../resolved-data/volamcm/monster-points.json');
const models = require('../../../../resolved-data/volamcm/monster-models.json');

function bossRows() {
  const fuben = new Set(
      worldScenes.filter((worldScene) => worldScene.isFuben).map((worldScene) => worldScene.id),
    ),
    name = new Map(worldScenes.map((worldScene) => [worldScene.id, worldScene.name]));
  const rows = [];
  for (const worldScene of worldScenes) {
    const id = worldScene.info?.bossId,
      model = models[id];
    if (!id || !model || rows.some((row) => row.id === id)) continue;
    const lair = Object.entries(points)
      .map(([key, point]) => [Number(key), point.find((place) => place.monsterId === id)])
      .find(([key, place]) => place && !fuben.has(key));
    if (!lair) continue;
    const [sceneId, point] = lair;
    rows.push({
      id,
      name: model.name,
      model: model.avatarId,
      sceneId,
      map: name.get(sceneId) || '',
      x: point.gridX,
      y: point.gridY,
      times: String(worldScene.info.time || '')
        .split(',')
        .map((time) => time.trim())
        .filter((time) => /^\d{1,2}:\d{2}$/.test(time)),
      des:
        `Bản đồ: ${worldScene.name}.` +
        (worldScene.info.time ? ` Giờ xuất hiện: ${worldScene.info.time}.` : ''),
    });
  }
  return rows;
}

module.exports = function activity({
  send,
  clients,
  collision,
  actors = () => null,
  now = () => Date.now(),
}) {
  const rows = bossRows(),
    killers = new Map(),
    levels = new Map();
  const online = (id) =>
    [...clients].some((client) => client.readyState === 1 && client.role?.id === id);
  function level(row) {
    if (!levels.has(row.id)) {
      const grid = collision?.maps?.get(row.sceneId);
      levels.set(
        row.id,
        grid
          ? require('../monsters/monsters.cjs')
              .spawns(row.sceneId, grid)
              .find((spawn) => spawn.cfgId === row.id)?.level || 0
          : 0,
      );
    }
    return levels.get(row.id);
  }
  function percent(row) {
    const list = actors(row.sceneId);
    if (!list) return 100; // lair not loaded yet: the boss spawns with the first visitor
    const alive = [...list.values()].filter(
      (actor) => actor.cfgId === row.id && actor.hp > 0 && !actor.respawning,
    );
    if (!alive.length) return 0;
    return Math.max(1, Math.floor(100 * Math.max(...alive.map((actor) => actor.hp / actor.maxHp))));
  }
  // Next scheduled appearance (local server time) across the verified schedules.
  function next() {
    const date = new Date(now()),
      times = [...new Set(rows.flatMap((row) => row.times))];
    let best = null;
    for (const time of times) {
      const [hours, minutes] = time.split(':').map(Number),
        at = new Date(date);
      at.setHours(hours, minutes, 0, 0);
      if (at <= date) at.setDate(at.getDate() + 1);
      if (!best || at < best.at) best = { at, time };
    }
    return best
      ? { text: best.time, secs: Math.ceil((best.at - date) / 1000) }
      : { text: '', secs: 0 };
  }
  function boss(ws) {
    const upcoming = next();
    send(ws, 970, (writer) => {
      writer.str(upcoming.text).i32(upcoming.secs).u8(rows.length);
      for (const row of rows) {
        const killer = killers.get(row.id);
        writer
          .i32(row.id)
          .str(row.name)
          .u16(level(row))
          .i32(row.model)
          .str(row.map)
          .i32(row.sceneId)
          .i16(row.x)
          .i16(row.y)
          .u8(percent(row))
          .str(killer?.name || '')
          .i32(killer?.id || 0)
          .u8(killer && online(killer.id) ? 1 : 0)
          .str(row.des)
          .str('');
      }
    });
  }
  function killed(actor, killer) {
    const row = rows.find((row) => row.id === actor.cfgId && row.sceneId === actor.entity?.scene);
    const ws = row && [...clients].find((client) => client.role?.id === killer);
    if (ws) killers.set(row.id, { id: killer, name: ws.role.name });
  }
  function handle(ws, id, body) {
    if (id === 950) {
      if (ws.ready) boss(ws);
      return true;
    }
    if (id === 951) {
      if (ws.ready) send(ws, 971, (writer) => writer.u8(body[0]).u16(1).u16(1).u8(0));
      return true;
    }
    return false;
  }
  return { handle, killed, rows };
};
