# Kardyn v0.19.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems. The browser player has its own implementation and target limits.

The SDK and copied upstream fixtures are pinned to tag v0.19.0, commit `882fc604932821fa792c59895e0cc4b8bf58dca7`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.19.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.19.0).

## Start here

| Goal | Guide |
| --- | --- |
| Validate, replay, package and export a project | [Relay Garden](./guides/top-down-2d) |
| Understand upgrade and compatibility limits | [Upgrade](./guides/upgrade) |
| Export a browser game or try local crossplay | [Browser player](./guides/browser) |
| Run a first native scene | [Quickstart](./guides/quickstart) |
| Find installation prerequisites | [Installation](./guides/installation) |
| Find a scripting method | [TypeScript API](./api/) |
| Replay and validate gameplay | [Tests](./guides/testing) |
| Choose a distribution target | [Package and export](./guides/exports) |

## Project workflow

Use [project validation](./guides/project-validation) to trace broken imports and assets to their source. The [export guide](./guides/exports) explains how to replace a working build safely. See [v0.18.0](/v0.18.0/) for the previous workflow.
