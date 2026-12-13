import {
  BlurMask,
  Circle,
  Group,
  Line,
  Path,
  Rect,
  RoundedRect,
  Skia,
} from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';

import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH } from '@/physics/constants';
import { CUSHIONS, HEAD_STRING_X, POCKETS } from '@/physics/table';
import { vec } from '@/physics/vector';
import type { TableColors } from '@/theme/themes';

import { RAIL_SIZE, type TableLayout } from './tableLayout';

const DIAMOND_POSITIONS = [1, 2, 3, 5, 6, 7].map((eighth) => eighth / 8);

function useCushionPath(layout: TableLayout) {
  return useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    for (const { start, end } of CUSHIONS) {
      const from = layout.toScreen(start);
      const to = layout.toScreen(end);
      builder.moveTo(from.x, from.y).lineTo(to.x, to.y);
    }
    return builder.build();
  }, [layout]);
}

type TableSurfaceProps = { layout: TableLayout; colors: TableColors; highlightKitchen: boolean };

function TableSurfaceView({ layout, colors, highlightKitchen }: TableSurfaceProps) {
  const cushionPath = useCushionPath(layout);
  const cloth = layout.toScreen(vec(0, 0));
  const railRadius = RAIL_SIZE * layout.scale * 0.6;
  const diamondOffset = (RAIL_SIZE / 2) * layout.scale;
  const headStringTop = layout.toScreen(vec(HEAD_STRING_X, 0));
  const headStringBottom = layout.toScreen(vec(HEAD_STRING_X, TABLE_WIDTH));

  const diamonds = [
    ...DIAMOND_POSITIONS.map((t) => vec(cloth.x + t * TABLE_LENGTH * layout.scale, diamondOffset)),
    ...DIAMOND_POSITIONS.map((t) =>
      vec(cloth.x + t * TABLE_LENGTH * layout.scale, layout.height - diamondOffset),
    ),
    ...[1, 2, 3].map((quarter) =>
      vec(diamondOffset, cloth.y + (quarter / 4) * TABLE_WIDTH * layout.scale),
    ),
    ...[1, 2, 3].map((quarter) =>
      vec(layout.width - diamondOffset, cloth.y + (quarter / 4) * TABLE_WIDTH * layout.scale),
    ),
  ];

  return (
    <Group>
      <RoundedRect
        x={0}
        y={0}
        width={layout.width}
        height={layout.height}
        r={railRadius}
        color={colors.rail}
      />
      <RoundedRect
        x={2}
        y={2}
        width={layout.width - 4}
        height={layout.height - 4}
        r={railRadius}
        color={colors.railEdge}
        style="stroke"
        strokeWidth={3}
      >
        {colors.railGlow && <BlurMask blur={6} style="solid" />}
      </RoundedRect>
      {colors.railGlow && (
        <RoundedRect
          x={4}
          y={4}
          width={layout.width - 8}
          height={layout.height - 8}
          r={railRadius}
          color={colors.railGlow}
          style="stroke"
          strokeWidth={2}
        >
          <BlurMask blur={5} style="solid" />
        </RoundedRect>
      )}
      <RoundedRect
        x={cloth.x - BALL_RADIUS * layout.scale}
        y={cloth.y - BALL_RADIUS * layout.scale}
        width={(TABLE_LENGTH + 2 * BALL_RADIUS) * layout.scale}
        height={(TABLE_WIDTH + 2 * BALL_RADIUS) * layout.scale}
        r={4}
        color={colors.clothShade}
      />
      <RoundedRect
        x={cloth.x}
        y={cloth.y}
        width={TABLE_LENGTH * layout.scale}
        height={TABLE_WIDTH * layout.scale}
        r={2}
        color={colors.cloth}
      />
      {highlightKitchen && (
        <Rect
          x={cloth.x}
          y={cloth.y}
          width={headStringTop.x - cloth.x}
          height={TABLE_WIDTH * layout.scale}
          color="rgba(255, 255, 255, 0.07)"
        />
      )}
      <Line
        p1={headStringTop}
        p2={headStringBottom}
        color={highlightKitchen ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.12)'}
        strokeWidth={highlightKitchen ? 2 : 1}
      />
      <Path
        path={cushionPath}
        style="stroke"
        strokeWidth={3}
        strokeCap="round"
        color={colors.cushion}
      />
      {POCKETS.map((pocket) => {
        const center = layout.toScreen(pocket.position);
        return (
          <Circle
            key={pocket.id}
            cx={center.x}
            cy={center.y}
            r={pocket.radius * layout.scale * 1.15}
            color={colors.pocket}
          />
        );
      })}
      {diamonds.map((point, index) => (
        <Circle key={index} cx={point.x} cy={point.y} r={2.5} color={colors.diamond} />
      ))}
    </Group>
  );
}

export const TableSurface = memo(TableSurfaceView);
