// Client flags: 1 timer, 2 overhead icon, 4 personal buff bar.
const personalBuffs = new Set([52008, 52009, 58001, 58002, 6003, 90001]);
function displayFlags(effect) {
  return effect.itemBuff || personalBuffs.has(effect.id)
    ? ((effect.flags ?? 1) | 5) & ~2
    : (effect.flags ?? 1) | 7;
}
// Wire schemas: main.js buff handlers 610/611/612/613; chunk-FYVAJ226.js reader ct.
class Effects {
  constructor({
    send,
    world,
    now = Date.now,
    schedule = setTimeout,
    cancel = clearTimeout,
    onPulse = () => {},
    onChange = () => {},
  }) {
    Object.assign(this, { send, world, now, schedule, cancel, onPulse, onChange });
    this.timers = new Map();
  }
  state(entity) {
    if (entity.peer) {
      entity.peer.role.combat ||= {};
      return (entity.peer.role.combat.effects ||= {});
    }
    return (entity.effects ||= {});
  }
  write(writer, effect) {
    return writer
      .i32(effect.id)
      .i32(effect.icon)
      .i32(effect.effect || 0)
      .u8(displayFlags(effect))
      .u8(effect.status)
      .u8(0)
      .f64(Math.max(0, effect.until - this.now()))
      .f64(effect.duration)
      .f64(0);
  }
  text(peer, effect) {
    this.send(peer, 613, (writer) =>
      writer.u8(1).i32(effect.id).i32(effect.icon).str(effect.name).str(effect.desc),
    );
  }
  snapshot(peer, entity) {
    const effects = Object.values(this.state(entity)).filter((effect) => effect.until > this.now());
    if (!effects.length) return;
    for (const effect of effects) this.text(peer, effect);
    this.send(peer, 610, (writer) => {
      writer.u16(1).u32(entity.id).u8(effects.length);
      for (const effect of effects) this.write(writer, effect);
    });
  }
  permits(entity, action) {
    if (this.blocked(entity)) return false;
    if (action === 'cast' && this.has(entity, 52002)) return false;
    if (action === 'jump' && this.has(entity, 52003)) return false;
    return true;
  }
  blocked(entity) {
    return (
      entity &&
      Object.values(this.state(entity)).some(
        (effect) => effect.until > this.now() && (effect.status === 1 || effect.status === 4),
      )
    );
  }
  has(entity, id) {
    return !!entity && (this.state(entity)[id]?.until || 0) > this.now();
  }
  remove(entity, id) {
    const effect = this.state(entity)[id];
    if (!effect) return;
    this.clearTimer(effect);
    delete this.state(entity)[id];
    for (const peer of this.world.observers(entity))
      this.send(peer, 612, (writer) => writer.u32(entity.id).i32(id).u8(0));
    this.onChange(entity);
  }
  pulse(entity, effect) {
    if (!effect.tickMs) return;
    const at = Math.min(this.now(), effect.until),
      elapsed = at - effect.pulsedAt;
    if (elapsed > 0) {
      effect.pulsedAt = at;
      this.onPulse(entity, effect, elapsed);
    }
  }
  apply(entity, { id, icon, name, desc, duration, status = 1, ...meta }) {
    if (!Number.isFinite(duration) || duration <= 0) return;
    const effects = this.state(entity),
      previous = effects[id];
    if (previous) {
      this.pulse(entity, previous);
      this.clearTimer(previous);
    }
    if (entity.actor && entity.actor.hp <= 0) return;
    const effect = {
      ...meta,
      id,
      icon,
      name,
      desc,
      duration,
      status,
      until: this.now() + duration,
      pulsedAt: this.now(),
    };
    effects[id] = effect;
    for (const peer of this.world.observers(entity)) {
      this.text(peer, effect);
      this.send(peer, 611, (writer) => {
        writer.u32(entity.id);
        this.write(writer, effect);
      });
      if (status === 1 || status === 4)
        this.send(peer, 106, (writer) => writer.u32(entity.id).i16(entity.x).i16(entity.y).u8(0));
    }
    this.arm(entity, effect);
    this.onChange(entity);
    return effect;
  }
  arm(entity, effect) {
    this.clearTimer(effect);
    const timer = this.schedule(
      () => {
        this.timers.delete(effect);
        if (this.state(entity)[effect.id] !== effect) return;
        this.pulse(entity, effect);
        if (this.state(entity)[effect.id] !== effect) return;
        if (effect.until > this.now()) {
          this.arm(entity, effect);
          return;
        }
        this.remove(entity, effect.id);
      },
      Math.max(1, Math.min(effect.until - this.now(), effect.tickMs || Infinity)),
    );
    timer?.unref?.();
    this.timers.set(effect, timer);
  }
  clearTimer(effect) {
    if (this.timers.has(effect)) {
      this.cancel(this.timers.get(effect));
      this.timers.delete(effect);
    }
  }
  restore(entity) {
    for (const effect of Object.values(this.state(entity)))
      if (effect.until > this.now()) {
        effect.pulsedAt = this.now();
        this.arm(entity, effect);
      } else delete this.state(entity)[effect.id];
  }
  clear(entity) {
    for (const effect of Object.values(this.state(entity))) {
      this.clearTimer(effect);
      delete this.state(entity)[effect.id];
      for (const peer of this.world.observers(entity))
        this.send(peer, 612, (writer) => writer.u32(entity.id).i32(effect.id).u8(0));
    }
  }
  close() {
    for (const timer of this.timers.values()) this.cancel(timer);
    this.timers.clear();
  }
}
function acupoint({ caster, target, skill, definitions, random = Math.random }) {
  // Owner-approved reconstruction: base 0%; +2 percentage points and +20ms per level.
  if (!skill || skill.party !== caster.party || skill.mode !== 1 || skill.showOrder !== 2) return;
  const level = caster.known?.[53010]?.level || 0;
  if (!Number.isSafeInteger(level) || level <= 0) return;
  const resistance = target.peer?.role.known?.[53011]?.level || 0;
  const chance = Math.min(1, Math.max(0, (level - resistance) * 0.02));
  if (chance <= 0 || random() >= chance) return;
  const definition = definitions.get(53010);
  return {
    id: 53010,
    icon: definition.icon,
    name: definition.name,
    desc: definition.desc,
    status: 1,
    duration: Math.min(3000, level * 20),
  };
}
module.exports = { Effects, acupoint, displayFlags };
