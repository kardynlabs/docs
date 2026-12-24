# Project validation

Use v0.17.0 `kardyn validate` before tests or packaging. It opens no window, requests no GPU and advances no simulation ticks.

```sh
KARDYN_TELEMETRY=0 kardyn validate my-game
KARDYN_TELEMETRY=0 kardyn validate my-game/scene.toml --json
KARDYN_TELEMETRY=0 kardyn validate my-game --affected-by assets/robot.bin
```

A directory must contain `scene.toml`; an explicit entry can be TOML or JSON. Its parent is the project root. The changed file must exist in the graph and is relative to that root. The affected list contains each direct or indirect consumer once and omits the changed file itself.

## What is checked

Validation traverses reachable scenes, prefabs, script imports and declared assets, including external glTF buffers and images. It validates scene fields, references, physics and animation, and decodes visual meshes, PNGs, audio and fonts. Declare scene targets with `scenes = ["level2.toml"]`. Cycles are supported. Keep paths inside the project root and preserve filename case.

Script module evaluation runs top-level code but skips gameplay hooks, including `onInit`. Use trusted projects and side-effect-free module initialization. Validation does not perform TypeScript type checking. Run a separate strict TypeScript check.

A present `kardyn.project` must hold a nonzero UUID. Validation leaves the project ID and player saves untouched. Only declared dependencies and modules resolved at load time can be discovered. Package manifests and bundled replay files are outside the scene graph.

## Machine-readable report

The version 1 JSON report has `schema_version`, `entry_scene`, nullable `project_id`, `total_bytes`, and `files`. Each file records `kinds`, `bytes`, `sha256` and direct `dependencies`. `affected` appears when requested. Paths and dependency lists are sorted, relative and use forward slashes, without timestamps. Total bytes count unique files including the entry.

Success prints file and byte totals. Failure returns nonzero with diagnostics on standard error. Follow with `test --headless` for gameplay, `package --verify` for packaging with determinism checks, and `verify` for the completed bundle manifest.

Source: [v0.17.0 validation guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/docs/project-validation.md).
