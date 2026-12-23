---
title: NpcSpec
---

# NpcSpec

v0.16.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/sdk/kardyn.d.ts#L548)

Native kinematic behavior on a configured navigation surface.

## speed

```ts
speed: number;
```

## radius

```ts
radius: number;
```

## patrol

```ts
patrol?: [number, number, number][];
```

## follow

```ts
follow?: string;
```

## followDistance

Defaults to 1.5 world units.

```ts
followDistance?: number;
```

## sight

Acquire living targets with this tag. Omit for peaceful movement.

```ts
sight?: TargetArc & {tag: string};
```

## attack

Inherits the sight tag. The actor faces the target before winding up.

```ts
attack?: MeleeSpec;
```

## memoryTicks

Pursue the last seen position after losing sight.

```ts
memoryTicks?: number;
```

## cooldownTicks

Additional ticks after recovery before another attack.

```ts
cooldownTicks?: number;
```

## retreatHealth

Return to the starting point at or below this health.

```ts
retreatHealth?: number;
```

## Related types

[TargetArc](./TargetArc) · [MeleeSpec](./MeleeSpec)
