import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors, typography } from '@/constants/theme';

export function TextField({ style, ...rest }: TextInputProps) {
  return (
    <TextInput
      multiline
      placeholderTextColor={colors.ink600}
      style={[styles.input, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 54, // two lines of text
    paddingHorizontal: 14,
    paddingTop: 12, // keeps the first line aligned on iOS multiline inputs
    paddingBottom: 12,
    borderRadius: 16,
    backgroundColor: colors.field,
    borderWidth: 1,
    borderColor: colors.fieldOutline,
    color: colors.ink900,
    textAlignVertical: 'top',
    ...typography.body,
  },
});
