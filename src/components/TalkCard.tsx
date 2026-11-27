import { Pressable, StyleSheet, View } from 'react-native';

import ChevronSvg from '../../assets/icons/chevron-right.svg';
import TalkSvg from '../../assets/icons/talk.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type TalkCardProps = {
  onStart?: () => void;
};

export function TalkCard({ onStart }: TalkCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconCircle}>
          <TalkSvg width={24} height={24} color={colors.white} />
        </View>
        <View style={styles.texts}>
          <AppText variant="titleSmall">Talk it through</AppText>
          <AppText variant="titleIntro" style={styles.subText}>
            Topic · Talk · Agree, in 10 minutes
          </AppText>
        </View>
      </View>

      <Pressable style={styles.button} onPress={onStart} accessibilityRole="button">
        <AppText variant="heroButtonText" style={styles.buttonText}>
          Start the talk
        </AppText>
        <ChevronSvg width={16} height={16} color={colors.yellow} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16, // space between the text row and the button
    padding: 18,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)', // same shadow as the HeroCard
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: colors.forest,
  },
  texts: {
    flex: 1,
    gap: 2, // space between the two text lines
  },
  subText: {
    color: colors.ink600,
  },
  button: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 20,
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: colors.whiteOutline,
  },
  buttonText: {
    color: colors.white,
  },
});
