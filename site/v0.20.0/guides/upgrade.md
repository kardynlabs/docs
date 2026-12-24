# Upgrade to Kardyn v0.20.0

Kardyn v0.20.0 closes browser audio and physics parity gaps, adds `kardyn host` with `?ws=` WebSocket multiplayer for standard browser exports, and introduces [Signal Drift](./signal-drift) as a three-scene vertical slice verified across desktop and web.

## Browser audio synthesis and physics joints

- Synthesized `frequency_hz` audio cues now render into cached mono PCM Web Audio buffers routed through the full browser mixer bus graph. Scenes such as `soundcheck-2d` (`scene.toml` and `profile.toml`) and `signal-drift` play tones in browsers without external audio files after a user interaction unlocks Web Audio.
- `web/physics.mjs` adds 2D and 3D `revolute`, `fixed` and `distance` joint constraints. Browser exports of `foundry-3d` now swing the pendulum through the sensor gate and pass its 240-tick checks. Browser physics remains a JavaScript approximation, so contact timing and exact trajectories can still differ from native Box2D and Jolt.

Re-export existing web projects with `--force` to embed the updated browser modules:

```sh
kardyn export --web . --out ../dist/web --force
```

## Script-level browser multiplayer

`kardyn host` runs a native authoritative session server for TypeScript scenes over UDP and an opt-in WebSocket listener:

```sh
kardyn host examples/v0.20.0/signal-drift --ws 127.0.0.1:47718 --players 2
```

Open any standard `kardyn export --web` site with `?ws=ws://127.0.0.1:47718` (and optional `&players=2..8`) to attach `world.network` automatically and keep the live connection across scene transitions. Without `?ws=...`, exported games stay offline and open no sockets. Keep the WebSocket listener on loopback or a trusted private network. See [hosted script sessions](./network-scripting) and the [browser guide](./browser#hosted-script-sessions).

## Verify Signal Drift end to end

Use the [matching v0.20.0 CLI](./installation) and SDK. Back up your project before upgrading. On Windows, use `.\kardyn.exe`, `.\dist\native\signal-drift.exe` and `py` for Python if needed.

```sh
kardyn validate examples/v0.20.0/signal-drift --json --affected-by shared.ts
kardyn test --headless examples/v0.20.0/signal-drift/scene.toml --replay examples/v0.20.0/signal-drift/replay.json
kardyn package examples/v0.20.0/signal-drift --out dist/bundle --replay examples/v0.20.0/signal-drift/replay.json --verify
kardyn verify dist/bundle
kardyn export --native examples/v0.20.0/signal-drift --out dist/native --name signal-drift
./dist/native/signal-drift --headless --ticks 420 --replay examples/v0.20.0/signal-drift/replay.json
kardyn export --web examples/v0.20.0/signal-drift --out dist/web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/web
```

Confirm `validate --affected-by shared.ts` lists `scene.toml`, `arena.toml` and `summary.toml`, and confirm the 420-tick replay reaches `SIGNAL LOCKED`.

See the [Signal Drift walkthrough](./signal-drift), [browser player](./browser), [package and export](./exports) and [v0.19.0 migration notes](/v0.19.0/guides/upgrade) when upgrading from an earlier release.
