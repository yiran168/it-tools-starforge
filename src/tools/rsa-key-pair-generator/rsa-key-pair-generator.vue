<script setup lang="ts">
import { generateKeyPair, keySizes } from './rsa-key-pair-generator.service';
import { useKeyPair } from './rsa-key-pair-generator.state';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const bits = ref(2048);
const { visible, busy, failed, publicFormat, privateFormat, publicText, privateText, clear, refresh } = useKeyPair(generateKeyPair);

watch(bits, clear);
onBeforeUnmount(clear);
</script>

<template>
  <div style="flex: 0 0 100%">
    <div flex flex-wrap items-center justify-center gap-3>
      <label>
        {{ zh ? '密钥位数' : 'Bits' }}
        <select v-model.number="bits" data-test-id="rsa-bits" :disabled="busy">
          <option v-for="size of keySizes" :key="size" :value="size">{{ size }}</option>
        </select>
      </label>
      <c-button :disabled="busy" @click="refresh(bits)">
        {{ busy ? (zh ? '生成中…' : 'Generating…') : (zh ? '生成新密钥对' : 'Generate key pair') }}
      </c-button>
      <c-button :disabled="!busy && !publicText && !failed" @click="clear">
        {{ zh ? '清除' : 'Clear' }}
      </c-button>
    </div>
    <p v-if="failed" role="alert">
      {{ zh ? '密钥生成失败，请重试。' : 'Could not generate keys. Try again.' }}
    </p>
    <p text-center>
      {{ zh ? '密钥在本地生成。私钥未加密，请勿分享。清除不会清空剪贴板。' : 'Generated locally. The private key is unencrypted. Keep it secret. Clearing does not erase your clipboard.' }}
    </p>
  </div>

  <div v-if="publicText">
    <label>
      {{ zh ? '公钥' : 'Public key' }}
      <select v-model="publicFormat">
        <option value="spki">SPKI · PEM</option>
        <option value="pkcs1">PKCS#1 · PEM</option>
      </select>
    </label>
    <TextareaCopyable :value="publicText" />
  </div>

  <div v-if="publicText">
    <div flex flex-wrap items-center gap-3>
      <label>
        {{ zh ? '私钥' : 'Private key' }}
        <select v-model="privateFormat">
          <option value="pkcs1">PKCS#1 · PEM</option>
          <option value="pkcs8">PKCS#8 · PEM</option>
        </select>
      </label>
      <c-button :aria-expanded="visible" @click="visible = !visible">
        {{ visible ? (zh ? '隐藏私钥' : 'Hide private key') : (zh ? '显示私钥' : 'Show private key') }}
      </c-button>
    </div>
    <TextareaCopyable v-if="privateText" :value="privateText" />
  </div>
</template>

<style scoped>
label { display: inline-flex; align-items: center; gap: .5rem; padding-block: .5rem; }
select { color: var(--sf-text); background: var(--sf-panel); border: 1px solid var(--sf-muted); border-radius: .4rem; padding: .4rem; }
</style>
