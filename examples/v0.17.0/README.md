# v0.17.0 examples

Use `kardyn 0.17.0`. All nine projects contain the exact tagged SDK and pass strict TypeScript checks through `npm test`. Run the headless checks with `KARDYN_VERSION=v0.17.0` and `KARDYN_BIN` pointing to the matching executable via `npm run test:engine`. Telemetry is disabled by that script.

The first-2d, first-3d, systems and initialization examples retain the previous docs gameplay with the v0.17.0 SDK. Initialization checks in-memory save/settings reads, not disk rollback.

The impact lab copies the tagged `examples/third-person-3d/impact.toml`, `impact.ts` and courier mesh. Caldera copies `examples/sanctuary-3d/caldera.toml`, `caldera.ts` and the twilight panorama. Both use local `scene.toml`, `script.ts` and SDK import names. Other source contents are unchanged. Headless assertions check impacts/cues/recovery and the Caldera floor raycast/emitter acceptance. They do not verify pixels.

Relay Garden matches the tagged `top-down-2d` template, with its project-name placeholder set to `relay-garden`. Its replay comes from the top-down starter guide. Soundcheck includes both tagged scenes and input recordings, with imports pointing to the local SDK.

Source: [v0.17.0 tree](https://github.com/kardynlabs/kardyn-engine/tree/v0.17.0), commit `440b99b2c38ddf8344437981f2688ce7e91c7ee7`. Upstream material is covered by the [vendored license](../../vendor/v0.17.0/LICENSE).

The network-offline example checks that ordinary CLI scenes expose an offline snapshot and reject input. It does not create a multiplayer session. Sparkshift runs from the separate desktop archive executable.
