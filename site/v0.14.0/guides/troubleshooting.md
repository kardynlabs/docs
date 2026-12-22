# Troubleshooting

## The binary reports an older version

The installer default can lag the release. Set `KARDYN_VERSION=v0.14.0` and use the [versioned installer](./installation). Inspect PATH order or invoke the full archive binary directly.

## A script method is missing

Confirm the SDK and executable are both v0.14.0. Import declaration types with `import type`. The standalone browser runtime has fewer implemented features; consult [export support](./exports#choose-a-target).

## The window or capture fails on a remote machine

Run `kardyn test --headless` first. It does not initialize a GPU. `--window` requires a display and graphics driver, and offscreen capture still requires a graphics backend. Headless success verifies simulation only.

## A replay is rejected

Check the replay's `scene`, `seed` and `fixed_dt` against the scene metadata. Match the engine version and gameplay source. Sparse keyframes retain input until the next frame, so include explicit releases.

## A save is missing after changing scenes

Default slots are scene-local. Choose a shared `--save-dir` if needed, and configure all inventory owners before loading. Tests, recordings and replays intentionally use empty in-memory saves. Handle `loadSlotStatus` failures without overwriting the original slot.

## Edits do not seem to apply

Check terminal errors. Invalid script reloads leave the previous hooks active. Scene edits restart simulation, so a module counter can reset. Keep progress in `world.state` when it should survive reloads.

## A boolean API call fails

Check entity/owner names, body type, catalog definitions, capacity, pause state and target eligibility. Native movement controllers need appropriate unparented kinematic bodies. Inspect results rather than assuming a call succeeded.

## Documentation under a subpath has missing assets

Build with the intended base, including leading and trailing slashes, for example `DOCS_BASE=/docs/ npm run build`. Serve the complete output directory under `/docs/`. See the repository README for clean-URL hosting requirements.
