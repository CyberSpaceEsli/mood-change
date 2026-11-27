import type { FC, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import BookmarkSvg from '../../assets/icons/bookmark.svg';
import SwapSvg from '../../assets/icons/swap.svg';

import { AppText } from '@/components/AppText';
import { InfoBox } from '@/components/InfoBox';
import { TopicSummary } from '@/components/TopicSummary';
import { colors } from '@/constants/theme';

type TalkRoleProps = {
  topic: string;
  roleLabel: string; // e.g. "YOU ARE THE SPEAKER"
  Icon: FC<SvgProps>; // role icon in the big circle
  labelIcon?: FC<SvgProps>; // icon in the small circle next to the role label, defaults to Icon
  headerRight?: ReactNode; // next to the big circle, e.g. the timer
  info: { Icon: FC<SvgProps>; text: string; subText: string };
  sectionLabel: string;
  sectionHint?: string; // small text on the right of the section label
  boxed?: boolean; // wraps the children in the mint box (default), otherwise they are shown as they are
  children: ReactNode; // below the section label
  switchLabel?: string; // without it the switch button is hidden
  onSwitch?: () => void;
  mainLabel?: string;
  MainIcon?: FC<SvgProps>;
  onMain?: () => void;
  mainDisabled?: boolean;
};

// The layout both roles share: topic, role label, one white card and the switch button.
export function TalkRole({
  topic,
  roleLabel,
  Icon,
  labelIcon: LabelIcon = Icon,
  headerRight,
  info,
  sectionLabel,
  sectionHint,
  boxed = true,
  children,
  switchLabel,
  onSwitch,
  mainLabel = 'Settle agreement',
  MainIcon = BookmarkSvg,
  onMain,
  mainDisabled = false,
}: TalkRoleProps) {
  return (
    <View style={styles.screen}>
      {topic.trim() !== '' && <TopicSummary topic={topic.trim()} />}

      <View style={styles.role}>
        <View style={styles.roleIcon}>
          <LabelIcon width={12} height={12} color={colors.white} />
        </View>
        <AppText variant="titleIntro" style={styles.label}>
          {roleLabel}
        </AppText>
      </View>

      <View style={styles.card}>
        <View style={styles.top}>
          <View style={styles.iconCircle}>
            <Icon width={24} height={24} color={colors.white} />
          </View>
          {headerRight}
        </View>

        <InfoBox Icon={info.Icon} text={info.text} subText={info.subText} />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="titleIntro" style={styles.label}>
              {sectionLabel}
            </AppText>
            {sectionHint && (
              <AppText variant="titleIntro" style={styles.hint}>
                {sectionHint}
              </AppText>
            )}
          </View>
          {boxed ? <View style={styles.box}>{children}</View> : children}
        </View>

        {switchLabel && (
          <Pressable style={[styles.button, styles.buttonSecondary]} onPress={onSwitch} accessibilityRole="button">
            <SwapSvg width={18} height={18} color={colors.forest} />
            <AppText variant="heroButtonText" style={styles.buttonSecondaryText}>
              {switchLabel}
            </AppText>
          </Pressable>
        )}
      </View>

      <Pressable
        style={[styles.button, mainDisabled && styles.disabled]}
        onPress={onMain}
        disabled={mainDisabled}
        accessibilityRole="button"
      >
        <MainIcon width={18} height={18} color={colors.yellow} fill={colors.yellow} />
        <AppText variant="heroButtonText" style={styles.buttonText}>
          {mainLabel}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 16, // space between the blocks, as on the prepare step
  },
  role: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleIcon: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.forest,
  },
  label: {
    letterSpacing: 1,
    color: colors.ink900,
  },
  card: {
    gap: 24, // space between the top row, the info box and the section
    padding: 20,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // circle on the left, e.g. timer on the right
  },
  iconCircle: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: colors.forest,
  },
  section: {
    gap: 12, // space between the label and the box
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hint: {
    color: colors.ink600,
  },
  box: {
    gap: 12,
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.stepIdle,
    borderWidth: 1,
    borderColor: colors.stepIdleOutline,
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
  disabled: {
    opacity: 0.5,
  },
  buttonSecondary: {
    backgroundColor: colors.mint, // soft style, same as the ComingSoon button
    borderWidth: 1.5,
  },
  buttonSecondaryText: {
    color: colors.ink900,
  },
});
