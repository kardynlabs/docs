# Quickstart

Create and validate a native 2D game in a few commands. First [set up v0.21.0](./installation) and confirm `kardyn --version` prints `kardyn 0.21.0`.

## Create a project

Run this from a directory where `my-game` does not already exist:

```sh
export KARDYN_TELEMETRY=0
kardyn init my-game --mode 2d
kardyn test --headless my-game/scene.toml --ticks 120
kardyn run my-game/scene.toml --window
```

The test runs the scene twice, executes script assertions and compares simulation state at every tick. It exits successfully when the player stays above the floor and contacts it. The window shows a bouncing circle. Move horizontally with A/D or the arrow keys and press Space to apply an upward impulse.

On a headless machine, stop after the test. `--window` needs a display and compatible GPU.

## Try an overhead game

For a four-player scripted arena with deterministic bots and `kardyn host` `?ws=` crossplay, follow [Relay Arena](./relay-arena). For a three-scene vertical slice with menus, synthesized audio cues, save persistence and optional `?ws=` multiplayer, follow [Signal Drift](./signal-drift). For a single-scene starter with walls, movement and scoring, follow [Relay Garden](./top-down-2d). To try the desktop mixer and language selector, open [Soundcheck](./soundcheck).

## Know the files

| File | Purpose |
| --- | --- |
| `scene.toml` | Scene metadata, camera, entities, physics and script paths |
| `script.ts` | Exported lifecycle hooks for game rules |
| `sdk/kardyn.d.ts` | Pinned editor types, copied by the engine |
| `tsconfig.json` | Strict TypeScript checking configuration |
| `kardyn.project` | Persistent project identity; commit this for a real project |

The scaffold also includes development integration files. No npm package is needed to execute `script.ts`: the engine transpiles it internally.

## Make an edit

In `scene.toml`, change the player's render color to `[0.20, 0.82, 0.68, 1.0]`. Save while the window is open. Scene edits rebuild the simulation; script edits use transactional reload. A script syntax or evaluation error keeps the previous hooks running. Keep an eye on the terminal for errors.

Next, follow [your first 2D project](./first-2d) or [your first 3D project](./first-3d). For failures, see [troubleshooting](./troubleshooting).
