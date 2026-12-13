import { useCallback, useEffect, useState } from 'react';

import {
  collectHighlights,
  noHighlights,
  type MatchHighlights,
} from '@/achievements/achievementRules';
import type { FinishedMatch } from '@/db/repositories/matchRepository';
import { preloadSounds } from '@/feedback/soundBank';
import { soundCuesFor, strikeCue } from '@/feedback/soundCues';
import { useFeedback } from '@/feedback/useFeedback';
import { useTableSimulation } from '@/game/useTableSimulation';
import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';
import type { PhysicsEvent } from '@/physics/simulation';
import type { Strike } from '@/physics/strike';
import { FOOT_SPOT, HEAD_SPOT } from '@/physics/table';
import { vec } from '@/physics/vector';
import {
  createMatch,
  judgeShot,
  opponentOf,
  type MatchState,
  type PlayerIndex,
  type ShotOutcome,
} from '@/rules/eightBall';

import { toFinishedMatch, type MatchPlayers } from './finishedMatch';

export function useMatch(
  players: MatchPlayers,
  onFinished: (match: FinishedMatch, highlights: MatchHighlights, ballsLeft: number[]) => void,
) {
  const table = useTableSimulation();
  const { play, vibrate } = useFeedback();
  const [breaker, setBreaker] = useState<PlayerIndex>(0);
  const [state, setState] = useState(() => createMatch(0));
  const [outcome, setOutcome] = useState<ShotOutcome | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [highlights, setHighlights] = useState(noHighlights);

  const { balls, shoot: shootTable, respotBall, rerack } = table;

  useEffect(() => {
    preloadSounds();
  }, []);

  const playFrame = useCallback(
    (events: PhysicsEvent[]) => {
      play(soundCuesFor(events));
      if (events.some((event) => event.type === 'pocketed')) vibrate('pocket');
    },
    [play, vibrate],
  );

  const announceResult = useCallback(
    (next: MatchState, shot: ShotOutcome) => {
      if (next.winner !== null) {
        play([{ sound: 'win', volume: 1 }]);
        vibrate('win');
      } else if (shot.foul) {
        play([{ sound: 'foul', volume: 0.7 }]);
        vibrate('foul');
      }
    },
    [play, vibrate],
  );

  const shoot = useCallback(
    (strike: Strike) => {
      const ballsOnTable = balls.filter((ball) => !ball.pocketed).map((ball) => ball.number);

      play([strikeCue(strike.power)]);
      vibrate('strike', strike.power);

      shootTable(
        strike,
        (events) => {
          const judged = judgeShot(state, ballsOnTable, events);
          const cueBallPotted = events.some(
            (event) => event.type === 'pocketed' && event.ball === CUE_BALL,
          );

          if (judged.outcome.respotEight) respotBall(EIGHT_BALL, FOOT_SPOT, vec(1, 0));
          if (cueBallPotted && judged.state.ballInHand) respotBall(CUE_BALL, HEAD_SPOT, vec(0, 1));

          const nextHighlights = collectHighlights(highlights, state, judged.state, strike, events);
          setState(judged.state);
          setOutcome(judged.outcome);
          setHighlights(nextHighlights);

          announceResult(judged.state, judged.outcome);
          const finished = toFinishedMatch(players, judged.state, startedAt, Date.now());
          if (finished) {
            const pocketed = new Set(
              events.flatMap((event) => (event.type === 'pocketed' ? [event.ball] : [])),
            );
            onFinished(
              finished,
              nextHighlights,
              ballsOnTable.filter((ball) => !pocketed.has(ball)),
            );
          }
        },
        playFrame,
      );
    },
    [
      balls,
      shootTable,
      state,
      highlights,
      respotBall,
      players,
      startedAt,
      onFinished,
      play,
      vibrate,
      playFrame,
      announceResult,
    ],
  );

  const startMatch = useCallback(
    (nextBreaker: PlayerIndex) => {
      rerack();
      setBreaker(nextBreaker);
      setState(createMatch(nextBreaker));
      setOutcome(null);
      setHighlights(noHighlights());
      setStartedAt(Date.now());
    },
    [rerack],
  );

  const rematch = useCallback(() => startMatch(opponentOf(breaker)), [startMatch, breaker]);
  const restart = useCallback(() => startMatch(breaker), [startMatch, breaker]);

  return { ...table, state, outcome, shoot, rematch, restart };
}
