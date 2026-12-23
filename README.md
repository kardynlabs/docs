# Kardyn developer documentation

Standalone static documentation for **Kardyn v0.16.0, v0.15.0, v0.14.0, v0.13.0 and v0.12.0**, with editable Markdown guides, local full-text search, and a reference generated from the official SDK.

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

- `site/<version>/guides/`: human-editable Markdown guides.
- `site/<version>/api/`: generated Markdown, checked in for review. Do not edit these pages directly.
- `vendor/<version>/kardyn.d.ts`: exact SDK snapshot from the matching official archive.
- `vendor/<version>/LICENSE`: upstream license applicable to that snapshot and upstream scaffold material.
- `examples/`: runnable starter projects and native systems assertions, embedded directly in guides.
- `scripts/generate-api.mjs`: TypeScript AST-based reference generator.
- `site/.vitepress/`: navigation, local search, styles and subpath configuration.

The theme uses system fonts, graphite surfaces and mint/teal accents with light and dark modes. VitePress provides a mobile sidebar, page outline, skip link, keyboard focus and Ctrl/Cmd+K search.

## Validate gameplay with the official engine

Ordinary build and test commands require no engine. To separately run the gameplay and export checks, provide the matching v0.16.0 executable yourself:

```sh
KARDYN_TELEMETRY=0 KARDYN_VERSION=v0.16.0 KARDYN_BIN=/absolute/path/to/kardyn npm run test:engine
```

Set `KARDYN_VERSION=v0.15.0`, `KARDYN_VERSION=v0.14.0`, `KARDYN_VERSION=v0.13.0` or `KARDYN_VERSION=v0.12.0` to verify earlier examples with the matching executable. The script rejects mismatched versions and sets `KARDYN_TELEMETRY=0`. For v0.16.0 it validates the project graphs, runs eight projects including Relay Garden and Soundcheck, checks replay acceptance and rejection, verifies packages, and generates native/web export artifacts. It also checks a simulation benchmark's profiling sections, inspects the physics overlay, and packages and reruns Caldera. Evidence is written under ignored `.verification/`. No window, browser or deployment is used. Strict TypeScript checking runs in `npm test`.

## Maintain the API and release history

The v0.16.0 SDK, license, Soundcheck scenes and native guides come from tag `v0.16.0` at commit `ac44c9bade5a754dead71e00540af71dae09fb4d`. The verified Linux archive supplied the files and the CLI used to generate Relay Garden. See `vendor/v0.16.0/provenance.json` for upstream hashes. Guide links point to the versioned site or the tagged source. Soundcheck uses a local SDK import.

The new guides cover native audio mixing, WAV streaming, settings menus, input profiles, localization and text input. The installer at the v0.16.0 tag defaults to v0.15.0. Pin its URL and set `KARDYN_VERSION=v0.16.0`.

The version registry is `scripts/versions.mjs`, newest first. It supplies API generation, navigation, example type checks, SDK/license downloads and engine verification. Each API index includes its SDK digest and pinned source links. New SDK downloads use `/sdk/v0.16.0/`; prior versioned downloads and the original v0.12.0 `/sdk/` remain unchanged.

Caldera copies the tagged scene, script and panorama; the impact lab copies the tagged scene, script and courier mesh. Only scene/script entry names and SDK imports are adjusted. The initialization example checks reads after writes and preference bounds in memory, not disk rollback or crash safety.

To add a version, copy its exact SDK and license, add reviewed guides and examples, register it, then run `npm test`, root and `DOCS_BASE=/docs/` builds/link checks, and `test:engine` with its matching executable. Compare published packages before publishing the docs. Preserve all prior pages, snapshots and examples.

Builds remain standalone after dependency installation. Local link checks do not crawl external source links. Engine checks verify simulation and generated artifacts, not GPU appearance, browser behavior or mobile toolchains.

Sources: [v0.16.0 source](https://github.com/kardynlabs/kardyn-engine/tree/v0.16.0), [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.16.0).
