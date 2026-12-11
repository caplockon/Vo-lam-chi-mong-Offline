// Who is asking, and under which public address.

const HOST = /^[A-Za-z0-9.-]+(:\d{1,5})?$|^\[[0-9a-fA-F:]+\](:\d{1,5})?$/;
const LOOPBACK = /^(::ffff:)?127\.0\.0\.1$|^::1$/;

// Public origin of this request (behind nginx: Host + X-Forwarded-Proto). The client only
// accepts absolute URLs for the portal and game page links.
function publicOrigin(req) {
  const host = String(req.headers.host || '');
  if (!HOST.test(host)) return '';
  return (req.headers['x-forwarded-proto'] === 'https' ? 'https://' : 'http://') + host;
}

function clientIp(req) {
  const remote = req.socket.remoteAddress || '';
  const proxied = LOOPBACK.test(remote) && req.headers['x-real-ip'];
  return String(proxied || remote).slice(0, 45);
}

module.exports = { publicOrigin, clientIp };
