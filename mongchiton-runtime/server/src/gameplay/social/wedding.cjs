// Kết hôn (marriage). Wire layout recovered from the original client, build 7c1bebf98598: the
// store in src/main.js uses one packet id per message (C 880/882/884/885/887/889/891/893/895/897,
// S 881/883/886/888/890/892/894/896/898) and the readers exported by src/chunk-NDEAGGZK.js.
// See docs/PROTOCOL-KET-HON.md. Balance data is resolved-data/client-data/wedding.json.
const {
  CLIENT_PACKET,
  SERVER_PACKET,
  WHISPER_MAX_LEN,
  WHISPER_MAX,
  PROPOSE_SECONDS,
  DIVORCE_FEE,
  SONGPHI_MIN,
  SONGPHI_MAX,
  FEAST_FAVOR,
  message,
  jades,
  jadeOf,
  gradeOf,
  pairItems,
  inbound,
} = require('./wedding/constants.cjs');

const { createCoupleSkills } = require('./wedding/couple-skills.cjs');
const { createWeddingPackets } = require('./wedding/packets.cjs');

module.exports = function ({
  send,
  clients,
  roles,
  save,
  scenes = new Map(),
  stats = () => ({}),
  grant = () => false,
  changed = () => {},
  warp = null,
  solo = null,
}) {
  // Solo play (server/data/social/solo-rules.json, LOCAL): an offline spouse-to-be who may be answered for
  // (a stand-in, your own other character, or anyone while you play alone) says yes on their behalf.
  const answers = (ws, person) => !!solo && !!person && solo.consent(ws, person);
  const soloRules = solo?.rules?.wedding || {};
  const online = (id) => [...clients].find((client) => client.ready && client.role?.id === id);
  const role = (id) => roles().find((role) => role.id === id);
  const proposals = new Map(); // `${targetId}:${fromId}` -> { jade, until }
  let whisperSeq = 0;
  function reader(body) {
    let offset = 0;
    const take = (count) => {
      if (offset + count > body.length) throw Error('wedding length');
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
        if (offset !== body.length) throw Error('wedding length');
      },
    };
  }
  function state(role) {
    role.wedding ??= {};
    const wedding = role.wedding;
    wedding.spouse ??= 0;
    wedding.spouseName ??= '';
    wedding.jade ??= 0;
    wedding.at ??= 0;
    wedding.husband ??= '';
    wedding.wife ??= '';
    wedding.favor ??= 0;
    wedding.whispers ??= [];
    wedding.reclaim ??= 0;
    wedding.swap ??= 0;
    wedding.divorceFrom ??= 0;
    wedding.songPhiAt ??= 0;
    for (const row of wedding.whispers) whisperSeq = Math.max(whisperSeq, row.id || 0);
    return wedding;
  }
  const notice = (ws, text) => {
    if (text) send(ws, 112, (writer) => writer.u8(1).str(text));
  };
  // Local convention: sex 0 wears the left half (good1) as the husband, sex 1 the right (good2).
  const isHusband = (role) => !(role.sex || 0);
  const halfOf = (role, jade) => {
    const j = jadeOf(jade);
    return j ? (isHusband(role) ? j.good1 : j.good2) : 0;
  };
  const guildName = (role) =>
    roles().find((guildOwner) =>
      guildOwner.guildData?.members?.some((member) => member.id === role.id),
    )?.guildData?.name || '';
  const bag = (role) => (role.inventory?.slots || []).filter((item) => item.slot >= 100);
  const countOf = (role, id) =>
    bag(role).reduce((total, item) => total + (item.id === id ? item.count || 0 : 0), 0);
  function consume(role, id, count) {
    if (countOf(role, id) < count) return false;
    let left = count;
    for (const item of bag(role))
      if (item.id === id && left > 0) {
        const used = Math.min(left, item.count);
        item.count -= used;
        left -= used;
      }
    role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
    return true;
  }
  // A jade half may be worn (slot 15/16) rather than carried, so strip both places.
  function strip(role, id) {
    if (!id || !role.inventory?.slots) return;
    role.inventory.slots = role.inventory.slots.filter(
      (item) => !(item.id === id && item.slot < 100),
    );
    consume(role, id, 1);
  }
  const { coupleSkills, learn, forget } = createCoupleSkills({ state });
  const { self, info, card, writeJade, whisperRow, whispers } = createWeddingPackets({
    send,
    scenes,
    stats,
    online,
    role,
    state,
    halfOf,
    guildName,
    coupleSkills,
  });

  function refresh(ws) {
    self(ws);
    if (state(ws.role).spouse) {
      info(ws);
      whispers(ws);
    }
  }
  function syncBoth(role) {
    for (const id of [role.id, state(role).spouse]) {
      const peer = id && online(id);
      if (peer) refresh(peer);
    }
  }

  function marry(first, second, jade) {
    const husband = isHusband(first) ? first : second,
      wife = husband === first ? second : first;
    const at = Date.now();
    for (const [one, other] of [
      [first, second],
      [second, first],
    ]) {
      const playerState = state(one);
      playerState.spouse = other.id;
      playerState.spouseName = other.name;
      playerState.jade = jade;
      playerState.at = at;
      playerState.husband = husband.name;
      playerState.wife = wife.name;
      playerState.favor = 0;
      playerState.whispers = [];
      playerState.divorceFrom = 0;
      playerState.songPhiAt = 0;
      playerState.swap = 0;
      const half = halfOf(one, jade);
      if (half) grant(one, half, 1);
      learn(one);
    }
    save();
    for (const [one, other] of [
      [first, second],
      [second, first],
    ]) {
      const peer = online(one.id);
      if (!peer) continue;
      send(peer, SERVER_PACKET.Success, (writer) =>
        writer
          .u8(other.head || 0)
          .str(other.name)
          .u8(one.head || 0),
      );
      notice(
        peer,
        message('WeddingMarriageSuccess_Mediator#成功结为夫妻').split('$0').join(other.name),
      );
      changed(peer);
      refresh(peer);
    }
    return true;
  }
  // "Sau khi ly hôn ... giữ 1/2 ngọc bội để làm kỷ niệm": the worn half goes away and becomes
  // reclaimable, which is the flag the client's "Nhận 1/2 ngọc bội đính hôn" button needs.
  function divorce(person) {
    const playerState = state(person),
      spouse = role(playerState.spouse);
    for (const one of [person, spouse].filter(Boolean)) {
      const playerState = state(one),
        half = halfOf(one, playerState.jade) || 0;
      strip(one, half);
      playerState.reclaim = half;
      playerState.spouse = 0;
      playerState.spouseName = '';
      playerState.jade = 0;
      playerState.at = 0;
      playerState.husband = '';
      playerState.wife = '';
      playerState.favor = 0;
      playerState.whispers = [];
      playerState.divorceFrom = 0;
      playerState.swap = 0;
      forget(one);
    }
    save();
    for (const one of [person, spouse].filter(Boolean)) {
      const peer = online(one.id);
      if (!peer) continue;
      send(peer, SERVER_PACKET.Divorce, (writer) => writer.u8(0));
      changed(peer);
      refresh(peer);
    }
  }

  function handle(ws, id, body) {
    if (!ws.ready || !inbound.has(id)) return false;
    const packetReader = reader(body),
      player = ws.role,
      playerState = state(player);
    if (id === CLIENT_PACKET.Propose) {
      const target = packetReader.i32();
      packetReader.end();
      const candidate = role(target);
      if (!candidate || candidate.id === player.id)
        return (notice(ws, 'Không tìm thấy người chơi.'), true);
      if (playerState.spouse) return (notice(ws, 'Bạn đã có phối ngẫu.'), true);
      if (state(candidate).spouse) return (notice(ws, 'Người ấy đã có phối ngẫu.'), true);
      send(ws, SERVER_PACKET.Propose, (writer) => card(writer, candidate));
    } else if (id === CLIENT_PACKET.ShopList) {
      packetReader.end();
      send(ws, SERVER_PACKET.Shop, (writer) => {
        writer.u8(jades.length);
        for (const j of jades)
          writer.i32(j.id).i32(j.price).i32(j.skill1).i32(j.skill2).i32(j.good1).i32(j.good2);
      });
    } else if (id === CLIENT_PACKET.Buy) {
      const jade = packetReader.i32();
      packetReader.end();
      const j = jades.find((x) => x.id === jade);
      if (!j) return (notice(ws, message('WeddingLaunchProposal_Mediator#该物品不是玉佩')), true);
      if ((player.copper || 0) < j.price) return (notice(ws, 'Không đủ đồng.'), true);
      if (!grant(player, j.id, 1)) return (notice(ws, 'Túi đồ đã đầy.'), true);
      player.copper -= j.price;
      save();
      changed(ws);
    } else if (id === CLIENT_PACKET.Send) {
      const target = packetReader.i32(),
        jade = packetReader.i32();
      packetReader.end();
      const candidate = role(target),
        peer = online(target);
      if (!candidate || candidate.id === player.id || playerState.spouse || state(candidate).spouse)
        return (notice(ws, 'Không thể cầu hôn người này.'), true);
      if (!pairItems.has(jade))
        return (notice(ws, message('WeddingLaunchProposal_Mediator#该物品不是玉佩')), true);
      if (!countOf(player, jade))
        return (notice(ws, message('WeddingLaunchProposal_Mediator#请先放入玉佩')), true);
      if (!peer && answers(ws, candidate)) {
        if (!consume(player, jade, 1))
          return (notice(ws, message('WeddingLaunchProposal_Mediator#请先放入玉佩')), true);
        notice(ws, `${candidate.name} đang ngoại tuyến và đã nhận lời cầu hôn.`);
        marry(player, candidate, jade);
        return true;
      }
      if (!peer) return (notice(ws, 'Người chơi không trực tuyến.'), true);
      proposals.set(`${candidate.id}:${player.id}`, {
        jade,
        until: Date.now() + PROPOSE_SECONDS * 1000,
      });
      send(peer, SERVER_PACKET.Affirm, (writer) => {
        card(writer, player);
        writeJade(writer, jade);
        writer.u16(PROPOSE_SECONDS);
      });
      notice(ws, message('WeddingLaunchProposal_Mediator#求婚请求已经发送'));
    } else if (id === CLIENT_PACKET.Answer) {
      const from = packetReader.i32(),
        jade = packetReader.i32(),
        accept = packetReader.u8();
      packetReader.end();
      const key = `${player.id}:${from}`,
        ask = proposals.get(key);
      proposals.delete(key);
      const suitor = role(from);
      if (!accept || !ask || ask.jade !== jade || ask.until < Date.now() || !suitor) return true;
      if (playerState.spouse || state(suitor).spouse)
        return (notice(ws, 'Không thể kết hôn.'), true);
      if (!consume(suitor, jade, 1))
        return (notice(ws, message('WeddingLaunchProposal_Mediator#请先放入玉佩')), true);
      marry(suitor, player, jade);
    } else if (id === CLIENT_PACKET.Refresh) {
      packetReader.end();
      refresh(ws);
    } else if (id === CLIENT_PACKET.Whisper) {
      const op = packetReader.u8();
      if (op === 0) {
        packetReader.end();
        if (!playerState.spouse) return (notice(ws, 'Chưa có phối ngẫu.'), true);
        send(ws, SERVER_PACKET.Whisper, (writer) => writer.u8(0));
      } else if (op === 1) {
        const text = packetReader.str().trim().slice(0, WHISPER_MAX_LEN);
        packetReader.end();
        const other = role(playerState.spouse);
        if (!text || !other) return true;
        const row = { id: ++whisperSeq, at: Date.now(), from: player.id, text };
        for (const one of [player, other]) {
          const playerState = state(one);
          playerState.whispers.push({ ...row });
          while (playerState.whispers.length > WHISPER_MAX) playerState.whispers.shift();
        }
        save();
        for (const one of [player, other]) {
          const peer = online(one.id);
          if (peer)
            send(peer, SERVER_PACKET.Whisper, (writer) => {
              writer.u8(1);
              whisperRow(writer, one.id, row);
            });
        }
      } else if (op === 2) {
        const rowId = packetReader.i32();
        packetReader.end();
        const other = role(playerState.spouse);
        if (!playerState.whispers.some((x) => x.id === rowId)) return true;
        for (const one of [player, other].filter(Boolean))
          state(one).whispers = state(one).whispers.filter((x) => x.id !== rowId);
        save();
        for (const one of [player, other].filter(Boolean)) {
          const peer = online(one.id);
          if (peer) send(peer, SERVER_PACKET.Whisper, (writer) => writer.u8(2).i32(rowId));
        }
      } else {
        packetReader.end();
      }
    } else if (id === CLIENT_PACKET.Jade) {
      const op = packetReader.u8(),
        value = packetReader.i32();
      packetReader.end();
      if (op === 0) {
        playerState.swap = 0;
        send(ws, SERVER_PACKET.Swap, (writer) => {
          writer.u8(0);
          writeJade(writer, playerState.jade);
        });
      } else if (op === 1) {
        if (!playerState.spouse) return (notice(ws, 'Chưa có phối ngẫu.'), true);
        if (!pairItems.has(value))
          return (notice(ws, message('WeddingTeam_Mediator#该物品不是玉佩')), true);
        // The swap panel's own note: only a higher grade may replace the current jade.
        if (gradeOf(value) <= gradeOf(playerState.jade) || !countOf(player, value))
          return (notice(ws, message('WeddingTeam_Mediator#请先放入高级玉佩')), true);
        playerState.swap = value;
        send(ws, SERVER_PACKET.Swap, (writer) => {
          writer.u8(1);
          writeJade(writer, value);
        });
      } else if (op === 2) {
        const other = role(playerState.spouse);
        if (!other || playerState.swap !== value || !pairItems.has(value))
          return (notice(ws, message('WeddingTeam_Mediator#请先放入高级玉佩')), true);
        if (gradeOf(value) <= gradeOf(playerState.jade) || !consume(player, value, 1))
          return (notice(ws, message('WeddingTeam_Mediator#请先放入高级玉佩')), true);
        for (const one of [player, other]) {
          const playerState = state(one),
            old = halfOf(one, playerState.jade) || 0;
          strip(one, old);
          playerState.reclaim = old;
          playerState.jade = value;
          playerState.swap = 0;
          const half = halfOf(one, value);
          if (half) grant(one, half, 1);
          learn(one);
        }
        save();
        send(ws, SERVER_PACKET.Swap, (writer) => writer.u8(2).i32(0));
        for (const one of [player, other]) {
          const peer = online(one.id);
          if (peer) {
            changed(peer);
            refresh(peer);
          }
        }
      } else if (op === 3) {
        if (!playerState.reclaim) return true;
        if (!grant(player, playerState.reclaim, 1)) return (notice(ws, 'Túi đồ đã đầy.'), true);
        playerState.reclaim = 0;
        save();
        changed(ws);
        self(ws);
      }
    } else if (id === CLIENT_PACKET.Divorce) {
      const op = packetReader.u8();
      if (op === 0) {
        packetReader.end();
        const peer = playerState.spouse && online(playerState.spouse);
        // Solo play: an offline spouse who may be answered for agrees, as if they had pressed Đồng ý.
        if (!peer && answers(ws, role(playerState.spouse))) {
          divorce(player);
          return true;
        }
        if (!peer) return (notice(ws, 'Phối ngẫu phải đang trực tuyến.'), true);
        state(peer.role).divorceFrom = player.id;
        save();
        send(peer, SERVER_PACKET.Divorce, (writer) => writer.u8(1));
      } else if (op === 1) {
        packetReader.end();
        if (!playerState.spouse) return (notice(ws, 'Chưa có phối ngẫu.'), true);
        if ((player.copper || 0) < DIVORCE_FEE) return (notice(ws, 'Không đủ đồng.'), true);
        player.copper -= DIVORCE_FEE;
        divorce(player);
      } else if (op === 2) {
        const accept = packetReader.u8();
        packetReader.end();
        const from = playerState.divorceFrom;
        playerState.divorceFrom = 0;
        if (!accept || !from || from !== playerState.spouse) {
          save();
          return true;
        }
        divorce(player);
      } else {
        packetReader.end();
      }
    } else if (id === CLIENT_PACKET.SongPhi) {
      const skill = packetReader.i32();
      packetReader.end();
      const spouse = role(playerState.spouse),
        peer = playerState.spouse && online(playerState.spouse);
      if (skill < SONGPHI_MIN || skill > SONGPHI_MAX || !coupleSkills(player).includes(skill))
        return (notice(ws, 'Chưa học Song Phi.'), true);
      // Solo play: Song Phi reaches an offline spouse at the spot they were saved.
      if (!spouse || (!peer && !answers(ws, spouse)))
        return (notice(ws, 'Phối ngẫu không trực tuyến.'), true);
      if (Date.now() - playerState.songPhiAt < 40000)
        return (notice(ws, 'Song Phi đang hồi.'), true);
      if (!warp || !warp(ws, spouse.scene, spouse.x, spouse.y))
        return (notice(ws, 'Không thể truyền tống lúc này.'), true);
      playerState.songPhiAt = Date.now();
      save();
      self(ws);
    } else return false;
    return true;
  }

  // Solo play: with nobody else in the save, a stand-in partner (solo-rules.json `standIns`) is made
  // and put on the friend list once, so the client's own name menu (source "friend" → Cầu hôn) reaches it.
  function introduce(ws) {
    const role = ws.role,
      playerState = state(role);
    if (playerState.spouse || role.soloPartner) return;
    const partner = solo?.standIns(ws)?.partner;
    if (!partner) return;
    role.soloPartner = partner.id;
    for (const [owner, friend] of [
      [role, partner],
      [partner, role],
    ]) {
      owner.friends ||= [];
      if (!owner.friends.includes(friend.id)) owner.friends.push(friend.id);
    }
    save();
    notice(
      ws,
      `Chơi một mình: ${partner.name} đã được thêm vào hảo hữu. Mở menu tên trong danh sách hảo hữu để Cầu hôn.`,
    );
  }

  return {
    handle,
    state: state,
    marry,
    divorce,
    coupleSkills,
    feastTier: (role) => FEAST_FAVOR.filter((count) => state(role).favor >= count).length,
    login(ws) {
      if (state(ws.role).spouse) learn(ws.role);
      introduce(ws);
      refresh(ws);
      const spousePeer = online(state(ws.role).spouse);
      if (spousePeer) self(spousePeer);
    },
    logout(ws) {
      const spousePeer = online(state(ws.role).spouse);
      if (spousePeer) self(spousePeer);
    },
    // Local balance: time spent in the same scene as the spouse raises favor, which is what the
    // marriage-success panel gates the three banquet tiers on (250 / 2500 / 25000).
    tick(ws) {
      const playerState = state(ws.role);
      if (!playerState.spouse || Date.now() - (ws.weddingTick || 0) < 60000) return;
      ws.weddingTick = Date.now();
      const spousePeer = online(playerState.spouse);
      if (spousePeer && spousePeer.role.scene === ws.role.scene) {
        playerState.favor += 1;
        save();
      }
      // Solo play: a spouse who cannot be online with you grows favour while you are (LOCAL rate).
      else if (!spousePeer && answers(ws, role(playerState.spouse))) {
        const add = soloRules.favorPerMinute ?? 1;
        if (add > 0) {
          playerState.favor += add;
          const spouse = role(playerState.spouse);
          if (spouse) state(spouse).favor = playerState.favor;
          save();
          self(ws);
        }
      }
    },
  };
};
