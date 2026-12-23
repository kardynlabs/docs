# v0.16.0 examples

Use `kardyn 0.16.0`. All eight projects contain the exact tagged SDK and pass strict TypeScript checks through `npm test`. Run the headless checks with `KARDYN_VERSION=v0.16.0` and `KARDYN_BIN` pointing to the matching executable via `npm run test:engine`. Telemetry is disabled by that script.

The first-2d, first-3d, systems and initialization examples retain the previous docs gameplay with the v0.16.0 SDK. Initialization checks in-memory save/settings reads, not disk rollback.

The impact lab copies the tagged `examples/third-person-3d/impact.toml`, `impact.ts` and courier mesh. Caldera copies `examples/sanctuary-3d/caldera.toml`, `caldera.ts` and the twilight panorama. Both use local `scene.toml`, `script.ts` and SDK import names. Other source contents are unchanged. Headless assertions check impacts/cues/recovery and the Caldera floor raycast/emitter acceptance. They do not verify pixels.

Relay Garden was created with the released CLI using `init relay-garden --template top-down-2d`. Its replay comes from the top-down starter guide. Soundcheck includes both scenes and input recordings from the desktop archive, with imports pointing to the local SDK.

Source: [v0.16.0 tree](https://github.com/kardynlabs/kardyn-engine/tree/v0.16.0), commit `ac44c9bade5a754dead71e00540af71dae09fb4d`. Upstream material is covered by the [vendored license](../../vendor/v0.16.0/LICENSE).
