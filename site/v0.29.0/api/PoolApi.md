---
title: PoolApi
---

# PoolApi

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L934)

2D and 3D scene-local entity pools on desktop and web. Pooled entities are not persistent across scenes.

## create

```ts
create(pool: string, spec: PoolSpec): boolean;
```

## acquire

Acquire a slot and spawn a live entity reset to the template, or null when full or invalid.

```ts
acquire(pool: string, overrides?: PoolAcquireSpec): string | null;
```

## release

Despawn a live pooled entity and return its slot. Rejects stale, repeated or non-pooled names.

```ts
release(entity: string): boolean;
```

## releaseAll

Despawn all active entities in the pool and return how many were released.

```ts
releaseAll(pool: string): number;
```

## destroy

Despawn all active entities in the pool and remove the pool definition.

```ts
destroy(pool: string): boolean;
```

## isActive

```ts
isActive(entity: string): boolean;
```

## poolOf

```ts
poolOf(entity: string): string | null;
```

## stats

```ts
stats(pool: string): PoolStats | null;
```

## list

```ts
list(): string[];
```

## Related types

[PoolSpec](./PoolSpec) · [PoolAcquireSpec](./PoolAcquireSpec) · [PoolStats](./PoolStats)
