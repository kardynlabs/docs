import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { renderApi } from './generate-api.mjs';
import { versions } from './versions.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const repository = 'https://github.com/kardynlabs/kardyn-engine';
const registryPath = 'scripts/published-releases.json';
const legacyVersion = 'v0.23.0';
const stableTag = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const fullCommit = /^[a-f0-9]{40}$/;
const json = value => JSON.stringify(value, null, 2) + '\n';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function releaseAssets(version) {
  return ['kardyn-release.pub', ...[
    ['aarch64-apple-darwin', 'tar.gz'], ['x86_64-apple-darwin', 'tar.gz'],
    ['x86_64-pc-windows-msvc', 'zip'], ['x86_64-unknown-linux-gnu', 'tar.gz'], ['wasm32', 'tar.gz'],
  ].flatMap(([platform, extension]) => {
    const stem = `kardyn-${version}-${platform}`;
    return [`${stem}.${extension}`, `${stem}.${extension}.sha256`, ...(platform === 'wasm32' ? [] : [`${stem}.sig`])];
  })].sort();
}

export function validatePublication(release, version, tagCommit) {
  const url = `${repository}/releases/tag/${version}`;
  if (!stableTag.test(version) || release?.tag_name !== version || release.html_url !== url || release.draft !== false || release.prerelease !== false) {
    throw new Error(`Supply the official GitHub REST response for the published stable ${version} release.`);
  }
  const time = release.published_at;
  const date = new Date(time);
  if (typeof time !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(time) || !Number.isFinite(+date) || date > Date.now() || date.toISOString().slice(0, 19) !== time.slice(0, 19)) {
    throw new Error('The release needs a valid, non-future published_at timestamp.');
  }
  if (typeof release.target_commitish !== 'string' || !release.target_commitish.trim() || (fullCommit.test(release.target_commitish) && release.target_commitish !== tagCommit)) {
    throw new Error('The release target must agree with the verified tag when GitHub returns a commit SHA.');
  }
  if (!Array.isArray(release.assets) || !release.assets.every(asset =>
    typeof asset?.name === 'string' && Number.isSafeInteger(asset.size) && asset.size > 0 && asset.state === 'uploaded' &&
    asset.browser_download_url === `${repository}/releases/download/${version}/${asset.name}`)) {
    throw new Error('The release needs uploaded assets with positive sizes and official download URLs.');
  }
  const byName = new Map(release.assets.map(asset => [asset.name, asset]));
  const expected = releaseAssets(version);
  if (release.assets.length !== expected.length || !expected.every(name => byName.has(name))) {
    throw new Error(`The ${version} release assets do not match the expected 15-file layout.`);
  }
  const assets = expected.map(name => byName.get(name));
  return { tag: version, url, published_at: time, assets: assets.map(({ name, size, browser_download_url }) => ({ name, size, url: browser_download_url })) };
}

function* files(dir, prefix = '') {
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = posix.join(prefix, entry.name);
    if (entry.isDirectory()) yield* files(dir, path);
    else if (entry.isFile()) yield path;
    else throw new Error(`Expected a regular file in ${dir}: ${path}`);
  }
}

function renderSourceGuide(body, source, version, localLinks, readSource) {
  return body.trimEnd().replace(/\]\((\.{1,2}\/)?([\w./-]+\.(?:md|rs|py))(#[^\s)]*)?\)/g, (_, prefix = '', path, fragment = '') => {
    const file = path.startsWith('/') ? path.slice(1) : posix.join(posix.dirname(source), prefix + path);
    const target = file + fragment;
    if (localLinks.has(target)) return `](${localLinks.get(target)})`;
    if (localLinks.has(file)) return `](${localLinks.get(file)}${fragment})`;
    readSource(file);
    return `](${repository}/blob/${version}/${target})`;
  }) + '\n';
}

export function prepareRelease({ version, releaseJson, tagCommit, check = false, docsRoot = root, engineRoot = resolve(docsRoot, '../kardyn-engine') }) {
  const read = path => readFileSync(join(docsRoot, path));
  const readText = path => read(path).toString('utf8');
  const parse = path => JSON.parse(readText(path));
  const plans = parse('scripts/release-plans.json');
  if (!stableTag.test(version) || !Object.hasOwn(plans, version)) throw new Error(`No release plan for ${version}.`);
  const plan = plans[version];
  if (!isAbsolute(releaseJson || '')) throw new Error('Pass --release-json with an absolute path to the GitHub REST response.');
  if (!fullCommit.test(tagCommit || '')) throw new Error('Pass --tag-commit with the verified full upstream tag commit.');
  const publication = validatePublication(JSON.parse(readFileSync(releaseJson, 'utf8')), version, tagCommit);
  const git = args => execFileSync('git', ['--no-replace-objects', '-C', engineRoot, ...args], {
    maxBuffer: 32e6, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
  });
  const tag = `refs/tags/${version}^{commit}`;
  let commit;
  try { commit = git(['rev-parse', '--verify', tag]).toString().trim(); }
  catch (error) { throw new Error(`Cannot resolve the local engine tag ${version}.`, { cause: error }); }
  if (commit !== tagCommit) throw new Error(`Local engine tag ${version} resolves to ${commit}, expected ${tagCommit}.`);

  const originalRegistry = readText(registryPath);
  const registered = JSON.parse(originalRegistry);
  const provenancePath = `vendor/${version}/provenance.json`;
  if (registered.some(entry => entry.version === version)) {
    const pinned = parse(provenancePath);
    if (pinned.status !== 'released' || pinned.commit !== commit || json(pinned.publication) !== json(publication)) {
      throw new Error(`Existing ${version} provenance disagrees with this release.`);
    }
    return { version, commit, files: 0, check };
  }
  const previous = plan.previous;
  const base = registered[0] || versions.find(entry => entry.version === legacyVersion);
  if (base?.version !== previous || !stableTag.test(previous) || version.localeCompare(previous, 'en', { numeric: true }) <= 0) {
    throw new Error(`The plan must advance the current stable documentation from ${previous} to ${version}.`);
  }
  const prior = parse(`vendor/${previous}/provenance.json`);
  if (prior.status !== 'released') throw new Error(`Current docs ${previous} must be released before cutover.`);

  const sources = new Map();
  function readSource(path) {
    if (!sources.has(path)) {
      try { sources.set(path, git(['cat-file', 'blob', `${commit}:${path}`])); }
      catch (error) { throw new Error(`Missing ${path} in the verified ${version} tag.`, { cause: error }); }
    }
    return sources.get(path);
  }
  const notes = `docs/${version}.md`;
  const priorNotes = `docs/${previous}.md`;
  const guideSources = { upgrade: notes, browser: 'docs/browser.md', ...Object.fromEntries(Object.keys(plan.guides).map(slug => [slug, `docs/${slug}.md`])) };
  const vendored = { 'kardyn.d.ts': 'sdk/kardyn.d.ts', LICENSE: 'LICENSE', 'release-notes.md': notes };
  for (const path of [...Object.keys(prior.sha256), ...Object.values(guideSources), ...plan.sources, 'Cargo.toml', 'install.sh', 'install.ps1']) {
    readSource(path === priorNotes ? notes : path);
  }
  for (const path of sources.keys()) if (path.startsWith('docs/') && path.endsWith('.md') && path !== notes && path !== priorNotes) vendored[posix.basename(path)] = path;
  const cargoVersion = readSource('Cargo.toml').toString().split(/^\s*\[workspace\.package\]\s*$/m)[1]?.split(/^\s*\[/m)[0].match(/^\s*version\s*=\s*"([^"]+)"\s*$/m)?.[1];
  if (`v${cargoVersion}` !== version) throw new Error(`The tagged Cargo workspace version must be ${version}.`);

  const writes = new Map(Object.entries(vendored).map(([name, path]) => [`vendor/${version}/${name}`, readSource(path)]));
  const copy = (from, to, convert) => {
    for (const path of files(join(docsRoot, from))) {
      const bytes = read(`${from}/${path}`);
      writes.set(`${to}/${path}`, convert(path, bytes));
    }
  };
  const sdk = readSource('sdk/kardyn.d.ts');
  const exampleDir = `examples/${version}`;
  copy(`examples/${previous}`, exampleDir, (path, bytes) => {
    if (path.endsWith('/sdk/kardyn.d.ts')) return sdk;
    return path === 'README.md' ? bytes.toString().replaceAll(previous, version) : bytes;
  });
  for (const { source, target, replacements } of prior.fixtures) {
    let bytes = readSource(source);
    if (replacements.length) {
      let text = bytes.toString();
      for (const [from, to] of replacements) {
        if (!text.includes(from)) throw new Error(`Review the fixture transformation for ${source}.`);
        text = text.replaceAll(from, to);
      }
      bytes = Buffer.from(text);
    }
    writes.set(`${exampleDir}/${target}`, bytes);
  }
  const replay = prior.generated_replay;
  const literal = readSource(replay.source).toString().match(/let replay = serde_json::json!\((\{[\s\S]*?\})\);/)?.[1];
  if (!literal?.includes('"scene": project_name')) throw new Error('Review the upstream Relay Garden replay initializer.');
  const sortKeys = (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value;
  writes.set(`${exampleDir}/${replay.target}`, JSON.stringify(JSON.parse(literal.replace('"scene": project_name', `"scene": ${JSON.stringify(replay.project_name)}`)), sortKeys, 2));

  const guideDir = `site/${version}/guides`;
  copy(`site/${previous}/guides`, guideDir, (path, bytes) => path.endsWith('.md')
    ? bytes.toString().replaceAll(previous, version).replaceAll(`kardyn ${previous.slice(1)}`, `kardyn ${version.slice(1)}`)
    : bytes);
  const localLinks = new Map([
    ...Object.entries(guideSources).map(([slug, source]) => [source, `./${slug}`]),
    ['docs/project-validation.md', './project-validation'], ['docs/relay-arena.md', './relay-arena'],
    ['docs/v0.19.0.md#verify-relay-garden-end-to-end', './top-down-2d'],
  ]);
  for (const [slug, source] of Object.entries(guideSources)) {
    let body = readSource(source).toString();
    if (version === 'v0.29.0' && slug === 'upgrade') {
      // The tagged playtest notes predate the signed desktop downloads.
      const start = body.indexOf('## Use a desktop test build');
      const end = body.indexOf('## Try the two starter games');
      if (start < 0 || end <= start) throw new Error('Review the desktop playtest instructions.');
      body = body.slice(0, start) + `## Install the desktop release

[Install Kardyn v0.29.0](./installation) or unpack the [release archive](${publication.url}) for Linux, Windows, Apple Silicon or Intel Mac. Run \`kardyn --version\` and check for \`kardyn 0.29.0\`. If you unpacked the archive, use \`./kardyn\` or \`.\\kardyn.exe\` from the extracted folder.

[Share your results in the playtest discussion](${repository}/issues/85), even if everything worked. Include the version and platform you tested.

` + body.slice(end).replace('Export a standalone game for your current desktop,', `Build standalone games for your current desktop.

\`\`\`sh
kardyn export --native drift/scene.toml --out drift-build
kardyn export --native beacon/scene.toml --out beacon-build
\`\`\`

For each game,`);
    }
    if (slug === 'browser') {
      const start = body.indexOf('## Export and play');
      if (start < 0) throw new Error('Review the upstream browser guide before cutting over.');
      body = `# Browser player in ${version}\n\nUse the [matching desktop CLI](./installation) to export a game. See [export support](./exports) and [upgrade notes](./upgrade).\n\n` + body.slice(start)
        .replace('## Sparkshift Crystal Race', '## Local Sparkshift Crystal Race crossplay')
        .replace('vote for a rematch with Enter and', 'vote for a rematch with Enter or NumpadEnter and');
    }
    if (!body.startsWith('# ')) throw new Error(`Expected a Markdown guide in ${source}.`);
    writes.set(`${guideDir}/${slug}.md`, renderSourceGuide(body, source, version, localLinks, readSource));
  }
  if (plan.publishesRoadmap) {
    for (const slug of ['exports', 'project-validation']) {
      const path = `${guideDir}/${slug}.md`;
      writes.set(path, writes.get(path).replace(/^(# .+\n\n)/, '$1Run [target-aware preflight](./target-validation) for desktop or web before exporting.\n\n'));
    }
    const path = `${guideDir}/project-validation.md`;
    writes.set(path, writes.get(path).replace('must contain a nonzero UUID', 'must contain a nonzero UUID in the legacy or [versioned metadata format](./upgrade)'));
  }
  const upstreamRef = /https:\/\/github\.com\/kardynlabs\/kardyn-engine\/(?:blob|tree)\/([^/]+)\/([^#\s)]+)/g;
  const taggedPaths = new Set(git(['ls-tree', '-r', '-t', '--name-only', '-z', commit]).toString().split('\0'));
  for (const [path, body] of writes) {
    if (!path.startsWith(guideDir + '/') || !path.endsWith('.md')) continue;
    for (const [, ref, source] of body.matchAll(upstreamRef)) {
      if (ref === version && !taggedPaths.has(source.replace(/\/$/, ''))) throw new Error(`${path} links to missing tagged source ${source}.`);
    }
  }
  const installation = writes.get(`${guideDir}/installation.md`);
  const downloadLinks = publication.assets.filter(({ name }) => /\.(tar\.gz|zip|pub)$/.test(name));
  if (!installation.includes(`KARDYN_VERSION=${version}`) || !installation.includes(`$env:KARDYN_VERSION = "${version}"`) ||
      !downloadLinks.every(({ url }) => installation.includes(url))) {
    throw new Error(`Review the pinned commands and archive links in ${guideDir}/installation.md.`);
  }

  const guides = [...Object.entries(plan.guides), ...base.guides.filter(([slug]) => !Object.hasOwn(plan.guides, slug))
    .map(([slug, title]) => [slug, title.replaceAll(previous, version)])];
  const shortcuts = [['quickstart', 'Quickstart'], ['installation', 'Installation'], ['upgrade', 'Upgrade'], ...Object.entries(plan.guides), ['exports', 'Package and export']];
  writes.set(`site/${version}/index.md`, `# Kardyn ${version}\n\n${plan.summary}\n\nThe SDK and upstream fixtures are pinned to commit \`${commit}\`. See the [release](${publication.url}) and [source](${repository}/tree/${version}).\n\n## Start here\n\n${shortcuts.map(([slug, text]) => `- [${text}](./guides/${slug})`).join('\n')}\n- [TypeScript API](./api/)\n- [${previous} documentation](../${previous}/)\n`);
  const { pages } = renderApi({ version, sdkPath: `/sdk/${version}`, status: 'released' }, sdk.toString(), readSource('LICENSE'));
  for (const name of ['WorldApi', 'KardynScript']) if (!pages.has(`site/${version}/api/${name}.md`)) throw new Error(`Missing ${name} in the tagged SDK.`);
  for (const [path, data] of pages) writes.set(path, data);
  writes.set(provenancePath, json({
    version, status: 'released', tag: version, commit, publication, previous,
    source: `Verified engine Git tag ${version}. Upstream files read from Git objects.`,
    sha256: Object.fromEntries([...sources].map(([path, bytes]) => [path, digest(bytes)])),
    vendored, fixtures: prior.fixtures, retained_docs_fixtures: prior.retained_docs_fixtures, generated_replay: replay,
  }));

  // Existing snapshot files must agree with the plan, including on retries after an interrupted write.
  for (const [path, data] of writes) {
    if (existsSync(join(docsRoot, path)) && !read(path).equals(Buffer.from(data))) throw new Error(`Review the existing snapshot file ${path} before cutover.`);
  }
  updateEntryPoints({ writes, readText, parse, version, previous, publication, plan });
  writes.set(registryPath, json([{ version, guides, extraExamples: base.extraExamples }, ...registered]));
  if (!check) {
    const lock = join(docsRoot, '.release-cutover');
    mkdirSync(lock);
    try {
      if (readText(registryPath) !== originalRegistry) throw new Error('The release registry changed during cutover. Run the command again.');
      for (const [path, data] of writes) {
        const target = join(docsRoot, path);
        if (existsSync(target) && read(path).equals(Buffer.from(data))) continue;
        mkdirSync(dirname(target), { recursive: true });
        const staged = join(lock, 'next');
        writeFileSync(staged, data, { flag: 'wx' });
        renameSync(staged, target);
      }
    } finally {
      rmSync(lock, { recursive: true });
    }
  }
  return { version, commit, files: writes.size, check };
}

function updateEntryPoints({ writes, readText, parse, version, previous, publication, plan }) {
  const home = readText('site/index.md');
  const summary = `## Upgrade to ${version}\n\n${plan.summary} Read the [upgrade guide](/${version}/guides/upgrade) and [the path to Kardyn 1.0](/guide/road-to-1-0).`;
  if (!home.includes(summary)) {
    const releaseSection = /^## (?:v\d+\.\d+\.\d+ in development|Upgrade to v\d+\.\d+\.\d+)\n\n[^\n]+/m;
    if (!releaseSection.test(home)) throw new Error('Review the latest release section on the docs home page.');
    writes.set('site/index.md', home.replaceAll(previous, version).replace(releaseSection, summary));
  }
  const versionPage = readText('site/versions.md');
  const releaseLine = `- [${version}](./${version}/) · [Official release](${publication.url})`;
  if (!versionPage.includes(releaseLine)) {
    if (!versionPage.includes(`- [${previous}]`)) throw new Error('Review the previous release link on the versions page.');
    writes.set('site/versions.md', versionPage
      .replace(`**Kardyn ${previous}**`, `**Kardyn ${version}**`)
      .replace(`- [${previous}]`, `${releaseLine}\n- [${previous}]`)
      .replace(/^The \[v\d+\.\d+\.\d+ browser guide\].*$/m, line => line.replaceAll(previous, version))
      .replace(/ tracks v\d+\.\d+\.\d+ in development and the planned milestones\./, ' covers candidate platform support and planned milestones.'));
  }
  if (plan.publishesRoadmap) {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path)
      .replace(/^\*\*In development for .+$/m, `Start with the [${version} installation guide](/${version}/guides/installation), [project upgrade guide](/${version}/guides/upgrade) and [target validation](/${version}/guides/target-validation).`)
      .replaceAll(`](/${previous}/guides/`, `](/${version}/guides/`)
      .replace('in the development build. The planned', `in ${version}. The`)
      .replace(/^Run the examples below from .*?\. Work on/m, 'Use the matching published CLI. Work on')
      .replaceAll('./target/debug/kardyn', 'kardyn')
      .replace('move back to the published CLI', `move back to ${previous}`)
      .replace('Target-aware preflight is in development. Run the check for each intended export target using the development CLI.', 'Run target-aware preflight for each intended export target.'));
  }
  if (version === 'v0.25.0') {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path)
      .replace('## Planned milestones', '## Native recovery and scene assets\n\nRead the [v0.25.0 recovery guide](/v0.25.0/guides/upgrade) before testing an upgrade on a copy of your saves. Check [asset streaming](/v0.25.0/guides/streaming) when switching scenes.\n\n## Planned milestones')
      .replace('Exercise recovery from failed upgrades and writes.', 'Verify recovery with representative projects on each supported desktop platform.'));
  }
  if (version === 'v0.26.0') {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path).replace('## Planned milestones', '## Performance checks\n\nUse the [benchmark guide](/v0.26.0/guides/perf-gate) to compare builds on the same machine. The [v0.26.0 measurements](/v0.26.0/guides/upgrade) cover CPU simulation, offscreen rendering and GPU timings on one Linux system.\n\n## Planned milestones'));
  }
  if (version === 'v0.27.0') {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path).replace('## Planned milestones', '## Platform checks\n\nUse the [desktop packaging guide](/v0.27.0/guides/upgrade) to test relocated exports and the [browser guide](/v0.27.0/guides/browser) for runtime checks.\n\n## Planned milestones'));
  }
  if (version === 'v0.28.0') {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path).replace('## Planned milestones', '## Project diagnostics\n\nTrace replay checkpoints and run the [project checks](/v0.28.0/guides/upgrade) before export to find broken dependencies and review the SDK and project metadata.\n\n## Planned milestones'));
  }
  if (version === 'v0.29.0') {
    const path = 'site/guide/road-to-1-0.md';
    writes.set(path, readText(path).replace('## Beta compatibility checks', '## Project validation\n\nFollow the [project validation guide](/v0.29.0/guides/upgrade) to exercise desktop exports and record separate results for replay, memory and hands-on testing.\n\n## Beta compatibility checks'));
  }
  writes.set('README.md', readText('README.md')
    .replace('**' + previous + '** is the current release.', `**${version}** is the current release.`)
    .replace(`Use the official ${previous} executable`, `Use the official ${version} executable`)
    .replace(`KARDYN_VERSION=${previous} KARDYN_BIN=`, `KARDYN_VERSION=${version} KARDYN_BIN=`)
    .replace(`Download the current SDK from \`/sdk/${previous}/\``, `Download the current SDK from \`/sdk/${version}/\``)
    .replace(/^\[v\d+\.\d+\.\d+ source\].*$/m, `[${version} source](${repository}/tree/${version}) · [${version} release](${publication.url})`));
  for (const path of ['package.json', 'package-lock.json']) {
    const pkg = parse(path);
    pkg.version = version.slice(1);
    if (pkg.packages?.['']) pkg.packages[''].version = pkg.version;
    writes.set(path, json(pkg));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: {
    version: { type: 'string' }, 'release-json': { type: 'string' }, 'tag-commit': { type: 'string' },
    'engine-root': { type: 'string' }, check: { type: 'boolean' },
  } });
  console.log(JSON.stringify(prepareRelease({ version: values.version, releaseJson: values['release-json'], tagCommit: values['tag-commit'], engineRoot: values['engine-root'], check: values.check })));
}
