<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/public/brand/kardyn-on-dark.svg">
    <img alt="Kardyn developer documentation" width="224" src="site/public/brand/kardyn-on-light.svg">
  </picture>
</p>

# Kardyn developer documentation

Standalone developer documentation for Kardyn. **v0.29.0** is the current release. The site includes versioned Markdown guides, local full-text search and an API reference generated from each release's SDK.

## GitHub Pages

[Open the documentation](https://kardynlabs.github.io/docs/). Pushes to `main` run the tests, build with `DOCS_BASE=/docs/`, check generated links and publish `site/.vitepress/dist/`. To redeploy, run **Deploy to GitHub Pages** on `main` in Actions.

## Work locally

Requires Node.js 20.19+ (Node 22 or 24 recommended) and npm. Install from the lockfile:

```sh
npm ci --cache .cache/npm
npm run dev
npm test
npm run build
npm run test:build
```

The dev command starts VitePress for authoring. The build writes static HTML, CSS, JavaScript and a local search index to `site/.vitepress/dist/`. It needs no sibling repositories, engine executable, remote API, CDN, external fonts or search service. Once dependencies are installed, builds work offline. Search runs in the reader's browser.

The Vite dependency is overridden to 6.4.6 because the Vite version selected by VitePress 1.6.4 has published development-server advisories. Root and subpath production builds are validated against this override. Keep it in review when updating VitePress.

## Host under a subpath

```sh
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
```

Copy the **complete** output tree to your static host's `/docs/` location. For root hosting, omit `DOCS_BASE`. The value must have leading and trailing slashes. The host must resolve extensionless routes to `.html` files or directory `index.html` (VitePress clean URLs). For example, `/docs/v0.12.0/guides/quickstart` must resolve to the corresponding `quickstart.html`; `/docs/v0.12.0/` uses `index.html`. Do not use a blanket SPA fallback: every page is prerendered. Keep `404.html` as the host's not-found page.

No server is needed to build or validate output. `test:build` parses the output files and checks local links, assets, heading fragments, base paths, and the search index.

## Content layout

- `site/guide/browser-preview.md` links older bookmarks to the versioned browser guide.
- `site/v0.23.0/` contains the released guides and API pinned to the published tag.
- `site/v0.22.0/` contains the released guides and API pinned to the published tag.
- `site/v0.21.0/` contains the released guides and API pinned to the published tag.
- `site/v0.20.0/` contains the released guides and API pinned to the published tag.
- `site/v0.19.0/` contains the released guides and API pinned to the published tag.
- `site/v0.18.0/`: released guides and API, pinned to the published v0.18.0 tag.
- `site/<version>/guides/`: human-editable Markdown guides.
- `site/<version>/api/`: generated Markdown, checked in for review. Do not edit these pages directly.
- `vendor/<version>/kardyn.d.ts`: exact SDK snapshot with recorded release or development provenance.
- `vendor/<version>/LICENSE`: upstream license applicable to that snapshot and upstream scaffold material.
- `examples/`: runnable starter projects and native systems assertions, embedded directly in guides.
- `scripts/generate-api.mjs`: TypeScript AST-based reference generator.
- `site/.vitepress/`: navigation, local search, styles and subpath configuration.

The theme uses system fonts, graphite surfaces and mint/teal accents with light and dark modes. VitePress provides a mobile sidebar, page outline, skip link, keyboard focus and Ctrl/Cmd+K search.

## Validate gameplay with the official engine

Use the official v0.29.0 executable to run the gameplay and export checks.

```sh
KARDYN_TELEMETRY=0 KARDYN_VERSION=v0.29.0 KARDYN_BIN=/absolute/path/to/kardyn npm run test:engine
```

Set `KARDYN_VERSION` and `KARDYN_BIN` to a matching earlier release to verify its examples. For v0.23.0 the script validates the project graphs, runs eleven headless projects, checks replay acceptance and rejection, verifies packages and generates native and web export artifacts. It also checks Caldera's simulation profiling sections and physics overlay, then packages and reruns the scene. Evidence goes under `.verification/`. Strict TypeScript checking runs in `npm test`.

## Maintain the API and release history

The v0.23.0 SDK, license and copied fixtures are pinned to engine commit `35bd2b417dc781853db749cd6366dcb0b8f08a89`. See `vendor/v0.23.0/provenance.json` for source hashes and publication metadata.

The v0.22.0 SDK, license and copied fixtures are pinned to engine commit `d515e23b868fac90f16de6d9878c3367f89dc04a`. See `vendor/v0.22.0/provenance.json` for source hashes and publication metadata.

The v0.21.0 SDK, license and copied fixtures are pinned to engine commit `12ad7de01db5959baae7162a13615dc3dc6f8ce6`. See `vendor/v0.21.0/provenance.json` for source hashes and publication metadata.

The v0.20.0 SDK, license and copied fixtures are pinned to engine commit `b56e508745fc6e2a390b16de73ed9be237a8d3d4`. See `vendor/v0.20.0/provenance.json` for source hashes and publication metadata.

The v0.19.0 SDK, license and copied fixtures are pinned to engine commit `882fc604932821fa792c59895e0cc4b8bf58dca7`. See `vendor/v0.19.0/provenance.json` for source hashes and publication metadata.

The v0.18.0 SDK, license and copied fixtures are pinned to engine commit `1301f9b4f7aa1a57388c9fe2a03d5dcf5d0ee1a2`. See `vendor/v0.18.0/provenance.json` for the upstream SHA-256 digests, local fixture adjustments and publication metadata. The v0.17.0 snapshot has its own provenance in `vendor/v0.17.0/provenance.json`.

The version registry in `scripts/versions.mjs` drives API generation, navigation, example checks and SDK downloads. Each API index includes its SDK digest and pinned source links. Download the current SDK from `/sdk/v0.29.0/`.

## Publish v0.24.0 or a later docs release

Start after the stable engine release and its assets are public. From `docs/`, save the official GitHub REST response and verify the local tag against the official remote. The tag lookup below handles annotated and lightweight tags. A fetch that reports a conflicting tag requires investigation before proceeding.

```sh
release_tag=v0.24.0
release_json="$(mktemp)"
engine_repo=https://github.com/kardynlabs/kardyn-engine.git
gh api "repos/kardynlabs/kardyn-engine/releases/tags/$release_tag" > "$release_json"
git -C ../kardyn-engine fetch "$engine_repo" "refs/tags/$release_tag:refs/tags/$release_tag"
tag_commit="$(git ls-remote "$engine_repo" "refs/tags/$release_tag" "refs/tags/$release_tag^{}" |
  awk '$2 ~ /\^\{\}$/ { peeled=$1; next } { tag=$1 } END { if (peeled) print peeled; else if (tag) print tag; else exit 1 }')"

node scripts/release.mjs --version "$release_tag" --tag-commit "$tag_commit" --release-json "$release_json" --check
node scripts/release.mjs --version "$release_tag" --tag-commit "$tag_commit" --release-json "$release_json"

npm test
DOCS_BASE=/ npm run build
DOCS_BASE=/ npm run test:build
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
KARDYN_VERSION="$release_tag" KARDYN_BIN=/absolute/path/to/released/kardyn npm run test:engine
```

The script works offline with the saved response and verified tag commit. It checks publication status, timestamp and the 15 uploaded assets. It reads the SDK, license, guides and fixture sources from Git objects, generates the versioned reference and downloads, and switches the release entry points. `--check` plans the cutover without writing. Pass `--engine-root /absolute/path/to/checkout` to use a different local engine checkout. Use `prepareRelease` with a separate `docsRoot` for isolated tests.

For v0.24.0, the engine tag must include `docs/v0.24.0.md`, `docs/target-validation.md` and `docs/upgrade-checks.md`. Run the tagged engine's cross-version checks with the released v0.23.0 and v0.24.0 executables.

```sh
python3 /absolute/path/to/v0.24.0-engine-checkout/scripts/check-upgrade.py \
  --baseline /absolute/path/to/v0.23.0/kardyn \
  --candidate /absolute/path/to/v0.24.0/kardyn --negative
```

For later releases, add a plan in `scripts/release-plans.json` with the previous stable version, a release summary, and any additional tagged guide names and source paths. The matching `docs/<tag>.md` supplies the upgrade guide. Review inherited Markdown and fixture transformations against the new engine, including its install commands and asset layout. Review the generated diff before publishing.

After updating the landing page to the matching release, run these commands from `website/` against the `/docs/` build above.

```sh
npm run build
npm run check:links -- --local --docs
```

Deploy the docs first. Run `npm run check:links` from `website/` against the published URLs before deploying the landing page.

Use the historical snapshot commands below from their corresponding docs checkouts. Those scripts also set the current release for their own checkout.

## Refresh the v0.23.0 release snapshot

The v0.23.0 engine checks verify `kardyn init <dir> --template third-person-3d` (scaffolding, `--mode 2d` rejection, overwrite protection, `tsconfig.json` `allowImportingTsExtensions`, `validate --affected-by abilities.ts`, all five bundled replays including `combat.json`, `abilities.json`, and `ability-drill.json --ticks 390`, compact entity/tag-filtered `inspect`, and native export) alongside Signal Drift, Relay Arena, and Relay Garden checks.

With the verified engine tag in the sibling checkout and the published GitHub REST release response saved locally, use the checked-in release script. It validates the exact 15-asset release layout and non-future publication timestamp, reads the SDK, license, source guides and fixtures from the tag, promotes `v0.23.0` to the default release, and updates the release provenance. The `--check` invocation validates inputs before writing.

```sh
node scripts/release-v023.mjs --release-json /absolute/path/to/published-release.json --check
node scripts/release-v023.mjs --release-json /absolute/path/to/published-release.json
npm test
DOCS_BASE=/ npm run build
DOCS_BASE=/ npm run test:build
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
```

Run the engine checks above with the matching binary. Build and check the landing page against the `/docs/` output with `npm run check:links -- --local --docs` from the website repository. Deploy the docs first, then run the website's HTTP link check before deploying the landing page.

## Refresh the v0.22.0 release snapshot

The v0.22.0 engine checks also verify `kardyn init <dir> --template signal-drift` (scaffolding, `--mode 3d` rejection, overwrite protection, `validate --affected-by shared.ts`, 420-tick replay reaching `SIGNAL LOCKED` / `Score: 878`, and static web export) alongside Relay Arena, Signal Drift and Relay Garden checks.

With the verified engine tag in the sibling checkout and the published GitHub REST release response saved locally, use the checked-in release script. It validates the exact 15-asset release layout, reads the SDK, license, source guides and fixtures from the tag, promotes `v0.22.0` to the default release, and updates the release provenance. The `--check` invocation validates inputs before writing.

```sh
node scripts/release-v022.mjs --release-json /absolute/path/to/published-release.json --check
node scripts/release-v022.mjs --release-json /absolute/path/to/published-release.json
npm test
DOCS_BASE=/ npm run build
DOCS_BASE=/ npm run test:build
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
```

Run the engine checks above with the matching binary. Build and check the landing page against the `/docs/` output with `npm run check:links -- --local --docs` from the website repository. Deploy the docs first, then run the website's HTTP link check before deploying the landing page.

## Refresh the v0.21.0 release snapshot

The v0.21.0 engine checks also verify Relay Arena (`validate --affected-by script.ts`, 240-tick replay reaching `ARENA COMPLETE`, verified bundle, native executable replay and web export with `audio_stream.mjs`) alongside Signal Drift and Relay Garden checks.

With the verified engine tag in the sibling checkout and the published GitHub REST release response saved locally, use the checked-in release script. It validates the exact 15-asset release layout, reads the SDK, license, source guides and fixtures from the tag, and updates the release provenance. The `--check` invocation validates inputs before writing.

```sh
node scripts/release-v021.mjs --release-json /absolute/path/to/published-release.json --check
node scripts/release-v021.mjs --release-json /absolute/path/to/published-release.json
npm test
DOCS_BASE=/ npm run build
DOCS_BASE=/ npm run test:build
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
```

Run the engine checks above with the matching binary. Build and check the landing page against the `/docs/` output with `npm run check:links -- --local --docs` from the website repository. Deploy the docs first, then run the website's HTTP link check before deploying the landing page.

## Refresh the v0.20.0 release snapshot

The v0.20.0 engine checks also verify Signal Drift (`validate --affected-by shared.ts`, 420-tick replay reaching `SIGNAL LOCKED`, verified bundle, native executable replay and web export) alongside Relay Garden's starter and safe web replacement checks.

With the verified engine tag in the sibling checkout and the published GitHub REST release response saved locally, use the checked-in release script. It validates the exact 15-asset release layout, reads the SDK, license, source guides and fixtures from the tag, and updates the release provenance. The `--check` invocation validates inputs before writing.

```sh
node scripts/release-v020.mjs --release-json /absolute/path/to/published-release.json --check
node scripts/release-v020.mjs --release-json /absolute/path/to/published-release.json
npm test
DOCS_BASE=/ npm run build
DOCS_BASE=/ npm run test:build
DOCS_BASE=/docs/ npm run build
DOCS_BASE=/docs/ npm run test:build
```

Run the engine checks above with the matching binary. Build and check the landing page against the `/docs/` output with `npm run check:links -- --local --docs` from the website repository. Deploy the docs first, then run the website's HTTP link check before deploying the landing page.

To add a version, copy its exact SDK and license, add reviewed guides and examples, register it, then run `npm test`, root and `DOCS_BASE=/docs/` builds/link checks, and `test:engine` with its matching executable. Compare published packages before publishing the docs. Preserve all prior pages, snapshots and examples.

[v0.29.0 source](https://github.com/kardynlabs/kardyn-engine/tree/v0.29.0) · [v0.29.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.29.0)
