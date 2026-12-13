import type { GlobalThemeOverrides } from 'naive-ui';

const base = {
  fontFamily: 'var(--sf-font)',
  borderRadius: '10px',
  borderRadiusSmall: '7px',
  fontSize: '16px',
};

export const lightThemeOverrides: GlobalThemeOverrides = {
  common: {
    ...base,
    primaryColor: '#086873',
    primaryColorHover: '#0c7782',
    primaryColorPressed: '#075460',
    primaryColorSuppl: '#086873',
    textColor1: '#192c4b',
    textColor2: '#2c425b',
    textColor3: '#4c6279',
    placeholderColor: '#4c6279',
    bodyColor: '#f1f6fa',
    borderColor: '#b9cbd9',
    dividerColor: '#d0dce6',
  },
  Layout: { color: '#f1f6fa' },
  Tag: { textColorSuccess: '#126139' },
  // Keep each syntax token legible at normal text size on a light card.
  Code: {
    'mono-3': '#68697a',
    'hue-1': '#006787',
    'hue-2': '#2057ab',
    'hue-3': '#8b2a84',
    'hue-4': '#307a39',
    'hue-5': '#b34137',
    'hue-5-2': '#a31136',
    'hue-6': '#795100',
    'hue-6-2': '#775522',
  },
  AutoComplete: { peers: { InternalSelectMenu: { height: '500px' } } },
};

export const darkThemeOverrides: GlobalThemeOverrides = {
  common: {
    ...base,
    primaryColor: '#79dfdc',
    primaryColorHover: '#a0f3eb',
    primaryColorPressed: '#68c5c5',
    primaryColorSuppl: '#79dfdc',
    textColor1: '#f1f7ff',
    textColor2: '#dfeefb',
    textColor3: '#b5c9dc',
    placeholderColor: '#b5c9dc',
    bodyColor: '#0e1b2c',
    cardColor: '#16283d',
    modalColor: '#16283d',
    popoverColor: '#21364b',
    borderColor: '#48647c',
    dividerColor: '#344d65',
    inputColor: '#1d3147',
  },
  Notification: { color: '#21364b' },
  AutoComplete: { peers: { InternalSelectMenu: { height: '500px', color: '#16283d' } } },
  Layout: { color: '#0e1b2c', siderColor: '#16283d', siderBorderColor: '#344d65' },
  Card: { color: '#16283d', borderColor: '#344d65' },
  Code: { 'mono-3': '#b5c9dc', 'hue-5-2': '#ed8a79' },
  Table: { tdColor: '#16283d', thColor: '#21364b' },
};
