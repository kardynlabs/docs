---
title: StateApi
---

# StateApi

v0.27.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/sdk/kardyn.d.ts#L294)

Key-value gameplay state carried across `world.loadScene` transitions and included in save slots.

## get

```ts
get<T = unknown>(key: string): T | null;
```

## set

```ts
set(key: string, value: unknown): void;
```

## delete

```ts
delete(key: string): boolean;
```

## keys

```ts
keys(): string[];
```

## clear

```ts
clear(): void;
```
