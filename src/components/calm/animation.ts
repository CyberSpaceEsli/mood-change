import type { Animated } from 'react-native';

type Value = {
  interpolate: (config: { inputRange: number[]; outputRange: number[]; extrapolate?: 'clamp' }) => Animated.AnimatedInterpolation<number>;
};

/** A value that follows the song: `keys` is a list of [second, value]. */
export const during = (time: Value, keys: [second: number, value: number][]) =>
  time.interpolate({
    inputRange: keys.map(([second]) => second),
    outputRange: keys.map(([, value]) => value),
    extrapolate: 'clamp',
  });

const STEPS = Array.from({ length: 17 }, (_, i) => i / 16);

/** A smooth wave from -1 to 1 over a loop that runs from 0 to `period`. */
export const wave = (loop: Value, period: number, phase = 0) =>
  loop.interpolate({
    inputRange: STEPS.map((step) => step * period),
    outputRange: STEPS.map((step) => Math.sin((step + phase) * 2 * Math.PI)),
  });
