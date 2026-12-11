// C4 chat: heard by everyone in the speaker's place.
const { send } = require('../../network/send.cjs');

const MAX_TEXT = 300;

function createSceneChat({ clients }) {
  // body: u8 channel | str text
  return function say(ws, body) {
    const role = ws.role;
    const channel = body[0];
    const text = body.toString('utf8', 3, 3 + body.readUInt16BE(1)).slice(0, MAX_TEXT);
    const place = ws.entity?.place ?? role.scene;
    for (const peer of clients)
      // Same world key, so a private dungeon copy does not hear the shared scene or other copies.
      if (peer.role?.scene === role.scene && (peer.entity?.place ?? peer.role.scene) === place)
        send(peer, 108, (writer) => writer.u8(channel).u32(role.id).str(role.name).str(text));
  };
}

module.exports = { createSceneChat };
