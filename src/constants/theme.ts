import { Platform } from 'react-native';

export const Colors = {
  light: {
    main:'#008B1D',
    mainLight:'#e1ece3',
    background:'#f8f6f1',
    backgroundCard:'#fdfbf5',
    text:'#000000',
    borderColor:'#00000015',
    red:'red',
    redLight:'#f1d2d6',
    orange:'orange',
    orangeLight:'#eedfbd',
  },
  dark: {
    main:'#008B1D',
    mainLight:'#e1ece3',
    background:'#222222',
    backgroundCard:'#1a1a1a',
    text:'#ffffff',
    borderColor:'#ffffff10',
    red:'red',
    redLight:'#f1d2d6',
    orange:'orange',
    orangeLight:'#f1dece',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
