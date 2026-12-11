// Downloads the public asset build of play.volamcm.com ("Võ Lâm Chi Mệnh") and unpacks it into the
// git-ignored resolved-data/volamcm-licensed/raw/<sha>/. Used with the operator's permission for this
// offline build only; see docs/VOLAMCM-SOURCE.md. Nothing it writes may be committed.
//
// Usage: node server/scripts/volamcm/volamcm-extract.cjs [--groups=a,b|--all] [--tables=<dir>] [--concurrency=N]
//   --groups=   pak/loose groups of the manifest to unpack (default: boot,scene-meta,goods-ico,
//               skill-ico-small,small-fx; the loose avatar/map groups are GBs and art only)
//   --tables=   a directory of plain data tables (task-table.json, ...) supplied by the operator;
//               they are copied to raw/<sha>/tables/ for the importers
//   Only what the site serves to an anonymous browser is requested: no login, no account, no API.
//   At most 4 requests run at once, each retried with exponential backoff.
//
// How the build is laid out (read from the site's own code, build bdb3a6e6):
//   index.html -> app/<hash>.js (the client) and asset-sw.js (the service worker that serves /assets/*).
//   version.json {sha, deployId, guardTag}. asset-sw.js carries {bootstrapCdns, channel, publicKey}.
//   <cdn>channels/<channel>.json is a pointer {seq, version, manifest, manifestSha256, sig}; sig is an
//     ECDSA P-256/SHA-256 signature (raw r||s, base64) over the canonical JSON (sorted keys) of the
//     pointer without sig, checked against publicKey.
//   <cdn>m/<sha256>.json is the manifest: {cdns, groups[]}. A group matches asset paths by glob and is
//     either kind "pak" (shards p/<sha256>.vpk, shard = fnv1a64(path) % shards) or "loose"
//     (index i/<sha256>.json.gz -> o/<xx>/<sha256>.<ext>). Every object is checked by sha256.
//   VPK1 pak: "VPK1", u32le count, u32le tableEnd (= 12 + 20*count), then count entries of
//     {u64le fnv1a64(path), u32le off, u32le len, u32le flags} sorted by hash, then the data.
//     flags bit 0 = the entry is gzip. There is no encryption in the paks; paths are only hashed,
//     so names are recovered by hashing candidates (see nameCandidates).
//   The gameplay tables (task-table.json, npc-table.json, goods-table.json, ...) are excluded from every
//     group (boot group `except`) and ship in a sealed pack app/<hash>.vdp ("VDP1", then the guard
//     tag). The client gets its content key from the guard API (POST /v1/data-key with an ECDH
//     client key and a grant that /v1/auth issues to a logged-in session). That needs an account, so
//     this script records the pack (size, sha256, header, table names) and does not open it.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '../../..');
const SITE = 'https://play.volamcm.com/';
const OUT = path.join(ROOT, 'resolved-data/volamcm-licensed');
const DEFAULT_GROUPS = ['boot', 'scene-meta', 'goods-ico', 'skill-ico-small', 'small-fx'];
const UA = 'Mozilla/5.0 (offline-build extractor)';

// ---------- formats ----------
function fnv1a64(state) {
  let hash = 0xcbf29ce484222325n;
  for (const body of Buffer.from(state, 'utf8')) {
    hash ^= BigInt(body);
    hash = (hash * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return hash;
}
const hashHex = (state) => fnv1a64(state).toString(16).padStart(16, '0');
function readVpk(buf) {
  if (buf.length < 12 || buf.toString('latin1', 0, 4) !== 'VPK1') throw Error('vpk: bad magic');
  const count = buf.readUInt32LE(4),
    end = buf.readUInt32LE(8);
  if (end !== 12 + 20 * count) throw Error('vpk: bad table end');
  const out = [];
  let expect = end;
  for (let i = 0; i < count; i++) {
    const current = 12 + i * 20,
      entry = {
        hash: buf.readBigUInt64LE(current),
        off: buf.readUInt32LE(current + 8),
        len: buf.readUInt32LE(current + 12),
        flags: buf.readUInt32LE(current + 16),
      };
    if (entry.off !== expect || entry.off + entry.len > buf.length || entry.flags & ~1)
      throw Error('vpk: bad entry ' + i);
    expect = entry.off + entry.len;
    const raw = buf.subarray(entry.off, entry.off + entry.len);
    out.push({
      hash: entry.hash.toString(16).padStart(16, '0'),
      data: entry.flags & 1 ? zlib.gunzipSync(raw) : Buffer.from(raw),
    });
  }
  if (expect !== buf.length) throw Error('vpk: trailing bytes');
  return out;
}
function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  return (
    '{' +
    Object.keys(value)
      .sort()
      .filter((key) => value[key] !== undefined)
      .map((key) => JSON.stringify(key) + ':' + canonicalJson(value[key]))
      .join(',') +
    '}'
  );
}
async function verifyPointer(pointer, publicKeyB64) {
  const { sig, ...rest } = pointer;
  const key = await crypto.webcrypto.subtle.importKey(
    'raw',
    Buffer.from(publicKeyB64, 'base64'),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify'],
  );
  return crypto.webcrypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    Buffer.from(sig, 'base64'),
    Buffer.from(canonicalJson(rest)),
  );
}
// javascript-obfuscator "base64" string tables (lowercase-first alphabet), as in the client's chunks.
const ALPHA = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
function deobfuscate(state) {
  let bytes = '',
    bc = 0,
    bs = 0;
  for (const ch of state) {
    const i = ALPHA.indexOf(ch);
    if (i < 0 || i === 64) continue;
    bs = bc % 4 ? bs * 64 + i : i;
    if (bc++ % 4) bytes += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6)));
  }
  return Buffer.from(bytes, 'latin1').toString('utf8');
}
function sniff(data) {
  const text = data.subarray(0, 8).toString('latin1');
  if (text.startsWith('\x89PNG')) return 'png';
  if (text.startsWith('\xff\xd8')) return 'jpg';
  if (text.startsWith('RIFF')) return 'webp';
  if (text.startsWith('\x00\x01\x00\x00') || text.startsWith('OTTO')) return 'ttf';
  if (text.startsWith('wOF2')) return 'woff2';
  if (/^\s*[[{]/.test(text)) return 'json';
  return 'bin';
}

// ---------- network ----------
async function get(url, { tries = 5, expectSha } = {}) {
  let last;
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': UA },
        signal: AbortSignal.timeout(120000),
      });
      if (response.status === 404 || response.status === 401 || response.status === 403)
        throw Object.assign(Error(`HTTP ${response.status} ${url}`), { fatal: true });
      if (!response.ok) throw Error(`HTTP ${response.status} ${url}`);
      const buf = Buffer.from(await response.arrayBuffer());
      if (expectSha && crypto.createHash('sha256').update(buf).digest('hex') !== expectSha)
        throw Error('sha256 mismatch ' + url);
      return buf;
    } catch (error) {
      last = error;
      if (error.fatal) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(10000, 500 * 2 ** attempt) * (0.5 + Math.random() / 2)),
      );
    }
  }
  throw last;
}
function pool(limit) {
  let active = 0;
  const queue = [];
  const next = () => {
    if (active >= limit || !queue.length) return;
    active++;
    const { fn: callback, ok, no } = queue.shift();
    callback()
      .then(ok, no)
      .finally(() => {
        active--;
        next();
      });
  };
  return (callback) =>
    new Promise((ok, no) => {
      queue.push({ fn: callback, ok, no });
      next();
    });
}

// ---------- names ----------
// Paths are hashed in the paks, so names come from what the client itself refers to, plus the
// numbered families the client builds at run time ("/goods-ico/icon_" + id + ".jpg", ...).
function nameCandidates(appStrings, files) {
  const set = new Set();
  for (const appString of appStrings) {
    const time = appString.replace(/^\.?\/+/, '').replace(/^assets\//, '');
    if (/^[\w.@/-]+\.(json|png|jpg|webp|ttf|otf|woff2?|atlas|fnt|mp3|ogg)$/i.test(time)) {
      set.add(time);
      set.add('ui/' + time);
      set.add('fonts/' + time);
    }
  }
  for (const file of files) {
    try {
      const j = JSON.parse(file.data);
      if (j && typeof j.name === 'string' && j.tileSize) set.add(`map/${j.name}/meta.json`);
      if (j && typeof j.id === 'string' && j.family) set.add(`avatar/${j.id}/manifest.json`);
    } catch {}
  }
  for (let index = 0; index < 100000; index++) {
    set.add(`goods-ico/icon_${index}.jpg`);
    set.add(`goods-ico/icon_${index}.png`);
    set.add(`skill-ico/ico_jpg/icon_${index}.jpg`);
    set.add(`skill-ico/ico_big/ico${index}.png`);
  }
  return set;
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (count, definition) => {
    const arg = args.find((x) => x.startsWith('--' + count + '='));
    return arg ? arg.slice(count.length + 3) : definition;
  };
  const limit = pool(Math.max(1, Math.min(4, Number(opt('concurrency', 4)) || 4)));

  const version = JSON.parse(await get(SITE + 'version.json'));
  const sha = String(version.sha);
  if (!/^[0-9a-f]{6,40}$/.test(sha)) throw Error('unexpected version.json sha ' + sha);
  const dir = path.join(OUT, 'raw', sha);
  fs.mkdirSync(dir, { recursive: true });
  const save = (rel, data) => {
    const joined = path.join(dir, rel);
    if (!joined.startsWith(dir + path.sep)) throw Error('bad path ' + rel);
    fs.mkdirSync(path.dirname(joined), { recursive: true });
    fs.writeFileSync(joined, data);
  };
  console.log(`build ${sha} (${version.deployId}), guard ${version.guardTag}`);

  const html = (await get(SITE)).toString('utf8');
  const appPath = /<script[^>]+src="\.\/(app\/[\w-]+\.js)"/.exec(html)?.[1];
  const text = (await get(SITE + 'asset-sw.js')).toString('utf8');
  const notice = /^\/\*!([\s\S]*?)\*\//.exec(text)?.[1].trim() || '';
  const cfg = /var u=(\{build:[\s\S]*?budgetBytes:\d+\})/.exec(text)?.[1];
  if (!appPath || !cfg) throw Error('index.html or asset-sw.js layout changed');
  const config = Function('return ' + cfg)();
  const app = (await get(SITE + appPath)).toString('utf8');
  save('site/version.json', JSON.stringify(version, null, 1));
  save('site/notice.txt', notice + '\n');

  const cdn = config.bootstrapCdns[0];
  const pointerBuf = await get(`${cdn}channels/${config.channel}.json`);
  const pointer = JSON.parse(pointerBuf);
  if (!(await verifyPointer(pointer, config.publicKey)))
    throw Error('pointer signature does not verify');
  if (pointer.manifest !== `m/${pointer.manifestSha256}.json`) throw Error('pointer manifest key');
  const manifestBuf = await get(cdn + pointer.manifest, { expectSha: pointer.manifestSha256 });
  const manifest = JSON.parse(manifestBuf);
  save('site/pointer.json', pointerBuf);
  save('site/manifest.json', manifestBuf);
  const base = manifest.cdns.sort((left, right) => left.prio - right.prio)[0]?.base || cdn;
  console.log(
    `manifest ${manifest.version} (${manifest.groups.length} groups), pointer signature ok`,
  );

  // Strings the client refers to: plain literals and the obfuscated tables.
  const appStrings = new Set();
  for (const message of app.matchAll(/["'`]([^"'`\n\\]{3,200})["'`]/g)) {
    appStrings.add(message[1]);
    if (/^[A-Za-z0-9+/]{4,}$/.test(message[1])) {
      try {
        const definition = deobfuscate(message[1]);
        if (/^[\x20-\x7e]+$/.test(definition)) appStrings.add(definition);
      } catch {}
    }
  }

  const wanted = args.includes('--all')
    ? manifest.groups.map((group) => group.id)
    : opt('groups', DEFAULT_GROUPS.join(',')).split(',');
  const groups = [];
  const files = [];
  for (const group of manifest.groups.filter((group) => wanted.includes(group.id))) {
    const entries = [];
    if (group.kind === 'pak') {
      await Promise.all(
        group.paks.map((pak) =>
          limit(async () =>
            entries.push(...readVpk(await get(base + pak.k, { expectSha: pak.sha256 }))),
          ),
        ),
      );
    } else {
      const idxRefs = group.idx ? [group.idx] : Object.values(group.idxs || {});
      for (const ref of idxRefs) {
        const idx = JSON.parse(zlib.gunzipSync(await get(base + ref.k, { expectSha: ref.sha256 })));
        await Promise.all(
          Object.entries(idx.entries).map(([hash, [osha, , flags]]) =>
            limit(async () => {
              const key = `o/${osha.slice(0, 2)}/${osha}`;
              // Loose objects carry the path's extension; try the bare key, then common ones.
              let buf;
              for (const ext of [
                '',
                '.json',
                '.png',
                '.jpg',
                '.webp',
                '.mp3',
                '.ogg',
                '.tsze',
                '.atlas',
              ]) {
                try {
                  buf = await get(base + key + ext, { expectSha: osha, tries: 3 });
                  break;
                } catch (error) {
                  if (!error.fatal) throw error;
                }
              }
              if (buf) entries.push({ hash, data: flags & 1 ? zlib.gunzipSync(buf) : buf });
            }),
          ),
        );
      }
    }
    groups.push({ id: group.id, kind: group.kind, entries: entries.length });
    for (const entry of entries) files.push({ group: group.id, ...entry });
    console.log(`  ${group.id}: ${entries.length} entries`);
  }

  const byHash = new Map();
  for (const name of nameCandidates(appStrings, files)) byHash.set(hashHex(name), name);
  const listing = [];
  for (const file of files) {
    const name = byHash.get(file.hash);
    const rel = name ? 'assets/' + name : `unnamed/${file.group}/${file.hash}.${sniff(file.data)}`;
    save(rel, file.data);
    listing.push({ group: file.group, hash: file.hash, path: rel, bytes: file.data.length });
  }

  // The sealed table pack: recorded, not opened (see the header comment).
  const vdp = /new URL\("([\w-]+\.vdp)",import\.meta\.url\)\.href,buildId:(\d+)/.exec(app);
  const generic = new Set([
    'index.json',
    'cdn-manifest.json',
    'avatar-variants.json',
    'watermark.json',
    'upstream-version.json',
  ]);
  const tableNames = (manifest.groups.find((group) => group.id === 'boot')?.except || []).filter(
    (count) => /^[\w-]+\.json$/.test(count) && !generic.has(count),
  );
  let sealed = null;
  if (vdp) {
    const buf = await get(SITE + 'app/' + vdp[1]);
    save('sealed/' + vdp[1], buf);
    sealed = {
      file: 'app/' + vdp[1],
      bytes: buf.length,
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
      magic: buf.toString('latin1', 0, 4),
      guardTag: buf.subarray(4, 8).toString('hex'),
      buildId: +vdp[2],
      opened: false,
      reason:
        'The content key is released only by the guard API (/v1/data-key) to a grant issued after game login; no anonymous path exists.',
    };
  }
  const supplied = opt('tables');
  const tables = tableNames.map((name) => ({ name, status: 'sealed' }));
  if (supplied) {
    for (const table of tables) {
      const joined = path.join(path.resolve(supplied), table.name);
      if (!fs.existsSync(joined)) continue;
      JSON.parse(fs.readFileSync(joined, 'utf8'));
      save('tables/' + table.name, fs.readFileSync(joined));
      table.status = 'supplied';
    }
  }
  const inventory = {
    source: SITE,
    sha,
    deployId: version.deployId,
    guardTag: version.guardTag,
    manifest: manifest.version,
    extractId: manifest.extractId,
    extractedAt: new Date().toISOString(),
    notice,
    groups,
    named: listing.filter((file) => file.path.startsWith('assets/')).length,
    unnamed: listing.filter((file) => !file.path.startsWith('assets/')).length,
    sealed,
    tables,
    files: listing,
  };
  save('inventory.json', JSON.stringify(inventory, null, 1));
  fs.writeFileSync(
    path.join(OUT, 'latest.json'),
    JSON.stringify({ sha, raw: path.relative(OUT, dir).replace(/\\/g, '/') }, null, 1),
  );
  console.log(`files: ${inventory.named} named, ${inventory.unnamed} unnamed`);
  console.log('tables: ' + tables.map((table) => `${table.name} (${table.status})`).join(', '));
  if (sealed)
    console.log(
      `sealed pack ${sealed.file}: ${sealed.bytes} bytes, ${sealed.magic} guard ${sealed.guardTag}, not opened`,
    );
}

module.exports = { fnv1a64, hashHex, readVpk, canonicalJson, verifyPointer, deobfuscate };
if (require.main === module)
  main().catch((error) => {
    console.error(error.stack || error);
    process.exit(1);
  });
