# Changelog

## 1.1.1 — 2026-12-12

- 登录页重做：品牌字标、纵向表单、等宽登录/注册按钮，修复按钮溢出和文字换行
- 修复 iPhone 模拟下登录层重复绘制（fixed + overflow 滚动层）
- 设置里的纸纹上传去掉原生 Choose File，改成统一按钮
- 登录页截图；设置页截图更新

## 1.1.0 — 2026-12-12

- 账号：Supabase Auth 邮箱 + 密码注册/登录、邮件确认、退出登录
- 数据：`public.planner`（user_id / data jsonb / updated_at），RLS 按用户隔离
- 云同步：本地优先；登录后拉取/上传；离线保存、联网补传；整份 JSON 后写覆盖
- 设置里显示账号、同步状态，可登录/退出/离线使用
- 部署：Cloudflare Pages <https://adhd-me.pages.dev/>；Mac App 打包包含登录资源
- 新增 `config.js`（公开 anon key）、`vendor/supabase.js`、`supabase/migrations/`
- 66 项 jsdom + Chrome smoke 通过

## 1.0.3 — 2026-12-12

- 递归待办：当天删除后不再在下次打开时自动回来（按天记录跳过）
- 纸纹：限制 1.5 MB，超限提示；保存失败时回滚，不再显示未保存的纹理
- 原生 PDF：套用 print-mode 打印布局，并按完整内容高度导出
- 版本：新增 `scripts/bump-version.sh` 同步 index / SW，CI 增加 `--check`
- PWA：manifest 补 `id`/`lang`，新增独立 maskable 图标；SW 缓存清单同步
- 可访问性：文件选择支持键盘；侧边标签去掉 button 嵌套；手机操作按钮 22px
- 多显示器：按鼠标所在屏幕吸附；主窗口按保存位置所在屏幕恢复
- iOS：输入框 16px 避免聚焦放大；安全区/刘海适配
- 测试：62 项 jsdom；新增 Chrome 浏览器 smoke（打印 60 条 + 500px 布局）
- 文档：重拍手机截图，补侧边标签截图和 macOS 手动验收清单

## 1.0.1 — 2026-12-11

- 安全：导入/读取备份严格规范化（日期、数组、ID、模板、设置、纹理 data URL），修复导入 JSON 的存储型 XSS；坏数据不再把 App 卡死
- macOS：补上文件选择面板（导入/合并/纹理）与原生保存面板（JSON/MD/PDF），导出不再假装成功
- 打印 / PDF：重写打印样式，长列表可分页，隐藏勾选框和操作按钮；移动端规则限定 screen
- 侧边标签：置顶按钮热区按实际按钮计算；修复 mini → 标签 → 展开后残留迷你布局
- 撤销：只恢复被删的那一项，不再覆盖之后对其他条目的编辑
- PWA：导航网络优先、只清理 adhdme-* 缓存、字体 URL 与缓存清单一致
- 帮助/设置：模板按钮文案改为「当前页」，toast 撤销按钮对比度修复
- 测试：56 项（新增导入 XSS、坏数据、撤销保留编辑）

## 1.0.0 — 2026-12-10

- 一页一天的五区计划：Time / Goals / Motivation / To-Do / Happiness
- 单条与批量迁移、快速记一笔、多套每日模板、每日固定待办
- 中英文切换、侧栏快捷切换、存档搜索、删除撤销
- 打印 / 导出 PDF、备份提醒、合并导入
- 六种纸张、正文字体与标题字体分离、内置开源毛笔字体
- 水彩 adhd-me 图标、逐字浮现启动动画
- PWA（manifest + 离线 service worker）
- macOS 桌面版：标准窗口、迷你模式、单实例、固定端口、PDF 导出
- 49 项 jsdom 测试 + GitHub Actions
- MIT License

## 0.1.0 — 2026-12-09

- 初版：每日计划页面、纸张与字体、本地存储、导出导入、macOS 外壳
