# Save compatibility

Back up every scene's `.kardyn-saves` directory and any shared save directory before upgrading. Keep the original files until you have checked loaded progress in the new build. Run older builds against a separate copy of the old saves when downgrading.

## Native schema version 1

v0.16.0 retains `schema_version: 1`, independently of the engine version. The engine stores state values as JSON strings and saves inventory counts and equipment separately from catalogs.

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

Configure all saved inventory owners with compatible catalogs first. Call `loadSlotStatus` and initialize new progress only for `"missing"`. Keep originals and offer recovery for `"invalid"` or `"unavailable"`. Unsupported schemas, unreadable files and incompatible data block overwrites even if `saveSlot` is called without loading first. Check the save result before reporting success. To start fresh after a failure, choose a new slot or move the original to a backup.

Disk loads read the active directory each time. By default each scene uses its own `.kardyn-saves`. Choose and copy the intended JSON slots into a shared directory, keep conflicting originals, then use `kardyn run scene.toml --window --save-dir ./player-data`. The engine does not merge or move saves. Recording and replay use empty in-memory slots and preferences from startup, even with `--save-dir`.

## Initialization stages saves and settings

Starting in v0.14.0, native startup and scene changes stage `saveSlot` and `settings.set` writes until every script finishes `onInit`. A throwing hook removes temporary files and preserves original files. Newly created empty directories can remain. Slot compatibility is still checked.

During initialization, true means the write was staged. Later reads, including another script's reads, see the latest staged value. A commit failure returns an error from startup or scene change. After successful initialization, ordinary writes take effect directly. Tests, isolated recordings and replays use in-memory storage.

## Per-file commit limits

Each file is synced and replaced separately. This is not an atomic batch across saves and preferences. A crash, power loss or I/O failure during replacement can update some files and leave others unchanged. Keep backups and avoid concurrent writers. Do not rely on a multi-file save as an indivisible transaction.

Preferences use nonempty keys up to 128 UTF-8 bytes and values up to 4096 bytes. The complete serialized settings map is limited to 64 KiB. A rejected update returns false and retains the accepted value. These limits apply to preferences.

The following sample checks read-after-write behavior and rejection of an oversized preference. The `test` command uses in-memory storage. To check disk rollback, run the scene with a temporary save directory and inspect the files after a failed initialization.

<<< ../../../examples/v0.16.0/initialization/script.ts{ts}

```sh
KARDYN_TELEMETRY=0 kardyn test --headless examples/v0.16.0/initialization/scene.toml --ticks 2
```

On v0.13.0 and earlier, an `onInit` write can survive a later exception. Defer writes until the first fixed update on those versions. Preserve backups before downgrading.

For native exports, keep the project UUID stable and use the [game data directory](./architecture#stable-progress-storage), separate from temporary assets. Never run downgrade trials on the sole copy of player data.

Sources: [v0.16.0 release notes](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.16.0), [native save format](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/docs/inventory.md#native-save-format-and-migration), [storage and failed commands](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/docs/architecture.md#saves-and-failed-commands).

Settings bounds: [tagged settings implementation](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/crates/kardyn-runtime/src/settings.rs).
