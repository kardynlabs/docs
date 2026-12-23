---
title: MenuAction
---

# MenuAction

v0.16.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/sdk/kardyn.d.ts#L419)

```ts
export type MenuAction =
  | { kind: "press"; id: string }
  | { kind: "change"; id: string; value: number }
  | { kind: "toggle"; id: string; value: boolean }
  | { kind: "select"; id: string; value: string }
  | { kind: "edit"; id: string; value: string }
  | { kind: "submit"; id: string; value: string };
```
