# Package and export

A package collects a project and its transitive dependencies. An export builds a distribution target. Choose based on the runtime features your game actually uses.

## Choose a target

| Target | v0.18.0 behavior |
| --- | --- |
| Native desktop | Full native simulation; `--native` produces an executable for the current platform |
| Browser | Static WebGPU/WebGL/Canvas player with CPU animation, gameplay systems, menus and Web Audio. JavaScript physics differs from native Box2D/Jolt |
| Android | Generated ARM64 Gradle project using the native runtime; requires Android build tools and platform testing |
| iOS | Generated Swift host and device/simulator XCFramework build; requires the Apple toolchain and platform testing |

Read the [browser guide](./browser) for CPU skeletal animation, gameplay systems, menus, storage, Web Audio and local Sparkshift crossplay. Ordinary exports start offline. Native continuous particle emitters, the decal pass and disk streaming remain outside this player.

Browser physics is a separate JavaScript approximation. Mesh colliders use bounds and CCD uses bounded substeps. Contact points, trajectories, native lighting and post-processing can differ. A successful native replay does not establish browser, GPU, sound or mobile parity.

## Make a portable project bundle

From the folder containing `first-2d`:

```sh
KARDYN_TELEMETRY=0 kardyn package first-2d/scene.toml --verify --out dist/first-2d
KARDYN_TELEMETRY=0 kardyn verify dist/first-2d
```

Use a new output directory. Packaging collects scenes, scripts, prefabs, meshes, textures and audio, and writes a manifest. `--verify` runs a determinism check before packaging. The separate `verify` command checks bundle files; content hashes alone do not authenticate an author. See [release and bundle verification](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/fingerprints-and-telemetry.md).

## Export desktop or web

```sh
KARDYN_TELEMETRY=0 kardyn export --native first-2d/scene.toml --out dist/first-2d-game --title "First 2D"
KARDYN_TELEMETRY=0 kardyn export --web first-2d/scene.toml --out dist/first-2d-web --title "First 2D"
```

The native game embeds assets and runs without a separate engine installation. Build separately on each target platform. Test its persistent game data location and read-only asset behavior before distribution.

The web output is static files and ES modules. Use an HTTP static host to play it; opening `index.html` through `file://` can fail module loading. Keep the generated asset tree intact, and use an empty output directory for each export. These commands create local artifacts; they do not publish a game.

## Mobile build handoff

```sh
KARDYN_TELEMETRY=0 kardyn export --android first-2d/scene.toml --out dist/first-2d-android
KARDYN_TELEMETRY=0 kardyn export --ios first-2d/scene.toml --out dist/first-2d-ios
```

Read the generated instructions and the versioned [Android guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/android.md) or [iOS guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/ios.md). Generation is not an APK, App Store release, signing setup or device validation. Check input, saves, suspend/resume, rendering and audio on the actual target.

## Capture and video

```sh
KARDYN_TELEMETRY=0 kardyn capture first-3d/scene.toml --ticks 120 --out crate.png
KARDYN_TELEMETRY=0 kardyn video first-3d/scene.toml --ticks 120 --fps 60 --out crate.mp4
```

Capture and video require a functioning graphics backend; encoded video also needs the appropriate encoder toolchain. They are deliberately separate from headless simulation checks.
