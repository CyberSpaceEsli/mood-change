import { View } from 'react-native';

import FeedbackSvg from '../../assets/icons/feedback.svg';
import WindSvg from '../../assets/icons/wind.svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';
import { TalkRole } from '@/components/TalkRole';
import { TalkTimer } from '@/components/TalkTimer';

type TalkSpeakerProps = {
  wish: string; // empty when "No wish this time" was chosen
  onSwitch?: () => void;
  onSettle?: () => void;
};

export function TalkSpeaker({ wish, onSwitch, onSettle }: TalkSpeakerProps) {
  return (
    <TalkRole
      roleLabel="You are the speaker"
      Icon={FeedbackSvg}
      headerRight={<TalkTimer />}
      info={{
        Icon: WindSvg,
        text: 'Calm rule,',
        subText: 'If emotions run high, use calm options.',
      }}
      sectionLabel="1. SPEAK OUT YOUR WISH"
      sectionText="Share it calmly and without blame."
      switchLabel="Switch to listener role"
      onSwitch={onSwitch}
      onMain={onSettle}
      footer={
        wish.trim() !== '' && (
          // 8 on top of the section's 12 under the mint box
          <View style={{ marginTop: 8, gap: 4 }}>
            <AppText variant="titleIntro" style={{ color: colors.ink900 }}>
              2. AFTER LISTENER RESPONDED
            </AppText>
            <AppText variant="body" style={{ color: colors.ink600 }}>
              Confirm: “You understand my wish and I feel heard.” OR rephrase the wish and try again.
            </AppText>
          </View>
        )
      }
    >
      <AppText variant="heading">{wish.trim() !== '' ? `“${wish.trim()}”` : 'No wish this time.'}</AppText>
    </TalkRole>
  );
}
