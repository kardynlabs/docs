# Hosted script session bridge

In v0.21.0 a native Rust host can stage one session snapshot before each fixed tick. TypeScript reads it through [NetworkApi](../api/NetworkApi) and submits one local input. The host owns transport and authority. An ordinary CLI scene starts offline; adding `world.network` calls does not create a connection.

## Read and submit input

```ts
import type { WorldApi } from "./sdk/kardyn";

export function onFixedUpdate(world: WorldApi): void {
  const session = world.network.snapshot();
  if (!session.online) return;
  for (const player of session.players) {
    // Apply player.input to game-specific logic.
  }
  const accepted = world.network.submitInput({ buttons: 1, axes: [0.5, 0] });
  if (!accepted) return;
}
```

The bridge accepts up to 32 distinct player IDs. The native UDP transport supports up to eight players. Each input has a `u32` buttons bitset and two finite axes in `[-1, 1]`. Invalid snapshots are rejected without replacing the staged snapshot; script input rejects invalid values and unknown fields. An offline snapshot has tick zero, no local player ID and no players.

## Stage each fixed tick

A native host supplies the snapshot before stepping and consumes submitted input afterward:

```rust
use kardyn_script::network::{LocalInput, PlayerInput, SessionSnapshot};

fn drive(sim: &mut kardyn_runtime::Simulation) -> anyhow::Result<()> {
    let snapshot = SessionSnapshot {
        online: true,
        tick: 42,
        local_player_id: Some(7),
        players: vec![PlayerInput {
            player_id: 8,
            input: LocalInput { buttons: 1, axes: [0.5, 0.0] },
        }],
    };
    assert!(sim.set_network_snapshot(snapshot));
    sim.step_once()?;
    if let Some(input) = sim.take_network_input() {
        // Send or process input using the host's session implementation.
    }
    Ok(())
}
```

`session.tick` comes from the driver and is independent of `world.tick`. A staged snapshot applies to the next fixed tick only. Without one, scripts see an offline session. Initialization and detached reload evaluation are offline. Scripts receive a detached copy; changing it does not change host state.

Each successful submission replaces the previous input for that tick. `take_network_input` consumes it. The next tick discards unread input. Repeat this sequence for every fixed tick, even when a render frame includes several ticks. Deterministic network replay requires recording and reproducing snapshots and submissions separately from the engine's input replay.

## Runnable offline check

The docs example asserts that initialization and ordinary CLI updates stay offline and reject input:

<<< ../../../examples/v0.21.0/network-offline/script.ts

From this docs repository, with the matching CLI:

```sh
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.21.0/network-offline/scene.toml --ticks 120
```

This checks the offline contract, not a network session. The [upstream four-player integration test](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/crates/kardyn-runtime/tests/network_script_session.rs) shows the bridge connected to real UDP peers. See [native multiplayer](./multiplayer) for authority, replication and transport limits.

Source: [v0.21.0 network scripting guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/network-scripting.md). The standalone WebAssembly crate does not host TypeScript scripts.

## Host browser exports with `kardyn host`

In v0.21.0, `kardyn host` runs a native authoritative session server for TypeScript scenes over UDP and an opt-in WebSocket listener:

```sh
kardyn host examples/v0.21.0/signal-drift --ws 127.0.0.1:47718 --players 2
kardyn host examples/v0.21.0/relay-arena --ws 127.0.0.1:47718 --players 4
```

Accepted flags are `kardyn host [scene] --ws <addr> [--udp <addr>] [--players <2..8>]`. Open any standard `kardyn export --web` site with `?ws=ws://127.0.0.1:47718` (and optional `&players=2..8`) to attach `world.network` automatically and keep the live connection across scene transitions. Without `?ws=...`, exported games stay offline and open no sockets. Keep the WebSocket listener on loopback or a trusted private network.

Follow the [Relay Arena walkthrough](./relay-arena) for a complete four-player scripted arena with deterministic bot backfill and live four-client convergence checks. The [browser player](./browser#hosted-script-sessions) also lets custom hosts attach an explicit network adapter with `player.gameplay.attachNetwork(createWorldNetworkAdapter(client))` and advance the client once per fixed tick.
