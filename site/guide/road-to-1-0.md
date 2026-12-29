# The path to Kardyn 1.0

Start with the [v0.24.0 installation guide](/v0.24.0/guides/installation), [project upgrade guide](/v0.24.0/guides/upgrade) and [target validation](/v0.24.0/guides/target-validation).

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

Compare the project ID with the UUID in the backup. If you need to move back to v0.23.0, use the original project copy or restore the legacy marker from the backup. Keep rollback tests on a separate copy of player data. See the [published upgrade guide](/v0.24.0/guides/upgrade) and [save compatibility notes](/v0.24.0/guides/save-compatibility) for the current release.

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

## Planned milestones

1. Verify recovery with representative projects on each supported desktop platform.
2. Measure performance, expand platform testing and refine developer tooling.
3. Get external developers to validate the workflow on their own projects.
4. Use the beta to resolve compatibility issues and the release candidate to verify packages and upgrade paths before 1.0.
