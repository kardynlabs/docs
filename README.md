# Kardyn developer documentation

Standalone static documentation for **Kardyn v0.14.0, v0.13.0 and v0.12.0**, with editable Markdown guides, local full-text search, and a reference generated from the official SDK.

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

- `site/<version>/guides/`: human-editable Markdown guides.
- `site/<version>/api/`: generated Markdown, checked in for review. Do not edit these pages directly.
- `vendor/<version>/kardyn.d.ts`: exact SDK snapshot from the matching official archive.
- `vendor/<version>/LICENSE`: upstream license applicable to that snapshot and upstream scaffold material.
- `examples/`: runnable starter projects and native systems assertions, embedded directly in guides.
- `scripts/generate-api.mjs`: TypeScript AST-based reference generator.
- `site/.vitepress/`: navigation, local search, styles and subpath configuration.

The theme uses system fonts, graphite surfaces and mint/teal accents with light and dark modes. VitePress provides a mobile sidebar, page outline, skip link, keyboard focus and Ctrl/Cmd+K search.

## Validate gameplay with the official engine

Ordinary build and test commands require no engine. To separately run the gameplay and export checks, provide the official v0.14.0 executable yourself:

```sh
KARDYN_TELEMETRY=0 KARDYN_VERSION=v0.14.0 KARDYN_BIN=/absolute/path/to/kardyn npm run test:engine
```

Set `KARDYN_VERSION=v0.13.0` or `KARDYN_VERSION=v0.12.0` to verify the retained examples with its matching executable. The script rejects mismatched versions, sets `KARDYN_TELEMETRY=0`, validates v0.14.0 project graphs, checks five projects (including the impact lab and initialization assertions), a replay and a rejected mismatched replay, then generates/verifies a bundle and creates native/web export artifacts in ignored `.verification/`. It does not install an engine, open windows, launch a browser or publish anything. Samples use a local copy of the SDK, with strict TypeScript checks in `npm test`.

## Maintain the API and release history

The version registry is `scripts/versions.mjs`, newest verified release first. It supplies API generation, navigation, example type checks, SDK/license downloads and engine verification. The v0.14.0 SDK has 65 public interfaces and type aliases and SHA-256 `e3fe24585c417b8374bb3d13a65ebe03c7c529eef2c2b5e10a4703a016b6d8ff`. The v0.13.0 SDK has 59 public interfaces and type aliases and SHA-256 `315247ba9eab3421d18f6862d2367de9f18c327c8ce68ea8df587436b295ceaa`. v0.12.0 retains its 51 declarations and SHA-256 `f064c3479e6bec2011c452a8ee7b7fd72d159ed6e6c6d39d1d86830d5b16bb04`.

The v0.14.0 SDK and license are copied without changes from the verified signed official Linux release archive. Its runnable samples live in `examples/v0.14.0/`; the original `examples/` paths and `/sdk/` downloads remain v0.12.0. New downloads use `/sdk/v0.14.0/`; `/sdk/v0.13.0/` stays pinned to v0.13.0. Each generated API index includes its digest and pinned source links. Edit snapshots only to correct a verified release, then regenerate and validate.

The v0.14.0 installer at the release tag still defaults to v0.13.0. The installation guide pins both the script URL and `KARDYN_VERSION=v0.14.0`. New guides cover mixing and masks, IK ground probes, motion cues, physics diagnostics and native initialization staging. Initialization commits files separately; it is not an atomic batch.

The impact lab copies the tagged scene, script and courier mesh, adjusting only its script name and SDK import for this repository. It asserts contact, a single clip cue and recovery. The initialization example checks reads after writes and preference bounds in memory under `test`; it does not establish disk rollback or crash safety.

To add the next version after it is verified:

1. Copy its exact official SDK and LICENSE to `vendor/<version>/`.
2. Add reviewed guides under `site/<version>/guides/`, a version overview and matching examples under `examples/<version>/`. Point includes at those examples and check every source link and command against that release.
3. Add its version, example directory, versioned SDK download path and extra guide entries to `scripts/versions.mjs`. Retain all older entries, snapshots, pages and examples.
4. Run `npm test`, root and `DOCS_BASE=/docs/` builds with `test:build`, and `test:engine` with the matching official CLI. Review save compatibility and platform limits.
5. Only after verification, update the root entry page, versions page and package metadata. Never list an unreleased version as available.

Builds remain standalone and offline after dependency installation. External versioned source links are not network-crawled by local link tests. Engine tests verify native simulation and generated artifacts, not GPU output, browser behavior or mobile toolchains. The Citadel guide references the full official archive rather than duplicating its assets here.

Sources: [v0.14.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.14.0), [v0.13.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.13.0), [v0.12.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.12.0). Guides distinguish native behavior from standalone browser-player limitations.
