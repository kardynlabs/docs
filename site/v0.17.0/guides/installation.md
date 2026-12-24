# Install v0.17.0

Use the exact engine version documented here. The installer at the v0.17.0 tag defaults to v0.16.0 unless you set `KARDYN_VERSION`. Pin both the script URL and the requested release.

## Linux and macOS

Download the versioned installer, inspect it, then run it with the release pin:

```sh
curl -fL https://raw.githubusercontent.com/kardynlabs/kardyn-engine/v0.17.0/install.sh -o install-kardyn.sh
KARDYN_VERSION=v0.17.0 sh install-kardyn.sh
export PATH="$HOME/.local/bin:$PATH"
KARDYN_TELEMETRY=0 kardyn --version
```

Expected output: `kardyn 0.17.0`. Add the PATH setting to your shell profile if needed. The installer checks the archive SHA-256 and installs the executable to `~/.local/bin` by default. Set `KARDYN_INSTALL_DIR` for another location. Installation requires network access, curl or wget, tar, and sha256sum or shasum.

## Windows PowerShell

```powershell
Invoke-WebRequest https://raw.githubusercontent.com/kardynlabs/kardyn-engine/v0.17.0/install.ps1 -OutFile install-kardyn.ps1
$env:KARDYN_VERSION = "v0.17.0"
$env:KARDYN_TELEMETRY = "0"
# Inspect the downloaded script before running it.
& ./install-kardyn.ps1
$env:Path = "$HOME\.kardyn\bin;$env:Path"
kardyn --version
```

Follow your machine's script execution policy. Do not disable it globally. The Windows archive targets x86-64. The release has no native Windows Arm64 package.

## Use the full release archive

For the bundled SDK, native examples, replay files and guides, download the archive for your OS and architecture from the [v0.17.0 release](https://github.com/kardynlabs/kardyn-engine/releases/tag/v0.17.0). The installer installs the CLI alone. Use the complete desktop archive for Sparkshift Crystal Race, its assets and the SDK. Keep the entire extracted folder together. On Unix, run `./kardyn --version` from that folder; on Windows, use `./kardyn.exe --version`.

The native archives cover Linux x86-64, Windows x86-64, and both Apple silicon and Intel Macs. The Linux x86-64 asset is `kardyn-v0.17.0-x86_64-unknown-linux-gnu.tar.gz`, with an accompanying `.sha256` file. Compare your archive hash with that file before extracting. Checksums detect corruption; authenticity requires a separately trusted release key. See [official release verification](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/docs/fingerprints-and-telemetry.md#release-signatures).

## Confirm the executable

```sh
command -v kardyn
KARDYN_TELEMETRY=0 kardyn --version
KARDYN_TELEMETRY=0 kardyn --help
```

If the version is wrong, check PATH order or use the extracted binary's absolute path. Native windowed rendering needs a compatible graphics driver and desktop session. Headless simulation tests do not need a GPU. Node and Rust are not needed to run games with the prebuilt engine; Node is optional for TypeScript checking.

`KARDYN_TELEMETRY=0` disables development telemetry for these commands. You can set it for your shell session with `export KARDYN_TELEMETRY=0` (PowerShell: `$env:KARDYN_TELEMETRY = "0"`). See [telemetry documentation](https://github.com/kardynlabs/kardyn-engine/blob/v0.17.0/docs/fingerprints-and-telemetry.md).

Continue with the [quickstart](./quickstart).
