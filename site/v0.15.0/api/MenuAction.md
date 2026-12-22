---
title: MenuAction
---

# MenuAction

v0.15.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.15.0/sdk/kardyn.d.ts#L314)

```ts
export type MenuAction =
  | { kind: "press"; id: string }
  | { kind: "change"; id: string; value: number };
```
