import { Pressable, StyleSheet, View } from 'react-native';

import CalendarSvg from '../../assets/icons/calendar.svg';
import ListSvg from '../../assets/icons/list.svg';

import { colors } from '@/constants/theme';

export type AgreementView = 'list' | 'calendar';

const options = [
  { value: 'list', label: 'List view', Icon: ListSvg },
  { value: 'calendar', label: 'Calendar view', Icon: CalendarSvg },
] as const;

type AgreementToggleProps = {
  value: AgreementView;
  onChange: (value: AgreementView) => void;
};

export function AgreementToggle({ value, onChange }: AgreementToggleProps) {
  return (
    <View style={styles.track}>
      {options.map(({ value: option, label, Icon }) => {
        const isActive = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[styles.option, isActive && styles.optionActive]}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: isActive }}
          >
            <Icon width={18} height={18} color={isActive ? colors.ink900 : colors.ink600} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 16,
    backgroundColor: colors.stepIdle,
    borderWidth: 1,
    borderColor: colors.stepIdleOutline,
  },
  option: {
    width: 38,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'transparent', // same size as the active option
  },
  optionActive: {
    backgroundColor: colors.white,
    borderColor: colors.forest,
  },
});
