---
title: AudioAuxEffectSpec
---

# AudioAuxEffectSpec

v0.20.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/sdk/kardyn.d.ts#L339)

```ts
export type AudioAuxEffectSpec =
  | {
      mode: "off";
      /** Optional return fade-out duration in seconds ([0, 60], default 0). */
      fadeSeconds?: number;
    }
  | {
      mode: "delay";
      /** Delay time in seconds ([0.01, 1.0], default 0.25). */
      delaySeconds?: number;
      /** Feedback gain ([0, 0.85], default 0.35). */
      feedback?: number;
      /** Feedback low-pass damping cutoff in Hz ([200, 20000], default 6000). */
      dampingHz?: number;
      /** Stereo ping-pong cross-feedback ([0, 1], default 0.25). */
      crossFeed?: number;
      /** Return gain into master ([0, 1], default 1). */
      returnGain?: number;
      /** Optional return gain ramp duration in seconds ([0, 60], default 0). */
      fadeSeconds?: number;
    }
  | {
      mode: "room";
      /** Room size scale factor ([0.25, 2.0], default 1.0). */
      roomSize?: number;
      /** Decay feedback ([0, 0.85], default 0.55). */
      feedback?: number;
      /** High-frequency damping cutoff in Hz ([200, 20000], default 4500). */
      dampingHz?: number;
      /** Return gain into master ([0, 1], default 1). */
      returnGain?: number;
      /** Optional return gain ramp duration in seconds ([0, 60], default 0). */
      fadeSeconds?: number;
    };
```
