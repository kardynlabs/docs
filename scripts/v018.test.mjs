import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, cpSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { documentedVersions, versions, previews, latest } from './versions.mjs';
import { prepare, validatePublication, digest } from './release-v018.mjs';
const read = path => readFileSync(path, 'utf8');
const version = 'v0.18.0';
const provenance = JSON.parse(read(`vendor/${version}/provenance.json`));
const released = provenance.status === 'released';
const guide = name => read(`site/${version}/guides/${name}.md`);

test('v0.18.0 snapshot is honest about development or tag-backed provenance', () => {
  assert.equal(provenance.version, version);
  for (const path of ['sdk/kardyn.d.ts', 'LICENSE']) assert.equal(digest(readFileSync(`vendor/${version}/${path.split('/').pop()}`)), provenance.sha256[path]);
  assert.equal(digest(readFileSync(`vendor/${version}/browser.md`)), provenance.sha256['docs/browser.md']);
  if (released) {
    assert.equal(provenance.tag, version);
    assert.match(provenance.commit, /^[a-f0-9]{40}$/);
    assert.equal(provenance.publication.tag, version);
    assert.ok(versions.some(v => v.version === version));
  } else {
    assert.equal(provenance.status, 'development');
    assert.equal(provenance.tag, undefined);
    assert.equal(provenance.commit, undefined);
    assert.equal(provenance.publication, undefined);
    assert.match(provenance.base_commit, /^[a-f0-9]{40}$/);
    assert.equal(latest, 'v0.17.0');
    assert.equal(previews[0].version, version);
    assert.ok(!versions.some(v => v.version === version));
    assert.match(read('site/index.md'), /link: \/v0\.17\.0\/guides\/quickstart/);
  }
  assert.ok(documentedVersions.some(v => v.version === version));
});

test('v0.18.0 upstream fixtures preserve only recorded transformations', () => {
  for (const { source, target, replacements } of provenance.fixtures) {
    let bytes = readFileSync(`examples/${version}/${target}`);
    if (replacements.length) {
      bytes = bytes.toString();
      for (const [from, to] of replacements.toReversed()) bytes = bytes.replaceAll(to, from);
    }
    assert.equal(digest(bytes), provenance.sha256[source], source);
  }
});

test('browser and upgrade guides cover migration and distinguish host limits', () => {
  assert.match(guide('browser'), /WebGPU, WebGL and then Canvas/);
  assert.match(guide('browser'), /simulated Canvas/);
  assert.match(guide('localization'), /browser player.*catalog API/);
  assert.match(guide('browser'), /A failed hook discards the writes/);
  assert.match(guide('browser'), /not atomic across crashes or concurrent tabs/);
  assert.match(guide('browser'), /host --ws 127\.0\.0\.1:47718/);
  assert.match(guide('browser'), /ordinary|normal/i);
  assert.match(guide('upgrade'), /origin and export directory/);
  assert.match(guide('upgrade'), /empty directory/);
  assert.match(guide('upgrade'), /same samples in the same order/);
  assert.match(guide('upgrade'), /loopback or a trusted private network/);
  assert.doesNotMatch(guide('exports'), /no native inventory, abilities, combat|skeletal animations are not reproduced/);
  if (!released) {
    assert.match(guide('browser'), /In development/);
    assert.doesNotMatch(guide('installation'), /raw\.githubusercontent\.com.*v0\.18\.0/);
    for (const file of readdirSync(`site/${version}/api`)) assert.match(read(`site/${version}/api/${file}`), /development/i);
  }
});

function fixtureRelease() {
  return { tag_name: version, draft: false, prerelease: false, published_at: '2026-01-01T00:00:00Z', html_url: `https://github.com/kardynlabs/kardyn-engine/releases/tag/${version}`, assets: [{ name: 'fixture.tar.gz', size: 1, browser_download_url: `https://github.com/kardynlabs/kardyn-engine/releases/download/${version}/fixture.tar.gz` }] };
}
test('cutover rejects drafts, wrong tags and absent assets', () => {
  assert.throws(() => validatePublication({ ...fixtureRelease(), draft: true }), /published stable/);
  assert.throws(() => validatePublication({ ...fixtureRelease(), prerelease: true }), /published stable/);
  assert.throws(() => validatePublication({ ...fixtureRelease(), tag_name: 'v0.17.0' }), /published stable/);
  assert.throws(() => validatePublication({ ...fixtureRelease(), assets: [] }), /nonempty/);
});

test('tag cutover reads Git objects, keeps prior trees and is repeatable', () => {
  const temp = mkdtempSync(join(tmpdir(), 'kardyn-docs-release-'));
  try {
    for (const path of ['site', 'scripts/templates', 'vendor', 'examples', 'README.md', 'package.json', 'package-lock.json']) cpSync(resolve(path), join(temp, path), { recursive: true, filter: source => !source.includes('/.vitepress/') });
    writeFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), JSON.stringify({ version, status: 'development' }));
    // Exercise the historical cutover with its own starting point, independent of the live home page.
    writeFileSync(join(temp, 'site/index.md'), 'link: /v0.17.0/guides/quickstart\n');
    const releaseJson = join(temp, 'published-release.json');
    writeFileSync(releaseJson, JSON.stringify(fixtureRelease()));
    const oldGuide = read('site/v0.17.0/guides/exports.md');
    const oldSdk = read('vendor/v0.17.0/kardyn.d.ts');
    // Synthetic Git object reader keeps this release-path test offline and independent of a sibling checkout.
    const sources = new Map(Object.keys(JSON.parse(read('vendor/v0.17.0/provenance.json')).sha256).map(path => [path.replace('docs/v0.17.0.md', 'docs/v0.18.0.md'), Buffer.from('fixture upstream text\n')]));
    sources.set('sdk/kardyn.d.ts', readFileSync(`vendor/${version}/kardyn.d.ts`));
    sources.set('LICENSE', readFileSync(`vendor/${version}/LICENSE`));
    sources.set('docs/browser.md', readFileSync(`vendor/${version}/browser.md`));
    for (const { source, target, replacements } of provenance.fixtures) {
      let bytes = readFileSync(`examples/${version}/${target}`);
      if (replacements.length) {
        bytes = bytes.toString();
        for (const [from, to] of replacements.toReversed()) bytes = bytes.replaceAll(to, from);
        bytes = Buffer.from(bytes);
      }
      sources.set(source, bytes);
    }
    const gitCalls = [];
    const gitRead = args => {
      gitCalls.push(args);
      if (args[0] === 'rev-parse') return Buffer.from('1'.repeat(40));
      const path = args[1].split(':').slice(1).join(':');
      assert.ok(sources.has(path), path);
      return sources.get(path);
    };
    const options = { docsRoot: temp, releaseJson, gitRead };
    const before = readFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), 'utf8');
    assert.throws(() => prepare({ ...options, gitRead: () => { throw new Error('missing tag'); } }), /missing tag/);
    assert.equal(readFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), 'utf8'), before);
    prepare({ ...options, check: true });
    assert.equal(readFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), 'utf8'), before);
    const first = prepare(options);
    const pinned = readFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), 'utf8');
    const second = prepare(options);
    assert.deepEqual(first, second);
    assert.equal(readFileSync(join(temp, 'vendor/v0.18.0/provenance.json'), 'utf8'), pinned);
    assert.equal(readFileSync(join(temp, 'site/v0.17.0/guides/exports.md'), 'utf8'), oldGuide);
    assert.equal(readFileSync(join(temp, 'vendor/v0.17.0/kardyn.d.ts'), 'utf8'), oldSdk);
    assert.ok(gitCalls.some(args => args.includes('refs/tags/v0.18.0^{commit}')));
    assert.ok(gitCalls.filter(args => args[0] === 'show').every(args => args[1].startsWith('1'.repeat(40) + ':')));
    assert.equal(JSON.parse(pinned).status, 'released');
    assert.throws(() => prepare({ ...options, gitRead: () => Buffer.from('2'.repeat(40)) }), /release tag changed/);
    assert.match(readFileSync(join(temp, 'site/index.md'), 'utf8'), /link: \/v0\.18\.0\/guides\/quickstart/);
    assert.doesNotMatch(readFileSync(join(temp, 'site/index.md'), 'utf8'), /in development|unreleased/);
    assert.doesNotMatch(readFileSync(join(temp, 'site/v0.18.0/guides/browser.md'), 'utf8'), /In development|no public v0\.18\.0 download/);
    assert.match(readFileSync(join(temp, 'site/v0.18.0/guides/installation.md'), 'utf8'), /KARDYN_VERSION=v0\.18\.0/);
    assert.equal(JSON.parse(readFileSync(join(temp, 'package.json'), 'utf8')).version, '0.18.0');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});
