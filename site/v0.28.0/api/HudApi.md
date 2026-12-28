---
title: HudApi
---

# HudApi

v0.28.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.28.0/sdk/kardyn.d.ts#L525)

Normalized screen-space HUD drawing and retained flex/grid menus on desktop and web.

## setMenu

Open or replace the active menu layout on desktop and web. Set once when opening; pass null to close.

```ts
setMenu(spec: MenuSpec | null): boolean;
```

## menuAction

The action for this tick, including edited or submitted text input values.

```ts
menuAction(): MenuAction | null;
```

## clear

```ts
clear(): void;
```

## rect

```ts
rect(x: number, y: number, w: number, h: number, color?: [number, number, number, number]): void;
```

## panel

```ts
panel(
    x: number,
    y: number,
    w: number,
    h: number,
    fillColor?: [number, number, number, number],
    borderColor?: [number, number, number, number],
    borderPx?: number,
  ): void;
```

## bar

```ts
bar(
    x: number,
    y: number,
    w: number,
    h: number,
    value: number,
    bgColor?: [number, number, number, number],
    fillColor?: [number, number, number, number],
  ): void;
```

## text

```ts
text(
    x: number,
    y: number,
    text: string,
    scale?: number,
    color?: [number, number, number, number],
    align?: TextAlign,
  ): void;
```

## Related types

[TextAlign](./TextAlign) · [MenuSpec](./MenuSpec) · [MenuAction](./MenuAction)
