import type { AudioPlayer, AudioStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { JOURNEY_END, SONG_DURATION } from './journey';

const AMBIENT = 120; // seconds; every weather loop has to fit in here a whole number of times
const MAX_DRIFT = 0.6; // seconds; a smaller difference with the audio cannot be noticed

const linearTo = (value: Animated.Value, toValue: number, seconds: number) =>
  Animated.timing(value, { toValue, duration: Math.max(0, seconds) * 1000, easing: Easing.linear, useNativeDriver: true });

/**
 * Two native-driven clocks for the landscape:
 * - `time`: the position in the song in seconds, always at the same speed; it goes on after the song
 * - `ambient`: 0 to 120 seconds, over and over, for wind, rain and snow
 */
export function useSongClock(player: AudioPlayer, status: AudioStatus, finished: boolean) {
  const [time] = useState(() => new Animated.Value(0));
  const [ambient] = useState(() => new Animated.Value(0));
  const [ambientPosition] = useState(() => ({ current: 0 }));
  const startedRef = useRef<{ at: number; position: number } | null>(null); // where the clock started, and when
  const [afterSong, setAfterSong] = useState(0); // seconds since the end of the song

  const { playing, currentTime } = status;

  const run = useCallback(
    (position: number) => {
      startedRef.current = { at: Date.now(), position };
      time.setValue(position);
      linearTo(time, JOURNEY_END, JOURNEY_END - position).start();
    },
    [time],
  );

  // Stop together with the audio, also when a phone call interrupts it. After the song the landscape goes on.
  const moving = playing || finished;
  useEffect(() => {
    if (!moving) return;
    return () => {
      time.stopAnimation();
      startedRef.current = null;
    };
  }, [moving, time]);

  // Start when the audio really plays, and correct the clock only if it is clearly off (after an interruption).
  useEffect(() => {
    if (!playing || currentTime <= 0) return;
    const started = startedRef.current;
    const position = player.currentTime;
    const clock = started ? started.position + (Date.now() - started.at) / 1000 : null;
    if (clock === null || Math.abs(clock - position) > MAX_DRIFT) run(position);
  }, [playing, currentTime, player, run]);

  useEffect(() => {
    if (!finished) return;
    const start = Date.now();
    const timer = setInterval(() => setAfterSong((Date.now() - start) / 1000), 1000);
    return () => {
      clearInterval(timer);
      setAfterSong(0);
    };
  }, [finished]);

  // The weather also stands still when the song is paused.
  useEffect(() => {
    if (!moving) return;
    let active = true;
    const loop = () => {
      linearTo(ambient, AMBIENT, AMBIENT - ambientPosition.current).start(({ finished: done }) => {
        if (!done || !active) return;
        ambientPosition.current = 0;
        ambient.setValue(0);
        loop();
      });
    };
    loop();
    return () => {
      active = false;
      ambient.stopAnimation((value) => {
        ambientPosition.current = value;
      });
    };
  }, [moving, ambient, ambientPosition]);

  const position = Math.min(JOURNEY_END, finished ? SONG_DURATION + afterSong : currentTime);
  return { time, ambient, position };
}
