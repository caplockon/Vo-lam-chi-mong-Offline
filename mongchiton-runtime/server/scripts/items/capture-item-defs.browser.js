/*
 * Read-only item-definition capture for the ORIGINAL Mộng Chí Tôn game (docs/ITEM-STATS-CAPTURE.md).
 *
 * WHO RUNS IT: the operator, in their OWN logged-in browser tab of the original game. Nothing in this
 * repository ever contacts the original server; this file is only text you paste.
 *
 * WHAT IT DOES: it asks the game server for item DEFINITIONS (the same "C1663 DefAsk" request the game
 * client itself sends whenever it meets an item it has no definition for, e.g. in a shop or a chat link)
 * and records the answers (S240 Defs, S1442 DefMore). It sends NOTHING else: no movement, no purchase,
 * no chat, no item use. Read-only.
 *
 * HOW (the short version; the doc has the full one):
 *   1. Log in to the original game normally and wait until your character stands in the world.
 *   2. Open DevTools (F12) > Console. Paste the WHOLE bundle printed by
 *        node server/scripts/items/import-item-defs.cjs bundle --out capture-paste.js
 *      (this file with the id list filled in) and press Enter.
 *   3. Type   __itemDefCapture.start()   and leave the tab open. Progress prints every few requests.
 *      The default pace is one request of 16 ids every 1.5 s (~3-4 minutes for ~2000 ids).
 *   4. When it says "done", a file item-def-capture-<date>.json downloads. You can also call
 *      __itemDefCapture.download() at any time, and __itemDefCapture.stop() to pause.
 *   5. On your local machine: node server/scripts/items/import-item-defs.cjs import <that file>
 *
 * How it stays out of the game's way: it uses the game's own socket object (window.vlcm.socket, which the
 * client publishes itself) and its own packet writer, and it only ADDS a 'message' listener to the
 * WebSocket. It does not replace or wrap any function, does not add keys to window.vlcm, and does not
 * insert anything into the page.
 */
(() => {
  'use strict';
  const ITEM_IDS = /*IDS*/[]/*END IDS*/;

  const DEF_ASK = 0x67f;      // C1663, chunk-QG56HPWB `DefAsk`
  const S_DEFS = 0xf0;        // S240
  const S_DEF_MORE = 0x5a2;   // S1442
  const MAX_IDS = 64;         // the client's own per-request cap (r = 0x40)
  const MIN_INTERVAL = 500;   // never more than 2 requests per second
  const STORE = '__itemDefCapture.v1';
  const TIMEOUT = 10000;      // a request with no answer in 10 s is retried once, then skipped

  if (window.__itemDefCapture && window.__itemDefCapture.running) { console.warn('[capture] already running'); return; }

  const log = (...a) => console.log('%c[capture]', 'color:#1e90ff', ...a);
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const build = (() => { for (const el of document.querySelectorAll('script[src],link[href]')) { const m = /\/v\/([0-9a-f]{8,})\//.exec(el.src || el.href || ''); if (m) return m[1]; } return ''; })();

  // ---- state (kept in localStorage so a reload can resume) --------------------------------------
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; } };
  let st = load() || { capturedAt: new Date().toISOString(), defs: {}, more: {}, frames: { s240: [], s1442: [] }, asked: [], skipped: [] };
  const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { console.warn('[capture] could not save progress (storage full?) — call __itemDefCapture.download() now', e); } };

  // ---- reading the answers (same layout as server/src/catalog/item-def-wire.cjs) --------------------
  const utf8 = new TextDecoder();
  function reader(view, o, end) {
    const need = (n) => { if (o + n > end) throw Error('truncated'); };
    return {
      u8() { need(1); return view.getUint8(o++); },
      u16() { need(2); const v = view.getUint16(o); o += 2; return v; },
      i32() { need(4); const v = view.getInt32(o); o += 4; return v; },
      f64() { need(8); const v = view.getFloat64(o); o += 8; return v; },
      str() { const n = this.u16(); need(n); const v = utf8.decode(new Uint8Array(view.buffer, view.byteOffset + o, n)); o += n; return v; },
      get left() { return end - o; },
    };
  }
  function readDefs(r) {
    const out = [];
    for (let n = r.u16(); n > 0; n--) {
      const d = { id: r.i32(), kind: r.u8(), limitGrade: r.u16(), name: r.str(), party: r.u8(), position: r.i32(),
        attack: r.f64(), defence: r.f64(), crit: r.f64(), dodge: r.f64(), attackSpeed: r.i32(), moveSpeed: r.i32(),
        hp: r.f64(), mp: r.f64(), sp: r.i32(), icon: r.i32(), iconBig: r.i32(), model: r.i32(), coolingTime: r.i32(),
        publicType: r.u8(), publicTime: r.i32(), stack: r.i32(), buyPrice: r.i32(), salePrice: r.i32(), flags: r.u8(),
        durability: r.i32(), drugType: r.u16(), drugValue: r.i32(), optMax: [] };
      for (let i = 0; i < 7; i++) d.optMax.push(r.i32());
      out.push(d);
    }
    return out;
  }
  function readMore(r) {
    const rows = [];
    for (let n = r.u16(); n > 0; n--) rows.push({ id: r.i32(), grade: r.u16() });
    if (r.left >= rows.length) for (const row of rows) row.quality = r.u8();
    return rows;
  }

  let pending = null;          // { ids, sentAt, answered }: the request in flight
  const retries = new Map();   // id -> how often it was asked without coming back
  function onFrame(id, view, start, end) {
    const raw = new Uint8Array(view.buffer, view.byteOffset + start, end - start);
    if (id === S_DEFS) {
      st.frames.s240.push(b64(raw));
      if (pending) pending.answered = true;
      try { for (const d of readDefs(reader(view, start, end))) { st.defs[d.id] = d; if (pending) pending.ids = pending.ids.filter((x) => x !== d.id); } }
      catch (e) { console.warn('[capture] S240 did not parse with the 7c1bebf98598 layout; the raw frame is kept for the importer', e); }
    } else if (id === S_DEF_MORE) {
      st.frames.s1442.push(b64(raw));
      try { for (const m of readMore(reader(view, start, end))) st.more[m.id] = m; } catch { /* raw frame kept */ }
    }
  }
  let listenedWs = null;
  function onMessage(ev) {
    if (!(ev.data instanceof ArrayBuffer)) return;
    const view = new DataView(ev.data);
    for (let o = 0; o + 6 <= view.byteLength;) {
      const len = view.getUint16(o);
      if (len < 6 || o + len > view.byteLength) break;
      const id = view.getInt32(o + 2);
      if (id === S_DEFS || id === S_DEF_MORE) onFrame(id, view, o + 6, o + len);
      o += len;
    }
  }
  function socket() {
    const s = window.vlcm && window.vlcm.socket;
    if (!s || !s.open || !s.ws) return null;
    if (listenedWs !== s.ws) { s.ws.addEventListener('message', onMessage); listenedWs = s.ws; }
    return s;
  }

  // ---- the request loop -------------------------------------------------------------------------
  let timer = 0, queue = [], opts = { batch: 16, interval: 1500 };
  const api = { running: false };
  function finish(reason) {
    clearTimeout(timer); timer = 0; api.running = false; persist();
    log(`${reason}: ${Object.keys(st.defs).length} definitions captured, ${st.skipped.length} id(s) without an answer.`);
  }
  let requests = 0;
  function tick() {
    timer = 0;
    if (!api.running) return;
    const s = socket();
    if (!s) { log('no open game connection — waiting (are you in the world?)'); timer = setTimeout(tick, 5000); return; }
    if (pending) {
      // The server answers a DefAsk with one S240 holding the ids it knows. An id missing from that
      // answer (or from a request that got no answer within TIMEOUT) is asked once more at the end of
      // the queue, then given up on.
      if (pending.ids.length && !pending.answered && Date.now() - pending.sentAt < TIMEOUT) { timer = setTimeout(tick, opts.interval); return; }
      for (const x of pending.ids) { const n = (retries.get(x) || 0) + 1; retries.set(x, n); if (n < 2) queue.push(x); else st.skipped.push(x); }
      pending = null;
    }
    if (!queue.length) { finish('done'); api.download(); return; }
    const ids = queue.splice(0, opts.batch);
    // The game's own writer and send queue; flush() puts it on the wire now instead of at the next frame.
    const ok = s.send(DEF_ASK, (w) => { w.u8(ids.length); for (const x of ids) w.i32(x); });
    if (ok === false) { queue.unshift(...ids); timer = setTimeout(tick, opts.interval); return; }
    s.flush();
    st.asked.push(...ids);
    pending = { ids: ids.slice(), sentAt: Date.now(), answered: false };
    if (++requests % 10 === 0) { log(`${Object.keys(st.defs).length} captured, ${queue.length} id(s) left`); persist(); }
    timer = setTimeout(tick, opts.interval);
  }

  Object.assign(api, {
    build,
    // start([ids], {batch, interval}): ids default to the bundled list; already-captured ids are skipped.
    start(ids = ITEM_IDS, o = {}) {
      if (api.running) return log('already running');
      const batch = Math.max(1, Math.min(MAX_IDS, o.batch | 0 || opts.batch));
      const interval = Math.max(MIN_INTERVAL, o.interval | 0 || opts.interval);
      opts = { batch, interval };
      const want = [...new Set((ids || []).map(Number).filter((x) => Number.isInteger(x) && x > 0 && x <= 0x7fffffff))];
      queue = want.filter((x) => !st.defs[x]);
      if (!queue.length) return log(want.length ? 'every id is already captured — download() or clear()' : 'no ids: paste the bundle from import-item-defs.cjs, or call start([id, ...])');
      if (!socket()) return log('no open game connection: log in and enter the world first');
      api.running = true;
      log(`asking for ${queue.length} id(s), ${batch} per request, one request every ${interval} ms (read-only DefAsk)`);
      tick();
    },
    stop() { if (api.running) finish('stopped'); },
    status() { return { running: api.running, captured: Object.keys(st.defs).length, left: queue.length, skipped: st.skipped.length, build }; },
    download() {
      persist();
      const out = { format: 'mct-item-def-capture/1', build, capturedAt: st.capturedAt, finishedAt: new Date().toISOString(),
        asked: [...new Set(st.asked)], skipped: [...new Set(st.skipped)], frames: st.frames,
        defs: Object.values(st.defs).map((d) => Object.assign({}, d, st.more[d.id] ? { grade: st.more[d.id].grade, quality: st.more[d.id].quality } : {})) };
      const a = document.createElement('a');   // never inserted into the page
      a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
      a.download = `item-def-capture-${st.capturedAt.slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      log(`downloaded ${out.defs.length} definitions`);
    },
    clear() { api.stop(); localStorage.removeItem(STORE); st = { capturedAt: new Date().toISOString(), defs: {}, more: {}, frames: { s240: [], s1442: [] }, asked: [], skipped: [] }; log('progress cleared'); },
  });
  window.__itemDefCapture = api;
  log(`ready (${ITEM_IDS.length} bundled id(s), ${Object.keys(st.defs).length} already captured${build ? ', client build ' + build : ''}). Type __itemDefCapture.start()`);
})();
