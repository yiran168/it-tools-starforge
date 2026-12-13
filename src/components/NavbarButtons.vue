<script setup lang="ts">
import { IconBrandGithub, IconMoon, IconSun } from '@tabler/icons-vue';
import { useStyleStore } from '@/stores/style.store';

import { useSiteLinks } from '@/use-site-links';

const siteLinks = useSiteLinks();
const style = useStyleStore();
</script>

<template>
  <button
    type="button"
    class="sf-icon-action sf-light-switch"
    :aria-label="$t('home.nav.mode')"
    :title="style.isDarkTheme ? $t('home.nav.lightMode') : $t('home.nav.darkMode')"
    :aria-pressed="style.isDarkTheme"
    @click="style.toggleDark()"
  >
    <IconSun v-if="style.isDarkTheme" class="sf-sun" width="22" height="22" />
    <IconMoon v-else class="sf-moon" width="21" height="21" />
  </button>
  <a
    v-if="!style.isSmallScreen && siteLinks.github"
    class="sf-icon-action"
    :href="siteLinks.github"
    target="_blank"
    rel="noopener noreferrer"
    :title="$t('home.nav.github')"
    :aria-label="$t('home.nav.githubRepository')"
  >
    <IconBrandGithub width="22" height="22" />
  </a>
</template>

<style scoped>
.sf-light-switch .sf-sun { color: var(--nova-gold); }
.sf-light-switch .sf-moon { color: var(--sf-text); }
@media (prefers-reduced-motion: no-preference) {
  .sf-light-switch:is(:focus,:hover) svg { animation: light-shift .3s ease-out; }
  @keyframes light-shift { from { transform: rotate(-35deg) scale(.74); } }
}
</style>
