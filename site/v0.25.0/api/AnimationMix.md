---
title: AnimationMix
---

# AnimationMix

v0.25.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.25.0/sdk/kardyn.d.ts#L699)

glTF pose blend trees and masked bone layers driven by the base clip clock.

## tree

```ts
tree?: {
    value: number;
    /** Two to sixteen points in strictly increasing threshold order. */
    points: { at: number; clip: string }[];
  };
```

## layers

Later layers override earlier layers on the same animated channels.

```ts
layers?: {
    clip: string;
    bones: string[];
    descendants?: boolean;
    weight: number;
    speed?: number;
    /** Seconds relative to the scaled base playback time. */
    offset?: number;
    looping?: boolean;
  }[];
```
