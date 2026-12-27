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

test('the 1.0 roadmap documents the development CLI while release links stay on v0.23.0', () => {
  const route = '/guide/road-to-1-0';
  const guide = readFileSync(`site${route}.md`, 'utf8');
  assert.equal(latest, 'v0.23.0');
  assert.ok(!documentedVersions.some(({ version }) => version === 'v0.24.0'));
  assert.match(guide, /\*\*In development for v0\.24\.0\.\*\*/);
  assert.ok(guide.includes('](/v0.23.0/guides/installation)'));
  assert.doesNotMatch(guide, /KARDYN_VERSION=v0\.24\.0|\/releases\/(?:tag|download)\/v0\.24\.0/);
  assert.deepEqual(guide.match(/^\.\/target\/debug\/kardyn .*$/gm), [
    './target/debug/kardyn upgrade ./my-game',
    './target/debug/kardyn upgrade ./my-game --apply',
    './target/debug/kardyn validate ./my-game --target desktop',
    './target/debug/kardyn validate ./my-game --target web',
  ]);
  for (const page of ['site/index.md', 'site/versions.md']) {
    assert.ok(readFileSync(page, 'utf8').includes(`](${route})`), page);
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

test('Signal Drift in a few seconds guide follows v0.22.0 publication status', () => {
  const route = '/guide/make-signal-drift';
  const guide = readFileSync(`site${route}.md`, 'utf8');
  const released = JSON.parse(readFileSync('vendor/v0.22.0/provenance.json', 'utf8')).status === 'released';
  if (!released) assert.equal(latest, 'v0.21.0');
  assert.equal(versions.some(v => v.version === 'v0.22.0'), released);
  const headings = [
    '## 1. Install Kardyn',
    '## 2. Create your project',
    '## 3. Play it locally',
    '## 4. Make it yours',
    '## 5. Verify deterministically',
    '## 6. Export and publish to the web',
  ];
  const markers = [
    'kardyn init my-game --template signal-drift',
    'kardyn run scene.toml --window',
    'kardyn validate . --affected-by shared.ts --json',
    'kardyn test --headless scene.toml --replay replay.json',
    'kardyn inspect scene.toml --ticks 420 --replay replay.json',
    'kardyn export --web . --out dist --force',
    'python3 -m http.server 8080 --bind 127.0.0.1 --directory dist',
    'NEON RELAY',
    'const dashCooldown = 54;',
    'custom-replay.json',
    './sdk/kardyn',
    'kardyn host',
    '?ws=',
    'GitHub Pages',
    'Cloudflare Pages',
    'Netlify',
  ];
  if (released) {
    for (const slug of ['make-signal-drift', 'upgrade', 'installation', 'signal-drift']) {
      assert.ok(guide.includes(`](/v0.22.0/guides/${slug})`), slug);
    }
    assert.doesNotMatch(guide, /in development|unreleased|preview/i);
    const versioned = readFileSync('site/v0.22.0/guides/make-signal-drift.md', 'utf8');
    assert.doesNotMatch(versioned, /in development|unreleased/i);
    for (const heading of headings) assert.ok(versioned.includes(heading), `v0.22.0 make-signal-drift missing heading ${heading}`);
    for (const marker of markers) assert.ok(versioned.includes(marker), `v0.22.0 make-signal-drift missing ${marker}`);
    for (const page of ['site/index.md', 'site/versions.md']) {
      const content = readFileSync(page, 'utf8');
      assert.ok(!content.includes(`](${route})`), `${page} should link to versioned v0.22.0 guide after release`);
      assert.doesNotMatch(content, /in development for v0\.22\.0/i, page);
    }
    return;
  }
  assert.match(guide, /^# Signal Drift in a few seconds\n\n\*\*In development for v0\.22\.0\.\*\* Published downloads and installers remain on \[v0\.21\.0\]\(\/v0\.21\.0\/guides\/installation\)\./);
  assert.doesNotMatch(guide, /(?:https?:\/\/|\/releases\/download\/)[^\s)]*v0\.22\.0|KARDYN_VERSION=v0\.22\.0/i);
  for (const heading of headings) {
    assert.ok(guide.includes(heading), `make-signal-drift missing heading ${heading}`);
  }
  for (const marker of markers) {
    assert.ok(guide.includes(marker), `make-signal-drift missing ${marker}`);
  }
  for (const page of ['site/index.md', 'site/versions.md']) {
    const content = readFileSync(page, 'utf8');
    assert.ok(content.includes(`](${route})`), `${page} missing link to ${route}`);
    assert.match(content, /in development for v0\.22\.0/i, `${page} missing v0.22.0 in-development label`);
  }
  assert.ok(readFileSync('site/.vitepress/config.mts', 'utf8').includes(`'${route}'`));
});

test('Third-Person 3D starter guide follows v0.23.0 publication status', () => {
  const route = '/guide/third-person-3d-starter';
  const guide = readFileSync(`site${route}.md`, 'utf8');
  const released = JSON.parse(readFileSync('vendor/v0.23.0/provenance.json', 'utf8')).status === 'released';
  assert.equal(latest, released ? 'v0.23.0' : 'v0.22.0');
  assert.equal(versions.some(v => v.version === 'v0.23.0'), released);
  const sharedMarkers = [
    '--template third-person-3d',
    'allowImportingTsExtensions',
    'Union semantics',
    'missing_entities',
    'JSON-encoded string',
    'compact: false',
    'omit `replay`',
    'always emit compact output',
    'world.isTest',
    'armsSucceeded === armAttempts',
    'last_clear_ticks',
    'hits_landed',
    'abilities.json',
    'combat.json',
    'ability-drill.json',
    '"44"',
    '"110"',
    '"142"',
    'customization demonstration',
  ];
  if (released) {
    for (const slug of ['third-person-3d-starter', 'upgrade', 'installation']) {
      assert.ok(guide.includes(`](/v0.23.0/guides/${slug})`), slug);
    }
    assert.doesNotMatch(guide, /in development|unreleased|preview/i);
    const versioned = readFileSync('site/v0.23.0/guides/third-person-3d-starter.md', 'utf8');
    assert.doesNotMatch(versioned, /in development|unreleased|\.\/target\/debug\/kardyn/i);
    assert.ok(versioned.includes('kardyn 0.23.0'));
    for (const marker of sharedMarkers) assert.ok(versioned.includes(marker), `v0.23.0 third-person-3d-starter missing ${marker}`);
    for (const page of ['site/index.md', 'site/versions.md']) {
      const content = readFileSync(page, 'utf8');
      assert.ok(!content.includes(`](${route})`), `${page} should link to versioned v0.23.0 guide after release`);
      assert.doesNotMatch(content, /in development for v0\.23\.0/i, page);
    }
    return;
  }
  assert.match(guide, /^# Third-Person 3D Starter and MCP Playtesting\n\n\*\*In development for v0\.23\.0\.\*\* Published downloads and installers remain on \[v0\.22\.0\]\(\/v0\.22\.0\/guides\/installation\)\./);
  assert.doesNotMatch(guide, /(?:https?:\/\/|\/releases\/download\/)[^\s)]*v0\.23\.0|KARDYN_VERSION=v0\.23\.0/i);
  assert.ok(guide.includes('./target/debug/kardyn init my-game --template third-person-3d'));
  assert.doesNotMatch(guide, /^kardyn\s/m, 'development preview commands must invoke ./target/debug/kardyn, not bare kardyn');
  for (const marker of sharedMarkers) {
    assert.ok(guide.includes(marker), `third-person-3d-starter missing ${marker}`);
  }
  for (const page of ['site/index.md', 'site/versions.md']) {
    const content = readFileSync(page, 'utf8');
    assert.ok(content.includes(`](${route})`), `${page} missing link to ${route}`);
    assert.match(content, /in development for v0\.23\.0/i, `${page} missing v0.23.0 in-development label`);
  }
  assert.ok(readFileSync('site/.vitepress/config.mts', 'utf8').includes(`'${route}'`));
});
