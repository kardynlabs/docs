import type { WorldApi } from "./sdk/kardyn";

function checkOffline(world: WorldApi): void {
  const session = world.network.snapshot();
  world.assert(!session.online, "ordinary CLI scenes start offline");
  world.assert(session.tick === 0, "offline session tick is zero");
  world.assert(session.localPlayerId === null, "offline session has no local player");
  world.assert(session.players.length === 0, "offline session has no players");
  world.assert(!world.network.submitInput({ buttons: 1, axes: [0.5, 0] }),
    "offline input is rejected");
}

export function onInit(world: WorldApi): void {
  checkOffline(world);
}

export function onFixedUpdate(world: WorldApi): void {
  checkOffline(world);
}
