---
title: EventApi
---

# EventApi

v0.21.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/sdk/kardyn.d.ts#L722)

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
