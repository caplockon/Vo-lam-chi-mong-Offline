// Outgoing guild packets: own state, name tags, details, members, applications. Owns the revision
// number the client uses to spot a stale list.

function createGuildPackets({ send, clients, roles, save, guildById, role, own, online }) {
  let rev = 0;
  const member = (guild, id) => guild?.members.find((member) => member.id === id);
  const manage = (guild, id) => [1, 2].includes(member(guild, id)?.rank);
  function self(ws) {
    const guild = own(ws.role),
      membership = member(guild, ws.role.id);
    send(ws, 475, (writer) =>
      writer
        .i32(guild?.id || 0)
        .str(guild?.name || '')
        .u8(membership?.rank || 0)
        .u8(guild ? 1 : 0)
        .f64(membership?.gong || 0)
        .u8(ws.role.guildAutoInvite ? 1 : 0)
        .u16(manage(guild, ws.role.id) ? guild.applies.length : 0)
        .u16(30)
        .f64(1000000)
        .i32(1209),
    );
  }
  function tags(ws) {
    send(ws, 476, (writer) => {
      const rows = roles().filter((role) => own(role));
      writer.u16(rows.length);
      for (const row of rows) writer.u32(row.id).str(own(row).name);
    });
  }
  function sync(guild) {
    save();
    for (const client of clients)
      if (client.ready && client.role) {
        self(client);
        tags(client);
        if (own(client.role) === guild) send(client, 484, (writer) => writer.u8(15));
      }
  }
  function info(ws, id) {
    const guild = guildById(id) || (!id && own(ws.role));
    send(ws, 478, (writer) => {
      writer.i32(guild?.id || id).u8(guild ? 1 : 0);
      if (!guild) return;
      const leader = guild.members.find((member) => member.rank === 1),
        mine = own(ws.role) === guild;
      writer
        .str(guild.name)
        .u8(1)
        .f64(guild.at)
        .str(role(leader.id)?.name || '')
        .u16(guild.members.length)
        .u16(50)
        .u32(guild.members.reduce((total, member) => total + (role(member.id)?.level || 0), 0))
        .str(guild.notice)
        .u8(guild.autoJoin ? 1 : 0)
        .u8(guild.members.length);
      for (const member of guild.members) {
        const player = role(member.id);
        writer
          .i32(player.id)
          .str(player.name)
          .u16(player.level)
          .u8(member.rank)
          .str(member.title)
          .i32(member.gong)
          .u8(online(player.id) ? 1 : 0);
      }
      writer.u8(mine ? 1 : 0);
      if (mine) {
        writer.u8(6).i32(0).str('Đồng').f64(guild.copper);
        for (const [id, name] of [
          [1209, 'Bang Chủ Lệnh'],
          [2031, 'Thanh Long Lệnh'],
          [2032, 'Bạch Hổ Lệnh'],
          [2033, 'Chu Tước Lệnh'],
          [2034, 'Huyền Vũ Lệnh'],
        ])
          writer
            .i32(id)
            .str(name)
            .f64(guild.tokens?.[id] || 0);
        writer
          .u8(0)
          .u8(0)
          .i32(member(guild, ws.role.id).gong)
          .f64(ws.role.copper || 0);
      }
    });
    if (guild)
      send(ws, 1820, (writer) =>
        writer
          .i32(guild.id)
          .str(guild.flagName)
          .u8(10 + guild.flagImg)
          .i32(0)
          .i32(0)
          .u8(0)
          .i32(0)
          .str('')
          .str(''),
      );
  }
  function members(ws, guild) {
    send(ws, 479, (writer) => {
      writer
        .u32(++rev)
        .u8(1)
        .f64(Date.now())
        .u8(guild?.autoJoin ? 1 : 0)
        .u16(50)
        .u8(0)
        .u16(guild?.members.length || 0);
      for (const member of guild?.members || []) {
        const player = role(member.id);
        writer
          .i32(player.id)
          .str(player.name)
          .u8(player.sex || 0)
          .u16(player.level)
          .u8(member.rank)
          .str(member.title)
          .u8(online(player.id) ? 1 : 0)
          .f64(0)
          .i32(member.gong)
          .f64(member.copper)
          .f64(member.at);
      }
    });
  }
  function applications(ws, guild) {
    const rows = manage(guild, ws.role.id) ? guild.applies : [];
    send(ws, 480, (writer) => {
      writer.f64(Date.now()).u16(rows.length);
      for (const row of rows) {
        const player = role(row.id);
        writer
          .i32(player.id)
          .str(player.name)
          .u8(player.sex || 0)
          .u16(player.level)
          .u8(online(player.id) ? 1 : 0)
          .f64(row.at);
      }
    });
  }

  return { member, manage, self, tags, sync, info, members, applications };
}

module.exports = { createGuildPackets };
