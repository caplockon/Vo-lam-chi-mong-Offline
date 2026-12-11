// Character panel requests: potential points, portrait, skill slots and skill levels.

function createCharacterPanel({ send, save, game }) {
  // The character panel: stats sheet, potential points, portrait, skill slots and skill levels.
  function handleCharacterPanel(ws, id, body) {
    const role = ws.role;
    if (id === 370) {
      game.sheet(ws);
      return true;
    }
    if (id === 371 || id === 372) {
      if (body.length !== 16) throw Error('points length');
      let pts = Array.from({ length: 4 }, (_, i) => body.readInt32BE(i * 4)),
        total = pts.reduce((total, right) => total + right, 0);
      let valid =
        pts.every((points, i) => points >= 0 && (id === 371 || points <= role.points[i])) &&
        (id === 372 || total <= role.free);
      if (valid) {
        role.points = role.points.map((point, i) => point + (id === 371 ? pts[i] : -pts[i]));
        role.free += id === 371 ? -total : total;
        save();
        game.sheet(ws);
        game.self(ws);
      }
      send(ws, 381, (writer) =>
        writer
          .u8(id === 371 ? 1 : 2)
          .u8(valid ? 0 : 1)
          .str(valid ? 'Đã cập nhật tiềm năng' : 'Điểm tiềm năng không hợp lệ'),
      );
      return true;
    }
    if (id === 1200) {
      if (body.length !== 1) throw Error('head length');
      if (body[0] >= 10 && body[0] <= 39) {
        role.head = body[0];
        save();
        send(ws, 1211, (writer) => writer.u8(role.head));
        game.info(ws);
      }
      return true;
    }
    if (id === 201) {
      if (body.length !== 5) throw Error('slot length');
      let skill = body.readInt32BE(),
        slot = body[4];
      if (role.known[skill] && slot <= 10) {
        for (const known of Object.values(role.known))
          if (slot && known.slot === slot) known.slot = 0;
        role.known[skill].slot = slot;
        save();
        game.state(ws);
      }
      return true;
    }
    if (id === 1201) {
      if (body.length !== 5) throw Error('upgrade length');
      let skill = body.readInt32BE(),
        known = role.known[skill];
      if (known && known.level < role.level && role.copper >= 100 * known.level) {
        role.copper -= 100 * known.level;
        known.level++;
        save();
        game.state(ws);
        game.self(ws);
      } else game.notice(ws, 'Cần tăng cấp nhân vật hoặc đủ tiền đồng để nâng võ công.');
      return true;
    }
    return false;
  }

  return { handleCharacterPanel };
}

module.exports = { createCharacterPanel };
