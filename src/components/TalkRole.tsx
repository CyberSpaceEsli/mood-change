import type { FC, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import ChevronSvg from '../../assets/icons/chevron-right.svg';
import InfoSvg from '../../assets/icons/info.svg';
import SwapSvg from '../../assets/icons/swap.svg';

import { AppText } from '@/components/AppText';
import { InfoBox } from '@/components/InfoBox';
import { colors } from '@/constants/theme';

type TalkRoleProps = {
  roleLabel: string; // e.g. "You are the speaker"
  Icon: FC<SvgProps>; // role icon in the big circle
  headerRight?: ReactNode; // next to the big circle, e.g. the timer
  info?: { Icon: FC<SvgProps>; text: string; subText: string }; // without it there is no info box
  firstStep?: { label: string; text: string }; // heading and line before the section
  sectionLabel: string;
  sectionHint?: string; // small text on the right of the section label
  sectionText?: string; // line under the section label
  boxed?: boolean; // wraps the children in the mint box (default), otherwise they are shown as they are
  children: ReactNode; // below the section label
  footer?: ReactNode; // below the mint box
  switchLabel?: string; // without it the switch button is hidden
  onSwitch?: () => void;
  mainLabel?: string;
  mainArrow?: boolean; // arrow on the right of the main button label
  onMain?: () => void;
  mainDisabled?: boolean;
};

// The layout both roles share: role label, info box, one white card and the switch button.
export function TalkRole({
  roleLabel,
  Icon,
  headerRight,
  info,
  firstStep,
  sectionLabel,
  sectionHint,
  sectionText,
  boxed = true,
  children,
  footer,
  switchLabel,
  onSwitch,
  mainLabel = 'Agree to finish',
  mainArrow = true,
  onMain,
  mainDisabled = false,
}: TalkRoleProps) {
  return (
    <View style={styles.screen}>

      <View style={styles.role}>
        <InfoSvg width={14} height={14} color={colors.ink900} />
        <AppText variant="label" style={styles.label}>
          {roleLabel}
        </AppText>
      </View>

      {info && <InfoBox Icon={info.Icon} text={info.text} subText={info.subText} />}

      <View style={styles.card}>
        <View style={styles.top}>
          <View style={styles.iconCircle}>
            <Icon width={24} height={24} color={colors.white} />
          </View>
          {headerRight}
        </View>

        {firstStep && (
          <View style={styles.sectionTitle}>
            <AppText variant="titleIntro" style={styles.label}>
              {firstStep.label}
            </AppText>
            <AppText variant="small" style={styles.hint}>
              {firstStep.text}
            </AppText>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionTitle}>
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
            {sectionText && (
              <AppText variant="small" style={styles.hint}>
                {sectionText}
              </AppText>
            )}
          </View>
          {boxed ? <View style={styles.box}>{children}</View> : children}
          {footer}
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
        <AppText variant="heroButtonText" style={styles.buttonText}>
          {mainLabel}
        </AppText>
        {mainArrow && <ChevronSvg width={18} height={18} color={colors.yellow} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 24, // space between the blocks, as on the prepare step
  },
  role: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6, // as in the "Decide on the roles together." hint
  },
  label: {
    color: colors.ink900,
  },
  card: {
    gap: 24, // space between the top row and the section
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
  sectionTitle: {
    gap: 4, // space between the label and the line under it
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
