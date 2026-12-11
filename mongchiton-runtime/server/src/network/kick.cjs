// S114 Kick (str reason) before closing. The client (chunk-QZCL2KT6.js) treats a close WITHOUT it as
// a lost connection and reconnects on its own; a reason from its list `I` stops that and shows the
// text. Every reason below is one of the client's own strings from that list.
const { send } = require('./send.cjs');

const KICK = {
  format: 'Gói đăng nhập sai định dạng',
  noRole: 'Không tìm thấy nhân vật',
  noLogin: 'Chưa đăng nhập',
  expired: 'Phiên đăng nhập hết hạn, hãy đăng nhập lại',
  inUse: 'Tài khoản đang được dùng ở nơi khác',
  replaced: 'Bạn đăng nhập ở nơi khác, bị ngắt kết nối với server.',
};

function kick(ws, text, reason) {
  send(ws, 114, (writer) => writer.str(text));
  ws.close(1008, reason);
}

module.exports = { KICK, kick };
