# v0.14.0 examples

Use the matching official v0.14.0 native executable. All five projects have local SDK declarations and strict TypeScript checks through `npm test`. Run `npm run test:engine` with `KARDYN_VERSION=v0.14.0` and `KARDYN_BIN` set to that executable.

The first-2d, first-3d and systems projects retain the introductory gameplay examples with the v0.14.0 SDK. The initialization project checks save/settings reads and preference bounds. Headless tests use in-memory storage.

The impact-lab project copies `impact.toml`, `impact.ts` and `assets/courier.glb` from the [tagged upstream example](https://github.com/kardynlabs/kardyn-engine/tree/v0.14.0/examples/third-person-3d). The scene is named `scene.toml`, its script is named `script.ts`, and the SDK import is local. The script asserts same-tick reaction, a single clip cue and idle recovery. The source and mesh are covered by the [vendored upstream license](../../vendor/v0.14.0/LICENSE).
