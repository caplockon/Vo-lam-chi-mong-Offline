// Khảm ngọc: setting and removing gems.
const { cfg, OP_GEM_INLAY } = require('./constants.cjs');
const { wearable } = require('./bonuses.cjs');
const { gemInfo } = require('./gem-catalog.cjs');
const { AMULET_IDS, GEM_AMULETS } = require('../amulet/tables.cjs');

// Among Hộ Thân Phù only the Thần Long Phù take gems; the others hold Xá Lợi (amulet.cjs).
const takesGems = (item) => !AMULET_IDS.has(item.id) || GEM_AMULETS.has(item.id);

function createGems({ save, inventory, notice, itemAt, spend, refresh, result }) {
  // ---- Khảm ngọc (gem inlay / remove) ----------------------------------------------------------
  function gemInlay(ws, slot, gemId, gemSlot) {
    const role = ws.role,
      item = itemAt(role, slot);
    if (!item || !wearable(item)) {
      notice(ws, 'Hãy bỏ trang bị vào ô.');
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    if (!takesGems(item)) {
      notice(ws, 'Chỉ Thần Long Phù mới khảm được đá quý; Hộ Thân Phù khác khảm Xá Lợi.');
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    const info = gemInfo(gemId);
    if (!info) {
      notice(ws, 'Vật phẩm này không phải đá quý khảm được.');
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    item.gems ||= [];
    if (item.gems.length >= cfg.gems.maxSockets) {
      notice(ws, `Trang bị đã khảm đủ ${cfg.gems.maxSockets} ô.`);
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    if (!spend(role, gemId, 1)) {
      notice(ws, 'Không có đá quý này trong túi.');
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    void gemSlot; // the bag slot the gem was dragged from; spend() takes from any stack of that gem.
    // The gem fills the next free socket (LOCAL); the client re-reads the record.
    item.gems.push({ id: gemId, type: info.type, val: info.val });
    save();
    refresh(ws);
    result(ws, OP_GEM_INLAY, 1, slot);
    notice(ws, `Đã khảm ${info.name}.`);
  }
  function gemRemove(ws, slot, socket) {
    const role = ws.role,
      item = itemAt(role, slot);
    if (
      !item ||
      !wearable(item) ||
      !Array.isArray(item.gems) ||
      socket < 0 ||
      socket >= item.gems.length
    ) {
      result(ws, OP_GEM_INLAY, 0, slot);
      return;
    }
    const [gem] = item.gems.splice(socket, 1);
    if (!item.gems.length) delete item.gems;
    // Removal returns the gem to the bag (LOCAL; the panel text says it costs nothing).
    inventory?.grant?.(role, gem.id, 1);
    save();
    refresh(ws);
    result(ws, OP_GEM_INLAY, 1, slot);
    notice(ws, 'Đã tháo đá quý về túi.');
  }

  return { gemInlay, gemRemove };
}

module.exports = { createGems };
