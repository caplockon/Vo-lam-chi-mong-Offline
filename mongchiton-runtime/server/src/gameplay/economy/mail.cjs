// Phi Cáp Truyền Thư (mailbox). Wire layout from the original client, build 7c1bebf98598:
// src/chunk-D4TFO44D.js exports the client ids (`ot`), server ids (`lt`), row flags (`g`), the
// "got" bits (`y`), result ops (`rt`) and codes (`ct`), and the readers for Summary (`at`), Page
// (`mt`), Detail (`pt`), New (`ft`) and Result (`ut`). src/main.js module "mail" drives it; the
// page size it asks for is `w` = 8 and the box size `ht` = 100.
//
// The client has an inbox only: there is no compose op, so players cannot write to each other.
// Mail is delivered by the server (deliver/sendTo below), for instance the stall's returns and
// sale notices. It lives on the recipient's role (`role.mail`), so it is saved with the character
// in both JSON and MySQL mode and reaches offline players.
const { reader } = require('./economy-wire.cjs');

const CLIENT_PACKET = {
  List: 2400,
  Read: 2401,
  Claim: 2402,
  ClaimAll: 2403,
  Delete: 2404,
  DeleteRead: 2405,
  ClaimItem: 2406,
  ReadAll: 2407,
  ClaimMany: 2408,
  DeleteMany: 2409,
};
const SERVER_PACKET = { Summary: 2420, Page: 2421, Detail: 2422, New: 2423, Result: 2424 };
const FLAG = { Read: 1, Gift: 2, Claimed: 4, System: 8, Pinned: 16 };
const GOT = { Items: 1, Copper: 2, Gold: 4, Locked: 8 };
const OPERATION = {
  Claim: 1,
  ClaimAll: 2,
  Delete: 3,
  DeleteRead: 4,
  Read: 5,
  ClaimItem: 6,
  ReadAll: 7,
  ClaimMany: 8,
  DeleteMany: 9,
};
const CODE = {
  OK: 0,
  Gone: 1,
  NoGift: 2,
  BagFull: 3,
  MoneyFull: 4,
  NeedConfirm: 5,
  Busy: 6,
  Nothing: 7,
};
const PER_PAGE = 8,
  BOX_MAX = 100,
  ATTENTION = 1;
const KEEP_MS = 30 * 86400000; // local rule: a mail with nothing left to claim is purged after 30 days
const ids = new Set(Object.values(CLIENT_PACKET));

module.exports = function mail({
  send,
  clients,
  roles,
  save,
  inventory,
  refresh = () => {},
  now = Date.now,
}) {
  const online = (role) => [...clients].find((client) => client.role === role);
  const sec = (ms) => Math.floor(ms / 1000);
  function box(role) {
    role.mail ??= { next: 1, list: [] };
    return role.mail;
  }
  const pending = (message) =>
    (message.flags & FLAG.Gift) !== 0 && (message.flags & FLAG.Claimed) === 0;
  function counts(role) {
    const list = box(role).list;
    return {
      total: list.length,
      unread: list.filter((message) => !(message.flags & FLAG.Read)).length,
      gifts: list.filter(pending).length,
    };
  }
  function purge(role) {
    const mailbox = box(role),
      at = sec(now());
    mailbox.list = mailbox.list.filter((message) => pending(message) || message.exp > at);
  }
  function summary(ws) {
    purge(ws.role);
    const totals = counts(ws.role);
    send(ws, SERVER_PACKET.Summary, (writer) =>
      writer
        .u16(totals.total)
        .u16(totals.unread)
        .u16(totals.gifts)
        .u8(totals.unread ? ATTENTION : 0)
        .u8(PER_PAGE)
        .u16(BOX_MAX),
    );
  }
  const sorted = (role) =>
    [...box(role).list].sort(
      (left, right) =>
        (right.flags & FLAG.Pinned) - (left.flags & FLAG.Pinned) ||
        right.at - left.at ||
        right.id - left.id,
    );
  function page(ws, pageNumber, per) {
    purge(ws.role);
    const list = sorted(ws.role),
      size = Math.max(1, Math.min(PER_PAGE, per || PER_PAGE));
    const pages = Math.max(1, Math.ceil(list.length / size)),
      at = Math.min(Math.max(1, pageNumber), pages);
    const rows = list.slice((at - 1) * size, at * size),
      totals = counts(ws.role);
    send(ws, SERVER_PACKET.Page, (writer) => {
      writer
        .u16(at)
        .u16(pages)
        .u16(totals.total)
        .u16(totals.unread)
        .u16(totals.gifts)
        .u8(rows.length);
      for (const row of rows)
        writer
          .i32(row.id)
          .u8(row.flags)
          .str(row.from)
          .str(row.title)
          .u32(row.at)
          .u32(row.exp)
          .i32(row.items[0]?.id || 0);
    });
  }
  function detail(ws, message) {
    send(ws, SERVER_PACKET.Detail, (writer) => {
      writer
        .i32(message.id)
        .u8(message.flags)
        .str(message.from)
        .str(message.title)
        .str(message.body)
        .u32(message.at)
        .u32(message.exp)
        .f64(message.copper)
        .i32(message.gold)
        .i32(message.locked)
        .f64(0)
        .u8(message.got)
        .u8(message.items.length);
      for (const item of message.items)
        writer
          .i32(item.id)
          .i32(item.count)
          .u8(item.bind ? 1 : 0);
      // zhenqi, per-item instances, per-item hours, then the claimed-lines bitmask.
      writer.i32(0).u8(0).u8(0).u16(message.gotLines);
    });
  }
  function result(ws, op, code, id = 0, done = 0, message = null) {
    const totals = counts(ws.role);
    send(ws, SERVER_PACKET.Result, (writer) =>
      writer
        .u8(op)
        .u8(code)
        .i32(id)
        .u16(done)
        .u16(totals.gifts)
        .u16(totals.total)
        .u16(totals.unread)
        .u16(totals.gifts)
        .u8(message ? message.flags : 0),
    );
  }
  const want = (message) =>
    (message.copper ? GOT.Copper : 0) |
    (message.gold ? GOT.Gold : 0) |
    (message.locked ? GOT.Locked : 0) |
    (message.items.length ? GOT.Items : 0);
  function settle(message) {
    if ((message.got & want(message)) === want(message)) message.flags |= FLAG.Claimed;
    message.flags |= FLAG.Read;
  }
  // Takes what is still attached (or one item line). All-or-nothing; returns a CODE.
  function claim(role, message, line = -1) {
    if (!pending(message)) return CODE.NoGift;
    const lines = message.items
      .map((item, i) => i)
      .filter((i) => !((message.gotLines >> i) & 1) && (line < 0 || i === line));
    if (line >= 0 && !lines.length) return CODE.NoGift;
    const money = line < 0;
    const copper = money && !(message.got & GOT.Copper) ? message.copper : 0,
      gold = money && !(message.got & GOT.Gold) ? message.gold : 0,
      locked = money && !(message.got & GOT.Locked) ? message.locked : 0;
    role.wallet ??= { gold: 0, locked: 0 };
    const after = [
      (role.copper || 0) + copper,
      (role.wallet.gold || 0) + gold,
      (role.wallet.locked || 0) + locked,
    ];
    if (!after.every(Number.isSafeInteger)) return CODE.MoneyFull;
    if (
      lines.length &&
      !inventory.receive(
        role,
        lines.map((i) => ({ ...message.items[i] })),
      )
    )
      return CODE.BagFull;
    for (const i of lines) message.gotLines |= 1 << i;
    if (message.items.length && message.items.every((item, i) => (message.gotLines >> i) & 1))
      message.got |= GOT.Items;
    if (money) {
      [role.copper, role.wallet.gold, role.wallet.locked] = after;
      message.got |= GOT.Copper | GOT.Gold | GOT.Locked;
      message.got &= want(message) | GOT.Items;
    }
    settle(message);
    return CODE.OK;
  }
  function changed(ws) {
    save();
    inventory.snapshot(ws);
    inventory.wallet(ws);
    refresh(ws);
  }

  // Server-side delivery. `to` is a role; attachments are item instances ({id,count,...}) and
  // money. Mail carrying attachments is never dropped, even past the box size.
  function deliver(
    to,
    {
      from = 'Hệ thống',
      title = '',
      body = '',
      items = [],
      copper = 0,
      gold = 0,
      locked = 0,
      system = true,
    } = {},
  ) {
    if (items.length > 16) throw Error('mail carries at most 16 item lines'); // gotLines is a u16 mask
    const mailbox = box(to),
      at = sec(now());
    const gift = items.length > 0 || copper > 0 || gold > 0 || locked > 0;
    const message = {
      id: mailbox.next++,
      flags: (gift ? FLAG.Gift : 0) | (system ? FLAG.System : 0),
      from: String(from).slice(0, 32),
      title: String(title).slice(0, 64),
      body: String(body).slice(0, 1000),
      at,
      exp: sec(now() + KEEP_MS),
      copper,
      gold,
      locked,
      items: items.map((item) => ({ ...item })),
      got: 0,
      gotLines: 0,
    };
    purge(to);
    // Make room by dropping the oldest mail that has nothing left to claim.
    while (mailbox.list.length >= BOX_MAX) {
      const old = sorted(to)
        .reverse()
        .find((value) => !pending(value));
      if (!old) break;
      mailbox.list = mailbox.list.filter((value) => value !== old);
    }
    mailbox.list.push(message);
    save();
    const ws = online(to);
    if (ws) {
      send(ws, SERVER_PACKET.New, (writer) =>
        writer.i32(message.id).u8(message.flags).str(message.from).str(message.title),
      );
    }
    return message.id;
  }
  function sendTo(name, opts) {
    const key = String(name).normalize('NFC');
    const to = roles().find((role) => role.name === key);
    return to ? deliver(to, opts) : 0;
  }

  function handle(ws, id, body) {
    if (!ids.has(id)) return false;
    const role = ws.role,
      packetReader = reader(body, 0, 'mail'),
      find = (mid) => box(role).list.find((message) => message.id === mid);
    if (id === CLIENT_PACKET.List) {
      const pageNumber = packetReader.u16(),
        per = packetReader.u8();
      packetReader.end();
      page(ws, pageNumber, per);
      return true;
    }
    if (id === CLIENT_PACKET.Read) {
      const message = find(packetReader.i32());
      packetReader.end();
      if (!message) {
        result(ws, OPERATION.Read, CODE.Gone);
        return true;
      }
      if (!(message.flags & FLAG.Read)) {
        message.flags |= FLAG.Read;
        save();
      }
      detail(ws, message);
      return true;
    }
    if (id === CLIENT_PACKET.Claim || id === CLIENT_PACKET.ClaimItem) {
      const mid = packetReader.i32(),
        line = id === CLIENT_PACKET.ClaimItem ? packetReader.u8() : -1;
      packetReader.end();
      const message = find(mid),
        op = id === CLIENT_PACKET.Claim ? OPERATION.Claim : OPERATION.ClaimItem;
      if (!message) {
        result(ws, op, CODE.Gone, mid);
        return true;
      }
      const code = claim(role, message, line);
      if (code === CODE.OK) changed(ws);
      result(ws, op, code, mid, code === CODE.OK ? 1 : 0, message);
      if (code === CODE.OK) detail(ws, message);
      return true;
    }
    if (id === CLIENT_PACKET.ClaimAll || id === CLIENT_PACKET.ClaimMany) {
      let list;
      if (id === CLIENT_PACKET.ClaimMany) {
        const remaining = packetReader.u8();
        list = [];
        for (let i = 0; i < remaining; i++) list.push(packetReader.i32());
        packetReader.end();
        list = list.map(find).filter(Boolean);
      } else {
        packetReader.end();
        list = sorted(role);
      }
      let done = 0,
        code = CODE.Nothing;
      for (const message of list.filter(pending)) {
        const claimed = claim(role, message);
        if (claimed !== CODE.OK) {
          code = claimed;
          break;
        }
        done++;
        code = CODE.OK;
      }
      if (done) changed(ws);
      result(
        ws,
        id === CLIENT_PACKET.ClaimAll ? OPERATION.ClaimAll : OPERATION.ClaimMany,
        code,
        0,
        done,
      );
      return true;
    }
    if (id === CLIENT_PACKET.ReadAll) {
      packetReader.end();
      let done = 0;
      for (const message of box(role).list)
        if (!(message.flags & FLAG.Read)) {
          message.flags |= FLAG.Read;
          done++;
        }
      if (done) save();
      result(ws, OPERATION.ReadAll, done ? CODE.OK : CODE.Nothing, 0, done);
      return true;
    }
    if (id === CLIENT_PACKET.Delete) {
      const mid = packetReader.i32(),
        sure = packetReader.u8() !== 0;
      packetReader.end();
      const message = find(mid);
      if (!message) {
        result(ws, OPERATION.Delete, CODE.Gone, mid);
        return true;
      }
      if (pending(message) && !sure) {
        result(ws, OPERATION.Delete, CODE.NeedConfirm, mid, 0, message);
        return true;
      }
      box(role).list = box(role).list.filter((value) => value !== message);
      save();
      result(ws, OPERATION.Delete, CODE.OK, mid, 1);
      return true;
    }
    if (id === CLIENT_PACKET.DeleteRead) {
      packetReader.end();
      const before = box(role).list.length;
      box(role).list = box(role).list.filter(
        (message) => !(message.flags & FLAG.Read) || pending(message),
      );
      const done = before - box(role).list.length;
      if (done) save();
      result(ws, OPERATION.DeleteRead, done ? CODE.OK : CODE.Nothing, 0, done);
      return true;
    }
    if (id === CLIENT_PACKET.DeleteMany) {
      const sure = packetReader.u8() !== 0,
        remaining = packetReader.u8(),
        want = new Set();
      for (let i = 0; i < remaining; i++) want.add(packetReader.i32());
      packetReader.end();
      const hit = box(role).list.filter((message) => want.has(message.id));
      if (!sure && hit.some(pending)) {
        result(ws, OPERATION.DeleteMany, CODE.NeedConfirm);
        return true;
      }
      box(role).list = box(role).list.filter((message) => !hit.includes(message));
      if (hit.length) save();
      result(ws, OPERATION.DeleteMany, hit.length ? CODE.OK : CODE.Nothing, 0, hit.length);
      return true;
    }
    return true;
  }

  return { handle, login: summary, summary, deliver, sendTo, counts, box };
};
Object.assign(module.exports, {
  C: CLIENT_PACKET,
  S: SERVER_PACKET,
  FLAG,
  GOT,
  OP: OPERATION,
  CODE,
  PER_PAGE,
  BOX_MAX,
});
