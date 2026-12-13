// Wire layout from chunk-GUVND3HU (gt/Tt/tt), build 7c1bebf98598.
const { growth, models, init, addMount, model, ridden } = require('./mounts/records.cjs');
// A mount soul "(Hồn)" item is kind 12 and shares its id with the mount it turns into
// (item 12131 Hắc Mã Hiếm (Hồn) -> mount 12131 Hắc Mã (Hiếm)); its desc says clicking it gives the mount.
const MOUNT_SOUL_KIND = 12;
// Only Long Lân at Thần quality can evolve to Truyền Thuyết (1343).
const LONG_LAN_THAN = 12642;
const { createMountPackets } = require('./mounts/packets.cjs');
const { createMountCapture } = require('./mounts/capture.cjs');
const { createMountGrowth } = require('./mounts/growth-actions.cjs');

module.exports = function ({
  send,
  save,
  onChange,
  canRide = () => true,
  speed,
  world,
  inventory,
  combat,
  wildDefinitions = [],
  now = Date.now,
  random = Math.random,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  const { list, state, info, fightState } = createMountPackets({ send, speed, inventory, now });
  const { practice, growthAction, pill, illusion } = createMountGrowth({
    send,
    inventory,
    now,
    notice,
    info,
    changed,
    random,
  });

  function changed(ws) {
    save();
    list(ws);
    state(ws);
    fightState(ws);
    inventory?.snapshot(ws);
    onChange(ws);
  }
  const { spawnWild, cancel, captureValid, capture } = createMountCapture({
    send,
    save,
    canRide,
    world,
    wildDefinitions,
    now,
    notice,
    list,
  });

  function handle(ws, id, body) {
    if (id === 2520) {
      if (body.length !== 5) throw Error('mount illusion length');
      if (ws.ready) illusion(ws, body[0], body.readInt32BE(1));
      return true;
    }

    if ([1762, 1763, 1764, 1765].includes(id)) return pill(ws, id, body);
    if (id === 357 || id === 354) return capture(ws, id, body);
    const sizes = {
      351: 4,
      352: 0,
      353: 4,
      1760: 6,
      1761: 6,
      1346: 9,
      2080: 4,
      1340: 4,
      1341: 5,
      1342: 7,
      1343: 4,
      1344: 5,
      1345: 1,
      1347: 5,
    };
    if (sizes[id] === undefined) return false;
    if (body.length !== sizes[id]) throw Error('mount packet length');
    if (!ws.ready) return true;
    const state = init(ws.role);
    if (id === 2080) {
      const mount = state.list.find((mount) => mount.id === state.fightId);
      if (mount) combat?.cast(ws, mount, body.readInt32BE());
      return true;
    }
    if (id === 352) {
      state.rideId = 0;
      changed(ws);
      return true;
    }
    if (id === 1345) {
      const rules = growth.rules;
      if (body[0] === 0) {
        send(ws, 1353, (writer) =>
          writer.u8(0).u8(state.maxSlot).i32(rules.slotItem).u16(rules.slotCount),
        );
        return true;
      }
      if (body[0] !== 1 || state.maxSlot >= rules.maxSlots) {
        notice(ws, 'Chuồng đã đạt giới hạn.');
        return true;
      }
      const err = growth.pay(ws.role, 0, [[rules.slotItem, rules.slotCount]]);
      if (err) notice(ws, err);
      else {
        state.maxSlot++;
        changed(ws);
        notice(ws, 'Đã mở thêm ô thú cưỡi (miễn phí trên bản local).');
        send(ws, 1353, (writer) =>
          writer.u8(1).u8(state.maxSlot).i32(rules.slotItem).u16(rules.slotCount),
        );
      }
      return true;
    }
    let mid = body.readInt32BE(),
      mount = state.list.find((mount) => mount.id === mid);
    if (id === 351 && mid === -1) mount = state.list[0];
    if (!mount) {
      notice(ws, 'Không tìm thấy thú cưỡi của bạn.');
      return true;
    }
    if (id === 1340) {
      info(ws, mount);
      return true;
    }
    if (id === 351) {
      if (!canRide(ws)) {
        notice(ws, 'Không thể cưỡi khi đang nhảy, bị khống chế hoặc đã tử vong.');
        return true;
      }
      if ((ws.role.level || 1) < 1) return true;
      if (state.fightId === mount.id) {
        notice(ws, 'Cất thú trợ chiến trước khi cưỡi.');
        return true;
      }
      state.rideId = mount.id;
      changed(ws);
      return true;
    }
    if (id === 353) {
      if (state.rideId === mount.id || state.fightId === mount.id) {
        notice(ws, 'Cất thú cưỡi trước khi thả.');
        return true;
      }
      state.list = state.list.filter((value) => value !== mount);
      save();
      list(ws);
      return true;
    }
    if (id === 1343) {
      if (mount.god || mount.horseId !== LONG_LAN_THAN) {
        notice(ws, 'Cần Long Lân phẩm Thần để tiến hóa Truyền Thuyết.');
        return true;
      }
      if (now() < (state.nextActionAt || 0)) return true;
      state.nextActionAt = now() + 500;
      const err = growth.pay(ws.role, 50000, [[1227, 1]]);
      if (err) notice(ws, err);
      else {
        mount.horseId = 12662;
        mount.god = true;
        changed(ws);
        info(ws, mount);
      }
      return true;
    }
    if (id === 1347) {
      const tab = body[4],
        i = tab - 3;
      if (!mount.god || i < 0 || i > 3 || mount.apt[i] >= 1000) {
        notice(ws, 'Chưa đủ điều kiện nâng tư chất Thần.');
        return true;
      }
      if (now() < (state.nextActionAt || 0)) return true;
      state.nextActionAt = now() + 500;
      const err = growth.pay(ws.role, 1000, [[1227, 1]]);
      if (err) notice(ws, err);
      else {
        mount.apt[i] = Math.min(1000, mount.apt[i] + 10);
        changed(ws);
        info(ws, mount);
      }
      return true;
    }
    if (id === 1344) {
      if (body[4] > 1 || (body[4] === 1 && state.rideId === mount.id)) {
        notice(ws, 'Cần xuống ngựa trước khi xuất chiến.');
        return true;
      }
      state.fightId = body[4] ? mount.id : 0;
      changed(ws);
      return true;
    }
    if (id === 1341) {
      practice(ws, mount, body[4]);
      return true;
    }
    if (id === 1342) {
      if (now() < (state.nextActionAt || 0)) return true;
      state.nextActionAt = now() + growth.rules.actionDelayMs;
      const tab = body[4],
        err = growthAction(ws, mount, tab, body.readInt16BE(5));
      // A string is a refusal (nothing spent); { failed } spent the materials on a failed roll;
      // { ok, text } is a success with its own message.
      const ok = !err || err.ok === true;
      if (ok || err.failed) {
        changed(ws);
        info(ws, mount);
      }
      send(ws, 1352, (writer) =>
        writer
          .i32(mount.id)
          .u8(tab)
          .u8(ok ? 1 : 0)
          .str(err?.text || err?.failed || err || 'Nâng cấp thú cưỡi thành công.'),
      );
      practice(ws, mount, tab);
      return true;
    }
    if (id === 1760 || id === 1761) {
      const err = inventory?.mountGear(ws, mount, body.readInt16BE(4), id === 1760);
      if (err) notice(ws, err);
      else {
        changed(ws);
        info(ws, mount);
      }
      return true;
    }
    notice(ws, 'Tính năng thú này chưa có đủ dữ liệu.');
    return true;
  }
  function isMountSoul(itemId) {
    return Boolean(models[itemId]) && itemDefinition(itemId)?.kind === MOUNT_SOUL_KIND;
  }
  // Refusal texts are LOCAL.
  function useMountSoul(ws, item) {
    const role = ws.role,
      need = itemDefinition(item.id).limitGrade || 0,
      state = init(role);
    if ((role.level || 1) < need) return notice(ws, `Cấp ${need} mới có thể dùng vật phẩm này.`);
    if (state.list.length >= state.maxSlot)
      return notice(ws, 'Chuồng thú đã đầy, hãy mở thêm ô hoặc thả bớt thú.');
    const mount = addMount(role, item.id);
    item.count--;
    changed(ws);
    notice(ws, `Đã nhận được thú cưỡi ${model(mount).name}.`);
  }

  return {
    init,
    handle,
    list,
    state,
    info,
    use(ws, item) {
      if ([1218, 1224, 9120].includes(item.id)) {
        send(ws, 1770, (writer) => writer.i32(item.id));
        return true;
      }
      if (isMountSoul(item.id)) {
        useMountSoul(ws, item);
        return true;
      }
      if (item.id === 900020) {
        const state = init(ws.role),
          mount =
            state.list.find((mount) => mount.id === state.rideId) ||
            state.list.find((mount) => mount.id === state.fightId) ||
            state.list[0];
        if (!mount) {
          notice(ws, 'Chưa có thú để cho ăn.');
          return true;
        }
        if (mount.grade >= growth.rules.maxGrade) {
          notice(ws, 'Thú đã đạt cấp tối đa.');
          return true;
        }
        item.count--;
        growth.gain(mount, 100);
        changed(ws);
        info(ws, mount);
        return true;
      }
      return false;
    },
    bonuses: bonuses,
    gain(ws, exp) {
      const state = init(ws.role);
      const ids = new Set([state.rideId, state.fightId]);
      for (const mount of state.list) if (ids.has(mount.id)) growth.gain(mount, exp);
      if (ids.size) {
        save();
        list(ws);
        fightState(ws);
      }
    },
    tick(ws) {
      if (ws.mountCapture && !captureValid(ws, ws.mountCapture)) cancel(ws);
    },
    login(ws) {
      spawnWild(ws.role.scene);
      list(ws);
      state(ws);
      fightState(ws);
      send(ws, 363, (writer) => {
        const ids = [...new Set(wildDefinitions.map((wildDefinition) => wildDefinition.cfgId))];
        writer.u16(ids.length);
        for (const id of ids) writer.i32(id);
      });
    },
  };
};
function itemDefinition(id) {
  return require('../items/inventory.cjs').itemDefinitions.find(
    (definition) => definition.id === id,
  );
}
module.exports.init = init;
module.exports.ridden = ridden;
module.exports.model = model;

function bonuses(role) {
  const state = init(role),
    out = Array(9).fill(0),
    defs = require('../items/inventory.cjs').itemDefinitions;
  for (const mount of state.list)
    if (mount.id === state.rideId || mount.id === state.fightId) {
      growth.values(mount).forEach((value, i) => (out[i] += value));
      for (const item of mount.gear) {
        const definition = defs.find((definition) => definition.id === item.id);
        if (definition)
          for (const [i, key] of [
            [0, 'hp'],
            [1, 'mp'],
            [2, 'sp'],
            [3, 'attack'],
            [4, 'defence'],
            [5, 'crit'],
            [6, 'dodge'],
            [7, 'attackSpeed'],
            [8, 'moveSpeed'],
          ])
            out[i] += definition[key] || 0;
      }
    }
  return out;
}
module.exports.bonuses = bonuses;
