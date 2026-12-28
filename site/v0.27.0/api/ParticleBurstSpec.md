---
title: ParticleBurstSpec
---

# ParticleBurstSpec

v0.27.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/sdk/kardyn.d.ts#L777)

## profile

Desktop-only velocity cone, wind, drag, and lifetime curves. Ignored by the browser player.

```ts
profile?: ParticleProfile;
```

## tailOffset

Render a 3D ribbon from this offset to each particle.

```ts
tailOffset?: [number, number, number];
```

## streakSeconds

Extend each 3D ribbon backwards along its velocity by this duration.

```ts
streakSeconds?: number;
```

## cameraSpace

Use camera-relative positions and velocities with the foreground depth range.

```ts
cameraSpace?: boolean;
```

## position

```ts
position?: [number, number, number];
```

## velocity

```ts
velocity?: [number, number, number];
```

## spread

```ts
spread?: number;
```

## count

```ts
count?: number;
```

## color

```ts
color?: [number, number, number, number];
```

## size

```ts
size?: number;
```

## lifetime

```ts
lifetime?: number;
```

## gravityScale

```ts
gravityScale?: number;
```

## Related types

[ParticleProfile](./ParticleProfile)
