import type { IconName } from '@/components/Icon';

export const MAX_NAME_LENGTH = 16;

export const PLAYER_COLORS = [
  '#ff6b81',
  '#ffa94d',
  '#ffd43b',
  '#69db7c',
  '#3bc9db',
  '#74a9ff',
  '#b197fc',
  '#f783ac',
];

const AVATAR_ICONS: Record<string, IconName> = {
  cat: 'cat',
  owl: 'owl',
  panda: 'panda',
  penguin: 'penguin',
  ninja: 'ninja',
  pirate: 'pirate',
  robot: 'robot-happy',
  alien: 'alien',
};

export const AVATAR_KEYS = Object.keys(AVATAR_ICONS);

export function getAvatarIcon(avatarKey: string): IconName {
  return AVATAR_ICONS[avatarKey] ?? 'account';
}
