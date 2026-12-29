---
title: AbilityApi
---

# AbilityApi

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L631)

2D and 3D abilities, fixed-tick cooldowns, and status effects. Durations count unpaused simulation ticks including the cast tick.

## define

```ts
define(actor: string, id: string, spec: AbilitySpec): boolean;
```

## cast

Returns the affected entity, or null if the cast failed.

```ts
cast(actor: string, id: string): string | null;
```

## cooldown

Unknown actor or ability returns null. A ready timer returns zero.

```ts
cooldown(actor: string, id: string): number | null;
```

## apply

```ts
apply(actor: string, effect: EffectSpec): boolean;
```

## remove

```ts
remove(actor: string, id: string): boolean;
```

## status

```ts
status(actor: string, id: string): ActiveEffect | null;
```

## modifier

```ts
modifier(actor: string, key: string): number;
```

## Related types

[EffectSpec](./EffectSpec) · [AbilitySpec](./AbilitySpec) · [ActiveEffect](./ActiveEffect)
