# Kardyn v0.23.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems, adding the standalone `kardyn init <dir> --template third-person-3d` Beacon 03 3D starter, compact entity-filtered MCP and CLI inspection, `allowImportingTsExtensions` in generated `tsconfig.json`, and `world.isTest` gameplay outcome assertions while carrying forward Signal Drift, Relay Arena, browser PCM WAV HTTP Range streaming, and native macOS `IOKit` HID controllers.

The SDK and copied upstream fixtures are pinned to tag v0.23.0, commit `35bd2b417dc781853db749cd6366dcb0b8f08a89`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.23.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.23.0).

## Start here

| Goal | Guide |
| --- | --- |
| Scaffold, MCP-playtest, verify and export a 3D action game | [Third-Person 3D Starter](./guides/third-person-3d-starter) |
| Understand upgrade and compatibility changes | [Upgrade](./guides/upgrade) |
| Build, customize, verify and publish Signal Drift in a few seconds | [Signal Drift in a few seconds](./guides/make-signal-drift) |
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

Start with [Third-Person 3D Starter and MCP Playtesting](./guides/third-person-3d-starter) to scaffold with `kardyn init my-game --template third-person-3d`, inspect 79-entity 3D scenes using compact entity and tag filters, verify gameplay outcomes under `world.isTest`, and export standalone native builds. For a three-scene 2D browser starter, follow [Signal Drift in a few seconds](./guides/make-signal-drift). Use [project validation](./guides/project-validation) to trace broken imports and assets, and see [v0.22.0](/v0.22.0/) for the previous release.
