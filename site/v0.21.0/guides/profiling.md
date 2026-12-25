# Frame profiling

Use v0.21.0 benchmarks to distinguish simulation time, render-thread work and GPU passes. Run commands from the docs repository root. Each measured run starts from tick zero; warmup runs are unmeasured. Keep scene, replay (if used), ticks, dimensions, quality, hardware and driver fixed when comparing reports.

## Start without a GPU

```sh
KARDYN_TELEMETRY=0 kardyn bench examples/v0.21.0/caldera/scene.toml --ticks 60 --warmup 1 --samples 3 > caldera-sim.json
```

This runs determinism verification before timing. `profiling.simulation_ms` reports milliseconds per run, with nearest-rank min/p50/p95/p99/max distributions. `script` covers fixed-update, collision and post-step callbacks; `physics` covers the physics phase. `other` covers remaining runtime work. `total` excludes the render observer. A simulation-only report does not measure GPU cost.

## Profile rendered frames

These commands require a working native graphics backend:

```sh
KARDYN_TELEMETRY=0 KARDYN_QUALITY=medium kardyn bench examples/v0.21.0/caldera/scene.toml --ticks 60 --warmup 1 --samples 3 --render --width 640 --height 360 > caldera-render.json
KARDYN_TELEMETRY=0 kardyn bench examples/v0.21.0/caldera/scene.toml --ticks 60 --warmup 1 --samples 3 --render --no-gpu-timestamps > caldera-cpu.json
```

`render.frame_ms` includes snapshot creation through synchronous RGBA readback. It is not desktop FPS. CPU frame distributions pool all measured frames (ticks times samples). `render.cpu_ms` separates snapshot, prepare, scene build, upload, encode, submit and readback wait. `total_submit` excludes snapshot creation and blocking GPU wait. `profiling.simulation_ms.render_observer` also includes snapshot teardown and profile recording, so it differs from `render.frame_ms`.

`render.gpu` contains render-pass timestamps when supported. Check `available` and `reason` before using its values. With unsupported hardware or `--no-gpu-timestamps`, CPU profiling continues, `frames_measured` is zero and timing aggregates are null. Zero measured frames does not mean zero GPU cost.

Passes include shadows, main scene, SSAO, bloom and composite/HUD. Cached shadow passes skipped on a frame have fewer samples. Repeated same-name blur passes sum within a frame. `total_pass_ms` sums pass durations; `span_ms` spans earliest start through latest end. Pass overlap can make the sum larger than the span. Transfers outside render passes, including image readback and timestamp resolution, are excluded from GPU pass times. Driver timing granularity varies.

## Read memory numbers carefully

Reports retain `schema_version: 1` and top-level time/throughput units. Profiling and memory sections are additive and include their own units and coverage. Read those fields before comparing values.

`memory.rust_heap` measures requested bytes through Rust's global allocator across process threads. Per-run deltas exclude warmups, scene loading, determinism verification and JSON serialization. It excludes direct C/C++ allocations in QuickJS, Jolt and Box2D, allocator overhead and GPU VRAM. Net bytes can be negative if a run frees earlier allocations. Linux RSS samples process pages at run boundaries; other platforms report null. `render.material_texture_bytes` is the logical material texture cache size including mips, not total VRAM.

## Check pipeline caching

Look at `render.shader_cache` in `caldera-render.json`. To compare the same workload with the native cache disabled, run

```sh
KARDYN_TELEMETRY=0 KARDYN_SHADER_CACHE=0 KARDYN_QUALITY=medium kardyn bench examples/v0.21.0/caldera/scene.toml --ticks 60 --warmup 1 --samples 3 --render --width 640 --height 360 > caldera-no-cache.json
```

Expect `fallback-disabled-by-env` and zero `pipelines_with_cache` in the second report. Check that `final_snapshot_sha256` matches the first report. Compare `initialization_ms` separately from frame timings. The pipeline count includes cold starts and tells you how many pipelines received a cache. It cannot tell you how much time you saved.

Kardyn keeps the cache in memory. Each CLI invocation starts a new process. On a supported Vulkan device, a cold start can report `cold-miss`. To see a `warm-hit`, recreate the renderer with matching settings on the same adapter in one process. See the [Rust host example](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/shader-cache.md#rust-hosts). Other devices can fall back to ordinary pipeline creation.

## Compare large scenes

From the root of the **matching engine checkout**, run the bundled [stress test](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/benchmarks/stress-scenes.md) with Python 3.9 or newer. The CLI installer on its own does not include the script.

```sh
KARDYN_TELEMETRY=0 python3 scripts/stress-scenes.py --bin "$(command -v kardyn)" --render > frames.json
```

Read the `2d` and `3d` reports separately. Each scene contains 4,096 boxes. The default run measures 90 frames per scene at 640 by 360 after warmup. Check `verification.deterministic` and compare each scene's snapshot digest across quality presets before interpreting frame times. This workload exercises batching, physics and scene traversal. Use a separate scene with imported assets to test [streaming](./streaming).

## Watch a native window

```sh
KARDYN_TELEMETRY=0 kardyn run examples/v0.21.0/caldera/scene.toml --window
```

F3 toggles a 120-frame raw wall-clock history plus smoothed headline FPS. The graph spans 0 to 50 ms with 16.7 and 33.3 ms guides. Spikes above 50 ms clip visually but remain in history and the peak readout. These are whole window-frame durations, distinct from offscreen readback timing. A frame can run zero to eight fixed ticks; long hitches can slow simulation when catch-up reaches its cap. Diagnostics do not change replay state.

Sources: [v0.21.0 profiling contract](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/profiling.md), [benchmark JSON schema](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/benchmarks/bench.schema.json), [F3 frame timing](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/frame-timing.md).
