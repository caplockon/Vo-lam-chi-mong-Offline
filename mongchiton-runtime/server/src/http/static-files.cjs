// Serves the client: /cdn/* from the CDN mirror, everything else from the web host mirror.
const fs = require('node:fs');
const path = require('node:path');
const { CDN, WEB } = require('../paths.cjs');
const { createReadableClient } = require('../client-files/readable-client.cjs');
const { createTextFiles, etagMatches } = require('./text-files.cjs');

const UPSTREAM = 'https://cdn-mct.tepaylink.vn/h5/';
const UPSTREAM_TIMEOUT_MS = 15000;
const CLIENT_SCRIPT = /^v\/7c1bebf98598\/src\/.+\.js$/;
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.css', '.json']);
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};

// offline: never contact the original CDN; a file missing from the mirror is a 404 (fill the mirror
// with server/scripts/assets/fetch-assets.cjs). Otherwise it is fetched once and cached in the mirror.
// readable: serve the client's JS from client-readable/ (same behaviour, plain strings) instead of
// the obfuscated mirror. Patch and mobtalk keys stay the mirror path either way.
function createStaticFiles({ cdnMisses, clientPatches, mobtalk, offline, readable }) {
  const readableClient = readable ? createReadableClient() : null;
  const textFile = createTextFiles({ clientPatches, readableClient });
  const reportedMissing = new Set();

  // The mirror has some files at another place than the URL says.
  function alternative(file, pathname, cdnPath) {
    if (fs.existsSync(file)) return file;
    if (pathname.startsWith('/data/')) file = path.join(CDN, pathname);
    if (!fs.existsSync(file) && cdnPath?.startsWith('rese/')) {
      const versioned = path.join(CDN, 'v/7c1bebf98598', cdnPath);
      if (fs.existsSync(versioned)) return versioned;
    }
    return file;
  }

  async function fetchFromCdn(file, cdnPath) {
    const upstream = await fetch(UPSTREAM + cdnPath, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!upstream.ok) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(await upstream.arrayBuffer()));
    cdnMisses.record(cdnPath, 'fetched');
  }

  // A client script of the readable client, when it has one: { data, etag } or null.
  function readableScript(cdnKey) {
    if (!readableClient || !cdnKey || !CLIENT_SCRIPT.test(cdnKey)) return null;
    const found = readableClient.script(cdnKey);
    if (!found) {
      // Warn once for a script the mirror has but the readable client lacks; anything else is a 404.
      if (fs.existsSync(path.join(CDN, cdnKey)) && !reportedMissing.has(cdnKey)) {
        reportedMissing.add(cdnKey);
        console.warn(
          `[client-readable] ${cdnKey} has no readable copy; serving the obfuscated mirror (npm run client:readable)`,
        );
      }
      return null;
    }
    return found.file
      ? textFile(found.file, cdnKey, 'readable')
      : textFile.generated(cdnKey, found.text);
  }

  function content(file) {
    // Patch, mobtalk and readable-copy lookups are keyed by the mirror path under the CDN root.
    const cdnKey = file.startsWith(CDN + path.sep)
      ? path.relative(CDN, file).split(path.sep).join('/')
      : null;
    // A table this server re-encrypted (src/client-files/monster-talk.cjs) replaces the mirrored bytes.
    const generated = cdnKey ? mobtalk.serve(cdnKey) : null;
    if (generated) return generated;
    if (!TEXT_EXTENSIONS.has(path.extname(file))) return { data: fs.readFileSync(file) };
    const isScript = cdnKey && CLIENT_SCRIPT.test(cdnKey);
    return textFile(file, cdnKey, isScript ? 'original' : null);
  }

  return async function serveStatic(req, res, url) {
    const pathname = url.pathname;
    const cdnPath = pathname.startsWith('/cdn/') ? pathname.slice(5) : null;
    const base = cdnPath !== null ? CDN : WEB;
    let file = path.resolve(base, '.' + (cdnPath !== null ? '/' + cdnPath : pathname));
    if (!file.startsWith(base + path.sep) && file !== base) {
      res.writeHead(403);
      return res.end();
    }
    if (pathname.endsWith('/')) file = path.join(file, 'index.html');
    else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      res.writeHead(301, { Location: pathname + '/' + (url.search || '') });
      return res.end();
    }
    const readableCopy = readableScript(cdnPath);
    if (readableCopy) return send(req, res, readableCopy, CONTENT_TYPES['.js']);
    file = alternative(file, pathname, cdnPath);
    if (!fs.existsSync(file) && cdnPath !== null && !offline) await fetchFromCdn(file, cdnPath);
    if (!fs.existsSync(file)) {
      console.log('MISS', pathname);
      if (cdnPath !== null) cdnMisses.record(cdnPath, 'miss');
      res.writeHead(404);
      return res.end('Not found');
    }
    return send(
      req,
      res,
      content(file),
      CONTENT_TYPES[path.extname(file)] || 'application/octet-stream',
    );
  };

  function send(req, res, { data, etag }, contentType) {
    const headers = { 'Content-Type': contentType };
    // Text and generated files are revalidated on every load (no-cache + ETag of the final bytes), so
    // a browser never mixes readable and obfuscated chunks or keeps an older patch set, and an
    // unchanged file costs a 304.
    if (etag) {
      Object.assign(headers, { 'Cache-Control': 'no-cache', ETag: etag });
      if (etagMatches(req.headers['if-none-match'], etag)) {
        res.writeHead(304, headers);
        return res.end();
      }
    }
    res.writeHead(200, headers);
    res.end(data);
  }
}

module.exports = { createStaticFiles };
