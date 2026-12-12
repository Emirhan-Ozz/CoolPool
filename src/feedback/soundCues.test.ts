import type { PhysicsEvent } from '@/physics/simulation';

import { soundCuesFor, strikeCue } from './soundCues';

const ballHit = (speed: number): PhysicsEvent => ({ type: 'ballHit', first: 0, second: 1, speed });
const cushionHit = (speed: number): PhysicsEvent => ({ type: 'cushionHit', ball: 1, speed });

describe('soundCuesFor', () => {
  it('plays one sound per kind with the loudest impact of the frame', () => {
    const cues = soundCuesFor([ballHit(1), ballHit(2), cushionHit(0.4)]);
    expect(cues).toEqual([
      { sound: 'ball', volume: 0.5 },
      { sound: 'cushion', volume: 0.1 },
    ]);
  });

  it('caps loud impacts and keeps quiet ones audible', () => {
    expect(soundCuesFor([ballHit(9)])).toEqual([{ sound: 'ball', volume: 1 }]);
    expect(soundCuesFor([ballHit(0.1)])).toEqual([{ sound: 'ball', volume: 0.08 }]);
  });

  it('ignores touches between resting balls', () => {
    expect(soundCuesFor([ballHit(0.01), cushionHit(0.02)])).toEqual([]);
  });

  it('plays the pocket sound once for several balls in a frame', () => {
    const pocketed = (ball: number): PhysicsEvent => ({ type: 'pocketed', ball, pocket: 0 });
    expect(soundCuesFor([pocketed(3), pocketed(11)])).toEqual([{ sound: 'pocket', volume: 0.9 }]);
  });
});

describe('strikeCue', () => {
  it('gets louder with power', () => {
    expect(strikeCue(0).volume).toBeCloseTo(0.3);
    expect(strikeCue(1).volume).toBeCloseTo(1);
  });
});
