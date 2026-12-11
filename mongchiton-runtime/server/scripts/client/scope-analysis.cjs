// Lexical scope analysis for an acorn AST: which declaration every identifier refers to.
//
// analyze(ast) returns { bindings, unresolved } where each binding is
//   { name, kind, scope, declarations: [Identifier], references: [Identifier], reassigned }
// and `unresolved` maps a global name (window, Math, ...) to the identifiers that use it.
// `declarations` and `references` never share a node. The rename pass and the bundle splitter are
// built on it; verify-readable-client.cjs deliberately does not use it.
'use strict';

const isNode = (value) =>
  Boolean(value) && typeof value === 'object' && typeof value.type === 'string';

function childNodes(node) {
  const children = [];
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (Array.isArray(value)) children.push(...value.filter(isNode));
    else if (isNode(value)) children.push(value);
  }
  return children;
}

class Scope {
  constructor(kind, node, parent) {
    this.kind = kind; // 'module' | 'function' | 'block'
    this.node = node;
    this.parent = parent;
    this.bindings = new Map();
    this.children = [];
    this.through = new Set(); // bindings of outer scopes that are used here or below
    this.globals = new Set(); // unresolved names that are used here or below
    if (parent) parent.children.push(this);
  }

  declare(identifier, kind) {
    let binding = this.bindings.get(identifier.name);
    if (!binding) {
      binding = {
        name: identifier.name,
        kind,
        scope: this,
        declarations: [],
        references: [],
        reassigned: false,
      };
      this.bindings.set(identifier.name, binding);
    }
    binding.declarations.push(identifier);
    return binding;
  }

  functionScope() {
    let scope = this;
    while (scope.kind === 'block') scope = scope.parent;
    return scope;
  }
}

function patternIdentifiers(pattern, found = []) {
  if (!pattern) return found;
  switch (pattern.type) {
    case 'Identifier':
      found.push(pattern);
      break;
    case 'ObjectPattern':
      for (const property of pattern.properties) {
        patternIdentifiers(
          property.type === 'RestElement' ? property.argument : property.value,
          found,
        );
      }
      break;
    case 'ArrayPattern':
      for (const element of pattern.elements) patternIdentifiers(element, found);
      break;
    case 'RestElement':
      patternIdentifiers(pattern.argument, found);
      break;
    case 'AssignmentPattern':
      patternIdentifiers(pattern.left, found);
      break;
  }
  return found;
}

const isFunction = (node) =>
  node.type === 'FunctionDeclaration' ||
  node.type === 'FunctionExpression' ||
  node.type === 'ArrowFunctionExpression';

function analyze(ast) {
  const bindings = [];
  const pending = []; // [identifier, scope, isWrite]
  const root = new Scope('module', ast, null);
  const declare = (scope, identifier, kind) => {
    const known = scope.bindings.has(identifier.name);
    const binding = scope.declare(identifier, kind);
    if (!known) bindings.push(binding);
  };

  function declarePattern(pattern, scope, kind) {
    for (const identifier of patternIdentifiers(pattern)) declare(scope, identifier, kind);
  }

  // Default values and computed keys inside a pattern are ordinary expressions.
  function visitPatternExpressions(pattern, scope) {
    if (!pattern) return;
    if (pattern.type === 'AssignmentPattern') {
      visitPatternExpressions(pattern.left, scope);
      visit(pattern.right, scope);
    } else if (pattern.type === 'ObjectPattern') {
      for (const property of pattern.properties) {
        if (property.type === 'RestElement') visitPatternExpressions(property.argument, scope);
        else {
          if (property.computed) visit(property.key, scope);
          visitPatternExpressions(property.value, scope);
        }
      }
    } else if (pattern.type === 'ArrayPattern') {
      for (const element of pattern.elements) visitPatternExpressions(element, scope);
    } else if (pattern.type === 'RestElement') visitPatternExpressions(pattern.argument, scope);
  }

  // An assignment target: identifiers are writes, member expressions are ordinary expressions.
  function visitTarget(target, scope) {
    if (!target) return;
    switch (target.type) {
      case 'Identifier':
        pending.push([target, scope, true]);
        break;
      case 'ObjectPattern':
        for (const property of target.properties) {
          if (property.type === 'RestElement') visitTarget(property.argument, scope);
          else {
            if (property.computed) visit(property.key, scope);
            visitTarget(property.value, scope);
          }
        }
        break;
      case 'ArrayPattern':
        for (const element of target.elements) visitTarget(element, scope);
        break;
      case 'RestElement':
        visitTarget(target.argument, scope);
        break;
      case 'AssignmentPattern':
        visitTarget(target.left, scope);
        visit(target.right, scope);
        break;
      default:
        visit(target, scope);
    }
  }

  function hoistLexical(statements, scope) {
    for (const statement of statements) {
      const declaration =
        statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration'
          ? statement.declaration
          : statement;
      if (!declaration) continue;
      if (declaration.type === 'FunctionDeclaration' && declaration.id)
        declare(scope, declaration.id, 'function');
      if (declaration.type === 'ClassDeclaration' && declaration.id)
        declare(scope, declaration.id, 'class');
      if (declaration.type === 'VariableDeclaration' && declaration.kind !== 'var') {
        for (const declarator of declaration.declarations)
          declarePattern(declarator.id, scope, declaration.kind);
      }
      if (declaration.type === 'ImportDeclaration') {
        for (const specifier of declaration.specifiers) declare(scope, specifier.local, 'import');
      }
    }
  }

  function hoistVars(node, scope) {
    if (isFunction(node)) return;
    if (node.type === 'VariableDeclaration' && node.kind === 'var') {
      for (const declarator of node.declarations) declarePattern(declarator.id, scope, 'var');
    }
    for (const child of childNodes(node)) hoistVars(child, scope);
  }

  function visitFunction(node, outer) {
    let scope = outer;
    if (node.type === 'FunctionExpression' && node.id) {
      scope = new Scope('block', node, outer);
      declare(scope, node.id, 'function-name');
    }
    const inner = new Scope('function', node, scope);
    for (const parameter of node.params) declarePattern(parameter, inner, 'param');
    for (const parameter of node.params) visitPatternExpressions(parameter, inner);
    if (node.body.type === 'BlockStatement') {
      hoistVars(node.body, inner);
      hoistLexical(node.body.body, inner);
      for (const statement of node.body.body) visit(statement, inner);
    } else visit(node.body, inner);
  }

  function visitBlock(statements, node, outer) {
    const scope = new Scope('block', node, outer);
    hoistLexical(statements, scope);
    return scope;
  }

  function visit(node, scope) {
    if (!isNode(node)) return;
    if (isFunction(node)) return visitFunction(node, scope);
    switch (node.type) {
      case 'Identifier':
        pending.push([node, scope, false]);
        return;
      case 'MemberExpression':
        visit(node.object, scope);
        if (node.computed) visit(node.property, scope);
        return;
      case 'Property':
      case 'MethodDefinition':
        if (node.computed) visit(node.key, scope);
        visit(node.value, scope);
        return;
      case 'PropertyDefinition':
        if (node.computed) visit(node.key, scope);
        visit(node.value, scope);
        return;
      case 'LabeledStatement':
        visit(node.body, scope);
        return;
      case 'BreakStatement':
      case 'ContinueStatement':
      case 'MetaProperty':
      case 'ImportDeclaration':
        return;
      case 'ExportNamedDeclaration':
        if (node.declaration) visit(node.declaration, scope);
        else if (!node.source)
          for (const specifier of node.specifiers) pending.push([specifier.local, scope, false]);
        return;
      case 'ExportAllDeclaration':
        return;
      case 'ClassDeclaration':
      case 'ClassExpression': {
        visit(node.superClass, scope);
        let inner = scope;
        if (node.type === 'ClassExpression' && node.id) {
          inner = new Scope('block', node, scope);
          declare(inner, node.id, 'class-name');
        }
        for (const member of node.body.body) visit(member, inner);
        return;
      }
      case 'VariableDeclaration':
        for (const declarator of node.declarations) {
          visitPatternExpressions(declarator.id, scope);
          visit(declarator.init, scope);
        }
        return;
      case 'AssignmentExpression':
        visitTarget(node.left, scope);
        visit(node.right, scope);
        return;
      case 'UpdateExpression':
        visitTarget(node.argument, scope);
        return;
      case 'BlockStatement':
      case 'StaticBlock': {
        const inner = visitBlock(node.body, node, scope);
        for (const statement of node.body) visit(statement, inner);
        return;
      }
      case 'SwitchStatement': {
        visit(node.discriminant, scope);
        const inner = visitBlock(
          node.cases.flatMap((branch) => branch.consequent),
          node,
          scope,
        );
        for (const branch of node.cases) {
          visit(branch.test, inner);
          for (const statement of branch.consequent) visit(statement, inner);
        }
        return;
      }
      case 'ForStatement': {
        const inner = new Scope('block', node, scope);
        if (node.init) hoistLexical([node.init], inner);
        for (const part of [node.init, node.test, node.update, node.body]) visit(part, inner);
        return;
      }
      case 'ForInStatement':
      case 'ForOfStatement': {
        const inner = new Scope('block', node, scope);
        if (node.left.type === 'VariableDeclaration') {
          hoistLexical([node.left], inner);
          visit(node.left, inner);
        } else visitTarget(node.left, inner);
        visit(node.right, inner);
        visit(node.body, inner);
        return;
      }
      case 'CatchClause': {
        const inner = new Scope('block', node, scope);
        declarePattern(node.param, inner, 'catch');
        visitPatternExpressions(node.param, inner);
        visit(node.body, inner);
        return;
      }
      default:
        for (const child of childNodes(node)) visit(child, scope);
    }
  }

  hoistVars(ast, root);
  hoistLexical(ast.body, root);
  for (const statement of ast.body) visit(statement, root);

  const unresolved = new Map();
  for (const [identifier, from, isWrite] of pending) {
    let scope = from;
    while (scope && !scope.bindings.has(identifier.name)) scope = scope.parent;
    if (!scope) {
      if (!unresolved.has(identifier.name)) unresolved.set(identifier.name, []);
      unresolved.get(identifier.name).push(identifier);
      for (let user = from; user; user = user.parent) user.globals.add(identifier.name);
      continue;
    }
    const binding = scope.bindings.get(identifier.name);
    if (isWrite) binding.reassigned = true;
    binding.references.push(identifier);
    for (let user = from; user !== scope; user = user.parent) user.through.add(binding);
  }
  // `export { local }` of the same node twice, or an ImportSpecifier whose imported and local are one
  // node, must not be edited twice.
  for (const binding of bindings)
    binding.references = binding.references.filter((node) => !binding.declarations.includes(node));
  return { root, bindings, unresolved };
}

module.exports = { analyze, childNodes, isNode, patternIdentifiers };
