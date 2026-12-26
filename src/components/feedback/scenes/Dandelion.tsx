import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '@/constants/theme';

const point = (cx: number, cy: number, angle: number, radius: number) =>
  `${(cx + Math.sin(angle) * radius).toFixed(1)} ${(cy - Math.cos(angle) * radius).toFixed(1)}`;

/** Little umbrellas around the heart of the dandelion: a stalk with a fan of hairs at its end. */
function umbrellas(cx: number, cy: number, count: number, radius: number, hair: number, turn = 0) {
  let stalks = '';
  let hairs = '';
  for (let i = 0; i < count; i++) {
    const angle = ((i + turn) / count) * 2 * Math.PI;
    const end = point(cx, cy, angle, radius);
    stalks += `M${point(cx, cy, angle, 4)}L${end}`;
    for (let h = -2; h <= 2; h++) {
      hairs += `M${end}L${point(cx, cy, angle + (h * hair) / 26, radius + hair - Math.abs(h) * 0.9)}`;
    }
  }
  return { stalks, hairs };
}

const HEAD = { x: 44, y: 36 };
const outer = umbrellas(HEAD.x, HEAD.y, 22, 24, 9);
const inner = umbrellas(HEAD.x, HEAD.y, 14, 14, 7, 0.5);

export const DANDELION = { width: 88, height: 138, head: HEAD };

/** A dandelion clock; it stands on the middle of the bottom edge. */
export const Dandelion = memo(function Dandelion({ scale }: { scale: number }) {
  return (
    <Svg width={DANDELION.width * scale} height={DANDELION.height * scale} viewBox={`0 0 ${DANDELION.width} ${DANDELION.height}`}>
      <Defs>
        <RadialGradient id="fluff" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={colors.white} stopOpacity={0.95} />
          <Stop offset="0.7" stopColor={colors.white} stopOpacity={0.6} />
          <Stop offset="1" stopColor={colors.white} stopOpacity={0.1} />
        </RadialGradient>
      </Defs>
      <Path d="M44 138C40 104 41 70 44 38" stroke="#4E9474" strokeWidth={3} strokeLinecap="round" fill="none" />
      <Path d="M43 138C36 122 24 112 8 108C12 114 11 117 9 120C16 120 18 123 18 127C26 126 34 130 43 138Z" fill="#4E9474" />
      <Path d="M44 138C49 120 60 108 78 102C75 108 76 112 79 115C71 116 69 120 69 124C60 124 51 129 44 138Z" fill="#3F8A6B" />
      <Circle cx={HEAD.x} cy={HEAD.y} r={34} fill="url(#fluff)" />
      <Path d={outer.stalks + inner.stalks} stroke="#7FA39E" strokeWidth={0.7} strokeOpacity={0.6} />
      <G stroke={colors.white} strokeWidth={1.1} strokeLinecap="round">
        <Path d={outer.hairs} />
        <Path d={inner.hairs} />
      </G>
      <Circle cx={HEAD.x} cy={HEAD.y} r={5} fill="#B79B78" />
      <Circle cx={HEAD.x - 1.2} cy={HEAD.y - 1.4} r={2} fill="#D8C2A2" />
    </Svg>
  );
});

/** One seed that has let go. */
export const Seed = memo(function Seed({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 1.4} viewBox="0 0 20 28">
      <Path d="M10 12V23" stroke="#7FA39E" strokeWidth={0.9} />
      <Path d="M10 12L1.5 7M10 12L4.5 3.5M10 12L10 1.5M10 12L15.5 3.5M10 12L18.5 7" stroke={colors.white} strokeWidth={1.5} strokeLinecap="round" />
      <Ellipse cx={10} cy={24} rx={1.5} ry={3} fill="#A98F72" />
    </Svg>
  );
});
