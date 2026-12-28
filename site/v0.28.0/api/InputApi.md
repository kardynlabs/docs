---
title: InputApi
---

# InputApi

v0.28.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.28.0/sdk/kardyn.d.ts#L375)

Fixed-tick keyboard, mouse, controller, and action-profile queries.

## defineProfile

Define or replace a complete profile atomically. Up to 16 profiles and 256 actions each.

```ts
defineProfile(name: string, bindings: InputBindings): boolean;
```

## switchProfile

Apply a profile immediately. Changed actions have no synthetic edges this tick.

```ts
switchProfile(name: string): boolean;
```

## rebindProfile

Rebind an existing profile. [] removes the action.

```ts
rebindProfile(profile: string, action: string, keys: string[]): boolean;
```

## activeProfile

```ts
activeProfile(): string;
```

## profiles

Sorted profile names. New states start with "default".

```ts
profiles(): string[];
```

## exportProfiles

Versioned JSON suitable for explicit persistence via settings or application storage.

```ts
exportProfiles(): string;
```

## importProfiles

Atomically replace all profiles from version 1 JSON. Invalid input leaves state intact.

```ts
importProfiles(json: string): boolean;
```

## bindAction

Replace digital bindings in the active profile and resync changed edges this tick. [] clears it.

```ts
bindAction(name: string, keys: string[]): boolean;
```

## isActionDown

```ts
isActionDown(name: string): boolean;
```

## wasActionPressed

```ts
wasActionPressed(name: string): boolean;
```

## wasActionReleased

```ts
wasActionReleased(name: string): boolean;
```

## rumble

Controller pulse on Linux and Windows XInput. Strength 0..1, seconds 0..5, capped at the maximum.
Zero cancels. Negative or non-finite values are ignored. Unsupported hosts do nothing.

```ts
rumble(strength: number, durationSeconds: number): void;
```

## isKeyDown

```ts
isKeyDown(key: string): boolean;
```

## wasKeyPressed

```ts
wasKeyPressed(key: string): boolean;
```

## wasKeyReleased

```ts
wasKeyReleased(key: string): boolean;
```

## axis

touchControls is 1 on mobile hosts. With camera.pointer_lock, lookX and lookY give relative mouse motion in radians per tick.

```ts
axis(name: string): number;
```

## isMouseDown

```ts
isMouseDown(button: MouseButton): boolean;
```

## wasMousePressed

```ts
wasMousePressed(button: MouseButton): boolean;
```

## wasMouseReleased

```ts
wasMouseReleased(button: MouseButton): boolean;
```

## mousePosition

```ts
mousePosition(): Vec2;
```

## mouseDelta

```ts
mouseDelta(): Vec2;
```

## scrollDelta

```ts
scrollDelta(): Vec2;
```

## Related types

[Vec2](./Vec2) · [MouseButton](./MouseButton) · [InputBindings](./InputBindings)
