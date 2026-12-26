import { memo, useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import SunSvg from '../../../assets/icons/sun-moody.svg';

import { during, wave } from './animation';
import { DIRECTION, JOURNEY_END, STAGE_HEIGHT } from './journey';
import { VIEW_STEP, type Stage } from './Scenery';

import { colors } from '@/constants/theme';

type Keys = [second: number, value: number][];

/** Only mount an effect while it can be seen. `ahead`: not everything at the same moment, that would stutter. */
const isActive = (step: number, from: number, to: number, ahead = 4) => step * VIEW_STEP + ahead >= from && step * VIEW_STEP <= to + 1;

// ---------------------------------------------------------------- sky

// Each sky fades in over the previous one.
const skies: { fade: [from: number, to: number]; gradient: string }[] = [
  { fade: [32, 56], gradient: 'linear-gradient(#C5D3D5, #EFECDF)' }, // the storm calms down
  { fade: [54, 80], gradient: 'linear-gradient(#D0DEE7, #F5F8F9)' }, // winter
  { fade: [116, 142], gradient: 'linear-gradient(#BFE4E6, #F6FBEE)' }, // spring
  { fade: [154, 166], gradient: 'linear-gradient(#CBDEDF, #EFF5EC)' }, // a fresh shower
  { fade: [180, 196], gradient: 'linear-gradient(#B9E3EA, #FFF8DC)' }, // summer
  { fade: [222, 254], gradient: 'linear-gradient(#CBE4DF, #FFE6B3)' }, // a long summer evening
];

export function Sky({ time }: { time: Animated.Value }) {
  const layers = useMemo(() => skies.map((sky) => ({ ...sky, opacity: during(time, [[sky.fade[0], 0], [sky.fade[1], 1]]) })), [time]);
  return (
    <View style={[StyleSheet.absoluteFill, styles.stormSky]}>
      {layers.map(({ gradient, opacity }) => (
        <Animated.View key={gradient} style={[StyleSheet.absoluteFill, { backgroundImage: gradient, opacity }]} />
      ))}
    </View>
  );
}

// ---------------------------------------------------------------- sun and rainbow

const SUN = 162; // the size at which the picture is sharp
const GLOW = 460;

export const Sun = memo(function Sun({ time, scale }: { time: Animated.Value; scale: number }) {
  const animated = useMemo(
    () => ({
      // pale in the winter, fresh in the spring, hidden by the shower and bright in the summer
      opacity: during(time, [[84, 0], [92, 0.4], [112, 0.4], [138, 0.9], [154, 0.9], [164, 0], [180, 0], [194, 1]]),
      translateY: during(time, [[84, 400], [112, 370], [142, 270], [164, 265], [166, 400], [178, 400], [196, 255], [214, 235], [258, 400], [300, 460]].map(([t, y]) => [t, y * scale])),
      glow: during(time, [[84, 0.2], [112, 0.3], [140, 0.7], [180, 0.5], [204, 1]]),
    }),
    [time, scale],
  );
  const glow = GLOW * scale;
  const sun = SUN * scale;
  return (
    <Animated.View style={[styles.sun, { opacity: animated.opacity, transform: [{ translateY: animated.translateY }] }]}>
      <Animated.View style={{ position: 'absolute', top: -glow / 2, opacity: animated.glow }}>
        <Svg width={glow} height={glow} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="warmth" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFE7A0" stopOpacity={0.6} />
              <Stop offset="1" stopColor="#FFE7A0" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#warmth)" />
        </Svg>
      </Animated.View>
      <View style={{ position: 'absolute', top: -sun / 2 }}>
        <SunSvg width={sun} height={sun} />
      </View>
    </Animated.View>
  );
});

const rainbowBands = ['#F2B8A8', '#F8D2A0', '#FAE6A8', '#BFE3C2', '#A9D5DC', '#C3C6E4'];

export const Rainbow = memo(function Rainbow({ stage }: { stage: Stage }) {
  const { time, scale, width } = stage;
  const opacity = useMemo(() => during(time, [[184, 0], [194, 0.65], [208, 0.65], [220, 0]]), [time]);
  if (!isActive(stage.step, 184, 220)) return null;
  const radius = 330;
  return (
    <Animated.View style={[styles.layer, { opacity, top: (640 - radius) * scale, left: (width * 0.32 - radius) * scale }]}>
      <Svg width={radius * 2 * scale} height={radius * scale} viewBox={`0 0 ${radius * 2} ${radius}`}>
        {rainbowBands.map((color, i) => {
          const r = radius - 6 - i * 10;
          return (
            <Path key={color} d={`M${radius - r} ${radius}A${r} ${r} 0 0 1 ${radius + r} ${radius}`} stroke={color} strokeWidth={10.5} strokeOpacity={0.75} fill="none" />
          );
        })}
      </Svg>
    </Animated.View>
  );
});

// ---------------------------------------------------------------- mist

type MistProps = { stage: Stage; y: number; height: number; opacity: Keys; period: number; phase?: number };

export function Mist({ stage, y, height, opacity, period, phase = 0 }: MistProps) {
  const { time, ambient, scale, width } = stage;
  const animated = useMemo(
    () => ({
      opacity: during(time, opacity),
      transform: [{ translateX: Animated.multiply(wave(Animated.modulo(ambient, period), period, phase), 0.16 * width * scale) }],
    }),
    [time, ambient, opacity, period, phase, width, scale],
  );
  const size = { width: width * 1.9 * scale, height: height * scale };
  return (
    <Animated.View style={[styles.layer, { top: (y - height / 2) * scale, left: -width * 0.45 * scale }, animated]}>
      <Svg {...size} viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="mist" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#FBFDFC" stopOpacity={0.95} />
            <Stop offset="0.5" stopColor="#FBFDFC" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#FBFDFC" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={50} cy={50} rx={50} ry={50} fill="url(#mist)" />
      </Svg>
    </Animated.View>
  );
}

// ---------------------------------------------------------------- rain and snow

/** Scattered positions that look random but are spread evenly. */
const scatter = (count: number, width: number, height: number, seed: number) =>
  Array.from({ length: count }, (_, i) => ({
    x: ((i * 0.618034 + seed) % 1) * width,
    y: ((i + 0.5) / count) * height,
    size: 0.7 + ((i * 0.37 + seed) % 1) * 0.6,
  }));

type FallKind = 'streak' | 'drop' | 'snow';
type FallProps = {
  stage: Stage;
  kind: FallKind;
  count: number;
  period: number; // seconds to fall down one screen
  size: number;
  opacity: Keys;
  slant?: number; // degrees, blown by the wind
};

/** One drop or flake. Plain views, because a drawing as large as the screen takes a lot of memory. */
function Particle({ kind, x, y, size, scale, yellow }: { kind: FallKind; x: number; y: number; size: number; scale: number; yellow: boolean }) {
  const place = { position: 'absolute', left: x * scale, top: y * scale } as const;
  if (kind === 'snow') {
    const diameter = 6.8 * size * scale;
    return <View style={[place, { width: diameter, height: diameter, borderRadius: diameter / 2, backgroundColor: colors.white }]} />;
  }
  if (kind === 'streak') {
    return <View style={[place, { width: 1.8 * scale, height: 24 * size * scale, borderRadius: scale, backgroundColor: colors.forest, opacity: 0.42 }]} />;
  }
  // the drop of the mood cloud: a circle with one sharp corner, pointing up
  const side = 7.4 * size * scale;
  return (
    <View
      style={[
        place,
        {
          width: side,
          height: side,
          borderRadius: side / 2,
          borderTopLeftRadius: side * 0.08,
          backgroundColor: yellow ? colors.yellow : colors.forest,
          opacity: yellow ? 0.9 : 0.5,
          transform: [{ scaleY: 1.35 }, { rotate: '45deg' }],
        },
      ]}
    />
  );
}

/** Two copies of the same sheet above each other fall down in an endless loop. */
function Fall({ stage, kind, count, period, size, opacity, slant = 0 }: FallProps) {
  const { time, ambient, scale } = stage;
  const margin = slant ? 140 : 24; // units outside the screen, so no edge can be seen
  const width = stage.width + 2 * margin;
  const height = STAGE_HEIGHT + 2 * margin;
  const animated = useMemo(() => {
    const loop = Animated.modulo(ambient, period);
    return {
      opacity: during(time, opacity),
      transform: [
        { translateY: loop.interpolate({ inputRange: [0, period], outputRange: [-height * scale, 0] }) },
        { translateX: kind === 'snow' ? Animated.multiply(wave(loop, period), 14 * scale) : 0 },
      ],
    };
  }, [time, ambient, scale, kind, period, opacity, height]);
  const items = useMemo(() => scatter(count, width, height, size), [count, width, height, size]);
  const frame = { width: width * scale, height: height * scale };
  return (
    <View style={[styles.layer, frame, { left: -margin * scale, top: -margin * scale, transform: [{ rotate: `${-slant * DIRECTION}deg` }] }]}>
      <Animated.View style={animated}>
        {[0, 1].map((copy) => (
          <View key={copy} style={frame}>
            {items.map((item, i) => (
              <Particle key={i} kind={kind} x={item.x} y={item.y} size={item.size * size} scale={scale} yellow={i % 6 === 3} />
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const storm: Keys = [[0, 1], [28, 1], [50, 0]];
const autumnRain: Keys = [[0, 0.9], [36, 0.8], [58, 0]];
const snowfall: Keys = [[52, 0], [70, 1], [102, 1], [122, 0]];
const springShower: Keys = [[154, 0], [163, 1], [174, 1], [186, 0]];

export function Rain({ stage }: { stage: Stage }) {
  return (
    <>
      {isActive(stage.step, 0, 58) && (
        <>
          <Fall stage={stage} kind="streak" count={110} period={1.2} size={0.8} opacity={storm} slant={16} />
          <Fall stage={stage} kind="drop" count={26} period={2} size={1} opacity={autumnRain} slant={13} />
        </>
      )}
      {isActive(stage.step, 154, 186, 3) && <Fall stage={stage} kind="drop" count={22} period={5} size={0.7} opacity={springShower} />}
      {isActive(stage.step, 154, 186, 2) && <Fall stage={stage} kind="drop" count={14} period={4} size={1.05} opacity={springShower} />}
    </>
  );
}

export function Snow({ stage }: { stage: Stage }) {
  return (
    <>
      {isActive(stage.step, 52, 122, 3) && <Fall stage={stage} kind="snow" count={40} period={20} size={0.65} opacity={snowfall} />}
      {isActive(stage.step, 52, 122, 1) && <Fall stage={stage} kind="snow" count={28} period={12} size={1.15} opacity={snowfall} />}
    </>
  );
}

// ---------------------------------------------------------------- leaves, petals and seeds in the wind

type Drifter = { y: number; period: number; offset: number; size: number; color: string };
type Drift = { from: number; to: number; opacity: Keys; swing: number; turns: number; shape: 'leaf' | 'seed'; items: Drifter[] };

const drifters = (count: number, periods: number[], size: number, palette: string[]): Drifter[] =>
  Array.from({ length: count }, (_, i) => {
    const period = periods[i % periods.length];
    return {
      y: 210 + ((i * 0.618) % 1) * 520,
      period,
      offset: ((i * 0.37) % 1) * period,
      size: size * (0.75 + ((i * 0.53) % 1) * 0.6),
      color: palette[i % palette.length],
    };
  });

const drifts: Drift[] = [
  // the storm takes the autumn leaves along
  { from: 0, to: 66, opacity: [[0, 1], [40, 1], [66, 0]], swing: 46, turns: 3, shape: 'leaf', items: drifters(15, [3, 4, 5, 3.75, 6], 16, ['#DB9A5E', '#E9BE66', '#C97F55', '#F0D08A']) },
  // blossom in the spring
  { from: 134, to: 188, opacity: [[134, 0], [146, 1], [172, 1], [188, 0]], swing: 34, turns: 1, shape: 'leaf', items: drifters(9, [12, 15, 10], 9, ['#F6CCD3', '#FFF3F3', '#F1B9C4']) },
  // fluffy seeds in the summer
  { from: 200, to: JOURNEY_END, opacity: [[200, 0], [212, 0.9]], swing: 40, turns: 0, shape: 'seed', items: drifters(10, [20, 24, 15], 7, ['#FFFFFF', '#FFF7DC']) },
];

function DriftingItem({ stage, item, drift }: { stage: Stage; item: Drifter; drift: Drift }) {
  const { ambient, scale, width } = stage;
  const { period, offset, size, color, y } = item;
  const { swing, turns, shape } = drift;
  const transform = useMemo(() => {
    const loop = Animated.modulo(Animated.add(ambient, offset), period);
    const across = [-30 * scale, (width + 30) * scale];
    return [
      { translateX: loop.interpolate({ inputRange: [0, period], outputRange: DIRECTION === 1 ? across : across.reverse() }) },
      { translateY: Animated.multiply(wave(loop, period, offset), swing * scale) },
      { rotate: loop.interpolate({ inputRange: [0, period], outputRange: ['0deg', `${turns * 360}deg`] }) },
    ];
  }, [ambient, scale, width, period, offset, swing, turns]);
  const side = size * scale;
  return (
    <Animated.View style={[styles.layer, { left: 0, top: y * scale, transform }]}>
      {shape === 'seed' ? (
        <View style={{ width: side, height: side, borderRadius: side / 2, backgroundColor: color }} />
      ) : (
        <Svg width={side} height={side} viewBox="0 0 20 20">
          <Path d="M2 18C1 8 8 1 18 2C19 12 12 19 2 18Z" fill={color} />
          <Path d="M2 18L13 7" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.2} strokeLinecap="round" />
        </Svg>
      )}
    </Animated.View>
  );
}

function DriftLayer({ stage, drift }: { stage: Stage; drift: Drift }) {
  const { time } = stage;
  const opacity = useMemo(() => during(time, drift.opacity), [time, drift]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      {drift.items.map((item, i) => (
        <DriftingItem key={i} stage={stage} item={item} drift={drift} />
      ))}
    </Animated.View>
  );
}

export function Drifting({ stage }: { stage: Stage }) {
  return drifts.map((drift) => isActive(stage.step, drift.from, drift.to) && <DriftLayer key={drift.from} stage={stage} drift={drift} />);
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
  },
  sun: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  stormSky: {
    backgroundImage: 'linear-gradient(#9FB3B8, #DDDCCB)',
  },
});
