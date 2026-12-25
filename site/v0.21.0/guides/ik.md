# Foot placement and two-bone IK

Native 3D `setIK` rotates a pair of bones after clip sampling, mixing, crossfading and root-motion removal. CPU vertices, GPU joint matrices and `parent_bone` attachments use that result. It changes the skeleton and sockets, without moving the character body or adjusting the hips. Native 2D returns false. The [browser player](./browser) supports IK through its CPU animation path.

## Use the courier's feet

The [impact lab](./impacts) sets both courier leg chains in `onInit`. Its script uses `hipL`, `kneeL`, `ankleL` and their right-side equivalents, a mesh-local pole, and ground probes restricted to layer 2. The platform's collider declares that layer. Run the lab to check these names against the bundled mesh.

Each chain needs three uniquely named glTF nodes in direct parent, child and grandchild order, with two nonzero bone lengths. A node can appear in only one chain. Supply at most eight chains per actor. A successful `setIK(name, chains)` replaces the complete list. Pass `[]` to remove it. Invalid input preserves the previous list. On an unanimated mesh, new playback starts paused at time zero.

## Aim or plant

Supply either a mesh-local `target` or a `ground` probe, plus a mesh-local `pole`. These points precede entity placement and scale. The tip aims at the target and the middle joint bends toward the pole. Unreachable targets clamp to limb reach. A collinear pole uses the current bend or a stable perpendicular direction.

`weight` defaults to 1 and must be in [0, 1]. The game chooses when to plant a foot. Lower the weight during transitions or use zero during a swing. Reissue the full list from `onFixedUpdate` to move targets or weights.

## Probe terrain

Each unpaused step samples the animated tip, then casts vertically from `above` world units over it to `below` beneath it. Jolt selects the nearest upward-facing solid on the requested `layers` bitmask, excluding sensors and the rig's own body. Omit layers to select all.

The target is the hit point plus `offset` along the surface normal. Use the ankle-to-sole distance in world units. Above, below and offset each accept 0 to 1000, and the total ray length must be positive. Offset defaults to zero. Local ankle +Y aligns with the normal unless `align: false` preserves its animated orientation.

The first contact arrives on the next simulation step. Inspect `animation.ik[i].contact` for its mesh-local target and normal. A missed probe clears the contact and restores the animated pose. Rendering does not repeat the query, so headless tests can check the same placement state.

See [IKChain](../api/IKChain), [setIK](../api/WorldApi#setik), and the [upstream IK guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.21.0/docs/ik.md).
