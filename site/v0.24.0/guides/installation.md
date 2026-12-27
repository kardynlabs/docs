# Install v0.24.0

Use the exact engine version documented here. Pin both the script URL and `KARDYN_VERSION` so installation does not depend on an installer default.

## Linux and macOS

Download the versioned installer, inspect it, then run it with the release pin:

```sh
curl -fL https://raw.githubusercontent.com/kardynlabs/kardyn-engine/v0.24.0/install.sh -o install-kardyn.sh
KARDYN_VERSION=v0.24.0 sh install-kardyn.sh
export PATH="$HOME/.local/bin:$PATH"
KARDYN_TELEMETRY=0 kardyn --version
```

Expected output: `kardyn 0.24.0`. Add the PATH setting to your shell profile if needed. The installer checks the archive SHA-256 and installs the executable to `~/.local/bin` by default. Set `KARDYN_INSTALL_DIR` for another location. Installation requires network access, curl or wget, tar, and sha256sum or shasum.

## Windows PowerShell

```powershell
Invoke-WebRequest https://raw.githubusercontent.com/kardynlabs/kardyn-engine/v0.24.0/install.ps1 -OutFile install-kardyn.ps1
$env:KARDYN_VERSION = "v0.24.0"
$env:KARDYN_TELEMETRY = "0"
# Inspect the downloaded script before running it.
& ./install-kardyn.ps1
$env:Path = "$HOME\.kardyn\bin;$env:Path"
kardyn --version
```

Follow your machine's script execution policy. Do not disable it globally. The Windows archive targets x86-64. The release has no native Windows Arm64 package.

## Use the full release archive

For the bundled SDK, native examples, Relay Arena, Signal Drift, replay files and guides, download the archive for your OS and architecture from the [v0.24.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.24.0). The installer installs the CLI alone (which includes `kardyn init <dir> --template third-person-3d`, `kardyn init <dir> --template signal-drift` and `kardyn init <dir> --template top-down-2d`). Use the complete desktop archive for Sparkshift Crystal Race, Signal Drift, Relay Arena, their assets and the SDK. Keep the entire extracted folder together. On Unix, run `./kardyn --version` from that folder; on Windows, use `./kardyn.exe --version`.

| Platform | Archive |
| --- | --- |
| Linux x86-64 | [kardyn-v0.24.0-x86_64-unknown-linux-gnu.tar.gz](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-v0.24.0-x86_64-unknown-linux-gnu.tar.gz) |
| macOS Apple silicon | [kardyn-v0.24.0-aarch64-apple-darwin.tar.gz](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-v0.24.0-aarch64-apple-darwin.tar.gz) |
| macOS Intel | [kardyn-v0.24.0-x86_64-apple-darwin.tar.gz](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-v0.24.0-x86_64-apple-darwin.tar.gz) |
| Windows x86-64 | [kardyn-v0.24.0-x86_64-pc-windows-msvc.zip](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-v0.24.0-x86_64-pc-windows-msvc.zip) |
| Browser client | [kardyn-v0.24.0-wasm32.tar.gz](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-v0.24.0-wasm32.tar.gz) |

For the [local race client](./browser#local-sparkshift-crystal-race-crossplay), serve the wasm32 archive alongside a native host. Use a desktop CLI to export your own game or host a TypeScript multiplayer session with `kardyn host`.

Compare each archive's SHA-256 with its accompanying `.sha256` file before extracting. The four native desktop archives also ship matching `.sig` signatures verified against [kardyn-release.pub](https://github.com/kardynlabs/kardyn-engine/releases/download/v0.24.0/kardyn-release.pub); `kardyn-v0.24.0-wasm32.tar.gz` ships a `.sha256` checksum without a `.sig` file. For signed release verification, see [official release verification](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/docs/fingerprints-and-telemetry.md#release-signatures).

## Confirm the executable

```sh
command -v kardyn
KARDYN_TELEMETRY=0 kardyn --version
KARDYN_TELEMETRY=0 kardyn --help
```

If the version is wrong, check PATH order or use the extracted binary's absolute path. Native windowed rendering needs a compatible graphics driver and desktop session. Headless simulation tests do not need a GPU. The prebuilt CLI includes the runtime. Node is optional for TypeScript checking. Building the CLI from source requires Rust 1.95 or newer, CMake and a C++ compiler.

`KARDYN_TELEMETRY=0` disables development telemetry for these commands. You can set it for your shell session with `export KARDYN_TELEMETRY=0` (PowerShell: `$env:KARDYN_TELEMETRY = "0"`). See [telemetry documentation](https://github.com/kardynlabs/kardyn-engine/blob/v0.24.0/docs/fingerprints-and-telemetry.md).

Continue with [Third-Person 3D Starter and MCP Playtesting](./third-person-3d-starter), [Signal Drift in a few seconds](./make-signal-drift), or the [quickstart](./quickstart).
