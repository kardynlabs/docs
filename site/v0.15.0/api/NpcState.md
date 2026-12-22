---
title: NpcState
---

# NpcState

v0.15.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.15.0/sdk/kardyn.d.ts#L458)

## mode

```ts
mode: "idle" | "patrol" | "follow" | "chase" | "search" | "attack"
    | "guard" | "retreat" | "return" | "defeated";
```

## target

```ts
target: string | null;
```

## waypoint

```ts
waypoint: number;
```

## cooldownTicks

```ts
cooldownTicks: number;
```

## memoryTicks

```ts
memoryTicks: number;
```

## lastSeen

```ts
lastSeen: [number, number, number] | null;
```
