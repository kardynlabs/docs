# Native architecture

Rust owns the work that scales with entities, pixels and samples. TypeScript in QuickJS-ng supplies game rules, triggers and state changes. Keep crowd scans and per-entity hot loops in native services and ask them for the results gameplay needs.

| Layer | Responsibility |
| --- | --- |
| Core | Scene parsing, generational entity handles, fixed clock, seeded randomness and input logs |
| Physics | Box2D v3 for 2D and Jolt for 3D, behind common queries and movement APIs |
| Script | QuickJS-ng, TypeScript transpilation, relative imports and gameplay hooks |
| Runtime | Fixed ticks, entity lifecycle, components, events, pools, scene changes and progress |
| Render and audio | Snapshot-driven wgpu rendering and native audio mixing |
| Hosts | CLI, window adapter, mobile integration and the separate browser player |

The native runtime advances simulation independently of GPU presentation. Replay identity includes the scene, seed and fixed timestep. Test repeatability with the same release and assets; a browser export does not inherit every native service.

## Runtime data

[ComponentApi](../api/ComponentApi) attaches serializable gameplay data to named entities. [EventApi](../api/EventApi) queues events for scripts. [PoolApi](../api/PoolApi) reuses configured entities. Use the SDK signatures and check null/boolean results. [Persistent actors](./scene-transitions) can carry their components across scenes; pool leases and queued events remain scene-local.

The portable WebAssembly core supports scene parsing, RNG, tilemap processing and audio. Native Box2D/Jolt and QuickJS-ng remain native host dependencies. See [export support](./exports) before selecting a target.

## Stable progress storage

Native exported games use `kardyn/games/<id>/saves` in the OS local data directory, separate from the temporary asset cache. Keep the `kardyn.project` UUID across builds. Without one, content changes can select a different save directory through the bundle hash. Create the ID with `kardyn project-id <dir>` before the first export. Existing cache saves are not moved automatically.

Use an absolute `KARDYN_GAME_DATA_HOME` to isolate exported-game data during testing. The project ID still separates games inside it. For development scenes use `--save-dir` and follow [save compatibility](./save-compatibility).

Source: [v0.19.0 architecture](https://github.com/kardynlabs/kardyn-engine/blob/v0.19.0/docs/architecture.md).
