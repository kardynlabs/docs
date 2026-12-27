import type { CollisionEvent, WorldApi } from "./sdk/kardyn";

let contacts: number = 0;

export function onInit(world: WorldApi): void {
  world.assert(world.getEntity("crate") !== null, "crate entity must exist");
  world.log("3d scene initialized");
}

export function onFixedUpdate(world: WorldApi, _dt: number): void {
  const crate = world.getEntity("crate");
  world.assert(crate !== null && crate.position.y >= -0.05, "crate stayed above floor");
  if (world.isTest && world.tick === 120) {
    world.assert(contacts >= 1, "expected crate to contact floor");
  }
}

export function onCollision(world: WorldApi, event: CollisionEvent): void {
  if (!([event.entityA, event.entityB].includes("crate") &&
        [event.entityA, event.entityB].includes("floor"))) return;
  contacts += 1;
  if (contacts <= 3) {
    world.log(`contact ${event.entityA}<->${event.entityB} at tick ${event.tick}`);
  }
}
