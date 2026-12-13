import { defineThemes } from '../theme/theme.models';

export const { useTheme } = defineThemes({
  dark: {
    backgroundColor: '#21364b',
    borderColor: '#48647c',

    focus: {
      backgroundColor: '#203d50',
    },
  },
  light: {
    backgroundColor: '#ffffff',
    borderColor: '#b9cbd9',

    focus: {
      backgroundColor: '#ffffff',
    },
  },
});
