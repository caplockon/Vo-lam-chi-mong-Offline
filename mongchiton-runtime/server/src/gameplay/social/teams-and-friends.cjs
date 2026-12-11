// Wire layouts follow the original team and social client readers.
module.exports = function ({ send, clients, roles, save, scenes, stats, solo = null }) {
  const teams = new Map(),
    invites = new Map(),
    requests = new Map();
  let revision = 0;
  const online = (id) => [...clients].find((client) => client.ready && client.role?.id === id);
  const team = (ws) => [...teams.values()].find((team) => team.members.includes(ws.role.id));
  const role = (id) => roles().find((role) => role.id === id);
  function read(body) {
    let offset = 0;
    const take = (count) => {
      if (offset + count > body.length) throw Error('social length');
      const start = offset;
      offset += count;
      return start;
    };
    return {
      u8: () => body.readUInt8(take(1)),
      u16: () => body.readUInt16BE(take(2)),
      u32: () => body.readUInt32BE(take(4)),
      i32: () => body.readInt32BE(take(4)),
      str: () => {
        const length = body.readUInt16BE(take(2));
        return body.toString('utf8', take(length), offset);
      },
      end: () => {
        if (offset !== body.length) throw Error('social length');
      },
    };
  }
  function info(ws) {
    const group = team(ws);
    send(ws, 435, (writer) => {
      writer
        .u32(++revision)
        .i32(group?.id ?? -1)
        .u8(group?.flags?.[0] ?? 1)
        .u8(group?.flags?.[1] ?? 1)
        .u8(group?.flags?.[2] ?? 1)
        .u8(7)
        .str(group?.declare || '')
        .i32(group?.leader || 0)
        .u8(group?.members.length || 0);
      for (const id of group?.members || []) {
        const player = role(id),
          totals = stats(player),
          on = online(id);
        writer
          .i32(id)
          .str(player.name)
          .u8(player.party || 0)
          .u8(player.head || 0)
          .u16(player.level)
          .i32(player.combat?.hp ?? totals.hp)
          .i32(totals.hp)
          .str('')
          .i32(player.scene)
          .str(scenes.get(player.scene)?.name || '')
          .i16(player.x)
          .i16(player.y)
          .u8((player.scene === ws.role.scene ? 1 : 0) | (on ? 2 : 0));
      }
    });
  }
  function sync(group) {
    for (const id of group.members) {
      const memberPeer = online(id);
      if (memberPeer) info(memberPeer);
    }
  }
  function create(ws) {
    let group = team(ws);
    if (!group) {
      group = {
        id: ws.role.id,
        leader: ws.role.id,
        members: [ws.role.id],
        flags: [1, 1, 1],
        declare: '',
      };
      teams.set(group.id, group);
    }
    return group;
  }
  function leave(ws) {
    const group = team(ws);
    if (!group) return;
    group.members = group.members.filter((id) => id !== ws.role.id);
    if (!group.members.length) teams.delete(group.id);
    else {
      if (group.leader === ws.role.id) group.leader = group.members[0];
      sync(group);
    }
    info(ws);
  }
  function row(writer, role) {
    writer
      .u32(role.id)
      .str(role.name)
      .u16(role.level)
      .u8(online(role.id) ? 1 : 0)
      .str(online(role.id) ? scenes.get(role.scene)?.name || '' : '');
  }
  function add(left, right) {
    left.friends ||= [];
    if (!left.friends.includes(right.id)) left.friends.push(right.id);
    const applicant = online(left.id);
    if (applicant)
      send(applicant, 402, (writer) => {
        writer.u8(0);
        row(writer, right);
      });
  }
  function handle(ws, id, body) {
    if (!ws.ready) return false;
    const reader = read(body),
      player = ws.role,
      group = team(ws);
    if (id === 420) {
      reader.end();
      sync(create(ws));
    } else if (id === 421) {
      const mode = reader.u8(),
        value = mode === 0 ? reader.i32() : reader.str(),
        target =
          mode === 0
            ? online(value)
            : [...clients].find((client) => client.ready && client.role?.name === value);
      reader.end();
      if (!target || target === ws || team(target)) return true;
      const own = create(ws);
      if (own.leader !== player.id || own.members.length >= 7) return true;
      invites.set(target.role.id + ':' + player.id, { team: own.id, until: Date.now() + 60000 });
      send(target, 437, (writer) => writer.u8(1).i32(player.id).str(player.name).u16(player.level));
      sync(own);
    } else if (id === 423) {
      const target = reader.i32();
      reader.end();
      const own = teams.get(target),
        leader = own && online(own.leader);
      if (leader && !group && own.members.length < 7) {
        invites.set(own.leader + ':' + player.id, {
          team: own.id,
          applicant: player.id,
          until: Date.now() + 60000,
        });
        send(leader, 437, (writer) =>
          writer.u8(3).i32(player.id).str(player.name).u16(player.level),
        );
      }
    } else if (id === 422 || id === 427) {
      const accept = reader.u8(),
        from = reader.i32();
      reader.end();
      const key = player.id + ':' + from,
        inv = invites.get(key);
      invites.delete(key);
      if (!accept || !inv || inv.until < Date.now()) return true;
      const own = teams.get(inv.team);
      const joining = id === 427 ? online(inv.applicant) : ws;
      if (own && joining && !team(joining) && own.members.length < 7) {
        own.members.push(joining.role.id);
        sync(own);
      }
    } else if (id === 424) {
      reader.end();
      leave(ws);
    } else if (id === 425 || id === 426) {
      const target = reader.i32();
      reader.end();
      if (group?.leader === player.id && target !== player.id && group.members.includes(target)) {
        if (id === 426) group.leader = target;
        else {
          group.members = group.members.filter((member) => member !== target);
          const targetPeer = online(target);
          if (targetPeer) info(targetPeer);
        }
        sync(group);
      }
    } else if (id === 428) {
      const kind = reader.u8(),
        value = reader.u8();
      reader.end();
      if (group && kind < 3) {
        group.flags[kind] = value ? 1 : 0;
        sync(group);
      }
    } else if (id === 429) {
      const text = reader.str();
      reader.end();
      if (group?.leader === player.id) {
        group.declare = text.slice(0, 100);
        sync(group);
      }
    } else if (id === 430) {
      reader.end();
      info(ws);
    } else if (id === 431) {
      const page = reader.u16();
      reader.end();
      const all = [...teams.values()],
        rows = all.slice(Math.max(0, page - 1) * 20, page * 20);
      send(ws, 438, (writer) => {
        writer
          .u16(page)
          .u16(Math.max(1, Math.ceil(all.length / 20)))
          .u8(7)
          .u8(rows.length);
        for (const x of rows) {
          const leader = role(x.leader);
          writer
            .i32(x.id)
            .i32(x.leader)
            .str(leader.name)
            .u16(leader.level)
            .u8(x.members.length)
            .str(x.declare);
        }
      });
    } else if (id === 432) {
      const page = reader.u16(),
        name = reader.str();
      reader.end();
      const all = [...clients].filter(
          (client) =>
            client.ready &&
            client !== ws &&
            client.role.scene === player.scene &&
            client.role.name.includes(name),
        ),
        rows = all.slice(Math.max(0, page - 1) * 20, page * 20);
      send(ws, 439, (writer) => {
        writer
          .u16(page)
          .u16(Math.max(1, Math.ceil(all.length / 20)))
          .u8(rows.length);
        for (const row of rows)
          writer
            .i32(row.role.id)
            .str(row.role.name)
            .u16(row.role.level)
            .u8(row.role.party || 0)
            .str('')
            .i32(0)
            .str('')
            .u8(0);
      });
    } else if (id === 433) {
      const target = reader.i32();
      reader.end();
      const own = teams.get(target);
      send(ws, 440, (writer) => {
        writer.i32(target).u8(own?.members.length || 0);
        for (const member of own?.members || []) {
          const candidate = role(member);
          writer
            .i32(member)
            .str(candidate.name)
            .u16(candidate.level)
            .u8(candidate.party || 0);
        }
      });
    } else if (id === 392) {
      const kind = reader.u8(),
        name = reader.str();
      reader.end();
      const other = roles().find((role) => role.name === name);
      if (kind !== 0 || !other || other.id === player.id) return true;
      const otherPeer = online(other.id);
      if (otherPeer) {
        requests.set(other.id + ':' + player.id, Date.now() + 60000);
        send(otherPeer, 405, (writer) =>
          writer
            .u32(player.id)
            .str(player.name)
            .u16(player.level)
            .u8(player.head || 0)
            .u8(player.party || 0)
            .str(''),
        );
      }
      // Solo play (data/social/solo-rules.json offlineConsent, LOCAL): an offline character that may be answered for accepts.
      else if (solo?.consent(ws, other) && !(player.friends || []).includes(other.id)) {
        add(player, other);
        add(other, player);
        save();
        send(ws, 112, (writer) =>
          writer.u8(1).str(`${other.name} đang ngoại tuyến, đã tự đồng ý kết bạn.`),
        );
      }
    } else if (id === 394) {
      const target = reader.u32(),
        accept = reader.u8();
      reader.end();
      const key = player.id + ':' + target,
        until = requests.get(key);
      requests.delete(key);
      const other = role(target);
      if (accept && until > Date.now() && other) {
        add(player, other);
        add(other, player);
        save();
      }
    } else if (id === 393) {
      const kind = reader.u8(),
        target = reader.u32();
      reader.end();
      if (kind === 0) {
        player.friends = (player.friends || []).filter((friend) => friend !== target);
        send(ws, 403, (writer) => writer.u8(0).u32(target));
        save();
      }
    } else if (id === 407) {
      const kind = reader.u8(),
        flags = reader.u8(),
        token = reader.u32(),
        offset = reader.u16(),
        count = reader.u8(),
        query = reader.str();
      reader.end();
      const all = (kind === 0 ? player.friends || [] : [])
          .map(role)
          .filter((candidate) => candidate && candidate.name.includes(query)),
        rows = all.slice(offset, offset + Math.min(count, 64));
      send(ws, 414, (writer) => {
        writer.u8(kind).u32(token).u8(flags).str(query).u16(all.length).u16(offset).u8(rows.length);
        for (const found of rows) row(writer, found);
      });
    } else return false;
    return true;
  }
  function presence(ws, isOnline) {
    for (const peer of clients)
      if (peer.ready && peer !== ws && peer.role?.friends?.includes(ws.role.id))
        send(peer, 404, (writer) =>
          writer
            .u32(ws.role.id)
            .u8(isOnline ? 1 : 0)
            .u16(ws.role.level)
            .str(isOnline ? scenes.get(ws.role.scene)?.name || '' : ''),
        );
  }
  // members(roleId) -> team member ids or []; members(ws) -> team member ids, or [own id] when not in a team.
  const members = (x) => {
    if (typeof x === 'number')
      return [...teams.values()].find((team) => team.members.includes(x))?.members.slice() || [];
    return team(x)?.members.slice() || [x.role.id];
  };
  return {
    handle,
    info,
    members,
    team,
    login: (ws) => {
      info(ws);
      presence(ws, true);
    },
    tick: (ws) => {
      if (team(ws) && Date.now() - (ws.socialUpdated || 0) > 2000) {
        ws.socialUpdated = Date.now();
        info(ws);
      }
    },
    logout: (ws) => {
      leave(ws);
      presence(ws, false);
    },
  };
};
