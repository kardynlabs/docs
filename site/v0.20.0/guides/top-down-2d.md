# Top-down 2D starter

Create and play Relay Garden, a small arena game built entirely from built-in primitives:

```sh
kardyn init relay-garden --template top-down-2d
cd relay-garden
kardyn run scene.toml --window
```

Move the green player with WASD or the arrow keys. Touch the golden spark to earn a point. The spark moves to the next relay station, following a fixed repeating route. The score appears at the top left. There are no downloaded assets or package installation steps.

The scene uses zero gravity, a fixed camera and four visible arena walls. Movement runs at four world units per second in the fixed update hook. Diagonal input is normalized so it has the same speed as movement along one axis. The script clamps the player's center to the inner wall edges minus its radius, preventing escape even during sustained input. Releasing the controls stops movement immediately.

`script.ts` contains movement, collection and the HUD. Change `SPEED`, `LIMIT_X`, `LIMIT_Y` and `STATIONS` to tune the game. If you resize the arena or player, update both the scene geometry and the script's limits. `scene.toml` defines the player, spark, walls, camera and colors. `sdk/kardyn.d.ts` and the strict `tsconfig.json` provide local TypeScript checking.

## Validate and replay

Run the remaining commands inside `relay-garden`. The template generates `replay.json` with your project name. The default name comes from the directory, or you can set it with `--name`. With the starter above, the file contains this route.

<<< ../../../examples/v0.20.0/relay-garden/replay.json{json}

```sh
kardyn validate .
kardyn validate . --json
kardyn validate . --affected-by script.ts
kardyn test --headless scene.toml --ticks 120 --replay replay.json
kardyn inspect scene.toml --ticks 120 --replay replay.json
```

The dependency report lists `scene.toml` as a consumer of `script.ts`. Use [project validation](./project-validation) to trace a failure. If you have TypeScript installed, run `tsc --project tsconfig.json` separately.

The test runs the boundary assertion and repeats the simulation. Look for `deterministic=true`. In the inspection output, check for `Score: 2` in the HUD at tick 120. The replay holds `KeyD` for 30 ticks, switches to `ArrowUp` for 30 ticks and releases both at tick 61. Without the replay the player stands still and the score stays at zero.

## Package and verify

```sh
kardyn package . --out ../dist/bundle --replay replay.json --verify
kardyn verify ../dist/bundle
```

The first command checks determinism using the replay. The second checks the bundle on disk against its manifest. Run it again after copying the bundle.

## Export desktop and web builds

```sh
kardyn export --native . --out ../dist/native --name relay-garden
../dist/native/relay-garden --headless --ticks 120 --replay replay.json
kardyn export --web . --out ../dist/web
python3 -m http.server 8080 --bind 127.0.0.1 --directory ../dist/web
```

The native executable embeds the game. On Windows, use `relay-garden.exe` and `py` for Python. Open [the local game](http://127.0.0.1:8080/), move right, then up, and check the score. Serve the entire site over HTTP, including `assets/script.js`. Stop the server with Ctrl+C before replacing the site.

After an edit, repeat validation and the replay. Use `kardyn export --web . --out ../dist/web --force` to replace the site. A failed validation or staging step leaves the last working build intact. Review [safe replacements](./exports#replace-a-working-build) before reusing a destination.

## Options and existing projects

`--template top-down-2d` accepts `--mode 2d`, which is already the default. Combining it with `--mode 3d` fails before any project files are written. Unknown template names are rejected.

Without `--template`, `kardyn init` keeps its existing gravity-and-floor 2D starter. `kardyn init my-game --mode 3d` keeps the existing 3D starter.

Existing scaffold files are protected. Use `--force` to replace them with the selected starter. Back up gameplay edits before doing this. Other files in the directory are retained.
