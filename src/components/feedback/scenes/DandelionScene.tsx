import { useMemo } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Circle, G } from 'react-native-svg';

import SunSvg from '../../../../assets/icons/sun-sunny.svg';

import { Dandelion, DANDELION, Seed } from './Dandelion';
import { breathe, Land, type SceneProps, sway, unitOf } from './parts';

import { during, wave } from '@/components/calm/animation';
import { PlantDrawing } from '@/components/calm/Plants';
import { colors } from '@/constants/theme';

const FLIGHT = 12; // seconds
const SEEDS = [
  { start: 0, rise: 0.34, size: 15 },
  { start: 0.22, rise: 0.12, size: 12 },
  { start: 0.41, rise: 0.46, size: 11 },
  { start: 0.6, rise: 0.22, size: 14 },
  { start: 0.8, rise: 0.02, size: 10 },
];

/** A dandelion that lets its seeds go, one by one. */
export function DandelionScene(props: SceneProps) {
  const { clock, width, height, wide } = props;
  const unit = unitOf(props);
  const plantX = width * (wide ? 0.24 : 0.4);
  const groundY = height * (wide ? 0.97 : 0.89);
  const headY = groundY - (DANDELION.height - DANDELION.head.y) * unit;
  const sun = height * (wide ? 1.45 : 1.15); // including its glow

  const animated = useMemo(() => {
    const climb = height * (wide ? 0.7 : 1); // the seeds stay inside a wide, low picture
    return {
      plant: sway(clock, 2.6),
      small: sway(clock, 3.4, 0.2),
      flowers: sway(clock, 3, 0.45),
      sun: { transform: [{ translateY: breathe(clock, 8, -2.5, 2.5) }] },
      seeds: SEEDS.map(({ start, rise }) => {
        const flight = Animated.modulo(Animated.add(clock, start * FLIGHT), FLIGHT);
        const at = (part: number) => part * FLIGHT;
        return {
          opacity: during(flight, [[0, 0], [at(0.08), 1], [at(0.75), 1], [at(1), 0]]),
          transform: [
            { translateX: during(flight, [[0, 0], [at(0.15), width * 0.05], [at(1), width * (wide ? 0.72 : 0.6)]]) },
            { translateY: during(flight, [[0, 0], [at(0.3), -climb * rise * 0.55], [at(0.65), -climb * rise * 0.8], [at(1), -climb * rise]]) },
            { translateY: Animated.multiply(wave(Animated.modulo(clock, 6), 6, start), height * 0.025) },
            { rotate: flight.interpolate({ inputRange: [0, at(0.5), at(1)], outputRange: ['10deg', '32deg', '14deg'] }) },
          ],
        };
      }),
    };
  }, [clock, width, height, wide]);

  return (
    <>
      <Animated.View style={[styles.layer, { left: width * 0.74 - sun / 2, top: height * (wide ? 0.33 : 0.3) - sun / 2 }, animated.sun]}>
        <SunSvg width={sun} height={sun} />
      </Animated.View>
      <Land {...{ width, height, wide }} far="#C6E2D3" middle="#A9D5B9" front={['#9CCFA5', '#74B48E']}>
        <G fill={colors.yellow}>
          {[[132, 140, 2], [204, 137, 1.7], [228, 147, 2.4], [262, 134, 1.6], [300, 141, 2.1], [334, 133, 1.5], [22, 137, 1.7]].map(([x, y, r]) => (
            <Circle key={x} cx={x} cy={y} r={r} />
          ))}
        </G>
      </Land>
      <Animated.View style={[styles.layer, { left: plantX + height * 0.34, top: groundY - 44 * unit - height * 0.02 }, animated.flowers]}>
        <PlantDrawing kind="springFlowers" scale={unit * 0.85} />
      </Animated.View>
      <Animated.View
        style={[
          styles.layer,
          { left: plantX - height * 0.32 - DANDELION.width * unit * 0.25, top: groundY - DANDELION.height * unit * 0.52 - height * 0.03 },
          animated.small,
        ]}
      >
        <Dandelion scale={unit * 0.52} />
      </Animated.View>
      <Animated.View style={[styles.layer, { left: plantX - (DANDELION.width * unit) / 2, top: groundY - DANDELION.height * unit }, animated.plant]}>
        <Dandelion scale={unit} />
      </Animated.View>
      {SEEDS.map(({ start, size }, i) => {
        const seedSize = size * unit * 1.1;
        return (
          <Animated.View key={start} style={[styles.layer, { left: plantX + 8 * unit, top: headY - seedSize }, animated.seeds[i]]}>
            <Seed size={seedSize} />
          </Animated.View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
  },
});
