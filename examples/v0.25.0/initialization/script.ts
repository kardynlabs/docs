import type { WorldApi } from "./sdk/kardyn";

export function onInit(w: WorldApi): void {
  w.state.set("chapter", 1);
  w.assert(w.saveSlot("intro"), "stage initial progress");
  w.assert(w.settings.set("jump", "Space"), "stage preference");
  w.state.set("chapter", 2);
  w.assert(w.loadSlotStatus("intro") === "loaded", "read staged slot");
  w.assert(w.state.get("chapter") === 1, "restore initial chapter");
  w.assert(w.settings.get("jump") === "Space", "read staged preference");
  w.assert(!w.settings.set("jump", "x".repeat(4097)), "reject oversized preference");
  w.assert(w.settings.get("jump") === "Space", "retain accepted value");
}

export function onAfterFixedUpdate(w: WorldApi): void {
  if (w.tick === 1) {
    w.assert(w.state.get("chapter") === 1, "progress after initialization");
    w.assert(w.settings.get("jump") === "Space", "preference after initialization");
  }
}
