import { Group, Line, LinearGradient, vec as skiaVec } from '@shopify/react-native-skia';

import { BALL_RADIUS } from '@/physics/constants';
import { add, scale, type Vec2 } from '@/physics/vector';

import type { TableLayout } from './tableLayout';

type CueStickProps = { layout: TableLayout; cueBall: Vec2; aim: Vec2; power: number };

const CUE_LENGTH = 1.2;
const MAX_PULL_BACK = 0.25;
const TIP_GAP = 0.012;

export function CueStick({ layout, cueBall, aim, power }: CueStickProps) {
  const tipDistance = BALL_RADIUS + TIP_GAP + power * MAX_PULL_BACK;
  const tip = layout.toScreen(add(cueBall, scale(aim, -tipDistance)));
  const butt = layout.toScreen(add(cueBall, scale(aim, -(tipDistance + CUE_LENGTH))));
  const width = BALL_RADIUS * layout.scale * 0.55;

  return (
    <Group>
      <Line p1={tip} p2={butt} strokeWidth={width} strokeCap="round">
        <LinearGradient
          start={skiaVec(tip.x, tip.y)}
          end={skiaVec(butt.x, butt.y)}
          colors={['#e9e4d8', '#d9b27c', '#a8743f', '#3b2416', '#1b1009']}
          positions={[0, 0.03, 0.55, 0.75, 1]}
        />
      </Line>
    </Group>
  );
}
