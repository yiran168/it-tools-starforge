<script setup lang="ts">
import { NDrawer } from 'naive-ui';
import { useRoute } from 'vue-router';
import { useStyleStore } from '@/stores/style.store';

const style = useStyleStore();
const route = useRoute();
const content = ref<HTMLElement>();
const { locale } = useI18n();
const skipLabels: Record<string, string> = {
  de: 'Zum Hauptinhalt',
  en: 'Skip to content',
  es: 'Saltar al contenido',
  fr: 'Aller au contenu',
  no: 'Gå til innhold',
  pt: 'Ir para o conteúdo',
  uk: 'До основного вмісту',
  vi: 'Chuyển đến nội dung',
  zh: '跳至主要内容',
};

function skipToContent() {
  content.value?.querySelector<HTMLElement>('#sf-main')?.focus({ preventScroll: true });
  content.value?.scrollTo({ top: 0 });
}

const onMobile = computed(() => style.isSmallScreen);
const drawerOpen = computed({
  get: () => onMobile.value && !style.isMenuCollapsed,
  set: (visible: boolean) => {
    if (onMobile.value) {
      style.isMenuCollapsed = !visible;
    }
  },
});

watch(() => route.path, () => {
  drawerOpen.value = false;
  nextTick(() => content.value?.scrollTo({ top: 0 }));
});
</script>

<template>
  <div class="sf-frame" :class="{ 'is-focused': style.toolFocus && route.meta.isTool }">
    <a class="sf-skip" href="#sf-main" @click.prevent="skipToContent">{{ skipLabels[locale] ?? skipLabels.en }}</a>
    <aside v-if="!onMobile && !style.isMenuCollapsed" id="sf-nav" class="sf-sidebar">
      <slot name="sider" />
    </aside>
    <NDrawer v-if="onMobile" v-model:show="drawerOpen" :aria-label="$t('home.categories.allTools')" placement="left" width="min(88vw, 320px)" :trap-focus="true">
      <aside id="sf-nav" class="sf-sidebar sf-mobile">
        <slot name="sider" />
      </aside>
    </NDrawer>
    <div ref="content" class="sf-workspace">
      <slot name="content" />
    </div>
  </div>
</template>

<style scoped>
.sf-skip {
  position: fixed;
  z-index: 10;
  top: 10px;
  left: 12px;
  padding: 10px 16px;
  color: var(--sf-accent);
  background: var(--sf-panel);
  border-radius: 8px;
  transform: translateY(-160%);
}
.sf-skip:focus { transform: none; }
.sf-frame {
  display: flex;
  height: 100vh;
  height: 100dvh;
  background: var(--sf-bg);
  color: var(--sf-text);
}
.sf-sidebar {
  width: clamp(242px, 20vw, 276px);
  flex-shrink: 0;
  overflow-y: auto;
  background: var(--sf-panel);
  border-inline-end: 1px solid var(--sf-line);
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--sf-line) transparent;
  scrollbar-gutter: stable;
}
.sf-mobile {
  width: 100%;
  height: 100%;
  border: 0;
}
.sf-workspace {
  min-width: 0;
  flex: 1;
  overflow: auto;
  scroll-padding-block-start: 80px;
  scrollbar-color: var(--sf-line) transparent;
}
</style>
