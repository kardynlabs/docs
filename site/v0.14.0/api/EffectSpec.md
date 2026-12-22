---
title: EffectSpec
---

# EffectSpec

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L375)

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
