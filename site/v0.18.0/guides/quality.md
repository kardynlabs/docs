# Graphics quality

These environment settings control native desktop rendering in v0.18.0. Compare the same scene, tick, camera and output size. Run from the docs repository root:

```sh
KARDYN_TELEMETRY=0 KARDYN_QUALITY=low kardyn capture examples/v0.18.0/caldera/scene.toml --ticks 60 --width 1280 --height 720 --out caldera-low.png
KARDYN_TELEMETRY=0 KARDYN_QUALITY=high kardyn capture examples/v0.18.0/caldera/scene.toml --ticks 60 --width 1280 --height 720 --out caldera-high.png
```

Both PNGs are 1280 by 720. Low renders the scene internally at 640 by 360 and resamples it. The HUD stays at output resolution.

| Setting | Low | Medium | High (default) |
| --- | --- | --- | --- |
| MSAA | Off | Off | 4 samples |
| Linear render scale | 0.5 | 0.75 | 1.0 |
| Relative scene pixels | 25% | 56.25% | 100% |
| Shadow size per layer | 512 by 512 | 1024 by 1024 | 2048 by 2048 |
| Ambient occlusion | Off | Scene setting | Scene setting |
| Contact shadows | Off | Off | Scene setting |
| Bloom blur passes when enabled | 0 | 1 | 2 |

Presets cap scene effects. Tone mapping and exposure follow the scene at every preset. Mesh detail is separate (`KARDYN_LOD`). Simulation, replay and physics are independent of quality. These variables do not configure browser or mobile rendering.

## Override the preset

The engine starts at high, applies `KARDYN_QUALITY`, then applies `KARDYN_RENDER_SCALE` and `KARDYN_MSAA`. Values are case insensitive; empty variables have no effect. Invalid values warn on stderr and retain the previous setting.

- Render scale must be positive and finite. It clamps to 0.25 through 2.0 with a warning.
- MSAA accepts `1` or `off`, and `4` or `4x`. No other sample counts are supported.

```sh
KARDYN_TELEMETRY=0 KARDYN_QUALITY=medium KARDYN_MSAA=4 kardyn run examples/v0.18.0/caldera/scene.toml --window
KARDYN_TELEMETRY=0 KARDYN_RENDER_SCALE=1.5 kardyn capture examples/v0.18.0/caldera/scene.toml --ticks 60 --width 1280 --height 720 --out caldera-large.png
```

The second command renders at 1920 by 1080 before downsampling. Internal dimensions round to the nearest pixel, minimum one, and shrink together if device texture limits would be exceeded. Bilinear resampling can soften pixel art. Projection, pointer coordinates and output size retain requested dimensions.

In PowerShell, set variables before the command: `$env:KARDYN_QUALITY = "medium"`. Start a new process to compare settings. Rust hosts must recreate the renderer when changing MSAA or shadow map resolution. There is no TypeScript quality setter.

Use [rendered benchmarks](./profiling) to inspect resolved settings and measure changes on your hardware. Frame rate depends on the scene and hardware.

Source: [v0.18.0 quality guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/quality.md).
