---
title: ParticleEmitterDesc
---

# ParticleEmitterDesc

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L39)

Continuous particles attached to an entity. Offset and velocity use entity local space; lifetimes use seconds.

## profile

```ts
profile?: ParticleProfile;
```

## rate

Particles per second, accumulated on fixed simulation ticks.

```ts
rate?: number;
```

## offset

```ts
offset?: [number, number, number];
```

## velocity

```ts
velocity?: [number, number, number];
```

## spread

```ts
spread?: number;
```

## colorStart

```ts
colorStart?: [number, number, number, number];
```

## colorEnd

```ts
colorEnd?: [number, number, number, number];
```

## sizeStart

```ts
sizeStart?: number;
```

## sizeEnd

```ts
sizeEnd?: number;
```

## lifetime

```ts
lifetime?: number;
```

## gravityScale

```ts
gravityScale?: number;
```

## enabled

```ts
enabled?: boolean;
```

## Related types

[ParticleProfile](./ParticleProfile)
