import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';

import { useSettings } from '@/settings/SettingsProvider';

import { playSoundCue } from './soundBank';
import type { SoundCue } from './soundCues';

export type HapticKind = 'tap' | 'pocket' | 'foul' | 'win' | 'strike';

function strikeStyle(power: number) {
  if (power > 0.66) return Haptics.ImpactFeedbackStyle.Heavy;
  if (power > 0.33) return Haptics.ImpactFeedbackStyle.Medium;
  return Haptics.ImpactFeedbackStyle.Light;
}

function runHaptic(kind: HapticKind, power: number) {
  switch (kind) {
    case 'tap':
      return Haptics.selectionAsync();
    case 'pocket':
      return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    case 'strike':
      return Haptics.impactAsync(strikeStyle(power));
    case 'foul':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    case 'win':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

export function useFeedback() {
  const { sound, haptics } = useSettings().settings;

  const play = useCallback(
    (cues: SoundCue[]) => {
      if (sound) cues.forEach(playSoundCue);
    },
    [sound],
  );

  const vibrate = useCallback(
    (kind: HapticKind, power = 0) => {
      if (haptics) runHaptic(kind, power).catch(() => undefined);
    },
    [haptics],
  );

  return { play, vibrate };
}
