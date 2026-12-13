<script setup lang="ts">
import { generateLoremIpsum } from './lorem-ipsum-generator.service';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const paragraphs = ref(1);
const sentences = ref([3, 8]);
const words = ref([8, 15]);
const startWithLoremIpsum = ref(true);
const asHTML = ref(false);
const loremIpsumText = ref('');
function refresh() {
  loremIpsumText.value = generateLoremIpsum({
    paragraphCount: paragraphs.value,
    asHTML: asHTML.value,
    sentencePerParagraph: sentences.value,
    wordCount: words.value,
    startWithLoremIpsum: startWithLoremIpsum.value,
  });
}
watchEffect(refresh);
const { copy } = useCopy({ source: loremIpsumText });
</script>

<template>
  <c-card>
    <n-form-item :label="`${zh ? '段落数' : 'Paragraphs'}: ${paragraphs}`" :show-feedback="false">
      <n-slider v-model:value="paragraphs" :step="1" :min="1" :max="20" />
    </n-form-item>
    <n-form-item :label="`${zh ? '每段句数' : 'Sentences per paragraph'}: ${sentences.join('–')}`" :show-feedback="false">
      <n-slider v-model:value="sentences" range :step="1" :min="1" :max="50" />
    </n-form-item>
    <n-form-item :label="`${zh ? '每句词数' : 'Words per sentence'}: ${words.join('–')}`" :show-feedback="false">
      <n-slider v-model:value="words" range :step="1" :min="1" :max="50" />
    </n-form-item>
    <div mt-4 flex flex-wrap gap-3>
      <n-checkbox v-model:checked="startWithLoremIpsum">
        {{ zh ? '以 Lorem ipsum 开头' : 'Start with Lorem ipsum' }}
      </n-checkbox>
      <n-checkbox v-model:checked="asHTML">
        {{ zh ? '生成 HTML' : 'Generate HTML' }}
      </n-checkbox>
    </div>
    <c-input-text :value="loremIpsumText" multiline raw-text :label="zh ? '生成结果' : 'Generated text'" readonly mt-5 rows="5" test-id="lorem-output" />
    <div mt-5 flex justify-center gap-3>
      <c-button @click="copy()">
        {{ zh ? '复制' : 'Copy' }}
      </c-button>
      <c-button @click="refresh">
        {{ zh ? '重新生成' : 'Refresh' }}
      </c-button>
    </div>
  </c-card>
</template>
