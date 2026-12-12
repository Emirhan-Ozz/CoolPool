import type { PhysicsEvent } from '@/physics/simulation';

export type SoundName = 'strike' | 'ball' | 'cushion' | 'pocket' | 'foul' | 'win';
export type SoundCue = { sound: SoundName; volume: number };

const MIN_IMPACT_SPEED = 0.05;
const LOUDEST_IMPACT_SPEED = 4;
const MIN_VOLUME = 0.08;

const impactVolume = (speed: number) =>
  Math.min(1, Math.max(MIN_VOLUME, speed / LOUDEST_IMPACT_SPEED));

export const strikeCue = (power: number): SoundCue => ({
  sound: 'strike',
  volume: 0.3 + 0.7 * Math.min(1, Math.max(0, power)),
});

export function soundCuesFor(events: PhysicsEvent[]): SoundCue[] {
  const loudest = new Map<SoundName, number>();
  const keepLoudest = (sound: SoundName, volume: number) =>
    loudest.set(sound, Math.max(loudest.get(sound) ?? 0, volume));

  for (const event of events) {
    if (event.type === 'pocketed') keepLoudest('pocket', 0.9);
    else if (event.speed >= MIN_IMPACT_SPEED) {
      keepLoudest(event.type === 'ballHit' ? 'ball' : 'cushion', impactVolume(event.speed));
    }
  }

  return [...loudest].map(([sound, volume]) => ({ sound, volume }));
}
