# Heightfield terrain

A native static heightfield can supply both collision and a matching lit surface. [Caldera](./caldera) contains a complete runnable 41 by 41 example. For a smaller grid, use this entity in a 3D scene:

```toml
[[entities]]
name = "hills"
body = { body_type = "static" }
collider = { shape = "heightfield", rows = 3, cols = 3, heights = [0, 0, 0, 0, 3, 0, 0, 0, 0], scale = [2, 1, 2] }

[entities.render]
primitive = "heightfield"
roughness = 0.9

[entities.render.terrain]
tile_size = [2, 2]
heights = [
  { at = 0, color = [0.08, 0.35, 0.12] },
  { at = 3, color = [0.95, 0.95, 1] },
]
slopes = [
  { at = 20, color = [0.35, 0.3, 0.25], strength = 0 },
  { at = 50, color = [0.35, 0.3, 0.25] },
]
```

Samples run across X, then along Z, centered on the entity. Collider scale means X spacing, height multiplier and Z spacing. The static collider bakes initial `transform.scale` at load time. Live `setScale`, editor preview and parent scaling affect rendering but do not rebuild collision until reload. Live position and rotation move the static body. Changing shading bands does not alter collision.

## Style the surface

Include at least one terrain setting. Each height or slope list accepts up to 16 bands in strictly increasing `at` order. RGB and strength range from 0 to 1; strength defaults to 1. Height bands use world Y, including transforms. Slopes use the smooth world normal's angle from vertical, from 0 degrees on flat ground to 90 degrees on a wall.

RGB and strength interpolate between bands and hold endpoint values outside the range. Height blends over render color, then slope blends over the result. Alpha is unchanged. Vertex colors interpolate across triangles and tint textures before lighting. Add grid samples if transitions look coarse; adjacent grids need matching boundary heights and slopes.

`tile_size` gives world X/Z distances per repeat for all material maps. Both values must be finite and at least 0.0001. World projection aligns textures across translated or rotated grids but stretches nearly vertical surfaces. Omit it for one repeat per grid cell. Omit the terrain table to retain original color and UVs.

## Check actual collision

```sh
KARDYN_TELEMETRY=0 kardyn inspect examples/v0.19.0/caldera/scene.toml --ticks 60 --physics-debug
KARDYN_TELEMETRY=0 kardyn capture examples/v0.19.0/caldera/scene.toml --ticks 60 --physics-debug --out terrain.png
```

![Cyan collision triangles trace the slopes of the Caldera crater at tick 60.](./images/terrain.png)

The `inspect` command runs without a GPU. The `capture` command needs a graphics backend. Cyan lines trace the collider at its load-time scale. Large overlays show up to 40 spans per axis. Physics and rendering still use the full grid. Compare the overlay after live scaling to detect a visual/collision mismatch.

Source: [v0.19.0 terrain guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.19.0/docs/terrain.md).
