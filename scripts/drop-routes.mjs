// Parse the same static registry used by Vue, without importing tools or running the application.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function parse(path) {
  const file = ts.createSourceFile(path, readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'), ts.ScriptTarget.Latest);
  assert(!file.parseDiagnostics.length, `Cannot read route declarations: ${path}`);
  return file;
}

function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, child => walk(child, visit));
}

function field(node, name) {
  const property = node.properties.find(item => item.name?.text === name);
  if (property) {
    assert(ts.isPropertyAssignment(property), `Expected literal field: ${name}`);
    return property.initializer;
  }
}

function literal(node, context) {
  assert(node && ts.isStringLiteralLike(node), `Expected a static route string in ${context}`);
  return node.text;
}

const tools = [];
const aliases = Object.create(null);
const pages = [];
const registry = parse('src/tools/index.ts');
const imported = new Set();
const registered = new Set();
for (const statement of registry.statements) {
  if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) {
    continue;
  }
  const bindings = statement.importClause?.namedBindings;
  const binding = bindings && ts.isNamedImports(bindings)
    ? bindings.elements.find(x => !x.isTypeOnly && (x.propertyName ?? x.name).text === 'tool')
    : undefined;
  if (!binding) {
    continue;
  }
  assert(!imported.has(binding.name.text), `Duplicate tool import: ${binding.name.text}`);
  imported.add(binding.name.text);
  const source = literal(statement.moduleSpecifier, 'tool import');
  assert(/^\.\/[a-z0-9-]+$/.test(source), `Unsupported tool import: ${source}`);
  const file = parse(`src/tools/${source.slice(2)}/index.ts`);
  let descriptor;
  walk(file, (node) => {
    if (ts.isVariableDeclaration(node) && node.name.text === 'tool') {
      assert(!descriptor && node.initializer, `Invalid descriptor: ${source}`);
      descriptor = ts.isCallExpression(node.initializer) ? node.initializer.arguments[0] : node.initializer;
    }
  });
  assert(descriptor && ts.isObjectLiteralExpression(descriptor), `Cannot identify tool: ${source}`);
  const path = literal(field(descriptor, 'path'), source);
  tools.push(path);
  const redirects = field(descriptor, 'redirectFrom');
  if (redirects) {
    assert(ts.isArrayLiteralExpression(redirects), `Expected static redirects: ${path}`);
    for (const entry of redirects.elements) {
      const alias = literal(entry, path);
      assert(!(alias in aliases), `Duplicate alias: ${alias}`);
      aliases[alias] = path;
    }
  }
}

// An import left behind after removing a category entry is not a live tool.
walk(registry, (node) => {
  if (!ts.isVariableDeclaration(node) || node.name.text !== 'toolsByCategory') {
    return;
  }
  assert(ts.isArrayLiteralExpression(node.initializer), 'Expected a static tool registry');
  for (const category of node.initializer.elements) {
    assert(ts.isObjectLiteralExpression(category), 'Expected static categories');
    const components = field(category, 'components');
    assert(components && ts.isArrayLiteralExpression(components), 'Expected static components');
    for (const component of components.elements) {
      assert(ts.isIdentifier(component), 'Expected a tool identifier');
      assert(!registered.has(component.text), `Duplicate tool registration: ${component.text}`);
      registered.add(component.text);
    }
  }
});
assert.deepEqual(registered, imported, 'Imported tools and registered components differ');

walk(parse('src/router.ts'), (node) => {
  if (ts.isObjectLiteralExpression(node)) {
    const path = node.properties.find(p => ts.isPropertyAssignment(p) && p.name.text === 'path')?.initializer;
    if (path && ts.isStringLiteralLike(path) && path.text !== '/:pathMatch(.*)*') {
      pages.push(path.text);
    }
  }
});
console.log(JSON.stringify({ tools, aliases, pages }));
