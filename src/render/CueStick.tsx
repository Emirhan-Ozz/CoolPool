import { Group, Line, LinearGradient } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { BALL_RADIUS } from '@/physics/constants';
import { add, normalize, scale, vec, type Vec2 } from '@/physics/vector';

import { RAIL_SIZE, type TableLayout } from './tableLayout';

type CueStickProps = {
  layout: TableLayout;
  cueBall: Vec2;
  aim: SharedValue<Vec2>;
  pull: SharedValue<number>;
};

const CUE_LENGTH = 1.2;
export const MAX_PULL_BACK = 0.25;
export const TIP_GAP = 0.012;

export function CueStick({ layout, cueBall, aim, pull }: CueStickProps) {
  const { scale: pixels } = layout;
  const width = BALL_RADIUS * pixels * 0.55;
  const toScreen = (point: Vec2) => {
    'worklet';
    return vec((point.x + RAIL_SIZE) * pixels, (point.y + RAIL_SIZE) * pixels);
  };
  const tip = useDerivedValue(() => {
    const tipDistance = BALL_RADIUS + TIP_GAP + pull.get() * MAX_PULL_BACK;
    return toScreen(add(cueBall, scale(normalize(aim.get()), -tipDistance)));
  });
  const butt = useDerivedValue(() => {
    const tipDistance = BALL_RADIUS + TIP_GAP + pull.get() * MAX_PULL_BACK;
    return toScreen(add(cueBall, scale(normalize(aim.get()), -(tipDistance + CUE_LENGTH))));
  });

  return (
    <Group>
      <Line p1={tip} p2={butt} strokeWidth={width} strokeCap="round">
        <LinearGradient
          start={tip}
          end={butt}
          colors={['#e9e4d8', '#d9b27c', '#a8743f', '#3b2416', '#1b1009']}
          positions={[0, 0.03, 0.55, 0.75, 1]}
        />
      </Line>
    </Group>
  );
}
