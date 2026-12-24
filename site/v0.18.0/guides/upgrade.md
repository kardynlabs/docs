# Upgrade to Kardyn v0.18.0

Use the [v0.18.0 installer and archives](./installation) with the matching SDK.

## Upgrade a project

1. Back up the project, native saves and browser storage. Keep a separate copy for downgrade tests.
2. Use one matching v0.18.0 executable and [SDK snapshot](/sdk/v0.18.0/kardyn.d.ts). Avoid `init --force` over gameplay edits.
3. Validate scenes, rerun native headless tests and replay existing recordings. A repeatable native replay does not prove browser physics parity.
4. Re-export browser games into an empty directory with the matching CLI. Browser modules are embedded at build time. Deploy the complete export so old scripts and assets cannot mix with new descriptors.
5. Test scene failure and retry, save-slot errors, preferences, menu input, audio unlock and renderer recovery on target browsers and hardware.

## Browser changes

The [browser player](./browser) adds CPU skeletal animation, state machines, mixing, layers, IK, root motion and cues. Inventory, abilities, combat, NPCs and navigation run through the world API. Text entry, localization, menus and file-backed Web Audio are supported. Native continuous particle emitters, the native decal pass and native disk streaming remain outside this path.

The renderer tries WebGPU, WebGL and then Canvas. HUD and 2D content use Canvas. Device or context loss can select a fallback. Restart to retry the preferred renderer. Automated checks using simulated Canvas do not establish GPU appearance, audio hardware or mobile parity.

Browser physics uses a separate JavaScript solver. Mesh colliders use bounds and CCD uses bounded substeps. Contact positions and trajectories can differ from native Box2D/Jolt. The random sequence changes from the earlier browser player, so old browser recordings can diverge. Seeded `world.rand()` draws match only when both hosts consume the same samples in the same order.

## Saves and scene changes

The native save schema remains version 1. Browser saves and preferences are scoped by origin and export directory. Keep that path stable during deployment. Moving the game to a different path creates another namespace. Browsers may deny or clear storage. Hosts without browser storage have an in-memory slot fallback.

A scene transition carries the tick, held keys, world state, named inventories and marked roots/components before initialization. Failed activation retains the previous scene. Preloading fetches the descriptor. Images, meshes, sound and scripts load on activation.

Synchronous `onInit` save and preference writes are staged and discarded when a hook fails. A failed storage commit attempts to restore previous values. This is not an atomic guarantee across tabs or crashes. Check write results and defer durable writes until activation succeeds.

## Multiplayer and crossplay

Sparkshift Crystal Race can connect a browser client to a native authoritative host through an opt-in WebSocket listener. UDP and WebSocket clients share player slots and reconnect reservations. Rebuild every peer from the same release. Use loopback or a trusted private network. The example supplies no TLS, accounts, public matchmaking or NAT traversal.

Normal CLI scenes and normal browser exports start offline. `world.network` requires a host adapter and one client advance per fixed tick. The published single-player [Sparkshift maze demo](https://kardynlabs.github.io/website/demo/sparkshift/) is a separate game. Follow the [browser guide](./browser#local-sparkshift-crystal-race-crossplay) for local crossplay commands.

See [v0.17.0 upgrade notes](/v0.17.0/guides/upgrade) for the original native networking contract and [save compatibility](./save-compatibility) for migration limits.
