# v1.2.0 修复路线图

```mermaid
flowchart TD
  A[P0 账号切换隔离<br/>不把旧账号数据带到新账号] --> B[离线偏好持久化]
  B --> C[登录门禁 / 检查态]
  C --> D[云端/本机冲突弹层]
  D --> E[同步失败重试]
  E --> F[忘记密码 / 重发确认 / 新密码]
  F --> G[密码显示 + CSP]
  G --> H[账号切换 / 离线 / 门禁测试]
  H --> I[文档 + v1.2.0 发布]
  subgraph YOU[需要你授权或操作]
    Y1[plan CNAME → adhd-me.pages.dev]
    Y2[撤销 Supabase access token]
    Y3[Cloudflare 2FA / 腾讯云加固]
    Y4[真实邮箱 / iPhone / Mac 验收]
    Y5[Pages 自动部署 secret]
  end
  I --> YOU
```

## 可自动完成的代码项

- [x] 账号切换：切换前把旧本机数据备份，持久化清空，成功同步后才改 owner
- [x] 离线偏好：`adhdme.offline` 持久化，设置里可重新登录
- [x] 登录门禁：首屏先显示检查态，session 确认后再放行
- [x] 冲突选择：应用内弹层替换原生 `confirm`
- [x] 同步重试：错误/待同步时显示重试按钮和状态
- [x] 忘记密码：发恢复邮件 → 应用内设置新密码
- [x] 重发确认邮件
- [x] 密码显示切换
- [x] CSP：限制脚本/连接/字体来源
- [x] 测试与文档
- [x] v1.2.0 部署与 release

## 需要你操作

- [ ] Cloudflare DNS：`plan` CNAME → `adhd-me.pages.dev`（Proxied）
- [ ] 域名生效后告诉我，我切 Supabase Site URL
- [ ] Supabase 后台 revoke `adhd-me-setup` token
- [ ] Cloudflare 开启 2FA
- [ ] 腾讯云：换密码 / SSH key / fail2ban / ufw
- [ ] 真实邮箱注册确认；iPhone 主屏 + Mac App 登录同步
- [ ] 若要自动部署，给 GitHub Actions 加 `CLOUDFLARE_API_TOKEN` secret
- [ ] 决定 GitHub Pages 是否停用（现在和 Pages 两个 origin）
