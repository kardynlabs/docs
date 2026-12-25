---
title: RoundSpec
---

# RoundSpec

v0.21.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/sdk/kardyn.d.ts#L123)

## origin

```ts
origin: [number, number, number];
```

## direction

```ts
direction: [number, number, number];
```

## maxDistance

```ts
maxDistance: number;
```

## exclude

```ts
exclude?: string;
```

## energy

```ts
energy: number;
```

## momentum

```ts
momentum: number;
```

## resistanceByTag

Energy per world unit. Strongest matching tag wins. Untagged cover stops the round.

```ts
resistanceByTag: Record<string, number>;
```
