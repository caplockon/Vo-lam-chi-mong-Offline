// Sư đồ (mentor / apprentice). Wire layout recovered from the original client, build
// 7c1bebf98598: the store in src/main.js sends C 878 as `u8 op` + body and dispatches S 879 on
// `u8 op` through the readers exported by src/chunk-QKOR3L2W.js. See docs/PROTOCOL-SU-DO.md.
// Balance/text data is resolved-data/client-data/mentor.json; reward amounts are local balance.
const {
  data,
  FIRST_CLIENT_PACKET,
  OUT,
  CLIENT_PACKET,
  SERVER_PACKET,
  LEVEL_MIN,
  TITLE_MAX,
  SHOP_KIND,
  MAX_DISCIPLES,
  ANSU_ID,
  REWARD_STEP,
  ASK_MS,
  MEDICINE_ID_DEFAULT,
  MEDICINE_PRESTIGE,
  message,
  day,
} = require('./mentor/constants.cjs');

const progression = require('../character/progression.cjs');
const { createMentorPackets } = require('./mentor/packets.cjs');

module.exports = function ({
  send,
  clients,
  roles,
  save,
  stats = () => ({}),
  writeItem = () => {},
  grant = () => false,
  changed = () => {},
  medicineItemId = MEDICINE_ID_DEFAULT,
  solo = null,
}) {
  const online = (id) => [...clients].find((client) => client.ready && client.role?.id === id);
  const role = (id) => roles().find((role) => role.id === id);
  const asks = new Map(); // `${targetId}:${fromId}` -> { kind, until }
  function reader(body) {
    let offset = 0;
    const take = (count) => {
      if (offset + count > body.length) throw Error('mentor length');
      const at = offset;
      offset += count;
      return at;
    };
    return {
      u8: () => body.readUInt8(take(1)),
      u16: () => body.readUInt16BE(take(2)),
      i32: () => body.readInt32BE(take(4)),
      str: () => {
        const length = body.readUInt16BE(take(2)),
          at = take(length);
        return body.toString('utf8', at, at + length).normalize('NFC');
      },
      end: () => {
        if (offset !== body.length) throw Error('mentor length');
      },
    };
  }
  function state(role) {
    role.mentor ??= {};
    const mentor = role.mentor;
    mentor.master ??= 0;
    mentor.disciples ??= [];
    mentor.prestige ??= 0;
    mentor.auto ??= false;
    mentor.usedAnSu ??= false;
    mentor.pending ??= { exp: 0, prestige: 0 };
    // craftDay (master handed one out) and takeDay (disciple took one) are separate, because
    // a role can be both a master and a disciple. Saves from before the split carry one
    // shared `medicineDay`; fold it into both.
    mentor.craftDay ??= mentor.medicineDay || '';
    mentor.takeDay ??= mentor.medicineDay || '';
    mentor.medicineFrom ??= ''; // the day my sư phụ last handed the tonic out
    delete mentor.medicineDay;
    mentor.level ??= role.level || 1;
    return mentor;
  }
  const notice = (ws, text) => {
    if (text) send(ws, 112, (writer) => writer.u8(1).str(text));
  };
  const { entry, view, self, members, candidates, rewards, recommend, info, shop } =
    createMentorPackets({ send, roles, stats, writeItem, online, role, state });

  // Rewards accrue on the disciple's own level-ups, every REWARD_STEP levels, for both sides.
  // The original per-level table is not in the captured data, so the amounts are local balance.
  function accrue(player) {
    const playerState = state(player),
      level = player.level || 1;
    if (!playerState.master) {
      playerState.level = level;
      return false;
    }
    const steps = Math.floor(level / REWARD_STEP) - Math.floor(playerState.level / REWARD_STEP);
    playerState.level = level;
    if (steps <= 0) return false;
    const exp = steps * 200 * level,
      prestige = steps * 5; // local balance
    playerState.pending.exp += exp;
    playerState.pending.prestige += prestige;
    const master = role(playerState.master),
      row = master && entry(master, player.id);
    if (row) {
      row.exp = (row.exp || 0) + exp;
      row.prestige = (row.prestige || 0) + prestige;
    }
    return true;
  }

  const result = (ws, ok) =>
    send(ws, OUT, (writer) => writer.u8(SERVER_PACKET.Claimed).u8(ok ? 1 : 0));
  function sync(ws) {
    self(ws);
    members(ws);
  }
  function syncPair(role) {
    for (const id of [
      role.id,
      state(role).master,
      ...state(role).disciples.map((disciple) => disciple.id),
    ]) {
      const peer = id && online(id);
      if (peer) sync(peer);
    }
  }
  function unlink(masterRole, discipleRole) {
    state(masterRole).disciples = state(masterRole).disciples.filter(
      (disciple) => disciple.id !== discipleRole.id,
    );
    state(discipleRole).master = 0;
  }

  function handle(ws, id, body) {
    if (!ws.ready || id !== FIRST_CLIENT_PACKET) return false;
    const packetReader = reader(body),
      player = ws.role,
      playerState = state(player),
      op = packetReader.u8();
    if (op === CLIENT_PACKET.List) {
      packetReader.end();
      sync(ws);
    } else if (op === CLIENT_PACKET.Candidates) {
      const mode = packetReader.u8(),
        page = packetReader.i32(),
        per = packetReader.u8();
      packetReader.end();
      candidates(ws, mode ? 1 : 0, page, per);
    } else if (op === CLIENT_PACKET.Request) {
      const mode = packetReader.u8(),
        target = packetReader.i32();
      packetReader.end();
      const candidate = role(target),
        peer = online(target);
      if ((player.level || 1) < LEVEL_MIN) return (notice(ws, message('#等级不到15级')), true);
      if (!candidate || candidate.id === player.id)
        return (notice(ws, 'Không tìm thấy người chơi.'), true);
      // mode 0: target becomes my master. mode 1: target becomes my disciple.
      const master = mode ? player : candidate,
        disciple = mode ? candidate : player;
      if (state(disciple).master) return (notice(ws, 'Người này đã có sư phụ.'), true);
      if (state(master).disciples.length >= MAX_DISCIPLES)
        return (notice(ws, 'Số đồ đệ đã đầy.'), true);
      if ((candidate.level || 1) < LEVEL_MIN) return (notice(ws, message('#等级不到15级')), true);
      if (state(candidate).auto) {
        bind(master, disciple);
        return true;
      }
      // Solo play (data/social/solo-rules.json offlineConsent, LOCAL): an offline character that may be answered for agrees.
      if (!peer && solo?.consent(ws, candidate)) {
        bind(master, disciple);
        notice(
          ws,
          `${candidate.name} đang ngoại tuyến và đã đồng ý${mode ? ' làm đồ đệ' : ' nhận bạn làm đồ đệ'}.`,
        );
        return true;
      }
      if (!peer) return (notice(ws, 'Người chơi không trực tuyến.'), true);
      asks.set(`${candidate.id}:${player.id}`, { kind: mode ? 0 : 1, until: Date.now() + ASK_MS });
      send(peer, OUT, (writer) =>
        writer
          .u8(SERVER_PACKET.Ask)
          .u8(mode ? 0 : 1)
          .i32(player.id)
          .str(player.name),
      );
    } else if (op === CLIENT_PACKET.Answer) {
      const kind = packetReader.u8(),
        from = packetReader.i32(),
        accept = packetReader.u8();
      packetReader.end();
      const key = `${player.id}:${from}`,
        ask = asks.get(key);
      asks.delete(key);
      const applicant = role(from);
      if (!accept || !ask || ask.kind !== kind || ask.until < Date.now() || !applicant) return true;
      // kind 0 means `a` asked to take me as a disciple; kind 1 means `a` asked me to be master.
      bind(kind === 0 ? applicant : player, kind === 0 ? player : applicant);
    } else if (op === CLIENT_PACKET.Leave) {
      packetReader.end();
      const master = role(playerState.master);
      if (!master) return (result(ws, false), true);
      unlink(master, player);
      save();
      syncPair(player);
      sync(ws);
      const masterPeer = online(master.id);
      if (masterPeer) sync(masterPeer);
      result(ws, true);
    } else if (op === CLIENT_PACKET.Kick) {
      const target = packetReader.i32();
      packetReader.end();
      const candidate = role(target);
      if (!candidate || !entry(player, target)) return (result(ws, false), true);
      unlink(player, candidate);
      save();
      sync(ws);
      const targetPeer = online(target);
      if (targetPeer) sync(targetPeer);
      result(ws, true);
    } else if (op === CLIENT_PACKET.AutoConfirm) {
      const on = packetReader.u8();
      packetReader.end();
      playerState.auto = !!on;
      save();
      self(ws);
    } else if (op === CLIENT_PACKET.MasterClaim) {
      const target = packetReader.i32();
      packetReader.end();
      const row = entry(player, target);
      if (!row || !((row.exp || 0) + (row.prestige || 0))) return (result(ws, false), true);
      if (row.exp) progression.reward(player, row.exp, 0);
      playerState.prestige += row.prestige || 0;
      row.exp = 0;
      row.prestige = 0;
      save();
      changed(ws);
      self(ws);
      result(ws, true);
    } else if (op === CLIENT_PACKET.RewardList) {
      const page = packetReader.u8();
      packetReader.end();
      rewards(ws, page);
    } else if (op === CLIENT_PACKET.ClaimExp || op === CLIENT_PACKET.ClaimPrestige) {
      packetReader.end();
      const key = op === CLIENT_PACKET.ClaimExp ? 'exp' : 'prestige',
        amount = playerState.pending[key] || 0;
      if (!amount) return (notice(ws, 'Chưa có thưởng để nhận.'), true);
      playerState.pending[key] = 0;
      if (op === CLIENT_PACKET.ClaimExp) progression.reward(player, amount, 0);
      else playerState.prestige += amount;
      save();
      changed(ws);
      self(ws);
      candidates(ws, view(player), 1, 10);
    } else if (op === CLIENT_PACKET.CraftMedicine) {
      // Master: phát Cường Thân Dược, once a day. Hands the dose to every disciple's bag and
      // keeps one. The item id and the +prestige are local balance (see MEDICINE_ID_DEFAULT).
      packetReader.end();
      const today = day();
      if (!playerState.disciples.length) return (notice(ws, 'Chưa có đồ đệ.'), true);
      if (playerState.craftDay === today)
        return (notice(ws, 'Hôm nay đã phát Cường Thân Dược.'), true);
      if (!grant(player, medicineItemId, 1)) return (notice(ws, 'Túi đồ đã đầy.'), true);
      playerState.craftDay = today;
      playerState.prestige += MEDICINE_PRESTIGE;
      for (const disciple of playerState.disciples) {
        const discipleRole = role(disciple.id);
        if (discipleRole) state(discipleRole).medicineFrom = today;
      }
      save();
      changed(ws);
      self(ws);
      notice(ws, message('#师傅每天可发放次强身药剂') || 'Đã phát Cường Thân Dược cho đồ đệ.');
    } else if (op === CLIENT_PACKET.TakeMedicine) {
      // Disciple: nhận Cường Thân Dược, once a day, after the sư phụ has handed it out.
      packetReader.end();
      const today = day();
      if (!playerState.master) return (notice(ws, 'Chưa có sư phụ.'), true);
      if (playerState.takeDay === today)
        return (notice(ws, 'Hôm nay đã nhận Cường Thân Dược.'), true);
      // Solo play: a sư phụ who cannot be online (stand-in, own character, or while alone) hands it out.
      if (playerState.medicineFrom !== today && !solo?.consent(ws, role(playerState.master)))
        return (notice(ws, 'Sư phụ chưa phát Cường Thân Dược hôm nay.'), true);
      if (!grant(player, medicineItemId, 1)) return (notice(ws, 'Túi đồ đã đầy.'), true);
      playerState.takeDay = today;
      save();
      changed(ws);
      self(ws);
      notice(ws, message('#徒弟每天可领取次强身药剂') || 'Đã nhận Cường Thân Dược từ sư phụ.');
    } else if (op === CLIENT_PACKET.UseAnSu) {
      packetReader.end();
      const slot = (player.inventory?.slots || []).find(
        (item) => item.slot >= 100 && item.id === ANSU_ID && item.count > 0,
      );
      if (!slot)
        return (notice(ws, message('#很抱歉，您的') + message('#恩师令') + message('#不足')), true);
      slot.count--;
      player.inventory.slots = player.inventory.slots.filter((item) => item.count > 0);
      // drugValue of item 2007 in the original catalog: 50,000,000 exp.
      const def = require('../items/inventory.cjs').itemDefinitions.find(
        (itemDefinition) => itemDefinition.id === ANSU_ID,
      );
      progression.reward(player, def?.drugValue || 0, 0);
      playerState.usedAnSu = true;
      save();
      changed(ws);
      self(ws);
      notice(ws, message('#使用恩师令，可获得巨额经验，出师更迅速。'));
    } else if (op === CLIENT_PACKET.SetTitle) {
      const target = packetReader.i32(),
        title = packetReader.str();
      packetReader.end();
      const row = entry(player, target);
      if (!row) return (result(ws, false), true);
      row.title = [...title.trim()].slice(0, TITLE_MAX).join('');
      save();
      sync(ws);
      const targetPeer = online(target);
      if (targetPeer) sync(targetPeer);
    } else if (op === CLIENT_PACKET.Info) {
      const target = packetReader.i32();
      packetReader.end();
      info(ws, target);
    } else if (op === CLIENT_PACKET.ShopList) {
      packetReader.u8();
      packetReader.end();
      shop(ws);
    } else if (op === CLIENT_PACKET.ShopBuy) {
      const rowId = packetReader.i32(),
        count = packetReader.u16();
      packetReader.end();
      const row = data.shop.find((goods) => goods.id === rowId);
      if (!row || count < 1 || count > 999) return (notice(ws, 'Đạo cụ không hợp lệ.'), true);
      const total = row.price * count;
      if (playerState.prestige < total)
        return (
          notice(ws, message('#很抱歉，您的') + message('#师徒声望') + message('#不足')),
          true
        );
      if (!grant(player, row.item, count)) return (notice(ws, 'Túi đồ đã đầy.'), true);
      playerState.prestige -= total;
      save();
      changed(ws);
      self(ws);
      send(ws, OUT, (writer) => writer.u8(SERVER_PACKET.Bought));
    } else return false;
    return true;
  }

  function bind(masterRole, discipleRole) {
    if (state(discipleRole).master || state(masterRole).disciples.length >= MAX_DISCIPLES)
      return false;
    if (masterRole.id === discipleRole.id) return false;
    state(masterRole).disciples.push({ id: discipleRole.id, title: '', exp: 0, prestige: 0 });
    state(discipleRole).master = masterRole.id;
    state(discipleRole).level = discipleRole.level || 1;
    save();
    for (const partner of [masterRole, discipleRole]) {
      const peer = online(partner.id);
      if (peer) sync(peer);
    }
    return true;
  }

  return {
    handle,
    bind,
    state: state,
    medicine: { id: medicineItemId, prestige: MEDICINE_PRESTIGE },
    login(ws) {
      const playerState = state(ws.role);
      // Solo play: with nobody else in the save, the stand-in master is what the candidate list offers.
      solo?.standIns(ws);
      if (accrue(ws.role)) save();
      sync(ws);
      if ((ws.role.level || 1) >= LEVEL_MIN) {
        if (!playerState.master && !playerState.disciples.length) recommend(ws, 0);
        else if (playerState.disciples.length && playerState.disciples.length < MAX_DISCIPLES)
          recommend(ws, 1);
      }
      // Nudge the Ân Sư Lệnh prompt when one is sitting in the bag unused.
      if (
        !playerState.usedAnSu &&
        (ws.role.inventory?.slots || []).some(
          (item) => item.slot >= 100 && item.id === ANSU_ID && item.count > 0,
        )
      )
        send(ws, OUT, (writer) => writer.u8(SERVER_PACKET.AnSuTip));
    },
    tick(ws) {
      if (Date.now() - (ws.mentorTick || 0) < 2000) return;
      ws.mentorTick = Date.now();
      if (accrue(ws.role)) {
        save();
        self(ws);
      }
    },
    logout(ws) {
      syncPair(ws.role);
    },
  };
};
module.exports.constants = {
  LEVEL_MIN,
  MAX_DISCIPLES,
  ANSU_ID,
  REWARD_STEP,
  TITLE_MAX,
  SHOP_KIND,
  MEDICINE_ID_DEFAULT,
  MEDICINE_PRESTIGE,
};
