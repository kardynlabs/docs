# Animation mixing and masked layers

Native v0.18.0 mixes glTF/GLB local poses for CPU skinning, GPU joint matrices and bone attachments. A one-dimensional tree blends idle, walk and run continuously. Masked layers can override an arm while the legs keep moving. The [browser player](./browser) also supports mixing and layers through CPU skinning. Verify deformation on each rig.

## Run a complete example

The [impact lab](./impacts) configures an idle/walk tree and a right-arm guard, then switches to a flinch on contact. The script below shows how to combine mixing, foot placement and a clip cue.

<<< ../../../examples/v0.18.0/impact-lab/script.ts{ts}

## Configure the pose

Call [setAnimationMix](../api/WorldApi#setanimationmix) with a tree, layers or both. It replaces the full configuration. Pass null to expose the underlying clip at its current time. A tree needs 2 to 16 points with strictly increasing finite `at` thresholds and a base clip of positive duration. `setAnimationBlendValue` changes the finite input without replacing the tree.

Adjacent tree clips sample at the same fraction of their own durations. Halfway between thresholds gives each pose half the weight. Outside values clamp to an endpoint. Missing channels use the rest transform. Translation and scale interpolate linearly. Rotation uses spherical interpolation.

## Select a bone mask

Layers apply in array order after the tree, overriding only channels authored by their clips. A rotation-only layer preserves translation and scale. `bones` contains exact, uniquely resolved glTF node names. Set `descendants: true` to include each subtree. A child outside the local mask still inherits its parent's transform.

Use up to 8 layers and 1 to 64 mask nodes per layer. Clip names must resolve uniquely and at least one layer channel must affect the mask. Weights range from 0 to 1. `setAnimationLayerWeight` addresses the zero-based layer index. Invalid requests return false and preserve the accepted mix.

## Keep the base clock in control

Layers sample at `baseTime * speed + offset` seconds. Defaults are speed 1, offset 0 and looping true. Speed and offset must be finite. Speed must also be nonnegative. Non-looping layers clamp at both ends. Speed zero with an offset holds a pose. Changing weight does not restart playback, and pausing the base clock holds the sample time.

The base clip owns gameplay markers, root motion, playback speed and machine transitions. A clip change or machine transition clears the active mix. Crossfades retain the outgoing mixed pose until the fade completes. Script reload preserves the mix and full snapshots include its parameters. IK runs after crossfading and root-motion removal.

See [AnimationMix](../api/AnimationMix), [motion and cues](./animation-motion), and the [upstream mixing guide](https://github.com/kardynlabs/kardyn-engine/blob/v0.18.0/docs/animation-mixing.md).
