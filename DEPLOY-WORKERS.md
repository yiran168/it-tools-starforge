# 两种部署方式：Cloudflare Drop 或 GitHub 直连 Workers

## 方式 A：手机或电脑直接上传 ZIP

1. 选文件名带 **Cloudflare-Drop** 的部署包，不要用源码 ZIP。打开 [Cloudflare Drop](https://www.cloudflare.com/drop/)，选择 ZIP 上传。**不用解压、不用 GitHub、也不用运行命令。**
2. 打开生成的 `workers.dev` 网址查看网站。上传会创建新的公开预览，不会替换已有站点；请不要上传含有个人信息、凭据或未公开材料的文件。
3. **在上传后 60 分钟内点 Claim 并登录 Cloudflare**，把这个部署认领到自己的账户。否则预览会失效。不要把认领链接发给他人。
4. 先直接访问 `/json-prettify`，再刷新验证；用旧链接 `/json-viewer` 检查是否还能进入同一个工具。通过后再考虑切换域名。后续若需每次推送自动更新，请改用下方的 GitHub 方案。

这个 ZIP 打开后，顶层直接是 `index.html`、`assets/` 和图标，不含外层项目目录。每个工具、旧入口和关于页都有对应的 HTML 入口，因此从收藏或分享链接进入时，即使未额外配置 SPA 回退也可以打开。所有入口仍加载同一套应用资源。ZIP 只适用于网站根路径，不适合上传到某个子目录，也不适合直接双击本地 HTML 运行。

参考：[Cloudflare Drop 和认领规则](https://developers.cloudflare.com/changelog/post/2026-07-08-cloudflare-drag-and-drop/) · [Workers 默认 HTML 路由](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/)

## 方式 B：从 GitHub 直接部署到 Cloudflare Workers

方式 B 使用 **Workers Static Assets + Workers Builds**，不是 Pages，也不依赖 GitHub Actions 部署。工具在浏览器里运行。Wrangler 一起发布 `dist/` 静态资源和提供公开链接的 Worker 脚本，不需要数据库或第三方 API 密钥。连接仓库和发布仍需登录 Cloudflare 并授权 GitHub。

## 一次性连接

1. 解压**源码包**，将整个项目放进自己的 GitHub 仓库（建议分支 `main`）。仓库根目录应直接看到 `package.json`、`pnpm-lock.yaml`、`wrangler.jsonc`、`.nvmrc`、`src/`、`worker/` 和 `public/`。不要只上传 ZIP、`dist/` 或包裹这些文件的外层目录。若保留额外目录，请将其设为 Cloudflare 根目录。
2. 打开 [Cloudflare 控制台](https://dash.cloudflare.com/) → **Workers & Pages** → **Create application** → **Import a repository / Connect to Git**，选择 **GitHub** 并只授权自己的目标仓库。创建的是 **Worker**，不要切到 Pages。已有 Worker 可在 **Settings → Build** 连接仓库。
3. 按下表核对设置，尤其注意将自动识别的构建命令改为 `pnpm run build:worker`，再点击部署。首次发布成功后，推送到生产分支会自动部署。其他分支是否生成预览可在 **Settings → Build** 自行选择。

| Cloudflare 设置 | 值 |
| --- | --- |
| Worker 名称 | `it-tools-starforge`（必须和 `wrangler.jsonc` 的 `name` 相同；占用时同时修改两处） |
| 生产分支 | `main`，或实际存放这份源码的分支 |
| 根目录 | 仓库顶层，保留默认值（`/`） |
| 构建命令 | `pnpm run build:worker` |
| 部署命令 | `pnpm exec wrangler deploy` |
| 依赖安装 | 保留自动安装；不要设置 `SKIP_DEPENDENCY_INSTALL` |
| 版本 | `.nvmrc` 选择 Node.js 24，`packageManager` 选择 pnpm 9.11.0；无需手填 |
| 环境变量 | 无必填项；移除遗留的 `BASE_URL` 子路径设置，保留网站根路径 `/` |

Cloudflare 管理仓库授权及部署令牌。不要把 Cloudflare 令牌、GitHub 令牌或 `.dev.vars` 提交进仓库。不要将秘密放在 `public/` 文件夹或 `VITE_*` 构建变量中，它们可能被浏览器直接读取。Worker 名称以配置文件为准，不要把 `.workers.dev` 后缀写进去。没有 Pages 的“输出目录”设置；静态目录已由 `wrangler.jsonc` 指向 `./dist`。仓库连接、生产分支和构建命令保存在 [Workers Builds 设置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)，不在 `wrangler.jsonc` 里。不要再在 Wrangler 配置中添加 `build.command`，否则部署时可能再次构建。

## 自定义 GitHub、赞助和 X 链接

**仅方式 B 支持运行时配置，三项都可选。** 不填写也能使用全部工具。方式 A 的直传 ZIP 只有静态文件，即使认领了部署，也不能靠添加运行时变量来改这些链接。

1. 在 Cloudflare 控制台打开 **Workers & Pages → 你的 Worker → Settings → Variables and Secrets → Add**。不要填到 **Settings → Build → Build variables and secrets**，后者只供构建、部署命令使用。
2. 类型选 **Text**，按需填写下表中的变量。变量名区分大小写，不加 `VITE_` 前缀。值填完整的公开 HTTPS 网址，不要加引号。
3. 点 **Deploy** 应用变更。用隐私窗口打开刚部署的网站，检查首页底部和导航中的链接。后续自动部署会按 `wrangler.jsonc` 的 `"keep_vars": true` 保留在控制台填写的变量。

| 变量名 | 填写规则 |
| --- | --- |
| `GITHUB_REPO_URL` | 公开仓库地址，格式为 `https://github.com/OWNER/REPO`。不要附加分支路径、查询参数或锚点。 |
| `SPONSOR_URL` | 自己的公开赞助页，可使用任意符合格式的 HTTPS 域名。 |
| `X_URL` | 个人主页，如 `https://x.com/USERNAME`。也接受 `twitter.com` 主页，显示时统一使用 `x.com`。不要填帖子链接、查询参数或锚点。 |

把示例中的大写占位词换成自己的账号和仓库名。Worker 只读取上述三项，逐项校验后返回可用的公开链接。**这些内容访客都能看到**，不要填写密码、访问令牌、临时签名链接等凭据。带登录信息或非默认端口的网址不会被采用。没有可用链接就隐藏对应入口，不影响其他工具。

**仅供自行构建时使用：** 如果希望静态包也显示 GitHub 入口，可在构建前把 `VITE_GITHUB_REPO_URL` 设为已核实的公开仓库地址，再重新构建和打包。这个值会写入浏览器代码，不是秘密。本仓库的默认链接是 https://github.com/yiran168/it-tools-starforge；在自己的派生版本中可以覆盖。若同时有有效的运行时 `GITHUB_REPO_URL`，优先使用运行时地址。正常使用方式 B 不需要设置这个构建变量。

参考：[Worker 运行时变量](https://developers.cloudflare.com/workers/configuration/environment-variables/#add-environment-variables-via-the-dashboard) · [构建变量与运行时变量](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [保留控制台变量](https://developers.cloudflare.com/workers/wrangler/configuration/#source-of-truth)

## 如何把解压后的源码推到 GitHub

先在 [GitHub 新建一个空仓库](https://github.com/new)，不要勾选初始化 README、许可证或 .gitignore。用电脑打开解压后包含 `wrangler.jsonc` 的目录；可用 GitHub Desktop 将这个本地文件夹建成仓库、提交并发布，或在该目录的终端运行以下命令。把 `YOUR_ACCOUNT` 和 `YOUR_REPO` 替换成你的 GitHub 用户名和空仓库名：

```sh
git init -b main
git add .
git status --short
git commit -m "Import IT Tools Starforge for Workers"
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPO.git
git push -u origin main
```

这些命令只适用于**刚解压且不带 Git 历史的源码**及一个**全新的空仓库**。提交前检查没有密钥、访问令牌或本地环境文件；GitHub 登录按官方提示完成。已有仓库请在独立分支合并检查，不要强制推送。若使用 GitHub Desktop 的 **Publish repository** 自动新建远端，则无需提前在网页创建空仓库。项目包含大量小文件，不建议使用 GitHub 网页逐个上传。

GitHub 上的 CI 和端到端测试是独立的质量检查，可能消耗 GitHub Actions 运行分钟数。它们不负责发布，也不会自动阻止 Workers Builds 部署。启用 GitHub Actions 不是部署前提。

## 发布验收与回滚

- 打开控制台返回的真实 Worker URL。进入 JSON 格式化工具（`/json-prettify`）并输入 `{"hello":"星轨"}`，确认能格式化和复制。复制当前工具地址到新标签页并刷新，确认深层链接未返回 404。使用隐私窗口复测，排除旧 Service Worker 缓存。
- 如果还在使用原 Pages 自定义域名，先验证新的 Worker URL。**连接仓库不会迁移 DNS，也不会自动停止旧 Pages 构建。** 确认新版本可用后再安排自定义域名切换，避免两边争用同一个主机名。保留旧部署直至完成验收。
- 收藏存在当前浏览器中。同一浏览器仍访问原来的 HTTPS 主机名时，旧收藏可保留并转换为工具路径；改用 `workers.dev` 或其他地址时，新地址不会读取旧地址的收藏。
- 已打开的工具页不会因为发布而自动刷新。若同一站点还有旧标签页或已安装的应用窗口，新离线缓存会等待它们关闭；请先保存输入，再关闭该站点所有窗口并重新打开。如需立即验收新版本，可使用隐私窗口。
- 新列车长图标使用独立的文件地址，不改变安装应用的首页地址。已经安装的 Chrome 应用若提示确认图标更新，选择接受后才会换成新图标。
- 需要回滚时，可在 Worker 的 Deployments 中选择先前版本回滚，同时在 GitHub 回退有问题的提交，避免下次推送再次发布错误版本。没有域名需求时，直接使用控制台提供的 Worker 地址即可。

## 本地检查（可选，无须登录 Cloudflare）

使用 Node.js 24 与 pnpm 9.11.0，在源码根目录运行。若只有 Corepack，请先运行 `corepack enable`。

```sh
pnpm install --frozen-lockfile
pnpm run build:worker
pnpm exec wrangler deploy --dry-run
pnpm exec wrangler dev --local --ip 127.0.0.1 --port 8787
```

保持本地预览进程运行。在另一个终端进入同一源码目录，运行 `node scripts/check-worker-http.mjs`，检查深层链接、资源类型和缓存响应头。改用其他端口时，在命令末尾加上端口号。该检查只连接本机。

在本地显示的地址访问首页、工具页和刷新后的同一工具页。`build:worker` 生成静态资源并检查入口、资源引用、SPA 回退与上传限制；`pnpm run build` 保留上游的额外 Vue 类型检查。如果 Workers 构建失败，先检查项目名、根目录和 Node 版本；不要使用 `wrangler pages deploy`，也不要重复运行两次构建。

构建脚本自动限制 Node.js 的老生代堆内存为 2560 MiB，并将 esbuild 的 Go 并行度设为 2，无需额外环境变量。PWA 预缓存单文件上限为 2 MiB；体积较大的可选工具资源（如 MAC 厂商数据库、文本对比编辑器）不保证可离线使用。若构建日志仅提示这些资源未预缓存，并不表示上传失败。 ASCII 字体工具内置默认的 Standard 字体；首次选择其他字体时需要连接字体 CDN。

Workers 的 SPA 回退可能为不存在的文件返回 HTML 和状态码 200，不能只看状态码判断加载是否正常。此项目保留默认的缓存再验证策略，并禁止浏览器猜测资源类型，避免把回退页面当成可长期缓存的脚本。若发布后旧页面加载失败，先确认浏览器获取的是新入口，再用隐私窗口复测。

参考：[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) · [从 Pages 迁移](https://developers.cloudflare.com/pages/migrate-to-workers/) · [SPA 路由](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) · [构建环境版本](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)

## 从源码重新生成两个 ZIP（维护者可选）

使用已有的直传包或 Cloudflare 自动构建时，不需要这一步。自行打包需要 Python 3.9 或更高版本，脚本只用 Python 标准库和项目已有依赖。Windows 如使用 Python Launcher，可把 `python3` 换成 `py -3`。

```sh
pnpm install --frozen-lockfile
pnpm run build:worker
python3 scripts/package-release.py drop --output ../IT-Tools-Cloudflare-Drop.zip
```

请在每次修改源码后重新构建，避免打包旧产物。脚本根据工具注册表和路由声明生成直达入口，检查静态资源、注册表、路径、大小、ZIP 内每个文件的内容和权限，并打印 SHA-256。保守的本地打包阈值为 ZIP 和单个文件均小于 25 MB、解压后小于 100 MB、文件少于 2,000 个；这不是 Workers 套餐上限。脚本只生成 ZIP，不会登录或发布网站。

在**已提交、工作区干净的 Git 仓库**中，可以另行导出带有完整开发文件和测试的源码包。该命令不会归档 Git 历史、未跟踪的本地文件或构建目录；已解压的源码包无需再次运行它。两个打包命令默认均不覆盖已有文件，需要替换时可加 `--force`。保留相应版本的源码和许可证，发布修改版时也请向使用者提供对应源码。

```sh
python3 scripts/test-package-release.py
python3 scripts/package-release.py source --output ../IT-Tools-Source.zip
```
