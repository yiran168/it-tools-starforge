<script setup lang="ts">
import type { EmojiInfo } from './emoji.types';
import { useCopy } from '@/composable/copy';

const props = (defineProps<{ emojiInfo: EmojiInfo }>());
const { emojiInfo } = toRefs(props);

const { copy } = useCopy();
</script>

<template>
  <c-card flex items-center gap-3 important:py-8px important:pl-10px important:pr-5px>
    <button type="button" :aria-label="`Copy ${emojiInfo.title}`" text-30px @click="copy(emojiInfo.emoji, { notificationMessage: `Emoji ${emojiInfo.emoji} copied to the clipboard` })">
      {{ emojiInfo.emoji }}
    </button>

    <div min-w-0 flex-1>
      <div truncate font-bold>
        {{ emojiInfo.title }}
      </div>

      <div flex flex-wrap gap-x-2 text-xs font-mono op-70>
        <button type="button" :title="emojiInfo.codePoints" truncate transition hover:text-primary @click="copy(emojiInfo.codePoints, { notificationMessage: `Code points '${emojiInfo.codePoints}' copied to the clipboard` })">
          {{ emojiInfo.codePoints }}
        </button>
        <button type="button" :title="emojiInfo.unicode" truncate transition hover:text-primary @click="copy(emojiInfo.unicode, { notificationMessage: `Unicode '${emojiInfo.unicode}' copied to the clipboard` })">
          {{ emojiInfo.unicode }}
        </button>
      </div>
    </div>
  </c-card>
</template>

<style scoped>
button {
  background: none;
  color: inherit;
  font-family: inherit;
  border: 0;
  padding: 0;
  cursor: pointer;
  text-align: start;
  max-width: 100%;
}
</style>
