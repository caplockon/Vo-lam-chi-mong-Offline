// Outgoing Sư đồ packets: own state, members, candidates, rewards, shop.
const {
  data,
  OUT,
  SERVER_PACKET,
  FLAG_AUTO,
  FLAG_ANSU,
  LEVEL_MIN,
  SHOP_KIND,
  PAGE_MAX,
  MAX_DISCIPLES,
} = require('./constants.cjs');
const appearance = require('../../character/appearance.cjs');

function createMentorPackets({ send, roles, stats, writeItem, online, role, state }) {
  const entry = (master, id) => state(master).disciples.find((disciple) => disciple.id === id);
  // Type 0 is the disciple view (master + siblings, Leave enabled); type 1 is the master view
  // (my disciples, Kick/SetTitle/CraftMedicine enabled). `isDisciple()` in main.js is `type === 0`.
  const view = (role) => (state(role).disciples.length ? 1 : 0);

  function self(ws) {
    const playerState = state(ws.role);
    send(ws, OUT, (writer) =>
      writer
        .u8(SERVER_PACKET.Self)
        .i32(Math.min(playerState.prestige, 0x7fffffff))
        .u8((playerState.auto ? FLAG_AUTO : 0) | (playerState.usedAnSu ? FLAG_ANSU : 0)),
    );
  }
  function members(ws) {
    const player = ws.role,
      playerState = state(player),
      type = view(player);
    // Disciple view: the master first (master flag) then the master's other disciples.
    const rows =
      type === 1
        ? playerState.disciples
            .map((disciple) => ({ id: disciple.id, master: false, title: disciple.title || '' }))
            .filter((disciple) => role(disciple.id))
        : (() => {
            const master = role(playerState.master);
            if (!master) return [];
            return [
              { id: master.id, master: true, title: '' },
              ...state(master)
                .disciples.filter((disciple) => disciple.id !== player.id && role(disciple.id))
                .map((disciple) => ({
                  id: disciple.id,
                  master: false,
                  title: disciple.title || '',
                })),
            ];
          })();
    send(ws, OUT, (writer) => {
      writer.u8(SERVER_PACKET.Members).u8(type).u8(Math.min(rows.length, 255));
      for (const row of rows.slice(0, 255)) {
        const master = role(row.id);
        writer
          .i32(master.id)
          .u8(row.master ? 1 : 0)
          .str(master.name)
          .u16(master.level || 1)
          .str(row.title)
          .u8(online(master.id) ? 1 : 0);
      }
    });
  }
  // mode 0 lists masters to bái sư, mode 1 lists disciples to thu đồ; the response echoes it.
  function candidates(ws, mode, page, per) {
    const role = ws.role,
      playerState = state(role);
    const count = Math.max(1, Math.min(per || 10, PAGE_MAX));
    const all = roles().filter(
      (candidate) =>
        candidate.id !== role.id &&
        (candidate.level || 1) >= LEVEL_MIN &&
        (mode === 0
          ? state(candidate).disciples.length < MAX_DISCIPLES && candidate.id !== playerState.master
          : !state(candidate).master &&
            !playerState.disciples.some((disciple) => disciple.id === candidate.id)),
    );
    const pages = Math.max(1, Math.ceil(all.length / count));
    const at = Math.max(1, Math.min(page || 1, pages));
    send(ws, OUT, (writer) => {
      writer.u8(SERVER_PACKET.Candidates).u8(mode).i32(pages).i32(at);
      const rows = all.slice((at - 1) * count, at * count);
      writer.u8(rows.length);
      for (const row of rows)
        writer
          .i32(row.id)
          .str(row.name)
          .u16(row.level || 1)
          .u16(state(row).disciples.length)
          .u16(MAX_DISCIPLES)
          .u8(row.party || 0);
      writer.f64(playerState.pending.exp).i32(Math.min(playerState.pending.prestige, 0x7fffffff));
    });
  }
  function rewards(ws, page) {
    const playerState = state(ws.role);
    const all = playerState.disciples.filter((disciple) => role(disciple.id));
    const pages = Math.max(1, Math.ceil(all.length / 10)),
      at = Math.max(1, Math.min(page || 1, pages));
    send(ws, OUT, (writer) => {
      writer.u8(SERVER_PACKET.Rewards).u8(pages).u8(at);
      const rows = all.slice((at - 1) * 10, at * 10);
      writer.u8(rows.length);
      for (const row of rows) {
        const discipleRole = role(row.id);
        writer
          .i32(discipleRole.id)
          .str(discipleRole.name)
          .u16(discipleRole.level || 1)
          .f64(row.exp || 0)
          .f64(row.prestige || 0);
      }
    });
  }
  // kind 0 recommends masters to a master-less player, kind 1 recommends disciples to a master.
  function recommend(ws, kind) {
    const role = ws.role,
      playerState = state(role);
    const rows = roles()
      .filter(
        (candidate) =>
          candidate.id !== role.id &&
          (candidate.level || 1) >= LEVEL_MIN &&
          (kind === 0
            ? state(candidate).disciples.length < MAX_DISCIPLES
            : !state(candidate).master),
      )
      .slice(0, 5);
    if (!rows.length) return;
    send(ws, OUT, (writer) => {
      writer.u8(SERVER_PACKET.Recommend).u8(kind).u8(rows.length);
      for (const row of rows)
        writer
          .i32(row.id)
          .u8(row.head || 0)
          .str(row.name)
          .u16(row.level || 1)
          .u8(row.party || 0);
      if (kind === 1) writer.u8(playerState.disciples.length).u8(MAX_DISCIPLES);
    });
  }
  function info(ws, id) {
    const person = role(id);
    if (!person) return;
    const totals = stats(person) || {},
      worn = (person.inventory?.slots || []).filter((item) => item.slot < 100);
    send(ws, OUT, (writer) => {
      writer
        .u8(SERVER_PACKET.Info)
        .i32(person.id)
        .i32(person.body || 0);
      appearance.write(writer, person);
      // Local balance: this server has no original combat-power table. Realm is the captured
      // LOOK_REALM ladder in appearance.cjs.
      writer.f64(Math.round((totals.atk || 0) * 2 + (totals.def || 0) * 2 + (totals.hp || 0) / 10));
      writer.f64(appearance.realm(person));
      writer.u8(Math.min(worn.length, 255));
      for (const item of worn.slice(0, 255)) writeItem(writer, item);
      writer.u8(0);
    });
  }
  function shop(ws) {
    send(ws, OUT, (writer) => {
      writer.u8(SERVER_PACKET.Shop).u8(SHOP_KIND).u8(data.shop.length);
      for (const row of data.shop) writer.i32(row.id).i32(row.item).i32(row.price);
    });
  }

  return { entry, view, self, members, candidates, rewards, recommend, info, shop };
}

module.exports = { createMentorPackets };
