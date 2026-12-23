# Upgrade to Kardyn v0.16.0

This version adds native settings menus, input profiles, localized text and audio mixing. Projects can adopt the new features individually. The existing default 2D and 3D starters remain available.

Start with the [installation guide](./installation), then follow the [Soundcheck walkthrough](./soundcheck).

## Try it

Run these commands from the extracted desktop archive. Use `.\kardyn.exe` on Windows.

```sh
./kardyn init relay-garden --template top-down-2d
./kardyn run relay-garden/scene.toml --window
./kardyn run examples/soundcheck-2d/scene.toml --window
./kardyn run examples/soundcheck-2d/profile.toml --window
```

- Collect sparks with WASD or the arrow keys in [Relay Garden](./top-down-2d).
- Adjust music and effects in Soundcheck. Apply saves preferences and Cancel restores the previous mix.
- Enter a name in the listener profile. Use Tab to change focus and Left or Right to choose a language. Apply previews contrast, reduced motion, large HUD text and sound captions. Press P to reopen the menu.

## Upgrading a project

1. Back up your project and save directory. Replace the project's `sdk/kardyn.d.ts` with the copy from the matching desktop archive. Running `init --force` over an existing project can overwrite gameplay scripts.
2. Run `kardyn validate .` in the project and replay existing input logs with `kardyn test --headless scene.toml --replay replay.json`. Existing scenes and saves require no conversion. A scene transition can now add a `sceneReset` mixer command to the event log. Inspect snapshot comparisons that include audio events.
3. Check applications with exhaustive TypeScript switches over [menu actions](./menu-controls) and [audio buses](./audio-mixing). Handle the new variants if applicable. Rust callers constructing `AudioClipDesc` directly should set `stream: false` to keep eager loading. Rebuild native hosts against the updated Rust structs and enums.
4. Listen to synthesized tones and music transitions. Live playback and export now share the same tone envelopes. For long uncompressed 8-bit or 16-bit PCM WAV files, opt into [disk streaming](./audio-streaming) with `stream = true`. OGG files and offline exports still decode into memory.

## Platform scope

- [Input profiles](./input-profiles) support digital keyboard, mouse and controller bindings. Native gamepad polling supports one Linux joystick or Windows XInput controller at a time. Windows DirectInput-only devices and macOS gamepads are outside this backend.
- [Text entry](./text-input) records committed text in replay files. Avoid entering secrets. [Localization](./localization) supports explicit language selection, fallback and placeholders. The [native font atlas](https://github.com/kardynlabs/kardyn-engine/blob/v0.16.0/docs/architecture.md#native-hud-fonts) covers parts of Latin, Greek and Cyrillic. Unsupported glyphs display as `?` even when the stored text is intact.
- The browser player has a separate implementation. Native retained menus, localization catalogs and disk streaming are unavailable there. Mobile hardware verification remains deferred.
