import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const version = 'v0.18.0';
export const previewNotice = '::: warning In development\nThis v0.18.0 page describes an unreleased development snapshot. Use [v0.17.0](/v0.17.0/) for the latest published engine. Source links follow development and can change.\n:::\n\n';
export const digest = data => createHash('sha256').update(data).digest('hex');
const defaultDocsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
}
export function renderBrowserGuide(source, development) {
  if (!source.includes('## Export and play') || !source.includes('## Sparkshift Crystal Race')) throw new Error('Browser guide structure changed. Review the versioned guide before pinning.');
  let body = source.slice(source.indexOf('## Export and play'))
    .replaceAll('(v0.18.0.md)', '(./upgrade)')
    .replace('## Sparkshift Crystal Race', '## Local Sparkshift Crystal Race crossplay');
  if (development) {
    body = body.replace(/Run from the extracted desktop archive\.[^\n]*/, 'Run from the matching development checkout with the native Rust prerequisites. Rebuild the CLI after changing web modules. Use a new output directory for each export.')
      .replace('./kardyn export --web', 'cargo run --locked -p kardyn-cli --bin kardyn -- export --web')
      .replace(/This is a separate two-player example\.[^\n]*/, 'This is a separate two-player example. The published single-player maze demo stays independent. Run a native host from the matching development checkout with the opt-in WebSocket listener enabled.')
      .replace('./examples/sparkshift/sparkshift host', 'cargo run --locked -p kardyn-runtime --example sparkshift -- host')
      .replace('from the root of the matching extracted wasm32 archive or the same source checkout', 'from the same development checkout');
  }
  const intro = development ? 'This guide covers the v0.18.0 development player. v0.17.0 is the latest released version. There is no public v0.18.0 download or hosted preview verified by these docs.' : 'This guide covers the v0.18.0 browser player. Use the matching released CLI and SDK. No hosted Crystal Race service is supplied.';
  return '# Browser player in v0.18.0\n\n' + (development ? previewNotice : '') + intro + '\n\n' + body + '\nSee [upgrade notes](./upgrade), [export targets](./exports) and the [SDK reference](../api/).\n';
}
export function validatePublication(release) {
  if (release.tag_name !== version || release.draft !== false || release.prerelease !== false || !release.published_at || !Number.isFinite(Date.parse(release.published_at)) || release.html_url !== `https://github.com/kardynlabs/kardyn-engine/releases/tag/${version}`) {
    throw new Error('Provide GitHub release JSON for the published stable v0.18.0 release.');
  }
  if (!Array.isArray(release.assets) || !release.assets.length || !release.assets.every(asset => typeof asset.name === 'string' && asset.name.length && asset.size > 0 && asset.browser_download_url === `https://github.com/kardynlabs/kardyn-engine/releases/download/${version}/${asset.name}`)) {
    throw new Error('Published release metadata must contain nonempty downloadable assets.');
  }
  return { tag: release.tag_name, url: release.html_url, published_at: release.published_at, assets: release.assets.map(({ name, size, browser_download_url }) => ({ name, size, url: browser_download_url })) };
}
export function prepare({ development = false, releaseJson, check = false, docsRoot = defaultDocsRoot, engineRoot = resolve(docsRoot, '../kardyn-engine'), gitRead } = {}) {
  const read = path => readFileSync(join(docsRoot, path), 'utf8');
  const git = gitRead || (args => execFileSync('git', ['-C', engineRoot, ...args], { maxBuffer: 32e6 }));
  const write = (path, value) => {
    const target = join(docsRoot, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, value);
  };
  const existing = JSON.parse(read(`vendor/${version}/provenance.json`));
  if (development && releaseJson) throw new Error('Choose a development snapshot or published tag pinning.');
  if (development && existing.status === 'released') throw new Error('A published snapshot cannot be overwritten with development files.');
  // Resolve all inputs before any mutation. Never infer a tag from HEAD.
  const commit = development ? null : git(['rev-parse', '--verify', `refs/tags/${version}^{commit}`]).toString().trim();
  if (!development && existing.status === 'released' && existing.commit !== commit) throw new Error('The documented release tag changed. Review the source before replacing a published snapshot.');
  if (!development && !/^[a-f0-9]{40}$/.test(commit)) throw new Error('Could not resolve a complete release tag commit.');
  const publication = development ? null : validatePublication(JSON.parse(readFileSync(resolve(releaseJson || ''), 'utf8')));
  const baseCommit = development ? git(['rev-parse', 'HEAD']).toString().trim() : undefined;
  const paths = [...Object.keys(JSON.parse(read('vendor/v0.17.0/provenance.json')).sha256).map(path => path.replace('docs/v0.17.0.md', 'docs/v0.18.0.md')), 'docs/browser.md'];
  const sources = new Map();
  const pending = [];
  for (const path of paths) {
    if (development && !existsSync(join(engineRoot, path)) && path === 'docs/v0.18.0.md') { pending.push(path); continue; }
    sources.set(path, development ? readFileSync(join(engineRoot, path)) : git(['show', `${commit}:${path}`]));
  }
  const sdk = sources.get('sdk/kardyn.d.ts');
  const browserGuide = renderBrowserGuide(sources.get('docs/browser.md').toString(), development);
  const license = sources.get('LICENSE');
  const writes = new Map([[`vendor/${version}/kardyn.d.ts`, sdk], [`vendor/${version}/LICENSE`, license], [`vendor/${version}/browser.md`, sources.get('docs/browser.md')]]);
  if (sources.has('docs/v0.18.0.md')) writes.set(`vendor/${version}/release-notes.md`, sources.get('docs/v0.18.0.md'));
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
  for (const entry of readdirSync(join(docsRoot, `examples/${version}`), { withFileTypes: true }).filter(e => e.isDirectory())) {
    writes.set(`examples/${version}/${entry.name}/sdk/kardyn.d.ts`, sdk);
  }
  const provenance = {
    version, status: development ? 'development' : 'released',
    ...(development ? { base_commit: baseCommit, source: 'Sibling engine working tree. The base commit is context, not a release pin.', pending_sources: pending } : { tag: version, commit, source: `Sibling engine Git tag ${version}. Read from Git objects after publication.`, publication }),
    sha256: Object.fromEntries([...sources].map(([path, bytes]) => [path, digest(bytes)])),
    fixtures: transformations,
    retained_docs_fixtures: ['first-2d', 'first-3d', 'systems', 'initialization', 'network-offline', 'relay-garden/replay.json'],
  };
  writes.set(`site/${version}/guides/browser.md`, browserGuide);
  writes.set(`vendor/${version}/provenance.json`, JSON.stringify(provenance, null, 2) + '\n');
  if (!development) {
    // Preserve every previous version tree. Only the staged version and entry points change.
    for (const path of walk(join(docsRoot, `site/${version}`)).filter(p => p.endsWith('.md') && !p.includes('/api/'))) {
      let text = readFileSync(path, 'utf8').replace(previewNotice, '')
        .replaceAll('/blob/main/', `/blob/${version}/`).replaceAll('/tree/main/', `/tree/${version}/`).replaceAll('--branch main', `--branch ${version}`);
      if (path.endsWith('/upgrade.md')) text = text.replace('These notes prepare a development upgrade. Stay on [v0.17.0](/v0.17.0/) for released downloads until v0.18.0 publication is verified.', 'Use the [v0.18.0 installer and archives](./installation) with the matching SDK.');
      if (path.endsWith(`/${version}/index.md`)) text = text.replace('The SDK and copied upstream fixtures are development snapshots. No v0.18.0 release tag or assets are claimed here.', `The SDK and copied upstream fixtures are pinned to tag ${version}, commit \`${commit}\`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/${version}) and [source](https://github.com/kardynlabs/kardyn-engine/tree/${version}).`);
      writes.set(path.slice(docsRoot.length + 1), text);
    }
    writes.set(`site/${version}/guides/browser.md`, browserGuide);
    writes.set(`site/${version}/guides/installation.md`, read('scripts/templates/v018-installation.md'));
    const home = read('site/index.md').replaceAll('/v0.17.0/', '/v0.18.0/').replaceAll('pinned to v0.17.0', 'pinned to v0.18.0').replaceAll('Install v0.17.0', 'Install v0.18.0').replace('For local work on the unreleased browser player, read the [v0.18.0 browser development preview](/guide/browser-preview).', 'Read the [v0.18.0 browser guide](/v0.18.0/guides/browser) for export, renderer and crossplay limits.').replace(/\n\nThe staged \[v0\.18\.0 browser guide\][^\n]*\n?/g, '\n');
    writes.set('site/index.md', home);
    let versionPage = read('site/versions.md').replace('**Kardyn v0.17.0**', '**Kardyn v0.18.0**');
    if (!versionPage.includes('- [v0.18.0]')) versionPage = versionPage.replace('- [v0.17.0]', '- [v0.18.0](./v0.18.0/) · [Official release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.18.0)\n- [v0.17.0]');
    versionPage = versionPage.replace(/The separate \[v0\.18\.0 browser development preview\][^\n]*/, 'The [v0.18.0 browser guide](./v0.18.0/guides/browser) covers exports and host limits. Only verified releases appear in the release selector. Match the SDK, executable and examples to one release. Pin installation explicitly. Read the [upgrade guide](./v0.18.0/guides/upgrade) and [save compatibility](./v0.18.0/guides/save-compatibility).');
    writes.set('site/versions.md', versionPage);
    const readme = read('README.md').replace('Standalone static documentation with a staged **v0.18.0 development preview** and released **Kardyn v0.17.0,', 'Standalone static documentation for **Kardyn v0.18.0, v0.17.0,').replace('staged development guides and API. v0.17.0 remains the default until publication is verified.', 'released guides and API, pinned to the published v0.18.0 tag.').replace('The unversioned `/guide/browser-preview` page describes **unreleased v0.18.0 local development**, based on the engine checkout\'s `docs/browser.md`.', 'The unversioned `/guide/browser-preview` route points readers to the versioned v0.18.0 browser guide.');
    writes.set('README.md', readme);
    writes.set('site/guide/browser-preview.md', '# Browser player\n\nThe development preview is now documented in the versioned [v0.18.0 browser guide](/v0.18.0/guides/browser). Read the [upgrade guide](/v0.18.0/guides/upgrade) before moving an existing export. The [v0.17.0 docs](/v0.17.0/) retain the previous player contract.\n');
    for (const path of ['package.json', 'package-lock.json']) {
      const pkg = JSON.parse(read(path));
      pkg.version = '0.18.0';
      if (pkg.packages?.['']) pkg.packages[''].version = '0.18.0';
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
    if (args[i] === '--release-json') i++;
  }
  const index = args.indexOf('--release-json');
  if (!args.includes('--development') && (index < 0 || !args[index + 1])) throw new Error('Pass --development or --release-json /absolute/path/to/published-release.json.');
  console.log(JSON.stringify(prepare({ development: args.includes('--development'), releaseJson: index < 0 ? undefined : args[index + 1], check: args.includes('--check') })));
}
