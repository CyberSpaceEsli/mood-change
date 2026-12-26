import type { ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { wave } from '@/components/calm/animation';

export const LOOP = 24; // seconds; every movement has a period that fits into it a whole number of times

export type SceneProps = {
  clock: Animated.Value; // runs from 0 to LOOP, again and again
  width: number;
  height: number;
  wide: boolean; // the low picture on a card, instead of the round one
};

/** Size of one drawing unit, so plants fit in the round and in the wide picture. */
export const unitOf = ({ height, wide }: Pick<SceneProps, 'height' | 'wide'>) => (height / 230) * (wide ? 1.28 : 1.12);

/** Moves around its base, like a plant in a light breeze. */
export const sway = (clock: Animated.Value, degrees: number, phase = 0, period = 4.8) => ({
  transformOrigin: '50% 100%',
  transform: [
    {
      rotate: wave(Animated.modulo(clock, period), period, phase).interpolate({
        inputRange: [-1, 1],
        outputRange: [`${-degrees}deg`, `${degrees}deg`],
      }),
    },
  ],
});

/** Goes softly back and forth between two values. */
export const breathe = (clock: Animated.Value, period: number, from: number, to: number, phase = 0) =>
  wave(Animated.modulo(clock, period), period, phase).interpolate({ inputRange: [-1, 1], outputRange: [from, to] });

type LandProps = Pick<SceneProps, 'width' | 'height' | 'wide'> & {
  far: string;
  middle: string;
  front: readonly [top: string, bottom: string];
  children?: ReactNode; // drawn on the land, in a box of 358 x 160
};

/** Three rows of hills. A wide picture shows less ground, so there is room for the sky. */
export function Land({ width, height, wide, far, middle, front, children }: LandProps) {
  return (
    <View style={[styles.layer, { top: wide ? height * 0.16 : 0 }]}>
      <Svg width={width} height={height} viewBox="0 0 358 160" preserveAspectRatio="xMidYMax slice">
        <Defs>
          <LinearGradient id="front" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={front[0]} />
            <Stop offset="1" stopColor={front[1]} />
          </LinearGradient>
        </Defs>
        <Path d="M0 92C50 70 104 80 150 90S262 62 358 84V160H0Z" fill={far} />
        <Path d="M0 112C80 98 140 114 200 107S300 96 358 106V160H0Z" fill={middle} />
        <Path d="M0 128C70 118 150 132 220 126S320 118 358 124V160H0Z" fill="url(#front)" />
        {children}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
