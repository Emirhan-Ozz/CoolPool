import { BlurMask, Circle, Group, Rect, Skia, Text, type SkFont } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { CUE_BALL } from '@/physics/ball';

import { STRIPE_BASE_COLOR, ballColor, isStripe } from './ballColors';
import { RAIL_SIZE } from './tableLayout';

export type BallFrame = { x: number; y: number; sink: number };

type BallSpriteProps = {
  index: number;
  number: number;
  radius: number;
  scale: number;
  frames: SharedValue<BallFrame[]>;
  font: SkFont;
  glow: boolean;
};

const STRIPE_HALF_HEIGHT = 0.55;
const SINK_SHRINK = 0.6;

export function BallSprite({ index, number, radius, scale, frames, font, glow }: BallSpriteProps) {
  const transform = useDerivedValue(() => {
    const frame = frames.value[index];
    return [
      { translateX: (frame.x + RAIL_SIZE) * scale },
      { translateY: (frame.y + RAIL_SIZE) * scale },
      { scale: 1 - SINK_SHRINK * frame.sink },
    ];
  });
  const opacity = useDerivedValue(() => 1 - frames.value[index].sink);
  const ballShape = useMemo(() => Skia.Path.Circle(0, 0, radius), [radius]);

  const label = String(number);
  const labelWidth = font.measureText(label).width;
  const color = ballColor(number);
  const stripe = isStripe(number);

  return (
    <Group transform={transform} opacity={opacity}>
      {glow && (
        <Circle cx={0} cy={0} r={radius} color={color} opacity={0.7}>
          <BlurMask blur={radius * 0.6} style="outer" />
        </Circle>
      )}
      <Circle cx={radius * 0.15} cy={radius * 0.2} r={radius} color="rgba(0, 0, 0, 0.35)" />
      <Group clip={ballShape}>
        <Circle cx={0} cy={0} r={radius} color={stripe ? STRIPE_BASE_COLOR : color} />
        {stripe && (
          <Rect
            x={-radius}
            y={-radius * STRIPE_HALF_HEIGHT}
            width={radius * 2}
            height={radius * STRIPE_HALF_HEIGHT * 2}
            color={color}
          />
        )}
      </Group>
      {number !== CUE_BALL && (
        <>
          <Circle cx={0} cy={0} r={radius * 0.48} color="#fbfaf5" />
          <Text
            x={-labelWidth / 2}
            y={font.getSize() * 0.36}
            text={label}
            font={font}
            color="#151515"
          />
        </>
      )}
      <Circle
        cx={-radius * 0.35}
        cy={-radius * 0.4}
        r={radius * 0.28}
        color="rgba(255, 255, 255, 0.35)"
      />
    </Group>
  );
}
