import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { versions } from './versions.mjs';
const read = path => readFileSync(path, 'utf8');
const provenance = JSON.parse(read('vendor/v0.15.0/provenance.json'));
const digest = data => createHash('sha256').update(data).digest('hex');
test('v0.15.0 SDK, license and copied example material match tagged fingerprints', () => {
  assert.equal(provenance.commit, '74955d7e3b03b7bf4285ad32e592794a3ee7fd5b');
  for (const [local, upstream] of [
    ['vendor/v0.15.0/kardyn.d.ts', 'sdk/kardyn.d.ts'],
    ['vendor/v0.15.0/LICENSE', 'LICENSE'],
    ['examples/v0.15.0/caldera/assets/twilight_skybox.png', 'examples/sanctuary-3d/assets/twilight_skybox.png'],
    ['examples/v0.15.0/impact-lab/assets/courier.glb', 'examples/third-person-3d/assets/courier.glb'],
  ]) assert.equal(digest(readFileSync(local)), provenance.sha256[upstream], local);
  for (const [name, directory, entry] of [['caldera', 'sanctuary-3d', 'caldera'], ['impact-lab', 'third-person-3d', 'impact']]) {
    const scene = read(`examples/v0.15.0/${name}/scene.toml`).replace('path = "script.ts"', `path = "${entry}.ts"`);
    const script = read(`examples/v0.15.0/${name}/script.ts`).replace('./sdk/kardyn', '../../sdk/kardyn');
    assert.equal(digest(scene), provenance.sha256[`examples/${directory}/${entry}.toml`]);
    assert.equal(digest(script), provenance.sha256[`examples/${directory}/${entry}.ts`]);
  }
});
test('v0.15.0 remains explicitly pinned across install, SDK downloads and new guides', () => {
  assert.equal(versions.find(v => v.version === provenance.tag)?.sdkPath, '/sdk/v0.15.0');
  const installation = read('site/v0.15.0/guides/installation.md');
  assert.ok(installation.includes('KARDYN_VERSION=v0.15.0'));
  assert.ok(installation.includes('/v0.15.0/install.sh'));
  for (const guide of ['caldera', 'terrain', 'quality', 'streaming', 'profiling']) {
    const md = read(`site/v0.15.0/guides/${guide}.md`);
    for (const link of md.matchAll(/https:\/\/github\.com\/kardynlabs\/kardyn-engine\/[^\s)]+/g)) {
      assert.ok(link[0].includes('/v0.15.0/'), link[0]);
    }
    assert.doesNotMatch(md, /\/home\//);
  }
  const profile = read('site/v0.15.0/api/ParticleProfile.md');
  for (const member of ['coneDeg', 'wind', 'drag', 'sizeCurve', 'colorCurve']) assert.ok(profile.includes(`## ${member}`));
});
