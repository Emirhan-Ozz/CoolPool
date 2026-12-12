import { Circle, DashPathEffect, Group, Line } from '@shopify/react-native-skia';

import { BALL_RADIUS } from '@/physics/constants';
import type { ShotPrediction } from '@/physics/prediction';
import { add, scale, type Vec2 } from '@/physics/vector';

import type { TableLayout } from './tableLayout';

type AimGuideProps = {
  layout: TableLayout;
  cueBall: Vec2;
  prediction: ShotPrediction;
  targetPosition: Vec2 | null;
  showPaths: boolean;
};

const TARGET_LINE_LENGTH = 0.3;
const CUE_LINE_LENGTH = 0.18;
const GUIDE_COLOR = 'rgba(255, 255, 255, 0.85)';

export function AimGuide({
  layout,
  cueBall,
  prediction,
  targetPosition,
  showPaths,
}: AimGuideProps) {
  const ghost = layout.toScreen(prediction.ghost);
  const radius = BALL_RADIUS * layout.scale;
  const strokeWidth = Math.max(1.5, layout.scale * 0.004);

  return (
    <Group>
      <Line p1={layout.toScreen(cueBall)} p2={ghost} color={GUIDE_COLOR} strokeWidth={strokeWidth}>
        <DashPathEffect intervals={[6, 5]} />
      </Line>
      <Circle
        cx={ghost.x}
        cy={ghost.y}
        r={radius}
        color={GUIDE_COLOR}
        style="stroke"
        strokeWidth={strokeWidth}
      />
      {showPaths && prediction.target && targetPosition && (
        <>
          <Line
            p1={layout.toScreen(targetPosition)}
            p2={layout.toScreen(
              add(targetPosition, scale(prediction.target.direction, TARGET_LINE_LENGTH)),
            )}
            color={GUIDE_COLOR}
            strokeWidth={strokeWidth}
          />
          <Line
            p1={ghost}
            p2={layout.toScreen(
              add(prediction.ghost, scale(prediction.target.cueDirection, CUE_LINE_LENGTH)),
            )}
            color="rgba(255, 255, 255, 0.45)"
            strokeWidth={strokeWidth}
          >
            <DashPathEffect intervals={[4, 4]} />
          </Line>
        </>
      )}
    </Group>
  );
}
