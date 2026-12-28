# Package and export

Run [target-aware preflight](./target-validation) for desktop or web before exporting.

A package collects a project and its transitive dependencies. An export builds a distribution target. Choose based on the runtime features your game actually uses.

Pass a project directory containing `scene.toml` or an explicit TOML or JSON entry to `validate`, `package` and `export`. See [Relay Garden](./top-down-2d) for the complete workflow.

## Choose a target

| Target | v0.27.0 behavior |
| --- | --- |
| Native desktop | Full native simulation with Linux, Windows and macOS `IOKit` HID controller support; `--native` produces an executable for the current platform |
| Browser | Static WebGPU/WebGL/Canvas player with CPU animation, gameplay systems, menus, Web Audio clips plus synthesized `frequency_hz` cues, opt-in `stream = true` PCM WAV streaming via `audio_stream.mjs` (`206 Partial Content` Range requests with `200 OK` fallback), 2D/3D `revolute`/`fixed`/`distance` joints, and opt-in `?ws=` hosted multiplayer via `kardyn host` (verified up to 4 players in Relay Arena). JavaScript physics differs from native Box2D/Jolt |
| Android | Generated ARM64 Gradle project using the native runtime; requires Android build tools and platform testing |
| iOS | Generated Swift host and device/simulator XCFramework build; requires the Apple toolchain and platform testing |

Read the [browser guide](./browser) for CPU skeletal animation, gameplay systems, menus, storage, Web Audio synthesis, PCM WAV streaming, physics joints, `kardyn host` script sessions and local Sparkshift crossplay. Ordinary exports start offline unless `?ws=...` is supplied. Native continuous particle emitters and the decal pass remain outside this player; the standalone `kardyn-wasm` crate does not perform disk streaming.

Browser physics is a separate JavaScript approximation. Mesh colliders use bounds and CCD uses bounded substeps. Contact points, trajectories, native lighting and post-processing can differ. A successful native replay does not establish browser, GPU, sound or mobile parity.

## Make a portable project bundle

From the folder containing `first-2d`:

```sh
KARDYN_TELEMETRY=0 kardyn package first-2d --verify --out dist/first-2d
KARDYN_TELEMETRY=0 kardyn verify dist/first-2d
```

Use a new output directory. Packaging collects scenes, scripts, prefabs, meshes, textures and audio, and writes a manifest. `--verify` runs a determinism check before packaging. The separate `verify` command checks bundle files; content hashes alone do not authenticate an author. See [release and bundle verification](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/docs/fingerprints-and-telemetry.md).

## Export desktop or web

```sh
KARDYN_TELEMETRY=0 kardyn export --native first-2d --out dist/first-2d-game --title "First 2D"
KARDYN_TELEMETRY=0 kardyn export --web first-2d --out dist/first-2d-web --title "First 2D"
```

The native game embeds assets and runs without a separate engine installation. Build separately on each target platform. Test its persistent game data location and read-only asset behavior before distribution.

The web output is static files and ES modules (including `audio_stream.mjs` for `stream = true` PCM WAV tracks). Use an HTTP static host to play it; opening `index.html` through `file://` can fail module loading. Keep the generated asset tree intact, including declared fonts staged in `assets/`. Use a fresh output directory for the first export. These commands create local artifacts; they do not publish a game.

## Mobile build handoff

```sh
KARDYN_TELEMETRY=0 kardyn export --android first-2d --out dist/first-2d-android
KARDYN_TELEMETRY=0 kardyn export --ios first-2d --out dist/first-2d-ios
```

Read the generated instructions and the versioned [Android guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/docs/android.md) or [iOS guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/docs/ios.md). Generation is not an APK, App Store release, signing setup or device validation. Check input, saves, suspend/resume, rendering and audio on the actual target.

## Replace a working build

Keep source files, replay inputs and hand edits outside the output. Without `--force`, a nonempty output directory or an existing native executable is protected. After validating the project, repeat the command for the target you want to replace.

```sh
kardyn package first-2d --verify --out dist/first-2d --force
kardyn verify dist/first-2d
kardyn export --web first-2d --out dist/first-2d-web --title "First 2D" --force
kardyn export --native first-2d --out dist/first-2d-game --title "First 2D" --force
kardyn export --android first-2d --out dist/first-2d-android --force
kardyn export --ios first-2d --out dist/first-2d-ios --force
```

Packaging and all four export targets validate and stage the replacement before switching. A broken import, missing asset, verification error or staging failure leaves the last working build intact. Fix the [reported dependency](./project-validation) and retry that command. Each destination updates independently.

Stop any local web server first. The bundle, web, Android and iOS targets replace their entire directory, including unrelated files. Native export syncs a temporary executable and replaces only the named file. Symlink destinations are rejected.

## Capture and video

```sh
KARDYN_TELEMETRY=0 kardyn capture first-3d/scene.toml --ticks 120 --out crate.png
KARDYN_TELEMETRY=0 kardyn video first-3d/scene.toml --ticks 120 --fps 60 --out crate.mp4
```

Capture and video require a functioning graphics backend; encoded video also needs the appropriate encoder toolchain. They are deliberately separate from headless simulation checks.
