export const THEME_NAMES = ['neon', 'aqua', 'ruby', 'chill'] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export type Theme = {
  label: string;
  background: string;
  backgroundTop: string;
  backgroundBottom: string;
  surface: string;
  surfaceRaised: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  onAccent: string;
  active: string;
  success: string;
  warning: string;
  glow: string;
  titleGlowRadius: number;
};

export const themes: Record<ThemeName, Theme> = {
  neon: {
    label: 'Neon',
    background: '#0a0a14',
    backgroundTop: '#1c0b30',
    backgroundBottom: '#04040a',
    surface: '#12121f',
    surfaceRaised: '#1b1b2e',
    text: '#f0f0ff',
    muted: '#9a9ac0',
    border: '#2c2c48',
    accent: '#ff2bd6',
    onAccent: '#0a0a14',
    active: '#ff2bd6',
    success: '#00c97b',
    warning: '#e0b100',
    glow: 'rgba(255, 43, 214, 0.22)',
    titleGlowRadius: 18,
  },
  aqua: {
    label: 'Aqua',
    background: '#04263f',
    backgroundTop: '#063556',
    backgroundBottom: '#021a2e',
    surface: '#08344f',
    surfaceRaised: '#0c4566',
    text: '#e4f4ff',
    muted: '#8ec3e0',
    border: '#155a85',
    accent: '#29b6f6',
    onAccent: '#04263f',
    active: '#4fc3f7',
    success: '#12b5a5',
    warning: '#f2a65a',
    glow: 'rgba(79, 195, 247, 0.25)',
    titleGlowRadius: 0,
  },
  ruby: {
    label: 'Ruby',
    background: '#24161a',
    backgroundTop: '#3a1f27',
    backgroundBottom: '#160d10',
    surface: '#2e1c22',
    surfaceRaised: '#3a252c',
    text: '#f6e9ec',
    muted: '#c3a0a8',
    border: '#553540',
    accent: '#d65d6e',
    onAccent: '#24161a',
    active: '#e0707e',
    success: '#4fae8a',
    warning: '#e0a84e',
    glow: 'rgba(224, 112, 126, 0.20)',
    titleGlowRadius: 0,
  },
  chill: {
    label: 'Chill',
    background: '#262624',
    backgroundTop: '#35302b',
    backgroundBottom: '#191817',
    surface: '#30302e',
    surfaceRaised: '#3a3936',
    text: '#f5f4ef',
    muted: '#b0aea5',
    border: '#4a4945',
    accent: '#d97757',
    onAccent: '#262624',
    active: '#d97757',
    success: '#7fa86a',
    warning: '#d9a44e',
    glow: 'rgba(217, 119, 87, 0.20)',
    titleGlowRadius: 0,
  },
};
