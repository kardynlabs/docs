---
title: WorldApi
---

# WorldApi

v0.25.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.25.0/sdk/kardyn.d.ts#L996)

Simulation and presentation surface passed to `KardynScript` lifecycle hooks.
Members default to `@target desktop, web` and `@stability stable-candidate` unless annotated otherwise.

## tick

```ts
readonly tick: number;
```

## dt

```ts
readonly dt: number;
```

## elapsedSecs

```ts
readonly elapsedSecs: number;
```

## hasReplay

```ts
readonly hasReplay: boolean;
```

## isTest

```ts
readonly isTest: boolean;
```

## isPaused

A retained menu with `pause: true` is currently suspending gameplay.

```ts
isPaused(): boolean;
```

## network

Hosted multiplayer input session preview.

```ts
readonly network: NetworkApi;
```

## input

Digital bindings, profiles, pointer state, and axes.

```ts
readonly input: InputApi;
```

## ui

Normalized HUD primitives and retained menus.

```ts
readonly ui: HudApi;
```

## state

Scene-carried key-value gameplay state.

```ts
readonly state: StateApi;
```

## impacts

Pre-solver contact watches.

```ts
readonly impacts: ImpactApi;
```

## components

Per-entity JSON components.

```ts
readonly components: ComponentApi;
```

## events

One-tick scene event bus.

```ts
readonly events: EventApi;
```

## pools

Fixed-capacity scene-local entity pools.

```ts
readonly pools: PoolApi;
```

## inventory

Item stacks and equipment slots.

```ts
readonly inventory: InventoryApi;
```

## abilities

Cooldown abilities and status effects.

```ts
readonly abilities: AbilityApi;
```

## i18n

String catalogs with deterministic fallback and single-pass interpolation.

```ts
readonly i18n: LocalizationApi;
```

## settings

Small string preferences independent of save slots. Tests and replays use memory.

```ts
readonly settings: {
    get(key: string): string | null;
    set(key: string, value: string): boolean;
  };
```

## debug

Immediate-mode world-space debug lines, boxes, and spheres.

```ts
readonly debug: DebugApi;
```

## getEntity

```ts
getEntity(name: string): EntityState | null;
```

## listEntities

```ts
listEntities(): EntityState[];
```

## findByTag

```ts
findByTag(tag: string): EntityState[];
```

## setPosition

```ts
setPosition(name: string, x: number, y: number, z?: number): boolean;
```

## setRotation

```ts
setRotation(name: string, rxDeg: number, ryDeg: number, rzDeg: number): boolean;
```

## setScale

```ts
setScale(name: string, sx: number, sy: number, sz: number): boolean;
```

## setColor

```ts
setColor(name: string, r: number, g: number, b: number, a?: number): boolean;
```

## setEmissive

```ts
setEmissive(name: string, r: number, g: number, b: number): boolean;
```

## setVelocity

```ts
setVelocity(name: string, x: number, y: number, z?: number): boolean;
```

## applyImpulse

```ts
applyImpulse(name: string, x: number, y: number, z?: number): boolean;
```

## setAngularVelocity

```ts
setAngularVelocity(name: string, wx: number, wy: number, wz?: number): boolean;
```

## applyAngularImpulse

```ts
applyAngularImpulse(name: string, tx: number, ty: number, tz?: number): boolean;
```

## orbitCamera

3D collision-aware orbit camera. Request before movement; placement resolves after physics.
Browser physics approximates camera clearance against JavaScript collider shapes.

```ts
orbitCamera(subject: string, input: OrbitCameraInput): OrbitView | null;
```

## moveThirdPerson

3D character motor. Call once per fixed tick for an unparented, kinematic 3D character.
Browser physics runs a JavaScript approximation of the native Jolt 3D sweep.

```ts
moveThirdPerson(name: string, input: ThirdPersonInput): ThirdPersonResult | null;
```

## moveCharacter

Swept kinematic character movement on desktop and web.

```ts
moveCharacter(
    name: string,
    dx: number,
    dy: number,
    dz?: number,
    options?: CharacterMoveOptions,
  ): CharacterMoveResult | null;
```

## spawnEntity

```ts
spawnEntity(spec: SpawnEntitySpec): boolean;
```

## despawnEntity

```ts
despawnEntity(name: string): boolean;
```

## setParent

```ts
setParent(child: string, parent: string | null, bone?: string): boolean;
```

## setCamera

```ts
setCamera(
    position: [number, number, number],
    target: [number, number, number],
    orthoHeight?: number,
  ): void;
```

## shakeCamera

```ts
shakeCamera(intensity: number, duration: number): void;
```

## setPostProcess

Desktop 3D post-processing and projected decals (`undefined` in the browser player).
Refused by `kardyn validate --target web` unless guarded.

```ts
setPostProcess(spec: PostProcessSpec): void;
```

## cameraRay

```ts
cameraRay(normX: number, normY: number, aspect?: number): Ray;
```

## playSound

```ts
playSound(clip: string, volume?: number, pitch?: number, bus?: AudioSubBus): void;
```

## playSoundAt

```ts
playSoundAt(
    clip: string,
    position: [number, number, number],
    volume?: number,
    pitch?: number,
    maxDistance?: number,
    /** Full-volume radius. Values outside [0, maxDistance) use 0. */
    radius?: number,
    bus?: AudioSubBus,
  ): void;
```

## playMusic

Replaces music immediately. Omitted, non-positive and non-finite fades are instant.

```ts
playMusic(clip: string, volume?: number, looping?: boolean, pitch?: number, fadeInSeconds?: number): void;
```

## stopMusic

Fade from the current gain. Omitted, non-positive and non-finite fades are instant.

```ts
stopMusic(fadeOutSeconds?: number): void;
```

## transitionMusic

Transition music with crossfade or fade-out-in, curve, and optional time continuity.

```ts
transitionMusic(spec: MusicTransitionSpec): boolean;
```

## setAudioBusVolume

Set linear bus volume in [0, 2]. Optional fadeSeconds in [0, 60] ramps from the current gain.

```ts
setAudioBusVolume(bus: AudioBus, volume: number, fadeSeconds?: number): boolean;
```

## getAudioBusVolume

```ts
getAudioBusVolume(bus: AudioBus): number;
```

## setAudioBusFilter

Configure a per-bus filter, or pass null to bypass. Invalid input preserves the current filter.

```ts
setAudioBusFilter(bus: AudioBus, spec: AudioBusFilterSpec | null): boolean;
```

## getAudioBusFilter

```ts
getAudioBusFilter(bus: AudioBus): AudioBusFilterSpec;
```

## setAudioBusSend

Set a sub-bus send level in [0, 1] to the shared aux effect bus. Rejects "master".

```ts
setAudioBusSend(bus: AudioSubBus, level: number, fadeSeconds?: number): boolean;
```

## getAudioBusSend

```ts
getAudioBusSend(bus: AudioSubBus): number;
```

## setAudioAuxEffect

Configure the shared stereo aux effect ("delay" or "room"), or pass null to disable.

```ts
setAudioAuxEffect(spec: AudioAuxEffectSpec | null): boolean;
```

## getAudioAuxEffect

```ts
getAudioAuxEffect(): AudioAuxEffectSpec;
```

## preloadScene

Prepare one declared scene in advance (worker on desktop, descriptor prefetch on web). Activate with loadScene.

```ts
preloadScene(relativePath: string): boolean;
```

## setPersistent

Carry a scene-defined root and its components across same-mode scene changes.

```ts
setPersistent(name: string, enabled: boolean): boolean;
```

## loadScene

Queue a transition at the end of this tick. Wait for a matching preload if necessary.

```ts
loadScene(relativePath: string): boolean;
```

## saveSlot

Protects unreadable, incompatible and future-format slots from overwrite. Tests and replays use memory.

```ts
saveSlot(slot: string): boolean;
```

## loadSlot

Register saved inventory owners first. A failed load preserves current progress.

```ts
loadSlot(slot: string): boolean;
```

## loadSlotStatus

Loads once. Initialize new progress only for a missing slot.

```ts
loadSlotStatus(slot: string): "loaded" | "missing" | "invalid" | "unavailable";
```

## animationState

Name of the active machine state at the last completed tick, or null for manual playback.

```ts
animationState(name: string): string | null;
```

## setAnimationMotion

Replace root-motion and clip event tracks, or pass null to disable.

```ts
setAnimationMotion(name: string, spec: AnimationMotionSpec | null): boolean;
```

## animationEvents

Detached events from the last animation step, in chronological order.

```ts
animationEvents(name: string): (AnimationCue & { clip: string })[];
```

## rootMotion

World-space movement applied during the last animation step, or null if disabled.

```ts
rootMotion(name: string): [number, number, number] | null;
```

## setAnimationParameter

Update a declared input. Transitions run after onFixedUpdate.

```ts
setAnimationParameter(name: string, key: string, value: boolean | number): boolean;
```

## setAnimation

Supplying a clip takes over playback from the machine.

```ts
setAnimation(name: string, spec: AnimationControlSpec): boolean;
```

## setIK

3D two-bone inverse kinematics. Replace up to eight disjoint chains atomically; pass [] to clear.

```ts
setIK(name: string, chains: IKChain[]): boolean;
```

## setAnimationMix

Replace a pose blend tree or masked layers, or pass null to show the underlying clip.

```ts
setAnimationMix(name: string, mix: AnimationMix | null): boolean;
```

## setAnimationBlendValue

Update the active blend-tree parameter.

```ts
setAnimationBlendValue(name: string, value: number): boolean;
```

## setAnimationLayerWeight

Layer index starts at zero. Weight ranges from zero to one.

```ts
setAnimationLayerWeight(name: string, index: number, weight: number): boolean;
```

## setLight

Scenes declare up to 64 named lights; browser WebGPU and WebGL mesh shaders evaluate the first four.

```ts
setLight(name: string, spec: PointLightSpec): boolean;
```

## setEmitter

Desktop persistent entity particle emitter (`undefined` in the browser player).
Refused by `kardyn validate --target web` unless guarded.

```ts
setEmitter(name: string, spec: ParticleEmitterDesc | null): boolean;
```

## setTrail

Desktop world-space motion ribbon trail (`undefined` in the browser player).
Refused by `kardyn validate --target web` unless guarded.

```ts
setTrail(name: string, spec: TrailDesc | null): boolean;
```

## spawnParticles

One-shot particle burst on desktop and web (browser bursts ignore `spec.profile`).

```ts
spawnParticles(spec: ParticleBurstSpec): boolean;
```

## raycast

First-hit solid raycast on desktop and web.

```ts
raycast(
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    maxDistance: number,
    /** 3D body to exclude, such as the shooter. */
    exclude?: string,
  ): RaycastHit | null;
```

## raycastAll

3D solid entry/exit intersections, nearest first. Sensors are skipped.

```ts
raycastAll(
    ox: number, oy: number, oz: number,
    dx: number, dy: number, dz: number,
    maxDistance: number, exclude?: string,
  ): RaySpan[];
```

## fireRound

Resolve a 3D ballistic shot and apply point impulses to dynamic bodies.

```ts
fireRound(spec: RoundSpec): RoundImpact[];
```

## interactionTarget

Closest matching visible entity, with names breaking distance ties.

```ts
interactionTarget(actor: string, arc: TargetArc): string | null;
```

## startMelee

Starts one attack. Each target takes damage at most once per swing.

```ts
startMelee(actor: string, spec: MeleeSpec): boolean;
```

## combatState

```ts
combatState(name: string): CombatState | null;
```

## setHealth

```ts
setHealth(name: string, points: number): boolean;
```

## damage

Actual points removed, or null for invalid input or an entity without health.

```ts
damage(name: string, amount: number): number | null;
```

## overlapSphere

Collider overlaps, sorted by distance to center then name. Includes sensors.

```ts
overlapSphere(origin: [number, number, number], radius: number, options?: SpatialFilter): string[];
```

## visionCone

Visible centers within the inclusive cone. Occluders default to all solid layers.

```ts
visionCone(origin: [number, number, number], direction: [number, number, number], radius: number,
    halfAngleDeg: number, options?: SpatialFilter & { occluders?: number }): string[];
```

## hasLineOfSight

Cast to the named target. The layer filter selects possible blockers.

```ts
hasLineOfSight(origin: [number, number, number], target: string, options?: SpatialFilter): boolean;
```

## configureNpc

Take control of a solid root kinematic body after configuring navigation.

```ts
configureNpc(name: string, spec: NpcSpec): boolean;
```

## stopNpc

Release an NPC controller and stop its active route.

```ts
stopNpc(name: string): boolean;
```

## npcState

Current NPC controller state, or null when unconfigured.

```ts
npcState(name: string): NpcState | null;
```

## configureNavigation

Replace the walkable surface and stop all current routes on success.

```ts
configureNavigation(surface: NavigationSurface): boolean;
```

## findPath

Waypoints after start, including the projected destination. Null if unreachable.

```ts
findPath(start: NavPoint, goal: NavPoint, radius?: number): NavPoint[] | null;
```

## setDestination

Follow a path with a kinematic body. Speed is in world units per second.

```ts
setDestination(name: string, goal: NavPoint, options: { speed: number; radius: number }): boolean;
```

## stopNavigation

Cancel an active navigation route.

```ts
stopNavigation(name: string): boolean;
```

## navigationStatus

Current route status for a named actor.

```ts
navigationStatus(name: string): "idle" | "moving" | "arrived" | "unreachable" | "blocked";
```

## rand

```ts
rand(): number;
```

## log

```ts
log(message: string): void;
```

## assert

```ts
assert(condition: boolean, message: string): void;
```

## Related types

[ParticleEmitterDesc](./ParticleEmitterDesc) · [TrailDesc](./TrailDesc) · [Ray](./Ray) · [EntityState](./EntityState) · [ImpactApi](./ImpactApi) · [RaycastHit](./RaycastHit) · [RaySpan](./RaySpan) · [NavPoint](./NavPoint) · [NavigationSurface](./NavigationSurface) · [SpatialFilter](./SpatialFilter) · [RoundSpec](./RoundSpec) · [RoundImpact](./RoundImpact) · [CharacterMoveOptions](./CharacterMoveOptions) · [CharacterMoveResult](./CharacterMoveResult) · [ThirdPersonInput](./ThirdPersonInput) · [ThirdPersonResult](./ThirdPersonResult) · [OrbitCameraInput](./OrbitCameraInput) · [OrbitView](./OrbitView) · [StateApi](./StateApi) · [DebugApi](./DebugApi) · [PostProcessSpec](./PostProcessSpec) · [InputApi](./InputApi) · [AudioBus](./AudioBus) · [AudioSubBus](./AudioSubBus) · [AudioBusFilterSpec](./AudioBusFilterSpec) · [AudioAuxEffectSpec](./AudioAuxEffectSpec) · [MusicTransitionSpec](./MusicTransitionSpec) · [HudApi](./HudApi) · [SpawnEntitySpec](./SpawnEntitySpec) · [TargetArc](./TargetArc) · [AbilityApi](./AbilityApi) · [MeleeSpec](./MeleeSpec) · [NpcSpec](./NpcSpec) · [NpcState](./NpcState) · [CombatState](./CombatState) · [AnimationMix](./AnimationMix) · [IKChain](./IKChain) · [AnimationCue](./AnimationCue) · [AnimationMotionSpec](./AnimationMotionSpec) · [AnimationControlSpec](./AnimationControlSpec) · [PointLightSpec](./PointLightSpec) · [ParticleBurstSpec](./ParticleBurstSpec) · [InventoryApi](./InventoryApi) · [ComponentApi](./ComponentApi) · [EventApi](./EventApi) · [PoolApi](./PoolApi) · [LocalizationApi](./LocalizationApi) · [NetworkApi](./NetworkApi)
