import type { CollisionEvent, WorldApi } from "./sdk/kardyn";

let hits: number = 0;

export function onInit(world: WorldApi): void {
  const player = world.getEntity("player");
  world.assert(player !== null, "player entity must exist");
  world.log("init complete");
}

export function onFixedUpdate(world: WorldApi, _dt: number): void {
  const moveX = world.input.axis("horizontal");
  if (moveX !== 0) {
    world.applyImpulse("player", moveX * 0.25, 0, 0);
  }
  if (world.input.wasKeyPressed("Space")) {
    world.applyImpulse("player", 0, 5.5, 0);
  }
  const player = world.getEntity("player");
  world.assert(player !== null && player.position.y > -2.0, "player stayed above floor");
  if (world.isTest && world.tick === 120) {
    world.assert(hits >= 1, `expected >= 1 floor hit, got ${hits}`);
  }
}

export function onCollision(world: WorldApi, event: CollisionEvent): void {
  if (!([event.entityA, event.entityB].includes("player") &&
        [event.entityA, event.entityB].includes("floor"))) return;
  hits += 1;
  if (hits <= 3) {
    world.log(`collision ${event.entityA}<->${event.entityB} at tick ${event.tick}`);
  }
}
