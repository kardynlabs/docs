# Kardyn v0.18.0

Build games with TOML scenes and TypeScript gameplay. The native engine owns the fixed simulation clock, Box2D/Jolt physics and native game systems. The browser player has its own implementation and target limits.

The SDK and copied upstream fixtures are pinned to tag v0.18.0, commit `1301f9b4f7aa1a57388c9fe2a03d5dcf5d0ee1a2`. See the [release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.18.0) and [source](https://github.com/kardynlabs/kardyn-engine/tree/v0.18.0).

## Start here

| Goal | Guide |
| --- | --- |
| Understand upgrade and compatibility limits | [Upgrade](./guides/upgrade) |
| Export a browser game or try local crossplay | [Browser player](./guides/browser) |
| Run a first native scene | [Quickstart](./guides/quickstart) |
| Find installation prerequisites | [Installation](./guides/installation) |
| Find a scripting method | [TypeScript API](./api/) |
| Replay and validate gameplay | [Tests](./guides/testing) |
| Choose a distribution target | [Package and export](./guides/exports) |

## Browser and runtime changes

The browser player supports skeletal animation, gameplay systems, menus, persistent scene changes and an opt-in WebSocket client for Sparkshift Crystal Race. WebGPU resources and renderer recovery, seeded random draws, initialization writes and network reconnects have additional hardening. Follow the [browser guide](./guides/browser) for the supported scope.

Native and browser physics differ. Verify rendering, input, sound and mobile behavior on target hardware. Keep [v0.17.0](/v0.17.0/) available when comparing an existing game.
