// Readers for the two item-definition packets, byte for byte as the client reads them (build
// 7c1bebf98598, chunk-LTSCT4IL): S240 Defs (`Z` per row) and S1442 DefMore. Used by
// server/scripts/items/import-item-defs.cjs to re-parse the raw frames a capture recorded, and by the tests.
// server/scripts/items/capture-item-defs.browser.js carries its own copy of the same layout (it runs in a
// browser, without require), so keep the two in step.
//
// Every reader is strict: it throws when the body is shorter than the layout or has bytes left over,
// so a capture taken from a build whose layout differs is refused instead of being misread.

class Reader {
  constructor(buf) {
    this.b = Buffer.from(buf);
    this.o = 0;
  }
  need(count) {
    if (this.o + count > this.b.length)
      throw Error(`truncated at byte ${this.o} (need ${count}, have ${this.b.length - this.o})`);
  }
  u8() {
    this.need(1);
    return this.b[this.o++];
  }
  u16() {
    this.need(2);
    const value = this.b.readUInt16BE(this.o);
    this.o += 2;
    return value;
  }
  i16() {
    this.need(2);
    const value = this.b.readInt16BE(this.o);
    this.o += 2;
    return value;
  }
  i32() {
    this.need(4);
    const value = this.b.readInt32BE(this.o);
    this.o += 4;
    return value;
  }
  f64() {
    this.need(8);
    const value = this.b.readDoubleBE(this.o);
    this.o += 8;
    return value;
  }
  str() {
    const length = this.u16();
    this.need(length);
    const text = this.b.toString('utf8', this.o, this.o + length);
    this.o += length;
    return text;
  }
  get left() {
    return this.b.length - this.o;
  }
}

// One S240 row (chunk-LTSCT4IL `Z`).
function readDef(role) {
  const definition = {
    id: role.i32(),
    kind: role.u8(),
    limitGrade: role.u16(),
    name: role.str(),
    party: role.u8(),
    position: role.i32(),
    attack: role.f64(),
    defence: role.f64(),
    crit: role.f64(),
    dodge: role.f64(),
    attackSpeed: role.i32(),
    moveSpeed: role.i32(),
    hp: role.f64(),
    mp: role.f64(),
    sp: role.i32(),
    icon: role.i32(),
    iconBig: role.i32(),
    model: role.i32(),
    coolingTime: role.i32(),
    publicType: role.u8(),
    publicTime: role.i32(),
    stack: role.i32(),
    buyPrice: role.i32(),
    salePrice: role.i32(),
    flags: role.u8(),
    durability: role.i32(),
    drugType: role.u16(),
    drugValue: role.i32(),
    optMax: [],
  };
  for (let i = 0; i < 7; i++) definition.optMax.push(role.i32());
  return definition;
}

// S240 body: u16 n, n rows.
function parseDefs(body) {
  const reader = new Reader(body),
    out = [];
  for (let remaining = reader.u16(); remaining > 0; remaining--) out.push(readDef(reader));
  if (reader.left)
    throw Error(`S240: ${reader.left} byte(s) left over after ${out.length} definition(s)`);
  return out;
}

// S1442 body: u16 n, n x {i32 id, u16 grade}; then n x u8 quality; then per id preset stars/opts/hidden.
// The client stops reading the optional parts when the body ends, so they are optional here too.
function parseDefMore(body) {
  const reader = new Reader(body),
    rows = [];
  for (let remaining = reader.u16(); remaining > 0; remaining--)
    rows.push({ id: reader.i32(), grade: reader.u16() });
  if (reader.left >= rows.length) for (const row of rows) row.quality = reader.u8();
  for (const row of rows) {
    if (reader.left === 0) break;
    const stars = [];
    for (let remaining = reader.u8(); remaining > 0; remaining--) stars.push(reader.u8());
    const opts = [];
    for (let remaining = reader.u8(); remaining > 0; remaining--)
      opts.push({ type: reader.u8(), val: reader.i32() });
    const hidden = [];
    for (let remaining = reader.u8(); remaining > 0; remaining--)
      hidden.push({ type: reader.u8(), val: reader.i32() });
    if (stars.length) row.presetStars = stars;
    if (opts.length) row.presetOpts = opts;
    if (hidden.length) row.presetHidden = hidden;
  }
  if (reader.left) throw Error(`S1442: ${reader.left} byte(s) left over`);
  return rows;
}

// C1663 DefAsk body (chunk-LTSCT4IL scheduleDefAsk): u8 n, n x i32 id. The client asks at most 64 ids
// per packet (chunk-QG56HPWB r = 0x40), at least 150 ms apart (g = 0x96).
const DEF_ASK = 1663,
  DEFS = 240,
  DEF_MORE = 1442,
  DEF_ASK_MAX = 64;
function defAsk(ids) {
  if (!Array.isArray(ids) || !ids.length || ids.length > DEF_ASK_MAX)
    throw Error('DefAsk takes 1..64 ids');
  const packet = Buffer.alloc(1 + ids.length * 4);
  packet[0] = ids.length;
  ids.forEach((id, i) => packet.writeInt32BE(id, 1 + i * 4));
  return packet;
}

module.exports = {
  Reader,
  readDef,
  parseDefs,
  parseDefMore,
  defAsk,
  DEF_ASK,
  DEFS,
  DEF_MORE,
  DEF_ASK_MAX,
};
