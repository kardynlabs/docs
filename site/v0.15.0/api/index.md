# TypeScript API

The complete public declarations from the pinned v0.15.0 SDK: 66 interfaces and type aliases. Use search (Ctrl/Cmd+K) for a type or method, or start with [WorldApi](./WorldApi) and [KardynScript](./KardynScript).

These types describe the scripting contract; they do not guarantee every host implements every operation. Check [export support](../guides/exports). Missing entities commonly return null or false.

[Original SDK](https://github.com/kardynlabs/kardyn-engine/blob/v0.15.0/sdk/kardyn.d.ts) · [Download local declaration](/sdk/v0.15.0/kardyn.d.ts) · [SDK license](/sdk/v0.15.0/LICENSE.txt)

- [ParticleProfile](./ParticleProfile)
- [ParticleEmitterDesc](./ParticleEmitterDesc)
- [TrailDesc](./TrailDesc)
- [Vec2](./Vec2)
- [Vec3](./Vec3)
- [Quat](./Quat)
- [Ray](./Ray)
- [EntityState](./EntityState)
- [Impact](./Impact)
- [ImpactApi](./ImpactApi)
- [CollisionEvent](./CollisionEvent)
- [RaycastHit](./RaycastHit)
- [RaySpan](./RaySpan)
- [NavPoint](./NavPoint)
- [NavigationSurface](./NavigationSurface)
- [SpatialFilter](./SpatialFilter)
- [RoundSpec](./RoundSpec)
- [RoundImpact](./RoundImpact)
- [CharacterMoveOptions](./CharacterMoveOptions)
- [CharacterMoveResult](./CharacterMoveResult)
- [ThirdPersonInput](./ThirdPersonInput)
- [ThirdPersonResult](./ThirdPersonResult)
- [OrbitCameraInput](./OrbitCameraInput)
- [OrbitView](./OrbitView)
- [StateApi](./StateApi)
- [DebugApi](./DebugApi)
- [Decal](./Decal)
- [PostProcessSpec](./PostProcessSpec)
- [MouseButton](./MouseButton)
- [InputApi](./InputApi)
- [TextAlign](./TextAlign)
- [AudioBus](./AudioBus)
- [MenuWidget](./MenuWidget)
- [MenuSpec](./MenuSpec)
- [MenuAction](./MenuAction)
- [HudApi](./HudApi)
- [SpawnEntitySpec](./SpawnEntitySpec)
- [TargetArc](./TargetArc)
- [EffectSpec](./EffectSpec)
- [AbilitySpec](./AbilitySpec)
- [ActiveEffect](./ActiveEffect)
- [AbilityApi](./AbilityApi)
- [MeleeSpec](./MeleeSpec)
- [NpcSpec](./NpcSpec)
- [NpcState](./NpcState)
- [CombatState](./CombatState)
- [AnimationMix](./AnimationMix)
- [IKChain](./IKChain)
- [AnimationCue](./AnimationCue)
- [AnimationMotionSpec](./AnimationMotionSpec)
- [AnimationControlSpec](./AnimationControlSpec)
- [PointLightSpec](./PointLightSpec)
- [ParticleBurstSpec](./ParticleBurstSpec)
- [InventoryCatalog](./InventoryCatalog)
- [InventoryView](./InventoryView)
- [InventoryApi](./InventoryApi)
- [ComponentApi](./ComponentApi)
- [GameEvent](./GameEvent)
- [EventApi](./EventApi)
- [PoolTemplate](./PoolTemplate)
- [PoolSpec](./PoolSpec)
- [PoolAcquireSpec](./PoolAcquireSpec)
- [PoolStats](./PoolStats)
- [PoolApi](./PoolApi)
- [WorldApi](./WorldApi)
- [KardynScript](./KardynScript)

## Provenance

SHA-256 of the vendored declaration:

```text
3bb0e14bc53723573c45c51be8cf77d05967726a82360af859f52b5113517692
```

Pages are rebuilt by `npm run api` using the TypeScript parser. Edit the SDK snapshot only when deliberately updating the documented release; see the repository README for the update procedure.
