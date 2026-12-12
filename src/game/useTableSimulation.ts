import { useCallback, useEffect, useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { CUE_BALL, cloneBalls, type Ball } from '@/physics/ball';
import { BALL_RADIUS, TIME_STEP } from '@/physics/constants';
import { isTableAtRest, stepSimulation, type PhysicsEvent } from '@/physics/simulation';
import { strikeCueBall, type Strike } from '@/physics/strike';
import { HEAD_SPOT } from '@/physics/table';
import { distance, vec, type Vec2 } from '@/physics/vector';
import type { BallFrame } from '@/render/BallSprite';

import { createRack } from './rack';

const MAX_FRAME_SECONDS = 0.1;

const toFrames = (balls: Ball[]): BallFrame[] =>
  balls.map(({ position, pocketed }) => ({ x: position.x, y: position.y, visible: !pocketed }));

const findCueBall = (balls: Ball[]) => balls.find((ball) => ball.number === CUE_BALL)!;

export function isSpotFree(balls: Ball[], spot: Vec2) {
  return balls.every(
    (ball) =>
      ball.number === CUE_BALL || ball.pocketed || distance(ball.position, spot) >= 2 * BALL_RADIUS,
  );
}

function freeSpotNearHead(balls: Ball[]) {
  let spot = HEAD_SPOT;
  while (!isSpotFree(balls, spot)) spot = vec(spot.x - BALL_RADIUS, spot.y);
  return spot;
}

export function useTableSimulation() {
  const [initialBalls] = useState(() => createRack());
  const ballsRef = useRef(initialBalls);
  const frameRequest = useRef(0);
  const frames = useSharedValue<BallFrame[]>(toFrames(initialBalls));
  const [balls, setBalls] = useState(() => cloneBalls(initialBalls));
  const [isMoving, setIsMoving] = useState(false);

  const publish = useCallback(() => {
    frames.set(toFrames(ballsRef.current));
    setBalls(cloneBalls(ballsRef.current));
  }, [frames]);

  const placeCueBall = useCallback(
    (spot: Vec2) => {
      const cueBall = findCueBall(ballsRef.current);
      cueBall.position = { ...spot };
      cueBall.pocketed = false;
      publish();
    },
    [publish],
  );

  const shoot = useCallback(
    (strike: Strike, onFinished: (events: PhysicsEvent[]) => void) => {
      const current = ballsRef.current;
      const events: PhysicsEvent[] = [];
      let lastTime: number | null = null;
      let pendingTime = 0;

      const advance = (now: number) => {
        if (lastTime !== null) pendingTime += Math.min((now - lastTime) / 1000, MAX_FRAME_SECONDS);
        lastTime = now;
        while (pendingTime >= TIME_STEP) {
          events.push(...stepSimulation(current));
          pendingTime -= TIME_STEP;
        }
        frames.set(toFrames(current));

        if (isTableAtRest(current)) {
          setIsMoving(false);
          publish();
          onFinished(events);
          return;
        }
        frameRequest.current = requestAnimationFrame(advance);
      };

      strikeCueBall(findCueBall(current), strike);
      setIsMoving(true);
      frameRequest.current = requestAnimationFrame(advance);
    },
    [frames, publish],
  );

  const respawnCueBall = useCallback(
    () => placeCueBall(freeSpotNearHead(ballsRef.current)),
    [placeCueBall],
  );

  const rerack = useCallback(() => {
    cancelAnimationFrame(frameRequest.current);
    ballsRef.current = createRack();
    setIsMoving(false);
    publish();
  }, [publish]);

  useEffect(() => () => cancelAnimationFrame(frameRequest.current), []);

  return { balls, frames, isMoving, shoot, placeCueBall, respawnCueBall, rerack };
}
