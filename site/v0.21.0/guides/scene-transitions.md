# Scene transitions

Declare every target under `[scene]` so validation and packaging can discover it:

```toml
[scene]
name = "hangar"
mode = "2d"
scenes = ["orbit.toml"]
```

For a scene-defined root entity named `probe`, script code can prepare the next scene and select a deterministic activation tick:

```ts
import type { WorldApi } from "./sdk/kardyn";

export function onInit(w: WorldApi) {
  w.assert(w.preloadScene("orbit.toml"), "Orbit preload unavailable");
  w.assert(w.setPersistent("probe", true), "Missing probe");
  w.components.set("probe", "fuel", 40);
}

export function onFixedUpdate(w: WorldApi) {
  if (w.tick === 90) w.assert(w.loadScene("orbit.toml"), "Orbit unavailable");
}
```

## Preparation and activation

`preloadScene` accepts one declared relative path. Repeating it succeeds. A different pending target, undeclared path, missing file or worker startup failure returns false. The worker resolves prefabs, parses and validates the scene, and evaluates script imports in isolation. It skips gameplay hooks. Keep module initialization free of side effects.

`loadScene` queues activation at the end of the current tick. The last accepted request wins. A matching preload waits for remaining work at this boundary. Physics, assets and live script initialization still cost time. A different target uses the synchronous loader. Activation creates a new script VM.

If preparation or initialization fails, the step reports an error and keeps the previous simulation active. The failed preload is consumed; fix the source and request it again. A successful transition preserves the tick counter and input replay. Saves and settings staged by destination `onInit` are discarded if a hook throws. Commit failures can still partially replace files; follow [save safety](./save-compatibility#initialization-stages-saves-and-settings).

## Carry an actor

`setPersistent(name, true)` accepts scene-defined roots without joints. Runtime spawns, pool leases, child objects and missing names cannot be marked. Changing physics mode or colliding with a destination entity name fails the transition. Clear the marker before returning to a scene that declares its own copy. Despawning also clears it.

The destination receives the actor before `onInit`, with a new scene-local handle. Look it up by name. Transform, velocity, health, render description and components travel. Unmarked children, animation playback, active attacks, temporary effects, controllers, pending events and pool state stay behind. Initialize destination behavior there. The marker survives further transitions.

The marker does not persist actors to disk. Use save slots for progress after exit. The [browser player](./browser) supports declared scene changes, descriptor preloading and persistent actors. Meshes, audio, images and scripts load on activation. Failed activation keeps the current scene.

See [Citadel](./citadel), [WorldApi](../api/WorldApi), and the [upstream transition guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/scene-transitions.md).
