# Make Signal Drift in 15 minutes

Go from a blank directory to your own customized, deterministically verified, and web-published three-scene Kardyn game in under 15 minutes. Signal Drift uses plain-text TOML scenes, TypeScript gameplay rules, built-in primitives, and synthesized Web Audio cues. You do not need npm, a bundler, or external audio files to run or export it.

## 1. Install Kardyn

Install Kardyn v0.22.0 by following the [v0.22.0 installation guide](./installation), then confirm the CLI is on your `PATH`:

```sh
export KARDYN_TELEMETRY=0
kardyn --version
```

Expected output: `kardyn 0.22.0`. See also the [Signal Drift walkthrough](./signal-drift) for native packaging and bundle verification commands.

## 2. Create your project

Scaffold a ready-to-play three-scene project with the Signal Drift template:

```sh
export KARDYN_TELEMETRY=0
kardyn init my-game --template signal-drift
cd my-game
```

The template creates three linked scenes, shared TypeScript helpers, a deterministic replay, and pinned editor types:

| File | Role |
| --- | --- |
| `scene.toml` | Entry title scene (`seed = 200`, `default_ticks = 420`), declares `arena.toml`, `title.ts`, pulsing beacons, and `chime`/`start` audio cues |
| `arena.toml` | Bounded zero-gravity 2D arena (`seed = 201`), declares `scene.toml` and `summary.toml`, `arena.ts`, walls, patrol lanes, player, core, drones, and `pickup`/`dash`/`alert`/`clear` cues |
| `summary.toml` | Victory summary scene (`seed = 202`), declares `arena.toml` and `scene.toml`, and loads `summary.ts` |
| `title.ts` | Declarative title menu (`Start Run`, `Master Volume` slider, `Test Audio`, `High Contrast` toggle) and persistent best score |
| `arena.ts` | Movement, dash burst and cooldown HUD bar, patrolling drones, core collection, `P` pause menu, `latest` save slot, and optional `world.network` session badge |
| `summary.ts` | `SIGNAL LOCKED` victory HUD displaying carried score, ticks, hits, persistent best score, and replay/title menu buttons |
| `shared.ts` | Shared `stations` core coordinates, RGBA palette (`ice`, `mint`, `gold`, `coral`), preference keys, menu builder, and backdrop helpers imported by all three scenes |
| `replay.json` | 420-tick deterministic input log that starts a run, adjusts volume in the pause menu, collects all five cores, and finishes on `SIGNAL LOCKED` |
| `sdk/kardyn.d.ts` | Pinned TypeScript definitions for `WorldApi` and menu widgets for editor autocompletion and optional `tsc` checks |

`--template signal-drift` defaults to 2D mode, rejects `--mode 3d` before writing files, and protects existing target files unless `--force` is passed. All four TypeScript files import `./sdk/kardyn` locally.

## 3. Play it locally

Launch the interactive desktop window from inside `my-game`:

```sh
kardyn run scene.toml --window
```

Controls:

- **Title and summary menus**: `Arrow` keys or `Tab` to move focus, `Enter` to select (`Start Run`, `Master Volume`, `Test Audio`, `High Contrast`).
- **Move**: `WASD` or `Arrow` keys.
- **Dash**: `Space` while moving (watch the `SPACE / DASH` cooldown bar in the lower-left HUD).
- **Pause**: `P` to open the pause menu, adjust volume, resume, or return to the title screen.

Leave the window open while you edit if you want live feedback: scene edits rebuild the simulation and script edits hot-reload cleanly. On a headless machine without a display or GPU, skip `--window` and continue directly to the edits and headless checks below.

## 4. Make it yours

Make three quick edits to turn Signal Drift into your own variant while keeping the bundled 420-tick victory replay passing.

### Edit 1: Rename the title and tune the palette

Open `title.ts` and change the heading passed to `backdrop`:

```ts
backdrop(w, "NEON RELAY", false);
```

Next, open `shared.ts` and tune the RGBA color palette (`[r, g, b, a]` values in `0..1`):

```ts
export const ice: Color = [0.92, 0.98, 1, 1];
export const mint: Color = [0.22, 0.95, 1, 1];
export const gold: Color = [1, 0.68, 0.14, 1];
export const coral: Color = [1, 0.24, 0.35, 1];
```

Because `title.ts`, `arena.ts`, and `summary.ts` all import `shared.ts`, one palette edit updates the title backdrop, arena HUD, player color, and summary screen together.

### Edit 2: Shorten the dash cooldown

Open `arena.ts` and change `dashCooldown` at the top of the file from `72` to `54`:

```ts
const dashCooldown = 54;
```

This refills the `SPACE / DASH` bar faster during live play while preserving the bundled 420-tick replay trajectory (`5/5` cores, `SIGNAL LOCKED`, `Score: 878`).

### Edit 3: Check affected files immediately

Validate your project and trace every file affected by your `shared.ts` change:

```sh
kardyn validate . --affected-by shared.ts --json
```

The JSON output lists all six affected project files: all three scenes (`scene.toml`, `arena.toml`, `summary.toml`) and their scripts (`title.ts`, `arena.ts`, `summary.ts`). Fix any reported syntax error, broken import, or invalid TOML field before testing or exporting.

## 5. Verify deterministically

Run the headless simulation test and inspect the final state at tick 420:

```sh
kardyn test --headless scene.toml --replay replay.json
kardyn inspect scene.toml --ticks 420 --replay replay.json
```

`kardyn test --headless` runs `replay.json` twice on the fixed 60 Hz clock without a window or GPU, checks every `w.assert(...)`, and fails if either pass diverges on any tick. `kardyn inspect` prints structured JSON state at tick 420 so you can confirm the run finishes on `summary.toml` with `SIGNAL LOCKED` and `Score: 878` in the HUD.

### Optional: tune movement physics and core layout

Once your first export works, you can also adjust flight speed (`step`), `dashDuration`, the dash multiplier inside `onFixedUpdate` in `arena.ts`, or the `stations` `[x, y]` coordinates in `shared.ts` (within `x` in `-6.4..6.4`, `y` in `-3.6..3.6`).

Because physics and layout changes alter player trajectories, record a separate `custom-replay.json` so your working `replay.json` stays intact:

```sh
kardyn run scene.toml --window --record custom-replay.json
```

Play a full run through to the summary screen, close the window, and confirm that `custom-replay.json` has the matching `scene`, `seed`, and `fixed_dt` fields from `scene.toml`. Because `kardyn test --headless` defaults to `default_ticks` (420 ticks), pass the same sufficiently long `--ticks` value (longer than your recorded run, for example `--ticks 900`) to both `test` and `inspect`, then confirm the summary HUD reports `SIGNAL LOCKED` and your final `Score:`:

```sh
kardyn test --headless scene.toml --ticks 900 --replay custom-replay.json
kardyn inspect scene.toml --ticks 900 --replay custom-replay.json
```

## 6. Export and publish to the web

Build a self-contained static web export into `dist/`:

```sh
kardyn export --web . --out dist --force
```

`--force` validates the project first and replaces an existing `dist/` directory only after staging succeeds. Keep source files outside `dist/`.

Test the exported game over a local HTTP server (avoid opening `dist/index.html` over `file://`, because browsers block ES module loading):

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8080/` in your browser and click or press a key to unlock synthesized Web Audio cues. On Windows, use `py` in place of `python3` if needed.

### Deploy `dist/` (zero backend required)

The `dist/` directory contains static HTML, compiled JavaScript modules, JSON scenes, and an inline SVG favicon. Preferences and saves persist locally in browser storage scoped to your site's origin and path. Deploy `dist/` to any static host:

- **GitHub Pages**: publish the `dist/` folder from a `gh-pages` branch or a GitHub Actions Pages workflow.
- **Cloudflare Pages**: deploy directly with `wrangler pages deploy dist` or configure `dist` as your static publish directory.
- **Netlify**: drag and drop `dist/` in Netlify Drop or run `netlify deploy --prod --dir=dist`.

### Optional `?ws=` multiplayer with `kardyn host`

Without a `?ws=` query parameter, the exported web game stays completely offline and opens no network sockets. To test the live `ONLINE P0` arena badge against a local authoritative host, start `kardyn host` in a second terminal:

```sh
kardyn host . --ws 127.0.0.1:47718 --players 2
```

Then open `http://127.0.0.1:8080/?ws=ws://127.0.0.1:47718` in a browser tab. Keep the WebSocket listener on loopback or a trusted private network.

## Next steps

- Read the [Signal Drift walkthrough](./signal-drift) for native packaging and bundle verification commands.
- Check the [browser player guide](./browser) for renderer fallbacks, storage rules, and Web Audio details.
- Explore [export targets](./exports), [headless testing](./testing), and the [API reference](../api/).
