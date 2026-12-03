import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, spacing, typography } from '@/constants/theme';

type OtherInputSheetProps = {
  title: string;
  initialValue: string;
  onDone: (value: string) => void;
};

// Input box docked above the keyboard. Mount it to open it; return or a tap outside keeps the text.
export function OtherInputSheet({ title, initialValue, onDone }: OtherInputSheetProps) {
  const [draft, setDraft] = useState(initialValue);
  const inputRef = useRef<TextInputInstance>(null);
  const done = () => onDone(draft.trim());

  return (
    <Modal
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => inputRef.current?.focus()}
      onRequestClose={done}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <Pressable style={styles.outside} onPress={done} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={styles.sheet}>
          {/* first child, so it is drawn behind the title and input */}
          <View style={styles.backdrop} />
          <AppText variant="labelBig">{title}</AppText>
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={done}
            returnKeyType="done"
            maxLength={15}
            accessibilityLabel={title}
            placeholder="Type here..."
            placeholderTextColor={colors.ink600}
            style={styles.input}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  outside: {
    flex: 1, // invisible, a tap here closes the box
  },
  sheet: {
    gap: 8,
    padding: spacing.screen,
    backgroundColor: colors.stepIdle,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: -600, // reaches down behind the keyboard, so nothing shines through
    backgroundColor: colors.stepIdle,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    paddingVertical: 0,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.forest,
    boxShadow: `0px 0px 0px 2px ${colors.white}`, // white ring around the forest border
    color: colors.ink900,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
  },
});
