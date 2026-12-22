---
title: EventApi
---

# EventApi

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L597)

Native only. All readers see the same events for one tick after emission.

## emit

```ts
emit(topic: string, payload?: unknown): boolean;
```

## read

```ts
read<T = unknown>(topic?: string): GameEvent<T>[];
```

## Related types

[GameEvent](./GameEvent)
