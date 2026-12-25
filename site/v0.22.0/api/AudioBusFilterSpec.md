---
title: AudioBusFilterSpec
---

# AudioBusFilterSpec

v0.22.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.22.0/sdk/kardyn.d.ts#L321)

```ts
export type AudioBusFilterSpec =
  | {
      mode: "off";
      /** Optional ramp duration in seconds ([0, 60], default 0). */
      fadeSeconds?: number;
    }
  | {
      mode: "lowPass" | "highPass" | "bandPass";
      /** Cutoff or center frequency in Hz ([20, 20000]). */
      cutoffHz: number;
      /** Filter resonance Q ([0.5, 10], default 0.7071). */
      q?: number;
      /** Wet/dry blend ([0, 1], default 1). */
      mix?: number;
      /** Optional parameter ramp duration in seconds ([0, 60], default 0). */
      fadeSeconds?: number;
    };
```
