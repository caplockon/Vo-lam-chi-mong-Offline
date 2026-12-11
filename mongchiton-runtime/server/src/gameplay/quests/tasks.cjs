// Nhiệm vụ (quests). Protocol decoded from the shipped client, build 7c1bebf98598:
// chunk-2VQ6R7QO (ids, constants, parsers), chunk-BL6TMPPL (quest panel/tracker), main.js (NPC dialog,
// TaskResult chaining, auto-pathing). The client ships no quest table: every definition, text and
// dialog arrives from the server in S 321 TaskInfo, and the client warns when a TaskUpdate arrives
// before its TaskInfo. Definitions therefore live in server/data/quests/tasks.json.
//
// Packets
//   C 300 Talk          i32 npcId                      open the NPC menu (answered with S 320)
//   C 301 Transfer      i32 npcId, i32 func            NPC teleport row (not handled here)
//   C 302 TaskAccept    i32 npcId, i32 taskId
//   C 303 TaskTalk      i32 npcId, i32 taskId          finish a kind-2 "Tìm" objective at that NPC
//   C 304 TaskComplete  i32 npcId, i32 taskId
//   C 305 TaskAbandon   i32 taskId
//   C 306 TaskDebug     u8 op (1 skip, 2 get), i32 taskId   tester buttons; refused
//   C 307 TaskAcceptable (empty)                       client asks once for the acceptable list
//   S 320 Menu      i32 npcId, i32 bigIcon, i32 shopType, u8 n×{i32 id, str name, u8 kind},
//                   u8 n×{i32 taskId, u8 state}, u8 n×{transfer row}, u8 face, u8 shopNeed
//                   menu task state: 0 nhận (accept), 1 đang làm (doing), 2 giao (hand in), 3 đối thoại (talk)
//   S 321 TaskInfo  the definition below, in field order (see writeInfo)
//   S 322 TaskUpdate i32 id, u8 state, u8 n×i32 counts
//                   state: 0 acceptable, 1 doing, 2 ready, 3 completed (removed), 4 abandoned (removed)
//   S 323 TaskMarks u16 n×{i32 npcId, u8 mark}        head marks 1..4 (effects eid2481/2479/2478/2476)
//   S 324 TaskResult u8 act, i32 taskId, u8 ok, i32 npcId
//                   act: 1 accept, 2 talk, 3 complete, 4 abandon. After act 2/3 with npcId the client
//                   re-sends C 300 and opens the hand-in (act 2) or the follow-up whose premise is the
//                   finished task (act 3), which is how chains continue at the same NPC.
//   S 325 TaskSelf  u8 party
//   S 326 Event     event NPC list (not used)
//
// Catalog schema (server/data/quests/tasks.json: an array of these). Fields marked [wire] are sent in S 321
// exactly as the client parses them; fields marked [server] never leave the server.
// {
//   "id": int32 [wire], "type": u8 [wire] (1 = chính tuyến/main, anything else = phụ tuyến/side),
//   "name": str [wire],
//   "level": u16 [wire]     minimum level to accept,
//   "upLevel": u16 [wire]   maximum level to accept, 0 = none,
//   "endLevel": u16 [wire]  level needed to hand in ("Cấp hoàn thành"), 0 = none,
//   "canAbandon": bool [wire], "premise": int32 [wire] id of the quest that must be completed first, 0 = none,
//   "acceptNpc"/"endNpc": {"id", "name", "sceneId", "sceneName", "x", "y"} [wire],
//   "exp": number [wire], "copper": number [wire],
//   "rewards": [{"id": item id, "count", "party": 0 = everyone or the party id that receives it,
//                "name", "icon"}] [wire], granted through the inventory catalog,
//   "objectives": [{"kind", "id", "need", "name", "sceneId", "sceneName", "x", "y"} [wire],
//                  plus optional [server] fields named per kind below],
//   "publishDes", "unEndDes", "endDes", "targetDes": str [wire] (may hold {link#scene:..,npc:..}..{/link}),
//   "dialogs": [{"type": 1 accept | 2 hand in | 3 talk, "npcId",
//                "pages": [{"speakerId", "speakerName", "speakerIcon", "text", "reply"}]}] [wire],
//   "repeat": "daily" [server, optional]  may be done again the next day (server local midnight),
//   "source": str [server, optional]      where the definition was captured
// }
// Objective kinds (from the tracker in chunk-BL6TMPPL):
//   1  Đánh bại  kill `need` monsters with cfgId `id` (in sceneId when set).
//   2  Tìm       talk to NPC `id` (C 303). `need` is 1.
//   3  Thu thập  hold `need` of item `id` in the bag; they are taken at hand-in. Optional [server]
//                "drop": {"monsters": [cfgId...], "chance": 0..1} makes those kills drop the item.
//   8  Bắt       own `need` mounts with horseId `id`.
//   9  Mua       hold `need` of item `id` (name is "a#b#display name"); not taken at hand-in.
//   51 Tích lũy nạp thẻ (recharge). There is no recharge system, so this only moves through event().
//   52, 53       generic condition shown as "name (Hoàn thành/Chưa xong)". Progress through event(),
//                or with the optional [server] "reach": {"sceneId", "x", "y", "radius"} (tiles) when the
//                player stands there.
const { KINDS, init, writeInfo, validate, loadCatalog } = require('./tasks/catalog.cjs');

const merchants = require('../items/merchants.cjs');

const MAX_ACTIVE = 30;
const NEAR = 8;

const ACT = { accept: 1, talk: 2, complete: 3, abandon: 4 };

function midnight(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}
// onComplete(ws, definition) runs after a hand-in is recorded: the side quests whose reward is a
// system rather than an item (508 Ám khí, 509 Cung, 510 Đan điền, all rewards:[]) are paid there.
module.exports = function ({
  send,
  save,
  scenes,
  reward,
  onChange,
  onComplete = () => {},
  inventory,
  definitions,
  now = Date.now,
  random = Math.random,
}) {
  const defs = validate(definitions || loadCatalog());
  const byId = new Map(defs.map((definition) => [definition.id, definition]));
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  function near(role, id) {
    return scenes
      .get(role.scene)
      ?.npcs?.find(
        (npc) =>
          npc.id === id && Math.max(Math.abs(npc.x - role.x), Math.abs(npc.y - role.y)) <= NEAR,
      );
  }
  function done(taskState, quest) {
    const completedAt = taskState.completed[quest.id];
    return !!completedAt && !(quest.repeat === 'daily' && completedAt < midnight(now()));
  }
  function available(role, quest) {
    const state = init(role);
    return (
      !state.active[quest.id] &&
      !done(state, quest) &&
      role.level >= (quest.level || 0) &&
      (!quest.upLevel || role.level <= quest.upLevel) &&
      (!quest.premise || !!state.completed[quest.premise])
    );
  }
  const held = (role, id) =>
    (role.inventory?.slots || [])
      .filter((item) => item.id === id && item.slot >= 100)
      .reduce((total, item) => total + item.count, 0);
  function at(role, place) {
    return (
      place &&
      role.scene === place.sceneId &&
      Math.max(Math.abs(role.x - place.x), Math.abs(role.y - place.y)) <= (place.radius ?? 1)
    );
  }
  function counts(role, quest) {
    const state = init(role).active[quest.id];
    return quest.objectives.map((objective, i) => {
      if (objective.kind === 3 || objective.kind === 9)
        return Math.min(objective.need, held(role, objective.id));
      if (objective.kind === 8)
        return Math.min(
          objective.need,
          (role.mounts?.list || []).filter((mount) => mount.horseId === objective.id).length,
        );
      if (objective.reach && at(role, objective.reach) && state) state.counts[i] = objective.need;
      return Math.min(objective.need, state?.counts?.[i] || 0);
    });
  }
  function ready(role, quest) {
    return (
      role.level >= (quest.endLevel || 0) &&
      counts(role, quest).every((count, i) => count >= quest.objectives[i].need)
    );
  }
  const talkPending = (role, quest, npc) => {
    const progress = counts(role, quest);
    return quest.objectives.some(
      (objective, i) =>
        objective.kind === 2 && objective.id === npc && progress[i] < objective.need,
    );
  };
  function stateOf(role, quest) {
    return init(role).active[quest.id] ? (ready(role, quest) ? 2 : 1) : 0;
  }
  function update(ws, quest, state) {
    const amounts =
      state === 0 || state > 2 ? quest.objectives.map(() => 0) : counts(ws.role, quest);
    send(ws, 322, (writer) => {
      writer.i32(quest.id).u8(state).u8(amounts.length);
      for (const amount of amounts) writer.i32(amount);
    });
  }
  function info(ws, quest) {
    send(ws, 321, (writer) => writeInfo(writer, quest));
  }
  function marks(ws) {
    const role = ws.role,
      state = init(role),
      map = new Map();
    for (const definition of defs) {
      if (available(role, definition)) map.set(definition.acceptNpc.id, 1);
      if (state.active[definition.id] && ready(role, definition)) map.set(definition.endNpc.id, 2);
    }
    send(ws, 323, (writer) => {
      writer.u16(map.size);
      for (const [id, mark] of map) writer.i32(id).u8(mark);
    });
  }
  // Sends every active or acceptable quest, and removes from the client what is neither any more
  // (an admin edit, a daily reset), since the client only drops a quest on update state 3 or 4.
  function sync(ws) {
    const role = ws.role,
      state = init(role),
      shown = new Set();
    for (const definition of defs)
      if (state.active[definition.id] || available(role, definition)) {
        info(ws, definition);
        update(ws, definition, stateOf(role, definition));
        shown.add(definition.id);
      }
    for (const id of ws.taskShown || [])
      if (!shown.has(id) && byId.has(id)) update(ws, byId.get(id), state.completed[id] ? 3 : 4);
    ws.taskShown = shown;
    ws.taskCounts = {};
    marks(ws);
  }
  function result(ws, act, id, ok, npc) {
    send(ws, 324, (writer) =>
      writer
        .u8(act)
        .i32(id)
        .u8(ok ? 1 : 0)
        .i32(npc || 0),
    );
  }
  function menu(ws, npc) {
    const role = ws.role,
      state = init(role),
      rows = [];
    for (const definition of defs) {
      if (state.active[definition.id]) {
        if (talkPending(role, definition, npc.id)) rows.push([definition, 3]);
        else if (definition.endNpc.id === npc.id && ready(role, definition))
          rows.push([definition, 2]);
        else if (definition.acceptNpc.id === npc.id || definition.endNpc.id === npc.id)
          rows.push([definition, 1]);
      } else if (definition.acceptNpc.id === npc.id && available(role, definition))
        rows.push([definition, 0]);
    }
    return rows.slice(0, 255);
  }
  function complete(ws, quest, npc) {
    const role = ws.role,
      state = init(role);
    if (!state.active[quest.id] || npc !== quest.endNpc.id || !near(role, npc))
      return 'Hãy đến đúng NPC trả nhiệm vụ.';
    if (role.level < (quest.endLevel || 0))
      return `Cần đạt cấp ${quest.endLevel} mới có thể trả nhiệm vụ.`;
    if (!ready(role, quest)) return 'Chưa hoàn thành mục tiêu nhiệm vụ.';
    const staged = JSON.parse(JSON.stringify(role));
    for (const objective of quest.objectives) {
      if (objective.kind !== 3) continue;
      let left = objective.need;
      for (const item of staged.inventory?.slots || [])
        if (item.slot >= 100 && item.id === objective.id && left) {
          const taken = Math.min(left, item.count);
          item.count -= taken;
          left -= taken;
        }
      if (left) return 'Không đủ vật phẩm để nộp.';
      staged.inventory.slots = staged.inventory.slots.filter((item) => item.count > 0);
    }
    for (const reward of quest.rewards) {
      if (reward.party && reward.party !== role.party) continue;
      if (!inventory.grant(staged, reward.id, reward.count))
        return 'Túi đồ đã đầy hoặc thiếu định nghĩa vật phẩm thưởng.';
    }
    if (!Number.isSafeInteger((role.copper || 0) + (quest.copper || 0)))
      return 'Vượt giới hạn tiền đồng.';
    if (staged.inventory) role.inventory = staged.inventory;
    reward(role, quest.exp || 0, quest.copper || 0);
    state.completed[quest.id] = now();
    delete state.active[quest.id];
    update(ws, quest, 3);
    if (quest.rewards.length || quest.objectives.some((objective) => objective.kind === 3))
      inventory.snapshot(ws);
    onChange(ws);
    onComplete(ws, quest);
    return null;
  }
  function handle(ws, id, body) {
    if (![300, 302, 303, 304, 305, 306, 307].includes(id)) return false;
    const length = { 300: 4, 302: 8, 303: 8, 304: 8, 305: 4, 306: 5, 307: 0 }[id];
    if (body.length !== length) throw Error('task packet length');
    if (!ws.ready) return true;
    const role = ws.role,
      state = init(role);
    if (id === 307) {
      sync(ws);
      return true;
    }
    if (id === 306) {
      notice(ws, 'Không mở lệnh bỏ qua nhiệm vụ.');
      return true;
    }
    if (id === 300) {
      const npc = near(role, body.readInt32BE());
      if (!npc) return false;
      const rows = menu(ws, npc);
      // A merchant without quests is answered by the shop handler (inventory.cjs). With quests, the shop row
      // goes in this menu too: quest 4061 needs an item bought from the very NPC that gives it.
      if (!rows.length && merchants.shopType(npc)) return false;
      for (const [quest] of rows) info(ws, quest);
      send(ws, 320, (writer) => {
        writer
          .i32(npc.id)
          .i32(npc.icon || 0)
          .i32(merchants.shopType(npc));
        merchants.writeShopRows(writer, npc).u8(rows.length);
        for (const [quest, status] of rows) writer.i32(quest.id).u8(status);
        writer.u8(0).u8(1).u8(0);
      });
      return true;
    }
    const npc = id === 305 ? 0 : body.readInt32BE(),
      tid = body.readInt32BE(id === 305 ? 0 : 4),
      quest = byId.get(tid);
    const act = { 302: ACT.accept, 303: ACT.talk, 304: ACT.complete, 305: ACT.abandon }[id];
    const fail = (text) => {
      notice(ws, text);
      result(ws, act, tid, false, npc);
      return true;
    };
    if (!quest) return fail('Không tìm thấy nhiệm vụ này.');
    if (id === 302) {
      if (npc !== quest.acceptNpc.id || !near(role, npc) || !available(role, quest))
        return fail('Chưa đủ điều kiện nhận nhiệm vụ.');
      if (Object.keys(state.active).length >= MAX_ACTIVE)
        return fail(`Chỉ có thể nhận ${MAX_ACTIVE} nhiệm vụ cùng lúc.`);
      state.active[tid] = { counts: quest.objectives.map(() => 0) };
      ws.taskShown?.add(tid);
      update(ws, quest, stateOf(role, quest));
    } else if (id === 305) {
      if (!state.active[tid] || !quest.canAbandon) return fail('Không thể bỏ nhiệm vụ này.');
      delete state.active[tid];
      update(ws, quest, 4);
    } else if (id === 303) {
      if (!state.active[tid] || !near(role, npc) || !talkPending(role, quest, npc))
        return fail('Hãy đến đúng NPC của nhiệm vụ.');
      quest.objectives.forEach((objective, i) => {
        if (objective.kind === 2 && objective.id === npc)
          state.active[tid].counts[i] = objective.need;
      });
      update(ws, quest, stateOf(role, quest));
    } else {
      const error = complete(ws, quest, npc);
      if (error) return fail(error);
    }
    save();
    result(ws, act, tid, true, npc);
    sync(ws);
    return true;
  }
  // Progress from the rest of the game: kind 1 kills (gameplay.cjs passes the monster cfgId), and any
  // other kind a module reports. A kill also rolls the drops of kind-3 objectives that name it.
  function event(ws, kind, id, scene, amount = 1) {
    const role = ws.role,
      state = init(role),
      touched = new Set();
    let bag = false;
    for (const [tid, entry] of Object.entries(state.active)) {
      const quest = byId.get(Number(tid));
      if (!quest) continue;
      quest.objectives.forEach((objective, i) => {
        if (
          objective.kind === kind &&
          objective.id === id &&
          (!objective.sceneId || objective.sceneId === scene) &&
          entry.counts[i] < objective.need
        ) {
          entry.counts[i] = Math.min(objective.need, entry.counts[i] + amount);
          touched.add(quest);
        }
        if (
          kind === 1 &&
          objective.kind === 3 &&
          objective.drop?.monsters?.includes(id) &&
          (!objective.sceneId || objective.sceneId === scene) &&
          held(role, objective.id) < objective.need &&
          random() < (objective.drop.chance ?? 1) &&
          inventory.grant(role, objective.id, 1)
        ) {
          bag = true;
          touched.add(quest);
        }
      });
    }
    if (bag) inventory.snapshot(ws);
    for (const quest of touched) update(ws, quest, stateOf(role, quest));
    if (touched.size) {
      save();
      marks(ws);
    }
  }
  // Per-tick: objectives counted from owned state (bag, stable, position) change without a packet.
  function refresh(ws) {
    const state = init(ws.role);
    ws.taskCounts ||= {};
    let changed = false;
    for (const id of Object.keys(state.active)) {
      const quest = byId.get(Number(id));
      if (!quest) continue;
      const signature = JSON.stringify([counts(ws.role, quest), ready(ws.role, quest)]);
      if (ws.taskCounts[id] !== signature) {
        ws.taskCounts[id] = signature;
        update(ws, quest, stateOf(ws.role, quest));
        changed = true;
      }
    }
    if (changed) {
      save();
      marks(ws);
    }
  }
  return {
    init,
    handle,
    sync,
    event,
    refresh,
    login(ws) {
      send(ws, 325, (writer) => writer.u8(ws.role.party || 0));
      sync(ws);
    },
    definitions: defs,
  };
};
module.exports.init = init;
module.exports.writeInfo = writeInfo;
module.exports.validate = validate;
module.exports.KINDS = KINDS;
module.exports.loadCatalog = loadCatalog;
