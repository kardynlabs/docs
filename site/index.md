---
layout: home
hero:
  name: Kardyn
  text: Build worlds. Keep control.
  tagline: Deterministic 2D and 3D games, plain-text scenes, and TypeScript gameplay. Guides and API pinned to v0.27.0.
  actions:
    - theme: brand
      text: Start in five minutes
      link: /v0.27.0/guides/quickstart
    - theme: alt
      text: Explore the API
      link: /v0.27.0/api/
features:
  - title: One fixed clock
    details: Run gameplay without a window, replay inputs, and check every simulation tick.
    link: /v0.27.0/guides/testing
    linkText: Test a scene
  - title: Text files, native systems
    details: Author TOML scenes and TypeScript rules. Let the engine handle physics, navigation, inventory, and combat.
    link: /v0.27.0/guides/scripting
    linkText: Learn the boundary
  - title: A release you can reproduce
    details: Exact installation pins, SDK-derived reference, and explicit browser export limits.
    link: /v0.27.0/guides/installation
    linkText: Install v0.27.0
---

## Upgrade to v0.27.0

Move exported games away from their source folders, verify 2D and 3D web packages and test standalone launches on each desktop. Read the [upgrade guide](/v0.27.0/guides/upgrade) and [the path to Kardyn 1.0](/guide/road-to-1-0).

## Multiplayer and browser exports

Play [native Sparkshift Crystal Race](/v0.27.0/guides/multiplayer) from the released desktop archive. The published single-player [Sparkshift maze demo](https://kardynlabs.github.io/website/demo/sparkshift/) is a separate game. Read the [v0.27.0 browser guide](/v0.27.0/guides/browser) for export, renderer and crossplay limits.

## Relay Garden from project to export

[Build and verify Relay Garden](/v0.27.0/guides/top-down-2d). Trace asset errors, replay two pickups and safely replace an existing build. Read the [upgrade notes](/v0.27.0/guides/upgrade) for existing projects.

## Signal Drift across desktop and browser

[Build and verify Signal Drift](/v0.27.0/guides/signal-drift). Play synthesized Web Audio cues, browser physics joints and opt-in `kardyn host` multiplayer with `?ws=`. Read the [upgrade notes](/v0.27.0/guides/upgrade) for existing projects.

## Relay Arena, macOS gamepads and browser WAV streaming

[Build and verify Relay Arena](/v0.27.0/guides/relay-arena) across offline bots and four-player `kardyn host` `?ws=` sessions. Explore [native macOS controller support](/v0.27.0/guides/input-profiles#native-controller-support) and [browser PCM WAV streaming](/v0.27.0/guides/audio-streaming), or read the [upgrade notes](/v0.27.0/guides/upgrade) for existing projects.

## Signal Drift in a few seconds

Follow [Signal Drift in a few seconds](/v0.27.0/guides/make-signal-drift) to scaffold with `kardyn init my-game --template signal-drift`, customize scenes and gameplay, run deterministic 420-tick replays and publish a static web export, or read the [upgrade notes](/v0.27.0/guides/upgrade) for existing projects.

## Third-Person 3D Starter and MCP Playtesting

Follow [Third-Person 3D Starter and MCP Playtesting](/v0.27.0/guides/third-person-3d-starter) to scaffold with `kardyn init my-game --template third-person-3d`, inspect large 3D scenes with compact entity and tag filters, verify gameplay outcomes under `world.isTest`, and export standalone native builds, or read the [upgrade notes](/v0.27.0/guides/upgrade) for existing projects.
