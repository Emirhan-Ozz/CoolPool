import { Canvas, Circle, matchFont } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { Platform } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { CUE_BALL, type Ball } from '@/physics/ball';
import { BALL_RADIUS } from '@/physics/constants';
import type { ShotPrediction } from '@/physics/prediction';
import type { Vec2 } from '@/physics/vector';
import type { PlacementArea } from '@/rules/eightBall';
import type { TableColors } from '@/theme/themes';

import { AimGuide } from './AimGuide';
import { BallSprite, type BallFrame } from './BallSprite';
import { CueStick } from './CueStick';
import { TableSurface } from './TableSurface';
import type { TableLayout } from './tableLayout';

type PoolTableProps = {
  layout: TableLayout;
  colors: TableColors;
  balls: Ball[];
  frames: SharedValue<BallFrame[]>;
  aim: Vec2 | null;
  power: number;
  prediction: ShotPrediction | null;
  showPaths: boolean;
  placement: PlacementArea | null;
};

export function PoolTable({
  layout,
  colors,
  balls,
  frames,
  aim,
  power,
  prediction,
  showPaths,
  placement,
}: PoolTableProps) {
  const radius = BALL_RADIUS * layout.scale;
  const font = useMemo(
    () =>
      matchFont({
        fontFamily: Platform.select({ android: 'sans-serif', default: 'Helvetica' }),
        fontSize: Math.max(7, radius * 0.95),
        fontWeight: 'bold',
      }),
    [radius],
  );
  const cueBall = balls.find((ball) => ball.number === CUE_BALL && !ball.pocketed);
  const target = balls.find((ball) => ball.number === prediction?.target?.ball);

  return (
    <Canvas style={{ width: layout.width, height: layout.height }}>
      <TableSurface layout={layout} colors={colors} highlightKitchen={placement === 'kitchen'} />
      {aim && cueBall && prediction && (
        <AimGuide
          layout={layout}
          cueBall={cueBall.position}
          prediction={prediction}
          targetPosition={target?.position ?? null}
          showPaths={showPaths}
        />
      )}
      {balls.map((ball, index) => (
        <BallSprite
          key={ball.number}
          index={index}
          number={ball.number}
          radius={radius}
          scale={layout.scale}
          frames={frames}
          font={font}
          glow={colors.ballGlow}
        />
      ))}
      {placement && cueBall && (
        <Circle
          cx={layout.toScreen(cueBall.position).x}
          cy={layout.toScreen(cueBall.position).y}
          r={radius * 1.7}
          style="stroke"
          strokeWidth={2}
          color="rgba(255, 255, 255, 0.8)"
        />
      )}
      {aim && cueBall && (
        <CueStick layout={layout} cueBall={cueBall.position} aim={aim} power={power} />
      )}
    </Canvas>
  );
}
