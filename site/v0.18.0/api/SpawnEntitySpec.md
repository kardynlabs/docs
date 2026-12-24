---
title: SpawnEntitySpec
---

# SpawnEntitySpec

v0.18.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/sdk/kardyn.d.ts#L462)

## meshSource

Reuse the mesh and size of a named 3D scene entity, including hidden templates.

```ts
meshSource?: string;
```

## name

```ts
name: string;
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

## linearVelocity

```ts
linearVelocity?: [number, number, number];
```

## parent

```ts
parent?: string;
```

## parentBone

```ts
parentBone?: string;
```
