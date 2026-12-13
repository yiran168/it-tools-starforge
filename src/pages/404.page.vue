<script setup lang="ts">
import { useHead } from '@vueuse/head';

const { t } = useI18n();
useHead(computed(() => ({ title: `${t('404.notFound')} - IT Tools` })));
</script>

<template>
  <div mt-20 flex flex-col items-center text-center>
    <span text-90px lh-1 op-50 aria-hidden="true">
      <icon-mdi:kettle-steam-outline />
    </span>

    <h1 m-0 mt-3>
      {{ $t('404.notFound') }}
    </h1>
    <p mb-0 mt-4>
      {{ $t('404.sorry') }}
    </p>
    <p mb-8 mt-1>
      {{ $t('404.maybe') }}
    </p>

    <c-button to="/">
      {{ $t('404.backHome') }}
    </c-button>
  </div>
</template>
