<script setup lang="ts">
const { availableLocales, locale } = useI18n();

const localesLong: Record<string, string> = {
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  no: 'Norsk',
  pt: 'Português',
  uk: 'Українська',
  zh: '中文',
  vi: 'Tiếng Việt',
};

const languageLabels: Record<string, string> = {
  de: 'Sprache',
  en: 'Language',
  es: 'Idioma',
  fr: 'Langue',
  no: 'Språk',
  pt: 'Idioma',
  uk: 'Мова',
  vi: 'Ngôn ngữ',
  zh: '语言',
};
</script>

<template>
  <select v-model="locale" class="sf-locale-select" :aria-label="languageLabels[locale] ?? languageLabels.en">
    <option v-for="code in availableLocales" :key="code" :value="code" :lang="code">
      {{ localesLong[code] ?? code }}
    </option>
  </select>
</template>

<style scoped>
.sf-locale-select {
  min-height: 40px;
  border: 1px solid var(--sf-line);
  border-radius: 11px;
  color: var(--sf-text);
  background: var(--sf-bg);
  padding: 0 10px;
  font: inherit;
  cursor: pointer;
}
.sf-locale-select:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 2px; }
@media (max-width: 960px) {
  .sf-locale-select { min-height: 44px; font-size: 1rem; }
}
</style>
