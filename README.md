<p align="center"><img src="assets/venom-readme/header.jpg" alt="Venom Player" width="100%"></p>

<p align="center"><strong>English</strong> · <a href="README.ru.md">Русский</a> · <a href="README.uk.md">Українська</a></p>

<p align="center"><strong>Web video player for on-demand video and live streams. TypeScript, Vite and Shaka Player.</strong></p>

<p align="center"><img src="assets/venom-readme/edition.svg" alt="1.0.0-beta · Shaka 5.3.6 · 7 skins · 20 feature IDs" width="100%"></p>

[Playback](#playback) · [Skins](#skins) · [Build](#build) · [Integration](#integration) · [Plugins](#plugins) · [Architecture](#architecture)

> Beta source tree. Browser and stream compatibility must be verified before deployment.

## Playback

- **Media:** HLS and MPEG-DASH via Shaka; MP4 through the native video element.
- **Live:** Live streams, DVR controls and IPTV use cases.
- **Tracks:** Adaptive bitrate, quality selection, audio tracks, subtitles and subtitle appearance.
- **Series:** Season and episode navigation, playlist search, auto-next, skip intro and resume.
- **Controls:** Playback speed, fullscreen, picture-in-picture, Chromecast, hotkeys and ambient light.
- **Advertising:** VAST/VMAP integration in the recovered runtime.
- **P2P / DRM:** Optional Shaka provider factories; explicit application configuration is required.

## Skins

![ruclassic, venom, classic, modern, metro, simple, tuber](assets/venom-readme/skins.svg)

Seven built-in skins. The local demo has a skin selector and a sample season/episode playlist; real screenshots can be added after a browser run.

## Build

Requires Node.js 22.12 or newer and npm. On Windows run `BUILD.bat`; on Linux run `sh build.sh`. Both launch the build and demo workflow. The launcher installs missing dependencies and writes logs to `logs/`.

Alternatively, from the project root:

```sh
npm install
npm run demo
```

`npm run demo` builds the player and opens the local demo. `npm start` serves an existing build on localhost (default port 8787). Set `VENOM_NO_OPEN=1` to prevent the launcher opening the browser. The demo uses the Apple Bip Bop HLS stream.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the Vite/Shaka distribution. |
| `npm start` | Serve the existing build. |
| `npm test` | Prepare sources, type-check, verify the SDK and run regression tests. |
| `npm run release:shaka` | Check the provider, build and audit the media bundle. |
| `npm run clean` | Remove generated build and test output. |

## Integration

Copy the **contents** of `dist-vite/` to `/player/` on your web server; keep the directory structure. Load `entry.mjs` as an ES module.

```html
<div id="player" style="width:100%;aspect-ratio:16/9"></div>
<script type="module">
  import { loadVenomNative } from '/player/entry.mjs';

  const api = await loadVenomNative({ publicPath: '/player/' });
  const player = api.make({
    container: document.querySelector('#player'),
    publicPath: '/player/',
    theme: 'ruclassic',
    source: { hls: '/video/master.m3u8' }
  });
</script>
```

Other source options:

```js
// MPEG-DASH
source: { dash: '/video/manifest.mpd' }
// MP4
source: { file: { 720: '/video/example.mp4' } }
```

Call `player.destroy()` before removing the container. Use media URLs you are authorized to serve.

## Plugins

Plugin SDK API 1 exposes typed plugin manifests, lifecycle cleanup, 7 UI slots and 20 known feature identifiers. Availability depends on the build profile. Plugins run as trusted JavaScript, not in a sandbox.

```js
if (player.features.available().includes('ambient-light')) {
  player.features.disable('ambient-light');
  player.features.enable('ambient-light');
}
```

To create a local SDK package:

```sh
npm run pack:sdk
```

[Plugin SDK reference (Russian)](sdk/README.md) · [Example plugin](sdk/examples/pause-control.mts) · [Public types](types/venom-player.d.ts)

### Build profiles

```sh
npm run build:profile -- full
npm run build:profile -- minimal
npm run build:profile -- custom ambient-light,notifications external
```

`full` includes all reviewed features; `minimal` excludes subtitle styling and ambient light. The custom example excludes ambient light and notifications and emits separate CSS assets. Shared code can remain in the bundle.

## Architecture

![Architecture](assets/venom-readme/architecture-en.svg)

The build links the reconstructed runtime and typed modules, then Vite packages the Shaka provider. The diagram shows source responsibilities rather than a complete call graph.

| Directory | Purpose |
| --- | --- |
| `src/standalone/` | Runtime, skin factories and CSS modules |
| `src/typed/` | Public API, media, UI, features and advertising modules |
| `integrations/` | Shaka provider, optional P2P and DRM factories |
| `sdk/` | Plugin contracts and example |
| `tools/` | Linker, build profiles, audits and launcher |
| `tests/` | Regression tests and type fixtures |

## Source and distribution

This is a recovered and modified codebase. The original archive declares ISC in package metadata, but does not include verified upstream license and attribution records. See [NOTICE.md](NOTICE.md) before publishing or distributing the code.

---

<p align="right"><sub>Maintained by: <a href="https://github.com/ilyaugly">ilyaugly</a> · <a href="https://ilyaugly.dev">ilyaugly.dev</a></sub></p>
