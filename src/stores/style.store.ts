import { useDark, useMediaQuery, useStorage, useToggle } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

export const useStyleStore = defineStore('style', () => {
  const isDarkTheme = useDark();
  const toggleDark = useToggle(isDarkTheme);
  const isSmallScreen = useMediaQuery('(max-width: 960px)');
  const toolFocus = useStorage('sf-focus-mode', false);
  const desktopCollapsed = useStorage<boolean>('isMenuCollapsed', false);
  // Never persist a mobile drawer across visits or overwrite the desktop preference.
  const mobileCollapsed = ref(true);
  watch(isSmallScreen, () => (mobileCollapsed.value = true));
  const isMenuCollapsed = computed({
    get: () => isSmallScreen.value ? mobileCollapsed.value : desktopCollapsed.value,
    set: (value: boolean) => {
      if (isSmallScreen.value) {
        mobileCollapsed.value = value;
      }
      else {
        desktopCollapsed.value = value;
      }
    },
  });
  return { isDarkTheme, toggleDark, isMenuCollapsed, isSmallScreen, toolFocus };
});
