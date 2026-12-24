# Native multiplayer and Sparkshift

Kardyn v0.18.0 includes Sparkshift Crystal Race in the desktop archives. It is a two-player native game built on `kardyn-net`. Rust hosts can use the transport for two to eight players. This guide targets the released native build.

::: warning Private network preview
Use loopback or a trusted private LAN. The UDP transport has no player authentication or encryption. It has no public matchmaking, NAT traversal or host migration. Keep the server off the public internet and use matching builds on every peer.
:::

## Download or play a live demo

Download the [v0.18.0 desktop archive](./installation#use-the-full-release-archive) for your OS and extract the entire folder. Keep the Sparkshift executable beside its `assets` directory. The CLI installer does not install this game or its artwork.

The published [Sparkshift maze demo](https://kardynlabs.github.io/website/demo/sparkshift/) is a separate single-player browser game. The [browser guide](./browser#local-sparkshift-crystal-race-crossplay) covers a local race client connected to a native host through its opt-in WebSocket listener. There is no hosted Crystal Race service supplied by this guide.

## Run the desktop archive

From the extracted archive root on Linux or macOS:

```sh
# Bounded loopback check, no display required.
./examples/sparkshift/sparkshift check
# Play against a bot in a native window.
./examples/sparkshift/sparkshift host --bot
```

On Windows PowerShell:

```powershell
.\examples\sparkshift\sparkshift.exe check
.\examples\sparkshift\sparkshift.exe host --bot
```

For two local players, run these in separate terminals:

```sh
./examples/sparkshift/sparkshift host
./examples/sparkshift/sparkshift join
```

They use UDP at `127.0.0.1:47717`. For two computers, append the host's actual trusted LAN address and port to both commands, for example `host 192.168.1.7:47717` and `join 192.168.1.7:47717`. Keep the host window open. Use the `.exe` paths above on Windows.

For a dedicated process without a window or graphics device:

```sh
./examples/sparkshift/sparkshift server 127.0.0.1:47717
```

Start two `join` clients, or replace one with `bot`. Stop the server with Ctrl+C.

## Play a race

- Hold WASD or the arrow keys to move; release to stop. Reverse in a corridor or hold a turn until the next junction.
- The mint jet and pink drone race for 61 pickups. Crystals pay two points and gold cells pay ten. Players pass through each other. Reaching a pickup on the same tick splits its points.
- The higher score wins when the board is empty. Press Enter to vote for a rematch. Both players must agree; the bot votes automatically.
- After three seconds without a snapshot, a window tries to resume its original connection. The server reserves the timed-out slot for ten more seconds while the race continues. If reconnect fails or the lobby is full, press Enter for a fresh connection. Restarting a client process needs a new connection. A received leave or expired reservation ends the race.

## Inspect and verify

Press F3 for connection diagnostics. `snapshot_age` counts ticks since the last accepted update. `ack_delay` is the age of acknowledged input and includes server scheduling; both are null until a snapshot arrives. `pending_inputs` counts controls buffered for prediction. `snapshots` and `stale_snapshots` count accepted and discarded updates; neither is a packet-loss measurement. One Sparkshift tick is about 16.7 ms.

`check` runs two clients and a server on ephemeral loopback ports for at most 6,000 race ticks plus a short rematch check. It fails if the race stalls, a player does not score, the total differs from 162, snapshots disagree or the rematch fails. It prints JSON on success. Add `--capture race.png` to request an offscreen frame; only that capture needs a graphics adapter. A passing loopback check does not verify LAN routing, GPU appearance or other operating systems.

## Build from source locally

The prebuilt game above needs no Rust toolchain. To work on the example, use the matching source tag and the engine's native build prerequisites:

```sh
git clone --branch v0.18.0 --depth 1 https://github.com/kardynlabs/kardyn-engine.git
cd kardyn-engine
cargo run --locked -p kardyn-runtime --example sparkshift -- host --bot
cargo run --locked -p kardyn-runtime --example sparkshift -- check
```

These commands build and run local programs. They do not publish or connect to a hosted game. See the [upstream multiplayer guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/multiplayer.md) for packet impairment tests, standalone packaging and the soak example.

## Integrate a native game

Keep authoritative simulation on the server. Implement `Snapshot` for a small serializable state with a unique protocol ID and neutral default input. Use `Game::advance` with `Server::bind`, or a separate `Authority` with `Server::bind_with`. Call server and client `step` once per fixed tick. Sparkshift runs at 60 Hz and sends complete snapshots at 30 Hz plus lobby transitions.

Use `latest` for authoritative scores. `predicted` replays up to 32 unacknowledged inputs; `interpolate(4)` returns remote samples and a blend factor. Never blend across a rematch. Choose matching capacity on each peer; sessions start when all slots are ready. Typed Rust capacities range from two to eight. A mismatched protocol or capacity times out during the handshake.

Replicate selected transforms with `SceneReplication` and selected component keys/manual animation playback with `StateReplication`. Local assets, scripts, save data and unselected components stay on each machine. Animation graphs, blends, events and arbitrary prefab spawning remain application work. Frames must fit within the 1,200-byte datagram limit including the envelope; there is no fragmentation. Change the enclosing snapshot ID when upgrading older preview transform frames to wire version 2.

For TypeScript input, continue with the [hosted script bridge](./network-scripting). Sources: [native transport](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/crates/kardyn-net/src/lib.rs), [Sparkshift example](https://github.com/kardynlabs/kardyn-engine/tree/v0.18.0/crates/kardyn-runtime/examples/sparkshift), [replication details](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/multiplayer.md#replicate-scene-transforms).
