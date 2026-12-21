---
title: OrbitCameraInput
---

# OrbitCameraInput

v0.12.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.12.0/sdk/kardyn.d.ts#L164)

Native 3D orbit. All angles in radians. Look deltas are per tick.

## yaw

```ts
yaw?: number;
```

## pitch

```ts
pitch?: number;
```

## lookX

```ts
lookX?: number;
```

## lookY

```ts
lookY?: number;
```

## distance

```ts
distance?: number;
```

## height

```ts
height?: number;
```

## radius

Sphere radius for camera clearance.

```ts
radius?: number;
```

## response

Smoothing rate in inverse seconds. Set to zero for an immediate response.

```ts
response?: number;
```

## layers

Collision layer mask. Zero disables collision.

```ts
layers?: number;
```

## lockTarget

```ts
lockTarget?: string | null;
```

## lockYawOffset

View angle in radians relative to the target heading.

```ts
lockYawOffset?: number;
```
