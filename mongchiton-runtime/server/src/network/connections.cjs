// The /ws socket: accepts players, and processes each socket's packets strictly in order.
const { WebSocketServer } = require('ws');
const config = require('../config/index.cjs');
const { metrics } = require('../monitoring/metrics.cjs');
const { Budget } = require('./budget.cjs');
const { frames, validate, isProtocolError } = require('./codec.cjs');
const { KICK, kick } = require('./kick.cjs');

const HELLO = 1;
const MAX_PAYLOAD = 65536;
const MAX_PENDING_MESSAGES = 64;
const MAX_PENDING_BYTES = 131072;

function attachSockets({ server, clients, services, login, detach, dispatch }) {
  // Returns false when the socket was closed and the rest of the batch must be dropped. Only the hello
  // is asynchronous (it returns a promise): the other packets of a batch run without a pause, so no
  // other socket's packet can slip in between them.
  function processPacket(ws, id, body) {
    try {
      validate(id, body);
    } catch (error) {
      if (id !== HELLO) throw error;
      metrics.packetErrors++;
      console.error('packet', error.message);
      kick(ws, KICK.format, 'Malformed login');
      return false;
    }
    metrics.packetsIn++;
    // A failed hello (e.g. the session store) closes the socket: without S114 the client retries.
    if (id === HELLO) return login(ws, body);
    // A handler bug (anything but a malformed-packet error) is logged and the packet dropped; the
    // socket stays open.
    try {
      return dispatch(ws, id, body);
    } catch (error) {
      if (isProtocolError(error)) throw error;
      metrics.packetErrors++;
      console.error('handler', id, error?.stack || error);
      return true;
    }
  }

  async function processMessage(ws, data, isBinary) {
    if (services.draining || ws.readyState !== 1) return;
    if (!isBinary) throw Error('binary required');
    const batch = frames(data);
    if (!ws.budget.take(batch.length)) {
      metrics.rateLimited++;
      ws.close(1008, 'Rate limit');
      return;
    }
    for (const { id, body } of batch) {
      const result = processPacket(ws, id, body);
      const stillOpen = id === HELLO ? await result : result;
      if (!stillOpen) return;
    }
  }

  const sockets = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_PAYLOAD });
  sockets.on('connection', (ws) => {
    if (services.draining || clients.size >= config.maxConnections) {
      ws.close(1013, 'Unavailable');
      return;
    }
    ws.budget = new Budget(config.packetRate, config.packetBurst);
    clients.add(ws);
    ws.on('error', console.error);
    ws.on('close', () => detach(ws));
    let pending = 0,
      pendingBytes = 0,
      processing = Promise.resolve();
    ws.on('message', (data, isBinary) => {
      if (pending >= MAX_PENDING_MESSAGES || pendingBytes + data.length > MAX_PENDING_BYTES) {
        ws.close(1008, 'Command queue full');
        return;
      }
      pending++;
      pendingBytes += data.length;
      processing = processing
        .then(async () => {
          try {
            await processMessage(ws, data, isBinary);
          } catch (error) {
            metrics.packetErrors++;
            console.error('packet', error.message);
            ws.close(1002, 'Malformed packet');
          } finally {
            pending--;
            pendingBytes -= data.length;
          }
        })
        .catch(() => {
          ws.close(1011, 'Command processing failed');
        });
    });
  });
  return sockets;
}

module.exports = { attachSockets };
