---
title: MenuWidget
---

# MenuWidget

v0.15.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.15.0/sdk/kardyn.d.ts#L299)

```ts
export type MenuWidget =
  | { kind: "flex"; row?: boolean; gap?: number; weights?: number[]; children: MenuWidget[] }
  | { kind: "grid"; columns: number; gap?: number; children: MenuWidget[] }
  | { kind: "label"; text: string; size?: number }
  | { kind: "button"; id: string; text: string }
  | { kind: "slider"; id: string; text: string; value: number; step?: number };
```
