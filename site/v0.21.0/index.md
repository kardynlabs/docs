# Kardyn v0.21.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems, now including a native macOS `IOKit` HID controller backend. The browser player adds opt-in `stream = true` PCM WAV audio streaming via `web/audio_stream.mjs` over bounded HTTP `206 Partial Content` Range requests and verifies four-player `kardyn host` `?ws=` crossplay with Relay Arena while keeping its own implementation and target limits.

The SDK and copied upstream fixtures are pinned to tag v0.21.0, commit `12ad7de01db5959baae7162a13615dc3dc6f8ce6`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.21.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.21.0).

## Start here

| Goal | Guide |
| --- | --- |
| Build and verify four-player `?ws=` crossplay | [Relay Arena](./guides/relay-arena) |
| Understand upgrade and compatibility changes | [Upgrade](./guides/upgrade) |
| Stream PCM WAV tracks on desktop and browser | [WAV streaming](./guides/audio-streaming) |
| Configure profiles and Linux, Windows and macOS controllers | [Input profiles](./guides/input-profiles) |
| Export a browser game, stream WAV tracks, or host `?ws=` multiplayer | [Browser player](./guides/browser) |
| Build and verify the three-scene vertical slice | [Signal Drift](./guides/signal-drift) |
| Connect TypeScript scripts to `kardyn host` or a native Rust host | [Hosted script sessions](./guides/network-scripting) |
| Validate, replay, package and export a starter project | [Relay Garden](./guides/top-down-2d) |
| Run a first native scene | [Quickstart](./guides/quickstart) |
| Find installation prerequisites | [Installation](./guides/installation) |
| Find a scripting method | [TypeScript API](./api/) |
| Replay and validate gameplay | [Tests](./guides/testing) |
| Choose a distribution target | [Package and export](./guides/exports) |

## Project workflow

Follow [Relay Arena](./guides/relay-arena) to verify four-player `kardyn host` synchronization, deterministic bot backfill and 240-tick native-to-browser parity. Follow [Signal Drift](./guides/signal-drift) for multi-scene transitions, shared TypeScript modules, synthesized audio cues and save persistence. Use [project validation](./guides/project-validation) to trace broken imports and assets, and see [v0.20.0](/v0.20.0/) for the previous release.
