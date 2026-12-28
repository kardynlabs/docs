---
title: KardynScript
---

# KardynScript

v0.27.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.27.0/sdk/kardyn.d.ts#L1238)

Script module lifecycle hooks invoked by desktop and browser runtimes.

## onInit

```ts
onInit?(world: WorldApi): void;
```

## onFixedUpdate

```ts
onFixedUpdate?(world: WorldApi, dt: number): void;
```

## onAfterFixedUpdate

After combat, physics, animation and collision callbacks on each unpaused tick.

```ts
onAfterFixedUpdate?(world: WorldApi, dt: number): void;
```

## onCollision

```ts
onCollision?(world: WorldApi, event: CollisionEvent): void;
```

## Related types

[CollisionEvent](./CollisionEvent) · [WorldApi](./WorldApi)
