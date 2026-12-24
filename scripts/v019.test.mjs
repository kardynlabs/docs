import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdtempSync, cpSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { documentedVersions, versions, previews, latest } from './versions.mjs';
import { prepare, validatePublication, digest, previewNotice, version, renderBrowserGuide } from './release-v019.mjs';

const read = path => readFileSync(path, 'utf8');
const provenancePath = `vendor/${version}/provenance.json`;
const provenance = JSON.parse(read(provenancePath));
const released = provenance.status === 'released';
const guide = name => read(`site/${version}/guides/${name}.md`);
const replay = JSON.parse(read(`examples/${version}/relay-garden/replay.json`));

test('v0.19.0 provenance controls the default release, navigation and installation', () => {
  assert.equal(provenance.version, version);
  assert.ok(documentedVersions.some(v => v.version === version));
  assert.equal(versions[0].version, latest);
  assert.equal(versions.some(v => v.version === version), released);
  assert.ok(read('site/index.md').includes(`link: /${latest}/guides/quickstart`));
  assert.ok(read('site/versions.md').includes(`**Kardyn ${latest}**`));
  if (released) {
    assert.equal(provenance.tag, version);
    assert.match(provenance.commit, /^[a-f0-9]{40}$/);
    assert.equal(provenance.publication.tag, version);
    assert.equal(guide('installation'), read('scripts/templates/v019-installation.md'));
  } else {
    assert.equal(provenance.status, 'development');
    assert.equal(latest, 'v0.18.0');
    assert.deepEqual(previews.map(v => v.version), [version]);
    assert.match(provenance.base_commit, /^[a-f0-9]{40}$/);
    assert.deepEqual(provenance.pending_sources, []);
    for (const field of ['tag', 'commit', 'publication']) assert.equal(provenance[field], undefined);
    assert.match(guide('installation'), /\/v0\.18\.0\/guides\/installation/);
  }
  for (const path of readdirSync(`site/${version}`, { recursive: true }).filter(path => path.endsWith('.md'))) {
    const page = read(`site/${version}/${path}`);
    assert.equal(page.includes(previewNotice.trim()), !released, path);
    if (!released) assert.doesNotMatch(page, /https?:\/\/[^\s)]*\/v0\.19\.0\b|KARDYN_VERSION=v0\.19\.0/, path);
    else assert.doesNotMatch(page, /\/(?:blob|tree)\/main\/|--branch main|unreleased development snapshot/, path);
  }
});

function upstreamFixture({ source, target, replacements }) {
  let bytes = readFileSync(`examples/${version}/${target}`);
  for (const [from, to] of replacements.toReversed()) bytes = Buffer.from(bytes.toString().replaceAll(to, from));
  assert.equal(digest(bytes), provenance.sha256[source], source);
  return bytes;
}

test('vendored bytes, fixture transformations and generated Relay Garden replay match their sources', () => {
  for (const [local, upstream] of [['kardyn.d.ts', 'sdk/kardyn.d.ts'], ['LICENSE', 'LICENSE'], ['browser.md', 'docs/browser.md'], ['release-notes.md', 'docs/v0.19.0.md']]) {
    assert.equal(digest(readFileSync(`vendor/${version}/${local}`)), provenance.sha256[upstream]);
  }
  for (const fixture of provenance.fixtures) upstreamFixture(fixture);
  assert.match(provenance.sha256[provenance.generated_replay.source], /^[a-f0-9]{64}$/);
  assert.deepEqual(replay, {
    scene: 'relay-garden', seed: 1, fixed_dt: 0.016666668,
    frames: [{ tick: 1, keys_down: ['KeyD'] }, { tick: 31, keys_down: ['ArrowUp'] }, { tick: 61, keys_down: [] }],
  });
});

test('the browser, diagnostics and export guides cover the generated workflow', () => {
  assert.equal(guide('browser'), renderBrowserGuide(read(`vendor/${version}/browser.md`), !released));
  for (const text of ['./upgrade#verify-relay-garden-end-to-end', './project-validation', 'NumpadEnter', 'inline SVG favicon', 'fonts', '--force']) assert.ok(guide('browser').includes(text), text);
  for (const text of ['schema_version', 'prefab', 'glTF', 'importing module', 'standard error']) assert.ok(guide('project-validation').includes(text), text);
  for (const target of ['web', 'native', 'android', 'ios']) assert.match(guide('exports'), new RegExp(`export --${target} .*--force`));
  for (const text of ['relay-garden/replay.json', 'Score: 2', 'validate .', 'package .', '--verify', 'verify ../dist/bundle', 'export --native .', 'export --web .']) assert.ok(guide('top-down-2d').includes(text), text);
  for (const text of ['Score: 2', 'project directory', '--force', 'NumpadEnter', 'inline SVG favicon']) assert.ok(guide('upgrade').includes(text), text);
});

function fixtureRelease() {
  const url = 'https://github.com/kardynlabs/kardyn-engine/releases';
  const assets = ['x86_64-unknown-linux-gnu.tar.gz', 'x86_64-apple-darwin.tar.gz', 'aarch64-apple-darwin.tar.gz', 'x86_64-pc-windows-msvc.zip', 'wasm32.tar.gz'].map(target => {
    const name = `kardyn-${version}-${target}`;
    return { name, size: 1, browser_download_url: `${url}/download/${version}/${name}` };
  });
  return { tag_name: version, draft: false, prerelease: false, published_at: '2026-01-01T00:00:00Z', html_url: `${url}/tag/${version}`, assets };
}

test('cutover rejects drafts, prereleases, wrong tags, invalid dates and missing downloads', () => {
  const release = fixtureRelease();
  for (const override of [{ draft: true }, { prerelease: true }, { tag_name: 'v0.18.0' }, { published_at: null }, { html_url: 'https://example.org/' }]) {
    assert.throws(() => validatePublication({ ...release, ...override }), /published stable/);
  }
  for (const assets of [undefined, [], [{ ...release.assets[0], size: 0 }], [{ ...release.assets[0], browser_download_url: '' }]]) {
    assert.throws(() => validatePublication({ ...release, assets }), /nonempty/);
  }
});

function tree(root) {
  return Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => {
    const path = join(e.parentPath, e.name);
    return [path.slice(root.length + 1), digest(readFileSync(path))];
  }));
}

test('offline tag cutover is repeatable, preserves older trees and switches every entry point', async () => {
  mkdirSync('.verification', { recursive: true });
  const temp = mkdtempSync(resolve('.verification/v019-cutover-'));
  const local = path => read(join(temp, path));
  try {
    for (const path of ['scripts', 'site', 'vendor', 'examples', 'README.md', 'package.json', 'package-lock.json']) {
      cpSync(resolve(path), join(temp, path), { recursive: true, filter: source => !source.endsWith('.vitepress') });
    }
    writeFileSync(join(temp, provenancePath), JSON.stringify({ version, status: 'development' }));
    // Exercise the historical v0.19.0 cutover with its own starting point, independent of later releases.
    writeFileSync(join(temp, 'site/index.md'), 'link: /v0.18.0/guides/quickstart\n\n## v0.19.0 development preview\n\nPreview text.\n');
    writeFileSync(join(temp, 'site/versions.md'), 'The default entry point documents **Kardyn v0.18.0**.\n\n- [v0.18.0](./v0.18.0/)\n\nThe [v0.18.0 browser guide](./v0.18.0/guides/browser) covers exports.\n\n## In development for v0.19.0\n\nPreview text.\n\n');
    writeFileSync(join(temp, 'README.md'), '**v0.18.0** is the current release.\n- `site/v0.19.0/` staged.\nUse the official v0.18.0\nKARDYN_VERSION=v0.18.0\nFor v0.18.0 the script\nThe v0.19.0 SDK staged.\nDownload the current SDK from `/sdk/v0.18.0/`\n[v0.18.0 source](https://github.com/kardynlabs/kardyn-engine/tree/v0.18.0)\n');
    const releaseJson = join(temp, 'published-release.json');
    writeFileSync(releaseJson, JSON.stringify(fixtureRelease()));
    const sources = new Map(Object.keys(provenance.sha256).map(path => [path, Buffer.from('fixture source\n')]));
    for (const fixture of provenance.fixtures) sources.set(fixture.source, upstreamFixture(fixture));
    sources.set('docs/browser.md', readFileSync(`vendor/${version}/browser.md`));
    sources.set('sdk/kardyn.d.ts', readFileSync(`vendor/${version}/kardyn.d.ts`));
    sources.set('crates/kardyn-cli/src/init.rs', Buffer.from(`let replay = serde_json::json!(${JSON.stringify(replay).replace('"scene":"relay-garden"', '"scene": project_name')});`));
    const commit = '1'.repeat(40);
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
    const historical = files => Object.fromEntries(Object.entries(files).filter(([path]) => /^(?:site\/(?:public\/sdk\/)?|vendor\/|examples\/)v0\.1[2-8]\//.test(path)));
    assert.deepEqual(historical(pinned), historical(before));
    assert.equal(JSON.parse(local(provenancePath)).commit, commit);
    assert.equal(local('vendor/v0.19.0/release-notes.md'), 'fixture source\n');
    assert.throws(() => prepare({ ...options, gitRead: () => Buffer.from('2'.repeat(40)) }), /release tag changed/);
    assert.throws(() => prepare({ docsRoot: temp, development: true }), /cannot be overwritten/);
    const registry = await import(pathToFileURL(join(temp, 'scripts/versions.mjs')));
    assert.ok(registry.versions.some(v => v.version === version));
    assert.match(local('site/index.md'), /link: \/v0\.19\.0\/guides\/quickstart/);
    assert.equal(local('site/versions.md').split('- [v0.19.0]').length, 2);
    assert.match(local('README.md'), /\*\*v0\.19\.0\*\* is the current release/);
    assert.ok(local('README.md').includes(commit));
    for (const path of ['site/index.md', 'site/versions.md', 'site/guide/workflow-preview.md', 'site/v0.19.0/guides/browser.md', 'site/v0.19.0/api/index.md']) {
      assert.doesNotMatch(local(path), /in development|unreleased|development preview|workflow-preview/i, path);
    }
    const install = local('site/v0.19.0/guides/installation.md');
    assert.match(install, /KARDYN_VERSION=v0\.19\.0/);
    for (const asset of fixtureRelease().assets) assert.ok(install.includes(asset.browser_download_url));
    assert.equal(JSON.parse(local('package.json')).version, '0.19.0');
    assert.equal(JSON.parse(local('package-lock.json')).packages[''].version, '0.19.0');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
