---
title: PoolSpec
---

# PoolSpec

v0.16.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/sdk/kardyn.d.ts#L762)

## capacity

Fixed slot capacity, from 1 to 4096.

```ts
capacity: number;
```

## prewarm

Optional number of slot buffers to pre-allocate at creation (0 to capacity).

```ts
prewarm?: number;
```

## template

```ts
template?: PoolTemplate;
```

## Related types

[PoolTemplate](./PoolTemplate)
