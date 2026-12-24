---
title: NetworkApi
---

# NetworkApi

v0.17.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/sdk/kardyn.d.ts#L834)

## snapshot

```ts
snapshot(): NetworkSnapshot;
```

## submitInput

Replace this tick's local input. Returns false offline or for invalid input.

```ts
submitInput(input: NetworkInput): boolean;
```

## Related types

[NetworkInput](./NetworkInput) · [NetworkSnapshot](./NetworkSnapshot)
