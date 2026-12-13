<script setup lang="ts">
import { useEventListener } from '@vueuse/core';
import { describeKey } from './keycode-info.service';
import InputCopyable from '../../components/InputCopyable.vue';
import { useCopy } from '@/composable/copy';

const snapshot = shallowRef<ReturnType<typeof describeKey>>();
const { copy } = useCopy();

function inspect(event: KeyboardEvent) {
  snapshot.value = describeKey(event);
}

function clearField(event: Event) {
  if (event.target instanceof HTMLInputElement) {
    event.target.value = '';
  }
}

useEventListener(document, 'keydown', (event) => {
  // Never replace the result while typing in search or activating a control.
  if (event.target === document.body || event.target === document) {
    inspect(event);
  }
});

const fields = computed(() => {
  if (!snapshot.value) {
    return [];
  }
  const { details, locationName, modifiers, shortcut } = snapshot.value;
  return [
    { label: 'Shortcut', value: shortcut },
    { label: 'Key', value: details.key },
    { label: 'Code', value: details.code },
    { label: 'Legacy keyCode', value: String(details.keyCode) },
    { label: 'Location', value: String(details.location) },
    { label: 'Key area', value: locationName },
    { label: 'Modifiers', value: modifiers },
    { label: 'Auto-repeat', value: details.repeat ? 'Yes' : 'No' },
    { label: 'Composing', value: details.isComposing ? 'Yes' : 'No' },
  ];
});
</script>

<template>
  <div>
    <c-card mb-5 text-center>
      <div role="status" mb-2 text-3xl class="shortcut">
        {{ snapshot?.shortcut || 'Press a key or shortcut' }}
      </div>
      <input
        class="test-field"
        aria-label="Test a key or shortcut"
        placeholder="Tap here to test a key"
        autocomplete="off"
        autocapitalize="off"
        :spellcheck="false"
        @keydown="inspect"
        @input="clearField"
      >
      <p>Only the latest key is shown. Browser shortcuts stay active. Some mobile keyboards report limited details.</p>
      <div v-if="snapshot" flex flex-wrap justify-center gap-2>
        <c-button @click="copy(JSON.stringify(snapshot.details, null, 2))">
          Copy event JSON
        </c-button>
        <c-button @click="snapshot = undefined">
          Clear
        </c-button>
      </div>
    </c-card>

    <n-input-group v-for="{ label, value } of fields" :key="label" mb-2>
      <n-input-group-label style="flex: 0 0 135px">
        {{ label }}
      </n-input-group-label>
      <InputCopyable :value="value" readonly :placeholder="label === 'Modifiers' ? 'None' : 'Unavailable'" :aria-label="label" />
    </n-input-group>
  </div>
</template>

<style scoped>
.shortcut {
  overflow-wrap: anywhere;
}

.test-field {
  box-sizing: border-box;
  background: transparent;
  color: inherit;
  border: 1px solid currentColor;
  border-radius: 6px;
  width: 100%;
  max-width: 360px;
  padding: 10px;
  font-size: 16px;
  text-align: center;
}

.test-field::placeholder {
  color: inherit;
  opacity: 1;
}
</style>
