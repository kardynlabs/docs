import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';
function walk(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name.startsWith('.') ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]); }
test('every public SDK declaration and member has a searchable API heading', () => {
  const source = ts.createSourceFile('sdk.ts', readFileSync('vendor/v0.12.0/kardyn.d.ts', 'utf8'), ts.ScriptTarget.Latest, true);
  for (const node of source.statements) {
    if (!ts.isInterfaceDeclaration(node) && !ts.isTypeAliasDeclaration(node)) continue;
    const page = readFileSync(`site/v0.12.0/api/${node.name.text}.md`, 'utf8');
    assert.ok(page.includes(`# ${node.name.text}`));
    if (ts.isInterfaceDeclaration(node)) for (const m of node.members) assert.ok(page.includes(`## ${m.name.getText(source)}`), m.getText(source));
  }
});
test('Markdown links and included source files resolve locally', () => {
  for (const path of walk('site').filter(p => p.endsWith('.md'))) {
    const md = readFileSync(path, 'utf8');
    const links = [...md.matchAll(/\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)].map(m => m[1]);
    const includes = [...md.matchAll(/^<<<\s+(\S+?)(?:\{.*\})?$/gm)].map(m => m[1]);
    for (const href of [...links, ...includes]) {
      if (/^(https?:|mailto:|#)/.test(href)) continue;
      const pathname = href.split('#')[0];
      const target = pathname.startsWith('/') ? resolve('site', pathname.slice(1)) : resolve(dirname(path), pathname);
      assert.ok([target, `${target}.md`, `${target}/index.md`, resolve('site/public', pathname.replace(/^\.\.\//g, '').replace(/^\//,''))].some(existsSync), `${path}: ${href}`);
    }
  }
});
test('example SDKs exactly match the pinned SDK', () => {
  const sdk = readFileSync('vendor/v0.12.0/kardyn.d.ts', 'utf8');
  for (const dir of ['first-2d', 'first-3d', 'systems']) assert.equal(readFileSync(`examples/${dir}/sdk/kardyn.d.ts`, 'utf8'), sdk);
  assert.equal(readFileSync('site/public/sdk/kardyn.d.ts', 'utf8'), sdk);
  assert.equal(readFileSync('site/public/sdk/LICENSE.txt', 'utf8'), readFileSync('vendor/v0.12.0/LICENSE', 'utf8'));
});
