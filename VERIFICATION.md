# 星轨工坊 Nova：交付与验收

此文件随**源码包**提供。直接上传请使用同版本文件名带 `Cloudflare-Drop` 的 ZIP。部署方法详见 [Cloudflare 指南](./DEPLOY-WORKERS.md)。

| 验收项 | 检查范围 |
| --- | --- |
| 工具与旧链接 | 保留上版 89 个工具路由及 7 条旧地址的跳转目标。原有功能见 [逐项清单](./TOOL-ENHANCEMENTS.md)，Nova 改动见 [版本说明](./NOVA-CHANGES.md)。 |
| 工具回归 | 应用和测试分别做 Vue 类型检查；单元测试和 Chromium 端到端覆盖关键操作，包括复制、下载、输入错误恢复、收藏迁移、无损数字、文件处理和中文输入法。 |
| 界面与窄屏 | 检查手机窄屏、桌面、浅色与深色界面；插画与输入、输出分离。覆盖键盘焦点、可暂停装饰动效、系统减少动态效果和工具专注开关。自动化检查不等于完整的无障碍认证。 |
| 两个部署包 | 从干净源码冻结依赖并构建。验证 Wrangler 模拟部署、静态资源和 Cloudflare Drop 解包后不依赖 SPA 回退的直达入口。 |
| 安装与离线 | 验证清单图标、同源路径和重点工具的离线访问。不把大型可选厂商数据库或编辑器作为所有工具首屏加载的前置条件。 |

开发环境可用下列命令复查。使用包内锁定的 pnpm 9.11.0 和 Node.js 24；端到端测试还需要本机 Chromium 或 Playwright 下载的 Chromium。以下步骤不会发布网站。

```sh
pnpm install --frozen-lockfile
pnpm exec vue-tsc --noEmit -p tsconfig.app.json --composite false
pnpm run typecheck
pnpm run test:unit --run
pnpm run build:worker
pnpm exec playwright install chromium
pnpm exec playwright test --project chromium
python3 scripts/test-package-release.py
pnpm exec wrangler deploy --dry-run
```

**验收边界：** 测试在本地执行，没有连接你的 GitHub 或 Cloudflare 账户、部署到全球网络、修改 Pages 项目或切换域名。Chromium 截图和测试不代表已在 Safari、Firefox 或实体摄像头上验证。新 `workers.dev` 地址与旧站不同源，不会跨域读取收藏或本地数据。首次访问需要联网，部分大型资源或可选字体不保证离线可用。
