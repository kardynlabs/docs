---
title: MenuAction
---

# MenuAction

v0.13.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.13.0/sdk/kardyn.d.ts#L283)

```ts
export type MenuAction =
  | { kind: "press"; id: string }
  | { kind: "change"; id: string; value: number };
```
