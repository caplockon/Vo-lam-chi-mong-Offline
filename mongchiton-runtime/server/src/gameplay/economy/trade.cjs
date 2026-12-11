// Giao dịch (player-to-player trade). Wire layout from the original client, build 7c1bebf98598:
// - src/chunk-XH24KRKJ.js exports the server ids (`H`), the client ops (`q`), the money kinds
//   (`Y` = 1 đồng, `z` = 2 tpoint), the 5-row limit (`S`) and the TradeBook readers (`D`).
// - src/main.js module "trade" sends every request as C 870 `u8 op` + body.
// Item records are the ItemStore layout (economy-wire.cjs writeRecord).
//
// Nothing moves while the window is open: offers only record {slot,id,count} plus a snapshot of
// the instance. Both sides lock, both confirm, then commit() re-checks everything and swaps in one
// synchronous step, rolling back on any failure, and calls save() once.
const { reader, writeRecord } = require('./economy-wire.cjs');

const FIRST_CLIENT_PACKET = 870;
const SERVER_PACKET = {
  Invite: 871,
  Open: 872,
  Items: 873,
  Money: 874,
  Mount: 875,
  Lock: 876,
  Result: 877,
};
const CLIENT_PACKET = {
  Request: 1,
  Answer: 2,
  Cancel: 3,
  AddItem: 4,
  RemoveItem: 5,
  Money: 6,
  AddMount: 7,
  RemoveMount: 8,
  Lock: 9,
  Confirm: 10,
};
// Body size after the op byte, per op.
const SIZES = { 1: 4, 2: 5, 3: 0, 4: 4, 5: 4, 6: 9, 7: 4, 8: 4, 9: 0, 10: 0 };
const COPPER = 1,
  GOLD = 2;
const MAX_ITEMS = 5;
const I32_MAX = 0x7fffffff;
// Local rules (the client carries no numbers for these).
const INVITE_MS = 60000; // how long an invite can be answered
const RANGE = 10; // tiles, to invite and to accept
const KEEP_RANGE = 20; // tiles, beyond which an open trade is cancelled

module.exports = function trade({
  send,
  clients,
  save,
  inventory,
  refresh = () => {},
  now = Date.now,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  const online = (id) => [...clients].find((client) => client.ready && client.role?.id === id);
  const invites = new Map(); // `${targetId}:${fromId}` -> expiry
  const gone = (peer) =>
    !clients.has(peer) || (peer.readyState !== undefined && peer.readyState !== 1);
  const dead = (peer) => (peer.role.combat?.hp ?? 1) <= 0;
  // Same scene id is not enough inside dungeons: each private copy has its own world key (entity.place).
  const far = (left, right, range) =>
    left.role.scene !== right.role.scene ||
    (left.entity?.place ?? left.role.scene) !== (right.entity?.place ?? right.role.scene) ||
    Math.max(Math.abs(left.role.x - right.role.x), Math.abs(left.role.y - right.role.y)) > range;
  const side = (ws) => ws.trade?.sides.get(ws);
  const peerOf = (ws) => ws.trade?.ws.find((peer) => peer !== ws);
  const both = (trade, id, callback) => {
    for (const peer of trade.ws) send(peer, id, callback);
  };

  function items(trade, owner) {
    const side = trade.sides.get(owner);
    both(trade, SERVER_PACKET.Items, (writer) => {
      writer.i32(owner.role.id).u8(side.items.length);
      for (const item of side.items) writeRecord(writer, item.item);
    });
  }
  function money(trade, owner) {
    const side = trade.sides.get(owner);
    both(trade, SERVER_PACKET.Money, (writer) =>
      writer.i32(owner.role.id).f64(side.copper).i32(side.gold),
    );
  }
  // Ends the trade for both sides. `texts` maps a socket to its own message.
  function close(trade, texts) {
    for (const peer of trade.ws) {
      if (peer.trade === trade) delete peer.trade;
      send(peer, SERVER_PACKET.Result, (writer) =>
        writer.u8(0).str(texts.get(peer) || texts.get(null) || 'Giao dịch đã bị hủy.'),
      );
    }
  }
  function cancel(trade, text) {
    close(trade, new Map([[null, text]]));
  }

  function bagItem(role, slot) {
    const inv = role.inventory;
    return slot >= 100 && slot < 100 + inv.pages * 30
      ? inv.slots.find((item) => item.slot === slot)
      : undefined;
  }
  function commit(trade) {
    const [left, right] = trade.ws,
      leftSide = trade.sides.get(left),
      rightSide = trade.sides.get(right);
    for (const trader of trade.ws)
      if (
        gone(trader) ||
        !trader.ready ||
        trader.entity !== trade.sides.get(trader).entity ||
        dead(trader)
      )
        return cancel(trade, 'Giao dịch bị hủy.');
    if (far(left, right, KEEP_RANGE))
      return cancel(trade, 'Hai bên cách nhau quá xa, giao dịch bị hủy.');
    for (const [owner, given] of [
      [left, leftSide],
      [right, rightSide],
    ]) {
      for (const item of given.items) {
        const given = bagItem(owner.role, item.slot);
        if (!given || JSON.stringify(given) !== item.snap)
          return cancel(trade, 'Vật phẩm giao dịch đã thay đổi, giao dịch bị hủy.');
      }
      if (given.copper > (owner.role.copper || 0) || given.gold > (owner.role.wallet?.gold || 0))
        return cancel(trade, `${owner.role.name} không đủ tiền, giao dịch bị hủy.`);
    }
    const copperA = left.role.copper - leftSide.copper + rightSide.copper,
      copperB = right.role.copper - rightSide.copper + leftSide.copper;
    const goldA = left.role.wallet.gold - leftSide.gold + rightSide.gold,
      goldB = right.role.wallet.gold - rightSide.gold + leftSide.gold;
    if (![copperA, copperB, goldA, goldB].every(Number.isSafeInteger))
      return cancel(trade, 'Số tiền vượt giới hạn, giao dịch bị hủy.');
    const backup = trade.ws.map((peer) => structuredClone(peer.role.inventory));
    const restore = () =>
      trade.ws.forEach((peer, i) => {
        peer.role.inventory = backup[i];
      });
    const fromA = inventory.take(
      left.role,
      leftSide.items.map((item) => item.item),
    );
    const fromB =
      fromA &&
      inventory.take(
        right.role,
        rightSide.items.map((item) => item.item),
      );
    if (!fromA || !fromB) {
      restore();
      return cancel(trade, 'Vật phẩm giao dịch đã thay đổi, giao dịch bị hủy.');
    }
    if (!inventory.receive(left.role, fromB)) {
      restore();
      return cancel(trade, `Túi đồ của ${left.role.name} không đủ chỗ, giao dịch bị hủy.`);
    }
    if (!inventory.receive(right.role, fromA)) {
      restore();
      return cancel(trade, `Túi đồ của ${right.role.name} không đủ chỗ, giao dịch bị hủy.`);
    }
    left.role.copper = copperA;
    right.role.copper = copperB;
    left.role.wallet.gold = goldA;
    right.role.wallet.gold = goldB;
    save();
    for (const [owner, got, received] of [
      [left, fromB, rightSide],
      [right, fromA, leftSide],
    ]) {
      delete owner.trade;
      send(owner, SERVER_PACKET.Result, (writer) => {
        writer.u8(1).f64(received.copper).i32(received.gold).str('').u8(got.length);
        for (const item of got) writer.i32(item.id).i32(item.count);
      });
      inventory.snapshot(owner);
      inventory.wallet(owner);
      refresh(owner);
    }
  }

  function request(ws, targetId) {
    const target = online(targetId);
    if (!ws.ready || !target || target === ws || far(ws, target, RANGE))
      return notice(ws, 'Người chơi không ở gần hoặc không trực tuyến.');
    if (ws.trade) return notice(ws, 'Bạn đang giao dịch.');
    if (target.trade) return notice(ws, `${target.role.name} đang bận giao dịch.`);
    if (dead(ws) || dead(target)) return notice(ws, 'Không thể giao dịch khi đã tử vong.');
    invites.set(`${targetId}:${ws.role.id}`, now() + INVITE_MS);
    send(target, SERVER_PACKET.Invite, (writer) => writer.i32(ws.role.id).str(ws.role.name));
    notice(ws, `Đã gửi lời mời giao dịch tới ${target.role.name}.`);
  }
  function answer(ws, accept, fromId) {
    const key = `${ws.role.id}:${fromId}`,
      until = invites.get(key);
    invites.delete(key);
    const from = online(fromId);
    if (!until || until < now() || !from) return notice(ws, 'Lời mời giao dịch đã hết hạn.');
    if (!accept) return notice(from, `${ws.role.name} từ chối giao dịch.`);
    if (ws.trade || from.trade) return notice(ws, 'Một bên đang bận giao dịch.');
    if (!ws.ready || far(ws, from, RANGE)) return notice(ws, 'Hai bên cách nhau quá xa.');
    if (dead(ws) || dead(from)) return notice(ws, 'Không thể giao dịch khi đã tử vong.');
    const trade = { ws: [from, ws], sides: new Map() };
    for (const peer of trade.ws) {
      // The entity is recreated on every scene entry, so a changed one means the side left the map.
      trade.sides.set(peer, {
        items: [],
        copper: 0,
        gold: 0,
        locked: false,
        confirmed: false,
        entity: peer.entity,
      });
      peer.trade = trade;
      const partnerRole = trade.ws.find((value) => value !== peer).role;
      send(peer, SERVER_PACKET.Open, (writer) =>
        writer
          .i32(partnerRole.id)
          .str(partnerRole.name)
          .u16(partnerRole.level || 1),
      );
    }
  }

  function handle(ws, id, body) {
    if (id !== FIRST_CLIENT_PACKET) return false;
    if (!body.length) throw Error('trade length');
    const op = body[0];
    if (SIZES[op] === undefined) return true;
    if (body.length !== 1 + SIZES[op]) throw Error('trade length');
    const packetReader = reader(body, 1, 'trade');
    if (op === CLIENT_PACKET.Request) {
      request(ws, packetReader.i32());
      return true;
    }
    if (op === CLIENT_PACKET.Answer) {
      const accept = packetReader.u8() !== 0;
      answer(ws, accept, packetReader.i32());
      return true;
    }
    const trade = ws.trade,
      mySide = side(ws);
    if (!trade) return true;
    if (op === CLIENT_PACKET.Cancel) {
      close(
        trade,
        new Map([
          [ws, 'Bạn đã hủy giao dịch.'],
          [peerOf(ws), `${ws.role.name} đã hủy giao dịch.`],
        ]),
      );
      return true;
    }
    if (op === CLIENT_PACKET.Confirm) {
      if (!trade.ws.every((peer) => trade.sides.get(peer).locked) || mySide.confirmed) return true;
      mySide.confirmed = true;
      if (trade.ws.every((peer) => trade.sides.get(peer).confirmed)) commit(trade);
      else notice(peerOf(ws), `${ws.role.name} đã xác nhận giao dịch.`);
      return true;
    }
    if (mySide.locked) return true; // a locked offer never changes
    if (op === CLIENT_PACKET.Lock) {
      mySide.locked = true;
      both(trade, SERVER_PACKET.Lock, (writer) => writer.i32(ws.role.id).u8(1));
      return true;
    }
    if (op === CLIENT_PACKET.AddMount || op === CLIENT_PACKET.RemoveMount) {
      notice(ws, 'Server local chưa hỗ trợ giao dịch thú cưỡi.');
      return true;
    }
    if (op === CLIENT_PACKET.AddItem || op === CLIENT_PACKET.RemoveItem) {
      const slot = packetReader.i16();
      if (op === CLIENT_PACKET.RemoveItem) {
        mySide.items = mySide.items.filter((item) => item.slot !== slot);
        items(trade, ws);
        return true;
      }
      const item = bagItem(ws.role, slot);
      if (!item) return true;
      if (item.bind) {
        notice(ws, 'Vật phẩm đã khóa, không thể giao dịch.');
        return true;
      }
      if (mySide.items.some((item) => item.slot === slot)) return true;
      if (mySide.items.length >= MAX_ITEMS) {
        notice(ws, `Mỗi lần chỉ giao dịch tối đa ${MAX_ITEMS} vật phẩm.`);
        return true;
      }
      mySide.items.push({ slot, item: { ...item }, snap: JSON.stringify(item) });
      items(trade, ws);
      return true;
    }
    if (op === CLIENT_PACKET.Money) {
      const kind = packetReader.u8(),
        amount = packetReader.f64();
      if (!Number.isSafeInteger(amount) || amount < 0 || (amount > I32_MAX && kind === GOLD))
        return true;
      if (kind === COPPER) {
        if (amount > (ws.role.copper || 0)) {
          notice(ws, 'Không đủ đồng.');
          return true;
        }
        mySide.copper = amount;
      } else if (kind === GOLD) {
        if (amount > (ws.role.wallet?.gold || 0)) {
          notice(ws, 'Không đủ tpoint.');
          return true;
        }
        mySide.gold = amount;
      } else return true;
      money(trade, ws);
      return true;
    }
    return true;
  }

  // Disconnect, scene change, death or distance ends the trade. Runs from every client's tick, so
  // the side still online notices when the other one has gone.
  function tick(ws) {
    if (invites.size) {
      const at = now();
      for (const [key, until] of invites) if (until < at) invites.delete(key);
    }
    const trade = ws.trade;
    if (!trade) return;
    const left = trade.ws.find(gone);
    if (left)
      return close(
        trade,
        new Map([
          [left, 'Giao dịch bị hủy.'],
          [null, 'Đối phương đã rời mạng, giao dịch bị hủy.'],
        ]),
      );
    if (trade.ws.some((peer) => !peer.ready || peer.entity !== trade.sides.get(peer).entity))
      return cancel(trade, 'Đã rời khỏi khu vực, giao dịch bị hủy.');
    if (trade.ws.some(dead)) return cancel(trade, 'Có người tử vong, giao dịch bị hủy.');
    if (far(trade.ws[0], trade.ws[1], KEEP_RANGE))
      return cancel(trade, 'Hai bên cách nhau quá xa, giao dịch bị hủy.');
  }
  function logout(ws) {
    if (ws.trade)
      close(
        ws.trade,
        new Map([
          [ws, 'Giao dịch bị hủy.'],
          [null, 'Đối phương đã rời mạng, giao dịch bị hủy.'],
        ]),
      );
  }

  return { handle, tick, logout };
};
module.exports.IN = FIRST_CLIENT_PACKET;
module.exports.S = SERVER_PACKET;
module.exports.C = CLIENT_PACKET;
