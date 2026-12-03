import { Pressable, StyleSheet, View } from 'react-native';

import BookmarkSvg from '../../assets/icons/bookmark.svg';
import SpeechBubbleCheckSvg from '../../assets/icons/speech-bubble-check.svg';
import ChevronSvg from '../../assets/icons/chevron-right.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type AgreementItemProps = {
  text: string; // the agreed takeaway
  topic: string; // what the talk was about
  date: string;
  onPress?: () => void;
};

export function AgreementItem({ text, topic, date, onPress }: AgreementItemProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={styles.iconBox}>
      <SpeechBubbleCheckSvg width={18} height={18} color={colors.ink900} />
      </View>
      <View style={styles.texts}>
        <AppText variant="stepTitle">{text}</AppText>
        <AppText variant="small" style={styles.meta}>
          {topic} · {date}
        </AppText>
      </View>
      <ChevronSvg width={18} height={18} color={colors.ink900} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  iconBox: {
    width: 34,
    height: 34, // same icon box as in the InfoBox
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start', // stays at the top when the text wraps
    borderRadius: 12,
    backgroundColor: colors.mint,
  },
  texts: {
    flex: 1,
    gap: 4, // space between takeaway and meta line
  },
  meta: {
    color: colors.ink600,
  },
});
