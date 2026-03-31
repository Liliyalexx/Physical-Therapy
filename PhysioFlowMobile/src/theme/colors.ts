export const Colors = {
  primary: '#1A4A6B',
  primaryLight: '#235A82',
  accent: '#2DB4D5',
  accentLight: '#4DC4E0',
  background: '#F5F9FC',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF4F8',
  border: '#D0E0EC',
  borderLight: '#E8F0F7',

  text: '#1C2B36',
  textSecondary: '#4A6070',
  textMuted: '#8AA0B0',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',

  success: '#27AE60',
  successLight: '#E8F8EE',
  warning: '#F39C12',
  warningLight: '#FEF9EC',
  error: '#E74C3C',
  errorLight: '#FDF0EF',
  info: '#2DB4D5',
  infoLight: '#EBF8FC',

  statusScheduled: '#2DB4D5',
  statusCompleted: '#27AE60',
  statusCancelled: '#E74C3C',
  statusNoShow: '#F39C12',

  stageStart: '#1A4A6B',
  stageMid: '#F39C12',
  stageFinal: '#27AE60',

  overlay: 'rgba(26, 74, 107, 0.5)',
  shadow: 'rgba(26, 74, 107, 0.12)',
};

export type ColorKey = keyof typeof Colors;
