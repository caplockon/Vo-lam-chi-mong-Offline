// Wild mounts on the map and catching them.
const { models, init } = require('./records.cjs');

function createMountCapture({ send, save, canRide, world, wildDefinitions, now, notice, list }) {
  const wild = new Map();
  const respawnAt = new Map();

  function spawnWild(scene) {
    for (const wildDefinition of wildDefinitions.filter(
      (wildDefinition) => wildDefinition.scene === scene,
    )) {
      if (
        wild.has(wildDefinition.entityId) ||
        !models[wildDefinition.horseId] ||
        (respawnAt.get(wildDefinition.entityId) || 0) > now()
      )
        continue;
      const horse = { ...wildDefinition };
      const model = models[wildDefinition.horseId];
      horse.entity = {
        id: wildDefinition.entityId,
        scene: wildDefinition.scene,
        x: wildDefinition.x,
        y: wildDefinition.y,
        write: (writer) =>
          writer
            .u32(wildDefinition.entityId)
            .u8(3)
            .str(model[0])
            .i32(wildDefinition.cfgId)
            .i32(wildDefinition.model || model[1])
            .u8(0)
            .u16(1)
            .i16(wildDefinition.x)
            .i16(wildDefinition.y)
            .u8(0)
            .i32(1)
            .i32(1)
            .u8(0)
            .u8(0)
            .u16(0),
      };
      wild.set(wildDefinition.entityId, horse);
      world.add(horse.entity);
    }
  }
  function cancel(ws) {
    delete ws.mountCapture;
    send(ws, 362, (writer) => writer.u8(0).u16(0));
  }
  function captureValid(ws, capture) {
    const role = ws.role,
      wildMount = wild.get(capture.entityId);
    return (
      wildMount &&
      role.scene === wildMount.scene &&
      role.x === capture.x &&
      role.y === capture.y &&
      Math.max(Math.abs(role.x - wildMount.x), Math.abs(role.y - wildMount.y)) <= 2 &&
      canRide(ws) &&
      init(role).list.length < init(role).maxSlot
    );
  }
  function capture(ws, id, body) {
    if (body.length !== (id === 354 ? 4 : 0)) throw Error('mount capture length');
    if (!ws.ready) return true;
    if (id === 354) {
      const wildMount = wild.get(body.readUInt32BE());
      const mountCapture = {
        entityId: wildMount?.entityId,
        x: ws.role.x,
        y: ws.role.y,
        finishAt: now() + 3000,
      };
      if (!wildMount || !captureValid(ws, mountCapture)) {
        notice(ws, 'Chưa đủ điều kiện bắt thú, thú ở quá xa hoặc chuồng đã đầy.');
        return true;
      }
      ws.mountCapture = mountCapture;
      send(ws, 362, (writer) => writer.u8(2).u16(3000));
      return true;
    }
    const mountCapture = ws.mountCapture;
    if (!mountCapture) return true;
    if (!captureValid(ws, mountCapture)) {
      cancel(ws);
      return true;
    }
    if (now() < mountCapture.finishAt) return true;
    const wildMount = wild.get(mountCapture.entityId),
      state = init(ws.role);
    state.nextId = Math.max(state.nextId || 1, ...state.list.map((mount) => mount.id + 1));
    state.list.push({ id: state.nextId++, horseId: wildMount.horseId, grade: 1 });
    respawnAt.set(wildMount.entityId, now() + 30000);
    wild.delete(wildMount.entityId);
    world.remove(wildMount.entity);
    save();
    list(ws);
    cancel(ws);
    const timer = setTimeout(() => spawnWild(wildMount.scene), 30000);
    timer.unref();
    return true;
  }

  return { spawnWild, cancel, captureValid, capture };
}

module.exports = { createMountCapture };
