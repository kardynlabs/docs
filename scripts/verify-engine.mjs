import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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
const actualVersion = run(['--version']).trim();
const expectedVersion = `kardyn ${version.slice(1)}`;
const allowedVersions = release.status === 'development' ? [expectedVersion, `kardyn ${latest.slice(1)}`] : [expectedVersion];
if (!allowedVersions.includes(actualVersion)) throw new Error(`Wrong engine version: got "${actualVersion}", expected ${allowedVersions.join(' or ')}`);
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
if (['v0.19.0', 'v0.20.0', 'v0.21.0', 'v0.22.0'].includes(version)) {
  const project = `${examples}/relay-garden`;
  const replay = `${project}/replay.json`;
  const out = '.verification/relay-garden';
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const fresh = `${out}/relay-garden`;
  run(['init', fresh, '--template', 'top-down-2d']);
  for (const file of ['scene.toml', 'script.ts', 'replay.json']) {
    if (!readFileSync(`${fresh}/${file}`).equals(readFileSync(`${project}/${file}`))) throw new Error(`Starter mismatch: ${file}`);
  }
  const report = JSON.parse(run(['validate', project, '--affected-by', 'script.ts', '--json']));
  if (report.schema_version !== 1 || !report.affected.includes('scene.toml')) throw new Error('Missing Relay Garden dependency');
  run(['package', project, '--replay', replay, '--verify', '--out', `${out}/bundle`]);
  run(['verify', `${out}/bundle`]);
  run(['export', '--native', project, '--name', 'relay-garden', '--out', `${out}/native`]);
  const executable = `${out}/native/relay-garden${process.platform === 'win32' ? '.exe' : ''}`;
  execFileSync(resolve(executable), ['--headless', '--ticks', '120', '--replay', replay], { env });
  const web = `${out}/web`;
  const args = ['export', '--web', project, '--out', web];
  run(args);
  const manifest = readFileSync(`${web}/manifest.json`);
  writeFileSync(`${web}/stale.txt`, 'old build');
  writeFileSync(`${fresh}/script.ts`, "import './missing';\n");
  let failed = false;
  try {
    execFileSync(resolve(binary), ['export', '--web', fresh, '--out', web, '--force'], { env, stdio: 'pipe' });
  } catch (error) {
    if (!error.stderr?.toString().includes('missing')) throw error;
    failed = true;
  }
  if (!failed || !manifest.equals(readFileSync(`${web}/manifest.json`)) || !existsSync(`${web}/stale.txt`)) throw new Error('Failed export did not preserve the existing site');
  run([...args, '--force']);
  if (existsSync(`${web}/stale.txt`) || !existsSync(`${web}/assets/script.js`) || !readFileSync(`${web}/index.html`, 'utf8').includes('data:image/svg+xml')) throw new Error('Incomplete web replacement');
  console.log('PASS: Relay Garden starter, native replay and safe web replacement');
}
if (extraExamples.includes('signal-drift')) {
  const project = `${examples}/signal-drift`;
  const replay = `${project}/replay.json`;
  const out = '.verification/signal-drift';
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const report = JSON.parse(run(['validate', project, '--affected-by', 'shared.ts', '--json']));
  if (report.schema_version !== 1 || !['scene.toml', 'arena.toml', 'summary.toml'].every(file => report.affected.includes(file))) {
    throw new Error('Missing Signal Drift multi-scene dependencies');
  }
  const replayArgs = [`${project}/scene.toml`, '--ticks', '420', '--replay', replay];
  run(['test', '--headless', ...replayArgs]);
  const snapshot = JSON.parse(run(['inspect', ...replayArgs]));
  if (!snapshot.hud.some(item => item.text === 'SIGNAL LOCKED')) throw new Error('Missing SIGNAL LOCKED in Signal Drift replay');
  run(['package', project, '--replay', replay, '--verify', '--out', `${out}/bundle`]);
  run(['verify', `${out}/bundle`]);
  run(['export', '--native', project, '--name', 'signal-drift', '--out', `${out}/native`]);
  const executable = `${out}/native/signal-drift${process.platform === 'win32' ? '.exe' : ''}`;
  execFileSync(resolve(executable), ['--headless', '--ticks', '420', '--replay', replay], { env });
  const web = `${out}/web`;
  run(['export', '--web', project, '--out', web]);
  if (!existsSync(`${web}/manifest.json`) || !readFileSync(`${web}/index.html`, 'utf8').includes('data:image/svg+xml')) {
    throw new Error('Incomplete Signal Drift web export');
  }
  console.log('PASS: Signal Drift multi-scene validation, 420-tick replay, bundle, native and web export');
}
if (version === 'v0.22.0') {
  const out = '.verification/signal-drift-template';
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const bad3d = `${out}/bad-3d`;
  let rejected3d = false;
  try {
    execFileSync(resolve(binary), ['init', bad3d, '--mode', '3d', '--template', 'signal-drift'], { env, stdio: 'pipe' });
  } catch {
    rejected3d = true;
  }
  if (!rejected3d || existsSync(bad3d)) throw new Error('--template signal-drift must reject --mode 3d without creating files');
  const fresh = `${out}/my-game`;
  run(['init', fresh, '--template', 'signal-drift']);
  for (const file of ['scene.toml', 'arena.toml', 'summary.toml', 'title.ts', 'arena.ts', 'summary.ts', 'shared.ts', 'replay.json', 'README.md', 'tsconfig.json', 'sdk/kardyn.d.ts', 'AGENTS.md', '.mcp.json']) {
    if (!existsSync(`${fresh}/${file}`)) throw new Error(`Missing signal-drift template file: ${file}`);
  }
  if (!readFileSync(`${fresh}/scene.toml`, 'utf8').includes('name = "my-game"')) throw new Error('signal-drift template did not bind scene name');
  if (JSON.parse(readFileSync(`${fresh}/replay.json`, 'utf8')).scene !== 'my-game') throw new Error('signal-drift template did not bind replay scene');
  for (const tsFile of ['title.ts', 'arena.ts', 'summary.ts', 'shared.ts']) {
    if (!readFileSync(`${fresh}/${tsFile}`, 'utf8').includes('./sdk/kardyn')) throw new Error(`signal-drift template did not rewrite SDK import in ${tsFile}`);
  }
  let overwriteBlocked = false;
  try {
    execFileSync(resolve(binary), ['init', fresh, '--template', 'signal-drift'], { env, stdio: 'pipe' });
  } catch {
    overwriteBlocked = true;
  }
  if (!overwriteBlocked) throw new Error('signal-drift template unexpectedly overwrote existing files without --force');
  const report = JSON.parse(run(['validate', fresh, '--affected-by', 'shared.ts', '--json']));
  if (report.schema_version !== 1 || !['scene.toml', 'arena.toml', 'summary.toml'].every(file => report.affected.includes(file))) {
    throw new Error('Missing signal-drift template multi-scene dependencies');
  }
  const replayArgs = [`${fresh}/scene.toml`, '--ticks', '420', '--replay', `${fresh}/replay.json`];
  run(['test', '--headless', ...replayArgs]);
  const snapshot = JSON.parse(run(['inspect', ...replayArgs]));
  if (!snapshot.hud.some(item => item.text === 'SIGNAL LOCKED') || !snapshot.hud.some(item => item.text === 'Score: 878')) {
    throw new Error('signal-drift template replay did not reach SIGNAL LOCKED / Score: 878');
  }
  const web = `${out}/dist`;
  run(['export', '--web', fresh, '--out', web, '--force']);
  if (!existsSync(`${web}/manifest.json`) || !readFileSync(`${web}/index.html`, 'utf8').includes('data:image/svg+xml')) {
    throw new Error('Incomplete signal-drift template web export');
  }
  console.log('PASS: kardyn init --template signal-drift smoke check, replay and web export');
}
if (extraExamples.includes('relay-arena')) {
  const project = `${examples}/relay-arena`;
  const replay = `${project}/replay.json`;
  const out = '.verification/relay-arena';
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const report = JSON.parse(run(['validate', project, '--affected-by', 'script.ts', '--json']));
  if (report.schema_version !== 1 || !report.affected.includes('scene.toml')) {
    throw new Error('Missing Relay Arena scene dependency');
  }
  const replayArgs = [`${project}/scene.toml`, '--ticks', '240', '--replay', replay];
  run(['test', '--headless', ...replayArgs]);
  const snapshot = JSON.parse(run(['inspect', ...replayArgs]));
  if (!snapshot.hud.some(item => item.text === 'ARENA COMPLETE')) throw new Error('Missing ARENA COMPLETE in Relay Arena replay');
  run(['package', project, '--replay', replay, '--verify', '--out', `${out}/bundle`]);
  run(['verify', `${out}/bundle`]);
  run(['export', '--native', project, '--name', 'relay-arena', '--out', `${out}/native`]);
  const executable = `${out}/native/relay-arena${process.platform === 'win32' ? '.exe' : ''}`;
  execFileSync(resolve(executable), ['--headless', '--ticks', '240', '--replay', replay], { env });
  const web = `${out}/web`;
  run(['export', '--web', project, '--out', web]);
  if (!existsSync(`${web}/manifest.json`) || !existsSync(`${web}/audio_stream.mjs`) || !readFileSync(`${web}/index.html`, 'utf8').includes('data:image/svg+xml')) {
    throw new Error('Incomplete Relay Arena web export');
  }
  console.log('PASS: Relay Arena validation, 240-tick replay, bundle, native and web export');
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
