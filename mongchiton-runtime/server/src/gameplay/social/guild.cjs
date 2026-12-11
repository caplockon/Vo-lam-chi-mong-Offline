// Guild state is stored on its founder's persisted role; membership is keyed by role id.
const { createGuildPackets } = require('./guild/packets.cjs');
module.exports = function ({ send, clients, roles, save, changed = () => {} }) {
  const all = () =>
      roles()
        .map((role) => role.guildData)
        .filter(Boolean),
    guildById = (id) => all().find((guild) => guild.id === id),
    role = (id) => roles().find((role) => role.id === id),
    own = (role) => all().find((guild) => guild.members.some((member) => member.id === role.id)),
    online = (id) => [...clients].find((client) => client.ready && client.role?.id === id);
  const { member, manage, self, tags, sync, info, members, applications } = createGuildPackets({
    send,
    clients,
    roles,
    save,
    guildById,
    role,
    own,
    online,
  });

  const invites = new Map();
  function reader(body) {
    let offset = 0;
    function take(count) {
      if (offset + count > body.length) throw Error('guild length');
      const at = offset;
      offset += count;
      return at;
    }
    return {
      u8: () => body.readUInt8(take(1)),
      u16: () => body.readUInt16BE(take(2)),
      u32: () => body.readUInt32BE(take(4)),
      i32: () => body.readInt32BE(take(4)),
      f64: () => body.readDoubleBE(take(8)),
      str: () => {
        const length = body.readUInt16BE(take(2)),
          at = take(length);
        return body.toString('utf8', at, at + length).normalize('NFC');
      },
      end: () => {
        if (offset !== body.length) throw Error('guild length');
      },
    };
  }

  const result = (ws, op, ok, text) => {
    send(ws, 481, (writer) => writer.u8(op).u8(ok ? 1 : 0));
    if (text) send(ws, 112, (writer) => writer.u8(1).str(text));
  };

  function add(guild, player) {
    if (own(player) || guild.members.length >= 50) return false;
    guild.members.push({ id: player.id, rank: 0, title: '', gong: 0, copper: 0, at: Date.now() });
    guild.applies = guild.applies.filter((application) => application.id !== player.id);
    return true;
  }

  function handle(ws, id, body) {
    if (!ws.ready) return false;
    const supported = [
      450, 451, 452, 453, 455, 456, 457, 458, 459, 460, 461, 462, 463, 464, 465, 466, 467, 471, 472,
      473, 474, 1800, 1801, 1803, 1804, 1805, 1806,
    ];
    if (!supported.includes(id)) return false;
    const packetReader = reader(body),
      player = ws.role,
      guild = own(player),
      membership = member(guild, player.id),
      fail = (op, text) => result(ws, op, false, text);
    if (id === 1800 || id === 450) {
      let filter = 0,
        per = 10,
        page = 1;
      if (id === 1800) {
        filter = packetReader.u8();
        per = Math.max(1, Math.min(50, packetReader.u16()));
        page = Math.max(1, packetReader.u16());
      }
      packetReader.end();
      const rows = all().filter((x) => filter === 0 || (filter === 1 ? x.autoJoin : !x.autoJoin)),
        slice = rows.slice((page - 1) * per, page * per);
      send(ws, 477, (writer) => {
        writer
          .u8(filter)
          .u16(page)
          .u16(Math.max(1, Math.ceil(rows.length / per)))
          .u16(rows.length)
          .str('')
          .u8(slice.length);
        for (const x of slice) {
          const leader = x.members.find((member) => member.rank === 1),
            leaderRole = role(leader.id);
          writer
            .i32(x.id)
            .str(x.name)
            .i32(leaderRole.id)
            .str(leaderRole.name)
            .u8(online(leaderRole.id) ? 1 : 0)
            .u16(x.members.length)
            .u16(50)
            .u32(x.members.reduce((total, member) => total + role(member.id).level, 0))
            .u8(1)
            .u8(x.autoJoin ? 1 : 0)
            .u8(x.applies.some((application) => application.id === player.id) ? 1 : 0);
        }
      });
    } else if (id === 451) {
      const target = packetReader.i32();
      packetReader.end();
      info(ws, target);
    } else if (id === 452) {
      packetReader.u32();
      packetReader.end();
      members(ws, guild);
    } else if (id === 453) {
      packetReader.end();
      applications(ws, guild);
    } else if (id === 473) {
      const name = packetReader.str();
      packetReader.end();
      send(ws, 485, (writer) =>
        writer
          .str(name)
          .u8(/^[\p{L}\p{N} ]{2,6}$/u.test(name) && !all().some((x) => x.name === name) ? 1 : 0),
      );
    } else if (id === 1801) {
      const name = packetReader.str(),
        notice = packetReader.str(),
        flagName = packetReader.str(),
        flagImg = packetReader.u8();
      packetReader.end();
      if (
        flagImg < 1 ||
        flagImg > 4 ||
        guild ||
        !/^[\p{L}\p{N} ]{2,6}$/u.test(name) ||
        all().some((x) => x.name === name) ||
        [...flagName].length < 2 ||
        [...flagName].length > 6
      )
        return fail(1, 'Tên bang hoặc tên cờ không hợp lệ / đã tồn tại.');
      const token = player.inventory?.slots.find(
        (slot) => slot.slot >= 100 && slot.id === 1209 && slot.count > 0,
      );
      if (player.level < 30 || player.copper < 1000000 || !token)
        return fail(1, 'Cần cấp 30, 1.000.000 đồng và 1 Bang Chủ Lệnh.');
      player.copper -= 1000000;
      token.count--;
      player.inventory.slots = player.inventory.slots.filter((slot) => slot.count > 0);
      player.guildData = {
        id: player.id,
        name,
        notice: notice.slice(0, 200),
        flagName,
        flagImg,
        at: Date.now(),
        autoJoin: false,
        copper: 0,
        applies: [],
        members: [{ id: player.id, rank: 1, title: '', gong: 0, copper: 0, at: Date.now() }],
      };
      changed(ws);
      sync(player.guildData);
      result(ws, 1, true);
    } else if (id === 455 || id === 1806) {
      const target = packetReader.i32(),
        name = id === 1806 ? packetReader.str() : null;
      packetReader.end();
      const to =
        id === 455
          ? guildById(target)
          : own(role(target) || roles().find((role) => role.name === name) || {});
      if (!to || guild) return fail(2, 'Không thể xin vào bang.');
      if (to.autoJoin) add(to, player);
      else if (!to.applies.some((application) => application.id === player.id))
        to.applies.push({ id: player.id, at: Date.now() });
      sync(to);
      result(ws, 2, true);
    } else if (id === 456) {
      const target = packetReader.i32();
      packetReader.end();
      const to = guildById(target);
      if (to) {
        to.applies = to.applies.filter((application) => application.id !== player.id);
        sync(to);
      }
      result(ws, 3, true);
    } else if (id === 457) {
      const target = packetReader.i32(),
        accept = packetReader.u8();
      packetReader.end();
      if (
        !manage(guild, player.id) ||
        !guild.applies.some((application) => application.id === target)
      )
        return fail(4, 'Không đủ quyền.');
      if (accept) add(guild, role(target));
      guild.applies = guild.applies.filter((application) => application.id !== target);
      sync(guild);
      result(ws, 4, true);
    } else if (id === 458) {
      const name = packetReader.str();
      packetReader.end();
      const client = [...clients].find((client) => client.ready && client.role?.name === name);
      if (!manage(guild, player.id) || !client || own(client.role))
        return fail(5, 'Không thể mời người chơi này.');
      invites.set(client.role.id + ':' + guild.id, Date.now() + 60000);
      send(client, 482, (writer) =>
        writer
          .i32(guild.id)
          .str(guild.name)
          .u8(1)
          .i32(player.id)
          .str(player.name)
          .u16(player.level),
      );
      result(ws, 5, true);
    } else if (id === 459) {
      const target = packetReader.i32(),
        accept = packetReader.u8();
      packetReader.end();
      const key = player.id + ':' + target,
        until = invites.get(key);
      invites.delete(key);
      const to = guildById(target);
      if (accept && to && until > Date.now() && add(to, player)) {
        sync(to);
        result(ws, 6, true);
      }
    } else if (id === 460 || id === 461) {
      const target = id === 461 ? packetReader.i32() : player.id;
      packetReader.end();
      const timer = member(guild, target);
      if (
        !timer ||
        timer.rank === 1 ||
        (id === 461 && (!manage(guild, player.id) || (timer.rank === 2 && membership.rank !== 1)))
      )
        return fail(id === 460 ? 7 : 8, 'Không thể rời bang hoặc khai trừ người chơi này.');
      guild.members = guild.members.filter((member) => member.id !== target);
      sync(guild);
      result(ws, id === 460 ? 7 : 8, true);
    } else if (id === 462 || id === 463) {
      const target = packetReader.i32(),
        value = id === 462 ? packetReader.u8() : packetReader.str();
      packetReader.end();
      const timer = member(guild, target);
      if (membership?.rank !== 1 || !timer || target === player.id)
        return fail(id === 462 ? 9 : 10, 'Chỉ bang chủ có quyền.');
      if (id === 462) {
        if (value > 5) return fail(9, 'Chức vụ không hợp lệ.');
        if (value === 1) membership.rank = 0;
        timer.rank = value;
      } else timer.title = value.slice(0, 6);
      sync(guild);
      result(ws, id === 462 ? 9 : 10, true);
    } else if (id === 464) {
      const notice = packetReader.str();
      packetReader.end();
      if (membership?.rank !== 1) return fail(11, 'Chỉ bang chủ có quyền.');
      guild.notice = notice.slice(0, 200);
      sync(guild);
      result(ws, 11, true);
    } else if (id === 465 || id === 466 || id === 1805) {
      const value = packetReader.u8();
      packetReader.end();
      if (id === 466) {
        player.guildAutoInvite = !!value;
        save();
        self(ws);
      } else if (id === 465 && manage(guild, player.id)) {
        guild.autoJoin = !!value;
        sync(guild);
        result(ws, 12, true);
      }
    } else if (id === 467) {
      const amount = packetReader.f64();
      packetReader.end();
      if (
        !guild ||
        !Number.isSafeInteger(amount) ||
        amount < 10000 ||
        amount > player.copper ||
        !Number.isSafeInteger(guild.copper + amount)
      )
        return fail(13, 'Số tiền cống hiến không hợp lệ.');
      player.copper -= amount;
      guild.copper += amount;
      membership.copper += amount;
      membership.gong = Math.floor(membership.copper / 300000) + (membership.tokenGong || 0);
      changed(ws);
      sync(guild);
      result(ws, 13, true);
    } else if (id === 1804) {
      const count = packetReader.u8(),
        rows = [];
      for (let i = 0; i < count; i++)
        rows.push({ id: packetReader.i32(), count: packetReader.i32() });
      packetReader.end();
      const totals = new Map();
      for (const row of rows) {
        if (![1209, 2031, 2032, 2033, 2034].includes(row.id) || row.count < 1)
          return fail(19, 'Lệnh bài không hợp lệ.');
        totals.set(row.id, (totals.get(row.id) || 0) + row.count);
      }
      if (!guild || count < 1 || count > 6) return fail(19, 'Không thể cống hiến.');
      for (const [id, contribution] of totals)
        if (
          (player.inventory?.slots
            .filter((slot) => slot.slot >= 100 && slot.id === id)
            .reduce((sum, slot) => sum + slot.count, 0) || 0) < contribution
        )
          return fail(19, 'Không đủ lệnh bài.');
      guild.tokens ||= {};
      for (const [id, contribution] of totals) {
        let left = contribution;
        for (const slot of player.inventory.slots)
          if (slot.slot >= 100 && slot.id === id) {
            const used = Math.min(left, slot.count);
            slot.count -= used;
            left -= used;
          }
        guild.tokens[id] = (guild.tokens[id] || 0) + contribution;
        membership.tokenGong = (membership.tokenGong || 0) + contribution;
      }
      membership.gong = Math.floor(membership.copper / 300000) + (membership.tokenGong || 0);
      player.inventory.slots = player.inventory.slots.filter((slot) => slot.count > 0);
      changed(ws);
      sync(guild);
      result(ws, 19, true);
    } else if (id === 471) {
      packetReader.end();
      if (membership?.rank !== 1) return fail(17, 'Chỉ bang chủ có quyền.');
      for (const role of roles()) if (role.guildData?.id === guild.id) delete role.guildData;
      sync(guild);
      result(ws, 17, true);
    } else if (id === 472) {
      const text = packetReader.str().slice(0, 300);
      packetReader.end();
      if (guild)
        for (const member of guild.members) {
          const applicant = online(member.id);
          if (applicant)
            send(applicant, 483, (writer) =>
              writer.u32(player.id).str(player.name).u8(membership.rank).str(text),
            );
        }
    } else if (id === 474) {
      packetReader.end();
      send(ws, 486, (writer) => writer.f64(Date.now()).u16(0));
    } else if (id === 1803) {
      const name = packetReader.str(),
        page = packetReader.u16();
      packetReader.end();
      const rows = roles()
        .filter((role) => role.name.includes(name))
        .slice(Math.max(0, page - 1) * 20, page * 20);
      send(ws, 1822, (writer) => {
        writer.str(name).u16(page).u8(rows.length);
        for (const row of rows)
          writer
            .i32(row.id)
            .str(row.name)
            .u16(row.level)
            .u8(row.party || 0);
      });
    }
    return true;
  }
  return {
    handle,
    login: (ws) => {
      self(ws);
      tags(ws);
    },
    contribution: (role) => member(own(role), role.id)?.gong || 0,
  };
};
