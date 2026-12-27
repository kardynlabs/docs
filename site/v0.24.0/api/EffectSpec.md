---
title: EffectSpec
---

# EffectSpec

v0.24.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/sdk/kardyn.d.ts#L601)

## id

```ts
id: string;
```

## durationTicks

```ts
durationTicks: number;
```

## maxStacks

```ts
maxStacks?: number;
```

## pulse

```ts
pulse?: { intervalTicks: number; damage: number };
```

## silence

```ts
silence?: boolean;
```

## modifiers

meleeDamage and meleeArmor affect native contact. Other keys are game-defined.

```ts
modifiers?: Record<string, number>;
```
