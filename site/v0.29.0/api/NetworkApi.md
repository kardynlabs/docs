---
title: NetworkApi
---

# NetworkApi

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L984)

Fixed-tick multiplayer input session bridge (`kardyn host` on desktop and `?ws=` on web).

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
