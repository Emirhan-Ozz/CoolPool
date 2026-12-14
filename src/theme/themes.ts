export const THEME_NAMES = ['neon', 'classic', 'aqua', 'ruby', 'chill'] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export type TableColors = {
  cloth: string;
  clothShade: string;
  cushion: string;
  rail: string;
  railEdge: string;
  pocket: string;
  diamond: string;
  railGlow: string | null;
  ballGlow: boolean;
};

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
  table: TableColors;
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
    table: {
      cloth: '#2b1157',
      clothShade: '#1a0838',
      cushion: '#3a1a72',
      rail: '#120a24',
      railEdge: '#2c1650',
      pocket: '#030208',
      diamond: '#ff9df0',
      railGlow: '#ff2bd6',
      ballGlow: true,
    },
  },
  classic: {
    label: 'Classic',
    background: '#0c1a12',
    backgroundTop: '#16301f',
    backgroundBottom: '#07100b',
    surface: '#13261a',
    surfaceRaised: '#1b3324',
    text: '#f3efe2',
    muted: '#a9b8a4',
    border: '#2d4a36',
    accent: '#d9a441',
    onAccent: '#0c1a12',
    active: '#e3b45a',
    success: '#5fbf7a',
    warning: '#e08a4e',
    glow: 'rgba(217, 164, 65, 0.20)',
    titleGlowRadius: 0,
    table: {
      cloth: '#1d7a3e',
      clothShade: '#13572b',
      cushion: '#218a47',
      rail: '#5a3118',
      railEdge: '#8a5328',
      pocket: '#070806',
      diamond: '#f1e3bf',
      railGlow: null,
      ballGlow: false,
    },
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
    table: {
      cloth: '#0f6aa6',
      clothShade: '#09487a',
      cushion: '#137bbf',
      rail: '#3d2618',
      railEdge: '#5b3a24',
      pocket: '#06101a',
      diamond: '#e4f4ff',
      railGlow: null,
      ballGlow: false,
    },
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
    table: {
      cloth: '#7d1f36',
      clothShade: '#561324',
      cushion: '#922742',
      rail: '#2a1512',
      railEdge: '#4a2620',
      pocket: '#0d0608',
      diamond: '#f6e9ec',
      railGlow: null,
      ballGlow: false,
    },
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
    table: {
      cloth: '#8a6b4c',
      clothShade: '#664d35',
      cushion: '#9a7a59',
      rail: '#2f2620',
      railEdge: '#4d4036',
      pocket: '#121010',
      diamond: '#f5f4ef',
      railGlow: null,
      ballGlow: false,
    },
  },
};
