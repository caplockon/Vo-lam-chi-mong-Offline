function readRecord(reader) {
  let record = { slot: reader.i16(), max: reader.u8(), relics: [] };
  for (let g = reader.u8(); g > 0 && !reader.bad; g--) {
    record.relics.push({ id: reader.i32(), skill: reader.i32(), level: reader.u8() });
  }
  return record;
}
function readRecord2(reader) {
  let record = {
    kind: reader.u8(),
    ok: reader.u8() === 1,
    id: 0,
    cost: 0,
    need: 0,
    rate: 0,
    next: 0,
    slot: 0,
  };
  if (record.ok) {
    record.id = reader.i32();
    record.cost = reader.i32();
    record.need = reader.i32();
    record.rate = reader.i32() / 100;
    record.next = reader.i32();
    record.slot = reader.i16();
  }
  return record;
}
function readRecord3(reader) {
  return { kind: reader.u8(), ok: reader.u8() === 1, slot: reader.i16() };
}
function readRecord4(reader) {
  return { kind: reader.u8(), ms: reader.i32() };
}
export { readRecord as a, readRecord2 as b, readRecord3 as c, readRecord4 as d };
