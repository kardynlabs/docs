---
title: NpcState
---

# NpcState

v0.20.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/sdk/kardyn.d.ts#L567)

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
