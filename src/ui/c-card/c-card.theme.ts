import { defineThemes } from '../theme/theme.models';

export const { useTheme } = defineThemes({
  dark: {
    backgroundColor: '#16283d',
    borderColor: '#344d65',
  },
  light: {
    backgroundColor: '#ffffff',
    borderColor: '#d0dce6',
  },
});
