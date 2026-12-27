<div align="center">

# MusicFree

**大道至简**

**[English](./README_EN.md)** | 简体中文

</div>

---

> [!IMPORTANT]
> **关于本项目**
>
> MusicFree 是基于 [MusicFreeDesktop](https://github.com/maotoumao/MusicFreeDesktop) 二次开发的个人维护版本，遵循 [AGPL 3.0](./LICENSE) 协议。
>
> 1. 界面、插件管理、播放与构建流程在本仓库中均有修改，代码出处见上方原项目链接
> 2. 本仓库**只包含播放器本体**，不包含任何音源插件
> 3. 请遵守开源协议，合法合规使用

---

## ✨ 简介

一个插件化、定制化、无广告的免费音乐播放器，支持 **Windows**、**macOS** 和 **Linux**。

### 📥 下载

👉 [GitHub Releases](https://github.com/Piracola/Music/releases)：Windows（安装包 / 便携版）、macOS（DMG）、Linux（deb、rpm）

| 系统                | 安装包                                                        |
| ------------------- | ------------------------------------------------------------- |
| Windows 10 / 11     | `win32-x64-setup.exe`、`win32-x64-portable.zip`               |
| Windows 7 / 8 / 8.1 | `win32-x64-legacy-setup.exe`、`win32-x64-legacy-portable.zip` |
| macOS 13 及以上     | `darwin-arm64.dmg`（Apple 芯片）、`darwin-x64.dmg`（Intel）   |
| macOS 10.13～12     | `darwin-x64-legacy.dmg`                                       |
| Linux               | `linux-amd64` / `linux-arm64` 的 `.deb`、`.rpm`               |

`legacy` 是基于旧版 Electron 的兼容包，部分界面效果与正式包略有差异。

与 Windows 7 版一样，macOS 旧版（适用于运行 macOS 10.13～12 的 Intel Mac）在下载或编辑歌曲时不会写入音频文件标签。如果在同一台 Mac 上从正式版（macOS 13 及以上）换装旧版，正式版保存的「最近播放」记录会被清空。

---

## 🚀 特性

|     特性      | 说明                                                                                                                                                                     |
| :-----------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **🔌 插件化** | 本软件仅仅是一个播放器，本身**不集成**任何平台的任何音源。所有搜索、播放、歌单导入等功能全部基于**插件**——只要互联网上有对应音源的插件，你都可以用本软件进行搜索和播放。 |
| **🎨 定制化** | 通过主题包自定义软件外观与背景，支持全新的语义化 CSS 变量系统和 iframe 背景。详见下方 [主题包](#-主题包) 章节。                                                          |
| **🚫 无广告** | 基于 AGPL 3.0 协议开源，将会保持免费。                                                                                                                                   |
|  **🔒 隐私**  | 所有数据存储在本地，不会上传你的个人信息。                                                                                                                               |

**插件支持的功能**：搜索（音乐、专辑、作者、歌单）、播放、查看专辑、查看作者详情、导入单曲、导入歌单、获取歌词、排行榜、推荐歌单、歌曲评论、多音质切换（标准 / 高品 / 超品 / 无损）。

---

## 🔌 插件

MusicFree 的核心能力由插件驱动。插件协议与 [安卓版](https://github.com/maotoumao/MusicFree) 保持兼容，桌面版在此基础上扩展了更多能力。

### 插件仓库

- **示例插件**：[MusicFreePlugins](https://github.com/maotoumao/MusicFreePlugins)
- **开发文档**：[插件开发指南](https://musicfree.catcat.work/plugin/introduction.html)

### 插件能力一览

```
搜索 ─── 音乐 / 专辑 / 作者 / 歌单
播放 ─── 多音质切换 · 音源重定向
内容 ─── 专辑详情 · 作者作品 · 歌词 · 歌曲评论
发现 ─── 排行榜 · 推荐歌单 · 歌单分类
导入 ─── 单曲导入 · 歌单导入
```

### 插件沙箱

插件运行在安全沙箱中，可使用以下内置模块：

`axios` · `cheerio` · `dayjs` · `big-integer` · `qs` · `he` · `crypto-js` · `webdav`

---

## 🎨 主题包

MusicFree 支持通过主题包自定义界面外观。内置两套主题：**浅色** 和 **纯黑（AMOLED）**。

### 主题包结构

一个主题包是一个文件夹（或 `.mftheme` 压缩包），包含以下文件：

```
my-theme/
├── config.json      # 主题配置（必需）
├── index.css        # 样式定义（必需）
├── preview.png      # 预览图（可选）
└── iframes/         # iframe 背景（可选）
    └── app.html
```

### config.json

```jsonc
{
    "name": "主题名称", // 必需
    "preview": "#000000", // 预览色或图片路径
    "description": "主题描述",
    "author": "作者",
    "authorUrl": "https://...",
    "version": "1.0.0",
    "srcUrl": "https://...", // 远程更新地址
    "thumb": "@/thumb.png", // 缩略图
    "blurHash": "LEHV6nWB2yk8pyo...", // 加载占位（BlurHash）
    "iframe": {
        "app": "@/iframes/app.html", // 软件整体背景
    },
}
```

> 路径中使用 `@/` 表示主题包根目录。

### index.css — 语义化 CSS 变量系统

新版采用 **语义化 CSS 变量** 设计，按视觉用途分为六大类。你可以在 `index.css` 中覆盖这些变量来定义主题色彩：

|   分类   |        前缀        | 用途                      | 示例                                               |
| :------: | :----------------: | ------------------------- | -------------------------------------------------- |
| **背景** |   `--color-bg-*`   | 页面、侧栏、弹窗等背景色  | `--color-bg-base`、`--color-bg-sidebar`            |
| **填充** |  `--color-fill-*`  | 按钮、交互元素的填充色    | `--color-fill-brand`、`--color-fill-neutral-hover` |
| **文本** |  `--color-text-*`  | 各级文本颜色              | `--color-text-primary`、`--color-text-secondary`   |
| **边框** | `--color-border-*` | 分割线、边框              | `--color-border-default`、`--color-border-subtle`  |
| **状态** | `--color-status-*` | 信息 / 警告 / 危险 / 成功 | `--color-status-danger-text`                       |
| **阴影** |    `--shadow-*`    | 各级投影                  | `--shadow-sm`、`--shadow-lg`                       |

> 完整变量列表请参考内置主题 [`res/builtin-themes/light/index.css`](./res/builtin-themes/light/index.css)。

### iframe 背景

通过 `config.json` 中的 `iframe.app` 字段，你可以将任意 HTML 页面设为软件背景，实现粒子、动画等纯 CSS 无法实现的效果。支持本地 HTML 文件和远程 URL。

### 主题包示例

示例仓库：https://github.com/maotoumao/MusicFreeThemePacks

---

## 🛠️ 启动项目

### 环境要求

|  依赖   |  版本  |
| :-----: | :----: |
| Node.js | >= 18  |
|  pnpm   | latest |

### 快速开始

```bash
# 克隆仓库
git clone https://github.com/Piracola/Music.git
cd Music

# 安装依赖
pnpm install

# 启动应用
pnpm start

# 开发模式（启用 Electron DevTools）
pnpm run dev
```

### 常用命令

|        命令         | 说明                       |
| :-----------------: | -------------------------- |
|    `pnpm start`     | 启动应用                   |
|   `pnpm run dev`    | 开发模式                   |
| `pnpm run build:tui`| 打开构建面板（插件 / 安装包） |
|  `pnpm run package` | 构建可运行目录 `out/`      |
|  `pnpm run make`    | 构建安装包（dmg / deb / rpm） |
|   `pnpm run lint`   | 代码检查                   |
| `pnpm run format`   | 代码格式化                 |

### 打包 | Packaging

Windows 安装包与便携版由 `release/` 下的脚本产出，和 CI 走同一条路：

```bash
# 交互式构建面板：构建插件 kuwo.js、构建应用、打安装包、打便携版 zip
pnpm run build:tui

# 也可以直接指定任务
node scripts/build.mjs app        # 构建应用（可运行目录 out/）
node scripts/build.mjs repack     # 跳过构建，用现有 out/ 重打安装包
node scripts/build.mjs portable   # 便携版 zip
```

- Windows 安装包用 [Inno Setup](https://jrsoftware.org/isinfo.php) 生成（脚本 `release/build-windows.iss`），需要本机装 Inno Setup 7，或用 `ISCC_PATH` 指定 `ISCC.exe`
- 便携版靠 `out/MusicFree-win32-x64/portable/.portable` 标记把数据目录放到程序边上
- 收进安装包的语言只有中 / 繁 / 英三种 Chromium 语言包，并剔除 sqlite 与 sharp 的编译期文件

---

## 🤝 参与贡献

只有仓库协作者可以创建 Pull Request。欢迎通过 Issue 反馈问题和建议。参与方式请阅读 [贡献指南](./CONTRIBUTING.md)。

---

## ❤️ 致谢

- [MusicFreeDesktop](https://github.com/maotoumao/MusicFreeDesktop) — 本项目的基础
- [MusicFree](https://github.com/maotoumao/MusicFree) — 安卓版，插件协议与桌面版保持兼容
- [MusicFreePlugins](https://github.com/maotoumao/MusicFreePlugins) / [MusicFreeThemePacks](https://github.com/maotoumao/MusicFreeThemePacks) — 插件与主题包示例
