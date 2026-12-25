# Upgrade to Kardyn v0.21.0

Kardyn v0.21.0 adds native macOS `IOKit` HID controller polling, browser PCM WAV audio streaming for `stream = true` clips and [Relay Arena](./relay-arena) as a four-player scripted multiplayer example verified across native and browser clients.

## Compatibility with v0.20.0

- Scene TOML, replay JSON, save slots and TypeScript SDK declarations remain compatible with v0.20.0 projects.
- Re-export web projects with `--force` using the v0.21.0 CLI to embed `audio_stream.mjs` and enable `stream = true` PCM WAV streaming in browser builds:

```sh
kardyn export --web . --out ../dist/web --force
```

## macOS IOKit HID controller backend

Native macOS builds gain a non-blocking `IOKit` HID and `CoreFoundation` controller backend in `crates/kardyn-render/src/gamepad/macos.rs` with zero extra crate dependencies. It maps standard HID GamePad and Joystick buttons, Consumer Home and Back buttons (`GamepadHome`, `GamepadBack`), 8-way and 4-way hat switches, explicit D-pad usages, analog sticks (with the same `0.15` deadzone and upward-positive Y convention as Linux and Windows), analog triggers in `[0, 1]` and clean hot-unplug recovery with two-second discovery retries. Force-feedback rumble on macOS remains a safe no-op. See [native controller support](./input-profiles#native-controller-support).

## Browser PCM WAV audio streaming

Web exports now support `stream = true` uncompressed 8-bit unsigned and 16-bit signed mono or stereo PCM RIFF WAV clips (`format = 1`) via `web/audio_stream.mjs`. Streaming uses bounded HTTP `206 Partial Content` Range requests (4 KiB header probe, 8,192-frame decode chunks and a 3-chunk lookahead window) with automatic sequential `200 OK` streaming fallback when a server ignores `Range` headers, gapless looping, `syncTime` seeks, `AbortController` cleanup and full Web Audio bus, filter, aux, spatial and music transition routing. OGG Vorbis clips stay memory-loaded (`stream = false`). See [WAV streaming](./audio-streaming) and the [browser guide](./browser).

## Multi-client scripted arena: Relay Arena

[Relay Arena](./relay-arena) (`examples/v0.21.0/relay-arena/`) ships a 2-to-4 player scripted relay beacon arena that runs offline with deterministic bots (240-tick `replay.json` reaching `ARENA COMPLETE`) and online over `kardyn host --players 4 --ws 127.0.0.1:47718` with browser `?ws=ws://127.0.0.1:47718&players=4` crossplay.

## Verify Relay Arena end to end

Use the [matching v0.21.0 CLI](./installation) and SDK. Back up your project before upgrading. On Windows, use `.\kardyn.exe`, `.\dist\native\relay-arena.exe` and `py` for Python if needed.

```sh
kardyn validate examples/v0.21.0/relay-arena --json --affected-by script.ts
kardyn test --headless examples/v0.21.0/relay-arena/scene.toml --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
kardyn inspect examples/v0.21.0/relay-arena/scene.toml --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
kardyn package examples/v0.21.0/relay-arena --out dist/bundle --replay examples/v0.21.0/relay-arena/replay.json --verify
kardyn verify dist/bundle
kardyn export --native examples/v0.21.0/relay-arena --out dist/native --name relay-arena
./dist/native/relay-arena --headless --ticks 240 --replay examples/v0.21.0/relay-arena/replay.json
kardyn export --web examples/v0.21.0/relay-arena --out dist/web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/web
```

Confirm `validate --affected-by script.ts` lists `scene.toml`, and confirm the 240-tick replay reaches `ARENA COMPLETE`.

See the [Relay Arena walkthrough](./relay-arena), [WAV streaming](./audio-streaming), [input profiles](./input-profiles), [browser player](./browser), [package and export](./exports) and [v0.20.0 migration notes](/v0.20.0/guides/upgrade) when upgrading from an earlier release.
