---
title: NavigationSurface
---

# NavigationSurface

v0.24.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/sdk/kardyn.d.ts#L156)

Walkable 2D grid or 3D triangle navigation surface.

```ts
export type NavigationSurface =
  | { kind: "grid"; origin: [number, number]; size: [number, number]; cellSize: number;
      blocked?: [number, number][] }
  | { kind: "mesh"; vertices: NavPoint[]; triangles: [number, number, number][] };
```

## Related types

[NavPoint](./NavPoint)
