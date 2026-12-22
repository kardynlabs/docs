# v0.15.0 examples

Use `kardyn 0.15.0`. All six projects contain the exact tagged SDK and pass strict TypeScript checks through `npm test`. Run the headless checks with `KARDYN_VERSION=v0.15.0` and `KARDYN_BIN` pointing to the matching executable via `npm run test:engine`. Telemetry is disabled by that script.

The first-2d, first-3d, systems and initialization examples retain the previous docs gameplay with the v0.15.0 SDK. Initialization checks in-memory save/settings reads, not disk rollback.

The impact lab copies the tagged `examples/third-person-3d/impact.toml`, `impact.ts` and courier mesh. Caldera copies `examples/sanctuary-3d/caldera.toml`, `caldera.ts` and the twilight panorama. Both use local `scene.toml`, `script.ts` and SDK import names. Other source contents are unchanged. Headless assertions check impacts/cues/recovery and the Caldera floor raycast/emitter acceptance. They do not verify pixels.

Source: [v0.15.0 tree](https://github.com/kardynlabs/kardyn-engine/tree/v0.15.0), commit `74955d7e3b03b7bf4285ad32e592794a3ee7fd5b`. Upstream material is covered by the [vendored license](../../vendor/v0.15.0/LICENSE).
