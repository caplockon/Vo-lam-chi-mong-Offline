// Verifies client-readable/ against the mirrored, obfuscated client. See docs/CLIENT-CHUNKS.md.
//
//   node server/scripts/client/verify-readable-client.cjs [--only <rel> ...] [--json <report.json>]
//   npm run client:verify
//
// Written separately from deobfuscate-client.cjs on purpose, so a bug in the generator cannot hide on
// both sides of the comparison:
//   - Strings are decoded by this file's own base64 reader (swap case, base64, strict UTF-8), straight
//     from the table array literal. Nothing is run in node:vm, and the decoder is checked to be the
//     plain base64 variant (the alphabet, decodeURIComponent, second argument unused) before it is
//     trusted.
//   - The expected tree is the original AST with every decoder call replaced by its decoded literal and
//     the decoder + table removed. The readable module is put back together from its parts, and must be
//     the same tree, normalising only what the generator may change in writing (`o["x"]` vs `o.x`, quoted
//     vs bare keys, number and string spelling, positions) and the names of bindings.
//   - Names are checked by scope, not by spelling: both trees are walked together, every identifier is
//     resolved in its own tree, and the two must resolve to the same declaration. Globals, properties,
//     labels and exported names must be spelled the same.
//   - Parts must load in order (each imports the one before it first, and the first imports everything
//     the original did, in the same order), import exactly what they use from where it is declared, and
//     never assign to an import.
//   - Every address (imports, `import("./x")`, `new URL("./x", import.meta.url)`) must lead to the same
//     file as before, through the paths in manifest.json. No decoder, table or alphabet may remain, and
//     the manifest's hashes must match the files on disk (catches a re-mirrored chunk or a hand edit).
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');

const RUNTIME = path.resolve(__dirname, '../../..');
const BUILD = '7c1bebf98598';
const SRC = path.join(RUNTIME, 'client/cdn-mct.tepaylink.vn/h5/v', BUILD, 'src');
const OUT = path.join(RUNTIME, 'client-readable/v', BUILD, 'src');
const MANIFEST = path.join(RUNTIME, 'client-readable/manifest.json');
const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
const { norm, plain, asStatements, sameTree } = require('./verify/same-tree.cjs');

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

const parse = (src) => require('acorn').parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
const {
  children,
  contains,
  lexical,
  hoistedVars,
  visitScoped,
  isRef,
} = require('./verify/scopes.cjs');

// The table entry -> text, independently of the client's own decoder: the obfuscator's base64 uses a
// lowercase-first alphabet, which is standard base64 with the letter case swapped.
function decodeEntry(entry) {
  if (!/^[A-Za-z0-9+/]*=*$/.test(entry))
    throw Error('not a base64 table entry: ' + JSON.stringify(entry).slice(0, 40));
  const b64 = entry.replace(/[A-Za-z]/g, (current) =>
    current === current.toLowerCase() ? current.toUpperCase() : current.toLowerCase(),
  );
  return utf8.decode(Buffer.from(b64, 'base64'));
}

// { name: { table: [strings], offset, provider, decl, provDecl } } for each string decoder of a module.
function decodersOf(ast) {
  const tables = new Map();
  for (const decl of ast.body) {
    if (decl.type !== 'FunctionDeclaration' || decl.params.length) continue;
    const first = decl.body.body[0];
    const arr =
      first?.type === 'VariableDeclaration' && first.declarations.length === 1
        ? first.declarations[0].init
        : null;
    if (
      arr?.type === 'ArrayExpression' &&
      arr.elements.length &&
      arr.elements.every(
        (element) => element?.type === 'Literal' && typeof element.value === 'string',
      )
    )
      tables.set(decl.id.name, { decl: decl, table: arr.elements.map((element) => element.value) });
  }
  const out = {};
  for (const decl of ast.body) {
    if (
      decl.type !== 'FunctionDeclaration' ||
      decl.params.length !== 2 ||
      decl.params.some((param) => param.type !== 'Identifier')
    )
      continue;
    const [idx, key] = decl.params.map((param) => param.name);
    const expression = decl.body.body[0]?.expression;
    if (!(
      expression?.type === 'AssignmentExpression' &&
      expression.left.name === idx &&
      expression.right.type === 'BinaryExpression' &&
      expression.right.operator === '-' &&
      expression.right.left.name === idx &&
      typeof expression.right.right.value === 'number'
    ))
      continue;
    let provider = null;
    contains(decl.body, (count) => {
      if (
        count.type === 'CallExpression' &&
        count.callee.type === 'Identifier' &&
        !count.arguments.length &&
        tables.has(count.callee.name)
      )
        provider = count.callee.name;
      return false;
    });
    if (!provider) continue;
    // Only the plain base64 variant is understood here; anything else must fail loudly.
    const plain =
      contains(decl.body, (count) => count.type === 'Literal' && count.value === ALPHABET) &&
      contains(
        decl.body,
        (count) => count.type === 'Identifier' && count.name === 'decodeURIComponent',
      ) &&
      !contains(decl.body, (count) => count.type === 'Identifier' && count.name === key);
    if (!plain) throw Error(`decoder ${decl.id.name} is not the plain base64 variant`);
    out[decl.id.name] = {
      offset: expression.right.right.value,
      provider,
      decl: decl,
      provDecl: tables.get(provider).decl,
      table: tables.get(provider).table,
    };
  }
  return out;
}

// The original module as the readable one must look: decoder calls -> literals, decoder + table gone.
function expectedTree(src, errors) {
  const ast = parse(src);
  const decs = decodersOf(ast);
  const names = Object.keys(decs);
  const own = new Set(names.flatMap((name) => [decs[name].decl, decs[name].provDecl]));
  let strings = 0;
  const refs = new Map(
    names.flatMap((name) => [
      [name, 0],
      [decs[name].provider, 0],
    ]),
  );
  const replace = [];
  // The decoder and table declarations themselves are not visited: what they reference is their own.
  const visit = (count, parent, bound) => {
    if (
      count.type === 'CallExpression' &&
      count.callee.type === 'Identifier' &&
      decs[count.callee.name] &&
      !bound(count.callee.name)
    ) {
      const dec = decs[count.callee.name];
      const first = count.arguments;
      if (first.length === 1 && first[0].type === 'Literal' && typeof first[0].value === 'number') {
        const entry = dec.table[first[0].value - dec.offset];
        if (entry === undefined)
          errors.push(`${count.callee.name}(${first[0].value}) is outside its table`);
        else replace.push([count, decodeEntry(entry)]);
        count._replaced = true;
      } else errors.push(`decoder ${count.callee.name} used with a non-literal at ${count.start}`);
    }
    if (
      count.type === 'Identifier' &&
      refs.has(count.name) &&
      !bound(count.name) &&
      isRef(count, parent) &&
      !(parent?.type === 'CallExpression' && parent.callee === count && parent._replaced)
    )
      refs.set(count.name, refs.get(count.name) + 1);
  };
  for (const st of ast.body) if (!own.has(st)) visitScoped(st, visit);
  for (const [count, text] of replace) {
    for (const key of Object.keys(count)) delete count[key];
    Object.assign(count, { type: 'Literal', value: text });
    strings++;
  }
  for (const name of names) {
    for (const [ref, decl] of [
      [name, decs[name].decl],
      [decs[name].provider, decs[name].provDecl],
    ]) {
      if (refs.get(ref) > 0)
        errors.push(`${ref} is still referenced ${refs.get(ref)} time(s) after inlining`);
      else ast.body = ast.body.filter((x) => x !== decl);
    }
  }
  return { ast, decoders: names, strings };
}

// --- addresses ----------------------------------------------------------------------------------------
const posix = path.posix;
// Replaces every module-relative address in the tree by the file it leads to.
function resolveAddresses(ast, from, translate) {
  const set = (literal) => {
    literal.value = 'file:' + translate(posix.join(posix.dirname(from), literal.value));
  };
  contains(ast, (n) => {
    if (
      n.type === 'NewExpression' &&
      n.callee.name === 'URL' &&
      n.arguments[1]?.type === 'MemberExpression' &&
      n.arguments[1].object.type === 'MetaProperty'
    )
      set(n.arguments[0]);
    if (/^(Import|Export)/.test(n.type) && n.source?.type === 'Literal') set(n.source);
    return false;
  });
  return ast;
}

// --- putting a module back together ---------------------------------------------------------------------
const isModuleStatement = (s) => /^(Import|Export)/.test(s.type);
// `var a = 1, b = 2;` -> `var a = 1; var b = 2;`
const separate = (body) =>
  body.flatMap((s) =>
    s.type === 'VariableDeclaration'
      ? s.declarations.map((d) => ({ ...s, declarations: [d] }))
      : [s],
  );

function topLevelNames(statements) {
  const names = new Set();
  for (const s of statements) {
    if (!/Function/.test(s.type)) hoistedVars(s, names);
    lexical([s], names);
  }
  return [...names];
}

// { imports: Map local -> 'file#name', order: [file], exports: Map name -> local, body }
function describeModule(ast) {
  const module = {
    imports: new Map(),
    order: [],
    exports: new Map(),
    body: separate(plain(ast.body.filter((s) => !isModuleStatement(s))).flatMap(asStatements)),
    reexports: [],
  };
  for (const s of ast.body) {
    if (s.type === 'ImportDeclaration') {
      if (!module.order.includes(s.source.value)) module.order.push(s.source.value);
      for (const x of s.specifiers) {
        if (x.type !== 'ImportSpecifier') throw Error('unexpected ' + x.type);
        module.imports.set(
          x.local.name,
          `${s.source.value}#${x.imported.name ?? x.imported.value}`,
        );
      }
    } else if (s.type === 'ExportNamedDeclaration' && !s.declaration) {
      for (const x of s.specifiers) {
        if (s.source) module.reexports.push([x.exported.name, s.source.value, x.local.name]);
        else module.exports.set(x.exported.name, x.local.name);
      }
    } else if (isModuleStatement(s)) throw Error('unexpected ' + s.type);
  }
  return module;
}

// Names a tree assigns to, and module-level names it uses at all.
function moduleLevelUse(statements) {
  const used = new Set(),
    assigned = new Set();
  const targets = (n) =>
    n.type === 'Identifier'
      ? [n]
      : n.type === 'MemberExpression'
        ? []
        : children(n).flatMap(targets);
  for (const st of statements) {
    const written = new Set();
    contains(st, (n) => {
      if (n.type === 'AssignmentExpression') targets(n.left).forEach((x) => written.add(x));
      if (n.type === 'UpdateExpression') targets(n.argument).forEach((x) => written.add(x));
      if (
        (n.type === 'ForInStatement' || n.type === 'ForOfStatement') &&
        n.left.type !== 'VariableDeclaration'
      )
        targets(n.left).forEach((x) => written.add(x));
      return false;
    });
    visitScoped(st, (n, parent, bound) => {
      if (n.type !== 'Identifier' || !isRef(n, parent) || bound(n.name)) return;
      used.add(n.name);
      if (written.has(n)) assigned.add(n.name);
    });
  }
  return { used, assigned };
}

// Joins the parts of a module (the module's own file last) into one description, checking on the way
// that they load in order and take each name from where it is declared.
function joinParts(files, errors) {
  const modules = files.map((file) => ({
    path: file.path,
    ...describeModule(resolveAddresses(parse(file.text), file.path, (target) => target)),
  }));
  if (modules.length === 1) return modules[0];
  const facade = modules.pop();
  const address = (module) => 'file:' + module.path;
  if (facade.body.length || facade.exports.size || facade.imports.size)
    errors.push(facade.path + ': more than a list of re-exports');
  if (facade.order[0] !== address(modules.at(-1)))
    errors.push(facade.path + ': does not load the last part first');
  const byAddress = new Map(modules.map((module) => [address(module), module]));
  const owner = new Map(
    modules.flatMap((module) => topLevelNames(module.body).map((name) => [name, module])),
  );
  if (owner.size !== modules.reduce((sum, module) => sum + topLevelNames(module.body).length, 0))
    errors.push(facade.path + ': two parts declare the same name');
  const joined = {
    imports: new Map(),
    order: modules[0].order.filter((file) => !byAddress.has(file)),
    exports: new Map(),
    reexports: [],
    body: modules.flatMap((module) => module.body),
  };
  modules.forEach((module, index) => {
    const say = (text) => errors.push(`${module.path}: ${text}`);
    if (index && module.order[0] !== address(modules[index - 1]))
      say('does not load the previous part first');
    if (!index && module.order.slice(0, joined.order.length).some((file) => byAddress.has(file)))
      say('loads a later part before the imports');
    for (const file of module.order)
      if (!byAddress.has(file) && !joined.order.includes(file))
        say(`imports ${file}, which the first part does not`);
    const own = new Set(topLevelNames(module.body));
    for (const [local, source] of module.imports) {
      const [file, name] = source.split('#');
      const part = byAddress.get(file);
      if (own.has(local)) say(`${local} is both declared and imported`);
      if (part) {
        if (name !== local || owner.get(local) !== part || part.exports.get(name) !== name)
          say(`${local} is not declared in ${file}`);
      } else if (joined.imports.has(local) && joined.imports.get(local) !== source)
        say(`${local} is imported from two places`);
      else if (owner.has(local)) say(`${local} is also a name of another part`);
      else joined.imports.set(local, source);
    }
    const { used, assigned } = moduleLevelUse(module.body);
    for (const name of used)
      if (owner.has(name) && !own.has(name) && !module.imports.has(name))
        say(`${name} is used but not imported`);
    for (const name of assigned) if (module.imports.has(name)) say(`assigns to the import ${name}`);
    module.used = used;
  });
  for (const module of modules)
    for (const name of module.used)
      if (joined.imports.has(name) && !module.imports.has(name))
        errors.push(`${module.path}: ${name} is used but not imported`);
  for (const [exported, file, name] of facade.reexports) {
    if (byAddress.get(file)?.exports.get(name) !== name || owner.get(name) !== byAddress.get(file))
      errors.push(`${facade.path}: ${exported} is not declared in ${file}`);
    joined.exports.set(exported, name);
  }
  return joined;
}

// Pairs the module-level names of both sides: declarations by order, imports by what they import.
function pairNames(original, readable, errors) {
  const from = topLevelNames(original.body),
    to = topLevelNames(readable.body);
  if (from.length !== to.length) errors.push(`${from.length} module-level names != ${to.length}`);
  const names = new Map(from.map((name, index) => [name, to[index]]));
  const local = new Map([...readable.imports].map(([name, source]) => [source, name]));
  for (const [name, source] of original.imports) {
    if (local.has(source)) names.set(name, local.get(source));
    else names.set(name, `<${name} is not imported>`); // only an error if it is used: sameTree will say so
  }
  for (const source of local.keys())
    if (![...original.imports.values()].includes(source))
      errors.push('imports something new: ' + source);
  return names;
}

// Compares one original file with its readable form. `files` is [{ path, text }], the module's own file
// last; `locate` maps an original path to its readable one. Returns { errors, strings, decoders }.
function verifyFile(
  origSrc,
  files,
  { original = files.at(-1).path, locate = (file) => file } = {},
) {
  const errors = [];
  let expected;
  try {
    expected = expectedTree(origSrc, errors);
  } catch (error) {
    return { errors: ['original: ' + error.message], strings: 0, decoders: [] };
  }
  const result = { errors, strings: expected.strings, decoders: expected.decoders };
  let before, after;
  try {
    for (const file of files)
      if (contains(parse(file.text), (n) => n.type === 'Literal' && n.value === ALPHABET))
        errors.push('a decoder alphabet is left');
    after = joinParts(files, errors);
  } catch (error) {
    errors.push('readable does not parse: ' + error.message);
    return result;
  }
  before = describeModule(resolveAddresses(expected.ast, original, locate));
  if (before.order.join() !== after.order.join())
    errors.push('the imports differ or load in another order');
  const names = pairNames(before, after, errors);
  const exported = (module, translate) =>
    [...module.exports]
      .map(([name, local]) => `${name}=${translate(local)}`)
      .sort()
      .join();
  if (exported(before, (name) => names.get(name)) !== exported(after, (name) => name))
    errors.push('the exports differ');
  const difference = sameTree(norm(before.body), norm(after.body), names);
  if (difference) errors.push('AST differs at ' + difference);
  return result;
}

function listJs(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  (function reader(definition) {
    for (const entry of fs.readdirSync(definition, { withFileTypes: true })) {
      const joined = path.join(definition, entry.name);
      if (entry.isDirectory()) reader(joined);
      else if (entry.name.endsWith('.js'))
        out.push(path.relative(dir, joined).split(path.sep).join('/'));
    }
  })(dir);
  return out.sort();
}
const sha1 = (state) => crypto.createHash('sha1').update(state).digest('hex');

const readManifest = (manifest) =>
  fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : { files: {} };

// Cheap whole-tree checks: every original file is accounted for, and the hashes match both trees.
function checkManifest({ src = SRC, out = OUT, manifest = MANIFEST } = {}) {
  const errors = [];
  const originals = listJs(src),
    present = new Set(listJs(out));
  const { files } = readManifest(manifest);
  const generated = new Set();
  const hash = (file) => sha1(fs.readFileSync(file, 'utf8'));
  for (const original of originals) {
    const entry = files[original];
    if (!entry) {
      errors.push(original + ': not in manifest.json (run npm run client:readable)');
      continue;
    }
    if (hash(path.join(src, original)) !== entry.src)
      errors.push(original + ': the mirror changed since generation (run npm run client:readable)');
    for (const [file, expected] of Object.entries(entry.out)) {
      if (generated.has(file)) errors.push(file + ': generated twice');
      generated.add(file);
      if (!present.has(file))
        errors.push('missing from client-readable (run npm run client:readable): ' + file);
      else if (hash(path.join(out, file)) !== expected)
        errors.push(file + ': edited by hand (regenerate with npm run client:readable)');
    }
  }
  for (const original of Object.keys(files))
    if (!originals.includes(original))
      errors.push(original + ': no longer in the mirror (run npm run client:readable)');
  for (const file of present)
    if (!generated.has(file)) errors.push('not generated (run npm run client:readable): ' + file);
  return { files: originals.length, errors };
}

function verifyTree({ src = SRC, out = OUT, manifest = MANIFEST, only } = {}) {
  const report = {
    files: 0,
    ok: 0,
    strings: 0,
    decoders: 0,
    failures: [],
    tree: checkManifest({ src, out, manifest }).errors,
  };
  const { files } = readManifest(manifest);
  const locate = (original) => files[original]?.path ?? original;
  for (const original of only || listJs(src)) {
    report.files++;
    const paths = Object.keys(files[original]?.out ?? {});
    if (!paths.length || paths.some((file) => !fs.existsSync(path.join(out, file)))) {
      report.failures.push(original + ': missing');
      continue;
    }
    const parts = paths.map((file) => ({
      path: file,
      text: fs.readFileSync(path.join(out, file), 'utf8'),
    }));
    const result = verifyFile(fs.readFileSync(path.join(src, original), 'utf8'), parts, {
      original,
      locate,
    });
    report.strings += result.strings;
    report.decoders += result.decoders.length;
    if (result.errors.length) report.failures.push(original + ': ' + result.errors.join('; '));
    else report.ok++;
  }
  return report;
}

module.exports = {
  decodeEntry,
  decodersOf,
  expectedTree,
  verifyFile,
  verifyTree,
  checkManifest,
  listJs,
  SRC,
  OUT,
  MANIFEST,
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const only = [];
  let json = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--only') only.push(args[++i]);
    else if (args[i] === '--json') json = args[++i];
  }
  const report = verifyTree({ only: only.length ? only : undefined });
  if (json) fs.writeFileSync(json, JSON.stringify(report, null, 1));
  console.log(JSON.stringify({ ...report, failures: report.failures.slice(0, 30) }, null, 1));
  process.exit(report.failures.length || report.tree.length ? 1 : 0);
}
