import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdtempSync, cpSync, rmSync, writeFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { documentedVersions, versions, previews, latest } from './versions.mjs';
import { prepare, validatePublication, digest, previewNotice, version, renderBrowserGuide, expectedReleaseAssets } from './release-v022.mjs';

const read = path => readFileSync(path, 'utf8');
const provenancePath = `vendor/${version}/provenance.json`;
const provenance = JSON.parse(read(provenancePath));
const released = provenance.status === 'released';
const guide = name => read(`site/${version}/guides/${name}.md`);
const relayReplay = JSON.parse(read(`examples/${version}/relay-garden/replay.json`));
const signalDriftReplay = JSON.parse(read(`examples/${version}/signal-drift/replay.json`));
const relayArenaReplay = JSON.parse(read(`examples/${version}/relay-arena/replay.json`));

test('v0.22.0 provenance controls the default release, navigation and installation', () => {
  assert.equal(provenance.version, version);
  assert.equal(documentedVersions[0].version, version);
  assert.equal(versions[0].version, latest);
  assert.equal(versions.some(v => v.version === version), released);
  assert.deepEqual(previews.map(v => v.version), released ? [] : [version]);
  assert.equal(latest, released ? version : 'v0.21.0');
  assert.ok(read('site/index.md').includes(`link: /${latest}/guides/quickstart`));
  assert.ok(read('site/versions.md').includes(`**Kardyn ${latest}**`));
  if (released) {
    assert.equal(provenance.tag, version);
    assert.match(provenance.commit, /^[a-f0-9]{40}$/);
    assert.equal(provenance.publication.tag, version);
    assert.deepEqual(provenance.publication.assets.map(a => a.name).toSorted(), expectedReleaseAssets);
    assert.equal(guide('installation'), read('scripts/templates/v022-installation.md'));
    assert.equal(guide('make-signal-drift'), read('scripts/templates/v022-make-signal-drift.md'));
  } else {
    assert.equal(provenance.status, 'development');
    assert.match(provenance.base_commit, /^[a-f0-9]{40}$/);
    assert.deepEqual(provenance.pending_sources, []);
    for (const field of ['tag', 'commit', 'publication']) assert.equal(provenance[field], undefined);
    assert.match(guide('installation'), /\/v0\.21\.0\/guides\/installation/);
  }
  for (const path of readdirSync(`site/${version}`, { recursive: true }).filter(path => path.endsWith('.md'))) {
    const page = read(`site/${version}/${path}`);
    assert.equal(page.includes(previewNotice.trim()), !released, path);
    if (!released) assert.doesNotMatch(page, /https?:\/\/[^\s)]*\/v0\.22\.0\b|KARDYN_VERSION=v0\.22\.0/, path);
    else assert.doesNotMatch(page, /\/(?:blob|tree)\/main\/|--branch main|unreleased development snapshot/, path);
  }
});

function upstreamFixture({ source, target, replacements }) {
  let bytes = readFileSync(`examples/${version}/${target}`);
  for (const [from, to] of replacements.toReversed()) bytes = Buffer.from(bytes.toString().replaceAll(to, from));
  assert.equal(digest(bytes), provenance.sha256[source], source);
  return bytes;
}

test('vendored bytes, fixtures and generated Relay Garden replay match their sources', () => {
  for (const [local, upstream] of [
    ['kardyn.d.ts', 'sdk/kardyn.d.ts'],
    ['LICENSE', 'LICENSE'],
    ['browser.md', 'docs/browser.md'],
    ['release-notes.md', 'docs/v0.22.0.md'],
    ['signal-drift.md', 'docs/signal-drift.md'],
    ['relay-arena.md', 'docs/relay-arena.md'],
    ['audio-streaming.md', 'docs/audio-streaming.md'],
    ['input-profiles.md', 'docs/input-profiles.md'],
  ]) {
    assert.equal(digest(readFileSync(`vendor/${version}/${local}`)), provenance.sha256[upstream], local);
  }
  for (const fixture of provenance.fixtures) upstreamFixture(fixture);
  assert.match(provenance.sha256[provenance.generated_replay.source], /^[a-f0-9]{64}$/);
  assert.deepEqual(relayReplay, {
    scene: 'relay-garden', seed: 1, fixed_dt: 0.016666668,
    frames: [{ tick: 1, keys_down: ['KeyD'] }, { tick: 31, keys_down: ['ArrowUp'] }, { tick: 61, keys_down: [] }],
  });
  assert.equal(signalDriftReplay.scene, 'signal-drift');
  assert.equal(signalDriftReplay.seed, 200);
  assert.ok(signalDriftReplay.frames.length >= 10);
  assert.equal(relayArenaReplay.scene, 'relay-arena');
  assert.equal(relayArenaReplay.seed, 405);
  assert.ok(relayArenaReplay.frames.length >= 10);
});

test('v0.22.0 guides cover Make Signal Drift in 15 minutes, upgrade notes and carried-forward workflows', () => {
  assert.equal(guide('browser'), renderBrowserGuide(read(`vendor/${version}/browser.md`), !released));
  for (const text of [
    'kardyn init my-game --template signal-drift',
    'NEON RELAY',
    'const dashCooldown = 54;',
    'SIGNAL LOCKED',
    'Score: 878',
    'kardyn test --headless scene.toml --ticks 900 --replay custom-replay.json',
    'kardyn inspect scene.toml --ticks 900 --replay custom-replay.json',
    'custom-replay.json',
    'kardyn validate . --affected-by shared.ts --json',
    'kardyn export --web . --out dist --force',
    'kardyn host',
    '?ws=',
    'GitHub Pages',
    'Cloudflare Pages',
    'Netlify',
  ]) {
    assert.ok(guide('make-signal-drift').includes(text), `make-signal-drift.md missing ${text}`);
  }
  for (const text of [
    'kardyn init <dir> --template signal-drift',
    '--mode 3d',
    '--force',
    'Rust 1.94',
    'crates/kardyn-core/src/audio/stream.rs',
    'crates/kardyn-render/src/window.rs',
    'ROADMAP.md',
    'Track 4',
    'Make Signal Drift in 15 minutes',
  ]) {
    assert.ok(guide('upgrade').includes(text), `upgrade.md missing ${text}`);
  }
  for (const text of ['kardyn init my-game --template signal-drift', 'SIGNAL LOCKED', '--affected-by shared.ts', './make-signal-drift']) {
    assert.ok(guide('signal-drift').includes(text), `signal-drift.md missing ${text}`);
  }
  for (const text of ['audio_stream.mjs', '206 Partial Content', '200 OK', 'stream = true', 'relay-arena', '--players 4', '?ws=ws://127.0.0.1:47718', 'NumpadEnter', 'inline SVG favicon']) {
    assert.ok(guide('browser').includes(text), `browser.md missing ${text}`);
  }
  for (const text of ['ARENA COMPLETE', '--players 4', '?ws=ws://127.0.0.1:47718&players=4']) {
    assert.ok(guide('relay-arena').includes(text), `relay-arena.md missing ${text}`);
  }
});

function fixtureRelease() {
  const url = 'https://github.com/kardynlabs/kardyn-engine/releases';
  const assets = expectedReleaseAssets.map(name => ({
    name,
    size: name.endsWith('.pub') ? 32 : name.endsWith('.sig') ? 64 : name.endsWith('.sha256') ? 100 : 1024,
    browser_download_url: `${url}/download/${version}/${name}`,
  }));
  return { tag_name: version, draft: false, prerelease: false, published_at: '2026-12-25T12:00:00Z', html_url: `${url}/tag/${version}`, assets };
}

test('cutover rejects invalid release metadata and enforces the exact 15-asset layout', () => {
  const release = fixtureRelease();
  assert.equal(expectedReleaseAssets.length, 15);
  assert.equal(validatePublication(release).assets.length, 15);
  for (const override of [{ draft: true }, { prerelease: true }, { tag_name: 'v0.21.0' }, { published_at: null }, { published_at: 'not-a-date' }, { published_at: '2099-01-01T00:00:00Z' }, { published_at: '2025-02-30T00:00:00Z' }, { html_url: 'https://example.org/' }]) {
    assert.throws(() => validatePublication({ ...release, ...override }), /published stable/);
  }
  for (const assets of [undefined, [], [{ ...release.assets[0], size: 0 }], [{ ...release.assets[0], browser_download_url: '' }]]) {
    assert.throws(() => validatePublication({ ...release, assets }), /nonempty/);
  }
  // Missing required assets
  for (const omitted of ['kardyn-release.pub', `kardyn-${version}-wasm32.tar.gz.sha256`, `kardyn-${version}-x86_64-unknown-linux-gnu.sig`]) {
    assert.throws(() => validatePublication({ ...release, assets: release.assets.filter(a => a.name !== omitted) }), /exact 15-asset/);
  }
  // Unexpected wasm32 .sig asset and extra asset
  const wasmSig = {
    name: `kardyn-${version}-wasm32.sig`,
    size: 64,
    browser_download_url: `https://github.com/kardynlabs/kardyn-engine/releases/download/${version}/kardyn-${version}-wasm32.sig`,
  };
  assert.throws(() => validatePublication({ ...release, assets: [...release.assets, wasmSig] }), /exact 15-asset/);
  assert.throws(() => validatePublication({ ...release, assets: [...release.assets.filter(a => a.name !== 'kardyn-release.pub'), wasmSig] }), /exact 15-asset/);
  const extraAsset = {
    name: `kardyn-${version}-extra.tar.gz`,
    size: 512,
    browser_download_url: `https://github.com/kardynlabs/kardyn-engine/releases/download/${version}/kardyn-${version}-extra.tar.gz`,
  };
  assert.throws(() => validatePublication({ ...release, assets: [...release.assets, extraAsset] }), /exact 15-asset/);
  // Duplicate asset name
  assert.throws(() => validatePublication({ ...release, assets: [...release.assets.slice(0, 14), release.assets[0]] }), /duplicate/);
});

function tree(root) {
  return Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => {
    const path = join(e.parentPath, e.name);
    return [path.slice(root.length + 1), digest(readFileSync(path))];
  }));
}

test('offline tag cutover is repeatable, preserves older trees, switches every entry point, passes post-cutover tests and builds /docs/ twice', async () => {
  mkdirSync('.verification', { recursive: true });
  const temp = mkdtempSync(resolve('.verification/v022-cutover-'));
  const local = path => read(join(temp, path));
  try {
    for (const path of ['scripts', 'site', 'vendor', 'examples', 'README.md', 'package.json', 'package-lock.json']) {
      cpSync(resolve(path), join(temp, path), {
        recursive: true,
        filter: source => !source.endsWith('.vitepress/dist') && !source.endsWith('.vitepress/cache'),
      });
    }
    symlinkSync(resolve('node_modules'), join(temp, 'node_modules'));
    writeFileSync(join(temp, provenancePath), JSON.stringify({ version, status: 'development' }));
    const releaseJson = join(temp, 'published-release.json');
    writeFileSync(releaseJson, JSON.stringify(fixtureRelease()));
    const sources = new Map(Object.keys(provenance.sha256).map(path => [path, Buffer.from('fixture source\n')]));
    for (const fixture of provenance.fixtures) sources.set(fixture.source, upstreamFixture(fixture));
    sources.set('docs/browser.md', readFileSync(`vendor/${version}/browser.md`));
    sources.set('docs/v0.22.0.md', readFileSync(`vendor/${version}/release-notes.md`));
    sources.set('docs/signal-drift.md', readFileSync(`vendor/${version}/signal-drift.md`));
    sources.set('docs/relay-arena.md', readFileSync(`vendor/${version}/relay-arena.md`));
    sources.set('docs/audio-streaming.md', readFileSync(`vendor/${version}/audio-streaming.md`));
    sources.set('docs/input-profiles.md', readFileSync(`vendor/${version}/input-profiles.md`));
    sources.set('sdk/kardyn.d.ts', readFileSync(`vendor/${version}/kardyn.d.ts`));
    sources.set('LICENSE', readFileSync(`vendor/${version}/LICENSE`));
    sources.set('crates/kardyn-cli/src/init.rs', Buffer.from(`let replay = serde_json::json!(${JSON.stringify(relayReplay).replace('"scene":"relay-garden"', '"scene": project_name')});`));
    const commit = '6'.repeat(40);
    const gitRead = args => {
      if (args[0] === 'rev-parse') {
        assert.deepEqual(args, ['rev-parse', '--verify', `refs/tags/${version}^{commit}`]);
        return Buffer.from(commit);
      }
      assert.equal(args[0], 'show');
      assert.ok(args[1].startsWith(commit + ':'));
      const path = args[1].slice(commit.length + 1);
      assert.ok(sources.has(path), path);
      return sources.get(path);
    };
    const options = { docsRoot: temp, releaseJson, gitRead };
    const before = tree(temp);
    assert.throws(() => prepare({ ...options, gitRead: () => { throw new Error('missing tag'); } }), /missing tag/);
    assert.throws(() => prepare({ ...options, gitRead: args => args[0] === 'show' ? Buffer.from('bad source') : gitRead(args) }), /Browser guide structure/);
    prepare({ ...options, check: true });
    assert.deepEqual(tree(temp), before);
    const first = prepare(options);
    const pinned = tree(temp);
    assert.deepEqual(prepare(options), first);
    assert.deepEqual(tree(temp), pinned);
    const historical = files => Object.fromEntries(Object.entries(files).filter(([path]) => /^(?:site\/(?:public\/sdk\/)?|vendor\/|examples\/)v0\.(?:1[2-9]|2[01])\.0\//.test(path)));
    assert.deepEqual(historical(pinned), historical(before));
    const pinnedProvenance = JSON.parse(local(provenancePath));
    assert.equal(pinnedProvenance.commit, commit);
    assert.equal(pinnedProvenance.status, 'released');
    assert.equal(pinnedProvenance.publication.assets.length, 15);
    assert.throws(() => prepare({ ...options, gitRead: () => Buffer.from('7'.repeat(40)) }), /release tag changed/);
    assert.throws(() => prepare({ docsRoot: temp, development: true }), /cannot be overwritten/);
    const registry = await import(pathToFileURL(join(temp, 'scripts/versions.mjs')));
    assert.equal(registry.latest, version);
    assert.deepEqual(registry.previews, []);
    assert.equal(registry.versions[0].version, version);
    assert.equal(registry.versions[1].version, 'v0.21.0');
    assert.match(local('site/index.md'), /link: \/v0\.22\.0\/guides\/quickstart/);
    assert.equal(local('site/versions.md').split('- [v0.22.0]').length, 2);
    assert.match(local('README.md'), /\*\*v0\.22\.0\*\* is the current release/);
    assert.ok(local('README.md').includes(commit));
    for (const path of [
      'site/index.md',
      'site/versions.md',
      'site/guide/make-signal-drift.md',
      'site/v0.22.0/index.md',
      'site/v0.22.0/guides/make-signal-drift.md',
      'site/v0.22.0/guides/upgrade.md',
      'site/v0.22.0/guides/browser.md',
      'site/v0.22.0/guides/signal-drift.md',
      'site/v0.22.0/api/index.md',
    ]) {
      assert.doesNotMatch(local(path), /in development|unreleased|development preview/i, path);
    }
    const install = local('site/v0.22.0/guides/installation.md');
    assert.match(install, /KARDYN_VERSION=v0\.22\.0/);
    for (const asset of fixtureRelease().assets.filter(a => a.name.endsWith('.tar.gz') || a.name.endsWith('.zip') || a.name === 'kardyn-release.pub')) {
      assert.ok(install.includes(asset.browser_download_url), asset.name);
    }
    assert.equal(JSON.parse(local('package.json')).version, '0.22.0');
    assert.equal(JSON.parse(local('package-lock.json')).packages[''].version, '0.22.0');
    const childEnv = { ...process.env, NODE_TEST_CONTEXT: undefined };
    execFileSync(process.execPath, ['scripts/generate-api.mjs'], { cwd: temp, env: childEnv, stdio: 'pipe' });
    execFileSync(process.execPath, ['--test', 'scripts/docs.test.mjs', 'scripts/v015.test.mjs', 'scripts/v016.test.mjs', 'scripts/v017.test.mjs', 'scripts/v018.test.mjs', 'scripts/v019.test.mjs', 'scripts/v020.test.mjs', 'scripts/v021.test.mjs'], { cwd: temp, env: childEnv, stdio: 'pipe' });
    execFileSync(process.execPath, ['scripts/typecheck-examples.mjs'], { cwd: temp, env: childEnv, stdio: 'pipe' });
    for (let pass = 0; pass < 2; pass++) {
      execFileSync(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'build', 'site'], { cwd: temp, env: { ...childEnv, DOCS_BASE: '/docs/' }, stdio: 'pipe' });
      execFileSync(process.execPath, ['scripts/check-build.mjs'], { cwd: temp, env: { ...childEnv, DOCS_BASE: '/docs/' }, stdio: 'pipe' });
    }
    assert.doesNotMatch(local('site/.vitepress/dist/index.html'), /v0\.22\.0 preview|In development \(v0\.22\.0\)/);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
