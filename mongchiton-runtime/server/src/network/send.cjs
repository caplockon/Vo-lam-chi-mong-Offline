// Writes one packet to a socket: u16 length | i32 packet id | body.
const config = require('../config/index.cjs');
const { metrics } = require('../monitoring/metrics.cjs');
const { Writer } = require('./codec.cjs');

const OPEN = 1;
const MAX_FRAME = 65535;

function send(ws, id, writeBody = () => {}) {
  if (ws.readyState !== OPEN) return;
  if (ws.bufferedAmount > config.maxBufferedBytes) {
    metrics.backpressure++;
    ws.close(1013, 'Slow consumer');
    return;
  }
  const writer = new Writer();
  writer.u16(0).i32(id);
  writeBody(writer);
  const frame = writer.bytes();
  if (frame.length > MAX_FRAME) throw Error('outgoing frame length');
  frame.writeUInt16BE(frame.length);
  metrics.packetsOut++;
  ws.send(frame);
}

module.exports = { send };
