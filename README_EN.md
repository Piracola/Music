<div align="center">

# MusicFree

**Simplicity is the way.**

English | **[简体中文](./README.md)**

</div>

---

> [!IMPORTANT]
> **About this project**
>
> MusicFree is a personally maintained fork of [MusicFreeDesktop](https://github.com/maotoumao/MusicFreeDesktop), licensed under [AGPL 3.0](./LICENSE).
>
> 1. UI, plugin management, playback and build pipeline are modified in this repository; the original project is linked above
> 2. This repository contains **the player only** — no music source plugins
> 3. Please comply with the license and use it legally

---

## ✨ Introduction

A plugin-based, customizable, ad-free music player for **Windows**, **macOS**, and **Linux**.

### 📥 Download

👉 [GitHub Releases](https://github.com/Piracola/Music/releases): installer and portable zip for Windows, DMG for macOS, deb/rpm for Linux

| System              | Package                                                       |
| ------------------- | ------------------------------------------------------------- |
| Windows 10 / 11     | `win32-x64-setup.exe`, `win32-x64-portable.zip`               |
| Windows 7 / 8 / 8.1 | `win32-x64-legacy-setup.exe`, `win32-x64-legacy-portable.zip` |
| macOS 13 or later   | `darwin-arm64.dmg` (Apple silicon), `darwin-x64.dmg` (Intel)  |
| macOS 10.13 – 12    | `darwin-x64-legacy.dmg`                                       |
| Linux               | `.deb` / `.rpm` for `linux-amd64` or `linux-arm64`            |

The `legacy` packages are built on an older Electron for compatibility; some visual effects differ slightly from the regular packages.

Like the Windows 7 version, the legacy macOS version (for Intel Macs running macOS 10.13 through 12) does not write audio file tags when you download or edit songs. If you switch from the regular version (for macOS 13 or later) to the legacy version on the same Mac, your recently played history from the regular version will be cleared.

---

## 🚀 Features

|       Feature       | Description                                                                                                                                                                                                                                                       |
| :-----------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **🔌 Plugin-based** | MusicFree is purely a player — it **does not bundle** any music sources. All search, playback, and playlist import features are powered by **plugins**. As long as a plugin exists for a music source on the internet, you can search and play it with MusicFree. |
| **🎨 Customizable** | Customize the app's appearance and background via theme packs, with a brand-new semantic CSS variable system and iframe backgrounds. See [Theme Packs](#-theme-packs) below.                                                                                      |
|   **🚫 Ad-free**    | Open-sourced under AGPL 3.0, and will remain free.                                                                                                                                                                                                                |
|   **🔒 Privacy**    | All data is stored locally. Your personal information is never uploaded.                                                                                                                                                                                          |

**Plugin-supported features**: Search (music / albums / artists / playlists), playback, album details, artist details, single track import, playlist import, lyrics, top lists, recommended playlists, song comments, multi-quality switching (standard / high / super / lossless).

---

## 🔌 Plugins

MusicFree's core capabilities are driven by plugins. The plugin protocol is compatible with the [Android version](https://github.com/maotoumao/MusicFree), with additional features available on desktop.

### Plugin Repository

- **Example plugins**: [MusicFreePlugins](https://github.com/maotoumao/MusicFreePlugins)
- **Documentation**: [Plugin Development Guide](https://musicfree.catcat.work/plugin/introduction.html)

### Plugin Capabilities

```
Search ─── Music / Albums / Artists / Playlists
Play   ─── Multi-quality switching · Source redirect
Content ── Album details · Artist works · Lyrics · Comments
Discover ─ Top lists · Recommended playlists · Playlist categories
Import ─── Single track import · Playlist import
```

### Plugin Sandbox

Plugins run in a secure sandbox with access to the following built-in modules:

`axios` · `cheerio` · `dayjs` · `big-integer` · `qs` · `he` · `crypto-js` · `webdav`

---

## 🎨 Theme Packs

MusicFree supports full UI customization through theme packs. Two themes are built in: **Light** and **Pure Black (AMOLED)**.

### Theme Pack Structure

A theme pack is a folder (or `.mftheme` archive) containing the following files:

```
my-theme/
├── config.json      # Theme configuration (required)
├── index.css        # Style definitions (required)
├── preview.png      # Preview image (optional)
└── iframes/         # iframe backgrounds (optional)
    └── app.html
```

### config.json

```jsonc
{
    "name": "Theme Name", // Required
    "preview": "#000000", // Preview color or image path
    "description": "Theme description",
    "author": "Author",
    "authorUrl": "https://...",
    "version": "1.0.0",
    "srcUrl": "https://...", // Remote update URL
    "thumb": "@/thumb.png", // Thumbnail
    "blurHash": "LEHV6nWB2yk8pyo...", // Loading placeholder (BlurHash)
    "iframe": {
        "app": "@/iframes/app.html", // Full app background
    },
}
```

> Use `@/` in paths to reference the theme pack root directory.

### index.css — Semantic CSS Variable System

The new version adopts a **semantic CSS variable** design, organized into six categories by visual purpose. Override these variables in `index.css` to define your theme:

|    Category    |       Prefix       | Purpose                            | Examples                                           |
| :------------: | :----------------: | ---------------------------------- | -------------------------------------------------- |
| **Background** |   `--color-bg-*`   | Page, sidebar, modal backgrounds   | `--color-bg-base`, `--color-bg-sidebar`            |
|    **Fill**    |  `--color-fill-*`  | Buttons, interactive element fills | `--color-fill-brand`, `--color-fill-neutral-hover` |
|    **Text**    |  `--color-text-*`  | Text colors at various levels      | `--color-text-primary`, `--color-text-secondary`   |
|   **Border**   | `--color-border-*` | Dividers, borders                  | `--color-border-default`, `--color-border-subtle`  |
|   **Status**   | `--color-status-*` | Info / Warning / Danger / Success  | `--color-status-danger-text`                       |
|   **Shadow**   |    `--shadow-*`    | Elevation shadows                  | `--shadow-sm`, `--shadow-lg`                       |

> For the full list of variables, refer to the built-in theme [`res/builtin-themes/light/index.css`](./res/builtin-themes/light/index.css).

### iframe Backgrounds

Use the `iframe.app` field in `config.json` to set any HTML page as the app background, enabling particle effects, animations, and other visuals that pure CSS cannot achieve. Both local HTML files and remote URLs are supported.

### Theme Pack Examples

Example repository: https://github.com/maotoumao/MusicFreeThemePacks

---

## 🛠️ Getting Started

### Prerequisites

| Dependency | Version |
| :--------: | :-----: |
|  Node.js   |  >= 18  |
|    pnpm    | latest  |

### Quick Start

```bash
# Clone the repository
git clone https://github.com/Piracola/Music.git
cd Music

# Install dependencies
pnpm install

# Start the app
pnpm start

# Development mode (with Electron DevTools)
pnpm run dev
```

### Available Commands

|       Command       | Description                            |
| :-----------------: | -------------------------------------- |
|    `pnpm start`     | Launch the app                         |
|   `pnpm run dev`    | Development mode                       |
| `pnpm run build:tui`| Open the build panel (plugin/installer)|
|  `pnpm run package` | Build a runnable directory into `out/` |
|  `pnpm run make`    | Build installers (dmg / deb / rpm)     |
|   `pnpm run lint`   | Run linter                             |
| `pnpm run format`   | Format code                            |

### Packaging

The Windows installer and portable build come from the scripts in `release/`, the same path CI uses:

```bash
# Interactive build panel: build the kuwo.js plugin, the app, the installer, the portable zip
pnpm run build:tui

# Or pick a task directly
node scripts/build.mjs app        # Build the app (runnable directory out/)
node scripts/build.mjs repack     # Skip the build, repack the existing out/
node scripts/build.mjs portable   # Portable zip
```

- The Windows installer is generated with [Inno Setup](https://jrsoftware.org/isinfo.php) (`release/build-windows.iss`); install Inno Setup 7 locally or point `ISCC_PATH` at `ISCC.exe`
- The portable build uses the `out/MusicFree-win32-x64/portable/.portable` marker to keep its data next to the executable
- Only the Chinese / Traditional Chinese / English Chromium locale packs are packaged, and the sqlite and sharp build-time files are dropped

---

## 🤝 Contributing

Only repository collaborators can open pull requests. Bug reports and suggestions are welcome via GitHub issues. See the [Contributing Guide](./CONTRIBUTING.md) for how to take part.

---

## ❤️ Credits

- [MusicFreeDesktop](https://github.com/maotoumao/MusicFreeDesktop) — the foundation of this project
- [MusicFree](https://github.com/maotoumao/MusicFree) — the Android app, whose plugin protocol the desktop build stays compatible with
- [MusicFreePlugins](https://github.com/maotoumao/MusicFreePlugins) / [MusicFreeThemePacks](https://github.com/maotoumao/MusicFreeThemePacks) — example plugins and theme packs
