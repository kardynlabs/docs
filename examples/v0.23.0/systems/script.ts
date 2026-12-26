import type { WorldApi } from "./sdk/kardyn";

export function onInit(w: WorldApi): void {
  w.assert(w.getEntity("player") !== null, "player must exist");
  w.input.bindAction("jump", ["Space"]);
  const items = {
    sword: { slot: "hand", modifiers: { damage: 2 } },
    cell: { maxStack: 4 },
  };
  w.assert(w.inventory.configure("pilot", { capacity: 4, items }), "pilot catalog");
  w.assert(w.inventory.configure("locker", { capacity: 2, items }), "locker catalog");
  w.assert(w.inventory.add("locker", "sword"), "stock sword");
  w.assert(w.inventory.transfer("locker", "pilot", "sword"), "pickup sword");
  w.assert(w.inventory.equip("pilot", "hand", "sword"), "equip sword");
  w.assert(w.inventory.count("pilot", "sword") === 0, "equipped copy is outside pack");
  w.assert(w.inventory.modifier("pilot", "damage") === 2, "equipment bonus");
  w.assert(!w.inventory.transfer("locker", "pilot", "sword"), "no duplicate pickup");
  w.assert(w.abilities.define("player", "overdrive", {
    cooldownTicks: 120,
    effect: { id: "overdrive", durationTicks: 90, modifiers: { meleeDamage: 2 } },
  }), "define buff");
}

export function onFixedUpdate(w: WorldApi, dt: number): void {
  if (w.isPaused()) return;
  if (w.input.wasActionPressed("jump")) w.applyImpulse("player", 0, 5.5, 0);
  if (w.input.wasKeyPressed("KeyJ")) {
    w.startMelee("player", {
      hitbox: { range: 2, halfAngleDeg: 60, tag: "enemy" },
      damage: 1 + w.inventory.modifier("pilot", "damage"),
    });
  }
  if (w.tick === 1) {
    w.assert(w.abilities.cast("player", "overdrive") === "player", "self cast");
    w.assert(w.abilities.cast("player", "overdrive") === null, "cooldown blocks recast");
  }
}

export function onAfterFixedUpdate(w: WorldApi): void {
  if (w.tick === 1) {
    w.assert(w.abilities.status("player", "overdrive")?.remainingTicks === 89, "cast tick counts");
  }
  if (w.tick === 90) {
    w.assert(w.abilities.status("player", "overdrive") === null, "effect expired");
    w.assert(w.abilities.modifier("player", "meleeDamage") === 0, "bonus removed");
  }
  if (w.tick === 120) {
    w.assert(w.abilities.cooldown("player", "overdrive") === 0, "cooldown ready");
    w.assert(w.inventory.equipped("pilot", "hand") === "sword", "equipment persists");
    w.log("systems assertions passed");
  }
}
