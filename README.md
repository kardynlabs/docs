# Kardyn developer documentation

Standalone static documentation for **Kardyn v0.12.0**, with editable Markdown guides, local full-text search, and a reference generated from the official SDK.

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

- `site/v0.12.0/guides/`: human-editable Markdown guides.
- `site/v0.12.0/api/`: generated Markdown, checked in for review. Do not edit these pages directly.
- `vendor/v0.12.0/kardyn.d.ts`: exact SDK snapshot from the official v0.12.0 archive.
- `vendor/v0.12.0/LICENSE`: upstream license applicable to that snapshot and upstream scaffold material.
- `examples/`: runnable starter projects and native systems assertions, embedded directly in guides.
- `scripts/generate-api.mjs`: TypeScript AST-based reference generator.
- `site/.vitepress/`: navigation, local search, styles and subpath configuration.

The theme uses system fonts, graphite surfaces and mint/teal accents with light and dark modes. VitePress provides a mobile sidebar, page outline, skip link, keyboard focus and Ctrl/Cmd+K search.

## Validate gameplay with the official engine

Ordinary build and test commands require no engine. To separately run the gameplay and export checks, provide the official v0.12.0 executable yourself:

```sh
KARDYN_BIN=/absolute/path/to/kardyn npm run test:engine
```

The script rejects other versions, sets `KARDYN_TELEMETRY=0`, checks three projects, a replay and a rejected mismatched replay, then generates/verifies a bundle and creates native/web export artifacts in ignored `.verification/`. It does not install an engine, open windows, launch a browser or publish anything. Samples use a local copy of the SDK, with strict TypeScript checks in `npm test`.

## Maintain the API and release history

The current SDK SHA-256 is `f064c3479e6bec2011c452a8ee7b7fd72d159ed6e6c6d39d1d86830d5b16bb04`. The generator documents all 51 public interfaces and type aliases, includes every declared interface member and its original signature/JSDoc, and cross-links referenced types. Inherited members link to their parent declaration.

For corrections to this release, compare the snapshot to the official archive or the pinned [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.12.0/sdk/kardyn.d.ts), then run `npm run api`. Do not hand-edit generated reference pages. Update the example SDK copies together. Run `npm test`, root and subpath builds with `test:build`, and `test:engine` before accepting an SDK change.

For a new engine release, retain `v0.12.0` unchanged. Add another version directory and vendor snapshot, extend the generator to accept that release, add it to the version navigation, and verify its snippets with its matching executable. Only then change the default entry page. Versioned URLs are intended to remain stable. No unimplemented future release is selectable.

Sources: [v0.12.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.12.0), [source tree](https://github.com/kardynlabs/kardyn-engine/tree/v0.12.0). Guides distinguish native behavior from standalone browser-player limitations. External versioned source links are not network-crawled by the local link tests.
