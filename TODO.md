# TODO / 已知问题

最后更新：2026-12-13（v1.2.5）

## v1.2.x 已完成

- 账号切换隔离：旧本机数据备份 + 落盘清空，成功同步后才改 owner；界面同步清空
- 离线偏好持久化；设置里可重新登录
- 登录门禁/检查态：首屏不暴露本机内容
- 忘记密码 / 重发确认 / 应用内设置新密码
- 云端/本机冲突改成应用内弹层
- 同步失败重试按钮 + 状态
- 密码显示切换
- CSP（脚本/连接/字体限制），导出下载已验证
- 账号切换/离线/CSP/恢复密码/冲突弹层手动 E2E 已跑通
- Cloudflare Pages 自动部署 workflow，已配置 token 并手动 Run 成功
- 游客模式提醒 + 侧栏本地/云端存储标记（v1.2.3）
- 侧栏底部图标分段条、游客标记位置调整（v1.2.4）
- Mac App 启动忽略缓存 + 设置显示网页版本（v1.2.5）

## 需要你操作

- [x] Cloudflare DNS：`plan` CNAME → `adhd-me.pages.dev`（Proxied）
- [x] Supabase Site URL 已切到 `https://plan.ejuerz.com`
- [ ] Supabase 后台 revoke `adhd-me-setup` token；删除本地 `.secrets/supabase-service-role`（如果不再需要管理）
- [ ] Cloudflare 开启 2FA
- [ ] 腾讯云：换密码 / SSH key / fail2ban / ufw
- [ ] 真实邮箱注册确认；iPhone 主屏 + Mac App 登录同步
- [x] 给 GitHub Actions 加 `CLOUDFLARE_API_TOKEN`（Pages:Edit）以启用自动部署
- [ ] 决定是否停用 GitHub Pages（目前和 Cloudflare Pages 两个 origin）

## 未来想法

- AI 计划复盘：登录后读取云端数据，分析完成率、拖延模式、计划和实际的差距，给下一步建议。需要先有足够多天的数据，并且要明确隐私/数据范围。

## 仍待处理

- 多设备同时修改是整份 JSON 后写覆盖，没有逐条合并。
- Supabase 免费版默认邮件有频率限制，项目长期不活跃可能 pause。
- 认证/同步 E2E 目前是手动；jsdom 覆盖不到真实邮箱和 Supabase。
- 原生 PDF 的 createPDF 分页仍需在 App 里实际看一眼。
- 两个线上 origin 的本地数据/登录 session 分开。
- `.wrangler-home` 的 OAuth token 仅本地；不要同步/提交。
- `adhdme.previous` 是本机旧账号备份键，目前没有 UI 恢复入口。

## 参考

- 手动验收：[docs/manual-verification.md](docs/manual-verification.md)
- v1.2 路线图：[docs/plan-v1.2.md](docs/plan-v1.2.md)
- Supabase SQL：[supabase/migrations/20261212000000_planner.sql](supabase/migrations/20261212000000_planner.sql)
