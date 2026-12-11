import {
  a as PACKET,
  b as PACKET2,
  g as VALUE_1,
  h as VALUE_2,
  i as o,
  j as readRecord,
  k as readRecord2,
  l as readRecord3,
  m as readRecord4,
  n as readRecord5,
} from "./mall-packets.js";
var VALUE_400 = 400,
  MallStore = class {
    constructor(socket, bus, now = () => Date.now()) {
      this.socket = socket;
      this.bus = bus;
      this.now = now;
      this.wallet = { gold: 0, locked: 0, known: false };
      this.tabs = new Map();
      this.limits = new Map();
      this.listeners = [];
      socket.on(PACKET2.Wallet, (reader) => {
        let record = readRecord5(reader);
        if (!reader.bad) {
          this.wallet = { gold: record.gold, locked: record.locked, known: true };
          this.bus.emit("wallet:state", { gold: record.gold, locked: record.locked });
          this.emit("wallet");
        }
      });
      socket.on(PACKET2.List, (reader) => {
        let record = readRecord(reader);
        if (reader.bad) {
          return;
        }
        let tab = this.tabs.get(record.tab) || { hash: 0, rows: [], askedAt: 0 };
        if (record.full) {
          tab.rows = record.rows;
          tab.hash = record.hash;
        } else {
          if (tab.hash !== record.hash) {
            tab.hash = 0;
            tab.rows = [];
          }
        }
        this.tabs.set(record.tab, tab);
        this.emit("list", record.tab);
      });
      socket.on(PACKET2.Buy, (reader) => {
        let record = readRecord4(reader);
        if (reader.bad || !record.ok) {
          return;
        }
        let money = record.kind === 2 ? VALUE_2 : VALUE_1;
        this.bus.emit("mall:bought", { itemId: record.itemId, count: record.count, money: money });
        this.emit("bought", record);
      });
      socket.on(PACKET2.Limits, (reader) => {
        let record = readRecord3(reader);
        if (reader.bad) {
          return;
        }
        let map = new Map();
        for (let row of record.rows) {
          map.set(row.id, {
            limit: row.limit,
            bought: Math.min(Math.max(row.bought, 0), row.limit),
          });
        }
        this.limits.set(record.tab, { resetAt: this.now() + record.resetIn * 1000, rows: map });
        this.emit("limits", record.tab);
      });
      socket.on(PACKET2.Quote, (reader) => {
        let record = readRecord2(reader);
        if (!reader.bad) {
          this.emit("quote", record);
        }
      });
    }
    onChange(z) {
      this.listeners.push(z);
    }
    emit(z, A) {
      for (let listener of this.listeners) {
        listener(z, A);
      }
    }
    reset() {
      this.wallet = { gold: 0, locked: 0, known: false };
      this.tabs.clear();
      this.limits.clear();
      this.emit("reset");
    }
    balance(money) {
      return money === VALUE_2 ? this.wallet.locked : money === VALUE_1 ? this.wallet.gold : 0;
    }
    balanceOfTab(tab) {
      return this.balance(o(tab));
    }
    rows(z) {
      let tab = this.tabs.get(z);
      return tab ? tab.rows : [];
    }
    limitOf(tab, id) {
      let limit = this.limits.get(tab),
        row = limit ? limit.rows.get(id) : undefined;
      return row
        ? {
            limit: row.limit,
            bought: row.bought,
            left: Math.max(row.limit - row.bought, 0),
            resetIn: Math.max(limit.resetAt - this.now(), 0),
          }
        : null;
    }
    loaded(z) {
      let tab = this.tabs.get(z);
      return !!tab && tab.hash !== 0;
    }
    row(z) {
      for (let [tab, second] of this.tabs) {
        let row = second.rows.find((row) => row.id === z);
        if (row) {
          return { tab: tab, row: row };
        }
      }
      return null;
    }
    requestList(sale) {
      let tab = this.tabs.get(sale) || { hash: 0, rows: [], askedAt: 0 },
        now = this.now();
      if (tab.askedAt !== 0 && now - tab.askedAt < VALUE_400) {
        return false;
      }
      tab.askedAt = now;
      this.tabs.set(sale, tab);
      let hash = tab.hash;
      this.socket.send(PACKET.List, (writer) => writer.u8(sale).u32(hash));
      return true;
    }
    buy(z, A) {
      this.socket.send(PACKET.Buy, (writer) => writer.i32(z).i32(A));
    }
    quote(itemId, id = 0) {
      let B = Math.min(Math.max(Math.floor(Number(id) || 0), 0), 255);
      this.socket.send(PACKET.Quote, (writer) => writer.i32(itemId).u8(B));
    }
  };
function x(rows, page, perPage) {
  let total = Math.ceil(rows.length / perPage),
    page2 = Math.min(Math.max(page, 1), Math.max(total, 1)),
    E = (page2 - 1) * perPage;
  return { rows: rows.slice(E, E + perPage), page: page2, total: total };
}
function p(page, total) {
  return total <= 1
    ? { prev: false, next: false }
    : page === total
      ? { prev: true, next: false }
      : { prev: page !== 1, next: true };
}
export { MallStore as a, x as b, p as c };
