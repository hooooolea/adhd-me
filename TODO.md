# TODO / 已知问题

最后更新：2026-12-11（v1.0.1 之后）

## 需要人工验证（macOS）

- [ ] 设置 → 导出全部 / 导出当天 / 导入备份 / 合并导入（NSOpenPanel / NSSavePanel）
- [ ] 打印 / 保存为 PDF（浏览器 print 与壳内 createPDF）
- [ ] 侧边标签四边吸附、置顶按钮、mini → 标签 → 展开
- [ ] 17865 被占用时的错误提示

## 已知问题（review 未处理）

- 原生 PDF 仍按屏幕样式渲染，不走打印 CSS。
- Service Worker 的 `CACHE` 与 `CORE` 版本仍靠手工同步；已安装 PWA 的更新依赖 `sw.js` 变更。
- 没有 Playwright / 浏览器布局测试，jsdom 覆盖不到打印、移动布局、壳层。
- 递归待办删除后，下次打开同一天会再次被加回来（只按文本去重）。
- 纸纹图片存进 localStorage，可能触发配额；已加 pagehide 保存，但未限制图片大小。
- 多显示器吸附只用 `NSScreen.main`；吸附由 0.35s 定时器触发，不是松手瞬间。
- 主窗口恢复固定夹到 `NSScreen.main`，且忽略小于 1101×500 的保存尺寸。
- manifest 缺 `id`/`lang`；512 图标同时标了 `any maskable`。
- 文件输入藏在 label 后，键盘不可达；侧边标签的 pin 按钮嵌套在 `role=button` 里。
- 手机上条目操作按钮 16×16，容易误触。
- README 手机截图未重拍；没有侧边标签截图。
- iOS 输入框字号小于 16px，聚焦时 Safari 会自动放大；尚未决定是否改 16px。

## iOS 使用方式（待确认）

- 推荐：Safari 打开 https://hooooolea.github.io/adhd-me/ → 分享 → 添加到主屏幕，作为独立 PWA 使用。
- 数据只在该 iPhone 的 Safari/PWA 本地；换机/重装前用「设置 → 导出全部」存到「文件」。
- 艺术字体在 iOS 上会回退；需要跨平台一致时选「毛笔」内置字体。
- 待确认：是否把手机输入框字号提到 16px 以避免聚焦缩放。
