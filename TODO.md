# TODO / 已知问题

最后更新：2026-12-12（v1.0.3）

## 需要人工验证（macOS）

按 [docs/manual-verification.md](docs/manual-verification.md) 逐项点一遍：

- [ ] 导出全部 / 导出当天 / 导入备份 / 合并导入
- [ ] 原生 PDF 与浏览器打印
- [ ] 侧边标签四边吸附、置顶、mini → 标签 → 展开
- [ ] 17865 被占用时的错误提示

## 仍待处理

- 浏览器 smoke 需要本机 Chrome（`bash tests/browser-smoke.sh`）；CI 仍只跑 jsdom 和版本一致性。
- 原生 PDF 已套用 print-mode 样式，但 createPDF 的分页效果仍需在 App 里实际看一眼。
- 递归待办按“当天 + 文本”跳过；同一天有同名多条或以后修改文本时，跳过记录不会跟着改。
- 纸纹限制 1.5 MB；大量笔记仍可能把 localStorage 写满，配额提示只弹一次。
- `design/` 里保留图标和社交预览源文件。

## iOS 使用方式

- Safari 打开 https://hooooolea.github.io/adhd-me/ → 分享 → 添加到主屏幕。
- 数据只在该 iPhone 的 Safari/PWA 本地；换机/重装前用「设置 → 导出全部」存到「文件」。
- 艺术字体在 iOS 上会回退；跨平台一致请选内置「毛笔」。
- 输入框在 iOS 上已用 16px，避免聚焦放大；仍需真机确认。
