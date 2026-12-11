// The final bytes and ETag of a text file: original domains rewritten to local paths, the portal's
// register link swapped for ours, and the serve-time client patches applied.
const fs = require('node:fs');
const crypto = require('node:crypto');
const { encodeLiteral } = require('../client-files/client-strings.cjs');

const MAX_CACHED_BYTES = 64 * 1024 * 1024;
// The original portal's "Đăng ký" button points at the publisher's site; serve ours instead. The
// obfuscated chunk holds the URL as a string-table entry, the readable one as a plain literal.
const REGISTER_URL = 'https://id.tpl.vn/register?utm_source=MCT';
const REGISTER_LINK = {
  original: [encodeLiteral(REGISTER_URL), encodeLiteral('/dang-ky/')],
  readable: [JSON.stringify(REGISTER_URL), JSON.stringify('/dang-ky/')],
};

// If-None-Match: a list of tags, possibly weak (nginx gzip turns ours into W/"...").
function etagMatches(header, etag) {
  if (!header) return false;
  return header.split(',').some((part) => {
    const tag = part.trim();
    return tag === '*' || tag.replace(/^W\//, '') === etag;
  });
}

// `readableClient`, when the readable client is served, rewrites the page's preload list for it.
function createTextFiles({ clientPatches, readableClient = null }) {
  // Rebuilt when the source's mtime or size changes (the readable main.js is 2 MB; the rewrites and
  // the hash run once, not per request). Bounded by total bytes.
  const cache = new Map();
  let cachedBytes = 0;

  function rewrite(source, cdnKey, variant) {
    // Absolute original domains become local paths. In the readable client these could now match
    // inside JS strings; none does today, and readable-client.test.cjs keeps it that way.
    const local = fs
      .readFileSync(source, 'utf8')
      .replaceAll('https://cdn-mct.tepaylink.vn/h5', '/cdn')
      .replaceAll('https://h5.mongchiton.vn', '');
    const [from, to] = REGISTER_LINK[variant === 'readable' ? 'readable' : 'original'];
    let text = local.replaceAll(from, to);
    if (readableClient && source.endsWith('.html')) text = readableClient.rewritePage(text);
    return cdnKey ? clientPatches.apply(cdnKey, text, variant || undefined).text : text;
  }

  function remember(source, entry) {
    const previous = cache.get(source);
    if (previous) cachedBytes -= previous.data.length;
    cache.delete(source);
    cache.set(source, entry);
    cachedBytes += entry.data.length;
    for (const [oldest, cached] of cache) {
      if (cachedBytes <= MAX_CACHED_BYTES) break;
      cache.delete(oldest);
      cachedBytes -= cached.data.length;
    }
  }

  function entryFor(data, form) {
    const digest = crypto.createHash('sha1').update(data).digest('hex').slice(0, 20);
    return { data, etag: `"vlcm-${form}${digest}"` };
  }

  // `cdnKey` is the mirror path (null outside the CDN tree); `variant` says which form of a client
  // script `source` is: 'readable', 'original', or null for anything else.
  function textFile(source, cdnKey, variant) {
    const stats = fs.statSync(source);
    const rewritten = readableClient && source.endsWith('.html');
    const stamp =
      stats.mtimeMs + ':' + stats.size + (rewritten ? ':' + readableClient.version() : '');
    const hit = cache.get(source);
    if (hit && hit.stamp === stamp) return hit;
    const form = variant === 'readable' ? 'r-' : variant === 'original' ? 'o-' : '';
    const entry = { stamp, ...entryFor(Buffer.from(rewrite(source, cdnKey, variant)), form) };
    remember(source, entry);
    return entry;
  }
  // A script made here rather than read from disk (readable-client.cjs).
  textFile.generated = (cdnKey, text) => entryFor(Buffer.from(text), 'r-');
  return textFile;
}

module.exports = { createTextFiles, etagMatches };
