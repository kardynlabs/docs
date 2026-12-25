# Your first 3D project

Start with a falling crate on a lit floor:

```sh
KARDYN_TELEMETRY=0 kardyn init first-3d --mode 3d
KARDYN_TELEMETRY=0 kardyn test --headless first-3d/scene.toml --ticks 120
KARDYN_TELEMETRY=0 kardyn run first-3d/scene.toml --window
```

## Understand the scene

The 3D scaffold selects Jolt physics, a perspective camera, a static floor and a dynamic box named `crate`. Y is up. Gravity acts downward along Y. The camera looks at `[0, 1, 0]` from `[4.5, 3.5, 6]`.

`half_extents = [0.5, 0.5, 0.5]` makes a collider one unit across. The body has mass 1.5, so an impulse produces a different velocity change than it would on a one-unit mass. Lighting and render roughness affect appearance without changing physics.

::: details Complete scene.toml
<<< ../../../examples/v0.21.0/first-3d/scene.toml{toml}
:::

## Validate contact

The full script checks the crate remains above the floor and records crate/floor collisions:

<<< ../../../examples/v0.21.0/first-3d/script.ts{ts}

The headless test requires at least one contact by tick 120 and compares both deterministic passes. It checks simulation, not pixels.

## Grow into a character game

For character movement, use an unparented **kinematic** 3D body. `moveThirdPerson` takes intent once per fixed tick; it is not designed for this scaffold's dynamic crate. Request `orbitCamera` before movement, use its heading for movement, and let the camera resolve its position after physics.

The engine checkout includes a complete character course. From the engine checkout with the matching CLI on PATH, run the following commands.

```sh
KARDYN_TELEMETRY=0 kardyn test --headless examples/third-person-3d/scene.toml --replay examples/third-person-3d/equipment.json
KARDYN_TELEMETRY=0 kardyn run examples/third-person-3d/scene.toml --window
```

See [Beacon 03 controls and setup](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/examples/third-person-3d/README.md), [ThirdPersonInput](../api/ThirdPersonInput), [OrbitCameraInput](../api/OrbitCameraInput), and the [native export limits](./exports).
