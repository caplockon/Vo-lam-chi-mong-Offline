// Thương thành (C840-844): goods, daily limits and purchases.
const originalMall = require('../../../../../resolved-data/original-mall.json');
const { defById } = require('./catalog.cjs');

function createMall({ send, save, snapshot, add, wallet }) {
  const mallRows = originalMall.tabs.flatMap((tab) =>
    tab.rows.map((row) => ({ ...row, tab: tab.tab })),
  );
  const mallLimits = new Map(
    (originalMall.limits || []).flatMap((limit) => limit.rows.map((row) => [row.id, row.limit])),
  );
  const description = (id) =>
    mallRows.find((row) => row.itemId === id)?.desc || defById.get(id)?.desc || '';
  function limitState(role) {
    const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    if (role.mallPurchases?.day !== day) role.mallPurchases = { day, rows: {} };
    return role.mallPurchases.rows;
  }
  function limitStateDay(role) {
    limitState(role);
    return role.mallPurchases.day;
  }
  function limits(ws, tab) {
    const purchases = limitState(ws.role),
      rows = mallRows.filter((row) => row.tab === tab && mallLimits.has(row.id));
    send(ws, 855, (writer) => {
      writer
        .u8(tab)
        .u32(
          Math.max(
            1,
            Math.ceil(
              (Date.parse(limitStateDay(ws.role)) + 86400000 - 7 * 3600000 - Date.now()) / 1000,
            ),
          ),
        )
        .u16(rows.length);
      for (const row of rows)
        writer
          .i32(row.id)
          .i32(mallLimits.get(row.id))
          .i32(purchases[row.id] || 0);
    });
  }
  function mall(ws, id, body) {
    // 843 Withdraw is i32 amount, u8 kind, i32 0 (chunk-GGPOOTDX.js withdraw(), the Rút TPoint panel).
    const sizes = { 840: 5, 841: 8, 842: 5, 843: 9, 844: 0 };
    if (body.length !== sizes[id]) throw Error('mall packet length');
    if (id === 843) {
      send(ws, 112, (writer) =>
        writer.u8(1).str('TPoint local dùng thử, không hỗ trợ rút/nạp tiền thật.'),
      );
      return true;
    }
    if (id === 844) {
      send(ws, 854, (writer) => writer.f64(0).f64(0).u8(0).i32(0));
      return true;
    }
    if (id === 840) {
      const tab = body[0],
        captured = originalMall.tabs.find((shopTab) => shopTab.tab === tab),
        rows = captured?.rows || [];
      send(ws, 851, (writer) => {
        writer
          .u8(tab)
          .u32(captured?.hash || 1)
          .u8(1)
          .u16(rows.length);
        for (const row of rows)
          writer
            .i32(row.id)
            .i32(row.itemId)
            .i32(row.price)
            .i32(row.origin)
            .u8(+row.hot)
            .u8(+row.off)
            .str(row.name)
            .i32(row.iconBig)
            .str(row.effect)
            .str(row.desc);
      });
      limits(ws, tab);
      wallet(ws);
      return true;
    }
    const row = mallRows.find((row) => (id === 841 ? row.id : row.itemId) === body.readInt32BE());
    if (!row) return true;
    const definition = defById.get(row.itemId);
    if (id === 842) {
      send(ws, 853, (writer) =>
        writer
          .i32(row.id)
          .i32(definition.id)
          .i32(row.price)
          .i32(
            mallLimits.has(row.id)
              ? Math.max(0, mallLimits.get(row.id) - (limitState(ws.role)[row.id] || 0))
              : -1,
          )
          .u8(row.tab)
          .str(row.name)
          .i32(row.iconBig)
          .str(row.effect),
      );
      return true;
    }
    const count = body.readInt32BE(4),
      cost = count * row.price,
      key = row.tab === 5 ? 'locked' : 'gold',
      purchases = limitState(ws.role);
    if (mallLimits.has(row.id) && (purchases[row.id] || 0) + count > mallLimits.get(row.id)) {
      send(ws, 112, (writer) => writer.u8(1).str('Đã vượt giới hạn mua hôm nay.'));
      return true;
    }
    if (
      count < 1 ||
      count > 9999 ||
      cost > ws.role.wallet[key] ||
      !add(ws.role, definition, count)
    ) {
      send(ws, 112, (writer) => writer.u8(1).str('Không đủ TPoint hoặc chỗ trống trong túi.'));
      return true;
    }
    ws.role.wallet[key] -= cost;
    purchases[row.id] = (purchases[row.id] || 0) + count;
    save();
    wallet(ws);
    snapshot(ws);
    limits(ws, row.tab);
    send(ws, 852, (writer) =>
      writer
        .i32(definition.id)
        .u8(1)
        .u8(key === 'locked' ? 2 : 1)
        .i32(count),
    );
    return true;
  }

  return { description, mall };
}

module.exports = { createMall };
