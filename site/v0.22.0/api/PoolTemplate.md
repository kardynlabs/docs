---
title: PoolTemplate
---

# PoolTemplate

v0.22.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.22.0/sdk/kardyn.d.ts#L727)

## meshSource

Reuse the mesh, size and material of a named 3D scene entity, including hidden templates.

```ts
meshSource?: string;
```

## tags

```ts
tags?: string[];
```

## position

```ts
position?: [number, number, number];
```

## rotationDeg

```ts
rotationDeg?: [number, number, number];
```

## scale

```ts
scale?: [number, number, number];
```

## bodyType

```ts
bodyType?: "static" | "dynamic" | "kinematic";
```

## mass

```ts
mass?: number;
```

## friction

```ts
friction?: number;
```

## restitution

```ts
restitution?: number;
```

## linearDamping

```ts
linearDamping?: number;
```

## angularDamping

```ts
angularDamping?: number;
```

## gravityScale

```ts
gravityScale?: number;
```

## fixedRotation

```ts
fixedRotation?: boolean;
```

## ccd

```ts
ccd?: boolean;
```

## shape

```ts
shape?: "box" | "circle" | "sphere" | "capsule";
```

## halfExtents

```ts
halfExtents?: [number, number, number];
```

## radius

```ts
radius?: number;
```

## halfHeight

```ts
halfHeight?: number;
```

## isSensor

```ts
isSensor?: boolean;
```

## layer

```ts
layer?: number;
```

## mask

```ts
mask?: number;
```

## color

```ts
color?: [number, number, number, number];
```

## emissive

```ts
emissive?: [number, number, number];
```

## linearVelocity

```ts
linearVelocity?: [number, number, number];
```

## angularVelocity

```ts
angularVelocity?: [number, number, number];
```

## castShadow

```ts
castShadow?: boolean;
```

## health

```ts
health?: number;
```

## emitter

```ts
emitter?: ParticleEmitterDesc;
```

## trail

```ts
trail?: TrailDesc;
```

## parent

```ts
parent?: string;
```

## parentBone

```ts
parentBone?: string;
```

## Related types

[ParticleEmitterDesc](./ParticleEmitterDesc) · [TrailDesc](./TrailDesc)
