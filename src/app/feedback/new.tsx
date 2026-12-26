import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import FeedbackSvg from '../../../assets/icons/feedback.svg';
import LeafSvg from '../../../assets/icons/leaf.svg';

import { AppHeader } from '@/components/AppHeader';
import { FeedbackButton } from '@/components/feedback/FeedbackButton';
import { FeedbackTitle } from '@/components/feedback/FeedbackTitle';
import { WishScene } from '@/components/feedback/WishScene';
import { InputCard } from '@/components/InputCard';
import { TabBar } from '@/components/TabBar';
import { TextField } from '@/components/TextField';
import { colors, spacing } from '@/constants/theme';
import { useFeedbackCards } from '@/context/FeedbackCardsContext';

const PICTURE = 132; // height

const close = () => router.dismissTo('/feedback');

export default function NewFeedbackCardScreen() {
  const { createCard } = useFeedbackCards();
  const { width } = useWindowDimensions();
  const [theme, setTheme] = useState('');
  const [wish, setWish] = useState('');

  // keeps the wish and the save button above the keyboard, also on a small phone
  const scrollRef = useRef<ScrollViewInstance>(null);
  const wishFocused = useRef(false);
  const showWish = () => scrollRef.current?.scrollToEnd();
  useEffect(() => {
    const listener = Keyboard.addListener('keyboardDidShow', () => {
      if (wishFocused.current) showWish();
    });
    return () => listener.remove();
  }, []);

  const save = () => {
    try {
      createCard({ theme: theme.trim(), wish: wish.trim() });
    } catch (error) {
      console.warn('The feedback card could not be saved.', error);
      Alert.alert('Your card could not be saved', 'Your text is still here. Please try again.');
      return;
    }
    close();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <AppHeader />
        <FeedbackTitle label="NEW CARD" onBack={close} />
        <View style={styles.picture}>
          <WishScene width={width - 2 * spacing.screen - 2} height={PICTURE} />
        </View>
        <InputCard Icon={LeafSvg} title="Theme" subText="Keep it neutral, without blame.">
          <TextField
            value={theme}
            onChangeText={setTheme}
            placeholder="e.g. Party at Sam's place."
            accessibilityLabel="Theme"
            maxLength={60}
            submitBehavior="blurAndSubmit" // one line, return closes the keyboard
            returnKeyType="done"
          />
        </InputCard>
        <InputCard Icon={FeedbackSvg} title="My wish" subText="A wish is not a demand.">
          <TextField
            value={wish}
            onChangeText={setWish}
            placeholder="e.g. I wish that we check in with each other after social events."
            accessibilityLabel="My wish"
            style={styles.wish}
            onFocus={() => {
              wishFocused.current = true;
              if (Keyboard.isVisible()) showWish(); // coming from the theme, the keyboard is already open
            }}
            onBlur={() => {
              wishFocused.current = false;
            }}
          />
        </InputCard>
        <FeedbackButton label="Save card" onPress={save} disabled={theme.trim() === '' || wish.trim() === ''} />
      </ScrollView>
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: 20, // space between the blocks
    paddingHorizontal: spacing.screen,
    paddingBottom: 120, // room so the last content can scroll above the floating TabBar
  },
  picture: {
    borderRadius: 26,
    overflow: 'hidden', // clips the picture to the rounded corners
    borderWidth: 1,
    borderColor: colors.outline,
  },
  wish: {
    minHeight: 94, // four lines of text
  },
});
