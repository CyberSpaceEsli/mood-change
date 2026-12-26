import { View } from 'react-native';

import EarSvg from '../../assets/icons/ear.svg';
import WindSvg from '../../assets/icons/wind.svg';

import { AppText } from '@/components/AppText';
import { TalkRole } from '@/components/TalkRole';
import { colors } from '@/constants/theme';

type TalkListenerProps = {
  onSwitch?: () => void;
  onSettle?: () => void;
};

export function TalkListener({ onSwitch, onSettle }: TalkListenerProps) {
  return (
    <TalkRole
      roleLabel="You are the listener"
      Icon={EarSvg}
      info={{
        Icon: WindSvg,
        text: 'Calm rule,',
        subText: 'If emotions run high, use calm.',
      }}
      sectionLabel="1. MIRROR THE WISH"
      sectionText="Repeat the wish in your own words. "
      switchLabel="Switch to speaker role"
      onSwitch={onSwitch}
      onMain={onSettle}
      footer={
        // 8 on top of the section's 12 under the mint box
        <View style={{ marginTop: 8, gap: 4 }}>
          <AppText variant="titleIntro" style={{ color: colors.ink900 }}>
            2. GIVE YOUR RESPONSE
          </AppText>
          <AppText variant="small" style={{ color: colors.ink600 }}>
            Calmly share your view.
          </AppText>
        </View>
      }
    >
      <AppText variant="heading">“I heard your wish is ...”</AppText>
      <AppText variant="body" style={{ color: colors.ink600 }}>
        Then ask: “Did I get that right?”
      </AppText>
    </TalkRole>
  );
}
