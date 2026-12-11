// Giftcode redemption: once per account, known codes only.

function createGiftCodes({
  SERVER_PACKET,
  send,
  save,
  grant,
  onChange,
  roles,
  now,
  codeMap,
  notice,
  init,
  reward,
}) {
  // --- giftcode ----------------------------------------------------------------------------------
  function redeemed(role, code) {
    // Once per account: a code counts as used if any role of the account holds it.
    if (role.welfare?.codes?.[code]) return true;
    return roles().some((x) => x.account && x.account === role.account && x.welfare?.codes?.[code]);
  }
  function codeRedeem(ws, raw, eventId) {
    const role = ws.role,
      state = init(role),
      code = String(raw || '')
        .trim()
        .toUpperCase();
    if (!code) {
      notice(ws, 'Hãy nhập mã thẻ quà tặng.');
      return;
    }
    const def = codeMap.get(code);
    if (!def) {
      notice(ws, 'Mã quà tặng không tồn tại hoặc đã hết hạn.');
      return;
    }
    if (redeemed(role, code)) {
      notice(ws, 'Mã quà tặng này tài khoản của bạn đã nhận rồi.');
      return;
    }
    const copper = def.copper || 0,
      gold = def.gold || 0,
      items = def.items || [];
    if (copper && !Number.isSafeInteger((role.copper || 0) + copper)) {
      notice(ws, 'Vượt giới hạn tiền đồng.');
      return;
    }
    // Stage items so a full bag refuses atomically.
    const staged = JSON.parse(JSON.stringify(role));
    for (const item of items)
      if (!grant(staged, item.id, item.count)) {
        notice(ws, 'Túi đồ đã đầy, hãy dọn bớt rồi nhập lại mã.');
        return;
      }
    if (staged.inventory) role.inventory = staged.inventory;
    if (copper) role.copper = (role.copper || 0) + copper;
    if (gold) {
      role.wallet ||= { gold: 0, locked: 0 };
      role.wallet.gold = (role.wallet.gold || 0) + gold;
    }
    state.codes[code] = now();
    save();
    onChange(ws);
    // S.Code shows what was granted; S.CodeDone clears the client's code input.
    send(ws, SERVER_PACKET.Code, (writer) => {
      writer.i32(copper).i32(0).i32(gold).u8(items.length);
      for (const item of items) reward(writer, item);
    });
    send(ws, SERVER_PACKET.CodeDone, () => {});
    notice(ws, `Nhập mã "${code}" thành công!`);
    void eventId;
  }

  return { codeRedeem };
}

module.exports = { createGiftCodes };
