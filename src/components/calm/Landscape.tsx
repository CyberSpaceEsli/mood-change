import { memo } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Birds } from './Birds';
import { STAGE_HEIGHT } from './journey';
import { Clouds, FrontLayer, GroundLayer, HillsLayer, Mountains, type Stage } from './Scenery';
import { Drifting, Mist, Rain, Rainbow, Sky, Snow, Sun } from './Weather';

type LandscapeProps = {
  time: Animated.Value;
  ambient: Animated.Value;
  step: number; // the song position in steps of VIEW_STEP seconds
};

// How dense the mist is: some in the storm, most in the winter, a little on a fresh spring morning.
const mist: [number, number][] = [[0, 0.45], [40, 0.55], [80, 0.8], [112, 0.8], [140, 0.35], [168, 0.55], [190, 0.1], [230, 0.1], [256, 0.3]];

/** The scrolling landscape with its weather, drawn from back to front. */
export const Landscape = memo(function Landscape({ time, ambient, step }: LandscapeProps) {
  const window = useWindowDimensions();
  const scale = window.height / STAGE_HEIGHT;
  const stage: Stage = { time, ambient, step, scale, width: window.width / scale };

  return (
    <View style={styles.landscape} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Sky time={time} />
      <Sun time={time} scale={scale} />
      <Rainbow stage={stage} />
      <Mountains layer="ridge" stage={stage} />
      <Clouds layer="cloudFar" stage={stage} />
      <Birds distance="far" stage={stage} />
      <Mountains layer="far" stage={stage} />
      <Mist stage={stage} y={600} height={120} opacity={mist} period={120} phase={0.25} />
      <Mountains layer="mid" stage={stage} />
      <Clouds layer="cloud" stage={stage} />
      <Birds distance="near" stage={stage} />
      <Mist stage={stage} y={640} height={130} opacity={mist} period={60} />
      <HillsLayer stage={stage} />
      <Mist stage={stage} y={700} height={110} opacity={mist} period={40} phase={0.5} />
      <GroundLayer stage={stage} />
      <Drifting stage={stage} />
      <FrontLayer stage={stage} />
      <Rain stage={stage} />
      <Snow stage={stage} />
    </View>
  );
});

const styles = StyleSheet.create({
  landscape: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden', // the scenery is much wider than the screen
  },
});
