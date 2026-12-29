import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PauseSvg from '../../assets/icons/pause.svg';
import PlaySvg from '../../assets/icons/play.svg';

import { AppText } from '@/components/AppText';
import { during } from '@/components/calm/animation';
import { captions } from '@/components/calm/journey';
import { Landscape } from '@/components/calm/Landscape';
import { VIEW_STEP } from '@/components/calm/Scenery';
import { useSongClock } from '@/components/calm/useSongClock';
import { TabBar } from '@/components/TabBar';
import { colors, spacing, typography } from '@/constants/theme';

const MENU_TIME = 4000; // the menu fades out after this time without a touch
const CAPTION_FADE = 0.6; // seconds

function KeepAwake() {
  useKeepAwake();
  return null;
}

function Captions({ time }: { time: Animated.Value }) {
  const lines = useMemo(
    () =>
      captions.map(({ text, start, end }) => ({
        text,
        opacity: during(time, [[start - 0.2, 0], [start - 0.2 + CAPTION_FADE, 1], [end - CAPTION_FADE, 1], [end, 0]]),
      })),
    [time],
  );
  return lines.map(({ text, opacity }) => (
    <Animated.Text key={text} style={[styles.caption, { opacity }]}>
      {text}
    </Animated.Text>
  ));
}

/** Plays the calm song while a landscape slowly passes by: from an autumn storm to the summer. */
export function CalmJourney() {
  const insets = useSafeAreaInsets();
  const player = useAudioPlayer(require('../../assets/audio/calm-after-outburst.m4a'), { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [finished, setFinished] = useState(false);
  const [menuVisible, setMenuVisible] = useState(true);
  const [touches, setTouches] = useState(0); // every touch restarts the menu timer
  const [menuOpacity] = useState(() => new Animated.Value(1));
  const [appear] = useState(() => new Animated.Value(0));
  const { time, ambient, position } = useSongClock(player, status, finished);
  const started = position > 0;
  const { playing, didJustFinish } = status;

  // Start right away, also when the iPhone's silent switch is on. The player stops when the screen is left.
  useEffect(() => {
    let left = false;
    const start = () => {
      if (!left) player.play();
    };
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false, interruptionMode: 'doNotMix' }).then(start, start);
    return () => {
      left = true;
    };
  }, [player]);

  // The landscape softly appears when the song starts.
  useEffect(() => {
    if (started) Animated.timing(appear, { toValue: 1, duration: 1200, useNativeDriver: true }).start();
  }, [started, appear]);

  if (didJustFinish && !finished) setFinished(true);

  // The menu fades out during the song and stays when the song is paused or finished.
  const showMenu = menuVisible || !playing;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setMenuVisible(false), MENU_TIME);
    return () => clearTimeout(timer);
  }, [playing, touches]);

  useEffect(() => {
    Animated.timing(menuOpacity, { toValue: showMenu ? 1 : 0, duration: showMenu ? 250 : 900, useNativeDriver: true }).start();
  }, [showMenu, menuOpacity]);

  const wakeMenu = () => {
    setMenuVisible(true);
    setTouches((count) => count + 1);
  };

  const toggle = () => {
    wakeMenu();
    if (playing) player.pause();
    else player.play();
  };

  const playAgain = async () => {
    wakeMenu();
    await player.seekTo(0);
    setFinished(false);
    player.play();
  };








  return (
    <View style={styles.screen}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: appear }]}>
        <Landscape time={time} ambient={ambient} step={Math.floor(position / VIEW_STEP)} />
      </Animated.View>

      <Pressable style={StyleSheet.absoluteFill} onPress={wakeMenu} accessibilityRole="button" accessibilityLabel="Show menu" />

      <View style={[styles.captions, { top: insets.top + 24 }]} pointerEvents="none">
        <Captions time={time} />
      </View>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: menuOpacity }]} pointerEvents={showMenu ? 'box-none' : 'none'}>
        <View style={styles.controls} pointerEvents="box-none">
          {finished ? (
            <>
              <Pressable style={styles.button} onPress={playAgain} accessibilityRole="button">
                <AppText variant="heroButtonText">Play again</AppText>
              </Pressable>
              <Pressable style={[styles.button, styles.buttonLight]} onPress={() => router.replace('/')} accessibilityRole="button">
                <AppText variant="heroButtonText">Back to Home</AppText>
              </Pressable>
            </>
          ) : (
            <Pressable style={styles.playButton} onPress={toggle} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'}>
              {playing ? <PauseSvg width={26} height={26} /> : <PlaySvg width={26} height={26} />}
            </Pressable>
          )}
        </View>
        <TabBar />
      </Animated.View>

      {playing && <KeepAwake />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.heroBackground,
  },
  captions: {
    position: 'absolute',
    left: spacing.screen * 2,
    right: spacing.screen * 2,
  },
  caption: {
    ...typography.headingSmall,
    position: 'absolute', // all lines share the same place
    left: 0,
    right: 0,
    textAlign: 'center',
    color: colors.ink900,
  },
  controls: {
    position: 'absolute',
    bottom: 112, // above the floating TabBar
    left: 0,
    right: 0,
    flexDirection: 'row',
    flexWrap: 'wrap', // the two buttons go below each other when the text is too large
    justifyContent: 'center',
    gap: 12,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.whiteOutline,
    backgroundColor: colors.forest,
  },
  button: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.whiteOutline,
    backgroundColor: colors.mint,
  },
  buttonLight: {
    backgroundColor: colors.white,
  },
});
