---
title: TargetArc
---

# TargetArc

v0.26.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.26.0/sdk/kardyn.d.ts#L590)

2D or 3D targeting arc from the actor origin to visible collider centers.

## range

```ts
range: number;
```

## halfAngleDeg

Defaults to 60 degrees. Use 180 for all directions.

```ts
halfAngleDeg?: number;
```

## direction

World direction. Defaults to local +X in 2D and local -Z in 3D.

```ts
direction?: [number, number, number];
```

## tag

```ts
tag?: string;
```

## layers

```ts
layers?: number;
```

## occluders

```ts
occluders?: number;
```
