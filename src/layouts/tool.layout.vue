<script lang="ts" setup>
import { useRoute } from 'vue-router';
import { useHead } from '@vueuse/head';
import type { HeadObject } from '@vueuse/head';
import { toolPath } from './tool-path';
import BaseLayout from './base.layout.vue';
import StarforgeAccent from '@/components/StarforgeAccent.vue';
import FavoriteButton from '@/components/FavoriteButton.vue';
import ToolEmblem from '@/components/ToolEmblem.vue';
import { useToolStore } from '@/tools/tools.store';

const route = useRoute();
const shell = ref<InstanceType<typeof BaseLayout>>();
const store = useToolStore();
const { locale } = useI18n();
const current = computed(() => store.tools.find(tool => tool.path === toolPath(route)));
const toolTitle = computed(() => current.value?.name ?? String(route.meta.name));
const toolDescription = computed(() => current.value?.description ?? String(route.meta.description));
const related = computed(() => {
  const group = store.tools.filter(tool => tool.category === current.value?.category);
  const index = group.findIndex(tool => tool.path === current.value?.path);
  return [...group.slice(index + 1), ...group.slice(0, index)].slice(0, 3);
});

const head = computed<HeadObject>(() => ({
  title: `${toolTitle.value} - IT Tools`,
  meta: [
    { name: 'description', content: toolDescription.value },
    { name: 'keywords', content: ((route.meta.keywords ?? []) as string[]).join(',') },
  ],
}));
useHead(head);
</script>

<template>
  <BaseLayout ref="shell">
    <article class="sf-tool">
      <StarforgeAccent mode="tool" class="sf-tool-chapter" @open-search="shell?.openSearch($event)" />
      <header class="sf-intro">
        <div v-if="current" class="sf-tool-icon sf-anime-icon" aria-hidden="true">
          <ToolEmblem :tool="current" />
        </div>
        <div class="sf-title">
          <h1>{{ toolTitle }}</h1>
          <p>{{ toolDescription }}</p>
        </div>
        <div v-if="current" class="sf-favorite">
          <FavoriteButton :tool="current" />
        </div>
      </header>
      <div class="tool-content">
        <slot />
      </div>
      <nav v-if="related.length" class="sf-related" :aria-label="current?.category">
        <h2>{{ locale === 'zh' ? '同类工具' : locale === 'en' ? 'Related tools' : current?.category }}</h2>
        <div class="sf-related-links">
          <RouterLink v-for="tool in related" :key="tool.path" :to="tool.path">
            <n-icon aria-hidden="true" size="19" :component="tool.icon" />
            {{ tool.name }}
          </RouterLink>
        </div>
      </nav>
    </article>
  </BaseLayout>
</template>

<style scoped>
.sf-tool { padding-top: clamp(0px, .4vw, 8px); }
.sf-intro, .sf-related, .sf-tool-chapter {
  width: min(100%, 760px);
  margin-inline: auto;
}
.sf-tool-chapter { margin-bottom: 22px; box-shadow: var(--sf-shadow); }
.sf-intro {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  border-bottom: 1px dashed var(--sf-line);
  margin-bottom: 24px;
  padding-bottom: 20px;
}
.sf-tool-icon, .sf-favorite { display: grid; place-items: center; flex-shrink: 0; }
.sf-tool-icon { width: 52px; height: 52px; color: var(--sf-accent); }
.sf-title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.sf-title h1 { margin: 0; font-size: clamp(1.5rem, 2.3vw, 2rem); font-weight: 750; line-height: 1.25; letter-spacing: -.035em; }
.sf-title p { margin: 6px 0 0; font-size: 1rem; line-height: 1.6; color: var(--sf-muted); }
.sf-favorite { padding: 2px; border-radius: 13px; border: 1px solid var(--sf-line); background: var(--sf-panel); }
.tool-content { display: flex; justify-content: center; align-items: flex-start; flex-wrap: wrap; gap: 16px; }
.tool-content > :deep(*) { min-width: 0; flex: 0 1 760px; max-width: 100%; }
.sf-related { padding-top: 24px; margin-top: 42px; border-top: 1px solid var(--sf-line); }
.sf-related h2 { font-size: .97rem; font-weight: 700; margin: 0 0 12px; color: var(--sf-text); }
.sf-related-links { display: flex; gap: 10px; flex-wrap: wrap; }
.sf-related-links a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 8px 13px;
  font-size: .91rem;
  color: var(--sf-text);
  border-radius: 12px;
  border: 1px solid var(--sf-line);
  background: var(--sf-panel);
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: color .18s, border-color .18s, background-color .18s;
}
.sf-related-links a:hover { color: var(--sf-accent); background: var(--sf-soft); border-color: var(--sf-accent); }
.sf-related-links .n-icon { color: var(--sf-accent); flex-shrink: 0; }
@media (pointer: coarse) { .sf-related-links a { min-height: 44px; } }
@media (max-width: 540px) {
  .sf-intro { gap: 10px; padding-bottom: 18px; margin-bottom: 20px; }
  .sf-tool-icon { display: none; }
  .sf-title p { font-size: .95rem; }
}
</style>
