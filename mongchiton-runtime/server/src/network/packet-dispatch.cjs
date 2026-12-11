// Decides who answers a packet of a logged-in player. Order matters: titles, ranking, the dead-player
// policy, the game systems, then world travel, scene entry, chat and walking.
const { send } = require('./send.cjs');
const { KICK, kick } = require('./kick.cjs');

const MOVEMENT_PACKETS = [3, 10061, 10051];

function createPacketDispatch({ gameplay, titles, ranking, deadPolicy, coreHandlers }) {
  // Returns false when the socket was closed and the rest of its batch must be dropped.
  return function dispatch(ws, id, body) {
    const role = ws.role;
    if (!role) {
      kick(ws, KICK.noLogin, 'Login required');
      return false;
    }
    if (Date.now() >= ws.sessionExpires) {
      kick(ws, KICK.expired, 'Session expired');
      return false;
    }
    if (MOVEMENT_PACKETS.includes(id)) {
      // The client may still send movement/portal packets during its predicted
      // flight. Ignore them: S107 would cancel the animation and snap the camera.
      if (gameplay.jump.flying(ws)) {
        gameplay.jump.queueGround(ws, id, body);
        return true;
      }
      if (gameplay.effects.blocked(ws.entity) || gameplay.death.dead(ws)) {
        send(ws, 107, (writer) => writer.u32(role.id).i16(role.x).i16(role.y).u8(0));
        return true;
      }
    }
    if (titles.handle(ws, id, body)) return true;
    if (ranking(ws, id, body)) return true;
    // A dead player may only read/panel/chat/revive: reject gameplay mutations centrally.
    if (gameplay.death.dead(ws) && deadPolicy.blocks(id)) {
      deadPolicy.reject(ws, id);
      return true;
    }
    if (gameplay.handle(ws, id, body)) return true;
    coreHandlers[id]?.(ws, body);
    return true;
  };
}

module.exports = { createPacketDispatch };
