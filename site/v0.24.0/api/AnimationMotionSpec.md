---
title: AnimationMotionSpec
---

# AnimationMotionSpec

v0.24.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/sdk/kardyn.d.ts#L750)

Root-motion extraction and detached clip cue configuration.

## root

Extract horizontal movement from a glTF scene root. Include local Y with vertical.

```ts
root?: { node: string; vertical?: boolean };
```

## clips

Named base clips. Events use (0, duration] and markers use [0, duration).

```ts
clips?: Record<string, { events?: AnimationCue[]; markers?: AnimationCue[] }>;
```

## Related types

[AnimationCue](./AnimationCue)
