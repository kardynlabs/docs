import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { documentedVersions as versions, latest, exampleNames } from './versions.mjs';
const version = process.env.KARDYN_VERSION || latest;
const release = versions.find(v => v.version === version);
if (!release) throw new Error('Choose a documented KARDYN_VERSION');
const { examples, extraExamples = [] } = release;
const binary = process.env.KARDYN_BIN;
if (!binary) throw new Error('Set KARDYN_BIN to an absolute path to the matching official executable.');
const env = { ...process.env, KARDYN_TELEMETRY: '0' };
function run(args) {
  const result = execFileSync(resolve(binary), args, { env, encoding: 'utf8', maxBuffer: 8e6 });
  console.log(`PASS: kardyn ${args.join(' ')}`);
  return result;
}
if (run(['--version']).trim() !== `kardyn ${version.slice(1)}`) throw new Error('Wrong engine version');
if (version !== 'v0.12.0') {
  for (const name of [...exampleNames, ...extraExamples]) run(['validate', `${examples}/${name}`, '--json']);
}
mkdirSync('.verification', { recursive: true });
for (const example of [...exampleNames, ...extraExamples]) {
  run(['test', '--headless', `${examples}/${example}/scene.toml`, '--ticks', '120']);
}
run(['test', '--headless', `${examples}/first-2d/scene.toml`, '--ticks', '120', '--replay', `${examples}/first-2d/replay.json`]);
const badReplay = JSON.parse(readFileSync(`${examples}/first-2d/replay.json`, 'utf8'));
badReplay.seed = 999;
writeFileSync('.verification/wrong-seed.json', JSON.stringify(badReplay));
let rejected = false;
try { execFileSync(resolve(binary), ['test', '--headless', `${examples}/first-2d/scene.toml`, '--replay', '.verification/wrong-seed.json'], { env, stdio: 'pipe' }); } catch { rejected = true; }
if (!rejected) throw new Error('Mismatched replay unexpectedly accepted');
console.log('PASS: mismatched replay rejected');
for (const path of ['package', 'web', 'native']) rmSync(`.verification/${path}`, { recursive: true, force: true });
run(['package', `${examples}/first-2d/scene.toml`, '--verify', '--out', '.verification/package']);
run(['verify', '.verification/package']);
run(['export', '--web', `${examples}/first-2d/scene.toml`, '--out', '.verification/web']);
run(['export', '--native', `${examples}/first-2d/scene.toml`, '--out', '.verification/native']);

if (extraExamples.includes('soundcheck-2d')) {
  for (const [scene, replay, ticks, expected] of [
    ['relay-garden/scene', 'relay-garden/replay', 120, 'Score: 2'],
    ['soundcheck-2d/scene', 'soundcheck-2d/replay', 120, 'Master'],
    ['soundcheck-2d/profile', 'soundcheck-2d/profile', 90, 'Hola, Renée'],
  ]) {
    const args = [`${examples}/${scene}.toml`, '--ticks', String(ticks), '--replay', `${examples}/${replay}.json`];
    run(['test', '--headless', ...args]);
    const snapshot = JSON.parse(run(['inspect', ...args]));
    if (!snapshot.hud.some(item => item.text === expected)) throw new Error(`Missing ${expected} in ${scene}`);
  }
}
if (extraExamples.includes('caldera')) {
  const report = JSON.parse(run(['bench', `${examples}/caldera/scene.toml`, '--ticks', '60', '--warmup', '1', '--samples', '3']));
  if (report.schema_version !== 1 || !report.profiling?.simulation_ms || !report.memory) throw new Error('Missing profiling sections');
  writeFileSync('.verification/caldera-sim.json', JSON.stringify(report, null, 2));
  rmSync('.verification/caldera-package', { recursive: true, force: true });
  run(['package', `${examples}/caldera/scene.toml`, '--verify', '--out', '.verification/caldera-package']);
  run(['verify', '.verification/caldera-package']);
  run(['test', '--headless', '.verification/caldera-package/scene.toml', '--ticks', '120']);
  writeFileSync('.verification/caldera-inspect.json', run(['inspect', `${examples}/caldera/scene.toml`, '--ticks', '60', '--physics-debug']));
}
console.log('Runtime, replay, package verification and export generation passed. No window, GPU, browser, mobile toolchain or deployment was used.');
