#!/usr/bin/env node
// Item-definition capture: bundle the browser helper, then validate and import what it captured.
// Full walk-through (English + a Vietnamese how-to): docs/ITEM-STATS-CAPTURE.md.
//
//   node server/scripts/items/import-item-defs.cjs ids    [--all-kinds] [--zero-only]
//        Print the item ids to ask for (default: every equipment id, kind 2, of the publisher catalog).
//   node server/scripts/items/import-item-defs.cjs bundle [--all-kinds] [--zero-only] [--out capture-paste.js]
//        Write capture-item-defs.browser.js with that id list filled in, ready to paste into the
//        DevTools console of YOUR OWN logged-in tab of the original game. This script itself never
//        opens a network connection.
//   node server/scripts/items/import-item-defs.cjs import <capture.json> [--replace] [--out <file>]
//        Re-parse the raw S240/S1442 frames of a capture (strictly, with the build 7c1bebf98598
//        layout), validate every row and merge it into resolved-data/captured/item-defs.json (new rows
//        win per id; --replace starts from an empty file). Nothing about the server it came from (host,
//        account, character) is written.
//   node server/scripts/items/import-item-defs.cjs report
//        How many equipment definitions have real base stats, and from which layer.
const fs = require('node:fs');
const path = require('node:path');
const wire = require('../../src/catalog/item-def-wire.cjs');
const captured = require('../../src/catalog/captured-items.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const HELPER = path.join(__dirname, 'capture-item-defs.browser.js');
const BUILD = '7c1bebf98598';
const STAT_KEYS = [
  'attack',
  'defence',
  'crit',
  'dodge',
  'hp',
  'mp',
  'sp',
  'attackSpeed',
  'moveSpeed',
];
const hasStats = (definition) => STAT_KEYS.some((key) => (definition?.[key] || 0) !== 0);

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const first = argv[i];
    if (first === '--out') out.out = argv[++i];
    else if (first.startsWith('--')) out[first.slice(2)] = true;
    else out._.push(first);
  }
  return out;
}

// The ids to ask for. Default: the equipment (kind 2) of the publisher catalog — the original's own ids;
// the project's LOCAL items (900xxx, "(local)", VIP 1pp999) do not exist on the original server.
function wantedIds({ allKinds = false, zeroOnly = false } = {}) {
  const publisher = require('../../src/catalog/publisher.cjs');
  const served = new Map(
    require('../../src/gameplay/items/inventory.cjs').itemDefinitions.map((itemDefinition) => [
      itemDefinition.id,
      itemDefinition,
    ]),
  );
  const source = publisher.present
    ? [...publisher.catalog.values()]
    : [...served.values()].filter(
        (definition) =>
          definition.id < 900000 &&
          !/\(local\)/.test(definition.name || '') &&
          definition.id % 1000 !== 999,
      );
  return source
    .filter(
      (definition) =>
        (allKinds || definition.kind === 2) &&
        (!zeroOnly || !hasStats(served.get(definition.id) || definition)),
    )
    .map((definition) => definition.id)
    .filter((id) => Number.isInteger(id) && id > 0)
    .sort((left, right) => left - right);
}

function bundle(ids) {
  const src = fs.readFileSync(HELPER, 'utf8');
  const marker = /\/\*IDS\*\/\[[^\]]*\]\/\*END IDS\*\//;
  if (!marker.test(src)) throw Error('id marker not found in capture-item-defs.browser.js');
  return src.replace(marker, `/*IDS*/[${ids.join(',')}]/*END IDS*/`);
}

// Turns a capture file into clean definitions. Raw frames are authoritative; the helper's own parse
// (`defs`) is used only when a capture carries no frames, and is cross-checked when it does.
function readCapture(json) {
  const report = {
    frames: 0,
    badFrames: [],
    rows: 0,
    invalid: [],
    mismatched: [],
    build: json?.build || '',
  };
  const byId = new Map();
  const frames = json?.frames || {};
  (frames.s240 || []).forEach((file, i) => {
    report.frames++;
    try {
      for (const parseDef of wire.parseDefs(Buffer.from(file, 'base64')))
        byId.set(parseDef.id, parseDef);
    } catch (error) {
      report.badFrames.push(`S240 #${i}: ${error.message}`);
    }
  });
  const more = new Map();
  (frames.s1442 || []).forEach((file, i) => {
    try {
      for (const message of wire.parseDefMore(Buffer.from(file, 'base64')))
        more.set(message.id, message);
    } catch (error) {
      report.badFrames.push(`S1442 #${i}: ${error.message}`);
    }
  });
  const listed = Array.isArray(json)
    ? json
    : Array.isArray(json?.defs)
      ? json.defs
      : Array.isArray(json?.items)
        ? json.items
        : [];
  for (const definition of listed) {
    if (!definition || !Number.isInteger(definition.id)) continue;
    const framed = byId.get(definition.id);
    if (!framed) {
      byId.set(definition.id, definition);
      continue;
    }
    if (
      ['name', 'kind', 'position', 'attack', 'defence', 'hp'].some(
        (key) => definition[key] !== undefined && definition[key] !== framed[key],
      )
    )
      report.mismatched.push(definition.id);
    for (const key of ['grade', 'quality'])
      if (Number.isInteger(definition[key]) && !more.has(definition.id))
        more.set(definition.id, { ...(more.get(definition.id) || {}), [key]: definition[key] });
  }
  const items = [];
  for (const [id, definition] of byId) {
    report.rows++;
    const message = more.get(id);
    const row = captured.normalize(message ? { ...definition, ...message, id } : definition);
    if (row) items.push(row);
    else report.invalid.push(id);
  }
  items.sort((left, right) => left.id - right.id);
  return { items, report };
}

function writeFile(file, items, meta) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const body = {
    source:
      'Read-only C1663 DefAsk capture of the original game, answered with S240 Defs (+ S1442 DefMore), ' +
      'made by the operator with their own account (server/scripts/items/capture-item-defs.browser.js) and imported ' +
      "by server/scripts/items/import-item-defs.cjs. Every row is the original server's own definition. " +
      'Precedence in the catalog: captured > publisher > project (docs/ITEM-STATS-CAPTURE.md).',
    format: 'mct-item-defs/1',
    build: meta.build || '',
    capturedAt: meta.capturedAt || '',
    importedAt: meta.importedAt || '',
    items,
  };
  fs.writeFileSync(file, JSON.stringify(body, null, 1) + '\n');
}

function importCapture(file, { replace = false, out = captured.FILE } = {}) {
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { items, report } = readCapture(json);
  if (report.frames && report.badFrames.length === report.frames)
    throw Error(
      `none of the ${report.frames} S240 frame(s) parsed with the ${BUILD} layout (${report.badFrames[0]}); nothing imported`,
    );
  const old =
    !replace && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')).items || [] : [];
  const merged = new Map(old.map((definition) => [definition.id, definition]));
  let added = 0,
    updated = 0;
  for (const item of items) {
    if (merged.has(item.id)) updated++;
    else added++;
    merged.set(item.id, item);
  }
  const all = [...merged.values()].sort((left, right) => left.id - right.id);
  writeFile(out, all, {
    build: report.build,
    capturedAt: json?.capturedAt || '',
    importedAt: new Date().toISOString(),
  });
  return {
    out,
    added,
    updated,
    total: all.length,
    report,
    withStats: all.filter((definition) => definition.kind === 2 && hasStats(definition)).length,
  };
}

function coverage() {
  const inv = require('../../src/gameplay/items/inventory.cjs');
  const publisher = require('../../src/catalog/publisher.cjs');
  const core = new Map(
    inv.coreDefinitions.map((coreDefinition) => [coreDefinition.id, coreDefinition]),
  );
  const gear = inv.itemDefinitions.filter(
    (itemDefinition) => itemDefinition.kind === 2 && itemDefinition.position >= 1,
  );
  const by = { captured: 0, publisher: 0, project: 0, none: 0 };
  for (const definition of gear) {
    if (!hasStats(definition)) by.none++;
    else if (captured.catalog.has(definition.id)) by.captured++;
    else if (publisher.present && hasStats(publisher.catalog.get(definition.id)))
      by.publisher++; // task-items.json
    else by.project++;
  }
  const base = gear.filter((definition) => definition.position <= 12 && definition.limitGrade >= 1);
  return {
    equipment: gear.length,
    withStats: gear.length - by.none,
    from: by,
    baseGear: base.length,
    baseGearWithStats: base.filter(hasStats).length,
    capturedRows: captured.catalog.size,
  };
}

function main(argv) {
  const first = args(argv),
    cmd = first._[0];
  const pick = { allKinds: !!first['all-kinds'], zeroOnly: !!first['zero-only'] };
  if (cmd === 'ids') {
    console.log(JSON.stringify(wantedIds(pick)));
    return 0;
  }
  if (cmd === 'bundle') {
    const ids = wantedIds(pick),
      text = bundle(ids);
    if (first.out) {
      fs.writeFileSync(first.out, text);
      console.error(`wrote ${first.out}: the browser helper with ${ids.length} id(s)`);
    } else process.stdout.write(text);
    return 0;
  }
  if (cmd === 'import') {
    if (!first._[1]) {
      console.error('usage: import <capture.json> [--replace] [--out <file>]');
      return 2;
    }
    const result = importCapture(first._[1], {
      replace: !!first.replace,
      out: first.out ? path.resolve(first.out) : captured.FILE,
    });
    const report = result.report;
    if (report.build && report.build !== BUILD)
      console.warn(
        `note: captured from client build ${report.build}; the layout check below decides whether it parsed`,
      );
    if (report.badFrames.length)
      console.warn(
        `${report.badFrames.length} frame(s) refused:\n  ` +
          report.badFrames.slice(0, 5).join('\n  '),
      );
    if (report.invalid.length)
      console.warn(
        `${report.invalid.length} row(s) failed validation: ${report.invalid.slice(0, 20).join(', ')}`,
      );
    if (report.mismatched.length)
      console.warn(
        `${report.mismatched.length} row(s) differ between the helper's parse and the raw frames (frames kept): ${report.mismatched.slice(0, 20).join(', ')}`,
      );
    console.log(
      `${path.relative(ROOT, result.out)}: ${result.total} definitions (${result.added} new, ${result.updated} updated), ${result.withStats} equipment rows with base stats. Restart the server to load them.`,
    );
    return 0;
  }
  if (cmd === 'report') {
    console.log(JSON.stringify(coverage(), null, 2));
    return 0;
  }
  console.error(
    'usage: import-item-defs.cjs ids|bundle|import|report  (see the header of this file)',
  );
  return 2;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { wantedIds, bundle, readCapture, importCapture, coverage, main };
