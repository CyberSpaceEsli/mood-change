import type { FC, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

type InputCardProps = {
  Icon: FC<SvgProps>;
  title: string;
  subText: string;
  children: ReactNode;
};

export function InputCard({ Icon, title, subText, children }: InputCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Icon width={18} height={18} color={colors.ink900} />
        </View>
        <View style={styles.texts}>
          <AppText variant="labelBig">{title}</AppText>
          <AppText variant="small" style={styles.subText}>
            {subText}
          </AppText>
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12, // space between header and content
    padding: 16,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 34,
    height: 34, // same icon box as in the InfoBox
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.mint,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  subText: {
    color: colors.ink600,
  },
});
