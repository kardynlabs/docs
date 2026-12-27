# The path to Kardyn 1.0

**In development for v0.24.0.** Published downloads, installers and versioned reference stay on [v0.23.0](/v0.23.0/guides/installation).

## 1.0 candidate support matrix

| Area | Candidate scope | What to verify |
| --- | --- | --- |
| Native desktop 2D and 3D | Core candidate | Validate, replay, run and export representative 2D and 3D projects. Test the exported games on each intended OS and architecture. |
| Browser exports | Supported subset under evaluation | Check rendering, input, audio and saves in the browsers you intend to ship to. See the [browser guide](/v0.23.0/guides/browser) for current limits, including differences from native physics. |
| Multiplayer | Experimental | Use matching builds on a trusted network and test hosting, joining and reconnecting separately. |
| Mobile | Deferred | Mobile runtime and device coverage are outside the 1.0 candidate scope. |
| Editors | Deferred | The candidate workflow uses the CLI with TOML scenes and TypeScript. |

## Compatible project upgrades

Projects with a plain UUID in `kardyn.project` can continue to use that format in the development build. The planned `kardyn upgrade <dir>` command previews the migration without writing files. Passing `--apply` explicitly converts the marker to schema 1 JSON, preserves the project ID and saves the original marker as `kardyn.project.bak`.

Run the examples below from a v0.24.0 development checkout with its CLI built at `./target/debug/kardyn`. Work on a copy of an existing project and keep a separate copy of any player saves. Start with the read-only preview.

```sh
./target/debug/kardyn upgrade ./my-game
```

Review the preview before opting in.

```sh
./target/debug/kardyn upgrade ./my-game --apply
```

Compare the project ID with the UUID in the backup. If you need to move back to the published CLI, use the original project copy or restore the legacy marker from the backup. Keep rollback tests on a separate copy of player data. See the [published upgrade guide](/v0.23.0/guides/upgrade) and [save compatibility notes](/v0.23.0/guides/save-compatibility) for the current release.

## Test the targets you plan to ship

Target-aware preflight is in development. Run the check for each intended export target using the development CLI.

```sh
./target/debug/kardyn validate ./my-game --target desktop
./target/debug/kardyn validate ./my-game --target web
```

1. On a legacy project copy, check that the preview leaves the files untouched. Apply the migration on that copy and check for schema 1, the same project ID and a backup matching the original marker. Run validation on both the legacy and migrated copies.
2. Use [headless tests and replays](/v0.23.0/guides/testing) for representative 2D and 3D gameplay. Compare the same scene, seed, inputs and expected outcomes before and after the upgrade.
3. Follow the [export workflow](/v0.23.0/guides/exports) and smoke-test each intended build. Check startup, controls, rendering, audio and saving and reloading progress. Run browser checks in the browser even when the native replay passes.

## Planned milestones

1. Exercise recovery from failed upgrades and writes.
2. Measure performance, expand platform testing and refine developer tooling.
3. Get external developers to validate the workflow on their own projects.
4. Use the beta to resolve compatibility issues and the release candidate to verify packages and upgrade paths before 1.0.
