const cfg = require('../../../data/martial-arts/meridian.json');
const branches = [0, 1].map((branchType) =>
  Array.from({ length: 8 }, (_, i) => {
    const nodes = cfg.nodes.filter((node) => node.tier === branchType && node.branch === i + 1);
    return {
      award: nodes.find((node) => node.id % 100 === 1),
      nodes: nodes.filter((node) => node.id % 100 !== 1),
    };
  }),
);
function init(role) {
  role.zhenqi ||= { now: 1000, max: 1000000 };
  role.meridian ||= {
    tier: 0,
    process: Array(8).fill(0),
    qihai: Array.from({ length: 8 }, () => ({ done: false, zhufu: 0 })),
    longChauUsed: 0,
    hoThe: false,
    nextActionAt: 0,
  };
  return role.meridian;
}
function done(progress, i) {
  return progress.process[i] === branches[progress.tier][i].award.id;
}
function add(role) {
  const state = init(role),
    sum = Array(7).fill(0),
    apply = (count) => count.add.forEach((value, i) => (sum[i] += value));
  for (let index = 0; index <= state.tier; index++)
    for (let i = 0; i < 8; i++) {
      let second = branches[index][i],
        full = index < state.tier || done(state, i);
      for (const node of second.nodes) if (full || node.id <= state.process[i]) apply(node);
      if (full) apply(second.award);
    }
  for (let i = 0; i < 8; i++)
    if (state.qihai[i].done) {
      let qihai = cfg.qihai.find((qihai) => qihai.id === i + 1);
      sum[0] += qihai.atk;
      sum[1] += qihai.def;
      sum[2] += qihai.crit;
      sum[3] += qihai.dodge;
      sum[4] += qihai.hp;
    }
  const pct = state.longChauUsed / cfg.longChauMax;
  [0, 1, 4, 2, 3].forEach((index, i) => (sum[index] += Math.floor(cfg.longChauAdd[i] * pct)));
  return sum;
}
module.exports = function createMeridian({
  send,
  save,
  onChange,
  random = Math.random,
  now = Date.now,
}) {
  function sendQi(ws) {
    init(ws.role);
    const zhenqi = ws.role.zhenqi;
    send(ws, 751, (writer) => writer.i32(zhenqi.now).i32(zhenqi.max).u8(0).u16(0).u8(0));
  }
  function state(ws) {
    let role = ws.role,
      state = init(role),
      values = add(role),
      pct = Math.floor((state.longChauUsed * 100) / cfg.longChauMax);
    send(ws, 752, (writer) => {
      writer.u8(state.tier).u8(8);
      for (const id of state.process) writer.u16(id);
      for (const amount of values) writer.i32(amount);
      writer
        .i32(0)
        .u8(state.tier === 1 && state.longChauUsed >= cfg.longChauMax ? 1 : 0)
        .u8(state.hoThe ? 1 : 0)
        .i32(pct);
      for (const amount of cfg.longChauAdd)
        writer.i32(Math.floor((amount * state.longChauUsed) / cfg.longChauMax));
      writer
        .u8(state.hoThe ? 1 : 0)
        .i32(state.longChauUsed)
        .u8(state.tier)
        .u8(8);
      for (const qihai of state.qihai) writer.u8(qihai.done ? 1 : 0).i32(qihai.zhufu);
      writer.i32(0).u16(0).u8(0);
    });
  }
  function config(ws) {
    send(ws, 750, (writer) => {
      writer.u8(1).u32(1).u16(cfg.nodes.length);
      for (const node of cfg.nodes) {
        writer.u16(node.id).u8(node.tier).u8(node.branch).str(node.name);
        for (const amount of node.add) writer.i32(amount);
        writer.i32(node.zhenqi).u16(node.odds).i32(node.itemId).u16(node.itemCount);
      }
      writer.u8(cfg.qihai.length);
      for (const qihai of cfg.qihai)
        writer
          .u8(qihai.id)
          .str(qihai.name)
          .i32(qihai.atk)
          .i32(qihai.def)
          .i32(qihai.hp)
          .i32(qihai.crit)
          .i32(qihai.dodge)
          .i32(qihai.maxZhufu)
          .i32(qihai.zhenqi)
          .f64(qihai.copper)
          .u16(qihai.probShow);
      writer
        .u8(cfg.luckStoneMax)
        .i32(cfg.itemLuck)
        .i32(cfg.itemLuckDragon)
        .i32(cfg.itemLongChau)
        .i32(cfg.itemHoThe)
        .i32(cfg.breakZhenqi)
        .u8(cfg.breakLongChau)
        .u16(cfg.longChauMax);
      for (const amount of cfg.longChauAdd) writer.i32(amount);
      writer.u8(cfg.items.length);
      for (const item of cfg.items) writer.i32(item.id).str(item.name).i32(item.icon);
    });
  }
  function event(ws, kind, node) {
    send(ws, 753, (writer) => writer.u32(ws.role.id).u8(kind).u16(node).i32(0));
  }
  function result(ws, act, status, first = 0, second = 0) {
    send(ws, 758, (writer) => writer.u8(1).u8(act).u8(status).i32(first).i32(second));
  }
  function refuse(ws, act, text) {
    send(ws, 112, (writer) => writer.u8(1).str(text));
    result(ws, act, 2);
    state(ws);
    sendQi(ws);
  }
  function consume(role, qiCost, coins, items) {
    if (role.zhenqi.now < qiCost) return 'Không đủ chân khí.';
    if (role.copper < coins) return 'Không đủ tiền đồng.';
    const need = new Map();
    for (const [id, count] of items) if (count > 0) need.set(id, (need.get(id) || 0) + count);
    const slots = role.inventory?.slots || [];
    for (const [id, count] of need)
      if (
        slots.filter((item) => item.id === id).reduce((total, item) => total + item.count, 0) <
        count
      )
        return 'Không đủ ' + (cfg.items.find((item) => item.id === id)?.name || 'vật phẩm') + '.';
    role.zhenqi.now -= qiCost;
    role.copper -= coins;
    for (const [id, count] of need) {
      let left = count;
      for (const item of slots)
        if (item.id === id) {
          let taken = Math.min(left, item.count);
          item.count -= taken;
          left -= taken;
        }
    }
    if (role.inventory) role.inventory.slots = slots.filter((item) => item.count > 0);
    return null;
  }
  function changed(ws) {
    save();
    sendQi(ws);
    state(ws);
    onChange(ws);
  }
  function handle(ws, id, body) {
    if (id === 740) {
      if (body.length !== 5) throw Error('meridian open length');
      if (body[0] !== 1) return false;
      init(ws.role);
      config(ws);
      sendQi(ws);
      state(ws);
      return true;
    }
    if (id !== 741) return false;
    if (body.length !== 9) throw Error('meridian action length');
    let role = ws.role,
      playerState = init(role),
      act = body[0],
      first = body.readInt32BE(1),
      extra = body.readInt32BE(5);
    if (!ws.ready) return true;
    if (now() < playerState.nextActionAt) {
      refuse(ws, act, 'Đợi thao tác kinh mạch trước hoàn tất.');
      return true;
    }
    let fail = (text) => {
        refuse(ws, act, text);
        return true;
      },
      error;
    if (act === 1) {
      const node = cfg.nodes.find(
        (node) => node.tier === playerState.tier && node.id === first && node.id % 100 !== 1,
      );
      if (!node) return fail('Huyệt vị không hợp lệ.');
      const branch = branches[playerState.tier][node.branch - 1],
        expected = branch.nodes.find((node) => node.id > playerState.process[node.branch - 1]);
      if (done(playerState, node.branch - 1) || expected?.id !== first)
        return fail('Cần đả thông huyệt trước theo thứ tự.');
      if (extra < 0 || extra > cfg.luckStoneMax) return fail('Số Đồng Nhân không hợp lệ.');
      let items = [];
      if (playerState.tier === 0 && extra) items.push([cfg.itemLuck, extra]);
      if (playerState.tier === 1 && node.itemCount)
        items.push([node.itemId || cfg.itemLuckDragon, node.itemCount]);
      error = consume(role, node.zhenqi, 0, items);
      if (error) return fail(error);
      playerState.nextActionAt = now() + 500;
      event(ws, 1, first);
      if (
        random() * 10000 <
        Math.min(10000, node.odds + (playerState.tier === 0 ? extra * 500 : 0))
      ) {
        playerState.process[node.branch - 1] = first;
        if (first === branch.nodes.at(-1).id) {
          playerState.process[node.branch - 1] = branch.award.id;
          event(ws, 4, first);
        } else event(ws, 2, first);
        result(ws, act, 1, first);
      } else {
        event(ws, 3, first);
        result(ws, act, 0, first);
      }
      changed(ws);
      return true;
    }
    if (act === 2) {
      if (playerState.tier !== 0 || !branches[0].every((_, i) => done(playerState, i)))
        return fail('Cần thông đủ tám mạch thường trước khi đột phá.');
      error = consume(role, cfg.breakZhenqi, 0, [[cfg.itemLongChau, cfg.breakLongChau]]);
      if (error) return fail(error);
      playerState.tier = 1;
      playerState.process = Array(8).fill(0);
      event(ws, 5, 0);
    } else if (act === 3) {
      const qihai = cfg.qihai.find((qihai) => qihai.id === first);
      if (
        !qihai ||
        playerState.tier !== 1 ||
        !done(playerState, first - 1) ||
        playerState.qihai[first - 1].done
      )
        return fail('Cần thông mạch Chân Long tương ứng để nâng Khí Hải.');
      error = consume(role, qihai.zhenqi, qihai.copper, []);
      if (error) return fail(error);
      let qihaiState = playerState.qihai[first - 1];
      qihaiState.zhufu = Math.min(qihai.maxZhufu, qihaiState.zhufu + 1);
      qihaiState.done = qihaiState.zhufu >= qihai.maxZhufu || random() * 10000 < qihai.probShow;
      result(ws, act, qihaiState.done ? 1 : 0, first);
      playerState.nextActionAt = now() + 500;
      changed(ws);
      return true;
    } else if (act === 4) {
      let count = first || 1;
      if (playerState.tier !== 1 || count < 1 || count > cfg.longChauMax - playerState.longChauUsed)
        return fail('Số Long Châu không hợp lệ hoặc chưa mở Chân Long.');
      error = consume(role, 0, 0, [[cfg.itemLongChau, count]]);
      if (error) return fail(error);
      playerState.longChauUsed += count;
    } else if (act === 5) {
      if (playerState.tier !== 1 || playerState.longChauUsed < cfg.longChauMax || playerState.hoThe)
        return fail('Chưa đủ điều kiện kích hoạt Chân Long Hộ Thể.');
      error = consume(role, 0, 0, [[cfg.itemHoThe, 1]]);
      if (error) return fail(error);
      playerState.hoThe = true;
    } else return fail('Thao tác kinh mạch không hợp lệ.');
    playerState.nextActionAt = now() + 500;
    result(ws, act, 1, first);
    changed(ws);
    return true;
  }
  return {
    init,
    add,
    handle,
    qi: sendQi,
    state,
    config,
    login: (ws) => {
      sendQi(ws);
      state(ws);
      if (ws.role.meridian.completionVisualPending) {
        const timer = setTimeout(() => {
          if (ws.ready && ws.readyState === 1) {
            event(ws, 4, 801);
            delete ws.role.meridian.completionVisualPending;
            save();
          }
        }, 500);
        timer.unref();
      }
    },
  };
};
module.exports.init = init;
module.exports.add = add;
