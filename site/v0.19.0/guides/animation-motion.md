# Root motion, events and sync markers

Native v0.19.0 advances motion tracks on fixed ticks, including headless tests and replays. Configure [setAnimationMotion](../api/WorldApi#setanimationmotion) once for an animated actor. The [impact lab](./impacts) uses a flinch event to emit one particle flash and asserts that the event fires once.

## Bind tracks

[AnimationMotionSpec](../api/AnimationMotionSpec) accepts `root: { node: "Root" }` for a uniquely named glTF scene root and a `clips` map containing named event and marker arrays. The actor needs an animation descriptor or an active clip set with `setAnimation`. Match names and times to the actual mesh. For cues alone, omit `root`. For movement alone, omit `clips`. Pass null to disable both. Invalid requests return false and retain the old tracks. Clip and machine changes preserve tracks. Rebind after replacing a mesh.

## Apply movement

The base clip supplies local translation from each playback step's start to end, including completed loop displacements. One-shot clips stop moving at the last sample. Clip switches, clock resets and synchronized transitions start a fresh interval to avoid jumps.

Extraction uses local X/Z, with `vertical: true` adding Y. After mixing and crossfading, extracted channels are held at root rest translation before IK. Rotation stays in the pose. Blend trees, layers and fades change appearance while the base clip drives gameplay.

Use an unparented 3D actor without a body, or a kinematic body with a solid sweepable collider. Entity scale and mesh size scale the delta, then entity rotation moves it into world space. Kinematic motion sweeps stop or slide at walls. The sweep runs after physics, so new contacts arrive on the next physics step. Avoid controller translation on the same axes.

Read `rootMotion(name)` after simulation for the actual world-space displacement, including collision limits. A stationary enabled actor returns `[0, 0, 0]`. Unknown actors or disabled extraction return null.

## Read cues after simulation

Events use seconds in `(0, duration]`. Duration events fire at the loop boundary. Crossings arrive chronologically, including multiple loops, with ties in declaration order. Read `animationEvents(name)` in `onAfterFixedUpdate`. Repeated reads return copies of the same events. Paused playback clears output on the next step.

An actor accepts up to 64 named clips and 256 total events and markers. Each tick reports at most the first 256 crossed events. Names must be nonblank, contain no control characters and fit in 128 UTF-8 bytes.

## Synchronize transitions

Set `sync_phase = true` on a machine transition between looping clips. Markers use `[0, duration)` with distinct names and times per clip. Matching consecutive marker pairs preserve the fraction between them, including the last-to-first interval. Earlier destination events are skipped. Fewer than two markers or mismatched surrounding pairs falls back to normalized clip phase. One-shot clips begin at zero.

The [browser player](./browser) supports root motion, events and markers. Check event timing and deformation on each target. See the [upstream motion guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.19.0/docs/animation-motion.md) and [state-machine format](https://github.com/kardynlabs/kardyn-engine/blob/v0.19.0/docs/animation.md).
