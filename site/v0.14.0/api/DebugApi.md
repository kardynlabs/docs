---
title: DebugApi
---

# DebugApi

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L214)

## clear

```ts
clear(): void;
```

## line

```ts
line(
    from: [number, number, number],
    to: [number, number, number],
    color?: [number, number, number, number],
  ): void;
```

## box

```ts
box(
    center: [number, number, number],
    halfExtents: [number, number, number],
    color?: [number, number, number, number],
  ): void;
```

## sphere

```ts
sphere(
    center: [number, number, number],
    radius: number,
    color?: [number, number, number, number],
  ): void;
```
