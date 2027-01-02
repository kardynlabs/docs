import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { prepareRelease, releaseAssets, validatePublication } from './release.mjs';
import { previewNotice } from './preview.mjs';
import { latest, versions } from './versions.mjs';

const version = 'v0.24.0';
const previous = 'v0.23.0';
const repository = 'https://github.com/kardynlabs/kardyn-engine';
const provenance = JSON.parse(readFileSync(`vendor/${previous}/provenance.json`));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function publication(tag, commit) {
  return {
    tag_name: tag, target_commitish: commit, html_url: `${repository}/releases/tag/${tag}`,
    draft: false, prerelease: false, published_at: '2025-01-01T00:00:00Z',
    assets: releaseAssets(tag).map(name => ({ name, size: 100, state: 'uploaded', browser_download_url: `${repository}/releases/download/${tag}/${name}` })),
  };
}

function tree(root) {
  return Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => {
      const path = join(entry.parentPath, entry.name);
      return [path.slice(root.length + 1), hash(readFileSync(path))];
    }));
}

test('beta guidance keeps the preview separate from stable installation', () => {
  const roadmap = readFileSync('site/guide/road-to-1-0.md', 'utf8');
  assert.match(roadmap, /## Beta compatibility checks/);
  assert.match(roadmap, /## Release candidate rehearsal/);
  assert.match(roadmap, /rollback check.*#save-and-rollback-check/);
  assert.match(roadmap, /<!-- kardyn-preview -->/);
  assert.match(previewNotice(null, 'v0.29.0'), /In development for v1\.0\.0-beta/);
  assert.doesNotMatch(roadmap, /(?:KARDYN_VERSION=|\/releases\/(?:tag|download)\/)v1\.0\.0-(?:beta|rc)/);
  assert.doesNotMatch(latest, /-(?:beta|rc)/);
});

test('v0.24.0 release defaults follow published provenance', () => {
  const roadmap = readFileSync('site/guide/road-to-1-0.md', 'utf8');
  if (versions.some(entry => entry.version === version)) {
    assert.match(roadmap, /\]\(\/v0\.24\.0\/guides\/upgrade\)/);
    assert.doesNotMatch(roadmap, /In development for v0\.24\.0|\.\/target\/debug\/kardyn/);
    return;
  }
  assert.equal(latest, previous);
  assert.equal(existsSync(`site/${version}`), false);
  assert.equal(existsSync(`site/public/sdk/${version}`), false);
  assert.match(roadmap, /\*\*In development for v0\.24\.0\.\*\*/);
  assert.match(roadmap, /\]\(\/v0\.23\.0\/guides\/installation\)/);
  assert.doesNotMatch(roadmap, /KARDYN_VERSION=v0\.24\.0|\/releases\/(?:tag|download)\/v0\.24\.0/);
  assert.deepEqual(roadmap.match(/^\.\/target\/debug\/kardyn .*$/gm), [
    './target/debug/kardyn upgrade ./my-game', './target/debug/kardyn upgrade ./my-game --apply',
    './target/debug/kardyn validate ./my-game --target desktop', './target/debug/kardyn validate ./my-game --target web',
  ]);
});

test('publication validation rejects candidates, incomplete uploads and mismatched releases', () => {
  const commit = 'a'.repeat(40);
  const release = publication(version, commit);
  assert.equal(validatePublication(release, version, commit).assets.length, 15);
  assert.equal(validatePublication({ ...release, target_commitish: 'main' }, version, commit).tag, version);
  for (const overrides of [
    { draft: true }, { prerelease: true }, { tag_name: previous }, { html_url: `${repository}/releases/latest` },
    { published_at: null }, { published_at: '2025-02-30T00:00:00Z' }, { published_at: '2999-01-01T00:00:00Z' },
    { target_commitish: 'b'.repeat(40) }, { assets: release.assets.slice(1) },
    { assets: [...release.assets.slice(1), release.assets[1]] }, { assets: [...release.assets, release.assets[0]] },
    ...[{ state: 'new' }, { size: 0 }, { browser_download_url: 'https://example.test/asset' }]
      .map(overrides => ({ assets: [{ ...release.assets[0], ...overrides }, ...release.assets.slice(1)] })),
  ]) assert.throws(() => validatePublication({ ...release, ...overrides }, version, commit));
});

test('tagged cutover is read-only in check mode, retryable, and preserves published paths', async t => {
  const temp = mkdtempSync(join(tmpdir(), 'kardyn-docs-cutover-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const docsRoot = join(temp, 'docs');
  const engineRoot = join(temp, 'engine');
  const put = (root, path, value) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), value);
  };
  const write = (path, value) => put(docsRoot, path, value);
  const read = path => readFileSync(join(docsRoot, path), 'utf8');
  const newer = JSON.parse(readFileSync('scripts/published-releases.json')).map(entry => entry.version);
  for (const path of ['scripts', 'site', 'vendor', 'examples', 'README.md', 'package.json', 'package-lock.json']) {
    cpSync(resolve(path), join(docsRoot, path), {
      recursive: true,
      filter: source => !source.endsWith('.vitepress/dist') && !source.endsWith('.vitepress/cache') && !newer.some(tag => source.endsWith(`/${tag}`)),
    });
  }
  symlinkSync(resolve('node_modules'), join(docsRoot, 'node_modules'));
  write('scripts/published-releases.json', '[]\n');
  // Restore the baseline entry points when running this test after a newer release.
  if (newer.length) {
    for (const path of ['site/index.md', 'site/versions.md', 'README.md']) {
      write(path, read(path).split('\n').filter(line => !newer.some(tag => line.startsWith(`- [${tag}]`))).join('\n').replaceAll(latest, previous));
    }
    write('site/guide/road-to-1-0.md', `# The path to Kardyn 1.0\n\n**In development for ${version}.** Published downloads stay on [${previous}](/${previous}/guides/installation).\n\n\x60\x60\x60sh\n./target/debug/kardyn upgrade ./my-game\n\x60\x60\x60\n`);
  }

  mkdirSync(engineRoot);
  const git = (...args) => execFileSync('git', ['-C', engineRoot, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '--quiet');
  const source = (path, contents) => put(engineRoot, path, contents);
  for (const path of Object.keys(provenance.sha256)) if (path !== `docs/${previous}.md`) source(path, 'tagged fixture\n');
  for (const page of readdirSync(`site/${previous}/guides`).filter(name => name.endsWith('.md'))) {
    const sourceLinks = readFileSync(`site/${previous}/guides/${page}`, 'utf8').matchAll(/https:\/\/github\.com\/kardynlabs\/kardyn-engine\/(blob|tree)\/v0\.23\.0\/([^#\s)]+)/g);
    for (const [, type, path] of sourceLinks) {
      if (type === 'tree') source(join(path, '.fixture'), 'tagged directory fixture\n');
      else if (!existsSync(join(engineRoot, path))) source(path, 'tagged source link fixture\n');
    }
  }
  for (const [name, path] of Object.entries({ LICENSE: 'LICENSE', 'kardyn.d.ts': 'sdk/kardyn.d.ts', 'browser.md': 'docs/browser.md' })) {
    source(path, readFileSync(`vendor/${previous}/${name}`));
  }
  for (const { source: path, target, replacements } of provenance.fixtures) {
    const bytes = readFileSync(`examples/${previous}/${target}`);
    source(path, replacements.toReversed().reduce((text, [from, to]) => text.toString().replaceAll(to, from), bytes));
  }
  const replay = readFileSync(`examples/${previous}/relay-garden/replay.json`, 'utf8').replace('"scene": "relay-garden"', '"scene": project_name');
  const taggedSdk = readFileSync(`vendor/${previous}/kardyn.d.ts`, 'utf8') + '\nexport interface CutoverFixture { ready: boolean }\n';
  source('sdk/kardyn.d.ts', taggedSdk);
  const taggedReplay = readFileSync(`examples/${previous}/relay-arena/replay.json`, 'utf8') + '\n';
  source('examples/relay-arena/replay.json', taggedReplay);
  source(provenance.generated_replay.source, `let replay = serde_json::json!(${replay});\n`);
  source('Cargo.toml', `[workspace.package]\nversion = "${version.slice(1)}"\n`);
  source('install.sh', '#!/bin/sh\n');
  source('install.ps1', '# fixture\n');
  source('docs/inventory.md', '# Inventory\n\n## Native save format and migration\n');
  source('docs/upgrade-checks.md', '# Cross-version checks\n');
  source(`docs/${version}.md`, '# Kardyn v0.24.0 compatibility\n\nPreserve the project ID and keep `kardyn.project.bak` when applying an upgrade. See [target checks](target-validation.md#coverage), [native saves](inventory.md#native-save-format-and-migration) and [cross-version checks](upgrade-checks.md).\n');
  const saveTree = () => { git('add', '--all'); return git('commit-tree', git('write-tree'), '-m', 'Fixture tree'); };
  const releaseJson = join(temp, 'published-release.json');
  const incomplete = saveTree();
  writeFileSync(releaseJson, JSON.stringify(publication(version, incomplete)));
  const options = { docsRoot, engineRoot, version, releaseJson, tagCommit: incomplete };
  const before = tree(docsRoot);
  assert.throws(() => prepareRelease(options), /Cannot resolve the local engine tag/);
  git('tag', version, incomplete);
  assert.throws(() => prepareRelease(options), /Missing docs\/target-validation\.md/);
  assert.deepEqual(tree(docsRoot), before);

  source('docs/target-validation.md', '# Target validation\n\n## Coverage\n\nRun `kardyn validate my-game --target web`. See the [browser guide](browser.md).\n');
  const tagCommit = saveTree();
  git('tag', '-a', '-f', version, tagCommit, '-m', 'Fixture tag');
  assert.throws(() => prepareRelease(options), /Local engine tag .* resolves to/);
  options.tagCommit = tagCommit;
  writeFileSync(releaseJson, JSON.stringify({ ...publication(version, tagCommit), prerelease: true }));
  assert.throws(() => prepareRelease(options), /published stable/);
  writeFileSync(releaseJson, JSON.stringify(publication(version, tagCommit)));
  source('sdk/kardyn.d.ts', 'untagged SDK edit');
  source('docs/target-validation.md', 'untagged guide edit');
  assert.ok(prepareRelease({ ...options, check: true }).files > 100);
  const cli = execFileSync(process.execPath, ['scripts/release.mjs', '--version', version, '--engine-root', engineRoot,
    '--tag-commit', tagCommit, '--release-json', releaseJson, '--check'], { cwd: docsRoot, encoding: 'utf8' });
  assert.equal(JSON.parse(cli).commit, tagCommit);
  assert.deepEqual(tree(docsRoot), before);

  write(`site/${version}/guides/upgrade.md`, 'unexpected draft\n');
  assert.throws(() => prepareRelease(options), /Review the existing snapshot file/);
  rmSync(join(docsRoot, `site/${version}`), { recursive: true });
  prepareRelease(options);
  const after = tree(docsRoot);
  assert.equal(prepareRelease(options).files, 0);
  assert.deepEqual(tree(docsRoot), after);
  for (const [path, digest] of Object.entries(before)) {
    if (/^(site\/(public\/sdk\/)?|examples\/|vendor\/)v\d+\./.test(path)) assert.equal(after[path], digest, path);
  }
  const released = JSON.parse(read(`vendor/${version}/provenance.json`));
  assert.equal(released.commit, tagCommit);
  assert.equal(released.sha256['sdk/kardyn.d.ts'], hash(taggedSdk));
  assert.equal(read(`site/public/sdk/${version}/kardyn.d.ts`), read(`vendor/${version}/kardyn.d.ts`));
  assert.equal(read(`examples/${version}/first-2d/sdk/kardyn.d.ts`), read(`vendor/${version}/kardyn.d.ts`));
  assert.equal(read(`examples/${version}/relay-garden/replay.json`), replay.replace('"scene": project_name', '"scene": "relay-garden"'));
  assert.equal(read(`examples/${version}/relay-arena/replay.json`), taggedReplay);
  assert.match(read(`site/${version}/api/CutoverFixture.md`), /## ready/);
  assert.match(read(`site/${version}/api/WorldApi.md`), /\/blob\/v0\.24\.0\/sdk\/kardyn\.d\.ts/);
  assert.match(read(`site/${version}/guides/upgrade.md`), /\]\(\.\/target-validation#coverage\)/);
  assert.match(read(`site/${version}/guides/upgrade.md`), /\/blob\/v0\.24\.0\/docs\/inventory\.md#native-save-format-and-migration/);
  assert.match(read(`site/${version}/guides/target-validation.md`), /\]\(\.\/browser\)/);
  assert.match(read(`site/${version}/guides/installation.md`), /KARDYN_VERSION=v0\.24\.0/);
  for (const { url, name } of released.publication.assets.filter(({ name }) => /\.(zip|tar\.gz|pub)$/.test(name))) {
    assert.ok(read(`site/${version}/guides/installation.md`).includes(url), name);
  }
  assert.match(read('site/index.md'), /link: \/v0\.24\.0\/guides\/quickstart/);
  assert.doesNotMatch(read('site/guide/road-to-1-0.md'), /In development for v0\.24\.0|\.\/target\/debug\/kardyn/);
  assert.equal(JSON.parse(read('package-lock.json')).packages[''].version, '0.24.0');
  const registry = await import(pathToFileURL(join(docsRoot, 'scripts/versions.mjs')));
  assert.deepEqual(registry.versions.slice(0, 2).map(entry => entry.version), [version, previous]);
  assert.equal(registry.latest, version);

  const env = { ...process.env, DOCS_BASE: '/docs/' };
  delete env.NODE_TEST_CONTEXT;
  function run(...args) {
    try { execFileSync(process.execPath, args, { cwd: docsRoot, env, stdio: 'pipe' }); }
    catch (error) { throw new Error(error.stdout.toString() + error.stderr.toString(), { cause: error }); }
  }
  run('--test', 'scripts/docs.test.mjs', 'scripts/v017.test.mjs');
  run('node_modules/typescript/bin/tsc', '-p', `examples/${version}/first-2d`);
  run('node_modules/vitepress/bin/vitepress.js', 'build', 'site');
  run('scripts/check-build.mjs');
  const html = read('site/.vitepress/dist/guide/road-to-1-0.html');
  assert.match(html, /LATEST RELEASE · v0.24.0/);
  assert.doesNotMatch(html, /IN DEVELOPMENT · v0.24.0|In development \(v0.24.0\)/);

  const laterTag = 'v0.25.0';
  source('scripts/measure.py', '# Measurement fixture\n');
  source('crates/measure.rs', '// Measurement fixture\n');
  source('docs/streaming.md', '# Asset streaming\n[script](../scripts/measure.py) and [example](../crates/measure.rs)\n');
  source('docs/perf-gate.md', '# Performance checks\n');
  write('site/guide/road-to-1-0.md', read('site/guide/road-to-1-0.md') + '\n## Planned milestones\n');
  source('sdk/kardyn.d.ts', taggedSdk);
  source('docs/target-validation.md', read(`vendor/${version}/target-validation.md`));
  source('Cargo.toml', `[workspace.package]\nversion = "${laterTag.slice(1)}"\n`);
  source(`docs/${laterTag}.md`, '# Follow-on compatibility fixture\n');
  const laterCommit = saveTree();
  git('tag', laterTag, laterCommit);
  writeFileSync(releaseJson, JSON.stringify(publication(laterTag, laterCommit)));
  prepareRelease({ ...options, version: laterTag, tagCommit: laterCommit });
  assert.ok(read('site/guide/road-to-1-0.md').includes('/v0.25.0/guides/upgrade'));
  assert.match(read('site/v0.25.0/guides/streaming.md'), /Asset streaming/);
  for (const file of ['scripts/measure.py', 'crates/measure.rs']) {
    assert.ok(read('site/v0.25.0/guides/streaming.md').includes(`${repository}/blob/${laterTag}/${file}`));
  }
  const followOn = tree(docsRoot);
  for (const [path, digest] of Object.entries(after)) {
    if (/^(site\/(public\/sdk\/)?|examples\/|vendor\/)v\d+\./.test(path)) assert.equal(followOn[path], digest, path);
  }
  assert.equal(JSON.parse(read('scripts/published-releases.json'))[0].version, laterTag);
  assert.match(read('site/index.md'), /link: \/v0\.25\.0\/guides\/quickstart/);
});

test('preview notices require a complete record and retire with stable 1.0', () => {
  const stable = 'v0.29.0';
  for (const tag of ['v1.0.0-beta', 'v1.0.0-rc']) {
    const sha256 = Object.fromEntries(releaseAssets(tag).map(name => [name, 'a'.repeat(64)]));
    const record = { stable, tag, commit: 'b'.repeat(40), published: '2025-01-01T00:00:00Z', sha256 };
    const notice = previewNotice(record, stable);
    assert.ok(notice.includes(repository + '/releases/tag/' + tag));
    assert.ok(notice.includes(repository + '/tree/' + record.commit));
    assert.ok(notice.includes('/v0.29.0/guides/installation'));
    assert.doesNotMatch(previewNotice(record, 'v1.0.0'), /beta|rc|preview/);
    for (const patch of [{ stable: 'v0.28.0' }, { tag: 'v1.0.0' }, { commit: 'bad' }, { sha256: {} }]) {
      assert.throws(() => previewNotice({ ...record, ...patch }, stable), /Invalid preview/);
    }
    sha256['kardyn-' + tag + '-wasm32.tar.gz'] = 'bad';
    assert.throws(() => previewNotice(record, stable), /Invalid preview assets/);
  }
});
