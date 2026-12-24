# Asset streaming

Desktop windows load assets synchronously by default in v0.20.0. Enable background decoding for a native window, then press F3 to inspect ready, loading and failed asset counts:

```sh
KARDYN_TELEMETRY=0 KARDYN_STREAMING=1 kardyn run examples/v0.20.0/caldera/scene.toml --window
```

Tune worker count with `KARDYN_STREAMING_WORKERS` and queue capacity with `KARDYN_STREAMING_MAX_IN_FLIGHT`. Start with the defaults and measure on the target device. These window variables leave CLI captures and benchmarks synchronous. Streaming is a renderer feature; it differs from `world.preloadScene` and has no TypeScript asset-streaming controls.

## What runs in the background

Workers read files, discover dependencies and decode PNG, KTX2/BC7 and glTF/GLB content, including sky panoramas, tilemaps, material maps, skeletons, clips, embedded images and external buffers. With `KARDYN_LOD=1`, workers also generate mesh detail levels.

The render thread commits completed assets at frame start. GPU uploads, mip generation and bind groups still run there. Fonts, procedural geometry and simulation queries such as bone sockets stay synchronous. Browser and mobile 2D rendering are unchanged. Streaming reduces some loading work on the render thread; it cannot remove every hitch.

## First load, reload and errors

On first load, pending materials use neutral textures, the sky uses a procedural gradient or clear color, and meshes appear when ready. On reload, the last valid asset stays visible until its replacement succeeds. A failed reload can keep that fallback. Inspect stderr and F3 before treating a placeholder as a missing scene entity.

KTX2/BC7 uploads validate slot color space and device limits on the render thread. A source/dependency change can trigger a retry. Moving a rejected texture to a matching slot can clear its error on the next render. Stale generations are discarded. Cached assets remain resident until replaced or explicitly cleared; streaming is not automatic memory eviction.

## Rust host controls

A window host can return `Some(StreamConfig::default())` from `WindowHost::streaming_config`, implement `on_streaming_update` for progress/errors, and prefetch through a cloneable `StreamPrefetcher`.

`max_in_flight` covers queued, active and completed jobs awaiting commit. `max_commits_per_poll` limits work per poll; `hot_reload_interval` controls checks. Repeated requests for the same asset kind and normalized path share pending work. A full queue returns `StreamSubmit::Deferred`: retry later. Waiting for accepted jobs does not load deferred requests.

For offscreen Rust tests, explicitly enable streaming, prefetch the snapshot, check deferred work, wait with a timeout, and inspect errors both before and after rendering. `wait_for_streaming` drains decode work; the first frame using a KTX2/BC7 texture still performs GPU validation. Successful decode alone does not prove successful upload.

Sources: [v0.20.0 streaming guide and Rust examples](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/docs/streaming.md), [native frame profiling](./profiling).
