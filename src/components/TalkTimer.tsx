import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import ClockSvg from '../../assets/icons/clock.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type TalkTimerProps = {
  minutes?: number;
};

export function TalkTimer({ minutes = 5 }: TalkTimerProps) {
  const [seconds, setSeconds] = useState(minutes * 60);
  const [running, setRunning] = useState(false);

  // counts down once a second while running, stops at 0:00
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (seconds === 0) setSeconds(minutes * 60); // start over after it ran out
    setRunning(!running);
  };

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <View style={styles.pill}>
      <View style={styles.time}>
        <ClockSvg width={18} height={18} color={colors.ink900} />
        <AppText variant="heading" style={styles.digits}>
          {time}
        </AppText>
        <AppText variant="small" style={styles.unit}>
          min
        </AppText>
      </View>
      <View style={styles.divider} />
      <Pressable
        onPress={toggle}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={running ? 'Pause timer' : 'Start timer'}
      >
        <Svg width={20} height={20} viewBox="0 0 20 20">
          {running ? (
            <>
              <Rect x={5.5} y={4.5} width={3} height={11} rx={1.5} fill={colors.forest} />
              <Rect x={11.5} y={4.5} width={3} height={11} rx={1.5} fill={colors.forest} />
            </>
          ) : (
            <Path
              d="M6.5 4.6V15.4a.9.9 0 0 0 1.4.8l8-5.4a.9.9 0 0 0 0-1.6l-8-5.4a.9.9 0 0 0-1.4.8Z"
              fill={colors.forest}
            />
          )}
        </Svg>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14, // space between the time, the divider and the play button
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.stepIdleOutline,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  digits: {
    fontVariant: ['tabular-nums'], // the time doesn't jump while counting
  },
  unit: {
    color: colors.ink600,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: colors.stepIdleOutline,
  },
});
