import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import type { SoundCue, SoundName } from './soundCues';

const SOURCES: Record<SoundName, number> = {
  strike: require('../../assets/sounds/strike.wav'),
  ball: require('../../assets/sounds/ball.wav'),
  cushion: require('../../assets/sounds/cushion.wav'),
  pocket: require('../../assets/sounds/pocket.wav'),
  foul: require('../../assets/sounds/foul.wav'),
  win: require('../../assets/sounds/win.wav'),
};

const VOICES: Record<SoundName, number> = {
  strike: 1,
  ball: 4,
  cushion: 3,
  pocket: 3,
  foul: 1,
  win: 1,
};

type Voices = { players: AudioPlayer[]; next: number };

let voices: Record<SoundName, Voices> | null = null;

function loadVoices() {
  if (voices) return voices;
  setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: false }).catch(
    () => undefined,
  );
  const entries = (Object.keys(SOURCES) as SoundName[]).map((sound) => [
    sound,
    {
      players: Array.from({ length: VOICES[sound] }, () => createAudioPlayer(SOURCES[sound])),
      next: 0,
    },
  ]);
  voices = Object.fromEntries(entries) as Record<SoundName, Voices>;
  return voices;
}

export function playSoundCue({ sound, volume }: SoundCue) {
  const voice = loadVoices()[sound];
  const player = voice.players[voice.next];
  voice.next = (voice.next + 1) % voice.players.length;
  player.volume = volume;
  player.seekTo(0).catch(() => undefined);
  player.play();
}

export const preloadSounds = () => {
  loadVoices();
};
