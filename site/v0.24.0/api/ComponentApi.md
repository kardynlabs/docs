---
title: ComponentApi
---

# ComponentApi

v0.24.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/sdk/kardyn.d.ts#L836)

Per-entity JSON components on desktop and web. Each value is copied and must fit in 4096 bytes of JSON.

## set

```ts
set(entity: string, key: string, value: unknown): boolean;
```

## get

```ts
get<T = unknown>(entity: string, key: string): T | null;
```

## has

```ts
has(entity: string, key: string): boolean;
```

## remove

```ts
remove(entity: string, key: string): boolean;
```

## keys

```ts
keys(entity: string): string[];
```

## query

Names of live entities with all 1 to 16 requested components, sorted by name.

```ts
query(...keys: string[]): string[];
```
