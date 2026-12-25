# Fixed-tick lifecycle

Simulation time advances in fixed ticks independently of display frames. A scene with `fixed_dt = 0.016666668` runs at approximately 60 Hz. Multiplying a speed in world units per second by `dt` produces displacement for one tick. An impulse is already a momentum change and does not automatically need that multiplication.

## Hook order

| Stage | What to do |
| --- | --- |
| `onInit(world)` | Configure catalogs and abilities, bind controls, initialize or load progress; saves and settings stage until all initialization hooks succeed |
| `onFixedUpdate(world, dt)` | Read input and choose movement, attacks, casts and animation parameters |
| Native simulation | Advance NPC/navigation, melee and effects, physics and animation |
| `onCollision(world, event)` | Respond to contacts from the completed physics step |
| `onAfterFixedUpdate(world, dt)` | Read this tick's resolved health and hits; update feedback and assertions |
| Queued transition | Apply a requested scene change after post-step work |

The post-step hook runs once per **unpaused** tick, after combat, effects, physics, animation and collision callbacks. It does not run while a native menu pauses gameplay. Script/input ticks continue while paused, so guard gameplay requests in `onFixedUpdate` with `world.isPaused()`.

## Read results at the right time

`combatState(...).hits` in `onFixedUpdate` refers to the last completed step. Read it in `onAfterFixedUpdate` for same-tick feedback. Handle each hit in one hook; the next pre-step callback can still see it. Animation transitions evaluate declared parameters after `onFixedUpdate`.

## Timer boundaries

A cast during `onFixedUpdate` counts its starting tick. A cast from a collision callback or post-step hook begins counting on the next unpaused step. Cooldowns and effects freeze while paused. Effects pulse before expiring, including on their final tick.

For example, an ability cast on tick 100 with a 90-tick effect and a 30-tick pulse damages on ticks 129, 159 and 189. With a 120-tick cooldown, it can cast again on tick 220. A zero cooldown allows another cast immediately.

## Rendering and input logs

Rendering reads snapshots rather than driving game state. A lower render frame rate does not change the configured fixed `dt`. Input replay frames are sparse keyframes: held input continues until a subsequent frame replaces it. Record scene name, seed and fixed timestep together, and validate with [headless testing](./testing).

Sources: [combat timing](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/combat.md), [ability timing](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/abilities.md), [SDK lifecycle](../api/KardynScript).

Read [save compatibility](./save-compatibility#initialization-stages-saves-and-settings) before adding autosave.
