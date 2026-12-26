import type { FC } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type FeedbackButtonProps = {
  label: string;
  Icon?: FC<SvgProps>;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function FeedbackButton({ label, Icon, disabled = false, onPress, style }: FeedbackButtonProps) {
  return (
    <Pressable
      style={[styles.button, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      {Icon && <Icon width={18} height={18} color={colors.white} />}
      <AppText variant="heroButtonText" style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    borderRadius: 20,
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: colors.whiteOutline,
  },
  label: {
    color: colors.white,
  },
  disabled: {
    opacity: 0.5,
  },
});
