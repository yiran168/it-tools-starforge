import { computed, ref, shallowRef } from 'vue';

interface Pair {
  publicKeyPem: string
  publicKeyPkcs1: string
  privateKeyPem: string
  privateKeyPkcs8: string
}

export function useKeyPair(generate: (config: { bits: number }) => Promise<Pair>) {
  const pair = shallowRef<Pair>();
  const visible = ref(false);
  const busy = ref(false);
  const failed = ref(false);
  const publicFormat = ref<'spki' | 'pkcs1'>('spki');
  const privateFormat = ref<'pkcs1' | 'pkcs8'>('pkcs1');
  const publicText = computed(() => publicFormat.value === 'spki' ? pair.value?.publicKeyPem : pair.value?.publicKeyPkcs1);
  const privateText = computed(() => {
    if (!visible.value) {
      return undefined;
    }
    return privateFormat.value === 'pkcs1' ? pair.value?.privateKeyPem : pair.value?.privateKeyPkcs8;
  });

  let revision = 0;
  function clear() {
    revision++;
    visible.value = false;
    pair.value = undefined;
    failed.value = false;
  }

  async function refresh(bits: number) {
    if (busy.value) {
      return;
    }
    clear();
    const request = revision;
    busy.value = true;
    try {
      const generated = await generate({ bits });
      if (revision === request) {
        pair.value = generated;
      }
    }
    catch {
      failed.value = request === revision;
    }
    finally {
      busy.value = false;
    }
  }

  return { visible, busy, failed, publicFormat, privateFormat, publicText, privateText, clear, refresh };
}
