# Save compatibility

Back up every scene's `.kardyn-saves` directory and any shared save directory before upgrading. Keep the original files until you have checked loaded progress in the new build. Run older builds against a separate copy of the old saves when downgrading.

## Native schema version 1

v0.13.0 disk saves use `schema_version: 1`, independently of the engine version. State values are strings containing JSON; inventory counts and equipment live separately from catalogs:

```json
{
  "schema_version": 1,
  "state": { "level": "3" },
  "inventories": {
    "pilot": { "counts": { "cell": 2 }, "equipped": { "hand": "pulse" } }
  }
}
```

The loader accepts legacy flat string maps as script state with empty inventories, including ordinary game keys named `schema_version`, `state` or `inventories`. It also accepts the unversioned v0.12.0 state/inventory envelope. Registered owners absent from a slot start empty.

Loading migrates in memory and leaves the file unchanged. The next successful `saveSlot` writes schema version 1, even without inventories. v0.12.0 can overwrite slots it cannot read. Do not assume an older executable can read or protect the rewritten slot. Preserve a separate backup and isolate downgrade saves.

## Preserve a failed load

Configure all saved inventory owners with compatible catalogs first. Use `loadSlotStatus`: initialize new progress only for `"missing"`; keep originals and offer recovery for `"invalid"` or `"unavailable"`. Unsupported schemas, unreadable files and incompatible data block overwrites even if `saveSlot` is called without loading first. Check the save result before reporting success. To start fresh after a failure, choose a new slot or move the original to a backup.

Disk loads read the active directory each time. By default each scene uses its own `.kardyn-saves`. Choose and copy the intended JSON slots into a shared directory, keep conflicting originals, then use `kardyn run scene.toml --window --save-dir ./player-data`. The engine does not merge or move saves. Recording and replay use empty in-memory slots and preferences from startup, even with `--save-dir`.

## Initialization is not a disk transaction

Successful `saveSlot` and `settings.set` calls from `onInit` can survive a later exception in that hook. A failed scene initialization can leave the prior simulation active while that external write remains. Defer disk writes until the first fixed tick after initialization succeeds. Configure and load in `onInit`, then save from successful gameplay, checking the result. Do not use `onInit` autosaves as a rollback mechanism.

For native exports, keep the project UUID stable and use the [game data directory](./architecture#stable-progress-storage), separate from temporary assets. Never run downgrade trials on the sole copy of player data.

Sources: [v0.13.0 release notes](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.13.0), [native save format](https://github.com/kardynlabs/kardyn-engine/blob/v0.13.0/docs/inventory.md#native-save-format-and-migration), [storage and failed commands](https://github.com/kardynlabs/kardyn-engine/blob/v0.13.0/docs/architecture.md#saves-and-failed-commands).
