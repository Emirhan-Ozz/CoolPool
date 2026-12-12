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
const SINK_SECONDS = 0.2;

type Sinking = { from: Vec2; progress: number };

const toFrame = ({ position, pocketed }: Ball): BallFrame => ({
  x: position.x,
  y: position.y,
  sink: pocketed ? 1 : 0,
});

const toFrames = (balls: Ball[]) => balls.map(toFrame);

function sinkingFrame(ball: Ball, { from, progress }: Sinking): BallFrame {
  return {
    x: from.x + (ball.position.x - from.x) * progress,
    y: from.y + (ball.position.y - from.y) * progress,
    sink: progress,
  };
}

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
      let shown = toFrames(current);
      const sinking = new Map<number, Sinking>();

      const advance = (now: number) => {
        if (paused.current) {
          lastTime = now;
          frameRequest.current = requestAnimationFrame(advance);
          return;
        }
        const delta = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, MAX_FRAME_SECONDS);
        pendingTime += delta;
        lastTime = now;
        const frameEvents: PhysicsEvent[] = [];
        while (pendingTime >= TIME_STEP) {
          frameEvents.push(...stepSimulation(current));
          pendingTime -= TIME_STEP;
        }
        events.push(...frameEvents);

        for (const sink of sinking.values()) {
          sink.progress = Math.min(1, sink.progress + delta / SINK_SECONDS);
        }
        for (const event of frameEvents) {
          if (event.type !== 'pocketed') continue;
          const index = current.findIndex((ball) => ball.number === event.ball);
          sinking.set(index, { from: { x: shown[index].x, y: shown[index].y }, progress: 0 });
        }
        shown = current.map((ball, index) => {
          const sink = sinking.get(index);
          return sink ? sinkingFrame(ball, sink) : toFrame(ball);
        });
        for (const [index, sink] of sinking) {
          if (sink.progress >= 1) sinking.delete(index);
        }
        frames.set(shown);
        if (frameEvents.length > 0) onFrame?.(frameEvents);

        if (isTableAtRest(current) && sinking.size === 0) {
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
