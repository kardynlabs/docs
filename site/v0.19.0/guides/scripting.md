# TypeScript and world APIs

Kardyn runs TypeScript gameplay in QuickJS-ng. Use scripts for rules, triggers, state changes, score and UI bindings. Native systems own the work that scales with entities: physics, navigation, targeting, combat and inventory.

## Module shape

Export named lifecycle functions. Import SDK types with `import type` so the declaration file is not loaded as a runtime module. Relative `.ts`, `.js` and `.mjs` modules are supported; a browser DOM, Node filesystem and Node package runtime are not part of this scripting contract.

```ts
import type { WorldApi } from "./sdk/kardyn";

export function onInit(w: WorldApi): void {
  w.assert(w.getEntity("player") !== null, "player must exist");
  w.input.bindAction("jump", ["Space"]);
}

export function onFixedUpdate(w: WorldApi, dt: number): void {
  if (w.isPaused()) return;
  if (w.input.wasActionPressed("jump")) {
    w.applyImpulse("player", 0, 5.5, 0);
  }
}
```

This snippet expects a dynamic entity named `player` and is the input portion of the checked [systems example](./inventory#runnable-example). `dt` is seconds per fixed tick, not display frame time.

## Find the right service

| Work | API |
| --- | --- |
| Entity lookup, transforms, spawning | [WorldApi](../api/WorldApi) |
| Digital actions, keys, mouse and axes | [InputApi](../api/InputApi) |
| HUD drawing and native menu actions | [HudApi](../api/HudApi) |
| Persistent game state | [StateApi](../api/StateApi) |
| Items and worn bonuses | [InventoryApi](../api/InventoryApi) |
| Cooldowns, effects, targeting | [AbilityApi](../api/AbilityApi) |
| Host-staged multiplayer snapshot/input | [NetworkApi](../api/NetworkApi), [hosted session guide](./network-scripting) |
| Lifecycle signatures | [KardynScript](../api/KardynScript) |

Entity getters return detached state. Assigning `getEntity(...).position.x` does not move the entity. Call `setPosition`, `setVelocity`, `applyImpulse`, `moveCharacter`, or a native motor. Check `null` and boolean results; a missing entity is an expected runtime case.

## State and determinism

Use `world.state` for progress that should survive scene changes and script reloads. Module variables are convenient for temporary state but are recreated with the module. `world.state.clear()` does not clear inventories. Save slots persist supported progress; configure inventory catalogs before loading them.

Use `world.rand()` for explicit seeded randomness. The runtime also overrides `Math.random`, `Date` and `performance.now` with deterministic simulation sources. Identical code, scenes, seed and input are prerequisites for reproducibility. Do not treat a test of one run length as proof of correctness for every input.

## Editing and type checking

The native window reloads changed scripts transactionally. Syntax or evaluation errors leave the previous hooks active. Scene or prefab edits reconstruct the simulation. Script hooks have memory and execution limits, so avoid unbounded loops.

The scaffold's `tsconfig.json` supports `tsc --noEmit --strict`. The engine transpiles types but strict editor checks remain a separate step. Keep the SDK synchronized with the executable.

Source: [v0.19.0 architecture and scripting contract](https://github.com/kardynlabs/kardyn-engine/blob/v0.19.0/docs/architecture.md#rust-and-typescript-boundary).
