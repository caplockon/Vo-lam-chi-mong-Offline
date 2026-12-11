const timing = require('../../combat/timing.cjs');
const { support, attackSkill, learned } = require('../../combat/skill-rules.cjs');
// Wire field order comes from chunk-HX3BBBZL.js (build 7c1bebf98598).
const fields = [
  ['isSupplyHP', 'u8'],
  ['hpCount', 'u8'],
  ['hpType', 'u8'],
  ['isSupplyMP', 'u8'],
  ['mpCount', 'u8'],
  ['mpType', 'u8'],
  ['isSupplySP', 'u8'],
  ['spCount', 'u8'],
  ['spType', 'u8'],
  ['isAutoUseCharExp', 'u8'],
  ['isAutoUseCharZhenqi', 'u8'],
  ['isAutoUseMountExp', 'u8'],
  ['isAutoPickUpEquip', 'u8'],
  ['equipMenpai', 'u8'],
  ['equipLevel', 'i32'],
  ['equipPinZhi', 'u8'],
  ['isAutoPickUpTask', 'u8'],
  ['isAutoPickUpDrug', 'u8'],
  ['isAutoPickUpCaiLiao', 'u8'],
  ['isAutoPickUpOther', 'u8'],
  ['isAutoPickUpMoney', 'u8'],
  ['charSkill', 'i32'],
  ['mountSkill', 'i32'],
  ['isAutoUseWuShenLinTi', 'u8'],
  ['isAutoUseZhanYiJiAng', 'u8'],
  ['afkRangeCount', 'u8'],
  ['afkTime', 'i32'],
  ['isAfkOverComeback', 'u8'],
  ['isHideBoss', 'u8'],
  ['isAutoUseFlower', 'u8'],
  ['isAutoUseMountCaoLiao', 'u8'],
  ['isAutoUseHuoLiShenDan', 'u8'],
  ['isAutoUseDaMoShi', 'u8'],
  ['isAutoUseGeKongDuQi', 'u8'],
  ['isAutoUsePuDuCiHang', 'u8'],
  ['isAutoUseFuQiShouHu', 'u8'],
  ['isAutoUsePoXueKuangSha', 'u8'],
  ['isAutoUseNingXueLiHun', 'u8'],
  ['isAutoUseAllSKill', 'u8'],
];
const configSize = fields.reduce((total, [, type]) => total + (type === 'i32' ? 4 : 1), 0);
function defaults() {
  return {
    ...Object.fromEntries(fields.map(([name]) => [name, 0])),
    hpCount: 80,
    mpCount: 60,
    spCount: 50,
    afkRangeCount: 20,
    afkTime: 60,
    isAutoUseAllSKill: 1,
  };
}
function readConfig(body) {
  if (body.length !== configSize) throw Error('auto config length');
  let offset = 0,
    settings = {};
  for (const [name, type] of fields) {
    settings[name] = type === 'i32' ? body.readInt32BE(offset) : body[offset];
    offset += type === 'i32' ? 4 : 1;
  }
  if (
    settings.afkRangeCount < 1 ||
    settings.afkRangeCount > 100 ||
    settings.afkTime < 1 ||
    settings.afkTime > 500 ||
    ['hpCount', 'mpCount', 'spCount'].some((key) => settings[key] > 100)
  )
    throw Error('auto config values');
  return settings;
}
function writeConfig(writer, settings) {
  for (const [name, type] of fields) writer[type](settings[name] || 0);
}
module.exports = {
  fields,
  configSize,
  defaults,
  readConfig,
  writeConfig,
  createAuto,
};
function createAuto({
  send,
  save,
  definitions,
  targets,
  cast,
  mana,
  now = Date.now,
  needsHealing = () => false,
  supply = () => {},
  loot = () => false,
}) {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  function config(ws) {
    return (ws.role.autoConfig ||= defaults());
  }
  function configPacket(ws) {
    send(ws, 1130, (writer) => writeConfig(writer, config(ws)));
  }
  function stop(ws) {
    ws.auto = null;
    send(ws, 1131, (writer) => writer.u8(0));
  }
  function handle(ws, id, body) {
    if (id === 1120) {
      let config = readConfig(body);
      if (config.charSkill && !eligible(ws, config.charSkill)) {
        send(ws, 112, (writer) =>
          writer.u8(1).str('Chọn chiêu chủ động đã học: phái, Giang Hồ hoặc bang.'),
        );
        return true;
      }
      ws.role.autoConfig = config;
      save();
      configPacket(ws);
      send(ws, 1132, (writer) => writer.u8(0));
      return true;
    }
    if (id === 1122) {
      if (body.length !== 3 || [...body].some((value) => value > 100)) throw Error('auto values');
      Object.assign(config(ws), {
        hpCount: body[0],
        mpCount: body[1],
        spCount: body[2],
      });
      save();
      configPacket(ws);
      send(ws, 1132, (writer) => writer.u8(1));
      return true;
    }
    if (id !== 1121) return false;
    if (body.length !== 1 || body[0] > 2) throw Error('auto start');
    if (!ws.ready) {
      send(ws, 1131, (writer) => writer.u8(0));
      return true;
    }
    if (body[0] === 0) {
      stop(ws);
      return true;
    }
    if (body[0] === 2) {
      if (ws.auto) ws.auto.paused = true;
      return true;
    }
    let currentTime = now(),
      role = ws.role,
      settings = config(ws);
    if (ws.auto && ws.auto.scene === role.scene) {
      ws.auto.paused = false;
      ws.auto.moveUntil = 0;
      ws.auto.next = 0;
    } else
      ws.auto = {
        scene: role.scene,
        x: role.x,
        y: role.y,
        deadline: currentTime + settings.afkTime * 60000,
        target: 0,
        next: 0,
        cursor: 0,
        paused: false,
      };
    send(ws, 1131, (writer) => writer.u8(1));
    send(ws, 1133, (writer) =>
      writer.u8(0).i32(Math.ceil((ws.auto.deadline - currentTime) / 60000)),
    );
    return true;
  }
  function eligible(ws, id) {
    let skill = byId.get(+id);
    return learned(ws.role, skill) && attackSkill(skill);
  }

  function tick(ws) {
    let auto = ws.auto;
    if (!auto) return;
    let currentTime = now(),
      role = ws.role;
    if (
      !ws.ready ||
      ws.readyState !== 1 ||
      role.scene !== auto.scene ||
      currentTime >= auto.deadline
    ) {
      stop(ws);
      return;
    }
    if (auto.paused || currentTime < auto.next) return;
    const settings = config(ws),
      distance = (x, y, toX, value) => Math.max(Math.abs(x - toX), Math.abs(y - value));
    supply(ws, settings);
    // Ground drops the auto config asks for come before the next fight (drops.cjs).
    if (loot(ws, settings, auto, currentTime)) return;
    if (currentTime < (role.combat?.castUntil || 0)) {
      auto.next = role.combat.castUntil;
      return;
    }
    // Support checkboxes are separate from the attack-skill dropdown.
    for (const [id, rule] of Object.entries(support)) {
      const skill = byId.get(+id);
      if (
        !settings[rule.flag] ||
        !learned(role, skill) ||
        currentTime < (role.combat?.castUntil || 0) ||
        currentTime < (role.combat?.cooldowns?.[id] || 0) ||
        currentTime < (role.combat?.buffs?.[id]?.until || 0) ||
        mana(ws) < 10
      )
        continue;
      if (rule.kind === 'heal' && !needsHealing(ws)) continue;
      let packet = Buffer.alloc(8);
      packet.writeInt32BE(+id);
      packet.writeUInt32BE(role.id, 4);
      cast(ws, 200, packet);
      auto.next = currentTime + timing.actionDelay(role);
      return;
    }
    let list = targets(ws)
      .filter(
        (target) =>
          target.hp > 0 && distance(auto.x, auto.y, target.x, target.y) <= settings.afkRangeCount,
      )
      .sort(
        (left, right) =>
          distance(role.x, role.y, left.x, left.y) - distance(role.x, role.y, right.x, right.y),
      );
    let target = list.find((monster) => monster.id === auto.target) || list[0];
    if (!target) {
      auto.target = 0;
      auto.next = currentTime + 500;
      return;
    }
    if (auto.target !== target.id) {
      auto.target = target.id;
      send(ws, 1134, (writer) => writer.u32(target.id));
    }
    let skills = settings.charSkill
      ? [settings.charSkill]
      : Object.keys(role.known || {})
          .map(Number)
          .filter(
            (id) => eligible(ws, id) && (settings.isAutoUseAllSKill || role.known[id].slot > 0),
          )
          .sort((x, y) => (role.known[x].slot || 99) - (role.known[y].slot || 99));
    if (!settings.charSkill && !skills.includes(50000)) skills.push(50000);
    let id, nextCursor;
    for (let i = 0; i < skills.length; i++) {
      let candidate = skills[(auto.cursor + i) % skills.length];
      if (
        eligible(ws, candidate) &&
        currentTime >= (ws.role.combat?.cooldowns?.[candidate] || 0) &&
        (candidate === 50000 || mana(ws) >= 10)
      ) {
        id = candidate;
        nextCursor = (auto.cursor + i + 1) % skills.length;
        break;
      }
    }
    if (!id) {
      const readyAt = skills
        .filter((candidate) => eligible(ws, candidate) && (candidate === 50000 || mana(ws) >= 10))
        .map((candidate) => role.combat?.cooldowns?.[candidate] || 0)
        .filter((until) => until > currentTime);
      auto.next = readyAt.length ? Math.min(...readyAt) : currentTime + 250;
      return;
    }
    let def = byId.get(id),
      range = def.range || 1;
    if (distance(role.x, role.y, target.x, target.y) > range) {
      if (currentTime < (auto.moveUntil || 0)) return;
      if (auto.moves >= 5) {
        stop(ws);
        send(ws, 112, (writer) => writer.u8(1).str('Không tìm được đường tới mục tiêu tự đánh.'));
        return;
      }
      auto.moves = (auto.moves || 0) + 1;
      send(ws, 1135, (writer) => writer.i16(target.x).i16(target.y));
      auto.moveUntil =
        currentTime + Math.min(10000, 500 + distance(role.x, role.y, target.x, target.y) * 170);
      return;
    }
    auto.moveUntil = 0;
    auto.moves = 0;
    let packet = Buffer.alloc(8);
    packet.writeInt32BE(id);
    packet.writeUInt32BE(target.id, 4);
    cast(ws, 200, packet);
    auto.cursor = nextCursor;
    auto.next = currentTime + timing.actionDelay(role);
  }
  return { configPacket, handle, tick, stop };
}
