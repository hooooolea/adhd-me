# adhd-me · 每日计划

**[中文](README.md)** · [English](README.en.md)

[![GitHub](https://img.shields.io/badge/GitHub-hooooolea%2Fadhd--me-181717?style=flat-square&logo=github)](https://github.com/hooooolea/adhd-me)
[![GitHub stars](https://img.shields.io/github/stars/hooooolea/adhd-me?style=flat-square&label=stars)](https://github.com/hooooolea/adhd-me)
[![在线版](https://img.shields.io/badge/online-Cloudflare%20Pages-2ea44f?style=flat-square)](https://plan.ejuerz.com/)
[![release](https://img.shields.io/badge/release-v1.2.5-111?style=flat-square)](https://github.com/hooooolea/adhd-me/releases/tag/v1.2.5)
[![macOS](https://img.shields.io/badge/macOS-app-111?style=flat-square&logo=apple)](#macos-桌面版)
[![License: MIT](https://img.shields.io/badge/license-MIT-2ea44f?style=flat-square)](LICENSE)

一天一页的「本子式」每日计划：**Time / Goals / Motivation / To-Do / Happiness** 五个区，左侧是日期存档和外观设置。本地优先：未登录只写本机，登录后同步到自己的 Supabase 云端。

当前版本：**v1.2.5**（Web v56 / Mac App v56） · [更新记录](CHANGELOG.md)

源码 / GitHub：<https://github.com/hooooolea/adhd-me> · [MIT License](LICENSE)

<p align="center"><img src="screenshots/core.png" alt="桌面版" width="560"></p>

**目录**：[快速开始](#快速开始) · [特性](#特性) · [使用指南](#使用指南) · [手机端布局](#手机端布局) · [macOS 桌面版](#macos-桌面版) · [项目结构](#项目结构) · [开发与发布](#开发与发布) · [数据与备份](#数据与备份) · [已知限制](#已知限制) · [后续可以做的](#后续可以做的)

## 快速开始

### 在线访问（手机 / 电脑）

<https://plan.ejuerz.com/>

### 本地运行

需要 Python 3：

```bash
cd adhd-me
python3 -m http.server 8000
# 浏览器打开 http://127.0.0.1:8000
```

本地请通过 `http://` 打开；CSP 会拦截 `file://` 下的外部脚本。

### 手机 / iOS

### 装到 iPhone / iPad 主屏（推荐）

1. 用 **Safari** 打开 <https://plan.ejuerz.com/>
2. 点底部分享按钮 → **添加到主屏幕**
3. 之后从主屏幕打开，独立全屏运行，不显示 Safari 地址栏

- 首次打开需要联网；Service Worker 缓存后，断网也能继续用。
- 数据默认保存在这台 iPhone 本地；在设置里用邮箱注册/登录后会同步到 Supabase，和电脑、Mac App 互通。
- 换机：新设备登录同一邮箱即可；也可以 **导出全部（.json）** / 导入备份。
- 字体：iOS 没有 Mac 的楷体/手札等系统字体，需要跨平台一致时请选内置的 **毛笔**；其他字体可能回退。
- 手机上点输入框时 Safari 可能自动放大页面（字号小于 16px 的常见行为）。

### 直接从 Safari 用

也可以不装，直接在 Safari 里用；只是没有独立窗口，清理 Safari 数据时记录更容易一起丢，建议仍然装到主屏并定期导出备份。

## macOS 桌面版（从源码构建）

> Mac App 内嵌网页资源，不会自动从线上更新；网页改动后需要重新打包/替换 App，或下载最新 release。

```bash
bash mac/build.sh
open "mac/adhd-me.app"
```

需要已安装 Xcode Command Line Tools（`swiftc`）。第一次被系统拦时右键 App →「打开」。

## 特性

### 五个区

| 区块 | 用来记什么 |
| --- | --- |
| **Time** | 时间 + 事项 + 节数，例如 `9:50 马原 3`；24 小时制，按时间自动排序，可勾掉完成 |
| **Goals** | 目标。计数型（如「单词 5个」，点 `＋1` 累加）或打卡型（如「喝水」） |
| **Motivation** | 今天的一句话动力 |
| **To-Do** | 待办清单，勾选完成 |
| **Happiness** | 今天的小确幸 |

### 日常交互

- **一天一页**：前后翻一天、回到今天；每天数据独立。
- **迁移**：没做完的事点 `→` 单条挪到某天；To-Do 标题右侧的「迁移」可批量勾选、统一挪走。原处留 `→ 3-4` 的痕迹，目标日会标「迁移自 x-x」。
- **快速记一笔**：右下角 `＋` 或快捷键 `N`，写一句即可加入今天的 To-Do 或 Happiness。
- **每日模板**：把某一天「存为模板」，之后在空白日一键套用；可开启「打开空白的一天时自动套用」。
- **日期存档**：左侧月历上带圆点的日子表示有记录，点一下回到那天；下方还有最近存档列表。
- **语言**：设置里可切换 **中文 / English**，按钮、提示、弹层文案都会跟着变。
- **账号与云同步**：邮箱 + 密码注册/登录后，数据同步到 Supabase；不登录也能离线使用。
- **启动动画**：米色水彩底上，adhd-me 逐字浮现，再淡出进入当天。

### 外观

- **纸张**：方格 / 横线 / 点阵 / 米白 / 牛皮 / 做旧，六种，全部用 CSS + SVG 代码生成，不需要图片。
- **纸纹颗粒**：代码生成的细颗粒，可开关；也支持上传一张纸纹图片叠加（可选）。
- **字体**：正文与标题可分别设置。
  - 正文：手写 / 清秀 / 宋体 / 圆体 / 等宽 / 行楷 / 手札 / 翩翩 / 报隶 / 魏碑 / 毛笔
  - 标题：同正文 / 行楷 / 手札 / 翩翩 / 报隶 / 魏碑 / 英文花体 / 毛笔
- **桌面端字号**已整体放大，手机上则自动压缩以放下双栏。

<p align="center"><img src="screenshots/settings.png" alt="外观与设置" width="560"></p>

## 使用指南

### 每天怎么用

1. 打开就是今天；在 **Time** 里排时间块，在 **To-Do** 里记杂事。
2. **Goals** 里点 `＋1` 或勾选，记录当天的小目标。
3. **Motivation** 写一句给自己的话，**Happiness** 记今天的小确幸。
4. 没做完的用「迁移」挪到明天，原页会留下痕迹。

### 迁移

- **单条**：每条时间/待办右侧的 `→`，选日期后挪走。
- **批量**：To-Do 标题右侧「迁移」→ 勾选要挪的条目 → 选日期 → 迁移。
- 迁移痕迹会保留，方便回看「哪些事一直在拖」。

### 快速记一笔

- 点右下角 `＋`，或按 `N`（输入框里打字时不会触发）。
- 输入一句后按回车默认进 To-Do；也可以点「加到 Happiness」。

### 每日模板

- 设置 → 每日模板 →「把当前页存为模板」。
- 在别的日子「套用到当前页」，或勾选「打开空白的一天时自动套用」。

### 数据备份

- **本地存储**：始终写入这台设备的浏览器；游客/未登录也能存。
- **云端存储**：adhd-me 的 Supabase；只有登录后才会同步。
- 设置 → 账号：邮箱 + 密码注册/登录；注册后点一次邮件确认。
- 登录后当前数据会同步到 Supabase；换设备登录同一邮箱即可。
- 未登录/离线时仍写本机，联网登录后补传。
- 同一账号多设备同时修改，目前是整份数据后写覆盖。

- 设置 → 数据备份：
  - **导出全部（.json）**：完整备份，换设备/重装时用。
  - **导出当天（.md）**：把当前页导出为 Markdown。
  - **导入备份**：选择之前导出的 `.json` 还原（会覆盖当前数据）。

## 手机端布局

- **竖屏**：左右两栏，和电脑版一致——左列 Time / To-Do，右列 Goals / Motivation / Happiness，分隔线按电脑版比例分布。
- **横屏**：同样左右两栏，每栏上下一半并铺满整屏。
- 手机上字号会压缩，「节数」列会隐藏，长标题点输入框可横向查看。

| 竖屏 | 横屏 |
| --- | --- |
| <img src="screenshots/portrait.png" alt="竖屏" width="220"> | <img src="screenshots/landscape.png" alt="横屏" width="340"> |

## macOS 桌面版

> App 内嵌网页资源；网页改动后需要重新打包/替换 App。App 启动会忽略 WebView 缓存，设置底部显示当前网页版本。

实现：`mac/MenuBarPlanner.swift`（Swift + WKWebView）。

- 标准 macOS 窗口，带**红 / 黄 / 绿**三个按钮：可关闭、最小化、缩放；窗口大小和位置会记住。
- **迷你窗口**：菜单「迷你窗口」或 `⌘⇧M`，缩到屏幕右下角、置顶，只显示 To-Do；再按一次展开。
- **侧边标签**：菜单「收起到侧边」或 `⌘⇧L` 收起成贴边小标签；首次自动选左边/上边，可拖到任意边，松手吸附并记住位置；标签里可「置顶」，`⌘⇧P` 同效。

<p align="center"><img src="screenshots/side-tab.png" alt="侧边标签" width="56"></p>
- 关闭窗口即退出 App；点 Dock 图标可重新打开。
- 带「编辑」菜单，输入框里 `⌘C / ⌘V / ⌘Z` 正常可用。
- 网页文件会被一起打包进 App，App 可以拖进「应用程序」；不依赖仓库路径，也不会触发 macOS 对桌面文件的隐私拦截。
- App 内运行一个只监听 `127.0.0.1:17865` 的极简静态服务，因此浏览器存储可以稳定保存。
- 数据存在 App 自己的 WebKit 存储里，重启后仍在；它和浏览器是两套存储，需要时用「导出/导入」搬。

## 项目结构

```text
.
├── index.html              # 页面结构
├── styles.css              # 布局、纸张材质、字体、手机适配
├── app.js                  # 日期、五区交互、迁移、模板、备份、登录/同步
├── config.js               # 公开 Supabase URL + anon key
├── vendor/supabase.js      # 本地 Supabase JS（不依赖 CDN）
├── supabase/migrations/    # planner 表 + RLS
├── mac/
│   ├── MenuBarPlanner.swift # 桌面外壳（Swift + WKWebView）
│   ├── AppIcon.icns         # 应用图标
│   └── build.sh             # 打包脚本
├── tests/run.js            # 66 项 UI 测试（jsdom）
├── package.json            # npm test
├── .github/workflows/      # 测试 + Cloudflare Pages 部署
├── design/                 # 图标 / 社交预览源文件
├── scripts/                 # 版本同步、Web 构建
├── docs/                    # 手动验收、v1.2 路线图
├── screenshots/            # README 截图
├── README.md
└── .gitignore              # 忽略打包出来的 .app 等
```

## 开发与发布

### 改网页

改 `index.html` / `styles.css` / `app.js`，本地起服务打开即可实时查看。

### 重新打包 macOS App

```bash
bash mac/build.sh
```

脚本会重新编译 Swift、复制网页文件进 App 并做本地签名。改动网页后需要重新执行一次。

### 跑测试

```bash
npm install
npm test
bash tests/browser-smoke.sh   # 需要本机 Chrome（可选）
```

### 发布到 Cloudflare Pages

```bash
bash scripts/build-web.sh
wrangler pages deploy dist --project-name adhd-me --branch main
```

线上：<https://plan.ejuerz.com/>（Cloudflare Pages 自定义域名已生效）。

自动部署已启用：`.github/workflows/deploy-cloudflare.yml` 会在 push `main` 时构建并部署；也可以在 Actions 里手动 Run workflow。

### 发布到 GitHub Pages

仓库也开启了 GitHub Pages（`main` 分支根目录）。更新流程：

```bash
git add -A
git commit -m "update"
git push
```

Pages 通常 1 分钟内自动构建。改完样式或脚本后运行：

```bash
bash scripts/bump-version.sh        # 自动 +1
bash scripts/bump-version.sh 46     # 或指定版本
```

脚本会同步 `index.html` 的 `?v=N` 和 `sw.js` 的 `CACHE` / `CORE`；CI 会用 `--check` 检查两边一致。

## 账号与同步

<p align="center"><img src="screenshots/auth.png" alt="登录页" width="420"> <img src="screenshots/auth-mobile.png" alt="手机登录" width="150"></p>

<p align="center"><img src="screenshots/guest-warning.png" alt="游客模式提醒" width="420"></p>

- **本地存储**：始终写入这台设备的浏览器；游客/未登录也能存。
- **云端存储**：adhd-me 的 Supabase；只有登录后才会同步。
- 设置 → 账号：邮箱 + 密码注册/登录；注册后点一次邮件确认。
- 登录后数据同步到 Supabase（每个用户一行 JSON，RLS 隔离）；换设备登录同一邮箱即可。
- 未登录/离线时继续写本机，联网登录后补传；「游客模式（本地存储）」会被记住。
- **游客模式**：只写本机、不同步云端；进入前会弹提醒，侧栏底部会常驻「游客 · 本地存储 · 登录」标记。清除浏览器数据会丢失。
- 有「忘记密码 / 重发确认邮件」；恢复链接打开后可在 App 内设置新密码。
- 切换账号时先备份旧本机数据、清空落盘，再从云端加载新账号；旧账号数据不会上传到新账号。
- 同一账号多设备同时修改时，整份数据后写覆盖；逐条合并仍在计划中。
- CSP 已开启；云端配置在 `config.js`（公开 anon key）；表结构见 `supabase/migrations/`。

## 数据与备份

- 默认先写浏览器 `localStorage`，离线可用。
- 登录后同一份数据会同步到 Supabase（每个用户一行 JSON，RLS 隔离）。
- 换设备：登录同一邮箱即可；也可以导出/导入备份。
- 同一账号多设备同时修改时，整份数据后写覆盖；冲突合并仍在计划中。
- 建议偶尔导出一份 JSON 放到别处。

## 已知限制

- 未登录时数据只在本机；换设备需要登录或导出/导入。
- 同一账号多设备同时改是整份覆盖，没有逐条合并。
- 认证/同步 E2E 目前是手动测试；jsdom 测试覆盖不到真实邮箱和 Supabase。
- Supabase 免费版默认邮件有频率限制，项目长期不活跃可能 pause。
- Cloudflare Pages 和 GitHub Pages 两个 origin 的本地数据/登录 session 分开。
- 清除浏览器数据会丢本机记录，务必保留备份。
- 艺术字体依赖 macOS 系统字体；iPhone / Android 上可能没有同款，会回退成普通字体。
- 手机双栏为了塞下布局，字号偏小，并隐藏了「节数」列。

## 后续可以做的

- 可编辑的封面/签名标题（类似一张彩色底的手写 logo）
- 月视图、连续记录统计
- 专注计时（番茄钟）
- 更多跨平台字体（龙藏、翩翩等）
- AI 计划复盘：登录后基于云端数据，分析完成率、拖延模式和下一步建议（后续）

## 说明

个人自用项目，MIT 许可证。源码：<https://github.com/hooooolea/adhd-me>。如果你也想用，欢迎 fork 自用。
