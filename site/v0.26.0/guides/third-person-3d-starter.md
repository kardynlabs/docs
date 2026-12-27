# Third-Person 3D Starter and MCP Playtesting

**Build a 3D game. Let your agent playtest it.**

Scaffold, inspect, verify, and natively export a 3D third-person action project with Kardyn v0.26.0. This guide covers the standalone `third-person-3d` starter template, compact entity-filtered MCP and CLI inspection, and gameplay outcome assertions under `world.isTest`.

## 1. Install Kardyn and scaffold the 3D starter

Install Kardyn v0.26.0 by following the [v0.26.0 installation guide](./installation), then confirm the CLI is on your `PATH`:

```sh
export KARDYN_TELEMETRY=0
kardyn --version
```

Expected output: `kardyn 0.26.0`.

Create a standalone 3D third-person action project built on Beacon 03:

```sh
kardyn init my-game --template third-person-3d
cd my-game
```

Template behavior:

- Defaults to 3D mode (`mode = "3d"` in `scene.toml`).
- Rejects `--mode 2d` cleanly before writing any files.
- Protects existing target files unless `--force` is passed.
- Generates `tsconfig.json` with `"allowImportingTsExtensions": true` so explicit `.ts` relative imports (`./abilities.ts`, `./equipment.ts`) pass strict `tsc` checks.

The scaffold generates a self-contained project with no repo-relative imports:

| Path | Role |
| --- | --- |
| `scene.toml` | Beacon 03 3D scene (`seed = 311`, `default_ticks = 240`, 79 entities), Jolt 3D physics, PBR lighting, contact shadows, SSAO, bloom, and a 6-state animation machine on `courier` |
| `assets/courier.glb` | Rigged third-person character mesh with bone-parented `gauntlet` attachment (`fistR`) and six animation clips (`idle`, `walk`, `run`, `jump`, `dodge`, `strike`) |
| `script.ts` | Third-person Jolt movement (`moveThirdPerson`), orbit camera with target lock (`orbitCamera`), melee combat (`startMelee`), hit particles, audio cues, structured `w.state` metrics, HUD, and `world.isTest` outcome assertions |
| `abilities.ts` | Cooldown-based Ignite (`KeyK`, burn damage over time) and Overdrive (`KeyL`, `+1` melee damage) abilities using `w.abilities` |
| `equipment.ts` | Inventory and equipment kit (`pulse` hand weapon for `+1` melee damage and `vest` armor for `+1` jump speed, with `KeyG`, `KeyH`, `KeyV`, `KeyI`, and `KeyX` controls) |
| `replay.json`, `combat.json`, `abilities.json`, `equipment.json`, `ability-drill.json` | Five deterministic replay fixtures covering traversal, melee-only combat, Ignite + Overdrive combat, equipment pickup and equip, and multi-round ability restarts |
| `sdk/kardyn.d.ts`, `tsconfig.json`, `README.md` | Pinned TypeScript definitions imported locally via `./sdk/kardyn`, editor config with `allowImportingTsExtensions: true`, and project controls reference |
| `AGENTS.md`, `.mcp.json`, `.agents/skills/` | Pre-wired coding-agent instructions, stdio `kardyn mcp` config, and bundled `kardyn-game-dev` and `kardyn-mcp-testing` skills |

Launch the desktop window locally to play interactively, or skip straight to headless validation and MCP playtesting on machines without a display:

```sh
kardyn run scene.toml --window
```

Validate the dependency graph and see everything affected by a script edit:

```sh
kardyn validate . --affected-by abilities.ts --json
```

## 2. Compact entity-filtered MCP and CLI inspection

Beacon 03 contains 79 entities, most of them static architecture, lane tiles, and trim props. Dumping all 79 entities on every step bloats agent context and hides the actors that matter.

In v0.26.0, MCP `inspect` and `step` accept optional `entities`, `tags`, `compact`, and `replay` arguments, and MCP `capture` accepts optional `replay` so agents can render offscreen PNGs at exact replay ticks without disturbing a stepped session:

```json
{
  "name": "inspect",
  "arguments": {
    "scene": "scene.toml",
    "ticks": 139,
    "replay": "abilities.json",
    "entities": ["courier", "drone", "beacon"],
    "compact": true
  }
}
```

Tag filtering works the same way when inspecting groups of gameplay actors (for example matching the training drone without naming static props):

```json
{
  "name": "inspect",
  "arguments": {
    "scene": "scene.toml",
    "ticks": 100,
    "replay": "abilities.json",
    "tags": ["training"],
    "compact": true
  }
}
```

### Exact MCP and CLI filter contract

- **Union semantics for `entities` and `tags`:** Passing both `entities` and `tags` matches any entity whose name appears in `entities` OR that carries any tag listed in `tags`. `missing_entities` reports requested names from `entities` that were not found in the scene and is **omitted when empty**.
- **JSON-encoded `state` values:** Every value in the snapshot `state` map is a JSON-encoded string (for example `"44"`, `"\"cleared\""`, `"true"`). Parse each value as JSON rather than expecting raw numbers or unquoted strings.
- **Compact vs full filtered snapshots (`compact: false`):** Passing `entities` or `tags` defaults to compact mode, which returns `total_entities`, `matched_entities`, optional `missing_entities`, focused actor transforms, combat/animation state, `point_lights`, `state`, `hud`, filtered collisions/inventories/components/impacts, and `audio_events` (on Beacon 03, under 25% of the full 79-entity dump). Passing `compact: false` alongside `entities` or `tags` preserves full `EntitySnapshot` render fields for the matched entities and **omits the compact counters** (`total_entities`, `matched_entities`, `missing_entities`).
- **Incremental `step` calls on an attached replay:** Pass `replay` once on the initial `step` call to attach it, then **omit `replay`** on subsequent `step` calls to advance the same session incrementally. Passing `replay` again starts a fresh session from tick 0.
- **CLI always emits compact output when filtered:** CLI `kardyn inspect --entity` and `--tag` always emit compact output (whether or not `--compact` is also passed). There is no CLI equivalent of MCP's filtered `compact: false`.

Run filtered CLI inspection directly:

```sh
kardyn inspect scene.toml --ticks 139 --replay abilities.json --entity courier --entity drone --compact
kardyn inspect scene.toml --ticks 100 --replay abilities.json --tag training --compact
```

To inspect an offscreen visual frame at the exact defeat tick without opening a window:

```sh
kardyn capture scene.toml --ticks 139 --replay abilities.json --out tick-139.png
```

## 3. Gameplay outcome assertions under `world.isTest` vs exact timing checks

Bit-exact determinism alone is not enough to catch broken gameplay. If an edit accidentally sets melee `damage` to `0` or breaks drone arming, two headless runs of `combat.json` still produce identical frames and pass pure determinism checks even though the player never defeated the drone.

The `third-person-3d` template tracks structured run metrics in `w.state` (`drill_status`, `drone_hp`, `arm_attempts`, `arms_succeeded`, `armed_tick`, `defeat_tick`, `clear_ticks`, `last_clear_ticks`, `rounds_cleared`, `round_hits`, `hits_landed`, `used_abilities`). Separate the template's built-in `world.isTest` outcome assertions from exact timing benchmarks:

### Built-in `world.isTest` outcome assertions (`script.ts`)

Inside `onAfterFixedUpdate`, when `w.isTest` is true, the stock starter asserts:

- **Every tick:** `courier` stays above the floor (`position.y > -1.0`), `drone` health stays within `0..3`, and every arm or rearm attempt succeeds (`armsSucceeded === armAttempts`).
- **Tick 240 (when armed):** at least one hit landed (`hitsLanded >= 1`), and either the drone is defeated (`cleared && hp === 0 && clearTicks > 0`) or a subsequent round has already re-armed after a valid clear (`roundsCleared >= 1 && lastClearTicks > 0 && armedTick > 0 && hp > 0 && defeatTick === 0`).
- **Tick 390 (when armed):** all armed rounds cleared (`roundsCleared >= armAttempts && cleared && hp === 0 && hitsLanded >= 1 && clearTicks > 0`).
- **Rearm state transitions (`F`):** rearming resets `defeat_tick`, `clear_ticks`, and `round_hits` to `0` (and resets `used_abilities`), while preserving `last_clear_ticks` and cumulative `hits_landed` (alongside `rounds_cleared`).

Run all five bundled replays headlessly:

```sh
kardyn test --headless scene.toml --replay replay.json
kardyn test --headless scene.toml --replay combat.json
kardyn test --headless scene.toml --replay abilities.json
kardyn test --headless scene.toml --replay equipment.json
kardyn test --headless scene.toml --replay ability-drill.json --ticks 390
```

### Exact timing checks (separate from built-in assertions)

The built-in `world.isTest` checks confirm outcome completion by ticks 240 and 390, not specific clear-speed thresholds. Verify exact clear timings with compact filtered `inspect` (remembering that `state` values are JSON-encoded strings) or custom assertions:

| Replay | Armed tick | Defeat tick | `state.clear_ticks` | Notes |
| --- | --- | --- | --- | --- |
| `abilities.json` | `95` | `139` | `"44"` (`0.73s` at 60 Hz) | Ignite + Overdrive + strike (`drone_hp` = `"0"`, `drill_status` = `"\"cleared\""`) |
| `combat.json` | `95` | `205` | `"110"` (`1.83s` at 60 Hz) | Three melee strikes without abilities (`drone_hp` = `"0"`, `drill_status` = `"\"cleared\""`) |
| `ability-drill.json` (`--ticks 390`) | `95`, re-armed at `178` | `139` (round 1), `320` (round 2) | `"142"` (`2.37s` at 60 Hz for round 2) | Rearm at tick 178 resets `defeat_tick`, `clear_ticks`, and `round_hits` while preserving `last_clear_ticks` (`"44"`) and cumulative `hits_landed` (finishes at `rounds_cleared` = `"2"`, `hits_landed` = `"5"`) |

## 4. Customization demonstration: 1-second gold-medal timed challenge

The 1-second (`<= 60` ticks at 60 Hz) gold-medal timed challenge below is a **customization demonstration**, not a feature bundled in the stock starter. In the stock starter, both `abilities.json` and `combat.json` clear the mission cleanly without any gold-medal rule.

Because the scaffolded project ships with `AGENTS.md`, `.mcp.json`, bundled skills, deterministic replays, and `world.isTest` assertions, a coding agent can implement this custom challenge, playtest it through `kardyn mcp`, verify timings and HUD output, and export a playable native build in one loop.

Try this customization prompt against your scaffolded project:

```text
Add a 1-second (<= 60 ticks at 60 Hz) gold-medal timed combat challenge to Beacon 03.
Track `gold_medal` in `w.state`, display a gold-medal indicator in the MISSION CLEAR HUD when `clear_ticks <= 60`, and reset medal state cleanly whenever the player restarts the drill with F.
Verify with `kardyn test --headless` and compact filtered `inspect` / `kardyn mcp` against:
- `abilities.json` (defeats the drone in 44 ticks: earns gold medal)
- `combat.json` (defeats the drone in 110 ticks: clears without gold medal)
- `ability-drill.json --ticks 390` (round 1 clears in 44 ticks, rearm at tick 178 resets medal state, round 2 clears at tick 320 in 142 ticks without gold medal)
Then export a standalone native build with `kardyn export --native . --out dist --force`.
```

Expected results after applying the customization demonstration:

| Replay | Stock `clear_ticks` | Expected custom gold-medal result |
| --- | --- | --- |
| `abilities.json` | `44` (`0.73s` at 60 Hz) | Cleared with gold medal (`<= 60` ticks) |
| `combat.json` | `110` (`1.83s` at 60 Hz) | Cleared without gold medal (`> 60` ticks) |
| `ability-drill.json` (`--ticks 390`) | `44` (round 1), `142` (round 2) | Round 1 earns gold medal; rearm at tick 178 resets `gold_medal`; round 2 clears cleanly in 142 ticks without gold medal |

Package or export the verified native build:

```sh
kardyn package . --out bundle --replay abilities.json --verify
kardyn export --native . --out dist --force
```

## Platform scope

The third-person controller uses native 3D physics. Use a desktop build for this project. See the [browser guide](./browser) for the features available in web exports.

## Next steps

- Read [upgrade notes](./upgrade) and [installation](./installation).
- Explore [your first 3D project](./first-3d), [abilities and effects](./abilities), [inventory and equipment](./inventory), [headless tests and replay](./testing), [package and export](./exports), and the [API reference](../api/).
