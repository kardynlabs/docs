import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { versions, latest } from './versions.mjs';

const version = 'v0.17.0';
const read = path => readFileSync(path, 'utf8');
const provenance = JSON.parse(read(`vendor/${version}/provenance.json`));
const digest = data => createHash('sha256').update(data).digest('hex');
const guide = name => read(`site/${version}/guides/${name}.md`);

test('v0.17.0 SDK, license and fixtures match tagged fingerprints', () => {
  assert.equal(provenance.tag, version);
  assert.equal(provenance.commit, '440b99b2c38ddf8344437981f2688ce7e91c7ee7');
  for (const path of ['sdk/kardyn.d.ts', 'LICENSE']) {
    assert.equal(digest(readFileSync(`vendor/${version}/${path.split('/').pop()}`)), provenance.sha256[path]);
  }
  for (const [name, directory, entry, asset] of [
    ['caldera', 'sanctuary-3d', 'caldera', 'twilight_skybox.png'],
    ['impact-lab', 'third-person-3d', 'impact', 'courier.glb'],
  ]) {
    const scene = read(`examples/${version}/${name}/scene.toml`).replace('path = "script.ts"', `path = "${entry}.ts"`);
    const script = read(`examples/${version}/${name}/script.ts`).replace('./sdk/kardyn', '../../sdk/kardyn');
    assert.equal(digest(scene), provenance.sha256[`examples/${directory}/${entry}.toml`]);
    assert.equal(digest(script), provenance.sha256[`examples/${directory}/${entry}.ts`]);
    assert.equal(digest(readFileSync(`examples/${version}/${name}/assets/${asset}`)), provenance.sha256[`examples/${directory}/assets/${asset}`]);
  }
  for (const name of ['scene.toml', 'script.ts', 'replay.json', 'profile.toml', 'profile.ts', 'profile.json']) {
    const path = 'soundcheck-2d/' + name;
    assert.equal(digest(read(`examples/${version}/${path}`).replace('./sdk/kardyn', '../../sdk/kardyn')), provenance.sha256['examples/' + path]);
  }
  for (const name of ['scene.toml', 'script.ts']) {
    const source = read(`examples/${version}/relay-garden/${name}`).replace('name = "relay-garden"', 'name = __PROJECT_NAME__');
    assert.equal(digest(source), provenance.sha256[`crates/kardyn-cli/templates/top-down-2d/${name}`], name);
  }
});

test('v0.17.0 becomes latest while older routes and SDKs remain registered', () => {
  assert.equal(latest, JSON.parse(read('vendor/v0.18.0/provenance.json')).status === 'released' ? 'v0.18.0' : version);
  assert.deepEqual(versions.filter(v => v.version !== 'v0.18.0').map(v => v.version), [version, 'v0.16.0', 'v0.15.0', 'v0.14.0', 'v0.13.0', 'v0.12.0']);
  assert.equal(versions.find(v => v.version === version).sdkPath, '/sdk/v0.17.0');
  assert.equal(versions.at(-1).sdkPath, '/sdk');
  assert.match(read('site/index.md'), new RegExp(`link: /${latest.replaceAll('.', '\\.')}/guides/quickstart`));
  assert.match(guide('installation'), /KARDYN_VERSION=v0\.17\.0/);
  assert.match(guide('installation'), /defaults to v0\.16\.0/);
  assert.match(guide('installation'), /v0\.17\.0\/install\.ps1/);
  for (const [slug] of versions.find(v => v.version === version).guides) {
    for (const [, ref] of guide(slug).matchAll(/github\.com\/kardynlabs\/kardyn-engine\/(?:blob|tree)\/([^/]+)\//g)) {
      assert.equal(ref, version, slug);
    }
  }
  assert.deepEqual(JSON.parse(guide('top-down-2d').split('```json\n')[1].split('```')[0]),
    JSON.parse(read(`examples/${version}/relay-garden/replay.json`)));
});

test('network reference documents the hosted contract and checked offline fixture', () => {
  assert.match(read(`site/${version}/api/WorldApi.md`), /## network/);
  for (const name of ['NetworkApi', 'NetworkSnapshot', 'NetworkInput', 'NetworkPlayerInput']) {
    assert.match(read(`site/${version}/api/${name}.md`), new RegExp(`# ${name}`));
  }
  assert.match(read(`site/${version}/api/index.md`), /hosted script session guide/);
  assert.match(guide('network-scripting'), /ordinary CLI scene starts offline/);
  assert.match(guide('network-scripting'), /<<< .*network-offline\/script\.ts/);
  assert.ok(versions.find(v => v.version === version).extraExamples.includes('network-offline'));
  assert.match(guide('multiplayer'), /\.\/examples\/sparkshift\/sparkshift host --bot/);
  assert.match(guide('multiplayer'), /trusted private LAN/);
  assert.match(guide('multiplayer'), /separate single-player browser game/);
});

test('browser preview is visible, unreleased and separate from released support', () => {
  const preview = read('site/guide/browser-preview.md');
  if (latest === 'v0.18.0') {
    assert.match(preview, /versioned \[v0\.18\.0 browser guide\]/);
    return;
  }
  assert.match(preview, /v0\.18\.0 development/);
  assert.match(preview, /v0\.17\.0 is the latest released version/);
  assert.match(preview, /no public v0\.18\.0 download or hosted preview/);
  assert.match(preview, /simulated Canvas/);
  assert.match(preview, /staged, discarded if the hook fails/);
  assert.match(preview, /across browser tabs or crashes/);
  assert.doesNotMatch(preview, /https?:\/\/[^\s)]*(?:releases\/(?:tag|download)\/v0\.18|\/tree\/v0\.18|\/blob\/v0\.18)/);
  assert.doesNotMatch(preview, /\]\(https?:\/\/[^\s)]*(?:sparkshift\.html|browser-preview)[^\s)]*\)/);
  assert.match(read('site/index.md'), /\/guide\/browser-preview/);
  assert.match(read('site/.vitepress/config.mts'), /link: '\/guide\/browser-preview'/);
  assert.match(guide('exports'), /no native inventory, abilities, combat, NPCs, animation graphs/);
  assert.ok(versions.every(v => v.version !== 'v0.18.0'));
});
