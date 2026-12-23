import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { versions } from './versions.mjs';

const version = 'v0.16.0';
const read = path => readFileSync(path, 'utf8');
const provenance = JSON.parse(read(`vendor/${version}/provenance.json`));
const digest = data => createHash('sha256').update(data).digest('hex');

test('v0.16.0 SDK, license and Soundcheck match the release', () => {
  assert.equal(provenance.tag, version);
  assert.equal(provenance.commit, 'ac44c9bade5a754dead71e00540af71dae09fb4d');
  for (const path of ['sdk/kardyn.d.ts', 'LICENSE']) {
    assert.equal(digest(read(`vendor/${version}/${path.split('/').pop()}`)), provenance.sha256[path]);
  }
  for (const name of ['scene.toml', 'script.ts', 'replay.json', 'profile.toml', 'profile.ts', 'profile.json']) {
    const path = 'soundcheck-2d/' + name;
    const original = read(`examples/${version}/${path}`).replace('./sdk/kardyn', '../../sdk/kardyn');
    assert.equal(digest(original), provenance.sha256['examples/' + path], name);
  }
});

test('v0.16.0 guides, installer commands and starter replay stay pinned', () => {
  const release = versions.find(v => v.version === version);
  const guide = name => read(`site/${version}/guides/${name}.md`);
  for (const [slug] of release.guides) {
    for (const [, ref] of guide(slug).matchAll(/github\.com\/kardynlabs\/kardyn-engine\/(?:blob|tree)\/([^/]+)\//g)) {
      assert.equal(ref, version, slug);
    }
  }
  assert.match(guide('installation'), /KARDYN_VERSION=v0\.16\.0/);
  assert.match(guide('installation'), /v0\.16\.0\/install\.ps1/);
  assert.deepEqual(JSON.parse(guide('top-down-2d').split('```json\n')[1].split('```')[0]),
    JSON.parse(read(`${release.examples}/relay-garden/replay.json`)));
});
