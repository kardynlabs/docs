# The path to Kardyn 1.0

Start with the [v0.29.0 installation guide](/v0.29.0/guides/installation), [project validation checks](/v0.29.0/guides/upgrade) and [target validation](/v0.29.0/guides/target-validation).

## 1.0 candidate support matrix

| Area | Candidate scope | What to verify |
| --- | --- | --- |
| Native desktop 2D and 3D | Core candidate | Validate, replay, run and export representative 2D and 3D projects. Test the exported games on each intended OS and architecture. |
| Browser exports | Supported subset under evaluation | Check rendering, input, audio and saves in the browsers you intend to ship to. See the [browser guide](/v0.24.0/guides/browser) for current limits, including differences from native physics. |
| Multiplayer | Experimental | Use matching builds on a trusted network and test hosting, joining and reconnecting separately. |
| Mobile | Deferred | Mobile runtime and device coverage are outside the 1.0 candidate scope. |
| Editors | Deferred | The candidate workflow uses the CLI with TOML scenes and TypeScript. |

## Compatible project upgrades

Projects with a plain UUID in `kardyn.project` can continue to use that format in v0.24.0. The `kardyn upgrade <dir>` command previews the migration without writing files. Passing `--apply` explicitly converts the marker to schema 1 JSON, preserves the project ID and saves the original marker as `kardyn.project.bak`.

Use the matching published CLI. Work on a copy of an existing project and keep a separate copy of any player saves. Start with the read-only preview.

```sh
kardyn upgrade ./my-game
```

Review the preview before opting in.

```sh
kardyn upgrade ./my-game --apply
```

Compare the project ID with the UUID in the backup. If you need to move back to v0.23.0, use the original project copy or restore the legacy marker from the backup. Keep rollback tests on a separate copy of player data. See the [published upgrade guide](/v0.24.0/guides/upgrade) and [save compatibility notes](/v0.24.0/guides/save-compatibility) for the original migration procedure.

## Test the targets you plan to ship

Run target-aware preflight for each intended export target.

```sh
kardyn validate ./my-game --target desktop
kardyn validate ./my-game --target web
```

1. On a legacy project copy, check that the preview leaves the files untouched. Apply the migration on that copy and check for schema 1, the same project ID and a backup matching the original marker. Run validation on both the legacy and migrated copies.
2. Use [headless tests and replays](/v0.24.0/guides/testing) for representative 2D and 3D gameplay. Compare the same scene, seed, inputs and expected outcomes before and after the upgrade.
3. Follow the [export workflow](/v0.24.0/guides/exports) and smoke-test each intended build. Check startup, controls, rendering, audio and saving and reloading progress. Run browser checks in the browser even when the native replay passes.

## Native recovery and scene assets

Read the [v0.25.0 recovery guide](/v0.25.0/guides/upgrade) before testing an upgrade on a copy of your saves. Check [asset streaming](/v0.25.0/guides/streaming) when switching scenes.

## Performance checks

Use the [benchmark guide](/v0.26.0/guides/perf-gate) to compare builds on the same machine. The [v0.26.0 measurements](/v0.26.0/guides/upgrade) cover CPU simulation, offscreen rendering and GPU timings on one Linux system.

## Platform checks

Use the [desktop packaging guide](/v0.27.0/guides/upgrade) to test relocated exports and the [browser guide](/v0.27.0/guides/browser) for runtime checks.

## Project diagnostics

Trace replay checkpoints and run the [project checks](/v0.28.0/guides/upgrade) before export to find broken dependencies and review the SDK and project metadata.

## Project validation

Follow the [project validation guide](/v0.29.0/guides/upgrade) to exercise desktop exports and record separate results for replay, memory and hands-on testing.

## Beta compatibility checks

For the current preview, start with the [release candidate rehearsal](#release-candidate-rehearsal).

The beta freezes the documented CLI, MCP schemas and TypeScript declarations marked `stable-candidate` for compatibility testing. Experimental APIs can still change. Keep the two executables in separate directories. Use the full path to the beta binary if your PATH still points to the stable release.

1. Compare the TypeScript declarations in both SDKs. Check your scripts with strict type checking. Review changes to parameters, return types and target support, including types used by your lifecycle hooks.
2. Run your existing build commands unchanged. If you consume JSON, compare the schema version, fields, exit status and diagnostics on successful and failing inputs.
3. Replay an input log from the original game. Compare scene transitions, inventory and score. Run the [save and rollback check](#save-and-rollback-check) on your exported game.
4. Share [test results in issue #85](https://github.com/kardynlabs/kardyn-engine/issues/85) with your OS, CPU architecture and both engine versions. Include the first failing tick or step if you found a difference. Remove private paths and player data.

Check compatibility for the documented desktop workflow and SDK declarations marked `@stability stable-candidate`. Experimental APIs and browser support limits remain separate. See the [SDK annotations](/v0.29.0/guides/target-validation#sdk-target-and-stability-annotations).

### Check a replay with your agent

Use a copy of your project. Give your agent the paths to both executables, the entry scene and a recorded input file. For Signal Drift, compare the output of this command with each executable from the same game directory.

```sh
kardyn inspect scene.toml --replay replay.json --ticks 420 --every 60 --compact
```

Compare the scene name, tick and script state at each of the eight checkpoints. When comparing different CPU architectures, check the first differing field. Small differences in 3D transforms can change a snapshot hash even when the gameplay results match. If a run diverges, record the first differing tick and a minimal reproduction in [issue #85](https://github.com/kardynlabs/kardyn-engine/issues/85).

For clients using `kardyn mcp`, send one JSON-RPC 2.0 object per line with a string or integer request ID. Start a replay with `step`, then omit `replay` on subsequent steps to continue it. Inspect the active session without passing `ticks`, `replay` or `reset`. A successful reset replaces the active session.

### Investigate script order

A replay can pass twice even if two scripts compete for one action. For example, when two scripts start a swing for the same actor on the same tick, the first request can succeed and the second can fail. From a copy of your game, run the beta CLI with a recorded input file.

```sh
kardyn order-check scene.toml --replay replay.json --ticks 420
```

Your agent can use the MCP tool `order_check` with the same `scene`, `replay` and `ticks`. The tool runs an isolated test and leaves your active session alone. It checks fixed updates, collisions and after-fixed updates. It records the first two distinct script entries calling `state.set` for one key or `startMelee` for one actor on the same tick.

Read `conflicts` in the JSON report. Check the script names, zero-based script indices, hook names and melee `accepted` values. If the order matters, add a `world.assert` for the expected result. If `truncated` is true, the scan omitted some requests or conflicts. A clean result covers only the operations and ticks observed.

### Compare scene changes in a browser

Export with the beta CLI and serve the entire folder over HTTP. Hold a movement key through a scene change. The destination should see it held immediately, without a second press. A transition requested in `onInit` should wait for the first fixed tick to finish.

Try two scripts that import the same counter. Both should see the same counter within one scene. Change scenes or restart the game and the counter should start fresh. Use world state for values that should survive a scene change. For overlapping 2D sensors, compare the number and order of collision callbacks with a native replay. Physics differences can still change which objects touch.

### Save and rollback check

The beta checks for duplicate keys in native save slots and preferences. If recovery rejects a damaged file, keep the complete data directory for diagnosis and restore a known good copy in a separate location.

1. Close the original game. Back up the build and its complete player data directory, including preferences and hidden files. Record a checkpoint and one setting you can easily recognize.
2. Give the new build a separate copy of the player data. Keep the same project ID. For native exports, set `KARDYN_GAME_DATA_HOME` to an absolute test directory containing the copied `kardyn/games/<project-id>/saves` tree. Confirm that the checkpoint and setting match.
3. Advance to a new checkpoint, change the setting and save. Quit completely and relaunch the new build. Check both changes persisted.
4. Restore the old build and its matching backup into another test directory. Point `KARDYN_GAME_DATA_HOME` there before launching the old game. Verify the original values. Keep the newer saves separate and restore your normal environment when finished.

## Release candidate rehearsal

<!-- kardyn-preview -->

Check that the extracted executable prints `kardyn 1.0.0-rc`. Use `./kardyn --version` from the extracted directory on Linux or macOS, or `.\kardyn.exe --version` on Windows. Keep the stable, beta and RC executables in separate folders. The release rehearsal checks games created by each version independently. For your own game, use a fresh copy of the original project and player data for each run.

1. Record the current version, a checkpoint and one setting. Keep the original export and a backup of the matching saves.
2. Run the same replay with both executables and compare scene, tick and script state at each checkpoint. Record the first difference.
3. Export to a new folder. Move it outside the project, launch it twice and check the checkpoint and setting after restarting.
4. Follow the [rollback check](#save-and-rollback-check) with the original executable and its matching backup. Leave the newer data intact.

Share [your results in issue #85](https://github.com/kardynlabs/kardyn-engine/issues/85), including the operating system, CPU architecture and both versions. Describe what worked or the first step that failed. Remove private paths and player data. State which steps you played yourself and which ran headlessly.

## Planned milestones

1. Verify recovery with representative projects on each supported desktop platform.
2. Measure performance, expand platform testing and refine developer tooling.
3. Review independent developer feedback and resolve blocking issues before the stable 1.0 release.
4. Use the beta to resolve compatibility issues and the release candidate to verify packages and upgrade paths before 1.0.
