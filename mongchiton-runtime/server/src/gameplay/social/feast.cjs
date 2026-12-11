// Yến tiệc / Tiệc cưới (the wedding banquet). The "Tiệc cưới" tab and its gift / dine panels.
//
// Wire layout read out of the original client, build 7c1bebf98598: the `{name:"feast"}` store in
// src/main.js and the reply readers (`y` gifts, `v` view, `N` list) in src/chunk-HTKXDDLM.js.
// See docs/PROTOCOL-YEN-TIEC.md (and the "out of scope" note in docs/PROTOCOL-KET-HON.md).
//
// Balance data is resolved-data/client-data/feast.json (scene 20002, three banquet types with
// minCopper, tableIds). The gift / host amounts come from that table's captured panel text; the
// dine rewards, caps and cooldowns are LOCAL rules in server/data/social/feast-rules.json.
//
// Scope: this server has no scheduled-wedding event loop and no banquet-table NPC entities in scene
// 20002, so the full in-world event (tables you walk up to, the shared couple red-packet pool) is
// not modelled. A married player instead holds a standing banquet via host(); the list → give →
// dine flow then runs end to end over the real packets. What is skipped is documented in the proto.
const data = require('../../../../resolved-data/client-data/feast.json');
const rules = require('../../../data/social/feast-rules.json');

const SCENE = data.sceneId || 20002;
const TYPES = (data.types || []).slice().sort((left, right) => left.type - right.type); // 1 Thường, 2 Phú Quý, 3 Quyền Thế
const TYPE_BY_ID = new Map(TYPES.map((type) => [type.type, type]));
const COUPLE_SKILLS = [6003, 6004]; // feast plugin `game.coupleSkill.ids` = [0x1773, 0x1774]
const message = (key) => data.text?.[key] || '';

// Client opcodes. C = client -> server, S = server -> client.
const C_GIVE = 1160; // 0x488 u8 tier
const C_GIFTS = 1161; // 0x489 u8 op
const C_INTERACT = 1162; // 0x48a i32 a, i32 b
const C_LIST = 1166; // 0x48e u8 page
const C_SKILL = 1167; // 0x48f i32 skillId
const S_LEAD = 1175; // 0x497 u8 kind, i32 arg1, u8 type, u8 channel
const S_GIFTS = 1176; // 0x498 (reader y)
const S_VIEW = 1177; // 0x499 (reader v)
const S_LIST = 1178; // 0x49a (reader N)
const S_SKILL_CD = 1179; // 0x49b i32 skillId, u32 ms

const STATE = { SOON: 0, LIVE: 1, DONE: 2 };
const ROWS_PER_PAGE = 8;

function dayKey(timestamp) {
  return new Date(timestamp + 7 * 3600000).toISOString().slice(0, 10); // UTC+7, as the mall's daily limits use
}
function init(role) {
  role.feast ||= { day: '', dineExp: 0, dineZhenqi: 0, servings: 0, gifts: [], cooldowns: {} };
  const feast = role.feast;
  const day = dayKey(Date.now());
  if (feast.day !== day) {
    feast.day = day;
    feast.dineExp = 0;
    feast.dineZhenqi = 0;
    feast.servings = 0;
  }
  if (!Array.isArray(feast.gifts)) feast.gifts = [];
  feast.cooldowns ||= {};
  return feast;
}

module.exports = function createFeast({
  send,
  save,
  roles = () => [],
  wedding = null,
  reward = () => 0,
  onChange = () => {},
  onZhenqi = () => {},
  now = Date.now,
  random = Math.random,
}) {
  const notice = (ws, text) => {
    if (text) send(ws, 112, (writer) => writer.u8(1).str(text));
  };
  const role = (id) => roles().find((role) => role.id === id);
  // Active banquets, keyed by id. Ephemeral event state, not persisted (the event is transient).
  const banquets = new Map();
  let seq = 20002000;

  const typeName = (type) => TYPE_BY_ID.get(type)?.name || '';
  // Which tiers a player's couple may hold, gated by favor (250/2500/25000); wedding.feastTier gives
  // the count. Single players get none.
  function allowedTiers(role) {
    if (!wedding) return 0;
    const marriage = wedding.state ? wedding.state(role) : role.wedding;
    if (!marriage || !marriage.spouse) return 0;
    return wedding.feastTier ? wedding.feastTier(role) : 0;
  }

  function listRows() {
    return [...banquets.values()].sort((left, right) => left.start - right.start);
  }
  function list(ws, page) {
    const rows = listRows();
    const pages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
    const currentPage = Math.max(1, Math.min(pages, page | 0 || 1));
    const slice = rows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);
    send(ws, S_LIST, (writer) => {
      writer.u8(currentPage).u8(pages).u8(slice.length);
      for (const banquet of slice)
        writer
          .i32(banquet.id)
          .u8(banquet.type)
          .f64(banquet.start)
          .u8(banquet.state)
          .str(banquet.groom || '')
          .str(banquet.bride || '')
          .u8(banquet.channel || 1);
    });
  }
  function gifts(ws, page = 1) {
    const state = init(ws.role);
    const rows = state.gifts;
    const pages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
    const currentPage = Math.max(1, Math.min(pages, page | 0 || 1));
    const slice = rows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);
    const sum = rows.reduce((total, row) => total + (row.copper || 0), 0);
    const mine = rows
      .filter((row) => !row.claimed)
      .reduce((total, row) => total + (row.copper || 0), 0);
    send(ws, S_GIFTS, (writer) => {
      writer
        .str(ws.role.name || '')
        .i32(rows.length)
        .f64(sum)
        .f64(mine)
        .u8(currentPage)
        .u8(pages)
        .u8(slice.length);
      for (const gift of slice)
        writer
          .i32(gift.id)
          .str(gift.fromName || '')
          .u16(gift.level || 1)
          .u8(gift.online ? 1 : 0)
          .f64(gift.copper || 0);
    });
  }

  function view(ws, banquet, gave) {
    const type = banquet.type,
      def = TYPE_BY_ID.get(type) || {};
    send(ws, S_VIEW, (writer) =>
      writer
        .i32(banquet.id)
        .u8(type)
        .i32(banquet.tableId || 0)
        .str(banquet.groom || '')
        .u8(gave ? 1 : 0)
        .i32(SCENE)
        .i16(banquet.x || 0)
        .i16(banquet.y || 0)
        .i16(0)
        .i32(banquet.pool | 0)
        .f64(rules.dine.expPerServing[type] | 0)
        .i32(rules.dine.zhenqiPerServing[type] | 0)
        .i32(banquet.gifts | 0)
        .i32(def.minCopper | 0),
    );
  }
  // Has this player already given a red packet to this banquet? (lets them dine)
  const gaveTo = (role, banquet) => banquet.guests.has(role.id);

  function give(ws, tier) {
    const player = ws.role,
      state = init(player);
    const banquet = player.feast?.attending && banquets.get(player.feast.attending);
    if (!banquet) return notice(ws, 'Chưa chọn tiệc cưới để tặng lì xì.');
    const copper = rules.giftCopper[tier] | 0;
    if (!copper) return notice(ws, 'Loại lì xì không hợp lệ.');
    if ((player.copper || 0) < copper) return notice(ws, 'Không đủ đồng.');
    player.copper -= copper;
    banquet.pool += copper;
    banquet.gifts += 1;
    banquet.guests.add(player.id);
    // The lì xì lands in the host couple's claimable list.
    for (const hostId of [banquet.hostId, banquet.spouseId].filter(Boolean)) {
      const host = role(hostId);
      if (!host) continue;
      const state = init(host);
      state.gifts.push({
        id: ++seq,
        from: player.id,
        fromName: player.name || '',
        level: player.level || 1,
        online: true,
        copper: Math.floor(copper / 2),
      });
    }
    save();
    view(ws, banquet, true);
  }

  function dine(ws, banquet) {
    const role = ws.role,
      state = init(role);
    if (!gaveTo(role, banquet)) {
      view(ws, banquet, false);
      return;
    }
    if (state.servings >= rules.dine.servingsPerDay) {
      notice(ws, 'Hôm nay bạn đã dùng đủ tiệc.');
      view(ws, banquet, true);
      return;
    }
    const key = 'dine';
    if (now() < (state.cooldowns[key] || 0)) {
      view(ws, banquet, true);
      return;
    }
    state.cooldowns[key] = now() + rules.dine.cooldownMs;
    const exp = rules.dine.expPerServing[banquet.type] | 0;
    const zhenqi = rules.dine.zhenqiPerServing[banquet.type] | 0;
    reward(role, exp, 0);
    role.zhenqi ||= { now: 0, max: 1000000 };
    role.zhenqi.now = Math.min(role.zhenqi.max, (role.zhenqi.now || 0) + zhenqi);
    state.dineExp += exp;
    state.dineZhenqi += zhenqi;
    state.servings += 1;
    save();
    onChange(ws);
    onZhenqi(ws);
    view(ws, banquet, true);
  }

  // Interact: (0, tableEntityId) sit/eat at a banquet; (weddingId, -1) open a banquet from the list.
  function interact(ws, actor, target) {
    const role = ws.role;
    if (target === -1) {
      const banquet = banquets.get(actor);
      if (!banquet) return notice(ws, 'Tiệc cưới không còn.');
      init(role).attending = banquet.id;
      save();
      view(ws, banquet, gaveTo(role, banquet));
      return;
    }
    // a === 0, b === table/banquet id (the interact override sends the clicked entity id).
    const banquet =
      banquets.get(target) || (role.feast?.attending && banquets.get(role.feast.attending));
    if (!banquet) return notice(ws, 'Không có tiệc cưới ở gần.');
    init(role).attending = banquet.id;
    dine(ws, banquet);
  }

  function skill(ws, skillId) {
    const role = ws.role,
      state = init(role);
    if (!COUPLE_SKILLS.includes(skillId)) return notice(ws, 'Kỹ năng phu thê không hợp lệ.');
    const owned = wedding?.coupleSkills ? wedding.coupleSkills(role) : [];
    if (!owned.includes(skillId)) return notice(ws, 'Chưa học kỹ năng phu thê này.');
    if (now() < (state.cooldowns[skillId] || 0)) return;
    const cooldown = rules.coupleSkillCooldownMs | 0;
    state.cooldowns[skillId] = now() + cooldown;
    save();
    send(ws, S_SKILL_CD, (writer) => writer.i32(skillId).u32(cooldown));
  }

  // A married player holds a standing banquet (module API / admin). Returns the banquet or an error.
  function host(ws, type) {
    const role = ws.role;
    const def = TYPE_BY_ID.get(type);
    if (!def) return 'Loại tiệc cưới không hợp lệ.';
    const marriage = wedding?.state ? wedding.state(role) : role.wedding;
    if (!marriage || !marriage.spouse) return 'Cần có phối ngẫu mới tổ chức được tiệc cưới.';
    if (allowedTiers(role) < type) return 'Độ thân mật chưa đủ để tổ chức tiệc này.';
    const cost = rules.hostCopper[type] | 0;
    if ((role.copper || 0) < cost) return 'Không đủ đồng để tổ chức tiệc cưới.';
    role.copper -= cost;
    const banquet = {
      id: ++seq,
      type,
      hostId: role.id,
      spouseId: marriage.spouse,
      groom: marriage.husband || role.name || '',
      bride: marriage.wife || marriage.spouseName || '',
      channel: 1,
      start: now(),
      state: STATE.LIVE,
      pool: 0,
      gifts: 0,
      sceneId: SCENE,
      tableId: def.tableId || 0,
      x: 0,
      y: 0,
      guests: new Set(),
    };
    banquets.set(banquet.id, banquet);
    init(role).attending = banquet.id;
    save();
    return null;
  }

  function handle(ws, id, body) {
    if (![C_GIVE, C_GIFTS, C_INTERACT, C_LIST, C_SKILL].includes(id)) return false;
    if (!ws.ready) return true;
    init(ws.role);
    if (id === C_GIVE) {
      if (body.length !== 1) throw Error('feast packet length');
      give(ws, body[0]);
    } else if (id === C_GIFTS) {
      if (body.length !== 1) throw Error('feast packet length');
      gifts(ws, 1);
    } else if (id === C_INTERACT) {
      if (body.length !== 8) throw Error('feast packet length');
      interact(ws, body.readInt32BE(0), body.readInt32BE(4));
    } else if (id === C_LIST) {
      if (body.length !== 1) throw Error('feast packet length');
      list(ws, body[0]);
    } else if (id === C_SKILL) {
      if (body.length !== 4) throw Error('feast packet length');
      skill(ws, body.readInt32BE(0));
    }
    return true;
  }

  return {
    init,
    handle,
    host,
    list,
    gifts,
    banquets,
    allowedTiers,
    coupleSkills: COUPLE_SKILLS.slice(),
    login(ws) {
      const state = init(ws.role);
      // Reminder lead (kind 1) if the couple has an unclaimed red packet waiting.
      if (state.gifts.some((gift) => !gift.claimed))
        send(ws, S_LEAD, (writer) => writer.u8(1).i32(0).u8(0).u8(0));
    },
    logout() {},
  };
};
module.exports.init = init;
module.exports.TYPES = TYPES;
module.exports.SCENE = SCENE;
module.exports.COUPLE_SKILLS = COUPLE_SKILLS;
module.exports.packets = {
  C_GIVE,
  C_GIFTS,
  C_INTERACT,
  C_LIST,
  C_SKILL,
  S_LEAD,
  S_GIFTS,
  S_VIEW,
  S_LIST,
  S_SKILL_CD,
  sizes: { [C_GIVE]: 1, [C_GIFTS]: 1, [C_INTERACT]: 8, [C_LIST]: 1, [C_SKILL]: 4 },
};
