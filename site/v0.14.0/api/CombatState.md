---
title: CombatState
---

# CombatState

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L453)

## health

```ts
health: number | null;
```

## phase

```ts
phase: "idle" | "windup" | "active" | "recovery";
```

## hits

Hits resolved during the last completed simulation step.

```ts
hits: { target: string; damage: number; remaining: number }[];
```
