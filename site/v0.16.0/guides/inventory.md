# Inventory and equipment

`world.inventory` is a native 2D/3D service. An owner is a stable string ID and can outlive an entity or scene. Configure every owner and catalog before adding items or loading a save.

## Catalog and stacks

The checked systems example configures two owners and a sword with a signed damage bonus. Items without `maxStack` default to one per stack. Capacity counts backpack stacks, not total units. Worn items occupy named slots outside the pack.

## Transfer and equip

`transfer` moves packed items between distinct owners with compatible item definitions. `equip` removes one packed copy and returns the previous slot item to the pack. `unequip` needs backpack space. Each mutation is atomic, returning false without partial changes when it cannot complete.

Pickup and equip are separate operations. A successful pickup remains in the bag if equip subsequently fails. `count` excludes equipped copies; use `equipped` or `inspect` to inspect gear. Inspection returns a detached view, so refresh it after changes.

Equipment modifier names are game-defined. Rust sums bonuses from equipped items, but your script must connect those totals to movement or combat. The example passes its `damage` bonus into `startMelee`.

## Runnable example

This complete script runs on the first-2D scene and checks transfer, equipment, effect timing and hit-free self buffs. In this documentation repository, run `npm run test:engine` with `KARDYN_BIN` pointing to v0.16.0.

<<< ../../../examples/v0.16.0/systems/script.ts{ts}

## Load safely

Register saved owners first, then call `loadSlotStatus`. Initialize new progress only on `"missing"`. For `"invalid"` or `"unavailable"`, preserve the original slot and provide recovery; avoid an automatic save that would overwrite it. Check `saveSlot` before reporting success.

Use `--save-dir ./player-data` for a shared directory across scenes. Without it, saves are scene-local under `.kardyn-saves`. Tests, recordings and replays start with empty in-memory slots and preferences, even when a save directory is supplied. Inventory survives scene changes, while actor abilities need registering on the new character.

Capacity is 1 to 256 stacks per owner; catalogs support up to 1024 items and the runtime up to 256 owners. See the [full official limits](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/docs/inventory.md) and [InventoryApi](../api/InventoryApi).

::: warning Browser player
Inventory mutations return false; views and slot lookups return null; counts and bonuses return zero. Check `configure` before enabling these controls.
:::

For schema version 1, migration, backups and downgrade isolation, read [save compatibility](./save-compatibility). Native v0.16.0 stages initialization writes until all hooks succeed. Each file commits separately, so read the per-file limits before coordinating saves and settings.
