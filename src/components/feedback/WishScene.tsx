import { memo, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { DandelionScene } from './scenes/DandelionScene';
import { LOOP } from './scenes/parts';

/** A clock that runs from 0 to LOOP seconds, again and again. */
function useLoop() {
  const [clock] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(clock, { toValue: LOOP, duration: LOOP * 1000, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [clock]);
  return clock;
}

type WishSceneProps = {
  width: number;
  height: number;
};

/** The living picture of a feedback card. Fills its box; the parent clips it. */
export const WishScene = memo(function WishScene({ width, height }: WishSceneProps) {
  const clock = useLoop();
  return (
    <View
      style={[styles.scene, { width, height }]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <DandelionScene clock={clock} width={width} height={height} wide={width > height * 1.5} />
    </View>
  );
});

const styles = StyleSheet.create({
  scene: {
    overflow: 'hidden',
    backgroundImage: 'linear-gradient(#BFE0DF, #F1F6EA)', // sky
  },
});
