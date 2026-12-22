---
title: InventoryCatalog
---

# InventoryCatalog

v0.13.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.13.0/sdk/kardyn.d.ts#L481)

## capacity

Number of backpack stacks, from 1 to 256.

```ts
capacity: number;
```

## items

```ts
items: Record<string, {
    maxStack?: number;
    slot?: string;
    modifiers?: Record<string, number>;
  }>;
```
