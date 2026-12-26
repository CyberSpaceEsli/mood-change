import { memo, useMemo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { during, wave } from './animation';
import { JOURNEY_END } from './journey';
import { VIEW_STEP, type Stage } from './Scenery';

const FIRST_FLIGHT = 148; // seconds; the middle of the spring

type Distance = 'near' | 'far';
type Flight = { key: string; distance: Distance; start: number; duration: number; y: number; birds: { x: number; y: number }[] };

// Birds in the distance are smaller, paler and slower, like the rest of the landscape.
const looks = {
  near: { size: 40, wing: '#4F8582', body: '#2F6B6A', opacity: 0.9 },
  far: { size: 14, wing: '#7FA39E', body: '#6E9590', opacity: 0.75 },
};

const formations: Record<Distance, Flight['birds'][]> = {
  near: [
    [{ x: 0, y: 0 }, { x: -46, y: 24 }, { x: -78, y: -14 }],
    [{ x: 0, y: 0 }, { x: -52, y: -22 }],
    [{ x: 0, y: 0 }, { x: -40, y: 26 }, { x: -72, y: -8 }, { x: -118, y: 18 }],
  ],
  far: [
    [{ x: 0, y: 0 }, { x: -17, y: -8 }, { x: -18, y: 9 }, { x: -35, y: -15 }, { x: -37, y: 18 }],
    [{ x: 0, y: 0 }, { x: -17, y: 8 }, { x: -18, y: -9 }, { x: -35, y: 16 }, { x: -36, y: -17 }, { x: -54, y: 25 }, { x: -73, y: 33 }],
  ],
};

/** Every flight crosses the sky once, from left to right; near and distant birds take turns. */
const flights: Flight[] = [];
for (let start = FIRST_FLIGHT, i = 0; start < JOURNEY_END; start += 9 + (i % 3) * 3, i++) {
  const distance: Distance = i % 2 === 0 ? 'near' : 'far';
  const options = formations[distance];
  flights.push({
    key: `flight${i}`,
    distance,
    start,
    duration: distance === 'near' ? 19 + (i % 3) * 2 : 36 + (i % 4) * 3,
    y: distance === 'near' ? 250 + ((i * 67) % 170) : 330 + ((i * 41) % 90),
    birds: options[Math.floor(i / 2) % options.length],
  });
}

// Four quick wing beats and then a glide, in a loop of FLAP seconds. 1 = wings up, -0.55 = wings down.
const FLAP = 4;
const beats = [[0, 0.45], [0.2, 1], [0.45, -0.55], [0.7, 1], [0.95, -0.55], [1.2, 1], [1.45, -0.55], [1.7, 1], [1.95, -0.5], [2.4, 0.45], [4, 0.45]];

const Bird = memo(function Bird({ ambient, distance, scale, phase }: { ambient: Animated.Value; distance: Distance; scale: number; phase: number }) {
  const { size, wing, body } = looks[distance];
  const animated = useMemo(() => {
    const loop = Animated.modulo(Animated.add(ambient, phase * 1.3), FLAP);
    return {
      wings: { transform: [{ scaleY: during(loop, beats.map(([at, value]) => [at, value])) }] },
      float: { transform: [{ translateY: Animated.multiply(wave(Animated.modulo(ambient, 6), 6, phase * 0.3), size * 0.18 * scale) }] },
    };
  }, [ambient, phase, size, scale]);
  const box = { width: size * scale, height: size * 0.6 * scale };
  return (
    <Animated.View style={animated.float}>
      {/* the wings move around the middle of the picture, where the body is */}
      <Animated.View style={animated.wings}>
        <Svg {...box} viewBox="0 0 50 30">
          <Path d="M25 13C20 5 11 1 1 4C11 5 18 11 23 18Z" fill={wing} />
          <Path d="M25 13C30 5 39 1 49 4C39 5 32 11 27 18Z" fill={wing} />
        </Svg>
      </Animated.View>
      <View style={styles.body}>
        <Svg {...box} viewBox="0 0 50 30">
          <Path d="M14 17L9 14.5L16 14.5C21 12.6 28 12.4 32 13.2C34 11.8 36.6 12.2 37.4 13.8L40.5 14.8L37 15.6C34 18.6 23 19 14 17Z" fill={body} />
        </Svg>
      </View>
    </Animated.View>
  );
});

const FlightView = memo(function FlightView({ flight, time, ambient, scale, width }: { flight: Flight; scale: number; width: number } & Pick<Stage, 'time' | 'ambient'>) {
  const { start, duration, y, distance, birds } = flight;
  const animated = useMemo(
    () => ({
      opacity: looks[distance].opacity,
      transform: [
        { translateX: during(time, [[start, -40 * scale], [start + duration, (width + 140) * scale]]) },
        { translateY: during(time, [[start, 16 * scale], [start + duration, -22 * scale]]) }, // slowly climbing
      ],
    }),
    [time, start, duration, distance, scale, width],
  );
  return (
    <Animated.View style={[styles.flight, { top: y * scale }, animated]}>
      {birds.map((bird, i) => (
        <View key={i} style={[styles.flight, { left: bird.x * scale, top: bird.y * scale }]}>
          <Bird ambient={ambient} distance={distance} scale={scale} phase={i} />
        </View>
      ))}
    </Animated.View>
  );
});

/** Birds in the sky, from the middle of the spring until the end of the summer. */
export function Birds({ distance, stage }: { distance: Distance; stage: Stage }) {
  const { time, ambient, scale, width, step } = stage;
  const now = step * VIEW_STEP;
  return flights
    .filter((flight) => flight.distance === distance && now + 3 >= flight.start && now <= flight.start + flight.duration + 1)
    .map((flight) => <FlightView key={flight.key} flight={flight} time={time} ambient={ambient} scale={scale} width={width} />);
}

const styles = StyleSheet.create({
  flight: {
    position: 'absolute',
    left: 0,
  },
  body: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
