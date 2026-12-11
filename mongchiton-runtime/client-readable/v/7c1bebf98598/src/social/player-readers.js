function readRecord(reader) {
  let record = { kind: reader.u8(), page: reader.i16(), rows: [] };
  for (let f = reader.u8(); f > 0 && !reader.bad; f--) {
    record.rows.push({
      id: reader.u32(),
      name: reader.str(),
      level: reader.u16(),
      party: reader.u8(),
    });
  }
  return record;
}
function readRecord2(reader) {
  return {
    kind: reader.u8(),
    id: reader.u32(),
    name: reader.str(),
    level: reader.u16(),
    guild: reader.str(),
    party: reader.u8(),
    head: reader.u8(),
  };
}
function readRecord3(reader) {
  return {
    tab: reader.u8(),
    soulCount: reader.u16(),
    times: reader.u16(),
    superSoulCount: reader.u16(),
    slot: reader.i16(),
  };
}
function readRecord4(reader) {
  return { id: reader.u32(), branch: reader.i32(), exp: reader.i32() };
}
export { readRecord as a, readRecord2 as b, readRecord3 as c, readRecord4 as d };
