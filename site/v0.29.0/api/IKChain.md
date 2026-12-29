---
title: IKChain
---

# IKChain

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L723)

Three consecutive glTF nodes for 3D two-bone IK. Pole and target are mesh-local points.

```ts
export type IKChain = {
  root: string;
  mid: string;
  tip: string;
  pole: [number, number, number];
  /** Rotation influence from 0 to 1, default 1. */
  weight?: number;
} & (
  | { target: [number, number, number]; ground?: never }
  | {
      target?: never;
      /** Probe from above the animated tip to below it, in world units. */
      ground: { above: number; below: number; offset?: number; align?: boolean; layers?: number };
    }
);
```
