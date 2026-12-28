---
title: ThirdPersonInput
---

# ThirdPersonInput

v0.28.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.28.0/sdk/kardyn.d.ts#L215)

3D character motor input. Supply intent each fixed tick. Positive forward faces -Z at yaw zero.
Browser physics runs a JavaScript approximation of the native Jolt 3D sweep.

## right

```ts
right?: number;
```

## forward

```ts
forward?: number;
```

## yaw

Radians, positive to the right. Defaults to the active camera heading.

```ts
yaw?: number;
```

## sprint

```ts
sprint?: boolean;
```

## jump

Jump and dodge fire on the rising edge while grounded.

```ts
jump?: boolean;
```

## dodge

```ts
dodge?: boolean;
```

## speed

```ts
speed?: number;
```

## sprintSpeed

```ts
sprintSpeed?: number;
```

## acceleration

```ts
acceleration?: number;
```

## jumpSpeed

```ts
jumpSpeed?: number;
```

## gravity

Downward acceleration. Defaults to the scene's downward gravity.

```ts
gravity?: number;
```

## dodgeSpeed

```ts
dodgeSpeed?: number;
```

## dodgeDuration

```ts
dodgeDuration?: number;
```

## dodgeCooldown

```ts
dodgeCooldown?: number;
```

## turnSpeed

Radians per second. Set to zero to leave orientation to the game.

```ts
turnSpeed?: number;
```

## lockStopDistance

Minimum horizontal approach distance while locked. Zero disables the limit.

```ts
lockStopDistance?: number;
```

## stepHeight

```ts
stepHeight?: number;
```

## maxSlopeDeg

```ts
maxSlopeDeg?: number;
```
