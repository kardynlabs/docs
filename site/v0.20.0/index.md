# Kardyn v0.20.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems. The browser player adds Web Audio `frequency_hz` synthesis, 2D and 3D physics joints (`revolute`, `fixed`, `distance`) and opt-in `kardyn host` multiplayer over WebSocket while keeping its own implementation and target limits.

The SDK and copied upstream fixtures are pinned to tag v0.20.0, commit `b56e508745fc6e2a390b16de73ed9be237a8d3d4`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.20.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.20.0).

## Start here

| Goal | Guide |
| --- | --- |
| Build and verify the three-scene vertical slice | [Signal Drift](./guides/signal-drift) |
| Understand upgrade and compatibility changes | [Upgrade](./guides/upgrade) |
| Export a browser game, play synthesized audio and joints, or host `?ws=` multiplayer | [Browser player](./guides/browser) |
| Connect TypeScript scripts to `kardyn host` or a native Rust host | [Hosted script sessions](./guides/network-scripting) |
| Validate, replay, package and export a starter project | [Relay Garden](./guides/top-down-2d) |
| Run a first native scene | [Quickstart](./guides/quickstart) |
| Find installation prerequisites | [Installation](./guides/installation) |
| Find a scripting method | [TypeScript API](./api/) |
| Replay and validate gameplay | [Tests](./guides/testing) |
| Choose a distribution target | [Package and export](./guides/exports) |

## Project workflow

Follow [Signal Drift](./guides/signal-drift) to inspect multi-scene transitions, shared TypeScript modules, synthesized audio cues, save persistence and optional `world.network` connectivity across desktop and browser builds. Use [project validation](./guides/project-validation) to trace broken imports and assets, and see [v0.19.0](/v0.19.0/) for the previous release.
