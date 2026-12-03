import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { BackButton } from '@/components/BackButton';
import { TabBar } from '@/components/TabBar';
import { TalkSteps } from '@/components/TalkSteps';
import { TalkAgree } from '@/components/TalkAgree';
import { TalkListener } from '@/components/TalkListener';
import { TalkSpeaker } from '@/components/TalkSpeaker';
import { TalkTopicForm, type TalkValues } from '@/components/TalkTopicForm';
import { colors, spacing } from '@/constants/theme';
import { useAgreements } from '@/context/AgreementsContext';

export default function TalkScreen() {
  const [values, setValues] = useState<TalkValues>({ topic: '', wish: '', noWish: false });
  const [role, setRole] = useState<'speaker' | 'listener' | null>(null); // null: still preparing (step 1)

  // back goes one step back inside the talk, and leaves it from the first step
  const [agreeing, setAgreeing] = useState(false); // step 3, reached from either role
  const [takeaway, setTakeaway] = useState('');
  const [noAgreement, setNoAgreement] = useState(false);

  const { addAgreement } = useAgreements();

  // saves the takeaway, if there is one, and returns to the Content screen, where it shows up in the list
  const save = () => {
    if (!noAgreement) addAgreement(takeaway.trim(), values.topic.trim() || 'Our talk');
    router.back();
  };

  const goBack = () => {
    if (agreeing) setAgreeing(false);
    else if (role) setRole(null);
    else router.back();
  };
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <AppHeader />
        <View style={styles.title}>
          <View style={styles.back}>
            <BackButton onPress={goBack} />
            <AppText variant="titleIntro" style={styles.label}>
              CONTENT
            </AppText>
          </View>
          {/* <AppText variant="heroQuestion">Talk it through</AppText> */}
        </View>
        <TalkSteps step={agreeing ? 3 : role ? 2 : 1} />
        {agreeing && (
          <TalkAgree
            takeaway={takeaway}
            onChange={setTakeaway}
            noAgreement={noAgreement}
            onNoAgreementChange={setNoAgreement}
            onSave={save}
          />
        )}
        {!agreeing && role === 'speaker' && (
          <TalkSpeaker
            wish={values.noWish ? '' : values.wish}
            onSwitch={() => setRole('listener')}
            onSettle={() => setAgreeing(true)}
          />
        )}
        {!agreeing && role === 'listener' && (
          <TalkListener
            onSwitch={() => setRole('speaker')}
            onSettle={() => setAgreeing(true)}
          />
        )}
        {!agreeing && role === null && (
          <TalkTopicForm
            values={values}
            onChange={setValues}
            onSpeaker={() => setRole('speaker')}
            onListener={() => setRole('listener')}
          />
        )}
      </ScrollView>
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: 16, // space between the header, title, steps and form
    paddingHorizontal: spacing.screen,
    paddingBottom: 120, // room so the last content can scroll above the floating TabBar
  },
  title: {
    gap: 8,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    letterSpacing: 1,
    color: colors.ink600,
  },
});
