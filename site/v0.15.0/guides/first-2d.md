# Your first 2D project

Create a bouncing player using the release's built-in scaffold:

```sh
KARDYN_TELEMETRY=0 kardyn init first-2d --mode 2d
KARDYN_TELEMETRY=0 kardyn test --headless first-2d/scene.toml --ticks 120
```

## Read the scene

The generated scene has an orthographic camera, a static plane named `floor`, and a dynamic circle named `player`. Physics uses the XY plane; Z stays zero. `collider` determines contact, while `render` determines appearance. Editing a render primitive alone does not change the collider.

The scene metadata is:

```toml
[scene]
name = "first-2d"
mode = "2d"
fixed_dt = 0.016666668
gravity = [0.0, -9.81, 0.0]
seed = 1
background = [0.07, 0.09, 0.14, 1.0]
default_ticks = 120
```

The complete scene and script below are the v0.15.0 scaffold with the floor-contact assertion filtered to player/floor contacts. They are checked with the official binary.

::: details Complete scene.toml
<<< ../../../examples/v0.15.0/first-2d/scene.toml{toml}
:::

## Read the script

<<< ../../../examples/v0.15.0/first-2d/script.ts{ts}

`applyImpulse` changes a dynamic body's momentum. This example applies horizontal impulses on each fixed tick while input is held. The Space impulse is a simple demonstration; it does not check grounded state and can fire in midair. Use a character controller for grounded platformer movement.

`onCollision` receives contacts after physics. The test checks the contact count at tick 120. Use [onAfterFixedUpdate](./lifecycle) when an assertion needs the result of the current physics step.

## Run, edit, replay

```sh
KARDYN_TELEMETRY=0 kardyn run first-2d/scene.toml --window
KARDYN_TELEMETRY=0 kardyn run first-2d/scene.toml --window --record first-2d/input.json
KARDYN_TELEMETRY=0 kardyn test --headless first-2d/scene.toml --ticks 120 --replay first-2d/input.json
```

The final command tests the first 120 ticks. Set `--ticks` to the interval you want to reproduce. Close the recording window to finish the input log. See [replay semantics](./testing).

For editor checking, install TypeScript locally in your project and run `npx tsc --noEmit -p first-2d`. That is optional tooling, separate from the engine. Continue with [world APIs](./scripting).
