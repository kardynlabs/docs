import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';
import { documentedVersions, versions, exampleNames, latest } from './versions.mjs';
function walk(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name.startsWith('.') ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]); }
test('every public SDK declaration and member has a searchable API heading', () => {
  for (const { version } of documentedVersions) {
    const source = ts.createSourceFile('sdk.ts', readFileSync(`vendor/${version}/kardyn.d.ts`, 'utf8'), ts.ScriptTarget.Latest, true);
    for (const node of source.statements) {
      if (!ts.isInterfaceDeclaration(node) && !ts.isTypeAliasDeclaration(node)) continue;
      const page = readFileSync(`site/${version}/api/${node.name.text}.md`, 'utf8');
      assert.ok(page.includes(`# ${node.name.text}`));
      if (ts.isInterfaceDeclaration(node)) for (const m of node.members) assert.ok(page.includes(`## ${m.name.getText(source)}`), m.getText(source));
    }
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
  for (const { version, examples, sdkPath, extraExamples = [] } of documentedVersions) {
    const sdk = readFileSync(`vendor/${version}/kardyn.d.ts`, 'utf8');
    for (const dir of [...exampleNames, ...extraExamples]) assert.equal(readFileSync(`${examples}/${dir}/sdk/kardyn.d.ts`, 'utf8'), sdk);
    assert.equal(readFileSync(`site/public${sdkPath}/kardyn.d.ts`, 'utf8'), sdk);
    assert.equal(readFileSync(`site/public${sdkPath}/LICENSE.txt`, 'utf8'), readFileSync(`vendor/${version}/LICENSE`, 'utf8'));
  }
});

test('Relay Garden workflow follows publication status and links to the versioned guides', () => {
  const route = '/guide/workflow-preview';
  const preview = readFileSync(`site${route}.md`, 'utf8');
  const released = JSON.parse(readFileSync('vendor/v0.19.0/provenance.json', 'utf8')).status === 'released';
  assert.equal(versions.some(v => v.version === 'v0.19.0'), released);
  for (const slug of ['upgrade', 'top-down-2d']) assert.ok(preview.includes(`](/v0.19.0/guides/${slug})`));
  for (const page of ['site/index.md', 'site/versions.md']) {
    assert.equal(readFileSync(page, 'utf8').includes(`](${route})`), !released, page);
  }
  if (released) {
    assert.doesNotMatch(preview, /in development|unreleased|preview/i);
    return;
  }
  assert.match(preview, /\*\*In development for v0\.19\.0\*\*/);
  assert.doesNotMatch(preview, /https?:\/\/[^\s)]*v0\.19\.0|KARDYN_VERSION=v0\.19\.0/);
  assert.match(preview, /--replay relay-garden\/replay\.json/);
  assert.match(preview, /Score: 2/);
});

test('v0.20.0 preview follows publication status and links to the versioned guides', () => {
  const route = '/guide/v020-preview';
  const preview = readFileSync(`site${route}.md`, 'utf8');
  const released = JSON.parse(readFileSync('vendor/v0.20.0/provenance.json', 'utf8')).status === 'released';
  assert.equal(versions.some(v => v.version === 'v0.20.0'), released);
  for (const slug of ['upgrade', 'signal-drift', 'browser']) assert.ok(preview.includes(`](/v0.20.0/guides/${slug})`));
  for (const page of ['site/index.md', 'site/versions.md']) {
    assert.equal(readFileSync(page, 'utf8').includes(`](${route})`), !released, page);
  }
  if (released) {
    assert.doesNotMatch(preview, /in development|unreleased|preview/i);
    return;
  }
  assert.match(preview, /^# [^\n]+\n\n\*\*In development for v0\.20\.0\*\*/);
  assert.doesNotMatch(preview, /(?:https?:\/\/|\/releases\/download\/)[^\s)]*v0\.20\.0|KARDYN_VERSION=v0\.20\.0/i);
});

test('v0.21.0 preview follows publication status and links to the versioned guides', () => {
  const route = '/guide/v021-preview';
  const preview = readFileSync(`site${route}.md`, 'utf8');
  const released = JSON.parse(readFileSync('vendor/v0.21.0/provenance.json', 'utf8')).status === 'released';
  assert.equal(latest, released ? 'v0.21.0' : 'v0.20.0');
  assert.equal(versions.some(v => v.version === 'v0.21.0'), released);
  for (const page of ['site/index.md', 'site/versions.md']) {
    assert.equal(readFileSync(page, 'utf8').includes(`](${route})`), !released, page);
  }
  if (released) {
    for (const slug of ['upgrade', 'relay-arena', 'browser', 'audio-streaming', 'input-profiles']) {
      assert.ok(preview.includes(`](/v0.21.0/guides/${slug})`), slug);
    }
    assert.doesNotMatch(preview, /in development|unreleased|preview/i);
    return;
  }
  assert.match(preview, /^# [^\n]+\n\n\*\*In development for v0\.21\.0\*\*/);
  assert.doesNotMatch(preview, /(?:https?:\/\/|\/releases\/download\/)[^\s)]*v0\.21\.0|KARDYN_VERSION=v0\.21\.0/i);
  assert.ok(preview.includes('](/v0.20.0/guides/installation)'));
  for (const marker of ['crates/kardyn-render/src/gamepad/macos.rs', 'web/audio_stream.mjs', '206 Partial Content', 'examples/relay-arena/', '--players 4', '?ws=']) {
    assert.ok(preview.includes(marker), `v021-preview missing ${marker}`);
  }
  assert.ok(readFileSync('site/.vitepress/config.mts', 'utf8').includes(`'${route}'`));
});
