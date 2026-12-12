# TODO / 已知问题

最后更新：2026-12-12（v1.1.0，Supabase 登录 + 云同步已上线）

## 已完成

- Supabase Auth：邮箱 + 密码注册/登录、邮件确认、退出登录
- `public.planner` 表、RLS（`auth.jwt()->>'sub'`）、更新时间触发器
- 登录后云同步；本地优先、离线可用；整份 JSON 后写覆盖
- 设置里的账号状态；登录/注册/离线入口
- Cloudflare Pages：<https://adhd-me.pages.dev/>（v49）
- GitHub Pages 同步更新；Supabase 回调已放行两个 Pages / 本地端口

## 需要你操作

- [ ] Cloudflare DNS 加一条 CNAME：`plan` → `adhd-me.pages.dev`（Proxied），或在 Pages → Custom domains 里点添加
- [ ] 用真实邮箱在 Pages 上注册，点确认邮件，再登录；确认能同步
- [ ] iPhone 添加到主屏 + 登录 + 改一条，Mac/另一设备登录看是否同步
- [ ] 设置 → 退出登录，确认本机数据还在、重新登录能同步
- [ ] 全部完成后 revoke 那个 `adhd-me-setup` Supabase access token

## 仍待处理

- 多设备同时修改是整份 JSON 后写覆盖，没有逐条合并。
- 忘记密码没有 UI；暂时在 Supabase 后台重置。
- 自定义域名 `plan.ejuerz.com` 还没生效（等 CNAME）。
- 浏览器 smoke 需要本机 Chrome；CI 只跑 jsdom + 版本检查。
- 原生 PDF 的 createPDF 分页仍需在 App 里实际看一眼。
- 纸纹上限 1.5 MB；大量笔记仍可能写满 localStorage。
- 剩余 review 小项：manifest 细节、文件输入可访问性、手机小按钮、README 手机截图等。

## 参考

- 手动验收：[docs/manual-verification.md](docs/manual-verification.md)
- Supabase SQL：[supabase/migrations/20261212000000_planner.sql](supabase/migrations/20261212000000_planner.sql)
