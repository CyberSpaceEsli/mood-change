import type { FC } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import ChevronSvg from '../../assets/icons/chevron-right.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type RoleOptionProps = {
  Icon: FC<SvgProps>;
  title: string;
  text: string;
  primary?: boolean; // filled forest style, otherwise the soft mint style
  onPress?: () => void;
};

export function RoleOption({ Icon, title, text, primary = false, onPress }: RoleOptionProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      <View style={[styles.iconCircle, primary && styles.iconCirclePrimary]}>
        <Icon width={22} height={22} color={primary ? colors.white : colors.ink900} />
      </View>
      <View style={styles.texts}>
        <AppText variant="titleSmall">{title}</AppText>
        <AppText variant="titleIntro" style={styles.text}>
          {text}
        </AppText>
      </View>
      <View style={[styles.arrow, primary && styles.arrowPrimary]}>
        <ChevronSvg width={16} height={16} color={primary ? colors.yellow : colors.forest} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.stepIdleOutline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  iconCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: colors.mint,
  },
  iconCirclePrimary: {
    backgroundColor: colors.forest,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  text: {
    color: colors.ink600,
  },
  arrow: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.mint,
  },
  arrowPrimary: {
    backgroundColor: colors.forest,
  },
});
