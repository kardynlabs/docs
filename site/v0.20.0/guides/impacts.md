# Physics diagnostics and the impact lab

The native impact lab combines a masked guard, two foot probes, a collision-triggered flinch and a clip-timed particle flash. The repository includes the upstream scene, script and courier mesh, with local SDK imports. The executable must be v0.20.0.

## Run the lab

Run these commands from the root of the documentation repository.

```sh
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.20.0/impact-lab/scene.toml --ticks 90
KARDYN_TELEMETRY=0 kardyn inspect examples/v0.20.0/impact-lab/scene.toml --ticks 20 --physics-debug
```

The headless test compares simulation passes. The ball hits on tick 20. The script checks the other body's name, closing speed, normal and same-tick brace state, then checks one flash and recovery to idle by tick 70.

<<< ../../../examples/v0.20.0/impact-lab/scene.toml{toml}

Read the [script](./animation-mixing#run-a-complete-example). In the engine checkout, the equivalent entry is `examples/third-person-3d/impact.toml`.

## Watch solid contacts

`world.impacts.watch` accepts a positive `minSpeed` in world units per second and 1 to 65535 `recoveryTicks`. Its optional `parameter` must be a dedicated boolean on the actor's current animation machine. Native Box2D and Jolt solid bodies are supported. Invalid settings preserve the existing watch. The engine sets the parameter before selecting transitions and clears it on recovery or `stop`.

Speed is relative linear velocity along the incoming normal immediately before physics. It excludes angular velocity, acceleration during the step and solver impulse. Sensors, separating bodies and below-threshold contacts do not trigger. The strongest qualifying contact wins in a tick, with ties resolved by other body name. Later qualifying hits restart recovery.

Read `impacts.get` in `onAfterFixedUpdate`. A detached [Impact](../api/Impact) contains the contact tick, other body, closing speed, world point, unit normal into the actor and remaining ticks including the current step. Check `hit.tick === world.tick` for a new hit. Outside recovery it returns null. Pausing freezes recovery. Despawning the actor removes the watch. Watches are scene-local. The [browser player](./browser) supports impact watches and 2D/3D `revolute`, `fixed` and `distance` joint constraints through its own JavaScript physics approximation. Contact timing and trajectories can differ from native physics.

## Inspect physics

Set `ccd = true` for fast dynamic bodies. A useful headless regression makes a body cross a thin obstacle within one discrete step and checks its position each tick. Allow next-tick contact delivery in Box2D. Sensors and teleports have no such guarantee.

Use F2 in a native window or `--physics-debug` in inspect/capture. Wireframes are cyan for static bodies, green for dynamic, yellow for kinematic and pink for sensors. Joint links are orange. Blue velocity lines project one fixed step without forces or obstacles. Red arrows show new solid contact normals from A toward B. Inspect JSON adds `debug_lines` without changing simulation or script geometry.

With a working graphics backend, you can capture the same state as a PNG.

```sh
KARDYN_TELEMETRY=0 kardyn capture examples/v0.20.0/impact-lab/scene.toml --ticks 20 --physics-debug --out contact.png
```

Headless success does not verify the PNG or visual skinning. See [ImpactApi](../api/ImpactApi) and the [upstream impact guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/docs/impacts.md).
