---
title: InventoryApi
---

# InventoryApi

v0.28.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.28.0/sdk/kardyn.d.ts#L818)

2D and 3D item stacks and equipment slots on desktop and web. Mutations are atomic. Counts exclude worn equipment.

## configure

```ts
configure(owner: string, catalog: InventoryCatalog): boolean;
```

## add

```ts
add(owner: string, item: string, count?: number): boolean;
```

## remove

```ts
remove(owner: string, item: string, count?: number): boolean;
```

## transfer

```ts
transfer(from: string, to: string, item: string, count?: number): boolean;
```

## equip

```ts
equip(owner: string, slot: string, item: string): boolean;
```

## unequip

```ts
unequip(owner: string, slot: string): boolean;
```

## inspect

```ts
inspect(owner: string): InventoryView | null;
```

## count

```ts
count(owner: string, item: string): number;
```

## equipped

```ts
equipped(owner: string, slot: string): string | null;
```

## modifier

```ts
modifier(owner: string, key: string): number;
```

## Related types

[InventoryCatalog](./InventoryCatalog) · [InventoryView](./InventoryView)
