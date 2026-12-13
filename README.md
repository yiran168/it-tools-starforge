# IT Tools · 星轨工坊

这是基于 [CorentinTh/it-tools](https://github.com/CorentinTh/it-tools) 的改版。支持两种 **Cloudflare Workers** 部署方式：将完整源码放进自己的 GitHub 仓库以便自动更新，或直接将预编译 ZIP 上传到 Cloudflare Drop。两种方式都不需要 Pages。

[自定义公开链接](./DEPLOY-WORKERS.md#自定义-github赞助和-x-链接)：GitHub 直连的 Worker 可在运行时设置 `GITHUB_REPO_URL`、`SPONSOR_URL` 和 `X_URL`。只填对访客公开的网址，不要填密钥。静态直传包不读取运行时变量。

[Nova 新功能](./NOVA-CHANGES.md) · [验收结果](./VERIFICATION.md)

**[GitHub 自动部署 / Cloudflare Drop 直传](./DEPLOY-WORKERS.md)** · Worker 名称 `it-tools-starforge` · 构建 `pnpm run build:worker` · 部署 `pnpm exec wrangler deploy`

星轨工坊沿用原项目的工具，并新增 CSV 转 JSON、JSON 转 TypeScript 和颜色对比度检查。可在首页搜索、收藏并查看最近使用的工具。 逐个工具的改动见[功能增强清单](./TOOL-ENHANCEMENTS.md)，测试结果与范围见[版本验收](./VERIFICATION.md)。

**Deploy Starforge to Cloudflare Workers:** For a manual deployment without GitHub, upload the compiled assets ZIP (not the source archive) to [Cloudflare Drop](https://www.cloudflare.com/drop/). For continuous deployment, push the extracted source tree, not the ZIP, to your own GitHub repository. Connect it in Workers Builds, keep the project root at the directory containing `wrangler.jsonc`, and use the Worker name, build and deploy commands above. The tools run in the browser. The GitHub deployment also serves optional public links via a Worker; the static ZIP does not read runtime variables. No GitHub Actions deployment secret or Pages project is required. See the [deployment guide](./DEPLOY-WORKERS.md) for verification and rollback.

下方为上游项目的说明、贡献与许可证信息；上游演示站和 Docker 镜像不包含此改版。

<picture>
    <source srcset="./.github/logo-dark.png" media="(prefers-color-scheme: light)">
    <source srcset="./.github/logo-white.png" media="(prefers-color-scheme: dark)">
    <img src="./.github/logo-dark.png" alt="logo">
</picture>

<p align="center">
A collection of utilities for developers and IT professionals. <a href="https://it-tools.tech">Try the upstream project</a>.
</p>

## Upstream features and roadmap

Check the [upstream issue tracker](https://github.com/CorentinTh/it-tools/issues) for planned features.

Have an idea for an upstream tool? Submit a [feature request](https://github.com/CorentinTh/it-tools/issues/new/choose)!

## Self-hosting the upstream project

These images and community packages do not include the Starforge changes.

**Docker Hub:**

```sh
docker run -d --name it-tools --restart unless-stopped -p 8080:80 corentinth/it-tools:latest
```

**GitHub Container Registry:**

```sh
docker run -d --name it-tools --restart unless-stopped -p 8080:80 ghcr.io/corentinth/it-tools:latest
```

**Other solutions:**

- [Cloudron](https://www.cloudron.io/store/tech.ittools.cloudron.html)
- [Tipi](https://www.runtipi.io/docs/apps-available)
- [Unraid](https://unraid.net/community/apps?q=it-tools)

## Contribute

### Editor setup

For VS Code, use [Vue – Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar), [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) and, optionally, [i18n Ally](https://marketplace.visualstudio.com/items?itemName=lokalise.i18n-ally). The project uses `vue-tsc` to check TypeScript in Vue components.

### Project setup

Use Node.js 24 and pnpm 9.11.0 as specified in `.nvmrc` and `package.json`. With Corepack available, run:

```sh
corepack enable
pnpm install --frozen-lockfile
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```

### Create a new tool

Generate the starter files for a new tool:

```sh
pnpm run script:create:tool my-tool-name
```

The script creates a directory under `src/tools` and adds an import to `src/tools/index.ts`. Add the tool to the appropriate category, then implement and test it.

## Contributors

Thanks to everyone who has contributed to IT Tools.

[![contributors](https://contrib.rocks/image?repo=corentinth/it-tools&refresh=1)](https://github.com/corentinth/it-tools/graphs/contributors)

## Credits

Coded with ❤️ by [Corentin Thomasset](https://corentin.tech?utm_source=it-tools&utm_medium=readme).

This edition targets [Cloudflare Workers Builds with GitHub](./DEPLOY-WORKERS.md).

The contributor graph is generated using [contrib.rocks](https://contrib.rocks/preview?repo=corentinth/it-tools).

<a href="https://www.producthunt.com/posts/it-tools?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-it&#0045;tools" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=345793&theme=light" alt="IT&#0032;Tools - Collection&#0032;of&#0032;handy&#0032;online&#0032;tools&#0032;for&#0032;devs&#0044;&#0032;with&#0032;great&#0032;UX | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>
<a href="https://www.producthunt.com/posts/it-tools?utm_source=badge-top-post-badge&utm_medium=badge&utm_souce=badge-it&#0045;tools" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=345793&theme=light&period=daily" alt="IT&#0032;Tools - Collection&#0032;of&#0032;handy&#0032;online&#0032;tools&#0032;for&#0032;devs&#0044;&#0032;with&#0032;great&#0032;UX | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>

## License

This project is licensed under the [GNU GPLv3](LICENSE).
