---
title: InputApi
---

# InputApi

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L259)

## bindAction

Replace the digital bindings for an action. An empty list clears it.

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

Linux controller pulse. Strength 0..1, seconds 0..5, capped at the maximum.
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

[Vec2](./Vec2) · [MouseButton](./MouseButton)
