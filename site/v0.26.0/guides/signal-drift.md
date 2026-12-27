# Signal Drift walkthrough

Signal Drift (`examples/v0.26.0/signal-drift/` in this docs repo, `examples/signal-drift/` in the engine checkout, or scaffolded directly via `kardyn init my-game --template signal-drift`) exercises a complete three-scene Kardyn project across desktop and browser exports using built-in primitives and shared TypeScript modules.

For a guided tutorial that scaffolds, customizes, verifies and publishes your own variant in a few seconds, follow [Signal Drift in a few seconds](./make-signal-drift).

## Starting a standalone project

Scaffold a standalone copy with local `./sdk/kardyn` types, `tsconfig.json`, `replay.json`, `README.md`, and bundled agent skills:

```sh
KARDYN_TELEMETRY=0 kardyn init my-game --template signal-drift
cd my-game
KARDYN_TELEMETRY=0 kardyn run scene.toml --window
KARDYN_TELEMETRY=0 kardyn validate . --affected-by shared.ts
KARDYN_TELEMETRY=0 kardyn test --headless scene.toml --replay replay.json
KARDYN_TELEMETRY=0 kardyn export --web . --out dist --force
```

`--template signal-drift` defaults to 2D mode and rejects `--mode 3d`. Existing files are protected unless `--force` is passed.

## Project structure

- `scene.toml` and `title.ts`: Title and settings screen with declarative menu controls (`Start Run`, `Master Volume` slider, `Test Audio` cue and `High Contrast` toggle) plus persistent best score display.
- `arena.toml` and `arena.ts`: Bounded zero-gravity 2D arena with normalized WASD/arrow movement, `Space` dash boost with cooldown HUD bar, five deterministic signal cores, two patrolling hazard drones, `P` pause and settings menu, synthesized `frequency_hz` audio cues, save slot persistence and an optional `world.network` session badge.
- `summary.toml` and `summary.ts`: Victory screen displaying carried score, tick count, hit count and persistent best score, with menu actions to play again or return to the title screen.
- `shared.ts`: Shared station coordinates, preference keys and HUD helpers imported by all three scenes.

## Deterministic replay

The supplied 420-tick replay starts on the title menu, launches into `arena.toml`, pauses and adjusts the master volume slider, collects all five signal cores and finishes on `summary.toml` (`SIGNAL LOCKED`).

<<< ../../../examples/v0.26.0/signal-drift/replay.json{json}

## End-to-end verification

Run the full workflow from the docs root against `examples/v0.26.0/signal-drift` (or from a scaffolded project):

```sh
KARDYN_TELEMETRY=0 kardyn validate examples/v0.26.0/signal-drift --json --affected-by shared.ts
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.26.0/signal-drift/scene.toml --replay examples/v0.26.0/signal-drift/replay.json
KARDYN_TELEMETRY=0 kardyn inspect examples/v0.26.0/signal-drift/scene.toml --ticks 420 --replay examples/v0.26.0/signal-drift/replay.json
KARDYN_TELEMETRY=0 kardyn package examples/v0.26.0/signal-drift --out dist/signal-drift-bundle --replay examples/v0.26.0/signal-drift/replay.json --verify
KARDYN_TELEMETRY=0 kardyn verify dist/signal-drift-bundle
KARDYN_TELEMETRY=0 kardyn export --native examples/v0.26.0/signal-drift --out dist/signal-drift-native --name signal-drift
./dist/signal-drift-native/signal-drift --headless --ticks 420 --replay examples/v0.26.0/signal-drift/replay.json
KARDYN_TELEMETRY=0 kardyn export --web examples/v0.26.0/signal-drift --out dist/signal-drift-web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/signal-drift-web
```

`validate --affected-by shared.ts` lists all three scenes (`scene.toml`, `arena.toml`, `summary.toml`) and their scripts (`title.ts`, `arena.ts`, `summary.ts`). In the inspection output at tick 420, confirm `SIGNAL LOCKED` appears in the HUD. On Windows, use `.\dist\signal-drift-native\signal-drift.exe` and `py` for Python if needed.

## Browser playback and optional multiplayer

Open [the exported game](http://127.0.0.1:8080/) to play offline. Interact with the page to unlock Web Audio; every cue in Signal Drift (`chime`, `start`, `pickup`, `dash`, `alert`, `clear`) is synthesized from `frequency_hz` without external audio files. Reopen the same URL to verify preferences and saves persist within that origin and export directory.

To test the optional `world.network` session badge in the arena, start a local authoritative host in another terminal and open the same exported site with `?ws=ws://127.0.0.1:47718`:

```sh
KARDYN_TELEMETRY=0 kardyn host examples/v0.26.0/signal-drift --ws 127.0.0.1:47718 --players 2
```

Without `?ws=...`, the exported game stays offline and opens no network sockets. Keep the WebSocket listener on loopback or a trusted private network.

Sources: [upstream Signal Drift walkthrough](https://github.com/kardynlabs/kardyn-engine/blob/v0.26.0/docs/signal-drift.md), [Signal Drift example](https://github.com/kardynlabs/kardyn-engine/tree/v0.26.0/examples/signal-drift), [Signal Drift in a few seconds](./make-signal-drift), [browser player](./browser) and [hosted script sessions](./network-scripting).
