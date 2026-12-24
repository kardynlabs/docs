# Soundcheck walkthrough

Use the desktop mixer to preview audio and save preferences. Then open a listener profile to change language, text size and captions. Both scenes work with the [matching CLI](./installation).

## Mix the audio

Open a terminal at the root of the matching engine checkout with the CLI on PATH.

```sh
kardyn run examples/soundcheck-2d/scene.toml --window
```

Move between controls with Tab or Up and Down. Change a value with Left and Right. Press Enter or Space to activate a control. You can also drag sliders or use the D-pad and South button on a supported controller.

1. Leave Preview on. Lower Music to hear the change, then lower Master. Master affects both Music and Effects.
2. Select Bass instead of Chime and adjust Effects. The scene synthesizes both tones locally.
3. Choose Apply. Press P to reopen the menu and confirm the saved levels. Cancel or P discards edits. Reset previews the defaults until you choose Apply.

In [the script](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/examples/soundcheck-2d/script.ts), the menu pauses gameplay but still processes input. Each slider updates its [audio bus](./audio-mixing) immediately. The script saves all five preferences together on Apply. See [menu controls](./menu-controls) for widget layout and focus rules.

## Replay without a window

```sh
kardyn test --headless examples/soundcheck-2d/scene.toml --replay examples/soundcheck-2d/replay.json
kardyn run examples/soundcheck-2d/scene.toml --replay examples/soundcheck-2d/replay.json --audio-out soundcheck.wav
```

The replay sets Master to 75%, Music and Effects to 65%, selects Bass and turns off previews. The second command exports the previews to a stereo WAV file. Replays use isolated preferences and leave your saved mix alone.

## Localize the listener profile

```sh
kardyn run examples/soundcheck-2d/profile.toml --window
kardyn inspect examples/soundcheck-2d/profile.toml --ticks 90 --replay examples/soundcheck-2d/profile.json
```

Enter a name, switch to Spanish and scroll down to enable large HUD text. Apply to preview your changes. In the recorded run, look for `Hola, Renée` and `[Campanilla]` in the inspected HUD. The replay enables high contrast and reduced motion as well.

The [profile script](https://github.com/kardynlabs/kardyn-engine/blob/v0.20.0/examples/soundcheck-2d/profile.ts) chooses how to apply these preferences. Read about [localization catalogs](./localization) and [text input](./text-input) before adding your own fields. Recordings contain committed text, so use test names for shared replays.

The [browser player](./browser) also supports menus, localization, text entry, preferences and synthesized `frequency_hz` Web Audio cues through the browser mixer bus graph. Export either `scene.toml` or `profile.toml`, interact with the page to unlock audio, then adjust a mixer slider and listen for the change.
