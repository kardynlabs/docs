# Caldera walkthrough

Use the v0.22.0 executable with the eleven projects in `examples/v0.22.0`. Run commands from the docs repository root. This copy of Caldera includes the upstream 41 by 41 terrain grid, script and twilight panorama. Only the scene/script entry names and SDK import differ from upstream.

```sh
KARDYN_TELEMETRY=0 kardyn --version
KARDYN_TELEMETRY=0 kardyn validate examples/v0.22.0/caldera --json
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.22.0/caldera/scene.toml --ticks 120
```

Expect `kardyn 0.22.0`. Initialization checks that a downward ray hits the submerged crater floor and all eight vent emitters accept their profiles. The moving sphere is a visual probe. The headless test checks simulation and assertions. Use a capture to check lighting.

## Inspect the scene

With a working native desktop graphics driver:

```sh
KARDYN_TELEMETRY=0 kardyn capture examples/v0.22.0/caldera/scene.toml --ticks 60 --width 960 --height 540 --out caldera.png
KARDYN_TELEMETRY=0 kardyn run examples/v0.22.0/caldera/scene.toml --window
```

![Caldera at tick 60 with a reflective sphere above a ring of eight glowing vents and a crater rim at sunset.](./images/caldera.png)

At tick 60 the sphere reflects the horizon and the eight vents emit sparks. Higher elevations blend from slate into pale rock. Steep slopes darken. Press F2 in the window to show the collider grid. See [terrain](./terrain) before changing sample order or scale.

The sphere and pool reflect the twilight panorama. `environment_yaw_deg` rotates the sky and indirect lighting together. `ibl_diffuse` and `ibl_specular` independently scale the indirect terms, multiplied by `ibl_intensity`. Direct lights and emission are unchanged. The one local `reflection_probe` box applies parallax correction inside its bounds and fades to distant sky near the edge. It reuses the panorama: the vents, moving geometry and lights are not captured in the reflection. This is a native rendering feature; the standalone browser player does not simulate local reflections.

## Particle profiles

The script gives each vent a 13 degree cone half-angle, wind acceleration along world X, exponential drag and absolute size/color keys. Reverse the wind X value to reverse drift. Emitter offset and launch velocity are local to the entity; launched particles move independently.

<<< ../../../examples/v0.22.0/caldera/script.ts{ts}

[ParticleProfile](../api/ParticleProfile) controls native particle curves. Curves accept up to eight keys, with strictly increasing ages strictly between 0 and 1. Size values are nonnegative. All numbers must be finite. Invalid profiles return false without replacing the emitter or consuming random numbers. Native bursts remain limited to 128 particles per call and the simulation retains the newest 1,024 live particles across emitters and bursts. Browser bursts ignore profiles; continuous emitters are native.

## Package and compare

```sh
KARDYN_TELEMETRY=0 kardyn package examples/v0.22.0/caldera/scene.toml --verify --out caldera-build
KARDYN_TELEMETRY=0 kardyn verify caldera-build
KARDYN_TELEMETRY=0 kardyn test --headless caldera-build/scene.toml --ticks 120
```

Keep the output directory together, including the panorama and script. Compare [quality presets](./quality) at the same tick and resolution. Use [profiling](./profiling) to separate simulation, CPU submission and GPU pass costs. [Streaming](./streaming) changes window loading behavior, with neutral placeholders on the first load.

Sources: [upstream Caldera](https://github.com/kardynlabs/kardyn-engine/blob/v0.22.0/examples/sanctuary-3d/CALDERA.md), [environment controls](https://github.com/kardynlabs/kardyn-engine/blob/v0.22.0/docs/environment.md), [particle rules](https://github.com/kardynlabs/kardyn-engine/blob/v0.22.0/docs/particles.md).
