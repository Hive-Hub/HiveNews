export const palette = {
  primary: '#22C55E',
  secondary: '#16A34A',
  background: '#050805',
  surface: '#0C120C',
  primarySoft: '#22C55E1A',
  text: '#EAF7EE',
  textMuted: '#92A79A',
  border: '#1E3120',
  accent: '#34D399',
  danger: '#EF4444'
};

export const darkPalette = {
  primary: '#4ADE80',
  secondary: '#22C55E',
  background: '#030503',
  surface: '#0A100A',
  primarySoft: '#4ADE801C',
  text: '#EAF7EE',
  textMuted: '#8FA595',
  border: '#1B2B1D',
  accent: '#22C55E',
  danger: '#F87171'
};

export const appTheme = {
  light: {
    ...palette,
    cardRadius: 16,
    cardElevation: 2
  },
  dark: {
    ...darkPalette,
    cardRadius: 16,
    cardElevation: 2
  }
};

export const shadow = {
  card: {
    shadowColor: '#081120',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 22,
    elevation: 5
  }
};
