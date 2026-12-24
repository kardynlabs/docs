---
title: ParticleProfile
---

# ParticleProfile

v0.17.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/sdk/kardyn.d.ts#L4)

Native particle controls shared by emitters and bursts.

## coneDeg

Half-angle from 0 to 180 degrees about velocity. Spread varies speed by ±spread.

```ts
coneDeg?: number;
```

## wind

World or camera-space acceleration in units per second squared.

```ts
wind?: [number, number, number];
```

## drag

Nonnegative exponential damping in inverse seconds.

```ts
drag?: number;
```

## sizeCurve

Up to eight absolute sizes at increasing normalized ages strictly between 0 and 1.

```ts
sizeCurve?: { at: number; value: number }[];
```

## colorCurve

Up to eight RGBA values at increasing normalized ages strictly between 0 and 1.

```ts
colorCurve?: { at: number; value: [number, number, number, number] }[];
```
