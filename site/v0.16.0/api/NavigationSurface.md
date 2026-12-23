---
title: NavigationSurface
---

# NavigationSurface

v0.16.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/sdk/kardyn.d.ts#L112)

```ts
export type NavigationSurface =
  | { kind: "grid"; origin: [number, number]; size: [number, number]; cellSize: number;
      blocked?: [number, number][] }
  | { kind: "mesh"; vertices: NavPoint[]; triangles: [number, number, number][] };
```

## Related types

[NavPoint](./NavPoint)
