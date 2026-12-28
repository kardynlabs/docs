---
title: PostProcessSpec
---

# PostProcessSpec

v0.27.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/sdk/kardyn.d.ts#L344)

Runtime 3D post-processing and decal parameters for `world.setPostProcess`.

## contactShadows

Directional contact shadow strength in [0, 1].

```ts
contactShadows?: number;
```

## decals

Replace the active world projections, up to 16. Pass [] to clear.

```ts
decals?: Decal[];
```

## tonemap

```ts
tonemap?: boolean;
```

## exposure

```ts
exposure?: number;
```

## bloomIntensity

```ts
bloomIntensity?: number;
```

## bloomThreshold

```ts
bloomThreshold?: number;
```

## fogColor

```ts
fogColor?: [number, number, number] | null;
```

## fogStart

```ts
fogStart?: number;
```

## fogEnd

```ts
fogEnd?: number;
```

## ssaoIntensity

```ts
ssaoIntensity?: number;
```

## ssaoRadius

```ts
ssaoRadius?: number;
```

## Related types

[Decal](./Decal)
