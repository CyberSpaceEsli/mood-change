import { Pressable, StyleSheet, View } from 'react-native';

import TalkSvg from '../../assets/icons/talk.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type TalkCardProps = {
  onStart?: () => void;
};

export function TalkCard({ onStart }: TalkCardProps) {
  return (
    <View style={styles.card}>
      {/* first child, so it stays behind the texts; the card clips what reaches past its edge */}
      <View style={styles.bubbles}>
        <TalkSvg width="145%" height="100%" preserveAspectRatio="xMinYMid meet" color={colors.background} />
      </View>

      <View style={styles.texts}>
         <AppText variant="heroIntro">CONTENT · 3 STEPS</AppText>
        <AppText variant="heroQuestion">{'Ready to talk\nit through?'}</AppText>
        <AppText variant="heroText" style={styles.text}>
          {'Topic · Talk · Agree.\nWithin 10 minutes.'}
        </AppText>
      </View>

      <Pressable style={styles.button} onPress={onStart} accessibilityRole="button">
        <AppText variant="heroButtonText" style={styles.buttonText}>
          Start talking
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 238, // grows with the text size set on the phone
    overflow: 'hidden',
    alignItems: 'flex-start', // the button is only as wide as its content
    gap: 13, // space between the text and the button, as in the HeroCard
    paddingTop: 24, // HeroCard's 25 and 12, less the 1px border
    paddingBottom: 11,
    paddingHorizontal: 22,
    borderRadius: 26,
    backgroundColor: colors.mint,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)'
  },
  bubbles: {
    position: 'absolute', // right part of the card only, clear of the texts
    top: 22,
    height: 176, // fixed, so the bubbles do not grow when the text makes the card taller
    right: 34,
    width: '40%',
  },
  texts: {
    gap: 5,
  },
  text: {
    marginTop: 6,
  },
  intro: {
    letterSpacing: 0.6,
    color: colors.ink600,
  },
  button: {
    minWidth: 132,
    minHeight: 48, // grows with the text size set on the phone
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: colors.whiteOutline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  buttonText: {
    color: colors.white,
  },
});
