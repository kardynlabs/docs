---
title: MusicTransitionSpec
---

# MusicTransitionSpec

v0.18.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/sdk/kardyn.d.ts#L378)

## clip

```ts
clip: string;
```

## volume

Target linear volume ((0, 2], default 0.6).

```ts
volume?: number;
```

## looping

Loop playback until stopped or replaced (default true).

```ts
looping?: boolean;
```

## pitch

Playback rate multiplier ([0.125, 8], default 1).

```ts
pitch?: number;
```

## fadeSeconds

Transition duration in seconds ([0, 60], default 0.5).

```ts
fadeSeconds?: number;
```

## mode

Transition overlap behavior (default "crossfade").

```ts
mode?: MusicTransitionMode;
```

## curve

Fade envelope shape (default "equalPower").

```ts
curve?: MusicFadeCurve;
```

## continuity

Playback position policy for the incoming track (default "restart").

```ts
continuity?: MusicContinuity;
```

## Related types

[MusicTransitionMode](./MusicTransitionMode) · [MusicFadeCurve](./MusicFadeCurve) · [MusicContinuity](./MusicContinuity)
