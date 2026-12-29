---
title: ImpactApi
---

# ImpactApi

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L118)

Pre-solver contact speed watches and optional animation parameter triggers.

## watch

```ts
watch(entity: string, spec: { minSpeed: number; recoveryTicks: number; parameter?: string }): boolean;
```

## get

```ts
get(entity: string): Impact | null;
```

## stop

```ts
stop(entity: string): boolean;
```

## Related types

[Impact](./Impact)
