import type { ThemeName } from './themes';

type MenuArt = { background: number; logo: number };

export const menuArt: Record<ThemeName, MenuArt> = {
  neon: {
    background: require('../../assets/menu/background-neon.jpg'),
    logo: require('../../assets/menu/logo-neon.png'),
  },
  classic: {
    background: require('../../assets/menu/background-classic.jpg'),
    logo: require('../../assets/menu/logo-classic.png'),
  },
  aqua: {
    background: require('../../assets/menu/background-aqua.jpg'),
    logo: require('../../assets/menu/logo-aqua.png'),
  },
  ruby: {
    background: require('../../assets/menu/background-ruby.jpg'),
    logo: require('../../assets/menu/logo-ruby.png'),
  },
  chill: {
    background: require('../../assets/menu/background-chill.jpg'),
    logo: require('../../assets/menu/logo-chill.png'),
  },
};
