---
title: ThirdPersonInput
---

# ThirdPersonInput

v0.17.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/sdk/kardyn.d.ts#L161)

Native 3D motor. Supply intent each fixed tick. Positive forward faces -Z at yaw zero.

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
