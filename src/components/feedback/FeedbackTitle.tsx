import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { colors } from '@/constants/theme';

/** Back button with the name of the section, as on the talk screen. */
export function FeedbackTitle({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <View style={styles.row}>
      <BackButton onPress={onBack} />
      <AppText variant="titleIntro" style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    letterSpacing: 1,
    color: colors.ink600,
  },
});
