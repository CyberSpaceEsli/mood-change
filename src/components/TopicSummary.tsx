import { StyleSheet, View } from 'react-native';

import BookmarkSvg from '../../assets/icons/bookmark.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type TopicSummaryProps = {
  topic: string;
};

export function TopicSummary({ topic }: TopicSummaryProps) {
  return (
    <View style={styles.card}>
      <BookmarkSvg width={18} height={18} color={colors.forest} fill={colors.forest} />
      <AppText variant="body" style={styles.text}>
        Topic: <AppText variant="labelBig">{topic}</AppText>
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  text: {
    flex: 1,
  },
});
