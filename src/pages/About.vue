<script setup lang="ts">
import { useHead } from '@vueuse/head';
import { useSiteLinks } from '@/use-site-links';

const { t, locale } = useI18n();
const chinese = computed(() => locale.value.startsWith('zh'));
const siteLinks = useSiteLinks();
useHead(computed(() => ({ title: `${t('home.nav.aboutLabel')} - IT Tools` })));
</script>

<template>
  <article class="sf-about">
    <h1>{{ t('home.nav.aboutLabel') }} IT Tools</h1>
    <p>{{ t('home.subtitle') }}</p>
    <p v-if="chinese">
      星轨工坊是 IT Tools 的改版，采用 GPL-3.0 许可证。原项目由 Corentin Thomasset 创建。网站配置和离线更新不会要求你向服务器提交工具里输入的内容。
    </p>
    <p v-else>
      Starforge is an edition of IT Tools, originally created by Corentin Thomasset and licensed under GPL-3.0. Site configuration and offline updates do not send your tool inputs to the server.
    </p>
    <ul v-if="siteLinks.github || siteLinks.sponsor || siteLinks.x" class="sf-about-links">
      <li v-if="siteLinks.github">
        <a :href="siteLinks.github" target="_blank" rel="noopener noreferrer">{{ t('home.nav.githubRepository') }}</a>
      </li>
      <li v-if="siteLinks.sponsor">
        <a :href="siteLinks.sponsor" target="_blank" rel="noopener noreferrer">{{ t('home.support') }}</a>
      </li>
      <li v-if="siteLinks.x">
        <a :href="siteLinks.x" target="_blank" rel="noopener noreferrer">X</a>
      </li>
    </ul>
    <section aria-labelledby="deployment-links">
      <h2 id="deployment-links">
        {{ chinese ? '部署者说明：自定义网站链接' : 'For site owners: customize links' }}
      </h2>
      <p v-if="chinese">
        在 Cloudflare 控制台进入 <strong>Workers &amp; Pages → 你的 Worker → Settings → Variables and Secrets</strong>。添加下列变量，类型选 <strong>Text（文本）</strong>，保存并部署。
      </p>
      <p v-else>
        In Cloudflare, open <strong>Workers &amp; Pages → your Worker → Settings → Variables and Secrets</strong>. Add the variables below as <strong>Text</strong>, then save and deploy.
      </p>
      <dl>
        <dt><code>GITHUB_REPO_URL</code></dt>
        <dd>{{ chinese ? '当前站点的 GitHub 仓库，如 https://github.com/your-account/it-tools-starforge' : 'This site’s repository, e.g. https://github.com/your-account/it-tools-starforge' }}</dd>
        <dt><code>SPONSOR_URL</code></dt>
        <dd>{{ chinese ? '公开的 HTTPS 赞助页链接' : 'Public HTTPS sponsorship page' }}</dd>
        <dt><code>X_URL</code></dt>
        <dd>{{ chinese ? '公开的 X 个人主页，如 https://x.com/your_handle' : 'Public X profile, e.g. https://x.com/your_handle' }}</dd>
      </dl>
      <p v-if="chinese">
        赞助和 X 留空或填错时不显示。链接会公开给访客，不要填密码、令牌或 API 密钥。此设置需要通过 GitHub 部署的 Worker；纯静态 Cloudflare Drop ZIP 不读取这些变量。完整部署步骤见仓库里的 <code>DEPLOY-WORKERS.md</code>。
      </p>
      <p v-else>
        Missing or invalid sponsorship and X links are hidden. Visitors can read these URLs, so never include passwords, tokens, or API keys. This setting requires the Worker built from GitHub; the static Cloudflare Drop ZIP cannot read the variables. See <code>DEPLOY-WORKERS.md</code> in the source for the full guide.
      </p>
    </section>
  </article>
</template>

<style scoped>
.sf-about {
  width: min(100%, 760px);
  margin: 0 auto;
  padding: clamp(16px, 4vw, 40px);
  color: var(--sf-text);
  line-height: 1.75;
  overflow-wrap: anywhere;
}
.sf-about h1 { font-size: clamp(1.5rem, 5vw, 2rem); line-height: 1.25; }
.sf-about h2 { font-size: 1.25rem; }
.sf-about section { margin-top: 2rem; }
.sf-about-links { display: flex; flex-wrap: wrap; gap: 1rem; list-style: none; padding: 0; }
.sf-about-links a { color: inherit; text-decoration: underline; }
.sf-about dt { font-weight: 700; }
.sf-about dd { margin: 0 0 .65rem; }
</style>
