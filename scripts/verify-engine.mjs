import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
const binary = process.env.KARDYN_BIN;
if (!binary) throw new Error('Set KARDYN_BIN to an absolute path to the official v0.12.0 executable.');
const env = { ...process.env, KARDYN_TELEMETRY: '0' };
function run(args) {
  const result = execFileSync(resolve(binary), args, { env, encoding: 'utf8', maxBuffer: 8e6 });
  console.log(`PASS: kardyn ${args.join(' ')}`);
  return result;
}
if (run(['--version']).trim() !== 'kardyn 0.12.0') throw new Error('Wrong engine version');
mkdirSync('.verification', { recursive: true });
for (const example of ['first-2d', 'first-3d', 'systems']) {
  run(['test', '--headless', `examples/${example}/scene.toml`, '--ticks', '120']);
}
run(['test', '--headless', 'examples/first-2d/scene.toml', '--ticks', '120', '--replay', 'examples/first-2d/replay.json']);
const badReplay = JSON.parse(readFileSync('examples/first-2d/replay.json', 'utf8'));
badReplay.seed = 999;
writeFileSync('.verification/wrong-seed.json', JSON.stringify(badReplay));
let rejected = false;
try { execFileSync(resolve(binary), ['test', '--headless', 'examples/first-2d/scene.toml', '--replay', '.verification/wrong-seed.json'], { env, stdio: 'pipe' }); } catch { rejected = true; }
if (!rejected) throw new Error('Mismatched replay unexpectedly accepted');
console.log('PASS: mismatched replay rejected');
for (const path of ['package', 'web', 'native']) rmSync(`.verification/${path}`, { recursive: true, force: true });
run(['package', 'examples/first-2d/scene.toml', '--verify', '--out', '.verification/package']);
run(['verify', '.verification/package']);
run(['export', '--web', 'examples/first-2d/scene.toml', '--out', '.verification/web']);
run(['export', '--native', 'examples/first-2d/scene.toml', '--out', '.verification/native']);
console.log('Runtime, replay, package verification and export generation passed. No window, GPU, browser, mobile toolchain or deployment was used.');
