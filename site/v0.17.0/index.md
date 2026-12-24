# Kardyn v0.17.0

Build a game from editable TOML scenes and TypeScript scripts, then run it with a single native executable. The engine owns the fixed simulation clock, physics and native game systems. Your scripts choose what happens.

## Choose a path

| Goal | Start here |
| --- | --- |
| Run your first scene | [Quickstart](./guides/quickstart) |
| Install the exact engine version | [Install v0.17.0](./guides/installation) |
| Learn through a bouncing player | [First 2D project](./guides/first-2d) |
| Learn through a falling crate | [First 3D project](./guides/first-3d) |
| Find a method or type | [TypeScript API](./api/) |
| Reproduce a bug without a GPU | [Tests and replay](./guides/testing) |
| Share a playable build | [Package and export](./guides/exports) |

## What this version means

These pages pin source and SDK to v0.17.0, commit `440b99b2c38ddf8344437981f2688ce7e91c7ee7`. Native 2D uses Box2D; native 3D uses Jolt. Scripts execute in QuickJS-ng, with TypeScript transpiled by the engine. Node.js is useful for editor checks but is not the game runtime.

::: warning Browser support differs
The standalone browser player does not implement native inventory, abilities, combat, NPCs, animation graphs or the third-person motor. See the [host support table](./guides/exports#choose-a-target) before selecting an export.
:::

## Release sources

[Release archive](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.17.0) · [Pinned source tree](https://github.com/kardynlabs/kardyn-engine/tree/v0.17.0) · [SDK declaration](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/sdk/kardyn.d.ts) · [Architecture](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/docs/architecture.md)

Kardyn uses the [Kardyn Community License](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/LICENSE). Read the [commercial-use terms](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/COMMERCIAL-USE.md) before distributing a modified engine in a commercial game.

## New in v0.17.0

Play [Sparkshift Crystal Race](./guides/multiplayer), the native two-player example included in desktop archives. Rust hosts can run two to eight players on trusted private networks, replicate selected transforms/components and exchange per-tick input through [world.network](./guides/network-scripting). See the [upgrade notes](./guides/upgrade) for compatibility and wire-format limits.

The published [Sparkshift maze demo](https://kardynlabs.github.io/website/demo/sparkshift/) is a separate single-player browser game. The [v0.18.0 browser development preview](/guide/browser-preview) is unreleased; it does not change this version's browser support.

[Relay Garden](./guides/top-down-2d), [Soundcheck](./guides/soundcheck), [text input](./guides/text-input), [localization](./guides/localization) and [native menus](./guides/menu-controls) remain available.

## Rendering and gameplay

Run [Caldera](./guides/caldera) to explore [heightfield terrain](./guides/terrain), panorama reflections and particle profiles. Compare [graphics quality](./guides/quality), enable [asset streaming](./guides/streaming) in a native window, and use [frame profiling](./guides/profiling) to measure CPU, GPU and memory costs with their coverage limits.

The retained guides cover [animation mixing](./guides/animation-mixing), [IK](./guides/ik), [motion cues](./guides/animation-motion), [impacts](./guides/impacts), and [save compatibility](./guides/save-compatibility). Back up saves before upgrading and isolate downgrade testing.
