---
title: MenuAction
---

# MenuAction

v0.14.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.14.0/sdk/kardyn.d.ts#L299)

```ts
export type MenuAction =
  | { kind: "press"; id: string }
  | { kind: "change"; id: string; value: number };
```
