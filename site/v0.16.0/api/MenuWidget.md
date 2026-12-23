---
title: MenuWidget
---

# MenuWidget

v0.16.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/sdk/kardyn.d.ts#L399)

```ts
export type MenuWidget =
  | { kind: "input"; id: string; text: string; value: string; maxLength?: number }
  | { kind: "scroll"; height: number; child: MenuWidget }
  | { kind: "panel"; theme?: MenuTheme; disabled?: boolean; child: MenuWidget }
  | { kind: "toggle"; id: string; text: string; value: boolean; onText?: string; offText?: string }
  | { kind: "choice"; id: string; text: string; value: string; options: MenuChoiceOption[] }
  | { kind: "flex"; row?: boolean; gap?: number; weights?: number[]; children: MenuWidget[] }
  | { kind: "grid"; columns: number; gap?: number; children: MenuWidget[] }
  | { kind: "label"; text: string; size?: number }
  | { kind: "button"; id: string; text: string }
  | { kind: "slider"; id: string; text: string; value: number; step?: number };
```

## Related types

[MenuTheme](./MenuTheme) · [MenuChoiceOption](./MenuChoiceOption)
