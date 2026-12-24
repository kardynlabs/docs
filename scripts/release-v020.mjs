import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join, isAbsolute, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { developmentNotice, renderApi } from './generate-api.mjs';

export const version = 'v0.20.0';
export const previewNotice = developmentNotice(version, 'v0.19.0');
export const digest = data => createHash('sha256').update(data).digest('hex');
export const expectedReleaseAssets = [
  'kardyn-release.pub',
  `kardyn-${version}-aarch64-apple-darwin.sig`,
  `kardyn-${version}-aarch64-apple-darwin.tar.gz`,
  `kardyn-${version}-aarch64-apple-darwin.tar.gz.sha256`,
  `kardyn-${version}-wasm32.tar.gz`,
  `kardyn-${version}-wasm32.tar.gz.sha256`,
  `kardyn-${version}-x86_64-apple-darwin.sig`,
  `kardyn-${version}-x86_64-apple-darwin.tar.gz`,
  `kardyn-${version}-x86_64-apple-darwin.tar.gz.sha256`,
  `kardyn-${version}-x86_64-pc-windows-msvc.sig`,
  `kardyn-${version}-x86_64-pc-windows-msvc.zip`,
  `kardyn-${version}-x86_64-pc-windows-msvc.zip.sha256`,
  `kardyn-${version}-x86_64-unknown-linux-gnu.sig`,
  `kardyn-${version}-x86_64-unknown-linux-gnu.tar.gz`,
  `kardyn-${version}-x86_64-unknown-linux-gnu.tar.gz.sha256`,
];
const defaultDocsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
}
export function renderBrowserGuide(source, development) {
  if (!source.includes('## Export and play') || !source.includes('## Re-export Relay Garden') || !source.includes('## Sparkshift Crystal Race') || !source.includes('## Hosted script sessions')) {
    throw new Error('Browser guide structure changed. Review the versioned guide before pinning.');
  }
  let body = source.slice(source.indexOf('## Export and play'))
    .replaceAll('(v0.19.0.md#verify-relay-garden-end-to-end)', '(./top-down-2d)')
    .replaceAll('(v0.20.0.md)', '(./upgrade)')
    .replaceAll('(v0.19.0.md)', '(/v0.19.0/guides/upgrade)')
    .replaceAll('(project-validation.md)', '(./project-validation)')
    .replace('vote for a rematch with Enter and', 'vote for a rematch with Enter or NumpadEnter and')
    .replace('## Sparkshift Crystal Race', '## Local Sparkshift Crystal Race crossplay');
  if (development) {
    body = body.replace(/Run from the extracted desktop archive\.[^\n]*/, 'Run from the matching development checkout with the native Rust prerequisites. Rebuild the CLI after changing web modules. Use a fresh directory for the first export.')
      .replace('./kardyn export --web', 'cargo run --locked -p kardyn-cli --bin kardyn -- export --web')
      .replace(/This is a separate two-player example\.[^\n]*/, 'This is a separate two-player example. The published single-player maze demo stays independent. Run a native host from the matching development checkout with the opt-in WebSocket listener enabled.')
      .replace('./examples/sparkshift/sparkshift host', 'cargo run --locked -p kardyn-runtime --example sparkshift -- host')
      .replace('from the root of the matching extracted wasm32 archive or the same source checkout', 'from the same development checkout')
      .replace('kardyn host examples/signal-drift', 'cargo run --locked -p kardyn-cli --bin kardyn -- host examples/signal-drift');
  }
  const intro = 'The CLI embeds the browser modules at build time. Rebuild it after changing `web/`. Web exports include an inline SVG favicon so the browser can skip a separate `/favicon.ico` request. v0.20.0 adds synthesized `frequency_hz` Web Audio cues, 2D and 3D physics joints (`revolute`, `fixed`, `distance`), and `kardyn host` with `?ws=` script multiplayer.';
  return '# Browser player in v0.20.0\n\n' + (development ? previewNotice : '') + intro + '\n\n' + body + '\nSee [upgrade notes](./upgrade), [Signal Drift](./signal-drift), [export targets](./exports) and the [SDK reference](../api/).\n';
}
export function validatePublication(release) {
  if (release?.tag_name !== version || release.draft !== false || release.prerelease !== false || !release.published_at || !Number.isFinite(Date.parse(release.published_at)) || release.html_url !== `https://github.com/kardynlabs/kardyn-engine/releases/tag/${version}`) {
    throw new Error('Provide GitHub release JSON for the published stable v0.20.0 release.');
  }
  if (!Array.isArray(release.assets) || !release.assets.length || !release.assets.every(asset => typeof asset?.name === 'string' && asset.name.trim() && Number.isSafeInteger(asset.size) && asset.size > 0 && asset.browser_download_url === `https://github.com/kardynlabs/kardyn-engine/releases/download/${version}/${asset.name}`)) {
    throw new Error('Published release metadata must contain nonempty downloadable assets.');
  }
  const names = release.assets.map(asset => asset.name);
  const unique = new Set(names);
  if (unique.size !== names.length) {
    throw new Error('Published release metadata contains duplicate assets.');
  }
  const missing = expectedReleaseAssets.filter(name => !unique.has(name));
  const extra = names.filter(name => !expectedReleaseAssets.includes(name));
  if (missing.length || extra.length) {
    throw new Error(`Published release assets must match the exact 15-asset ${version} layout (missing: ${missing.join(', ') || 'none'}; unexpected: ${extra.join(', ') || 'none'}).`);
  }
  return { tag: release.tag_name, url: release.html_url, published_at: release.published_at, assets: release.assets.map(({ name, size, browser_download_url }) => ({ name, size, url: browser_download_url })) };
}
export function prepare({ development = false, releaseJson, check = false, docsRoot = defaultDocsRoot, engineRoot = resolve(docsRoot, '../kardyn-engine'), gitRead } = {}) {
  const read = path => readFileSync(join(docsRoot, path), 'utf8');
  const git = gitRead || (args => execFileSync('git', ['-C', engineRoot, ...args], { maxBuffer: 32e6 }));
  const write = (path, value) => {
    const target = join(docsRoot, path);
    if (existsSync(target) && readFileSync(target).equals(Buffer.from(value))) return;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, value);
  };
  const existing = JSON.parse(read(`vendor/${version}/provenance.json`));
  if (development && releaseJson) throw new Error('Choose a development snapshot or published tag pinning.');
  if (development && existing.status === 'released') throw new Error('A published snapshot cannot be overwritten with development files.');
  if (!development && !isAbsolute(releaseJson || '')) throw new Error('Pass --release-json with an absolute path to the published release JSON.');
  const publication = development ? null : validatePublication(JSON.parse(readFileSync(releaseJson, 'utf8')));
  // Resolve all inputs before any mutation. Never infer a tag from HEAD.
  const commit = development ? null : git(['rev-parse', '--verify', `refs/tags/${version}^{commit}`]).toString().trim();
  if (!development && existing.status === 'released' && existing.commit !== commit) throw new Error('The documented release tag changed. Review the source before replacing a published snapshot.');
  if (!development && !/^[a-f0-9]{40}$/.test(commit)) throw new Error('Could not resolve a complete release tag commit.');
  const baseCommit = development ? git(['rev-parse', 'HEAD']).toString().trim() : undefined;
  const signalDriftFiles = ['scene.toml', 'title.ts', 'arena.toml', 'arena.ts', 'summary.toml', 'summary.ts', 'shared.ts', 'replay.json'];
  const paths = [
    ...Object.keys(JSON.parse(read('vendor/v0.19.0/provenance.json')).sha256).map(path => path.replace('docs/v0.19.0.md', 'docs/v0.20.0.md')),
    'docs/signal-drift.md',
    ...signalDriftFiles.map(name => `examples/signal-drift/${name}`),
  ];
  const sources = new Map();
  for (const path of paths) {
    sources.set(path, development ? readFileSync(join(engineRoot, path)) : git(['show', `${commit}:${path}`]));
  }
  const sdk = sources.get('sdk/kardyn.d.ts');
  const browserGuide = renderBrowserGuide(sources.get('docs/browser.md').toString(), development);
  const license = sources.get('LICENSE');
  const writes = new Map([
    [`vendor/${version}/kardyn.d.ts`, sdk],
    [`vendor/${version}/LICENSE`, license],
    [`vendor/${version}/browser.md`, sources.get('docs/browser.md')],
    [`vendor/${version}/release-notes.md`, sources.get('docs/v0.20.0.md')],
    [`vendor/${version}/signal-drift.md`, sources.get('docs/signal-drift.md')],
  ]);
  const transformations = [];
  function fixture(upstream, target, replacements = []) {
    let data = sources.get(upstream);
    if (replacements.length) {
      data = data.toString();
      for (const [from, to] of replacements) {
        if (!data.includes(from)) throw new Error(`Upstream fixture changed. Review transformation for ${upstream}.`);
        data = data.replaceAll(from, to);
      }
    }
    writes.set(`examples/${version}/${target}`, data);
    transformations.push({ source: upstream, target, replacements });
  }
  for (const [name, directory, entry, asset] of [['caldera', 'sanctuary-3d', 'caldera', 'twilight_skybox.png'], ['impact-lab', 'third-person-3d', 'impact', 'courier.glb']]) {
    fixture(`examples/${directory}/${entry}.toml`, `${name}/scene.toml`, [[`path = "${entry}.ts"`, 'path = "script.ts"']]);
    fixture(`examples/${directory}/${entry}.ts`, `${name}/script.ts`, [['../../sdk/kardyn', './sdk/kardyn']]);
    fixture(`examples/${directory}/assets/${asset}`, `${name}/assets/${asset}`);
  }
  for (const name of ['scene.toml', 'script.ts', 'replay.json', 'profile.toml', 'profile.ts', 'profile.json']) {
    fixture(`examples/soundcheck-2d/${name}`, `soundcheck-2d/${name}`, name.endsWith('.ts') ? [['../../sdk/kardyn', './sdk/kardyn']] : []);
  }
  for (const name of ['scene.toml', 'script.ts']) {
    fixture(`crates/kardyn-cli/templates/top-down-2d/${name}`, `relay-garden/${name}`, name === 'scene.toml' ? [['name = __PROJECT_NAME__', 'name = "relay-garden"']] : []);
  }
  for (const name of signalDriftFiles) {
    fixture(`examples/signal-drift/${name}`, `signal-drift/${name}`, name.endsWith('.ts') ? [['../../sdk/kardyn', './sdk/kardyn']] : []);
  }
  // The CLI constructs this replay in Rust, outside the two template files.
  const initializer = 'crates/kardyn-cli/src/init.rs';
  const literal = sources.get(initializer).toString().match(/let replay = serde_json::json!\((\{[\s\S]*?\})\);/);
  if (!literal || !literal[1].includes('"scene": project_name')) throw new Error('Review the upstream Relay Garden replay initializer.');
  const replay = JSON.parse(literal[1].replace('"scene": project_name', '"scene": "relay-garden"'));
  // Match serde_json's sorted keys and pretty printing.
  const sorted = (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
    : value;
  writes.set(`examples/${version}/relay-garden/replay.json`, JSON.stringify(replay, sorted, 2));
  for (const entry of readdirSync(join(docsRoot, `examples/${version}`), { withFileTypes: true }).filter(e => e.isDirectory())) {
    writes.set(`examples/${version}/${entry.name}/sdk/kardyn.d.ts`, sdk);
  }
  const provenance = {
    version, status: development ? 'development' : 'released',
    ...(development ? { base_commit: baseCommit, source: 'Sibling engine working tree. The base commit is context, not a release pin.', pending_sources: [] } : { tag: version, commit, source: `Sibling engine Git tag ${version}. Read from Git objects after publication.`, publication }),
    sha256: Object.fromEntries([...sources].map(([path, bytes]) => [path, digest(bytes)])),
    fixtures: transformations,
    retained_docs_fixtures: ['first-2d', 'first-3d', 'systems', 'initialization', 'network-offline'],
    generated_replay: { source: initializer, target: 'relay-garden/replay.json', project_name: 'relay-garden' },
  };
  writes.set(`site/${version}/guides/browser.md`, browserGuide);
  writes.set(`vendor/${version}/provenance.json`, JSON.stringify(provenance, null, 2) + '\n');
  const { pages } = renderApi({ version, sdkPath: `/sdk/${version}`, status: provenance.status }, sdk.toString(), license, previewNotice);
  for (const [path, data] of pages) writes.set(path, data);
  if (!development) {
    for (const path of walk(join(docsRoot, `site/${version}`))) {
      const key = relative(docsRoot, path).replaceAll('\\', '/');
      if (!key.endsWith('.md') || key.includes('/api/') || writes.has(key)) continue;
      let text = read(key).replace(previewNotice, '')
        .replaceAll('/blob/main/', `/blob/${version}/`).replaceAll('/tree/main/', `/tree/${version}/`).replaceAll('--branch main', `--branch ${version}`);
      if (key === `site/${version}/index.md`) text = text.replace(/^The SDK and copied upstream fixtures .*$/m, `The SDK and copied upstream fixtures are pinned to tag ${version}, commit \`${commit}\`. See the [release](${publication.url}) and [source](https://github.com/kardynlabs/kardyn-engine/tree/${version}).`);
      writes.set(key, text);
    }
    writes.set(`site/${version}/guides/installation.md`, read('scripts/templates/v020-installation.md'));
    const home = read('site/index.md').replaceAll('v0.19.0', version)
      .replace(/## v0\.20\.0 development preview\n\n[^\n]*/, '## Signal Drift across desktop and browser\n\n[Build and verify Signal Drift](/v0.20.0/guides/signal-drift). Play synthesized Web Audio cues, browser physics joints and opt-in `kardyn host` multiplayer with `?ws=`. Read the [upgrade notes](/v0.20.0/guides/upgrade) for existing projects.');
    writes.set('site/index.md', home);
    let versionPage = read('site/versions.md').replace('**Kardyn v0.19.0**', '**Kardyn v0.20.0**')
      .replace(/## In development for v0\.20\.0\n\n[^\n]*\n\n/, '')
      .replace(/^The \[v0\.19\.0 browser guide\].*$/m, line => line.replaceAll('v0.19.0', version));
    if (!versionPage.includes('- [v0.20.0]')) versionPage = versionPage.replace('- [v0.19.0]', `- [${version}](./${version}/) · [Official release](${publication.url})\n- [v0.19.0]`);
    writes.set('site/versions.md', versionPage);
    writes.set('site/guide/v020-preview.md', '# Signal Drift, browser audio, joints and hosted multiplayer\n\nRead the [v0.20.0 upgrade guide](/v0.20.0/guides/upgrade) for migration notes, follow the [Signal Drift walkthrough](/v0.20.0/guides/signal-drift) to verify the three-scene slice, or open the [v0.20.0 browser guide](/v0.20.0/guides/browser) for audio synthesis, physics joints and `kardyn host` multiplayer.\n');
    const readme = read('README.md')
      .replace('**v0.19.0** is the current release.', '**v0.20.0** is the current release.')
      .replace(/^- `site\/v0\.20\.0\/`.*$/m, '- `site/v0.20.0/` contains the released guides and API pinned to the published tag.')
      .replace('Use the official v0.19.0', 'Use the official v0.20.0')
      .replace('KARDYN_VERSION=v0.19.0', 'KARDYN_VERSION=v0.20.0')
      .replace('For v0.19.0 the script', 'For v0.20.0 the script')
      .replace('runs nine headless projects', 'runs ten headless projects')
      .replace(/^The v0\.20\.0 SDK.*$/m, `The v0.20.0 SDK, license and copied fixtures are pinned to engine commit \`${commit}\`. See \`vendor/v0.20.0/provenance.json\` for source hashes and publication metadata.`)
      .replace('Download the current SDK from `/sdk/v0.19.0/`', 'Download the current SDK from `/sdk/v0.20.0/`')
      .replace(/^For a development refresh,.*\n\n/m, '')
      .replace(/^\[v0\.19\.0 source\].*$/m, `[${version} source](https://github.com/kardynlabs/kardyn-engine/tree/${version}) · [${version} release](${publication.url})`);
    writes.set('README.md', readme);
    for (const path of ['package.json', 'package-lock.json']) {
      const pkg = JSON.parse(read(path));
      pkg.version = version.slice(1);
      if (pkg.packages?.['']) pkg.packages[''].version = pkg.version;
      writes.set(path, JSON.stringify(pkg, null, 2) + '\n');
    }
  }
  if (!check) for (const [path, data] of writes) write(path, data);
  return { status: provenance.status, commit: commit || null, files: writes.size, check };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const allowed = ['--development', '--release-json', '--check'];
  for (let i = 0; i < args.length; i++) {
    if (!allowed.includes(args[i])) throw new Error(`Unknown argument ${args[i]}`);
    if (args[i] === '--release-json' && !isAbsolute(args[++i] || '')) throw new Error('Pass --release-json with an absolute path to the published release JSON.');
  }
  const index = args.indexOf('--release-json');
  if (!args.includes('--development') && (index < 0 || !args[index + 1])) throw new Error('Pass --development or --release-json /absolute/path/to/published-release.json.');
  console.log(JSON.stringify(prepare({ development: args.includes('--development'), releaseJson: index < 0 ? undefined : args[index + 1], check: args.includes('--check') })));
}
