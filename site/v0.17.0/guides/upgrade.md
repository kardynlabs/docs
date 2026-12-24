# Upgrade to Kardyn v0.17.0

This release adds native multiplayer on trusted private networks. Rust hosts can run two to eight players, exchange fixed-tick inputs and send authoritative snapshots. The desktop archives include Sparkshift Crystal Race, a two-player game with a dedicated server, local bots and reconnect support.

## Try the released game

Download and extract the [complete desktop archive](./installation#use-the-full-release-archive). The command-line installer installs the CLI alone. From the archive root on Linux or macOS:

```sh
./examples/sparkshift/sparkshift check
./examples/sparkshift/sparkshift host --bot
```

On Windows:

```powershell
.\examples\sparkshift\sparkshift.exe check
.\examples\sparkshift\sparkshift.exe host --bot
```

The first command checks score agreement and a rematch without a display. The second opens a native game window. Follow the [multiplayer guide](./multiplayer) for two players, LAN addresses, controls and network diagnostics. These commands run local programs; they do not open a hosted demo.

## Upgrade a project

1. Back up the project and saves. Replace `sdk/kardyn.d.ts` with the v0.17.0 desktop copy or [pinned SDK download](/sdk/v0.17.0/kardyn.d.ts). Avoid `init --force` over gameplay edits.
2. Validate the project with the matching CLI and replay existing recordings. Existing single-player scenes and saves need no networking setup or conversion.
3. For a networked game, supply a native Rust host. [world.network](./network-scripting) exposes a snapshot and one local input per fixed tick. The ordinary CLI starts offline; declaring this API does not connect peers.
4. Use matching builds on every peer. The compact version 2 transform format changes the earlier preview wire layout. Change the snapshot protocol ID for games embedding older frames. The 1,200-byte datagram limit includes the session envelope.

[Earlier v0.16.0 upgrade notes](/v0.16.0/guides/upgrade) cover audio, input profiles, localization and settings menus.

## Scope

The native UDP transport has no player authentication, encryption, public matchmaking or NAT traversal. Use loopback or a trusted private LAN. Mobile multiplayer is unverified. The released browser player remains single-player and retains the [v0.17.0 export limits](./exports). The [v0.18.0 browser preview](/guide/browser-preview) describes local development, not a released update.

Source: [v0.17.0 release guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/docs/v0.17.0.md).
