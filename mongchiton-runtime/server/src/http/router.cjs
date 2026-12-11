// Sends each HTTP request to what answers it: health, admin, client config, registration, the JSON
// API, scene data, then the static client files.
const fs = require('node:fs');
const path = require('node:path');
const { REGISTER_PAGE } = require('../paths.cjs');
const { publicOrigin, clientIp } = require('./request-info.cjs');
const { clientError } = require('./client-errors.cjs');

const REGISTER_PATHS = ['/dang-ky', '/dang-ky/', '/register', '/register/'];
const REGISTER_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-cache',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
};

function registerPage(res, pathname) {
  if (!pathname.endsWith('/')) {
    res.writeHead(301, { Location: pathname + '/' });
    return res.end();
  }
  res.writeHead(200, REGISTER_HEADERS);
  return res.end(fs.readFileSync(REGISTER_PAGE));
}

const clientConfig = (req) => ({
  api: '/lapi',
  assets: '/cdn',
  portal: (publicOrigin(req) || '') + '/',
  game: '/choi/',
  version: '7c1bebf98598',
  ws: '/ws',
  frameOrigins: [],
});

// `healthReport()` returns { status, body }; `isDraining()` is true once shutdown has begun.
function createRouter({ healthReport, isDraining, admin, handleApi, scenes, serveStatic }) {
  async function route(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;
    const json = (payload, status = 200) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(payload));
    };
    if (pathname === '/healthz') {
      const report = healthReport();
      return json(report.body, report.status);
    }
    if (isDraining()) return json({ ok: false, error: 'unavailable' }, 503);
    if (await admin.handle(req, res, pathname, clientIp(req))) return;
    if (pathname.endsWith('vlcm.client.json')) return json(clientConfig(req));
    // Client performance beacons (main.js `gz`): accepted and dropped.
    if (pathname === '/debug/client-perf') {
      res.writeHead(204);
      return res.end();
    }
    // Client error reports (chunk-ZJQM76WU.js `ee`: POST JSON to "/debug/client-error", prefixed with
    // the api base, so "/lapi/debug/client-error" with vlcm.client.json). Logged briefly, then dropped.
    if (pathname === '/debug/client-error' || pathname === '/lapi/debug/client-error')
      return clientError(req, res);
    if (REGISTER_PATHS.includes(pathname)) return registerPage(res, pathname);
    if (pathname.startsWith('/api/') || pathname.startsWith('/lapi/'))
      return handleApi(req, res, pathname, json);
    if (pathname.includes('/data/scene/')) {
      const scene = scenes.get(Number(path.basename(pathname, '.json')));
      if (scene) return json(scene);
    }
    return serveStatic(req, res, url);
  }

  return async function onRequest(req, res) {
    try {
      await route(req, res);
    } catch (error) {
      console.error(error);
      res.writeHead(500);
      res.end('Server error');
    }
  };
}

module.exports = { createRouter };
