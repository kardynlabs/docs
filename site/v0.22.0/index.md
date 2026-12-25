# Kardyn v0.22.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems, carrying forward the native macOS `IOKit` HID controller backend, browser `stream = true` PCM WAV HTTP Range streaming and four-player Relay Arena crossplay while adding the standalone `kardyn init <dir> --template signal-drift` starter template, Rust 1.94 Clippy fixes and a refreshed Track 4 roadmap.

The SDK and copied upstream fixtures are pinned to tag v0.22.0, commit `d515e23b868fac90f16de6d9878c3367f89dc04a`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.22.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.22.0).

## Start here

| Goal | Guide |
| --- | --- |
| Build, customize, verify and publish Signal Drift in 15 minutes | [Make Signal Drift in 15 minutes](./guides/make-signal-drift) |
| Understand upgrade and compatibility changes | [Upgrade](./guides/upgrade) |
| Build and verify four-player `?ws=` crossplay | [Relay Arena](./guides/relay-arena) |
| Build and verify the three-scene vertical slice | [Signal Drift](./guides/signal-drift) |
| Stream PCM WAV tracks on desktop and browser | [WAV streaming](./guides/audio-streaming) |
| Configure profiles and Linux, Windows and macOS controllers | [Input profiles](./guides/input-profiles) |
| Export a browser game, stream WAV tracks, or host `?ws=` multiplayer | [Browser player](./guides/browser) |
| Connect TypeScript scripts to `kardyn host` or a native Rust host | [Hosted script sessions](./guides/network-scripting) |
| Validate, replay, package and export a starter project | [Relay Garden](./guides/top-down-2d) |
| Run a first native scene | [Quickstart](./guides/quickstart) |
| Find installation prerequisites | [Installation](./guides/installation) |
| Find a scripting method | [TypeScript API](./api/) |
| Replay and validate gameplay | [Tests](./guides/testing) |
| Choose a distribution target | [Package and export](./guides/exports) |

## Project workflow

Start with [Make Signal Drift in 15 minutes](./guides/make-signal-drift) to scaffold with `kardyn init my-game --template signal-drift`, customize scenes and gameplay, run deterministic 420-tick replays and publish a static web build. Follow [Relay Arena](./guides/relay-arena) to verify four-player `kardyn host` synchronization, deterministic bot backfill and 240-tick native-to-browser parity. Use [project validation](./guides/project-validation) to trace broken imports and assets, and see [v0.21.0](/v0.21.0/) for the previous release.
