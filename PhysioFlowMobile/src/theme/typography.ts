import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36, fontFamily },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 30, fontFamily },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26, fontFamily },
  h4: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24, fontFamily },
  bodyLarge: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24, fontFamily },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 22, fontFamily },
  bodySmall: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18, fontFamily },
  label: { fontSize: 11, fontWeight: '600' as const, lineHeight: 16, letterSpacing: 0.5, fontFamily },
  button: { fontSize: 15, fontWeight: '600' as const, lineHeight: 20, fontFamily },
  caption: { fontSize: 11, fontWeight: '400' as const, lineHeight: 16, fontFamily },
};
