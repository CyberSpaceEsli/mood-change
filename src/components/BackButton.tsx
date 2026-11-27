import { Pressable, StyleSheet } from 'react-native';

import ChevronSvg from '../../assets/icons/chevron-right.svg';

import { colors } from '@/constants/theme';

type BackButtonProps = {
  onPress: () => void;
};

export function BackButton({ onPress }: BackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel="Back"
    >
      <ChevronSvg width={16} height={16} color={colors.ink900} style={styles.icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  icon: {
    transform: [{ scaleX: -1 }], // the chevron points left
  },
});
