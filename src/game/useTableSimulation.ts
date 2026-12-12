import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { CUE_BALL, cloneBalls, type Ball } from '@/physics/ball';
import { TIME_STEP } from '@/physics/constants';
import { isTableAtRest, stepSimulation, type PhysicsEvent } from '@/physics/simulation';
import { strikeCueBall, type Strike } from '@/physics/strike';
import type { Vec2 } from '@/physics/vector';
import type { BallFrame } from '@/render/BallSprite';
import { findFreeSpot } from '@/rules/placement';

import { createRack } from './rack';

const MAX_FRAME_SECONDS = 0.1;

const toFrames = (balls: Ball[]): BallFrame[] =>
  balls.map(({ position, pocketed }) => ({ x: position.x, y: position.y, visible: !pocketed }));

const findBall = (balls: Ball[], number: number) => balls.find((ball) => ball.number === number)!;

export function useTableSimulation() {
  const [initialBalls] = useState(() => createRack());
  const ballsRef = useRef(initialBalls);
  const frameRequest = useRef(0);
  const paused = useRef(false);
  const frames = useSharedValue<BallFrame[]>(toFrames(initialBalls));
  const [balls, setBalls] = useState(() => cloneBalls(initialBalls));
  const [isMoving, setIsMoving] = useState(false);

  const publish = useCallback(() => {
    frames.set(toFrames(ballsRef.current));
    setBalls(cloneBalls(ballsRef.current));
  }, [frames]);

  const placeBall = useCallback(
    (number: number, spot: Vec2) => {
      const ball = findBall(ballsRef.current, number);
      ball.position = { ...spot };
      ball.pocketed = false;
      publish();
    },
    [publish],
  );

  const respotBall = useCallback(
    (number: number, start: Vec2, direction: Vec2) =>
      placeBall(number, findFreeSpot(ballsRef.current, number, start, direction)),
    [placeBall],
  );

  const shoot = useCallback(
    (
      strike: Strike,
      onFinished: (events: PhysicsEvent[]) => void,
      onFrame?: (events: PhysicsEvent[]) => void,
    ) => {
      const current = ballsRef.current;
      const events: PhysicsEvent[] = [];
      let lastTime: number | null = null;
      let pendingTime = 0;

      const advance = (now: number) => {
        if (paused.current) {
          lastTime = now;
          frameRequest.current = requestAnimationFrame(advance);
          return;
        }
        if (lastTime !== null) pendingTime += Math.min((now - lastTime) / 1000, MAX_FRAME_SECONDS);
        lastTime = now;
        const frameEvents: PhysicsEvent[] = [];
        while (pendingTime >= TIME_STEP) {
          frameEvents.push(...stepSimulation(current));
          pendingTime -= TIME_STEP;
        }
        events.push(...frameEvents);
        frames.set(toFrames(current));
        if (frameEvents.length > 0) onFrame?.(frameEvents);

        if (isTableAtRest(current)) {
          setIsMoving(false);
          publish();
          onFinished(events);
          return;
        }
        frameRequest.current = requestAnimationFrame(advance);
      };

      strikeCueBall(findBall(current, CUE_BALL), strike);
      setIsMoving(true);
      frameRequest.current = requestAnimationFrame(advance);
    },
    [frames, publish],
  );

  const setPaused = useCallback((value: boolean) => {
    paused.current = value;
  }, []);

  const rerack = useCallback(() => {
    cancelAnimationFrame(frameRequest.current);
    ballsRef.current = createRack();
    setIsMoving(false);
    publish();
  }, [publish]);

  useEffect(() => () => cancelAnimationFrame(frameRequest.current), []);

  return { balls, frames, isMoving, shoot, placeBall, respotBall, rerack, setPaused };
}
