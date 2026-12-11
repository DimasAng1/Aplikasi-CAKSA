export interface Palette {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  coral: string;
  coralDark: string;
  yellow: string;
  red: string;
  line: string;
  navBg: string;
  flameBg: string;
  flameBorder: string;
  flameText: string;
  dangerSoft: string;
  chartToday: string;
}

export const lightPalette: Palette = {
  bg: '#f4faf6',
  surface: '#ffffff',
  surface2: '#e9f4ee',
  ink: '#12312b',
  muted: '#5c7a71',
  primary: '#0e9f7a',
  primaryDark: '#0a7d5f',
  primarySoft: '#d3f2e4',
  coral: '#ff7a59',
  coralDark: '#e85a3c',
  yellow: '#ffc53d',
  red: '#f04438',
  line: '#dcebe2',
  navBg: 'rgba(255,255,255,0.96)',
  flameBg: '#fff1e6',
  flameBorder: '#fed7aa',
  flameText: '#c2410c',
  dangerSoft: '#fdecea',
  chartToday: '#b97e06',
};

export const darkPalette: Palette = {
  bg: '#0e1a17',
  surface: '#17261f',
  surface2: '#1e3229',
  ink: '#e8f5ef',
  muted: '#93b5a8',
  primary: '#17c79a',
  primaryDark: '#0e9f7a',
  primarySoft: '#173d30',
  coral: '#ff7a59',
  coralDark: '#e85a3c',
  yellow: '#ffc53d',
  red: '#f04438',
  line: '#27463a',
  navBg: 'rgba(20,34,29,0.96)',
  flameBg: '#3a2415',
  flameBorder: '#7c3f16',
  flameText: '#fdba74',
  dangerSoft: '#3d1d1a',
  chartToday: '#ffc53d',
};

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
};
