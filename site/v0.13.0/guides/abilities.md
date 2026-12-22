# Abilities and effects

Native 2D and 3D use `world.abilities` to own cooldowns, target selection, pulses and temporary modifiers. Scripts define actions and decide when to request them.

## Define on an existing actor

An ability needs damage or an effect. Omit `target` for a self cast. For directed actions, a target arc selects the nearest visible eligible entity; ties use entity name. Damage requires a living target with health. A self buff can apply to an actor without health, as in the [runnable systems example](./inventory#runnable-example).

```ts
w.abilities.define("player", "overdrive", {
  cooldownTicks: 120,
  effect: {
    id: "overdrive", durationTicks: 90,
    modifiers: { meleeDamage: 2 }
  }
});
const target = w.abilities.cast("player", "overdrive");
```

This excerpt assumes `w: WorldApi` and an existing `player`. The complete checked script is linked above.

## Check results

`cast` returns the affected name, or null on failure. Missing actors, cooldown, silence, defeat, pause and invalid targets can prevent a cast. A failed cast spends nothing. `cooldown` returns zero when ready and null for an unknown actor or ability; readiness alone does not guarantee a valid target.

`apply` applies an effect directly. Reapplying an identical spec adds a stack up to the maximum and refreshes the duration without resetting a scheduled pulse. A conflicting spec with an active ID fails. `remove` clears every stack and cancels pending pulses. `status` returns a detached snapshot or null.

## Connect modifiers

At melee contact, Rust adds `meleeDamage` from the attacker and subtracts `meleeArmor` from the defender. Direct and periodic damage bypass that armor. Other effect modifier names are game-defined. Equipment modifiers are separate; the script chooses how to feed them into attack damage.

Timers count unpaused simulation ticks, including a pre-step cast's starting tick. See [fixed-tick boundaries](./lifecycle#timer-boundaries).

Definitions, timers and effects survive script reloads. Despawning or scene changes discards them. Save slots persist progress such as equipment, rather than all actor ability state. Register abilities again for a new actor.

## Limits and host support

Each actor supports 64 learned abilities and 64 simultaneous effects. Cooldowns range from 0 to 65535 ticks and durations from 1 to 65535. A positive pulse interval must fit the duration. Repeating an identical definition preserves its current timer; a conflicting definition fails.

The standalone browser player returns false for definitions, apply and remove; null for cast, cooldown and status; zero for modifiers. Native gameplay tests cannot establish browser parity.

[AbilityApi](../api/AbilityApi) · [AbilitySpec](../api/AbilitySpec) · [Official guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.13.0/docs/abilities.md)
