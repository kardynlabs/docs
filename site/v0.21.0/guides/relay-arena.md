# Relay Arena walkthrough

Relay Arena (`examples/v0.21.0/relay-arena/` in this docs repo, or `examples/relay-arena/` in the engine checkout) is a four-rover 2D relay beacon arena that demonstrates deterministic scripted gameplay across offline play, four-player `kardyn host` rooms and browser WebSocket (`?ws=`) crossplay.

## Project structure

- `scene.toml`: Zero-gravity bounded 2D arena with four colored player rovers (`rover_0` cyan, `rover_1` amber, `rover_2` magenta, `rover_3` lime), perimeter rails, three active energy beacons (`beacon_0`, `beacon_1`, `beacon_2`) and synthesized `frequency_hz` audio cues (`capture`, `dash`, `round_end`).
- `script.ts`: Strict TypeScript game loop importing `WorldApi` and `NetworkSnapshot`:
  - Reads `world.network.snapshot()` on every fixed tick.
  - Submits local keyboard controls (`WASD` or Arrow axes, `Space` dash bit `1`, `KeyR` rematch bit `2`) through `world.network.submitInput({ buttons, axes })` while online.
  - **Online mode (`session.online`)**: Drives every connected slot (`0..3`) strictly from authoritative `session.players` inputs, filling any unoccupied slots in 2-player or 3-player sessions with deterministic bots. Renders live `ONLINE <n>P`, `YOU: P<id>`, tick counter and per-slot score HUD (`P0..P3`).
  - **Offline mode (`!session.online`)**: Local controls drive `rover_0` while three deterministic bots steer `rover_1..rover_3`.
  - Resolves deterministic beacon captures, respawns, dash bursts with cooldown bars and a 240-tick round summary (`ARENA COMPLETE` with leader and total score).
- `replay.json`: 240-tick deterministic input replay covering movement, dashes, beacon captures and round completion.

## Deterministic replay

The supplied 240-tick replay exercises movement, dashes and beacon captures through round completion (`ARENA COMPLETE`):

<<< ../../../examples/v0.21.0/relay-arena/replay.json{json}

## End-to-end verification

Run the full workflow from the docs root against `examples/v0.21.0/relay-arena` (or from the engine checkout against `examples/relay-arena`):

```sh
KARDYN_TELEMETRY=0 kardyn validate examples/v0.21.0/relay-arena --json --affected-by script.ts
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.21.0/relay-arena/scene.toml --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
KARDYN_TELEMETRY=0 kardyn inspect examples/v0.21.0/relay-arena/scene.toml --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
KARDYN_TELEMETRY=0 kardyn package examples/v0.21.0/relay-arena --out dist/relay-arena-bundle --replay examples/v0.21.0/relay-arena/replay.json --verify
KARDYN_TELEMETRY=0 kardyn verify dist/relay-arena-bundle
KARDYN_TELEMETRY=0 kardyn export --native examples/v0.21.0/relay-arena --out dist/relay-arena-native --name relay-arena
./dist/relay-arena-native/relay-arena --headless --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
KARDYN_TELEMETRY=0 kardyn export --web examples/v0.21.0/relay-arena --out dist/relay-arena-web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/relay-arena-web
```

`validate --affected-by script.ts` lists `scene.toml`. In the inspection output at tick 240, confirm `ARENA COMPLETE` appears in the HUD. On Windows, use `.\dist\relay-arena-native\relay-arena.exe` and `py` for Python if needed.

## Four-player `kardyn host` room and browser `?ws=` crossplay

Start a four-player authoritative input relay host on loopback (or a LAN IP for multi-machine sessions):

```sh
KARDYN_TELEMETRY=0 kardyn host examples/v0.21.0/relay-arena --players 4 --ws 127.0.0.1:47718
```

`kardyn host` validates the project, binds UDP and WebSocket listeners using the fixed script session protocol (`0x4B444E01`), waits until all four player slots connect and echo their tokens, and broadcasts authoritative per-slot inputs at 30 Hz.

Open four browser tabs (or four browsers on the same LAN using the host machine's IP address) pointing at the exported web bundle:

```text
http://127.0.0.1:8080/?ws=ws://127.0.0.1:47718&players=4
```

Each tab receives its own slot (`YOU: P0` through `YOU: P3`), submits keyboard controls over WebSocket and advances identically from the host's input stream. Press `R` after `ARENA COMPLETE` to start a synchronized rematch. For 2-player or 3-player sessions, set `--players 2` or `--players 3` on `kardyn host` and match `&players=2` or `&players=3` in the URL; deterministic bots fill the remaining rover slots. Without `?ws=...`, the exported game stays offline and opens no sockets. Keep the WebSocket listener on loopback or a trusted private network.

## Engine integration and parity checks

From the engine checkout, verify live four-client WebSocket convergence, benchmarks and 240-tick native-to-browser parity:

```sh
cargo test -p kardyn-cli --locked --test relay_arena
cargo test -p kardyn-cli --locked --test bench
node scripts/test-browser-parity.mjs
```

The `relay_arena` integration test launches `kardyn host examples/relay-arena --players 4 --ws 127.0.0.1:0 --ticks 200`, connects four concurrent WebSocket clients, drives four independent `kardyn_runtime::Simulation` instances from the host's authoritative snapshots and confirms all four clients observe `online: true`, distinct `player_id` values (`0..3`), distinct rover motion, nonzero scores and bit-identical converged rover positions and scores.

Sources: [upstream Relay Arena walkthrough](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/relay-arena.md), [Relay Arena example](https://github.com/kardynlabs/kardyn-engine/tree/v0.21.0/examples/relay-arena), [browser player](./browser) and [hosted script sessions](./network-scripting).
