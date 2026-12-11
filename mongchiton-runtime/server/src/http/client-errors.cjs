// Error reports the client posts. One short log line per client IP every 10 s; the body is read up to
// 16 KB and never stored.
const { clientIp } = require('./request-info.cjs');

const LOG_INTERVAL_MS = 10000;
const MAX_BODY = 16384;
const MAX_TRACKED_IPS = 1000;
const lastLogged = new Map();

async function clientError(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST' });
    return res.end();
  }
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) break;
  }
  const ip = clientIp(req),
    now = Date.now();
  if (now - (lastLogged.get(ip) || 0) >= LOG_INTERVAL_MS) {
    if (lastLogged.size > MAX_TRACKED_IPS) lastLogged.clear();
    lastLogged.set(ip, now);
    console.warn('client error', ip, raw.replace(/\s+/g, ' ').slice(0, 300));
  }
  res.writeHead(204);
  res.end();
}

module.exports = { clientError };
