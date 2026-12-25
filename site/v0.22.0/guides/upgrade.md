# Upgrade to Kardyn v0.22.0

Kardyn v0.22.0 adds the standalone `signal-drift` project starter template (`kardyn init <dir> --template signal-drift`), fixes Rust 1.94 Clippy warnings across the workspace, refreshes the Track 4 roadmap, and pairs the template with the [Make Signal Drift in 15 minutes](./make-signal-drift) end-to-end tutorial.

## Compatibility with v0.21.0

- Scene TOML, replay JSON, save slots, web export runtime modules and TypeScript SDK declarations remain compatible with v0.21.0 projects.
- Existing `kardyn init <dir>` (default 2D/3D starters) and `kardyn init <dir> --template top-down-2d` (Relay Garden) behavior is unchanged.
- Existing projects do not need scene or script changes when upgrading from v0.21.0.

## Standalone `signal-drift` starter template

`kardyn init <dir> --template signal-drift` scaffolds a complete multi-scene 2D arcade project with local `./sdk/kardyn` imports, strict `tsconfig.json`, `README.md`, `AGENTS.md`, `.mcp.json`, bundled skills and a deterministic 420-tick `replay.json` bound to your project name:

```sh
kardyn init my-game --template signal-drift
cd my-game
kardyn validate . --affected-by shared.ts --json
kardyn test --headless scene.toml --replay replay.json
kardyn inspect scene.toml --ticks 420 --replay replay.json
kardyn export --web . --out dist --force
```

`--template signal-drift` defaults to 2D mode, rejects `--mode 3d` before writing any files, and refuses to overwrite existing target files unless `--force` is passed. Follow [Make Signal Drift in 15 minutes](./make-signal-drift) for the full customize, verify and publish workflow.

## Rust 1.94 Clippy fixes

Source builds under Rust 1.94 fix Clippy lints in `crates/kardyn-core/src/audio/stream.rs` and `crates/kardyn-render/src/window.rs` so `cargo clippy --workspace --all-targets --locked -- -D warnings` passes cleanly.

## Track 4 roadmap refresh

`ROADMAP.md` in `kardyn-engine` is updated to reflect shipped native macOS `IOKit` HID controller polling, browser `stream = true` PCM WAV HTTP Range streaming, and four-player scripted synchronization in Relay Arena alongside remaining open verification items.

## Verify Signal Drift and Relay Arena end to end

Use the [matching CLI](./installation) and SDK. Back up your project before upgrading. On Windows, use `.\kardyn.exe`, `.\dist\native\signal-drift.exe` and `py` for Python if needed.

```sh
kardyn init my-game --template signal-drift
kardyn validate my-game --json --affected-by shared.ts
kardyn test --headless my-game/scene.toml --replay my-game/replay.json
kardyn inspect my-game/scene.toml --ticks 420 --replay my-game/replay.json
kardyn export --web my-game --out dist/my-game-web --force
```

Confirm `validate --affected-by shared.ts` lists `scene.toml`, `arena.toml` and `summary.toml`, and confirm the 420-tick replay finishes on `SIGNAL LOCKED` with `Score: 878`.

See [Make Signal Drift in 15 minutes](./make-signal-drift), the [Signal Drift walkthrough](./signal-drift), the [Relay Arena walkthrough](./relay-arena), [browser player](./browser), [package and export](./exports) and [v0.21.0 migration notes](/v0.21.0/guides/upgrade) when upgrading from an earlier release.
