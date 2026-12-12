import { useCallback, useState } from 'react';

import type { FinishedMatch } from '@/db/repositories/matchRepository';
import { useTableSimulation } from '@/game/useTableSimulation';
import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';
import type { Strike } from '@/physics/strike';
import { FOOT_SPOT, HEAD_SPOT } from '@/physics/table';
import { vec } from '@/physics/vector';
import {
  createMatch,
  judgeShot,
  opponentOf,
  type PlayerIndex,
  type ShotOutcome,
} from '@/rules/eightBall';

import { toFinishedMatch, type MatchPlayers } from './finishedMatch';

export function useMatch(players: MatchPlayers, onFinished: (match: FinishedMatch) => void) {
  const table = useTableSimulation();
  const [breaker, setBreaker] = useState<PlayerIndex>(0);
  const [state, setState] = useState(() => createMatch(0));
  const [outcome, setOutcome] = useState<ShotOutcome | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const { balls, shoot: shootTable, respotBall, rerack } = table;

  const shoot = useCallback(
    (strike: Strike) => {
      const ballsOnTable = balls.filter((ball) => !ball.pocketed).map((ball) => ball.number);

      shootTable(strike, (events) => {
        const judged = judgeShot(state, ballsOnTable, events);
        const cueBallPotted = events.some(
          (event) => event.type === 'pocketed' && event.ball === CUE_BALL,
        );

        if (judged.outcome.respotEight) respotBall(EIGHT_BALL, FOOT_SPOT, vec(1, 0));
        if (cueBallPotted && judged.state.ballInHand) respotBall(CUE_BALL, HEAD_SPOT, vec(0, 1));

        setState(judged.state);
        setOutcome(judged.outcome);

        const finished = toFinishedMatch(players, judged.state, startedAt, Date.now());
        if (finished) onFinished(finished);
      });
    },
    [balls, shootTable, state, respotBall, players, startedAt, onFinished],
  );

  const rematch = useCallback(() => {
    const nextBreaker = opponentOf(breaker);
    rerack();
    setBreaker(nextBreaker);
    setState(createMatch(nextBreaker));
    setOutcome(null);
    setStartedAt(Date.now());
  }, [breaker, rerack]);

  return { ...table, state, outcome, shoot, rematch };
}
