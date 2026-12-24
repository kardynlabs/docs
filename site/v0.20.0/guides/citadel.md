# Citadel walkthrough

The matching engine checkout includes `examples/citadel-3d`. Keep its scripts, both scenes, SDK and assets together. From the engine checkout with the matching CLI on PATH, run the following commands.

```sh
export KARDYN_TELEMETRY=0
kardyn validate examples/citadel-3d --affected-by assets/sanctum_obelisk.glb
kardyn test --headless examples/citadel-3d/scene.toml --ticks 240
kardyn inspect examples/citadel-3d/scene.toml --ticks 240
```

## Follow the relic

The courtyard script preloads `level2.toml`. With empty input, the hero collects the relic on tick 28, attaches a pickup component, and marks `relic_crystal` persistent. The hero reaches the portal on tick 102. The arrival script reads the original pickup tick and moves the same relic above the sanctum obelisk.

Inspect the final `persistent_entities` and `components.relic_crystal.pickup` fields. The carried entity is identified by name; its scene-local handle can change. This checks actor and component continuity across a real transition rather than merely checking that the destination parses.

The dependency report connects the obelisk mesh to its consuming scene and source entry. It follows declared scene links even before gameplay requests activation. Validation does not run the tour; the headless test does.

Sources: [courtyard script](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/examples/citadel-3d/script.ts), [arrival script](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/examples/citadel-3d/level2.ts), [transition contract](./scene-transitions).
