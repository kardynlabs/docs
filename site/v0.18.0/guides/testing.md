# Headless tests and replay

A simulation test needs no window or GPU. Use the same binary, scene, scripts, seed and input log for reproducible runs.

## Test a fixed interval

```sh
KARDYN_TELEMETRY=0 kardyn test --headless first-2d/scene.toml --ticks 120
KARDYN_TELEMETRY=0 kardyn inspect first-2d/scene.toml --ticks 120
```

`test` runs assertions and compares per-tick state across two passes. An assertion or determinism mismatch makes it fail. `inspect` emits structured state for debugging. Both are separate from visual rendering. The `--no-determinism-check` option skips the second pass; keep the default for regression tests.

## Replay a known input

This replay accompanies the repository's `examples/first-2d` scene. Save it as `first-2d/replay.json`:

<<< ../../../examples/v0.18.0/first-2d/replay.json{json}

```sh
KARDYN_TELEMETRY=0 kardyn test --headless first-2d/scene.toml --ticks 120 --replay first-2d/replay.json
```

The first frame holds D and the next releases it. Sparse frames replace held input state. Scene name, seed and `fixed_dt` must match the scene metadata. Editing those values or the gameplay code can invalidate an old recording.

To create your own input log:

```sh
KARDYN_TELEMETRY=0 kardyn run first-2d/scene.toml --window --record first-2d/session.json
```

Close the window to finish the recording, then replay it with `test`. Recordings contain inputs rather than player save files. Tests, recordings and replays start with empty in-memory saves and preferences before `onInit`.

## Assert after simulation

Use `world.assert` for gameplay invariants. Put checks of this tick's collision or combat outcome in `onAfterFixedUpdate`. Read `world.isTest` when a check should run only under the test command. A useful regression asserts an outcome, such as a target's health or equipped item, as well as deterministic repeatability.

The repository's systems example checks transfer/equipment and the exact expiry of a 90-tick self buff. The official archive also supplies larger scenarios:

```sh
# From the complete v0.18.0 archive directory:
KARDYN_TELEMETRY=0 ./kardyn test --headless examples/third-person-3d/scene.toml --replay examples/third-person-3d/equipment.json
KARDYN_TELEMETRY=0 ./kardyn test --headless examples/third-person-3d/scene.toml --replay examples/third-person-3d/abilities.json
```

## What passing means

The selected scene, inputs and interval passed assertions and produced matching native simulation passes. This does not validate display output, audio hardware, mobile lifecycle, every OS, or browser support. For image comparisons, use `kardyn capture` on a controlled GPU setup; see the [official capture guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/README.md#compare-captures).
